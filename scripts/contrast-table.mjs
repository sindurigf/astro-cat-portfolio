/*
 * Generates the docs/STYLEGUIDE.md contrast table from global.css.
 *   node scripts/contrast-table.mjs          print the table
 *   node scripts/contrast-table.mjs --write  replace it in docs/STYLEGUIDE.md
 */

import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CSS = join(ROOT, 'src/styles/global.css');
const DOC = join(ROOT, 'docs/STYLEGUIDE.md');
const START = '<!-- contrast-table:start -->';
const END = '<!-- contrast-table:end -->';

/*
 * WCAG 2.2: SC 1.4.6 for text, which /accessibility claims at every size; SC
 * 1.4.11 for non-text. A red throw is held to SC 1.4.3's ratio.
 */
const NEEDS = {
  text: 7,
  'non-text': 3,
  throw: 4.5,
  decoration: null,
  apart: null,
  never: null,
};

/* The design decision; ratios are computed, never typed. */
/** @type {readonly (readonly [fg: string, bg: string, job: keyof typeof NEEDS, use: string])[]} */
const PAIRS = [
  ['text', 'background', 'text', 'Reading text, headings'],
  ['text', 'surface', 'text', 'Text in inputs and controls'],
  ['subtle', 'background', 'text', 'Captions, meta, helper text'],
  ['subtle', 'surface', 'text', 'Meta text on a surface'],
  ['gold', 'background', 'text', 'Card labels'],
  ['gold', 'surface', 'text', 'Labels on a surface'],
  ['red-text', 'error-fill', 'text', 'Error words in their light box'],
  ['error-mark', 'error-fill', 'text', 'Heading and mark of an error'],
  ['sticker-text', 'background', 'text', 'Stickers'],
  ['sticker-text', 'surface', 'text', 'A sticker on its own fill'],
  ['block-ink', 'error-fill', 'text', 'A sticker on gold'],
  ['block-ink', 'brick', 'text', 'Header and menu links'],
  ['block-subtle', 'block-light', 'text', 'Quiet text on a light block'],
  ['cyan', 'background', 'text', 'Hover text; the focus ring (needs 3)'],
  ['cyan', 'surface', 'text', 'Hover text and focus ring on a surface'],
  ['border', 'background', 'non-text', 'Every boundary but table lines'],
  ['border', 'surface', 'non-text', 'Input and chip edges on a surface'],
  ['text', 'background', 'non-text', 'Table lines'],
  ['red', 'background', 'throw', 'Error edge; action shadow'],
  ['red', 'error-fill', 'non-text', 'Edge of the error summary'],
  ['light-red-text', 'light-ground', 'text', 'Light mode error words'],
  ['background', 'gold', 'text', 'Label on a gold fill'],
  ['background', 'cyan', 'text', 'Label on a hovered button'],
  ['background', 'text', 'text', 'Badge; the current page block'],
  ['gold-text', 'gold', 'text', 'Text on the gold surface'],
  ['gold-muted', 'gold', 'text', 'Secondary text on gold'],
  ['gold-link', 'gold', 'text', 'Links on gold'],
  ['gold', 'gold-link', 'text', 'A link filled under the pointer'],
  ['gold-bud', 'gold', 'decoration', 'The canvas buds on gold'],
  ['gold-border', 'gold', 'non-text', 'Boundaries on gold'],
  ['fill-edge', 'gold', 'non-text', 'Edge of a gold fill'],
  ['fill-edge', 'text', 'non-text', 'Edge of a light fill'],
  ['code-edge', 'background', 'non-text', 'Post code frame edge on the page'],
  ['code-edge', 'surface', 'non-text', 'Post code frame edge on its fill'],
  ['light-ink', 'light-ground', 'text', 'Words in light mode'],
  ['light-subtle', 'light-ground', 'text', 'Quiet words in light mode'],
  [
    'light-focus',
    'light-ground',
    'text',
    'Hover text and the focus ring in light mode',
  ],
  ['light-ink', 'light-gold', 'text', 'Words on light mode blue'],
  ['light-block-ink', 'light-ink', 'text', 'Words on a dark block'],
  ['light-block-subtle', 'light-ink', 'text', 'Quiet words on a dark block'],
  ['light-ink', 'light-ground', 'non-text', 'Light mode edges'],
  ['light-red', 'light-ground', 'throw', 'Light mode throws'],
  ['light-bloom', 'light-ground', 'decoration', 'Hero drawing in light mode'],
  ['surface', 'background', 'decoration', 'A surface; its edge sets it apart'],
  ['surface', 'gold', 'non-text', 'Chip fill on the hero slab'],
  ['gold-btn-label', 'gold-text', 'text', 'Label on the dark button on gold'],
  ['gold', 'background', 'decoration', 'Object shadow'],
  ['cyan', 'background', 'decoration', 'Hovered card shadow'],
  [
    'cat-white',
    'background',
    'non-text',
    'About cat outline, baked into the drawings: its white rim',
  ],
  [
    'cat-white',
    'surface',
    'non-text',
    'About cat outline on a card: its white rim',
  ],
  ['red', 'surface', 'never', 'Shadows and error edges sit on the page'],
  ['text', 'gold', 'never', 'Dark-surface text is never used on gold'],
  ['subtle', 'gold', 'never', 'Dark-surface meta is never used on gold'],
  ['red-text', 'gold', 'never', 'Error text is never used on gold'],
  ['border', 'gold', 'never', "A gold area's outer edge, never inside gold"],
  ['gold-btn-label', 'gold', 'never', 'Only on the dark button fill'],
  ['cyan', 'red', 'apart', 'A ring never touches a red shadow'],
  ['cyan', 'gold', 'apart', 'A ring never touches a gold shadow or fill'],
  ['cyan', 'border', 'apart', 'A ring never touches a neighbor edge'],
  ['red', 'border', 'apart', 'An error is a shape change, not a recolor'],
  ['red', 'gold', 'never', 'Throws and invalid edges on gold are ink'],
  ['text', 'subtle', 'apart', 'The two text colors never carry a state'],
];

