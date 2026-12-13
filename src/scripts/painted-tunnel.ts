/*
 * Painted Tunnel: once a visit, when the footer's name band is first fully on
 * screen, a copy of the logo cat paints a tunnel in the band's free end,
 * runs at it, goes flat against it and slides off. Decoration: aria-hidden,
 * no pointer, gone when done. Loaded by src/scripts/on-demand.ts.
 */
import { PAINTED_TUNNEL_KEY } from '../lib/painted-tunnel';

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const TOTAL_MS = 4500;
/* ms from the start: when each beat ends. */
const ENTER_END = 600;
const LAND_END = 760;
const PAINT_END = 1650;
const TOSS_END = 1800;
const BACK_END = 2250;
const CROUCH_END = 2600;
const SPRINT_END = 2820;
const SPLAT_END = 2880;
const HOLD_END = 3500;
const PEEL_END = 3800;
const SLIDE_END = 4250;
const FADE_START = 4050;
const ENTER_HOPS = 2;
const BACK_HOPS = 2;
const STROKES = 4;
/* Shares of the arch's height. */
const RABBIT_SHARE = 0.6;
const BRUSH_SHARE = 0.7;
const HOP_SHARE = 0.35;
/* Arch height as a share of the band's content height, and its cap in px. */
const ARCH_SHARE = 0.8;
const ARCH_MAX = 120;
const ARCH_ASPECT = 0.7;
/* Most of the free end the arch may take; the rest is the painter's room. */
const ARCH_ROOM = 0.5;
/* px between the name and the arch. */
const TEXT_CLEARANCE = 8;
/* Cat widths: the least run-up worth a sprint. */
const MIN_RUN_UP = 1;
/* Brush angles in degrees from straight up, towards where the cat faces. */
const BRUSH_HIGH = 20;
const BRUSH_LOW = 120;
/* Cat scale pairs (width, height). */
const LAND = [1.15, 0.85] as const;
const CROUCH = [1.25, 0.75] as const;
const STRETCH = [1.35, 0.8] as const;
const FLAT = [0.25, 1.15] as const;
const PEELED = [0.45, 1.08] as const;
const PEEL_DEG = -16;
const SLIDE_DEG = -35;
/* Keyframes sampled along each hop; enough that the linear steps read as a curve. */
const HOP_STEPS = 8;

type Frame = Keyframe & { at: number };
type Pair = readonly [number, number];

let playing = false;

const playedBefore = (): boolean => {
  try {
    if (sessionStorage.getItem(PAINTED_TUNNEL_KEY)) return true;
    sessionStorage.setItem(PAINTED_TUNNEL_KEY, '1');
  } catch {
    /* Storage is unavailable; `playing` still stops a second run on this page. */
  }
  return false;
};

const keyframes = (frames: Frame[]): Keyframe[] =>
  frames.map(({ at, ...frame }) => ({ ...frame, offset: at / TOTAL_MS }));

const at = (x: number, y = 0): string => `${x}px ${y}px`;
const scale = ([x, y]: Pair): string => `${x} ${y}`;

/* x moves linearly; y follows a parabola up to `height` on each hop. */
const hops = (
  from: number,
  to: number,
  start: number,
  end: number,
  count: number,
  height: number,
): Frame[] =>
  Array.from({ length: count * HOP_STEPS + 1 }, (_, step) => {
    const t = step / (count * HOP_STEPS);
    const local = (t * count) % 1;
    return {
      at: start + (end - start) * t,
      translate: at(from + (to - from) * t, -4 * height * local * (1 - local)),
    };
  });

const element = (
  tag: string,
  style: Partial<CSSStyleDeclaration>,
): HTMLElement => {
  const node = document.createElement(tag);
  Object.assign(node.style, style);
  return node;
};

/* The name's right edge, from its line boxes rather than its wrapper. */
const textRight = (band: HTMLElement): number => {
  const range = document.createRange();
  range.selectNodeContents(band.querySelector('.footer-name-text') ?? band);
  return Math.max(...[...range.getClientRects()].map((rect) => rect.right));
};

