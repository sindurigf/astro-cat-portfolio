/*
 * Wrong Page: once per 404 load, a burrow opens on the top edge of the first
 * card; a copy of the logo mascot pops out, looks both ways, reads a
 * map, does a double take at you, shrugs and sinks back. Decoration only.
 */
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const START_DELAY_MS = 500;
const TOTAL_MS = 4200;
/* px: hole size, gaps kept clear of the sticker, the card corner and the hero above. */
const HOLE_WIDTH = 60;
const HOLE_HEIGHT = 16;
const STICKER_GAP = 16;
const CORNER_GAP = 12;
const HERO_GAP = 14;
/* px: the mascot's height never exceeds the logo's or drops below this. */
const MIN_MASCOT = 30;
/* Map size as a share of the mascot's height. */
const MAP_WIDTH = 0.62;
const MAP_HEIGHT = 0.44;
/* Map viewBox units. */
const MAP_W = 40;
const MAP_H = 28;
const ROUTE = 'M5 22 C 12 22, 10 9, 18 12 S 26 21, 31 8';
const ROUTE_DASH = '3 2.2';

type Frames = Keyframe[];

/* Offsets are fractions of TOTAL_MS; one table per layer so each phase lines up. */
const HOLE_FRAMES: Frames = [
  { offset: 0, scale: '0 0.4', easing: 'cubic-bezier(.3,1.6,.6,1)' },
  { offset: 0.07, scale: '1 1' },
  { offset: 0.9, scale: '1 1', easing: 'ease-in' },
  { offset: 0.97, scale: '0 0.4' },
  { offset: 1, scale: '0 0.4' },
];

/* translate as a share of the mascot's height: 1 is fully down the hole. */
const rise = (y: number) => `0 calc(${y} * var(--wp-h))`;
const RISE_FRAMES: Frames = [
  { offset: 0, translate: rise(1.15) },
  {
    offset: 0.08,
    translate: rise(1.15),
    easing: 'cubic-bezier(.2,.9,.3,1.25)',
  },
  { offset: 0.15, translate: rise(-0.12), easing: 'ease-in' },
  { offset: 0.19, translate: rise(0) },
  { offset: 0.6, translate: rise(0), easing: 'cubic-bezier(.2,1.6,.5,1)' },
  { offset: 0.635, translate: rise(-0.14), easing: 'ease-in' },
  { offset: 0.67, translate: rise(0) },
  { offset: 0.84, translate: rise(0), easing: 'cubic-bezier(.5,-0.4,.9,.6)' },
  { offset: 0.91, translate: rise(1.15) },
  { offset: 1, translate: rise(1.15) },
];

/* Mirror to look the other way; the logo mascot faces right. */
const FLIP_FRAMES: Frames = [
  { offset: 0, scale: '1 1' },
  { offset: 0.22, scale: '1 1', easing: 'ease-in-out' },
  { offset: 0.226, scale: '-1 1' },
  { offset: 0.3, scale: '-1 1', easing: 'ease-in-out' },
  { offset: 0.306, scale: '1 1' },
  { offset: 1, scale: '1 1' },
];

const BODY_FRAMES: Frames = [
  { offset: 0, scale: '0.8 1.25', rotate: '0deg' },
  { offset: 0.15, scale: '0.88 1.16', rotate: '0deg', easing: 'ease-out' },
  { offset: 0.19, scale: '1.22 0.78', rotate: '0deg', easing: 'ease-out' },
  { offset: 0.22, scale: '0.96 1.04', rotate: '0deg', easing: 'ease-in-out' },
  { offset: 0.24, scale: '1 1', rotate: '0deg' },
  { offset: 0.4, scale: '1 1', rotate: '0deg', easing: 'ease-in-out' },
  { offset: 0.45, scale: '1 1', rotate: '-9deg', easing: 'ease-in-out' },
  { offset: 0.5, scale: '1 1', rotate: '-6deg', easing: 'ease-in-out' },
  { offset: 0.54, scale: '1 1', rotate: '-11deg', easing: 'ease-out' },
  { offset: 0.56, scale: '1 1', rotate: '0deg', easing: 'ease-in-out' },
  { offset: 0.58, scale: '1 1', rotate: '-9deg' },
  { offset: 0.6, scale: '1.12 0.88', rotate: '-9deg', easing: 'ease-out' },
  { offset: 0.635, scale: '0.86 1.18', rotate: '0deg', easing: 'ease-in' },
  { offset: 0.67, scale: '1.16 0.84', rotate: '0deg', easing: 'ease-out' },
  { offset: 0.7, scale: '1 1', rotate: '0deg' },
  { offset: 0.74, scale: '1 1', rotate: '0deg', easing: 'ease-out' },
  { offset: 0.76, scale: '1.04 0.9', rotate: '4deg', easing: 'ease-in-out' },
  { offset: 0.79, scale: '1.04 0.9', rotate: '-4deg', easing: 'ease-in' },
  { offset: 0.81, scale: '1 1', rotate: '0deg', easing: 'ease-out' },
  { offset: 0.84, scale: '1.18 0.82', rotate: '0deg', easing: 'ease-in' },
  { offset: 0.88, scale: '0.85 1.2', rotate: '0deg' },
  { offset: 1, scale: '0.85 1.2', rotate: '0deg' },
];

