/*
 * /brand's sections in menu order, as data the page, menu, llms.txt and tests share.
 * `anchor` is the section id and the target of the retired /brand/<slug>/ redirect
 * (public/_redirects).
 */

import { paintedHex } from './brand';
import { EDGE_HEX } from './brand-roles';

export const BRAND_PATH = '/brand/';

type BrandGroup = 'Foundations' | 'Components' | 'Resources';

interface BrandPart {
  id: string;
  name: string;
}

export interface BrandSection {
  slug: string;
  anchor: string;
  title: string;
  /* The h1 where the title needs a soft hyphen to fit at 305px (docs/STYLEGUIDE.md "Soft hyphens"). */
  heading?: string;
  group: BrandGroup;
  lead: string;
  rule: string;
  description: string;
  parts: readonly BrandPart[];
}

export const BRAND_GROUPS: readonly BrandGroup[] = [
  'Foundations',
  'Components',
  'Resources',
];

/* Draft copy: leads, rules, descriptions and the foundations' part names wait for the maintainer's approval. */
export const BRAND_SECTIONS: readonly BrandSection[] = [
  {
    slug: 'grounds',
    anchor: 'grounds',
    title: 'Grounds',
    group: 'Foundations',
    lead: 'Four grounds carry everything on the site. Each sets which colors may sit on it.',
    rule: 'Four grounds: page, surface, gold block and light block.',
    description:
      'The four grounds of the design system: page, surface, gold block and light block, and which colors may sit on each.',
    parts: [
      { id: 'ground-background', name: 'Page Ground' },
      { id: 'ground-surface', name: 'Surface' },
      { id: 'ground-gold', name: 'Gold Slab' },
      { id: 'ground-solid', name: 'Solid Ground' },
    ],
  },
  {
    slug: 'color',
    anchor: 'color',
    title: 'Color',
    group: 'Foundations',
    lead: 'Each color has one job. Light mode swaps every color for its light partner.',
    rule: 'Each color has one job.',
    description:
      'Every color token in the design system, the one job it does, and its value in dark and light mode.',
    parts: [
      { id: 'role-grounds', name: 'Grounds' },
      { id: 'role-blocks', name: 'Blocks' },
      { id: 'role-ink', name: 'Ink' },
      { id: 'role-accent', name: 'Accent' },
      { id: 'role-interaction', name: 'Interaction' },
      { id: 'role-depth', name: 'Depth and Error' },
      { id: 'role-edges', name: 'Edges' },
    ],
  },
  {
    slug: 'contrast',
    anchor: 'contrast',
    title: 'Contrast',
    group: 'Foundations',
    lead: "Measured from the color values in the site's code. Text needs 7, edges and icons 3.",
    rule: 'Text at 7 or more; edges and icons at 3.',
    description:
      "Contrast ratios for every approved color pairing, measured from the website's own color values, in dark and light mode.",
    parts: [{ id: 'pairings', name: 'Pairings' }],
  },
  {
    slug: 'type',
    anchor: 'type',
    title: 'Type',
    group: 'Foundations',
    lead: 'Lexend at 400 for reading and 700 for headings, labels and buttons; 900 for the homepage name and the footer name.',
    rule: 'Lexend at 400, 700 and 900.',
    description:
      'The type scale: Lexend at 400 for reading, 700 for headings, labels and buttons, and 900 for the homepage name and the footer name, with the size of every step.',
    parts: [{ id: 'type-scale', name: 'Type Scale' }],
  },
  {
    slug: 'spacing',
    anchor: 'spacing',
    title: 'Spacing',
    group: 'Foundations',
    lead: "A 4px base. Each bar below is drawn at its token's width on this screen.",
    rule: 'A 4px base and named steps for sections, headings, grids and cards.',
    description:
      'The spacing steps: a 4px base and named steps for sections, headings, grids and cards, each drawn at its width.',
    parts: [{ id: 'spacing-steps', name: 'Spacing Steps' }],
  },
  {
    slug: 'borders-and-shadows',
    anchor: 'shadows',
    title: 'Borders and Shadows',
    group: 'Foundations',
    lead: `Borders are gold ${EDGE_HEX.dark} in dark mode and near-black ${EDGE_HEX.light} in light mode. Filled cards have a 4px edge in the page's color. Borders are 4px on panels, controls and photos and 6px on form fields. Shadows are solid offset copies of the shape, with no blur. Corners are square.`,
    rule: 'Hard shadows, no blur, square cards.',
    description:
      'Borders, hard shadows and square corners: the width of each edge, every shadow and what casts it.',
    parts: [{ id: 'edges-and-shadows', name: 'Edges and Shadows' }],
  },
  {
    slug: 'motion',
    anchor: 'motion',
    title: 'Motion',
    group: 'Foundations',
    lead: 'Movement is decoration, and it always stops.',
    rule: 'Over 5 seconds of motion gets a pause control.',
    description:
      'The motion rules: a pause control for anything that moves past 5 seconds, no movement under reduced motion, no flashing.',
    parts: [{ id: 'motion-rules', name: 'Motion Rules' }],
  },
  {
    slug: 'buttons-and-links',
    anchor: 'actions',
    title: 'Buttons and Links',
    group: 'Components',
    lead: 'Buttons do something; links go somewhere.',
    rule: 'One primary button per section.',
    description:
      'Primary, secondary and gold buttons, links in text and standalone links, with every state they show.',
    parts: [
      { id: 'primary-button', name: 'Primary Button' },
      { id: 'secondary-button', name: 'Secondary Button' },
      { id: 'gold-buttons', name: 'Buttons on Gold' },
      { id: 'text-links', name: 'Links in Text' },
      { id: 'standalone-links', name: 'Standalone Link' },
    ],
  },
  {
    slug: 'chips-and-labels',
    anchor: 'labels',
    title: 'Chips and Labels',
    group: 'Components',
    lead: 'A chip is always a link. A badge, a label and a sticker never are.',
    rule: 'A chip is always a link.',
    description:
      'Chips, tag chips, badges and stickers: which are links, which never are, and how the current chip shows.',
    parts: [
      { id: 'chips', name: 'Chips' },
      { id: 'tag-chips', name: 'Tag Chips' },
      { id: 'badges', name: 'Badge' },
      { id: 'stickers', name: 'Sticker' },
    ],
  },
  {
    slug: 'controls',
    anchor: 'controls',
    title: 'Controls',
    group: 'Components',
    lead: 'Small controls for motion, theme and focus.',
    rule: 'Every control shows a focus ring.',
    description:
      'The small controls: pause and sleep controls for motion, the theme switch with its System, Light and Dark choice, and the focus ring.',
    parts: [
      { id: 'pause-control', name: 'Pause Control' },
      { id: 'sleep-control', name: 'Sleep Control' },
      { id: 'theme-switch', name: 'Theme Switch' },
      { id: 'focus-ring', name: 'Focus Ring' },
    ],
  },
  {
    slug: 'heroes',
    anchor: 'heroes',
    title: 'Heroes',
    group: 'Components',
    lead: 'Every page opens on one hero. Most pages open on a slab: gold or ivory in dark mode, blue or near-black in light mode.',
    rule: 'One hero per page, owning the h1.',
    description:
      'The page heroes: the full, compact, thin and plain slabs, and the box cat roundel on their edge.',
    parts: [
      { id: 'hero-full', name: 'Page Hero' },
      { id: 'roundel', name: 'Roundel' },
    ],
  },
  {
    slug: 'navigation',
    anchor: 'navigation',
    title: 'Navigation',
    group: 'Components',
    lead: 'How a reader moves around: breadcrumb, pager, contents, closing row and footer.',
    rule: 'Breadcrumbs stop at the parent.',
    description:
      'How a reader moves around the website: breadcrumb, pager, contents list, closing block and footer links.',
    parts: [
      { id: 'breadcrumb', name: 'Breadcrumb' },
      { id: 'pager', name: 'Pager' },
      { id: 'contents-list', name: 'In This Post' },
      { id: 'close-row', name: 'Close Row' },
      { id: 'footer-links', name: 'Footer Link Group' },
    ],
  },
  {
    slug: 'cards',
    anchor: 'cards',
    title: 'Cards',
    group: 'Components',
    lead: `Cards are gold ${paintedHex.dark('block-gold')} or ivory ${paintedHex.dark('block-light')} in dark mode, and blue ${paintedHex.light('block-gold')} or near-black ${paintedHex.light('block-light')} in light mode. Others have the page color and a 4px edge.`,
    rule: 'Only the title is a link.',
    description:
      'The gold card, the light card, stepped card blocks, post cards and fact strips.',
    parts: [
      { id: 'card', name: 'Card' },
      { id: 'card-solid', name: 'Light Card' },
      { id: 'card-block', name: 'Card Block' },
      { id: 'post-card', name: 'Post Card' },
      { id: 'fact-strip', name: 'Fact Strip' },
    ],
  },
  {
    slug: 'forms',
    anchor: 'forms',
    title: 'Forms',
    group: 'Components',
    lead: 'Every field has a visible label and says when it is required.',
    rule: 'Required is said in words.',
    description:
      'Forms: a visible label on every field, required said in words, and errors that say what is wrong and how to fix it.',
    parts: [{ id: 'form', name: 'Form' }],
  },
  {
    slug: 'photos',
    anchor: 'photos',
    title: 'Photos',
    group: 'Components',
    lead: 'Photos have a 4px frame, except those that open full size.',
    rule: 'Never cropped, never text over a photo. A post card cover is the one crop, at 4:3.',
    description:
      'Photos: never cropped and never under text. Some open full size. A post card cover is the one crop, at 4:3.',
    parts: [{ id: 'photo-strip', name: 'Photo Strip' }],
  },
  {
    slug: 'text',
    anchor: 'text',
    title: 'Text',
    group: 'Components',
    lead: 'Running text, quotes, code and lists, each with one look.',
    rule: 'Lines of about 70 characters.',
    description:
      'Running text: prose, quotes, code blocks, standfirsts and bullet lists, each with one look and lines of about 70 characters.',
    parts: [
      { id: 'prose', name: 'Prose' },
      { id: 'blockquote', name: 'Quote' },
      { id: 'code-block', name: 'Code Block' },
      { id: 'standfirst', name: 'Standfirst and Lead' },
      { id: 'bullet-list', name: 'Bullet List' },
    ],
  },
  {
    slug: 'accessibility',
    anchor: 'accessibility',
    title: 'Accessibility Target',
    /* A soft hyphen (U+00AD) after "Acces". */
    heading: 'Acces\u00ADsibility Target',
    group: 'Resources',
    lead: 'The floor for every page, and where it is written down.',
    rule: 'WCAG 2.2 AA, and AAA for text contrast.',
    description:
      'The accessibility floor for every page, WCAG 2.2 AA with AAA for text contrast, and where it is written down.',
    parts: [{ id: 'standard', name: 'The Standard' }],
  },
  {
    slug: 'template',
    anchor: 'use',
    title: 'The Template',
    group: 'Resources',
    lead: 'This design system, its tests and its contact form, ready to use.',
    rule: 'MIT code and docs.',
    description:
      'The template that carries this design system, its tests and its contact form, and the licenses of its code, photos and font.',
    parts: [{ id: 'use-the-template', name: 'Use the Template' }],
  },
];

export const brandHref = (slug: string): string =>
  `${BRAND_PATH}#${brandSection(slug).anchor}`;

export const brandSection = (slug: string): BrandSection => {
  const found = BRAND_SECTIONS.find((s) => s.slug === slug);
  if (!found) throw new Error(`/brand: no section with the slug ${slug}`);
  return found;
};

/** The part's name, so a part is named in one place; throws on an unlisted id. */
export const brandPartName = (id: string): string => {
  const part = BRAND_SECTIONS.flatMap((s) => s.parts).find((p) => p.id === id);
  if (!part) {
    throw new Error(
      `/brand: the part ${id} is not listed in src/lib/brand-sections.ts`,
    );
  }
  return part.name;
};

/** How many sections the group holds, for the fact strip. */
export const groupSize = (group: BrandGroup): number =>
  BRAND_SECTIONS.filter((s) => s.group === group).length;

const NUMBER_DIGITS = 2;

/** The section's place in the menu order, two digits: "01" for the first. */
export const sectionNumber = (slug: string): string =>
  String(BRAND_SECTIONS.indexOf(brandSection(slug)) + 1).padStart(
    NUMBER_DIGITS,
    '0',
  );
