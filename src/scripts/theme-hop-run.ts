/*
 * On a theme pick, a pull cord drops from under the theme button; a copy of the
 * logo mascot hops over, pulls it and hops home, and the cord goes back up.
 * theme-switch.ts paints a pick at once; this puts the old theme back until the
 * pull. Without the hop (reduced motion, no room, a pick mid-hop) it stays.
 */
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const CORD_DROP_MS = 250;
const CROUCH_MS = 150;
const ARC_MS = 650;
const HANG_MS = 120;
const PULL_MS = 300;
const DROP_MS = 200;
const SPRING_MS = 250;
const LAND_MS = 150;
const CORD_RETRACT_MS = 250;
/* px of cord below the button, how far the mascot pulls it past that, and how far it falls on release. */
const CORD_LENGTH = 48;
const PULL_DEPTH = 22;
const DROP_DEPTH = 16;
const KNOB_SIZE = 'calc(var(--spacing) * 3)';
const KNOB_OFFSET = 'calc(var(--spacing) * -2.5)';
/* Cord scale at the short end of its spring back, as a share of its rest length. */
const SPRING_SHORT = 0.85;
/* Width and height scale of the mascot squashed on a crouch or landing. */
const SQUASH = '1.15 0.8';
/* px above the higher end of an arc at its top. */
const ARC_HEIGHT = 110;
/* px kept between the top of the arc and the top of the window, so the mascot stays on screen. */
const TOP_EDGE = 8;
/* Keyframes sampled along each arc; enough that the linear steps read as a curve. */
const ARC_STEPS = 24;

type Point = { x: number; y: number };

/* Longest a pick is held back should the hop stall; past the time to the pull. */
const HOLD_LIMIT_MS = 2000;

const root = document.documentElement;
let hopping = false;
let themeBeforePick: string | undefined;
let hopBeforePick = false;
let pickSeen = false;
let hopCalledForPick = false;
let holdLimit = 0;

/* Resolves `system` as theme-switch.ts `resolve` does. */
const showPick = (): void => {
  clearTimeout(holdLimit);
  const choice = document.querySelector<HTMLInputElement>(
    '.theme-menu input[type="radio"]:checked',
  )?.value;
  if (!choice) return;
  root.dataset.theme =
    choice !== 'system'
      ? choice
      : matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
};

const inThemeChoices = (event: Event): boolean =>
  (event.target as Element).closest('.theme-menu fieldset') !== null;

const visible = (element: Element): boolean =>
  element.getClientRects().length > 0;

const at = ({ x, y }: Point): string => `${x}px ${y}px`;

/* A parabola from start to end: x moves linearly, y peaks at apexY (window offset from the tile, negative is up). */
const arc = (start: Point, end: Point, apexY: number): Keyframe[] => {
  const rise = apexY - start.y;
  const fall = end.y - start.y;
  const b = 2 * rise - 2 * Math.sqrt(rise * (rise - fall));
  const a = fall - b;
  return Array.from({ length: ARC_STEPS + 1 }, (_, step) => {
    const t = step / ARC_STEPS;
    return {
      translate: at({
        x: start.x + (end.x - start.x) * t,
        y: start.y + a * t * t + b * t,
      }),
    };
  });
};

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

const squash = (body: HTMLElement, from: string, to: string, ms: number) =>
  body.animate([{ scale: from }, { scale: to }], {
    duration: ms,
    easing: 'ease-out',
    fill: 'forwards',
  }).finished;

