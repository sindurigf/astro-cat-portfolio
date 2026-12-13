/*
 * Three copies of the logo cat hop along the bottom edge of the window and
 * off the far side. Decoration: aria-hidden, no pointer, gone when done.
 */
import { SURPRISE_EVENT } from '../lib/keyboard-surprises';

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const CATS = 3;
/* ms: each cat's run, and the gap between starts; the last ends at about 2.6s. */
const RUN_MS = 2100;
const STAGGER_MS = 250;
const HOPS = 4;
/* px: the cat's height, and the top of each hop above the bottom edge. */
const HEIGHT = 48;
const HOP_HEIGHT = 40;
const TILT_DEG = 8;

let running = false;

const frames = (distance: number): Keyframe[] => {
  const steps: Keyframe[] = [];
  for (let hop = 0; hop < HOPS; hop += 1) {
    const at = hop / HOPS;
    const mid = (hop + 0.5) / HOPS;
    steps.push(
      { offset: at, translate: `${distance * at}px 0`, rotate: '0deg' },
      {
        offset: mid,
        translate: `${distance * mid}px -${HOP_HEIGHT}px`,
        rotate: `-${TILT_DEG}deg`,
        easing: 'ease-in',
      },
    );
  }
  steps.push({ offset: 1, translate: `${distance}px 0`, rotate: '0deg' });
  return steps;
};

const hop = async (): Promise<void> => {
  const logo = document.querySelector<HTMLImageElement>('.logo-tile img');
  if (!logo || running || REDUCED_MOTION.matches) return;
  running = true;
  const distance = document.documentElement.clientWidth + HEIGHT * 2;
  const cats = Array.from({ length: CATS }, () => {
    const cat = logo.cloneNode() as HTMLImageElement;
    cat.className = 'keyboard-surprise-cat';
    cat.alt = '';
    cat.removeAttribute('id');
    cat.setAttribute('aria-hidden', 'true');
    cat.style.height = `${HEIGHT}px`;
    cat.style.left = `-${HEIGHT * 2}px`;
    document.body.append(cat);
    return cat;
  });
  try {
    await Promise.all(
      cats.map(
        (cat, index) =>
          cat.animate(frames(distance), {
            duration: RUN_MS,
            delay: index * STAGGER_MS,
            easing: 'linear',
            fill: 'both',
          }).finished,
      ),
    );
  } finally {
    for (const cat of cats) cat.remove();
    running = false;
  }
};

addEventListener(SURPRISE_EVENT, () => {
  hop().catch(reportError);
});

/* Reduced motion switched on mid-run ends it at once. */
REDUCED_MOTION.addEventListener('change', () => {
  if (REDUCED_MOTION.matches)
    document.querySelectorAll('.keyboard-surprise-cat').forEach((cat) => {
      cat.getAnimations().forEach((animation) => animation.finish());
    });
});