export const readTokens = (css = readFileSync(CSS, 'utf8')) => {
  const tokens = {};
  for (const [, name, hex] of css.matchAll(
    /--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g,
  )) {
    tokens[name] = hex.toUpperCase();
  }
  return tokens;
};

const luminance = (hex) => {
  const channel = (i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
};

export const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const verdict = (job, value) => {
  const needs = NEEDS[job];
  if (job === 'apart') return 'kept apart';
  if (job === 'never') return 'never used';
  if (needs === null) return 'decoration';
  return value >= needs ? 'pass' : '**FAIL**';
};

/** Every approved pairing with its ratio and verdict; the table and /brand both render these. */
export const contrastRows = (tokens = readTokens()) =>
  PAIRS.map(([fg, bg, job, use]) => {
    if (!tokens[fg] || !tokens[bg]) {
      throw new Error(
        `contrast-table: no token --color-${!tokens[fg] ? fg : bg}`,
      );
    }
    const value = ratio(tokens[fg], tokens[bg]);
    return {
      fg,
      bg,
      fgHex: tokens[fg],
      bgHex: tokens[bg],
      job,
      use,
      needs: NEEDS[job] === null ? 'n/a' : NEEDS[job].toFixed(1),
      ratio: value.toFixed(2),
      result: verdict(job, value),
    };
  });

export const renderTable = (tokens = readTokens()) => {
  const rows = contrastRows(tokens).map(
    (r) =>
      `| \`${r.fg}\` ${r.fgHex} | \`${r.bg}\` ${r.bgHex} | ${r.job} | ${r.use} | ${r.needs} | ${r.ratio} | ${r.result} |`,
  );
  return [
    START,
    '',
    '<!-- Generated by scripts/contrast-table.mjs --write from src/styles/global.css. tests/contrast-table.spec.ts fails if it drifts. -->',
    '',
    '| Foreground | Background | Job | Used for | Needs | Ratio | Result |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
    END,
  ].join('\n');
};

export const documentedTable = (doc = readFileSync(DOC, 'utf8')) => {
  const start = doc.indexOf(START);
  const end = doc.indexOf(END);
  return start === -1 || end === -1 ? null : doc.slice(start, end + END.length);
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const table = renderTable();
  if (process.argv.includes('--write')) {
    const doc = readFileSync(DOC, 'utf8');
    const current = documentedTable(doc);
    if (current === null) {
      throw new Error(`contrast-table: ${DOC} has no ${START} … ${END} block`);
    }
    writeFileSync(DOC, doc.replace(current, table));
    console.log('contrast-table: docs/STYLEGUIDE.md updated');
  } else {
    console.log(table);
  }
}
