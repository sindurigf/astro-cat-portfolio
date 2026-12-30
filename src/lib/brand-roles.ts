import { ratio } from '../../scripts/contrast-table.mjs';
import { colors } from './brand';

/* Color, one part per role: its tokens and the one pair it is read on, with the ratio measured from the token hex values. */

export type Mode = 'dark' | 'light';
type Kind = 'text' | 'edge' | 'throw';

const NEEDS: Record<Kind, number> = { text: 7, edge: 3, throw: 4.5 };
const VERDICT: Record<Kind, string> = {
  text: `needs ${NEEDS.text}:1 AAA`,
  edge: `needs ${NEEDS.edge}:1`,
  throw: `needs ${NEEDS.throw}:1`,
};
const RATIO_DIGITS = 2;
const MODES: readonly Mode[] = ['dark', 'light'];
const GROUNDS = ['background', 'surface'] as const;

/** The ratio every text color reaches, for the facts on /brand. */
export const TEXT_TARGET_RATIO = NEEDS.text;

type Paint = 'fill' | 'glyph' | 'empty';

interface Swatch {
  paint: Paint;
  cls: string;
}

/* A text color is drawn as "Aa" and cyan stays unpainted, as the design rules ask; class names are literal so Tailwind builds them. */
const SWATCH: Record<string, Swatch> = {
  background: { paint: 'fill', cls: 'bg-background' },
  surface: { paint: 'fill', cls: 'bg-surface' },
  'block-gold': { paint: 'fill', cls: 'bg-block-gold' },
  'block-light': { paint: 'fill', cls: 'bg-block-light' },
  'block-ink': { paint: 'fill', cls: 'bg-block-ink' },
  border: { paint: 'fill', cls: 'bg-border' },
  'fill-edge': { paint: 'fill', cls: 'bg-fill-edge' },
  'code-edge': { paint: 'fill', cls: 'bg-code-edge' },
  text: { paint: 'glyph', cls: 'text-text' },
  subtle: { paint: 'glyph', cls: 'text-subtle' },
  gold: { paint: 'glyph', cls: 'text-gold' },
  cyan: { paint: 'empty', cls: '' },
  red: { paint: 'fill', cls: 'bg-red' },
  'red-text': { paint: 'glyph', cls: 'bg-error-fill text-red-text' },
  'error-fill': { paint: 'fill', cls: 'bg-error-fill' },
  'sticker-text': { paint: 'glyph', cls: 'text-sticker-text' },
  brick: { paint: 'fill', cls: 'bg-brick' },
  mark: { paint: 'fill', cls: 'bg-mark' },
  'tile-edge': { paint: 'fill', cls: 'bg-tile-edge' },
};

/* The page's own edge is the token the `bg-border` swatch paints; spelled out, check-tokens would read it as a width. */
const PAGE_EDGE = Object.entries(SWATCH).find(
  ([, swatch]) => swatch.cls === 'bg-border',
)?.[0];
if (PAGE_EDGE === undefined) {
  throw new Error(
    '/brand: no swatch paints bg-border in src/lib/brand-roles.ts',
  );
}

export const swatchOf = (token: string): Swatch => {
  const swatch = SWATCH[token];
  if (!swatch) {
    throw new Error(
      `/brand: ${token} is in the Color tokens table but has no swatch in src/lib/brand-roles.ts`,
    );
  }
  return swatch;
};

for (const { token } of colors) swatchOf(token);

const colorOf = (token: string) => {
  const color = colors.find((c) => c.token === token);
  if (!color) throw new Error(`/brand: no color token ${token}`);
  return color;
};
const hexOf = (token: string, mode: Mode): string => colorOf(token)[mode];

/** The page's edge color in each mode. */
export const EDGE_HEX: Record<Mode, string> = {
  dark: hexOf(PAGE_EDGE, 'dark'),
  light: hexOf(PAGE_EDGE, 'light'),
};

interface Reading {
  fg: string;
  bg: string;
  kind: Kind;
}

interface RoleToken {
  token: string;
  job: string;
  swatch: Swatch;
  hex: Record<Mode, string>;
}

interface RoleRead {
  fg: string;
  bg: string;
  kind: Kind;
  ratio: string;
  verdict: string;
}

export interface Role {
  id: string;
  use: string;
  rule: string;
  tokens: RoleToken[];
  read: Record<Mode, RoleRead>;
}

