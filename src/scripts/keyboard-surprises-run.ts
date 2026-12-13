/*
 * A fountain of logo cats and confetti bursts up from the bottom centre of
 * the window, arcs, spins and falls back off the bottom. Decoration:
 * aria-hidden, no pointer, every piece removed when done.
 */
import { SURPRISE_EVENT } from '../lib/keyboard-surprises';

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const CATS = 12;
const CONFETTI = 24;
/* Tokens from src/styles/global.css; the pieces sit on <body>, so both themes get the root values. */
const CONFETTI_COLORS = ['gold', 'red', 'text'] as const;
/* ms: each piece's flight, and the window its starts spread over; all end by 3s. */
const FLIGHT_MS = 2000;
const LAUNCH_SPREAD_MS = 1000;
/* Share of the flight spent rising, matching the mockup's 45% apex. */
const APEX_AT = 0.45;
/* px: cat height. */
const CAT_HEIGHT = 48;
/* Ranges as shares of the window: apex height, and sideways drift either way. */
const APEX_MIN = 0.45;
const APEX_MAX = 0.85;
const DRIFT_MAX = 0.45;
const TURNS_MAX = 2;
const FULL_TURN_DEG = 360;

let running = false;

const between = (min: number, max: number): number =>
  min + Math.random() * (max - min);

const markDecoration = (piece: HTMLElement): void => {
  piece.classList.add('keyboard-surprise');
  piece.setAttribute('aria-hidden', 'true');
};

const makeCat = (logo: HTMLImageElement): HTMLElement => {
  const cat = logo.cloneNode() as HTMLImageElement;
  cat.className = '';
  cat.alt = '';
  cat.removeAttribute('id');
  cat.style.height = `${CAT_HEIGHT}px`;
  markDecoration(cat);
  return cat;
};

const makeConfetti = (index: number): HTMLElement => {
  const piece = document.createElement('span');
  markDecoration(piece);
  piece.classList.add('keyboard-surprise-confetti');
  piece.style.background = `var(--color-${CONFETTI_COLORS[index % CONFETTI_COLORS.length]})`;
  return piece;
};

const fly = (piece: HTMLElement, delay: number): Promise<unknown> => {
  const { clientWidth, clientHeight } = document.documentElement;
  const apex = between(APEX_MIN, APEX_MAX) * clientHeight;
  const drift = between(-DRIFT_MAX, DRIFT_MAX) * clientWidth;
  const turns =
    Math.round(between(-TURNS_MAX, TURNS_MAX)) * FULL_TURN_DEG || FULL_TURN_DEG;
  const fall = piece.offsetHeight * 2;
  const timing = { duration: FLIGHT_MS, delay, fill: 'both' } as const;
  const rise = piece.animate(
    [
      { translate: '0 0', easing: 'cubic-bezier(.2,.6,.4,1)' },
      { offset: APEX_AT, translate: `0 -${apex}px`, easing: 'ease-in' },
      { translate: `0 ${fall}px` },
    ],
    timing,
  );
  const spin = piece.animate(
    [
      { transform: 'translateX(-50%) rotate(0deg) scaleY(1)' },
      {
        offset: APEX_AT,
        transform: `translateX(calc(-50% + ${drift * APEX_AT}px)) rotate(${turns / 2}deg) scaleY(-1)`,
      },
      {
        transform: `translateX(calc(-50% + ${drift}px)) rotate(${turns}deg) scaleY(1)`,
      },
    ],
    { ...timing, easing: 'linear' },
  );
  return Promise.all([rise.finished, spin.finished]);
};

const burst = async (): Promise<void> => {
  const logo = document.querySelector<HTMLImageElement>('.logo-tile img');
  if (!logo || running || REDUCED_MOTION.matches) return;
  running = true;
  const pieces = [
    ...Array.from({ length: CATS }, () => makeCat(logo)),
    ...Array.from({ length: CONFETTI }, (_, index) => makeConfetti(index)),
  ];
  document.body.append(...pieces);
  try {
    await Promise.all(
      pieces.map((piece) => fly(piece, Math.random() * LAUNCH_SPREAD_MS)),
    );
  } finally {
    for (const piece of pieces) piece.remove();
    running = false;
  }
};

addEventListener(SURPRISE_EVENT, () => {
  burst().catch(reportError);
});

/* Reduced motion switched on mid-run ends it at once. */
REDUCED_MOTION.addEventListener('change', () => {
  if (REDUCED_MOTION.matches)
    document.querySelectorAll('.keyboard-surprise').forEach((piece) => {
      piece.getAnimations().forEach((animation) => animation.finish());
    });
});
