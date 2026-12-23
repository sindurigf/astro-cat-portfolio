/* Allow-lists the check scripts and their self-tests share. */

/* False positives, each with its reason; an entry that no longer matches fails. */
export const TOKEN_EXCEPTIONS = [];

/*
 * `file:property` for a declaration css-tree does not know but a browser does,
 * each with its reason. An entry that no longer matches fails.
 */
export const CSS_PROPERTY_EXCEPTIONS = new Map();

/*
 * Classes that exist only for a test or script to select. An entry that no
 * longer matches fails.
 */
export const CLASS_HOOKS = new Map();

/*
 * `GHSA package` for an advisory with no safe fix, each with its reason. An
 * entry npm no longer reports fails.
 */
export const AUDIT_EXCEPTIONS = new Map([
  [
    'GHSA-hmmp-q352-cg4j koa',
    'the dev-only monocart-reporter loads koa only in its CLI report server, which no script runs.',
  ],
]);

/*
 * Each entry names what reads the original. An entry that no longer matches
 * fails.
 */
export const SERVED_AS_IS = new Map([
  [
    'about-cats-rudra.avif',
    'the About cat draws its frames from it with SVG <image>; it is an AVIF atlas already.',
  ],
  [
    'box-cat-logo.svg',
    'Header.astro and 404.astro import it with `?url`: one file with its picture inside, cached once for every page.',
  ],
  [
    'box-cat-roundel.svg',
    'Roundel.astro imports it with `?url`: one file with its picture inside, cached once for every page.',
  ],
  [
    'box-cat-footer.svg',
    'Footer.astro imports it with `?url`: one file with its picture inside, cached once for every page.',
  ],
  [
    'logo-cat.svg',
    'CatMark.astro imports it with `?url`: a vector file, cached once for every page.',
  ],
  [
    'hero-still-short.webp',
    'layout.css links it as the hero background under `scripting: none`; ' +
      'scripts/make-hero-still.mjs writes it as WebP already.',
  ],
  [
    'hero-still-tall.webp',
    'layout.css links it as the hero background under `scripting: none`; ' +
      'scripts/make-hero-still.mjs writes it as WebP already.',
  ],
  [
    'hero-still-wide.webp',
    'layout.css links it as the hero background under `scripting: none`; ' +
      'scripts/make-hero-still.mjs writes it as WebP already.',
  ],
  [
    'social-icons.svg',
    'the footer imports it with `?url` and every page links it as a <use> sprite.',
  ],
]);

/*
 * Each entry names why the text stays as written. An entry that no longer
 * matches fails.
 */
export const TITLE_CASE_ALLOWED = [];

/*
 * Lines check:wording lets through: `file` is a path or a RegExp, `text` a
 * RegExp the line must match. An entry that no longer matches fails.
 */
export const WORDING_EXCEPTIONS = [
  {
    file: 'src/content/blog/sample-post.md',
    rule: 'she-her',
    text: /Nico Olvia/,
    reason: "the sample persona writes about the persona's mother.",
  },
  {
    file: 'src/pages/about.astro',
    rule: 'she-her',
    text: /PERSON_NAME/,
    reason: "the sample persona's page description names the persona.",
  },
  {
    file: 'src/pages/credits.astro',
    rule: 'she-her',
    text: /PERSONA_SOURCES_PATH/,
    reason: "the link to the sources of the sample persona's stories.",
  },
  {
    file: 'tests/about-cats.spec.ts',
    rule: 'she-her',
    text: /NAMES\[id\]/,
    reason: 'the About cats are female.',
  },
  {
    file: 'src/lib/feed-excerpt.ts',
    rule: 'em-dash',
    text: /mdash:/,
    reason:
      'the HTML entity table decodes the em dash entity in feed excerpts.',
  },
];