const measure = (reading: Reading, mode: Mode): RoleRead => {
  const { fg, bg } = reading;
  const value = ratio(hexOf(fg, mode), hexOf(bg, mode)) as number;
  if (value < NEEDS[reading.kind]) {
    throw new Error(
      `/brand: ${fg} on ${bg} measures ${value.toFixed(RATIO_DIGITS)} in ${mode} mode, under ${NEEDS[reading.kind]}. Fix the token or its use.`,
    );
  }
  return {
    fg,
    bg,
    kind: reading.kind,
    ratio: value.toFixed(RATIO_DIGITS),
    verdict: VERDICT[reading.kind],
  };
};

/* Every text color reaches 7 on both grounds and every edge 3, not just the pair a role names; throws land on the page ground and error words sit in their own box. */
const assertEveryPair = (): void => {
  const pairs: [string, Kind][] = [
    ['text', 'text'],
    ['subtle', 'text'],
    ['gold', 'text'],
    ['sticker-text', 'text'],
    [PAGE_EDGE, 'edge'],
    ['cyan', 'edge'],
  ];
  for (const [fg, kind] of pairs) {
    for (const bg of GROUNDS) {
      for (const mode of MODES) measure({ fg, bg, kind }, mode);
    }
  }
  for (const mode of MODES) {
    measure({ fg: 'red', bg: 'background', kind: 'throw' }, mode);
    measure({ fg: 'mark', bg: 'background', kind: 'throw' }, mode);
    measure({ fg: 'red-text', bg: 'error-fill', kind: 'text' }, mode);
  }
};
assertEveryPair();

const role = (
  id: string,
  use: string,
  rule: string,
  tokens: string[],
  reading: Reading,
): Role => ({
  id,
  use,
  rule,
  tokens: tokens.map((token) => ({
    token,
    job: colorOf(token).job,
    swatch: swatchOf(token),
    hex: { dark: hexOf(token, 'dark'), light: hexOf(token, 'light') },
  })),
  read: {
    dark: measure(reading, 'dark'),
    light: measure(reading, 'light'),
  },
});

export const roles: Role[] = [
  role(
    'role-grounds',
    'what everything sits on.',
    'The page ground and the surface; every text color reads on both.',
    ['background', 'surface'],
    {
      fg: 'text',
      bg: 'background',
      kind: 'text',
    },
  ),
  role(
    'role-blocks',
    'page openings, cards and closing blocks.',
    `The gold block is gold ${hexOf('block-gold', 'dark')} in dark mode and blue ${hexOf('block-gold', 'light')} in light mode; the light block is ivory ${hexOf('block-light', 'dark')} in dark mode and near-black ${hexOf('block-light', 'light')} in light mode.`,
    ['block-gold', 'block-light', 'block-ink'],
    {
      fg: 'block-ink',
      bg: 'block-gold',
      kind: 'text',
    },
  ),
  role(
    'role-ink',
    'words and the quiet words around them.',
    'Text and subtle text both reach AAA on either ground.',
    ['text', 'subtle'],
    {
      fg: 'subtle',
      bg: 'background',
      kind: 'text',
    },
  ),
  role(
    'role-accent',
    'the one thing to notice.',
    `Gold ${hexOf('gold', 'dark')} in dark mode, near-black ${hexOf('gold', 'light')} in light mode.`,
    ['gold', 'fill-edge'],
    {
      fg: 'gold',
      bg: 'background',
      kind: 'text',
    },
  ),
  role(
    'role-interaction',
    'hover and focus only.',
    `Outside blocks, a text link's focus ring and hover color: cyan ${hexOf('cyan', 'dark')} in dark mode, blue ${hexOf('cyan', 'light')} in light mode. It never shows at rest.`,
    ['cyan'],
    {
      fg: 'cyan',
      bg: 'background',
      kind: 'edge',
    },
  ),
  role(
    'role-depth',
    'shadows and errors.',
    'Red casts the shadow; error words sit in a light box.',
    ['red', 'red-text', 'error-fill', 'mark'],
    {
      fg: 'red-text',
      bg: 'error-fill',
      kind: 'text',
    },
  ),
  role(
    'role-edges',
    'every boundary but table lines and filled cards.',
    `The edge is gold ${EDGE_HEX.dark} in dark mode and near-black ${EDGE_HEX.light} in light mode.`,
    [PAGE_EDGE, 'tile-edge'],
    {
      fg: PAGE_EDGE,
      bg: 'background',
      kind: 'edge',
    },
  ),
];
