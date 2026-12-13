/*
 * Look Down: a gold block slides in near the bottom of the window, a copy of
 * the logo cat trots off its end, hangs in midair, looks down, looks out,
 * then drops off the bottom. Decoration: aria-hidden, no pointer, gone when
 * done. Styles are set here so the toy adds no CSS to any page.
 */
import { SURPRISE_EVENT } from '../lib/keyboard-surprises';

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const PIECE_CLASS = 'keyboard-surprise';
/* ms: the whole gag; every moment below is a share of it. */
const TOTAL_MS = 4000;
const BLOCK_IN_END = 0.125;
const TROT_END = 0.475;
const HANG_END = 0.675;
const LOOK_DOWN_END = 0.75;
const LOOK_OUT_END = 0.825;
const DROP_END = 0.95;
const BLOCK_OUT_START = 0.85;
const TROT_HOPS = 6;
/* px: cat and block heights, the trot bob, and how far past the end the cat hangs. */
const CAT_HEIGHT = 48;
const BLOCK_HEIGHT = 24;
const BOB = 6;
const OVERHANG = 28;
const LOOK_DOWN_DEG = 18;
/* Shares of the window: block length, and its top edge above the bottom. */
const BLOCK_WIDTH_SHARE = 0.55;
const BLOCK_BOTTOM_SHARE = 0.15;
const DROP_EASING = 'cubic-bezier(.55,0,1,.45)';

let running = false;

const decorate = (piece: HTMLElement, bottom: number): void => {
  piece.className = PIECE_CLASS;
  piece.setAttribute('aria-hidden', 'true');
  Object.assign(piece.style, {
    position: 'fixed',
    left: '0',
    bottom: `${bottom}px`,
    zIndex: '50',
    pointerEvents: 'none',
  });
};

const makeBlock = (width: number, bottom: number): HTMLElement => {
  const block = document.createElement('div');
  decorate(block, bottom);
  Object.assign(block.style, {
    width: `${width}px`,
    height: `${BLOCK_HEIGHT}px`,
    boxSizing: 'border-box',
    background: 'var(--color-block-gold)',
    border: 'var(--border-width-thin) solid var(--color-fill-edge)',
    boxShadow: 'var(--hard-throw) var(--hard-throw) 0 var(--color-fill-edge)',
  });
  return block;
};

const makeCat = (logo: HTMLImageElement, bottom: number): HTMLElement => {
  const cat = logo.cloneNode() as HTMLImageElement;
  cat.alt = '';
  cat.removeAttribute('id');
  decorate(cat, bottom);
  Object.assign(cat.style, {
    height: `${CAT_HEIGHT}px`,
    width: 'auto',
    maxWidth: 'none',
    transformOrigin: '50% 100%',
  });
  return cat;
};

const blockFrames = (width: number): Keyframe[] => [
  { offset: 0, translate: `-${width}px 0`, easing: 'ease-out' },
  { offset: BLOCK_IN_END, translate: '0 0' },
  { offset: BLOCK_OUT_START, translate: '0 0', easing: 'ease-in' },
  { offset: 1, translate: `-${width}px 0` },
];

const trotFrames = (start: number, end: number): Keyframe[] =>
  Array.from({ length: TROT_HOPS * 2 + 1 }, (_, step) => {
    const at = step / (TROT_HOPS * 2);
    return {
      offset: BLOCK_IN_END + (TROT_END - BLOCK_IN_END) * at,
      translate: `${start + (end - start) * at}px ${step % 2 ? -BOB : 0}px`,
    };
  });

const catFrames = (width: number, hangAt: number, fall: number): Keyframe[] => {
  const still = `${hangAt}px 0`;
  return [
    {
      offset: 0,
      translate: `-${width}px 0`,
      rotate: '0deg',
      scale: '1 1',
      easing: 'ease-out',
    },
    ...trotFrames(0, hangAt),
    { offset: HANG_END, translate: still, rotate: '0deg', scale: '1 1' },
    {
      offset: LOOK_DOWN_END,
      translate: still,
      rotate: `${LOOK_DOWN_DEG}deg`,
      scale: '1 1',
    },
    {
      offset: LOOK_OUT_END,
      translate: still,
      rotate: '0deg',
      scale: '-1 1',
      easing: DROP_EASING,
    },
    {
      offset: DROP_END,
      translate: `${hangAt}px ${fall}px`,
      rotate: '0deg',
      scale: '-1 1',
    },
    {
      offset: 1,
      translate: `${hangAt}px ${fall}px`,
      rotate: '0deg',
      scale: '-1 1',
    },
  ];
};

const lookDown = async (): Promise<void> => {
  const logo = document.querySelector<HTMLImageElement>('.logo-tile img');
  if (!logo || running || REDUCED_MOTION.matches) return;
  running = true;
  const { clientWidth, clientHeight } = document.documentElement;
  const width = Math.round(clientWidth * BLOCK_WIDTH_SHARE);
  const blockBottom = Math.round(clientHeight * BLOCK_BOTTOM_SHARE);
  const block = makeBlock(width, blockBottom);
  const cat = makeCat(logo, blockBottom + BLOCK_HEIGHT);
  document.body.append(block, cat);
  const timing = { duration: TOTAL_MS, fill: 'both' } as const;
  try {
    await Promise.all([
      block.animate(blockFrames(width), timing).finished,
      cat.animate(catFrames(width, width + OVERHANG, clientHeight), timing)
        .finished,
    ]);
  } finally {
    block.remove();
    cat.remove();
    running = false;
  }
};

addEventListener(SURPRISE_EVENT, () => {
  lookDown().catch(reportError);
});

/* Reduced motion switched on mid-run ends it at once. */
REDUCED_MOTION.addEventListener('change', () => {
  if (REDUCED_MOTION.matches)
    document.querySelectorAll(`.${PIECE_CLASS}`).forEach((piece) => {
      piece.getAnimations().forEach((animation) => animation.finish());
    });
});
