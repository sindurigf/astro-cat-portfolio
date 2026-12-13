/*
 * On a theme pick, a pull cord drops from under the theme button; a copy of the
 * logo mascot hops over, pulls it and hops home, and the cord goes back up.
 * The theme has already changed; this is decoration.
 */
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const CORD_DROP_MS = 250;
const HOP_OUT_MS = 850;
const PULL_MS = 300;
const SPRING_MS = 250;
const HOP_HOME_MS = 850;
const CORD_RETRACT_MS = 250;
/* px of cord below the button, and how far the mascot pulls it past that. */
const CORD_LENGTH = 48;
const PULL_DEPTH = 22;
const KNOB_SIZE = 'calc(var(--spacing) * 3)';
const KNOB_OFFSET = 'calc(var(--spacing) * -2.5)';
/* Cord scale at the short end of its spring back, as a share of its rest length. */
const SPRING_SHORT = 0.85;
/* px above the straight line between tile and knob at the top of the arc. */
const ARC_HEIGHT = 110;
const TILT_DEG = 15;
/* px kept between the top of the arc and the top of the window, so the mascot stays on screen. */
const TOP_EDGE = 8;

let hopping = false;

const visible = (element: Element): boolean =>
  element.getClientRects().length > 0;

const dropCord = (button: DOMRect): HTMLElement => {
  const cord = document.createElement('div');
  cord.className = 'theme-cord';
  cord.setAttribute('aria-hidden', 'true');
  Object.assign(cord.style, {
    position: 'fixed',
    zIndex: '50',
    pointerEvents: 'none',
    left: `${button.left + button.width / 2}px`,
    top: `${button.bottom}px`,
    width: 'var(--border-width-thin)',
    height: `${CORD_LENGTH}px`,
    translate: '-50% 0',
    transform: 'scaleY(0)',
    transformOrigin: 'top',
    background: 'var(--color-text)',
  });
  const knob = document.createElement('span');
  Object.assign(knob.style, {
    position: 'absolute',
    left: '50%',
    bottom: KNOB_OFFSET,
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    translate: '-50% 0',
    borderRadius: '50%',
    background: 'var(--color-gold)',
  });
  cord.append(knob);
  document.body.append(cord);
  return cord;
};

const scaleY = (scale: number): Keyframe => ({ transform: `scaleY(${scale})` });

const hop = async (button: HTMLElement): Promise<void> => {
  const logo = document.querySelector<HTMLImageElement>('.logo-tile img');
  if (!logo || hopping || REDUCED_MOTION.matches || !visible(logo)) return;
  hopping = true;
  const from = logo.getBoundingClientRect();
  const to = button.getBoundingClientRect();
  const cord = dropCord(to);
  const copy = logo.cloneNode() as HTMLImageElement;
  copy.className = 'theme-hop';
  copy.setAttribute('aria-hidden', 'true');
  copy.style.left = `${from.left}px`;
  copy.style.top = `${from.top}px`;
  copy.style.height = `${from.height}px`;

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.bottom + CORD_LENGTH - from.top;
  const rise = Math.max(Math.min(dy, 0) - ARC_HEIGHT, TOP_EDGE - from.top);
  const peak = `${dx / 2}px ${rise}px`;
  const landed = `${dx}px ${dy}px`;
  const pulled = `${dx}px ${dy + PULL_DEPTH}px`;
  const stretched = 1 + PULL_DEPTH / CORD_LENGTH;
  try {
    await cord.animate([scaleY(0), scaleY(1)], {
      duration: CORD_DROP_MS,
      easing: 'ease-out',
      fill: 'forwards',
    }).finished;
    document.body.append(copy);
    logo.style.visibility = 'hidden';
    await copy.animate(
      [
        { translate: '0 0', rotate: '0deg' },
        { translate: peak, rotate: `-${TILT_DEG}deg`, offset: 0.5 },
        { translate: landed, rotate: '0deg' },
      ],
      { duration: HOP_OUT_MS, easing: 'ease-in-out', fill: 'forwards' },
    ).finished;
    const pull = {
      duration: PULL_MS,
      easing: 'ease-in',
      fill: 'forwards',
    } as const;
    await Promise.all([
      copy.animate([{ translate: landed }, { translate: pulled }], pull)
        .finished,
      cord.animate([scaleY(1), scaleY(stretched)], pull).finished,
    ]);
    await cord.animate(
      [scaleY(stretched), { ...scaleY(SPRING_SHORT), offset: 0.6 }, scaleY(1)],
      { duration: SPRING_MS, easing: 'ease-out', fill: 'forwards' },
    ).finished;
    await Promise.all([
      copy.animate(
        [
          { translate: pulled },
          { translate: peak, rotate: `${TILT_DEG}deg`, offset: 0.5 },
          { translate: '0 0', rotate: '0deg' },
        ],
        { duration: HOP_HOME_MS, easing: 'ease-in-out', fill: 'forwards' },
      ).finished,
      cord.animate([scaleY(1), scaleY(0)], {
        duration: CORD_RETRACT_MS,
        delay: HOP_HOME_MS - CORD_RETRACT_MS,
        easing: 'ease-in',
        fill: 'forwards',
      }).finished,
    ]);
  } finally {
    copy.remove();
    cord.remove();
    logo.style.visibility = '';
    hopping = false;
  }
};

/* src/scripts/on-demand.ts loads this file on the first click in a theme fieldset, then dispatches on-demand on every click; the cord drops from the button that opened the menu. */
document.querySelectorAll('.theme-menu fieldset').forEach((fieldset) => {
  fieldset.addEventListener('on-demand', () => {
    const menu = fieldset.closest('.theme-menu')!;
    const button = [
      ...document.querySelectorAll<HTMLElement>(
        `.theme-switch[popovertarget="${menu.id}"]`,
      ),
    ].find(visible);
    if (button) void hop(button);
  });
});

/* Reduced motion switched on mid-hop ends it at once. */
REDUCED_MOTION.addEventListener('change', () => {
  if (REDUCED_MOTION.matches)
    document.querySelectorAll('.theme-hop, .theme-cord').forEach((part) => {
      part.getAnimations().forEach((animation) => animation.finish());
    });
});
