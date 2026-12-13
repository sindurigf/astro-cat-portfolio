/*
 * On a theme pick, a copy of the logo mascot hops onto the theme button,
 * presses it and hops home. The theme has already changed; this is decoration.
 */
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const HOP_OUT_MS = 1100;
const HOP_HOME_MS = 1000;
const PRESS_MS = 260;
/* px above the straight line between tile and button at the top of the arc. */
const ARC_HEIGHT = 110;
const TILT_DEG = 15;
/* px kept between the top of the arc and the top of the window, so the mascot stays on screen. */
const TOP_EDGE = 8;
/* px the mascot sinks onto the button, and the button into its throw. */
const PRESS_DEPTH = 4;

let hopping = false;

const visible = (element: Element): boolean =>
  element.getClientRects().length > 0;

const hop = async (button: HTMLElement): Promise<void> => {
  const logo = document.querySelector<HTMLImageElement>('.logo-tile img');
  if (!logo || hopping || REDUCED_MOTION.matches || !visible(logo)) return;
  hopping = true;
  const from = logo.getBoundingClientRect();
  const to = button.getBoundingClientRect();
  const copy = logo.cloneNode() as HTMLImageElement;
  copy.className = 'theme-hop';
  copy.setAttribute('aria-hidden', 'true');
  copy.style.left = `${from.left}px`;
  copy.style.top = `${from.top}px`;
  copy.style.height = `${from.height}px`;
  document.body.append(copy);
  logo.style.visibility = 'hidden';

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top - from.bottom + PRESS_DEPTH;
  const rise = Math.max(Math.min(dy, 0) - ARC_HEIGHT, TOP_EDGE - from.top);
  const peak = `${dx / 2}px ${rise}px`;
  const landed = `${dx}px ${dy}px`;
  try {
    await copy.animate(
      [
        { translate: '0 0', rotate: '0deg' },
        { translate: peak, rotate: `-${TILT_DEG}deg`, offset: 0.45 },
        { translate: landed, rotate: '0deg', offset: 0.85 },
        { translate: `${dx}px ${dy + PRESS_DEPTH}px` },
      ],
      { duration: HOP_OUT_MS, easing: 'ease-in-out', fill: 'forwards' },
    ).finished;
    button.animate(
      [
        { translate: '0 0' },
        { translate: `0 ${PRESS_DEPTH}px` },
        { translate: '0 0' },
      ],
      { duration: PRESS_MS },
    );
    await copy.animate(
      [
        { translate: `${dx}px ${dy + PRESS_DEPTH}px` },
        { translate: peak, rotate: `${TILT_DEG}deg`, offset: 0.5 },
        { translate: '0 0', rotate: '0deg' },
      ],
      { duration: HOP_HOME_MS, easing: 'ease-in-out', fill: 'forwards' },
    ).finished;
  } finally {
    copy.remove();
    logo.style.visibility = '';
    hopping = false;
  }
};

/* src/scripts/on-demand.ts loads this file on the first click in a theme fieldset, then dispatches on-demand on every click; the hop lands on the button that opened the menu. */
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
    document.querySelectorAll('.theme-hop').forEach((copy) => {
      copy.getAnimations().forEach((animation) => animation.finish());
    });
});