const play = (band: HTMLElement): void => {
  const logo = document.querySelector<HTMLImageElement>('.logo-tile img');
  if (
    !logo?.naturalHeight ||
    playing ||
    REDUCED_MOTION.matches ||
    document.querySelector('[data-fall-block]')
  )
    return;
  const box = band.getBoundingClientRect();
  const style = getComputedStyle(band);
  const padBottom = parseFloat(style.paddingBottom);
  const content = box.height - parseFloat(style.paddingTop) - padBottom;
  const archLeft = textRight(band) - box.left + TEXT_CLEARANCE;
  const freeEnd = box.width - archLeft;
  const archH = Math.min(
    content * ARCH_SHARE,
    ARCH_MAX,
    (freeEnd * ARCH_ROOM) / ARCH_ASPECT,
  );
  const archW = archH * ARCH_ASPECT;
  const archMid = archLeft + archW / 2;
  const catH = archH * RABBIT_SHARE;
  const catW = (catH * logo.naturalWidth) / logo.naturalHeight;
  const ground = box.height - padBottom;
  /* The window's right edge, which the cat may back up to past the band. */
  const stageRight = document.documentElement.clientWidth - box.left;
  const paintX = archLeft + archW + catW * 0.2;
  const crouchX = stageRight - (catW * CROUCH[0]) / 2;
  if (crouchX - paintX < catW * MIN_RUN_UP || playedBefore()) return;
  playing = true;

  const layer = element('div', {
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    /* Open above; closed at the band's bottom and left and the window's right edge. */
    clipPath: `inset(-${box.height}px ${box.width - stageRight}px 0 0)`,
  });
  layer.className = 'painted-tunnel';
  layer.setAttribute('aria-hidden', 'true');

  const arch = element('div', {
    position: 'absolute',
    left: `${archLeft}px`,
    top: `${ground - archH}px`,
    width: `${archW}px`,
    height: `${archH}px`,
    borderRadius: `${archW / 2}px ${archW / 2}px 0 0`,
    background: 'var(--color-gold-text)',
  });

  /* A point at the cat's feet; the facer mirrors it to face left. */
  const mover = element('div', {
    position: 'absolute',
    left: '0',
    top: `${ground}px`,
  });
  const facer = element('div', {
    position: 'absolute',
    left: '0',
    top: '0',
    scale: '-1 1',
  });
  const body = logo.cloneNode() as HTMLImageElement;
  body.removeAttribute('class');
  Object.assign(body.style, {
    position: 'absolute',
    left: `${-catW / 2}px`,
    top: `${-catH}px`,
    width: `${catW}px`,
    height: `${catH}px`,
    maxWidth: 'none',
    transformOrigin: '50% 100%',
  });
  const brushLength = archH * BRUSH_SHARE;
  const brush = element('div', {
    position: 'absolute',
    left: `${catW * 0.25}px`,
    top: `${-catH * 0.5 - brushLength}px`,
    width: 'var(--spacing)',
    height: `${brushLength}px`,
    boxSizing: 'border-box',
    border: 'var(--border-width-thin) solid var(--color-gold-text)',
    background: 'var(--color-block-gold)',
    transformOrigin: '50% 100%',
  });
  brush.append(
    element('span', {
      position: 'absolute',
      left: '-75%',
      top: 'calc(var(--spacing) * -2.5)',
      width: '250%',
      height: 'calc(var(--spacing) * 3)',
      borderRadius: '50% 50% 15% 15%',
      background: 'var(--color-gold-text)',
    }),
  );
  facer.append(body, brush);
  mover.append(facer);
  layer.append(arch, mover);
  band.append(layer);

  /* Facing left, the cat's front edge is its left edge. */
  const against = (width: number) => archMid + (catW * width) / 2;
  const enterX = stageRight + catW;
  const hop = archH * HOP_SHARE;
  const strokeMs = (PAINT_END - LAND_END) / STROKES;
  const stroke = (i: number) => LAND_END + strokeMs * (i + 1);

  const moves: Frame[] = [
    ...hops(enterX, paintX, 0, ENTER_END, ENTER_HOPS, hop),
    { at: LAND_END, translate: at(paintX) },
    ...Array.from({ length: STROKES }, (_, i) => ({
      at: stroke(i),
      translate: at(paintX, i % 2 ? 0 : -hop / 4),
      easing: 'ease-in-out',
    })),
    { at: TOSS_END, translate: at(paintX) },
    ...hops(paintX, crouchX, TOSS_END, BACK_END, BACK_HOPS, hop / 2).slice(1),
    { at: CROUCH_END, translate: at(crouchX), easing: 'ease-in' },
    { at: SPRINT_END, translate: at(against(STRETCH[0])) },
    { at: SPLAT_END, translate: at(against(FLAT[0])) },
    { at: HOLD_END, translate: at(against(FLAT[0])), easing: 'ease-out' },
    { at: PEEL_END, translate: at(against(PEELED[0])), easing: 'ease-in' },
    { at: SLIDE_END, translate: at(against(PEELED[0]), box.height) },
    { at: TOTAL_MS, translate: at(against(PEELED[0]), box.height) },
  ];
  const pose = (time: number, size: Pair, deg = 0, easing = 'linear') => ({
    at: time,
    scale: scale(size),
    rotate: `${deg}deg`,
    easing,
  });
  const still = [1, 1] as const;
  const squashes: Frame[] = [
    pose(0, still),
    pose(ENTER_END, still, 0, 'ease-out'),
    pose(ENTER_END + (LAND_END - ENTER_END) / 2, LAND, 0, 'ease-out'),
    pose(LAND_END, still),
    pose(BACK_END, still, 0, 'ease-out'),
    pose(CROUCH_END - 120, CROUCH),
    pose(CROUCH_END, CROUCH, 0, 'ease-in'),
    pose(SPRINT_END, STRETCH, 0, 'ease-out'),
    pose(SPLAT_END, FLAT),
    pose(HOLD_END, FLAT, 0, 'ease-in-out'),
    pose(PEEL_END, PEELED, PEEL_DEG, 'ease-in'),
    pose(SLIDE_END, PEELED, SLIDE_DEG),
    pose(TOTAL_MS, PEELED, SLIDE_DEG),
  ];
  const tool = (time: number, deg: number, shown: number, easing?: string) => ({
    at: time,
    rotate: `${deg}deg`,
    opacity: shown,
    scale: `1 ${shown}`,
    ...(easing ? { easing } : {}),
  });
  const strokes: Frame[] = [
    tool(0, BRUSH_HIGH, 0),
    tool(ENTER_END, BRUSH_HIGH, 0, 'ease-out'),
    tool(LAND_END, BRUSH_HIGH, 1),
    ...Array.from({ length: STROKES }, (_, i) =>
      tool(stroke(i), i % 2 ? BRUSH_HIGH : BRUSH_LOW, 1, 'ease-in-out'),
    ),
    tool(PAINT_END, BRUSH_HIGH, 1, 'ease-in'),
    tool(TOSS_END, BRUSH_HIGH - 90, 0),
    tool(TOTAL_MS, BRUSH_HIGH - 90, 0),
  ];
  /* Painted from the near side, the cat's right, out to the left. */
  const reveal: Frame[] = [
    { at: 0, clipPath: 'inset(0 0 0 100%)', opacity: 1 },
    { at: LAND_END, clipPath: 'inset(0 0 0 100%)', opacity: 1 },
    ...Array.from({ length: STROKES }, (_, i) => ({
      at: stroke(i),
      clipPath: `inset(0 0 0 ${100 - (100 * (i + 1)) / STROKES}%)`,
      opacity: 1,
      easing: 'ease-in-out',
    })),
    {
      at: FADE_START,
      clipPath: 'inset(0 0 0 0%)',
      opacity: 1,
      easing: 'ease-in',
    },
    { at: TOTAL_MS, clipPath: 'inset(0 0 0 0%)', opacity: 0 },
  ];
  /* Easing sits on single keyframes; every other step is linear. */
  const timing = { duration: TOTAL_MS, fill: 'both' } as const;
  const animations = [
    mover.animate(keyframes(moves), timing),
    body.animate(keyframes(squashes), timing),
    brush.animate(keyframes(strokes), timing),
    arch.animate(keyframes(reveal), timing),
  ];
  const stop = (): void => {
    if (REDUCED_MOTION.matches) animations.forEach((part) => part.cancel());
  };
  const end = (): void => {
    layer.remove();
    playing = false;
    REDUCED_MOTION.removeEventListener('change', stop);
  };
  REDUCED_MOTION.addEventListener('change', stop);
  Promise.all(animations.map((part) => part.finished)).then(end, end);
};

const band = document.querySelector<HTMLElement>('.footer-name[data-on-view]');
band?.addEventListener('on-demand', () => play(band));

export {};
