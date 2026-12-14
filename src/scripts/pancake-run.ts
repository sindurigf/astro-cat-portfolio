/*
 * Pancake: on /contact/sent/, a copy of the logo mascot drops onto a copy of the
 * Send button, is pressed flat with it, springs back up and pops away. The
 * message is already sent; this is decoration, played once on load.
 */
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const TOTAL_MS = 2600;
const BUTTON_LABEL = 'Send Message';
/* px kept clear between the copy and the card's text, and inside the card's edge. */
const CLEARANCE = 32;
/* px above the window top where the mascot starts its drop. */
const DROP_START = 16;
/* px the mascot rises on its spring back. */
const SPRING_HEIGHT = 56;
const FLAT = 'scale(2.2, 0.28)';
const FLATTER = 'scale(2.4, 0.22)';
const STRETCH = 'scale(0.8, 1.3)';
const LAND = 'scale(1.15, 0.85)';
/* The copy is drawn larger than the logo so the squash reads at the button's size. */
const MASCOT_SCALE = 1.5;
/* Share of the logo image's height below the mascot's feet: transparent margin in the SVG. */
const FOOT_MARGIN = 0;

type Box = { left: number; top: number; width: number; height: number };

let played = false;

/* Keyframe offsets are fractions of TOTAL_MS. */
const at = (ms: number): number => ms / TOTAL_MS;

const textRight = (card: Element): number =>
  Math.max(
    ...[...card.children].map((child) => child.getBoundingClientRect().right),
  );

const freeArea = (card: Element, button: Box): Box | undefined => {
  const rect = card.getBoundingClientRect();
  const left = textRight(card) + CLEARANCE;
  const right = rect.right - CLEARANCE;
  const top = rect.top + CLEARANCE * 2;
  if (right - left < button.width || top + button.height > innerHeight)
    return undefined;
  return {
    left: left + (right - left - button.width) / 2,
    top,
    width: button.width,
    height: button.height,
  };
};

const place = (element: HTMLElement, box: Box): void => {
  Object.assign(element.style, {
    left: `${box.left + scrollX}px`,
    top: `${box.top + scrollY}px`,
  });
};

const decorative = (element: HTMLElement): HTMLElement => {
  element.className += ' pancake';
  element.setAttribute('aria-hidden', 'true');
  element.inert = true;
  Object.assign(element.style, {
    position: 'absolute',
    zIndex: '40',
    pointerEvents: 'none',
    margin: '0',
  });
  return element;
};

/* The throw is the button's own shadow offset, so the press matches the real one. */
const throwOf = (button: HTMLElement): number =>
  parseFloat(
    getComputedStyle(button).boxShadow.match(/(-?[\d.]+)px/)?.[1] ?? '0',
  );

const play = async (): Promise<void> => {
  const logo = document.querySelector<HTMLImageElement>('.logo-tile img');
  const card = document.querySelector('main .card-ground');
  if (played || REDUCED_MOTION.matches || !logo || !card) return;
  played = true;

  const button = decorative(document.createElement('span'));
  button.className = 'btn-primary contact-submit pancake';
  button.textContent = BUTTON_LABEL;
  button.style.visibility = 'hidden';
  document.body.append(button);
  const size = button.getBoundingClientRect();
  const area = freeArea(card, {
    left: 0,
    top: 0,
    width: size.width,
    height: size.height,
  });
  if (!area) {
    button.remove();
    return;
  }
  place(button, area);

  const mascotHeight = logo.getBoundingClientRect().height * MASCOT_SCALE;
  const mascot = decorative(document.createElement('div'));
  const body = logo.cloneNode() as HTMLImageElement;
  body.removeAttribute('class');
  Object.assign(body.style, {
    display: 'block',
    height: `${mascotHeight}px`,
    width: 'auto',
    maxWidth: 'none',
    transformOrigin: `50% ${(1 - FOOT_MARGIN) * 100}%`,
  });
  mascot.append(body);
  document.body.append(mascot);
  const mascotWidth = body.getBoundingClientRect().width;
  place(mascot, {
    left: area.left + (area.width - mascotWidth) / 2,
    top: area.top - mascotHeight * (1 - FOOT_MARGIN),
    width: mascotWidth,
    height: mascotHeight,
  });

  const rest = getComputedStyle(button).boxShadow;
  const lift = throwOf(button);
  const pressed = `${lift}px ${lift}px`;
  const above = -(area.top - mascotHeight + mascotHeight + DROP_START);
  const options = { duration: TOTAL_MS, fill: 'forwards' } as const;
  button.style.visibility = '';

  const parts = [
    button.animate(
      [
        { offset: 0, scale: '0.6', opacity: 0, easing: 'ease-out' },
        { offset: at(250), scale: '1', opacity: 1 },
        {
          offset: at(700),
          translate: '0 0',
          boxShadow: rest,
          easing: 'ease-out',
        },
        {
          offset: at(760),
          translate: pressed,
          boxShadow: '0 0 0 var(--color-red)',
        },
        {
          offset: at(1550),
          translate: pressed,
          boxShadow: '0 0 0 var(--color-red)',
          easing: 'cubic-bezier(0.3, 1.6, 0.6, 1)',
        },
        { offset: at(1700), translate: '0 0', boxShadow: rest },
        { offset: at(2350), scale: '1', opacity: 1, easing: 'ease-in' },
        { offset: 1, scale: '0.6', opacity: 0 },
      ],
      options,
    ),
    mascot.animate(
      [
        { offset: 0, translate: `0 ${above}px` },
        { offset: at(300), translate: `0 ${above}px`, easing: 'ease-in' },
        { offset: at(700), translate: '0 0' },
        { offset: at(760), translate: pressed },
        { offset: at(1550), translate: pressed, easing: 'ease-out' },
        {
          offset: at(1800),
          translate: `0 ${-SPRING_HEIGHT}px`,
          easing: 'ease-in',
        },
        { offset: at(2000), translate: '0 0' },
        { offset: 1, translate: '0 0' },
      ],
      options,
    ),
    body.animate(
      [
        { offset: 0, transform: 'none' },
        {
          offset: at(700),
          transform: STRETCH.replace('1.3', '1.15'),
          easing: 'ease-out',
        },
        { offset: at(780), transform: FLAT },
        { offset: at(1450), transform: FLAT, easing: 'ease-in' },
        { offset: at(1550), transform: FLATTER, easing: 'ease-out' },
        { offset: at(1700), transform: STRETCH, easing: 'ease-out' },
        { offset: at(1800), transform: 'none' },
        { offset: at(1980), transform: STRETCH.replace('1.3', '1.1') },
        { offset: at(2040), transform: LAND, easing: 'ease-out' },
        { offset: at(2200), transform: 'none', opacity: 1, easing: 'ease-out' },
        {
          offset: at(2320),
          transform: 'scale(1.3)',
          opacity: 1,
          easing: 'ease-in',
        },
        { offset: at(2450), transform: 'scale(0)', opacity: 0 },
        { offset: 1, transform: 'scale(0)', opacity: 0 },
      ],
      options,
    ),
  ];
  try {
    await Promise.all(parts.map((part) => part.finished));
  } finally {
    button.remove();
    mascot.remove();
  }
};

/* Reduced motion switched on mid-run ends it at once. */
REDUCED_MOTION.addEventListener('change', () => {
  if (REDUCED_MOTION.matches)
    document.querySelectorAll('.pancake').forEach((part) => {
      part
        .getAnimations({ subtree: true })
        .forEach((animation) => animation.finish());
    });
});

/* The copy and the free area are measured, so wait for the web font's metrics. */
void document.fonts.ready.then(play);

export {};