const MAP_FRAMES: Frames = [
  { offset: 0, scale: '0 0', rotate: '-30deg', opacity: 0 },
  {
    offset: 0.33,
    scale: '0 0',
    rotate: '-30deg',
    opacity: 0,
    easing: 'cubic-bezier(.3,1.7,.6,1)',
  },
  { offset: 0.38, scale: '1 1', rotate: '6deg', opacity: 1 },
  { offset: 0.6, scale: '1 1', rotate: '6deg', opacity: 1, easing: 'ease-out' },
  {
    offset: 0.635,
    scale: '1 1',
    rotate: '-14deg',
    opacity: 1,
    easing: 'ease-in',
  },
  { offset: 0.67, scale: '1 1', rotate: '4deg', opacity: 1 },
  { offset: 0.73, scale: '1 1', rotate: '4deg', opacity: 1, easing: 'ease-in' },
  { offset: 0.76, scale: '0 1', rotate: '4deg', opacity: 1 },
  { offset: 0.77, scale: '0 1', rotate: '4deg', opacity: 0 },
  { offset: 1, scale: '0 1', rotate: '4deg', opacity: 0 },
];

let played = false;

const visible = (element: Element): boolean =>
  element.getClientRects().length > 0;

const part = (style: Partial<CSSStyleDeclaration>): HTMLDivElement => {
  const element = document.createElement('div');
  Object.assign(element.style, { position: 'absolute', ...style });
  return element;
};

/* Styles through CSSOM: the CSP blocks style attributes. */
const svg = (
  name: string,
  attributes: Record<string, string>,
  style: Record<string, string> = {},
): SVGElement => {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes))
    element.setAttribute(key, value);
  for (const [key, value] of Object.entries(style))
    element.style.setProperty(key, value);
  return element;
};

const drawMap = (width: number, height: number): HTMLDivElement => {
  const map = part({
    width: `${width}px`,
    height: `${height}px`,
    background: 'var(--color-block-light)',
    border: 'var(--border-width-thin) solid var(--color-block-ink)',
  });
  const art = svg(
    'svg',
    {
      viewBox: `0 0 ${MAP_W} ${MAP_H}`,
      width: '100%',
      height: '100%',
      preserveAspectRatio: 'none',
    },
    { 'forced-color-adjust': 'auto' },
  );
  const fold = (x: number) =>
    svg(
      'path',
      {
        d: `M${x} 0 V${MAP_H}`,
      },
      {
        stroke: 'var(--color-block-ink)',
        'stroke-width': '0.8',
        opacity: '0.35',
      },
    );
  art.append(
    fold(MAP_W / 3),
    fold((2 * MAP_W) / 3),
    svg(
      'path',
      {
        d: ROUTE,
        fill: 'none',
        'stroke-dasharray': ROUTE_DASH,
        'stroke-linecap': 'round',
      },
      { stroke: 'var(--color-light-red-text)', 'stroke-width': '2.2' },
    ),
    svg(
      'circle',
      {
        cx: '31',
        cy: '8',
        r: '2.6',
      },
      { fill: 'var(--color-light-red-text)' },
    ),
  );
  map.append(art);
  return map;
};