const hop = async (button: HTMLElement): Promise<void> => {
  const logo = document.querySelector<HTMLImageElement>('.logo-tile img');
  if (!logo || hopping || REDUCED_MOTION.matches || !visible(logo)) return;
  hopping = true;
  const from = logo.getBoundingClientRect();
  const to = button.getBoundingClientRect();
  const cord = dropCord(to);
  const copy = document.createElement('div');
  copy.className = 'theme-hop';
  copy.setAttribute('aria-hidden', 'true');
  copy.style.left = `${from.left}px`;
  copy.style.top = `${from.top}px`;
  const body = logo.cloneNode() as HTMLImageElement;
  body.removeAttribute('class');
  Object.assign(body.style, {
    display: 'block',
    height: `${from.height}px`,
    width: 'auto',
    maxWidth: 'none',
    transformOrigin: '50% 100%',
  });
  copy.append(body);

  const home = { x: 0, y: 0 };
  const knob = {
    x: to.left + to.width / 2 - (from.left + from.width / 2),
    y: to.bottom + CORD_LENGTH - from.top,
  };
  const pulled = { x: knob.x, y: knob.y + PULL_DEPTH };
  const dropped = { x: knob.x, y: pulled.y + DROP_DEPTH };
  const higher = Math.min(knob.y, 0);
  const apexY = Math.min(
    Math.max(higher - ARC_HEIGHT, TOP_EDGE - from.top),
    higher,
  );
  const stretched = 1 + PULL_DEPTH / CORD_LENGTH;
  const move = (frames: Keyframe[], duration: number, easing = 'linear') =>
    copy.animate(frames, { duration, easing, fill: 'forwards' }).finished;
  try {
    await cord.animate([scaleY(0), scaleY(1)], {
      duration: CORD_DROP_MS,
      easing: 'ease-out',
      fill: 'forwards',
    }).finished;
    if (REDUCED_MOTION.matches) return;
    document.body.append(copy);
    logo.style.visibility = 'hidden';
    await squash(body, '1 1', SQUASH, CROUCH_MS);
    if (REDUCED_MOTION.matches) return;
    void squash(body, SQUASH, '1 1', CROUCH_MS);
    await move(arc(home, knob, apexY), ARC_MS);
    if (REDUCED_MOTION.matches) return;
    await new Promise((resolve) => setTimeout(resolve, HANG_MS));
    const pull = {
      duration: PULL_MS,
      easing: 'ease-in-out',
      fill: 'forwards',
    } as const;
    showPick();
    await Promise.all([
      move(
        [{ translate: at(knob) }, { translate: at(pulled) }],
        PULL_MS,
        'ease-in-out',
      ),
      cord.animate([scaleY(1), scaleY(stretched)], pull).finished,
    ]);
    if (REDUCED_MOTION.matches) return;
    await Promise.all([
      move(
        [{ translate: at(pulled) }, { translate: at(dropped) }],
        DROP_MS,
        'ease-in',
      ),
      cord.animate(
        [
          scaleY(stretched),
          { ...scaleY(SPRING_SHORT), offset: 0.6 },
          scaleY(1),
        ],
        { duration: SPRING_MS, easing: 'ease-out', fill: 'forwards' },
      ).finished,
    ]);
    if (REDUCED_MOTION.matches) return;
    await Promise.all([
      move(arc(dropped, home, apexY), ARC_MS),
      cord.animate([scaleY(1), scaleY(0)], {
        duration: CORD_RETRACT_MS,
        delay: ARC_MS - CORD_RETRACT_MS,
        easing: 'ease-in',
        fill: 'forwards',
      }).finished,
    ]);
    if (REDUCED_MOTION.matches) return;
    await squash(body, '1 1', SQUASH, LAND_MS / 2);
    await squash(body, SQUASH, '1 1', LAND_MS / 2);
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
    hopCalledForPick = true;
    /* A hop that ends early, fails or cannot start still shows the pick. */
    void (button ? hop(button) : Promise.resolve()).finally(showPick);
  });
});

/* A label click and the radio click it forwards are one pick; the first one counts. */
document.addEventListener(
  'click',
  (event) => {
    if (pickSeen || !inThemeChoices(event)) return;
    pickSeen = true;
    setTimeout(() => (pickSeen = false));
    themeBeforePick = root.dataset.theme;
    hopBeforePick = hopping;
    hopCalledForPick = false;
  },
  true,
);

/*
 * Bubbles to the document after theme-switch.ts has painted the pick. A pointer
 * pick has called the hop by now, a keyboard pick has not; one already over keeps the pick.
 */
document.addEventListener('change', (event) => {
  if (
    !inThemeChoices(event) ||
    hopBeforePick ||
    (hopCalledForPick && !hopping) ||
    REDUCED_MOTION.matches ||
    document.hidden ||
    !themeBeforePick
  )
    return;
  root.dataset.theme = themeBeforePick;
  holdLimit = window.setTimeout(showPick, HOLD_LIMIT_MS);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) showPick();
});

/* Reduced motion switched on mid-hop ends it at once. */
REDUCED_MOTION.addEventListener('change', () => {
  if (REDUCED_MOTION.matches)
    document.querySelectorAll('.theme-hop, .theme-cord').forEach((part) => {
      part
        .getAnimations({ subtree: true })
        .forEach((animation) => animation.finish());
    });
});