/* The burrow sits on the card's top edge, right of its sticker; the mascot fits the gap below what is drawn above it. */
const place = (card: HTMLElement, logo: HTMLImageElement) => {
  const box = card.getBoundingClientRect();
  const sticker = card.querySelector('.sticker')?.getBoundingClientRect();
  const left = (sticker?.right ?? box.left) + STICKER_GAP;
  const right = box.right - CORNER_GAP;
  const x = Math.max(left + HOLE_WIDTH / 2, right - HOLE_WIDTH * 1.5);
  let ceiling = 0;
  /* Only what is drawn in the hole's column counts. */
  for (const element of card
    .closest('.band')
    ?.previousElementSibling?.querySelectorAll('*') ?? []) {
    const r = element.getBoundingClientRect();
    if (
      r.left < x + HOLE_WIDTH &&
      r.right > x - HOLE_WIDTH &&
      r.bottom <= box.top
    )
      ceiling = Math.max(ceiling, r.bottom);
  }
  const height = Math.min(
    logo.getBoundingClientRect().height,
    box.top - ceiling - HERO_GAP,
  );
  if (right - left < HOLE_WIDTH || height < MIN_MASCOT) return undefined;
  return {
    x: scrollX + x,
    y: scrollY + box.top,
    height,
    width: (height * logo.naturalWidth) / logo.naturalHeight,
  };
};

const play = async (): Promise<void> => {
  const card = document.querySelector<HTMLElement>('.band .card');
  const logo = document.querySelector<HTMLImageElement>('.logo-tile img');
  if (played || REDUCED_MOTION.matches || !card || !logo || !visible(card))
    return;
  const spot = place(card, logo);
  if (!spot) return;
  played = true;

  const scene = part({
    left: `${spot.x}px`,
    top: `${spot.y}px`,
    zIndex: '40',
    pointerEvents: 'none',
  });
  scene.className = 'wrong-page';
  scene.setAttribute('aria-hidden', 'true');
  scene.style.setProperty('--wp-h', `${spot.height}px`);

  const hole = part({
    left: `${-HOLE_WIDTH / 2}px`,
    top: `${-HOLE_HEIGHT / 2}px`,
    width: `${HOLE_WIDTH}px`,
    height: `${HOLE_HEIGHT}px`,
    borderRadius: '50%',
    background: 'var(--color-block-ink)',
    border: 'var(--border-width-thin) solid var(--color-text)',
  });
  /* Clipped at the hole's centre line, so the mascot rises out of it. */
  const clip = part({
    left: `${-spot.width * 1.5}px`,
    bottom: '0',
    width: `${spot.width * 3}px`,
    height: `${spot.height * 2}px`,
    overflow: 'hidden',
  });
  const riser = part({
    left: `${spot.width}px`,
    bottom: '0',
    width: `${spot.width}px`,
    height: `${spot.height}px`,
  });
  const flip = part({ inset: '0' });
  const body = logo.cloneNode() as HTMLImageElement;
  body.removeAttribute('class');
  Object.assign(body.style, {
    display: 'block',
    width: '100%',
    height: '100%',
    maxWidth: 'none',
    transformOrigin: '50% 100%',
  });
  const map = drawMap(spot.height * MAP_WIDTH, spot.height * MAP_HEIGHT);
  Object.assign(map.style, {
    left: `${spot.width * 0.45}px`,
    top: `${spot.height * 0.42}px`,
    transformOrigin: '10% 90%',
  });
  flip.append(body);
  riser.append(flip, map);
  clip.append(riser);
  scene.append(hole, clip);
  document.body.append(scene);

  const timing = { duration: TOTAL_MS, fill: 'forwards' } as const;
  try {
    await Promise.all([
      hole.animate(HOLE_FRAMES, timing).finished,
      riser.animate(RISE_FRAMES, timing).finished,
      flip.animate(FLIP_FRAMES, timing).finished,
      body.animate(BODY_FRAMES, timing).finished,
      map.animate(MAP_FRAMES, timing).finished,
    ]);
  } finally {
    scene.remove();
  }
};

setTimeout(() => void play(), START_DELAY_MS);

/* Reduced motion switched on mid-run ends it at once. */
REDUCED_MOTION.addEventListener('change', () => {
  if (REDUCED_MOTION.matches)
    document.querySelectorAll('.wrong-page').forEach((scene) => {
      scene
        .getAnimations({ subtree: true })
        .forEach((animation) => animation.finish());
    });
});

export {};
