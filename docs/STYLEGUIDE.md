# Styleguide

The design reference for this template: every visual rule, token and value.
Neo-brutalist, dark by default: heavy borders, hard offset shadows with zero
blur, uppercase headings, tilted marks.

- Tokens are defined in `@theme static` in `src/styles/global.css`. Where this
  file and the stylesheet disagree, the stylesheet is right.
- How tokens are enforced and how light mode is switched:
  [ARCHITECTURE.md](../ARCHITECTURE.md#design-system).
- The agent checklist, `.claude/skills/design-system/SKILL.md`, links
  here.

## Tokens only

- Never an arbitrary value: no raw hex, no `text-[32px]`, no
  `shadow-[8px_8px_0]`. A missing value is a new token in `@theme`.
- Keep `static` on `@theme`: without it an unused token is tree-shaken and
  `var(--color-…)` resolves to nothing.
- `npm run check:tokens` fails on anything else:
  [Token enforcement](../ARCHITECTURE.md#token-enforcement).
- `npm run check:classes` fails a built page that uses a class with no rule in
  the sheets it links: Tailwind writes nothing for a missing token.
- A custom property one sheet needs (`--copy-reach` in `brand.css`) is set in
  that sheet from `@theme` tokens. The tables here list `@theme` only.

## Principles

### The gold register

- `cyan` is what you are touching: hover and focus, never at rest. Inside a
  block that job goes to `gold-link` (11.46 on gold, 13.52 on light): cyan is
  1.09 on gold. A hovered link there, and a hovered card's title, fills with
  `gold-link` and takes the block's color; post contents links underline.
- `red` is depth and error: hard shadows, the invalid edge.
- `border` is boundary. `text` is words.
- Gold is the single accent, held by a register rather than one job. A review
  checks the rendered page against the register, not a count. Do not "reduce
  gold to one job".
- **A gold use not on this list adds a row, with its argument, in the same
  change.**

| #   | Where gold is spent                                                                                            | Measured on                             |
| --- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 1a  | Ground, full slab: `/about`, `/career`, `/contact`, `/credits`, `/brand`; compact slab: `/blog`                | the routes listed                       |
| 1b  | Ground, thin slab: `/contact/sent`, every post                                                                 | the routes listed                       |
| 1c  | Ground, mid-page: a `Section surface="gold"`, the About quote, `/contact`'s closing band                       | `/career`, `/about`, `/`, `/contact`    |
| 2   | The primary action: `.nav-cta`, `.btn-primary`                                                                 | every page; pages with a `.btn-primary` |
| 3   | the logo marks: the homepage sticker; the box cat and the logo cat are cardboard and the cats' coats, not gold | `/`                                     |
| 4   | Card labels, `.label text-gold`; a form's field labels are `text`                                              | `/about`, `/accessibility`, `/contact`  |
| 5   | Category: the blog label and the homepage glyph tiles, ink-edged on gold                                       | blog listings and `/`                   |
| 6   | Display words: the homepage family name; section title bricks (`Section brick`)                                | `/`, `/about`, `/career`, `/contact`    |
| 7   | List markers in `.bullet-list`                                                                                 | wherever a bulleted list is             |
| 8   | The `gold` swatch and the contrast samples on gold; fills, hex in both modes                                   | `/brand`                                |
| 9   | Edges in dark mode: `border` on fields, controls, chips, rules and the outer edge of a gold area               | every route                             |
| 10  | The header bar: its `block-gold` fill under ink bricks (12.78)                                                 | every route                             |
| 11  | The footer motto band: the motto in ink on a `block-gold` band at every page's end, the mascot standing on it  | every route                             |
| 12  | The theme pull cord's knob, a gold dot on a `text` cord, only while the mascot pulls it after a theme pick     | every route, after a pick               |

- 9 is the edge because the only two colors are ink and gold: an ink edge
  vanishes on the dark page and a light one adds a third color. Gold reads as
  structure there (11.76 or more on both dark grounds), and inside gold every edge
  is ink.
- 11 closes every page the way the header (10) opens it: the site's own
  motto in ink on gold.
- 12 belongs to the theme switch it hangs from and the mascot that pulls
  it (3); it shows for about 2.5 seconds after a pick.

- A use with a replacement takes it: a `/career` date is `subtle`; the
  homepage stat numbers are ink on a wall of light blocks (gold on gold is
  1.00).

### The grid is visible where it is structural

- Drawn only where it carries content: the hero slab's 6/6 split, the four
  3-column spans of the `/accessibility` fact strip (divided by `border`
  rules), a post's reading column beside its contents rail.
- No cast-block wall.

### Where brutalism and accessibility pull apart

| Tension                             | Resolution                                                                                                                                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heavy uppercase, tight tracking     | Uppercase on headings, labels and buttons only. Tracking -0.05em on h1 and h2, -0.02em on h3 and titles; labels +0.1em. A heading word over 12 characters takes a soft hyphen.                  |
| Loud accents against 4.5:1          | One red per mode for edges and throws: `#E8246C` dark and `#D00F1C` light, each 4.5:1 or more on the page ground; a throw on a gold or light fill takes the block edge ([Contrast](#contrast)). |
| Hard shadow looks like a focus ring | The ring is cyan, which appears only on interaction, offset past the element's shadow by `--lift`, so it only touches ground (11.71).                                                           |
| Error signaled by color             | `red` against `border` or gold is 2.82. An error is a shape change (a 4px inset ring inside the edge, ink in a block), a ✕ mark and words, in a light box in dark mode.                         |
| Tilt hurts reading                  | Tilt only marks (tile, roundel, stickers), at 3deg. Text and headings never rotate; a sticker's label of one to three words turns with it (close row eyebrow, post tags; `tests/tilt.spec.ts`). |
| Grayed-out disabled fails SC 1.4.11 | Dashed edge, no shadow. Label stays 12.20; control stays focusable (`aria-disabled`).                                                                                                           |
| Density against 320px reflow        | Spacing tokens are fluid; every border is counted in the 288px content box before any heading floor changes.                                                                                    |

## Color tokens

| Token          | Hex          | Job                                                             |
| -------------- | ------------ | --------------------------------------------------------------- |
| `background`   | `#030E19`    | Page ground; header, footer, bands                              |
| `surface`      | `#051927`    | Inputs and controls off a block                                 |
| `block-gold`   | `#FFCB1F`    | Hero slabs, gold cards, closing blocks                          |
| `block-light`  | `#FDFAF0`    | Light cards, post contents, header bricks                       |
| `block-ink`    | `#030E19`    | Words on a gold block                                           |
| `border`       | `#FFCB1F`    | Every boundary but table lines: the gold edge                   |
| `card-edge`    | none         | Card and plain slab edge                                        |
| `fill-edge`    | `#030E19`    | Edge of a gold or light fill: buttons                           |
| `code-edge`    | `#64757F`    | Post code frame edge                                            |
| `code-fill`    | `surface`    | Post code fill                                                  |
| `text`         | `#FDFAF0`    | Words and table lines                                           |
| `subtle`       | `#A7D4E4`    | Captions, meta, helper text                                     |
| `gold`         | `#FFCB1F`    | The accent, only where the style guide allows                   |
| `cyan`         | `#00DCFD`    | Hover and focus only                                            |
| `red`          | `#E8246C`    | Depth and error edges, shadows; ink on gold                     |
| `red-text`     | `#8F0A2B`    | Error words, on `error-fill`                                    |
| `error-fill`   | `#FDFAF0`    | The box behind error words                                      |
| `sticker-text` | `#FFCB1F`    | Words on stickers                                               |
| `brick`        | `#FDFAF0`    | Menu links                                                      |
| `mark`         | `#E8246C`    | Logo mark throws; ink on a gold fill                            |
| `tile-edge`    | `#5A87A8`    | Logo tile copies' edge; both modes                              |
| `button-text`  | `ButtonText` | Forced colors only: bars on the button face                     |
| `cat-*`        | 6 fills      | Logo cat coat and About cat props; decoration, never a boundary |
| `hero-*`       | 12 values    | Homepage canvas ground, stalk, bud, veil and floor; decoration  |

The gold-ground set is in [Gold surface](#gold-surface), light values in
[Light mode](#light-mode).

- Two dark grounds: `background` (page, header, footer, bands) and `surface`
  (cards, inputs). Measure every foreground against both.
- Blocks: homepage and /brand cards, the plain hero slab and the post contents are a gold
  `block-gold` or light `block-light` fill with a 4px `outer-edge` edge, the page ground,
  (`--block-edge`) and the red throw. Cards are gold; every second card in a
  `.card-block`, `.card-solid`, the plain hero slab and the post contents are
  light. Inside a block the color tokens are remapped, so `text-text` and
  `text-gold` are ink (12.78 on gold, 18.61 on light), `subtle` is `gold-muted`
  (11.46) or `block-subtle` (12.36), and a badge inverts. Gold fills use
  `block-gold`, which never remaps. `tests/blocks.spec.ts`.
- Ground cards: `.card-ground` (/about, /career, /credits, blog listings,
  /contact, /contact/send, /contact/sent) is no block. A section fills one
  card at most, 3 to 5 per page; lists and text-heavy cards stay on the
  ground. It keeps the page's tokens and ground, takes a 4px `border` edge and
  casts the red throw; its controls keep the page's red throws and focus ring.
- Walls: blocks in a `.card-block` share 4px walls with no gap. Each brick
  casts the throw as a `box-shadow` and the next brick covers it, so it shows
  on outer edges only. No `filter` on a wall: a filter layer costs raster time
  and can stall Playwright input (`tests/filter-layers.spec.ts`).
- The Step Up: the throw falls down and right, so a wall only climbs right.
  Bricks in one row rise by `--step-y` (48px from 1120px; half for the second
  of three or more); stacked rows bring their right edge in by `--step-x`, at
  most twice. A drop would end the throw against a brick face. The
  post contents juts right by `--step-x` (24px). Both are 0 below 640px. The
  jut is a margin that never widens the page.
- `text` for words, `subtle` for captions and meta. Links are `text`, cyan on
  hover; in running text underlined at 2px, 4px on hover.
- `cyan` never at rest: a cyan label, fill or shadow reads as a control under
  the pointer.
- `red` is for edges, shadows and fills, never text. In dark mode it sits on
  `background` only (4.53): on `surface` it is 4.17, so a failing field takes
  the page ground.
- `red-text` is for error words. In dark mode they sit on `error-fill` (8.95),
  the heading and ✕ in `error-mark`; in light mode on the page, with no box.
- `sticker-text` is for words on stickers: `gold` in dark mode, `text` in light
  mode.
- Utilities: `bg-red`, `border-red`, `text-red-text`, `text-sticker-text`.
- One dark, `#030E19`, and one light, `#FDFAF0`, in both modes: each mode's
  ground is the other's words and blocks. Only the baked cat art is pure white
  (`cat-white`).
- A gold or light control or label takes the `fill-edge`, never `border`: the
  fill is what meets the page. A dark fill (a `.sticker`, a chip, a disabled
  button) keeps `border` on the page, where an ink edge would vanish; on gold a
  sticker and a chip take the ink edge.
- `tests/edge-contrast.spec.ts`: on every route, both modes, 390 and 1280px,
  a drawn edge reaches 3:1 on its ground unless its fill does, or it is the
  `outer-edge` of a filled block whose throw does.
- `border` is the SC 1.4.11 floor and `subtle` is set by contrast:
  re-measure before changing either.
- "Where you are" is a shape, not a color: see [Navigation](#states).
- Never signal state by color alone (SC 1.4.1).

### Adding a color

1. Add it as a token in `@theme`.
2. Measure it on `#030E19` and `#051927`, on `#FFCB1F` if it can appear on
   gold, and its light value on `#FDFAF0`. A color with alpha is measured as
   it paints: composite it over each ground first, then take the ratio.
3. Meet 4.5:1 for text (7:1 where achievable), 3:1 for large text, borders,
   focus rings and icons.
4. Add it to the table above and run `node scripts/contrast-table.mjs --write`.
   A token that can sit on gold also goes in the checked gold tables
   ([Gold surface](#gold-surface)).

## Contrast

Every approved pairing, measured from the live tokens. Text needs 7.0 at
every size (SC 1.4.6, as /accessibility claims); non-text needs 3.0 (SC
1.4.11). "Kept apart" rows must never touch.

<!-- contrast-table:start -->

<!-- Generated by scripts/contrast-table.mjs --write from src/styles/global.css. tests/contrast-table.spec.ts fails if it drifts. -->

| Foreground                   | Background             | Job        | Used for                                                  | Needs | Ratio | Result     |
| ---------------------------- | ---------------------- | ---------- | --------------------------------------------------------- | ----- | ----- | ---------- |
| `text` #FDFAF0               | `background` #030E19   | text       | Reading text, headings                                    | 7.0   | 18.61 | pass       |
| `text` #FDFAF0               | `surface` #051927      | text       | Text in inputs and controls                               | 7.0   | 17.12 | pass       |
| `subtle` #A7D4E4             | `background` #030E19   | text       | Captions, meta, helper text                               | 7.0   | 12.20 | pass       |
| `subtle` #A7D4E4             | `surface` #051927      | text       | Meta text on a surface                                    | 7.0   | 11.22 | pass       |
| `gold` #FFCB1F               | `background` #030E19   | text       | Card labels                                               | 7.0   | 12.78 | pass       |
| `gold` #FFCB1F               | `surface` #051927      | text       | Labels on a surface                                       | 7.0   | 11.76 | pass       |
| `red-text` #8F0A2B           | `error-fill` #FDFAF0   | text       | Error words in their light box                            | 7.0   | 8.95  | pass       |
| `error-mark` #030E19         | `error-fill` #FDFAF0   | text       | Heading and mark of an error                              | 7.0   | 18.61 | pass       |
| `sticker-text` #FFCB1F       | `background` #030E19   | text       | Stickers                                                  | 7.0   | 12.78 | pass       |
| `sticker-text` #FFCB1F       | `surface` #051927      | text       | A sticker on its own fill                                 | 7.0   | 11.76 | pass       |
| `block-ink` #030E19          | `error-fill` #FDFAF0   | text       | A sticker on gold                                         | 7.0   | 18.61 | pass       |
| `block-ink` #030E19          | `brick` #FDFAF0        | text       | Header and menu links                                     | 7.0   | 18.61 | pass       |
| `block-subtle` #1D3444       | `block-light` #FDFAF0  | text       | Quiet text on a light block                               | 7.0   | 12.36 | pass       |
| `cyan` #00DCFD               | `background` #030E19   | text       | Hover text; the focus ring (needs 3)                      | 7.0   | 11.71 | pass       |
| `cyan` #00DCFD               | `surface` #051927      | text       | Hover text and focus ring on a surface                    | 7.0   | 10.77 | pass       |
| `border` #FFCB1F             | `background` #030E19   | non-text   | Every boundary but table lines                            | 3.0   | 12.78 | pass       |
| `border` #FFCB1F             | `surface` #051927      | non-text   | Input and chip edges on a surface                         | 3.0   | 11.76 | pass       |
| `text` #FDFAF0               | `background` #030E19   | non-text   | Table lines                                               | 3.0   | 18.61 | pass       |
| `red` #E8246C                | `background` #030E19   | throw      | Error edge; action shadow                                 | 4.5   | 4.53  | pass       |
| `red` #E8246C                | `error-fill` #FDFAF0   | non-text   | Edge of the error summary                                 | 3.0   | 4.10  | pass       |
| `light-red-text` #9C0B15     | `light-ground` #FDFAF0 | text       | Light mode error words                                    | 7.0   | 8.13  | pass       |
| `background` #030E19         | `gold` #FFCB1F         | text       | Label on a gold fill                                      | 7.0   | 12.78 | pass       |
| `background` #030E19         | `cyan` #00DCFD         | text       | Label on a hovered button                                 | 7.0   | 11.71 | pass       |
| `background` #030E19         | `text` #FDFAF0         | text       | Badge; the current page block                             | 7.0   | 18.61 | pass       |
| `gold-text` #030E19          | `gold` #FFCB1F         | text       | Text on the gold surface                                  | 7.0   | 12.78 | pass       |
| `gold-muted` #0F1B26         | `gold` #FFCB1F         | text       | Secondary text on gold                                    | 7.0   | 11.46 | pass       |
| `gold-link` #0F1B26          | `gold` #FFCB1F         | text       | Links on gold                                             | 7.0   | 11.46 | pass       |
| `gold` #FFCB1F               | `gold-link` #0F1B26    | text       | A link filled under the pointer                           | 7.0   | 11.46 | pass       |
| `gold-bud` #00363F           | `gold` #FFCB1F         | decoration | The canvas buds on gold                                   | n/a   | 8.64  | decoration |
| `gold-border` #030E19        | `gold` #FFCB1F         | non-text   | Boundaries on gold                                        | 3.0   | 12.78 | pass       |
| `fill-edge` #030E19          | `gold` #FFCB1F         | non-text   | Edge of a gold fill                                       | 3.0   | 12.78 | pass       |
| `fill-edge` #030E19          | `text` #FDFAF0         | non-text   | Edge of a light fill                                      | 3.0   | 18.61 | pass       |
| `code-edge` #64757F          | `background` #030E19   | non-text   | Post code frame edge on the page                          | 3.0   | 4.06  | pass       |
| `code-edge` #64757F          | `surface` #051927      | non-text   | Post code frame edge on its fill                          | 3.0   | 3.74  | pass       |
| `light-ink` #030E19          | `light-ground` #FDFAF0 | text       | Words in light mode                                       | 7.0   | 18.61 | pass       |
| `light-subtle` #3A5361       | `light-ground` #FDFAF0 | text       | Quiet words in light mode                                 | 7.0   | 7.76  | pass       |
| `light-focus` #005780        | `light-ground` #FDFAF0 | text       | Hover text and the focus ring in light mode               | 7.0   | 7.52  | pass       |
| `light-ink` #030E19          | `light-gold` #74C9F5   | text       | Words on light mode blue                                  | 7.0   | 10.56 | pass       |
| `light-block-ink` #FDFAF0    | `light-ink` #030E19    | text       | Words on a dark block                                     | 7.0   | 18.61 | pass       |
| `light-block-subtle` #A7D4E4 | `light-ink` #030E19    | text       | Quiet words on a dark block                               | 7.0   | 12.20 | pass       |
| `light-ink` #030E19          | `light-ground` #FDFAF0 | non-text   | Light mode edges                                          | 3.0   | 18.61 | pass       |
| `light-red` #D00F1C          | `light-ground` #FDFAF0 | throw      | Light mode throws                                         | 4.5   | 5.34  | pass       |
| `light-bloom` #0070A3        | `light-ground` #FDFAF0 | decoration | Hero drawing in light mode                                | n/a   | 5.23  | decoration |
| `surface` #051927            | `background` #030E19   | decoration | A surface; its edge sets it apart                         | n/a   | 1.09  | decoration |
| `surface` #051927            | `gold` #FFCB1F         | non-text   | Chip fill on the hero slab                                | 3.0   | 11.76 | pass       |
| `gold-btn-label` #FDFAF0     | `gold-text` #030E19    | text       | Label on the dark button on gold                          | 7.0   | 18.61 | pass       |
| `gold` #FFCB1F               | `background` #030E19   | decoration | Object shadow                                             | n/a   | 12.78 | decoration |
| `cyan` #00DCFD               | `background` #030E19   | decoration | Hovered card shadow                                       | n/a   | 11.71 | decoration |
| `cat-white` #FFFFFF          | `background` #030E19   | non-text   | About cat outline, baked into the drawings: its white rim | 3.0   | 19.43 | pass       |
| `cat-white` #FFFFFF          | `surface` #051927      | non-text   | About cat outline on a card: its white rim                | 3.0   | 17.88 | pass       |
| `red` #E8246C                | `surface` #051927      | never      | Shadows and error edges sit on the page                   | n/a   | 4.17  | never used |
| `text` #FDFAF0               | `gold` #FFCB1F         | never      | Dark-surface text is never used on gold                   | n/a   | 1.46  | never used |
| `subtle` #A7D4E4             | `gold` #FFCB1F         | never      | Dark-surface meta is never used on gold                   | n/a   | 1.05  | never used |
| `red-text` #8F0A2B           | `gold` #FFCB1F         | never      | Error text is never used on gold                          | n/a   | 6.15  | never used |
| `border` #FFCB1F             | `gold` #FFCB1F         | never      | A gold area's outer edge, never inside gold               | n/a   | 1.00  | never used |
| `gold-btn-label` #FDFAF0     | `gold` #FFCB1F         | never      | Only on the dark button fill                              | n/a   | 1.46  | never used |
| `cyan` #00DCFD               | `red` #E8246C          | apart      | A ring never touches a red shadow                         | n/a   | 2.58  | kept apart |
| `cyan` #00DCFD               | `gold` #FFCB1F         | apart      | A ring never touches a gold shadow or fill                | n/a   | 1.09  | kept apart |
| `cyan` #00DCFD               | `border` #FFCB1F       | apart      | A ring never touches a neighbor edge                      | n/a   | 1.09  | kept apart |
| `red` #E8246C                | `border` #FFCB1F       | apart      | An error is a shape change, not a recolor                 | n/a   | 2.82  | kept apart |
| `red` #E8246C                | `gold` #FFCB1F         | never      | Throws and invalid edges on gold are ink                  | n/a   | 2.82  | never used |
| `text` #FDFAF0               | `subtle` #A7D4E4       | apart      | The two text colors never carry a state                   | n/a   | 1.53  | kept apart |

<!-- contrast-table:end -->

## Gold surface

`#FFCB1F` as a ground: the grounds in [the gold register](#the-gold-register),
rows 1a to 1c. L(`#FFCB1F`) is 0.6407, so AAA needs a foreground luminance of
0.0487 or less: only near-blacks read on it. Every dark token (`border`,
`text`, `subtle`, `red-text`, `red`, `cyan`) fails on gold. Use the inverted
set; hex values and ratios are in the generated [Contrast](#contrast) table:

| Token            | Job                                                                                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gold-text`      | Body copy, headings, button borders, the focus ring                                                                                                                                    |
| `gold-muted`     | Secondary copy                                                                                                                                                                         |
| `gold-border`    | Structural rules, dividers, card edges and shadows                                                                                                                                     |
| `fill-edge`      | Edge of a gold or light fill                                                                                                                                                           |
| `gold-link`      | Links, underlined; the block on hover                                                                                                                                                  |
| `gold-bud`       | The canvas buds on gold. Decoration                                                                                                                                                    |
| `gold-btn-label` | Label on the `gold-text` fill of `.btn-gold-primary` and a hovered `.btn-gold-secondary`; sheet and inner ring of `.btn-gold-primary`; fill of `.btn-gold-secondary` and a linked chip |

- Build gold with `.surface-gold`, never `bg-gold` by hand. It repaints text,
  `.lead`, `.panel-lead` and `.standfirst` (`gold-text`), links (`gold-link`,
  underlined), the focus ring (`gold-text`) and default borders
  (`gold-border`); a gold column or card takes the 4px `outer-edge` edge, and a bare
  `.surface-gold` keeps `border`. A card inside turns transparent with
  `shadow-hard-gold-border-4`; a `.card-block` wall on gold is light blocks
  with the ink edge (`/career`); a linked chip is a small secondary, with a
  `gold-text` edge.
- A whole gold section (hero slab, gold band) is also a `.gold-column`.
- Exception: the footer motto band (register row 11) is a `block-gold` fill
  with `gold-text` type and a `fill-edge` top, not `.surface-gold`. It holds
  the motto and the mascot and never a control, so there is nothing for
  `.surface-gold` to repaint.
- Keep the link underline: `gold-link` is 1.12 against `gold-text`, so the
  underline carries SC 1.4.1.
- `gold-btn-label` is text only on a `gold-text` button fill (18.61):
  `.btn-gold-primary` and a hovered `.btn-gold-secondary`, never on gold. As a
  fill it has a `gold-text` edge.
- No `gold-subtle`: a third step would be indistinguishable from `gold-text`.
  Below `gold-muted`, hierarchy is weight and size.
- No `cyan`, `red` or `red-text` on gold, not even a shadow: `.surface-gold`
  turns `red` and `mark` to `fill-edge`, so no red is cast on gold.
- A `.sticker` on gold is light in both modes, `error-fill` with a `block-ink`
  label: a dark one is lost where it
  crosses onto the dark page.
- A utility written inside a gold section (`border-border`, `text-subtle`)
  beats the subtree default and is a bug. axe misses it;
  `tests/gold-surface.spec.ts` catches it.
- No single line of text crosses the gold's edge: nothing clears 4.5 on both
  grounds. The homepage name breaks on the rule, `text` above and `gold-text`
  below; `tests/hero-fit.spec.ts` keeps it two lines.

### Buttons on gold

- Never `.btn-primary` (a 1.00 fill on gold) or `.btn-secondary` (a light
  block on a gold one: two accents in one block).
- `.btn-gold-primary`: `gold-text` fill, `gold-btn-label` label, 4px
  `gold-text` border, the two-tone ring ([Focus](#focus)). It casts a sheet, not
  a plain throw, which would merge with its fill: `gold-btn-label`,
  `--brick-throw` (6px) down and right, with a 2px `gold-text` outline.
- `.btn-gold-secondary` and a linked chip: `gold-btn-label` fill, `gold-text`
  label and 4px border, a 4px ink throw, single ring. Hover takes the primary's
  fill, label and sheet.
- Borders are `gold-text`, matching the fill, not `gold-border`.
  `tests/gold-surface.spec.ts` asserts every control in a `.surface-gold`
  section has a visible edge: a fill that differs from the ground, or a
  border of at least 3:1.
- Both are scoped to `.surface-gold` and blocks (`.card`). They render unstyled elsewhere.
- The /brand form sample is `.btn-gold-primary` in a block. Its fill is 12.78
  on a gold block, 10.56 on light mode's blue block and 18.61 on a light one.
- The /contact submit sits on a ground card and is `.btn-primary`.
- Both `text-button`, 700, 0.1em, uppercase, `px-8 py-4`. No underline on the
  label at rest. `.btn-gold-primary` underlines it under the pointer
  (`--underline-thin`), so hover still shows where reduced motion drops the
  lift (SC 1.4.1).

## Light mode

The switch and what it scopes: [ARCHITECTURE.md](../ARCHITECTURE.md#light-mode).

- The header's theme switch offers System, Light and Dark. System follows
  `prefers-color-scheme`, live, and is the default; Light and Dark are
  remembered.
- A click, Enter or Space on a choice picks it, closes the menu and returns
  focus to the switch (SC 2.4.3). Arrow keys move the choice and keep it open.

| Token                                      | Light     | on `#FDFAF0` |
| ------------------------------------------ | --------- | ------------ |
| `background`, `surface`                    | `#FDFAF0` | ground       |
| `text`, `gold` (words and lines), `border` | `#030E19` | 18.61        |
| `block-light`, `brick`, `sticker-text`     | `#030E19` | 18.61        |
| `block-gold`                               | `#74C9F5` | 1.76         |
| `subtle`                                   | `#3A5361` | 7.76         |
| `red`, `mark`                              | `#D00F1C` | 5.34         |
| `red-text`, `error-mark`                   | `#9C0B15` | 8.13         |
| `code-edge`                                | `#64757F` | 4.58         |
| `cyan` (focus ring and hover text)         | `#005780` | 7.52         |
| the homepage canvas's stalks and buds      | `#0070A3` | 5.23         |
| `block-subtle`                             | `#A7D4E4` | never there  |

- Light values are `light-*` tokens in `global.css`, swapped in by
  `light-mode.css`.
- Light mode mirrors dark mode: every gold fill is sky blue, `block-light` is
  the dark `#030E19`, and `red` is the throw and the edge of a failing field and
  the error summary.
- `gold` is words and lines there, so it is the dark; a fill takes
  `block-gold`, which is the blue.
- Words on the blue are `#030E19` (10.56); on a dark block ivory (18.61), quiet
  ones `#A7D4E4` (12.20).
- The blue is 1.76 on the ground, so a blue control or label has the dark edge.
  A whole block, blue or dark, and a section title brick have the ground's
  (`outer-edge`): the red throw (5.34) and its 7:1 words set it apart, and SC
  1.4.11 asks nothing of a block that is no control.
- A throw cast on the blue is the dark (10.56); on the page it is `red`.
- Hover swaps the two: a blue control turns dark with ivory words, a dark one
  turns blue with dark words. The header bar's bricks all turn blue.
- The homepage hero has no frame and no ground of its own: it stands on the
  page ground, page text on it. Both modes draw every stalk at full strength
  and half width, no thinner than 0.55px or 1.5 device pixels (thinner
  antialiases on a 1x screen). Stalks and buds are gold in dark mode and blue
  (`light-bloom`) in light mode; the stone is drawn in the page's text color.
- The header bar is blue under dark words, its link bricks in the page's ground
  and text ([Navigation](#navigation)).
- The report band, the text size tab and the footer take the ground too; the
  footer's words are 7:1 or more and its tiles apart from it
  (`tests/footer.spec.ts`).
- Logo marks use `mark`, `tile-edge`, the `cat-hela*` coat and
  `shadow-hard-mark-*` or `mark-throw`, never `border`: the mode's red, the
  block edge on gold.
- The label on a gold fill is `gold-text`, never `background`: the ground is
  1.76 on the blue.
- On the page or on the blue a `.sticker` has the ground fill, dark edge and
  label; in a dark block it takes ivory words.
- `tests/light-mode.spec.ts` scans every route in light at WCAG 2.2 AA.

## Type scale

Lexend Variable, weights 400, 700 and 900 only: `--font-weight-normal`,
`--font-weight-bold` and `--font-weight-black`, the only weight tokens. Heading sizes are fixed so 200%
zoom doubles them (SC 1.4.4); other sizes are `clamp()` tokens; the
copyright and contents list are fixed, and `text-code` is `max(1rem, 0.92em)`,
0.92 of the text around it with a 16px floor.

| Token                    | Min px | Max px | Line height | Weight | Use                                    |
| ------------------------ | ------ | ------ | ----------- | ------ | -------------------------------------- |
| `text-hero-h1`           | 36     | 88     | 0.94        | 900    | Homepage name only                     |
| `text-h1`                | 48     | 48     | 0.94        | 700    | Page title                             |
| `text-reading-h1`        | 40     | 40     | 0.94        | 700    | Privacy, Accessibility, Site Map title |
| `text-h2`                | 28     | 28     | 0.96        | 700    | Section and panel heading              |
| `text-h3`                | 22     | 22     | 1.1         | 700    | Third-level heading, card title        |
| `text-display`           | 20     | 32     | 1.1         | 700    | Links, values and stats, not headings  |
| `text-lead`              | 24     | 24     | 1.55        | 400    | Lead; card paragraph                   |
| `text-post-title`        | 32     | 32     | 1.06        | 700    | Post title, in its own case            |
| `text-post-title-wide`   | 44     | 44     | 1.06        | 700    | Post title from `sm`                   |
| `text-post-h2`           | 28     | 28     | 1.02        | 700    | Post section; `.reading-layout`        |
| `text-post-h3`           | 22     | 22     | 1.15        | 700    | Post subsection, last level            |
| `text-post-card`         | 24     | 24     | 1.15        | 700    | Post card title (an `h2`)              |
| `text-post-card-feature` | 28     | 28     | 1.02        | 700    | Featured post card title               |
| `text-contents`          | 16     | 16     | 1.35        | 400    | A post's contents list                 |
| `text-standfirst`        | 20     | 36     | 1.55        | 400    | Slab aside, `.standfirst`              |
| `text-post-teaser`       | 21     | 26     | 1.55        | 400    | Post and plain-tier aside              |
| `text-body`              | 19.96  | 19.96  | 1.62        | 400    | Reading text                           |
| `text-code`              | 16     | none   | 1.5         | 400    | Code, `--font-mono`; tracks body       |
| `text-button`            | 16     | 18     | 1.2         | 700    | Buttons; same as `text-label`          |
| `text-label`             | 16     | 18     | 1.2         | 700    | Labels; 18 to 40rem, 16 at 48rem       |
| `text-hero-sticker`      | 16     | 20     | 1.02        | 700    | Homepage hero stickers                 |
| `text-menu`              | 34     | 56     | 1           | 700    | Mobile menu links                      |
| `text-copyright`         | 20     | 20     | 1.2         | 700    | Footer copyright                       |
| `text-footer-name-fluid` | fills  | fills  | 0.82        | 900    | Footer motto band, sized to its width  |
| `text-section-number`    | 21     | 28     | 1           | 700    | Category glyph tile                    |
| `text-quote-mark`        | 64     | 144    | 0.75        | 700    | About quote mark                       |

- Lexend, self-hosted from `@fontsource-variable/lexend` (OFL-1.1), family
  `'Lexend Variable'`. Only the latin subset is declared, in the `@font-face`
  at the top of `global.css`: importing the package CSS ships all three
  subsets. Never the Google Fonts CDN.
- `font-display: optional`: Lexend is preloaded, and a page that paints
  before it arrives keeps a `Lexend Fallback` family for its lifetime, so no
  line moves after first paint; the next page has Lexend from cache. The
  fallback is a local Arial or Roboto face with `size-adjust` and the ascent,
  descent and line-gap overrides set to Lexend's mean advance and line box.
  Each face keeps Lexend's `unicode-range`, so nothing changes for the
  characters Lexend has. A
  character in the range that Lexend lacks (a prime, a per mille sign) takes
  the fallback face: one wider glyph on the same line box.
  `scripts/font-fallback-metrics.mjs` prints the numbers;
  `tests/font-fallback.spec.ts` holds the faces to Lexend's metrics and
  checks that a font arriving after first paint is not swapped in.
- `--font-mono` is the platform monospace stack, nothing downloaded.
- A paragraph of more than one sentence (SC 1.4.8): line height 1.5 or more
  (`--leading-paragraph` at display size) and at most 80 characters a line
  (`max-w-measure` on body text outside `.prose`).
- Two paragraphs in a row: `--spacing-paragraph` under the first when its own
  leading and margin leave less than 2.5em between line tops (a lead, a
  standfirst, two `text-body` lines `mt-2` apart).
  `tests/visual-presentation.spec.ts` measures every route.
- 400 for reading text; 700 for headings, card titles, labels, buttons, names
  and quoted text; 900 for the homepage name and the footer name only. Never 300.
- Every size is a token. No breakpoint steps.
- A fluid `clamp()` size has rem bounds and a max at most 2.5 times its min,
  so 500% zoom still doubles it (SC 1.4.4). `npm run check:tokens` enforces
  both.
- Nothing renders under 16px on a phone: `text-label` and `text-button` are
  16px to 40rem (`tests/text-size.spec.ts`).
- Headings never skip levels; one `<h1>` per page. No heading is larger than
  the level above it (`tests/headings.spec.ts`); a /brand example, shown at
  another page's size, is exempt.
- `text-hero-h1` runs from 36px to 88px with the window (`7.5vw`, and
  `20svh - 2.25rem` on a short one); it is the one heading that follows the
  window, so 2x comes at 500% zoom. The homepage name stays two lines, in every
  layout and at every width (`tests/hero-fit.spec.ts`).
- `text-reading-h1` is for the Privacy, Accessibility and Site Map titles only.
- Posts use `text-post-*`. Do not raise them to the page scale.
- The footer motto fills its band by container width (`--text-footer-name-fluid`, `-md`), one word a line below 48rem, one line from 48rem that wraps under SC 1.4.12 text spacing; no rem floor, so a larger default font never pushes it past the band. A fork sets both divisors from its motto.
- Tracking: `--tracking-heading` -0.05em on h1 and h2, `--tracking-title`
  -0.02em on h3 and post titles, `--tracking-label`
  0.1em on labels and buttons.
- The standfirst is `max-w-2xl`, `--spacing` step 8 under the title.

### Heading floors

Set by reflow, not taste. `.page-gutter` leaves a 273px content box at 305px
(400% zoom) and 288px at 320px. Each fixed heading size is the largest whose
longest word fits there; `tests/reflow.spec.ts` holds them.

- `text-h1` 48px: `CREDITS` fits 273px.
- `text-reading-h1` 40px: `ACCES-SIBILITY` breaks at its soft hyphen.
- `text-hero-h1` 36px at its floor: a ten-letter family name fits the name's 241px window.
- `text-h2` 28px: `ARCHAEOLOGY` fits. `text-h3` 22px, 0.8 of it.
- `text-post-title` 32px.
- A longer word in a heading fails `reflow.spec.ts`'s heading-word fit on
  every built route. The fix is a soft hyphen in the source, not a smaller
  token.
- Never zero the gutter below `sm`; move the floors instead.
- Headings set `hyphens: auto` and `overflow-wrap: break-word`. Never
  `hyphens: none` on a heading.

### Uppercase

- Write headings, page titles and action labels (buttons, button-styled links,
  chips) in Chicago title case. Write `.label` and `.badge` text, like
  sentences, in sentence case: short descriptive tags read as phrases, as
  [GOV.UK](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/)
  and [Carbon](https://carbondesignsystem.com/guidelines/content/writing-style/)
  advise; both use sentence case for headings too, which this site does not.
  The lower-case words are in `TITLE_CASE_SMALL_WORDS`
  (`src/lib/labels.ts`); the first and last word are always capitalized, and
  each part of a hyphenated compound counts as a word ("One-Keeper Problem").
  `npm run check:title-case` scans the built headings, titles, `og:title` and
  summaries, and the visible label of every button and button-styled link; an
  email or web address, the site name and the entries in `TITLE_CASE_ALLOWED`
  (`scripts/check-allow-lists.mjs`) keep their own case. It does not scan
  `.label` or `.badge` text, which is sentence case, except where the element
  is a heading or a button: those stay title case.
  It cannot see server-rendered `/contact/send`; check its headings and
  buttons by hand.
- `.label`, `.badge`, the buttons and every heading apply
  `text-transform: uppercase`. A post title keeps its written case
  (`.post-title`).
- Chromium exposes the uppercased string in the accessible name (`About`
  becomes `"ABOUT"`); Firefox and WebKit do not. Real case in the markup is the
  one input correct under both, and keeps copy, search and previews in real
  case.
- How a screen reader announces caps is untested
  ([MANUAL_TESTING.md](MANUAL_TESTING.md) §6). Do not claim caps are spelled
  out letter by letter.

### Soft hyphens

- A word over twelve characters in an `h1` or `h2` takes a soft hyphen
  (U+00AD) at a syllable boundary. Chromium's hyphenation dictionary misses
  uppercased words; a soft hyphen survives `text-transform`.
- Width, not count, is the real test: measure against 273px at the heading's
  size (`WOODWORKING`, eleven letters, overflows at 33px).

| Path                                     | Write                         |
| ---------------------------------------- | ----------------------------- |
| `.astro` template text                   | `<h1>Acces&shy;sibility</h1>` |
| Markdown body heading                    | `## Announce&shy;ments`       |
| Frontmatter, or any interpolated `{...}` | the literal U+00AD character  |

Interpolated `&shy;` is escaped and renders as `&SHY;`. Mark a literal U+00AD
with a comment beside it.

## Spacing scale

- Base unit 4px. Allowed Tailwind steps: **0, 1, 2, 3, 4, 6, 8, 12, 16, 24**
  (4 to 96px).
- Banned: half steps (0.5, 2.5, 3.5), odd steps (5, 7), and 10, 14, 20, 28.
- `scripts/check-tokens.mjs` fails on any other step in a margin, padding, gap
  or inset utility.

| Token                                     | Value                                          | 390px  | 1200px and up |
| ----------------------------------------- | ---------------------------------------------- | ------ | ------------- |
| `--spacing-section`                       | section to section                             | 56     | 96            |
| `--spacing-head`                          | heading or lead to content; content to actions | 32     | 48            |
| step 6                                    | heading to lead                                | 24     | 24            |
| `--spacing-grid`                          | card to card                                   | 28     | 40            |
| `--spacing-inline`; step 6                | inline controls; chips                         | 16; 24 | 24; 24        |
| `--spacing-card-tight` / `--spacing-card` | card padding                                   | 24     | 40 from 640px |
| `--spacing-paragraph`                     | under a paragraph followed by another          | 1.1em  | 1.1em         |

### Gutter and column

- The gutter is `.page-gutter` (`px-4 sm:px-6`) on the report band, the
  header, the no-JavaScript navigation, `<main>` and `<footer>` only. Never add or remove horizontal padding on a page
  container: it breaks the 273px box the heading floors are calibrated to.
- `.band` breaks out of the gutter with negative margins that duplicate
  `.page-gutter`'s four values; change them together.
- The column is `max-w-page` (80rem) on the element inside the gutter, never
  the gutter inside the column: it drifts by one gutter above 80rem.
- Decorations position against the layout they sit in, never the viewport.
  On small screens move a decoration rather than deleting it.

### The roundel's size

- `--spacing-roundel` is `clamp(3.5rem, 16vw - 3.5rem, 8rem)`: 56px
  up to about 700px, capped at 128px from about 1150px. It is not tied to
  `--spacing-section`.
- It is sized so the roundel keeps clear of the hero title and the next
  content at every width.
- `tests/page-hero.spec.ts` checks the roundel and the photo cover no text on
  a gold slab at 320, 640, 768, 1023, 1024 and 1280px, and the roundel on a
  plain slab at 320, 1023 and 1280px.

## Borders, shadows and radius

- Two main edge weights, by choice. `--block-edge` (4px) is the ink edge of every
  card, hero slab and the post contents (`cards.css`). `--edge` (6px) is the
  width of panels, popovers, form fields, topic tiles, the `/accessibility`
  fact-strip rules, a prose `hr` and blockquote: the
  `edge`, `edge-t`, `edge-b` and `edge-l` utilities. Photos, controls, chips,
  the theme switch and the code label keep `border-4`; footer
  stickers take `--border-width-sticker` (4px). No rule between sections.
- One thinner weight, `--border-width-thin` (2px), for post code frames and
  modules only: where it applies is in the Code
  block and Fold rows of [Components](#components).
- Every prose table (posts, `/brand`) draws only `--hairline` (1px)
  lines, the `hairline`, `hairline-t` and `hairline-b` utilities, all in
  `text`, never gold. Nothing else uses `--hairline`.
- The default border color is `border`, set in the base layer (Tailwind 4
  defaults to `currentColor`); `gold-border` inside `.surface-gold`.
- Each ground has one edge role. Dark page: `border` (gold), but post table
  lines take `text`. A gold or light control or label: `fill-edge`, 4px. Inside
  gold: `gold-border`. Both are the dark `#030E19`, and the page ground on light
  mode's dark blocks. A whole block or a section title brick: `outer-edge`,
  the page ground.
  `tests/edges.spec.ts` asserts that a control's edge or fill, and a card's edge,
  fill or throw, reaches 3:1 in both modes.
- Shadows are hard offsets, no blur. Gold casts none (gold on gold is 1.00).
- A tilted box with a drawn edge clips its fill to the padding box when the
  edge and fill differ, or the fill shows outside the softened edge as a
  fringe; when they match, the fill runs under the edge, or the ground shows
  between them as a seam.

| Utility                     | Casts it                                                                                                                                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shadow-hard-red-object`    | Cards, post contents, gold areas, popovers, the header bar; `--hard-throw` (8px)                                                                                                                              |
| `shadow-hard-red-4`         | `.btn-primary`, `.btn-secondary`, link chips, footer stickers                                                                                                                                                 |
| `shadow-hard-outer-4`       | Hero photos, in the page's color                                                                                                                                                                              |
| `shadow-brick`              | The header's brick rows (in `fill-edge`), the menu's links, call to action and Close; `--brick-throw` (6px) in the mode's `red`                                                                               |
| `shadow-hard-cyan-object`   | A hovered linked card, in place of red; a contact link brick fills instead, cyan `#00DCFD` in dark mode (11.71) or blue `#74C9F5` in light mode (10.56) under `#030E19`, its ring inside in the label's color |
| `shadow-hard-gold-border-4` | A card on gold                                                                                                                                                                                                |
| `shadow-hard-mark-4`        | `.sticker`                                                                                                                                                                                                    |
| `shadow-hard-mark-8`        | The homepage stickers                                                                                                                                                                                         |
| `mark-throw`                | The logo tile in the header and on `/about`, following its ears; `--lift-mark` (8px), `mark-throw-large` 12px                                                                                                 |

- `mark` is `red`'s hex in each mode; a fork can give its marks another.
- Anything focusable with a shadow sets its lift: [Focus](#focus).
- Radius is 0 everywhere (base layer). No pills; any rounded corner is a bug.
- The logo tile on `/about` is an eared tile: a cat's head in the tile's
  shape, with rounded ears and corners, its 4px `tile-edge` edge and 3deg tilt
  (`src/lib/brand-mark.ts`, `CatMark.astro`). It is a mark, not a radius: the
  rule above does not apply to it, and its shadow is `mark-throw`.
- The header's logo tile holds the box cat: Minerva sitting in an open cardboard
  box (`src/assets/box-cat-logo.svg`), tilted 3deg, its `mark-throw` following
  the box and the cat.

## Components

Component classes live in `@layer components` in `src/styles/components/`, one
file per area.

| Class                                   | What                                                                                                                                                                                                                                                                                         |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.btn-primary`                          | Gold fill, `gold-text` label, `border-4` in `fill-edge`, red 4px shadow, `text-button` 700                                                                                                                                                                                                   |
| `.btn-secondary`                        | Light block: `block-light` fill, `block-ink` label, `border-4` in `fill-edge`, red 4px shadow                                                                                                                                                                                                |
| `.actions`                              | Button row; its 32px row gap clears shadow and ring when buttons wrap                                                                                                                                                                                                                        |
| `.card`                                 | A gold block: `block-gold`, 4px `block-ink` edge, red 8px shadow, padding 24px, 40px from `sm`                                                                                                                                                                                               |
| `.card-title`                           | Every card heading, `text-h3` 700                                                                                                                                                                                                                                                            |
| `.card-link`                            | Title link; a short press on the card follows it, text stays selectable (`card-click.ts`); inline-block, 44px min; card hover fills the title with `gold-link` and turns the shadow cyan                                                                                                     |
| `.card-solid`                           | A light block outside a `.card-block`, where alternation does not reach it                                                                                                                                                                                                                   |
| `.card-block`                           | A wall: blocks share 4px walls, alternate gold and light, and step up to the right (`card-rise-*`, `card-step-*` from `src/lib/wall.ts`); each brick casts the throw, the next covers it                                                                                                     |
| `.lead`                                 | Paragraph under a section heading, `text-lead` 400, 24px under it                                                                                                                                                                                                                            |
| `.standfirst`                           | Line beside PageHero's title, `text-standfirst` 400                                                                                                                                                                                                                                          |
| `.bullet-list`                          | Bulleted list, gold markers                                                                                                                                                                                                                                                                  |
| `.chip`                                 | Tags, jump links, filters, pager. Always a link. `border-4`, 44px target; a chip list is `gap-6`, or `gap-3 lg:gap-6` where it opens a page. The blog filter and pager are a `.chip-row`: joined light bricks, one throw, the current one gold with an ink marker (`tests/chip-row.spec.ts`) |
| `.badge`                                | A non-link fact or state. Flat `bg-text`, `background` label, no border or shadow                                                                                                                                                                                                            |
| `.nav-cta`                              | Nav call to action: ink in the header bar with its own 6px throw in `--slab-mark`, gold in the menu with its own 6px throw, `border-4` in `fill-edge`; current takes the bar's current mark                                                                                                  |
| `.label`                                | `text-label` 700 uppercase, 0.1em                                                                                                                                                                                                                                                            |
| `.meta`                                 | `text-label` 700, written case, 0.01em                                                                                                                                                                                                                                                       |
| `.link`                                 | Running-text underline for a classed standalone link                                                                                                                                                                                                                                         |
| `.abbr-trigger`, `.abbr-tip`            | An abbreviation's first use (`src/components/Abbr.astro`): dotted underline; the expansion is a popover in a `surface` box flush below it; inline in brackets where popovers are missing. Punctuation right after it goes in `after`, so a line never starts with it                         |
| `.page-gutter`, `max-w-page`, `.band`   | [Gutter and column](#gutter-and-column)                                                                                                                                                                                                                                                      |
| `.skip-link`                            | Skip link, visible on focus                                                                                                                                                                                                                                                                  |
| `.motion-toggle`                        | 44px SC 2.2.2 pause control: `block-light` fill, `background` glyph and edge; position from a second class                                                                                                                                                                                   |
| `.theme-switch`, `.theme-menu`          | 44px gold brick showing the theme in use (moon, sun), named "Theme" (from `md` until the edge tab, "Theme and Text Size"); opens a popover `surface` box, 6px `border` edge, red throw, a "Theme" fieldset of System, Light and Dark radios in 44px rows, `text` accent                      |
| `.prose`                                | Rendered Markdown (no typography plugin)                                                                                                                                                                                                                                                     |
| `.aspect-frame`                         | Every photo: [Photo frames](#photo-frames-and-the-failed-photo-state)                                                                                                                                                                                                                        |
| `.surface-gold`, `.btn-gold-*`          | [Gold surface](#gold-surface)                                                                                                                                                                                                                                                                |
| `.hero*`, `.post-layout`, `.footer-*` … | Page-specific, documented in place                                                                                                                                                                                                                                                           |

### Control states

- Hover: `.btn-primary`, `.btn-secondary` and `.nav-cta` fill cyan with a
  `background` label (11.71). On gold, see [Buttons on gold](#buttons-on-gold).
- Lifted: under a hovering pointer the same controls rise `--press-lift` (2px)
  off their shadow, which grows by as much, so its far corner stays put. Not
  on touch screens, where hover sticks after a tap, and not under reduced
  motion.
- Under reduced motion `.btn-gold-primary` takes `.btn-gold-secondary`'s
  fill on hover instead, without its inner ring (`tests/states.spec.ts`).
- Pressed: buttons, `.btn-gold-secondary`, linked chips and footer stickers drop
  their shadow and move 4px into it; the menu's bricks, and a
  `.btn-gold-secondary` or linked chip hovered on gold, 6px; the logo tile and
  `.btn-gold-primary` 8px.
  The header's joined bricks and a chip row's chips share their row's throw
  and hold still. No move under reduced motion. `tests/press.spec.ts` presses
  each.
- Travel: the press lands at once, squashed to `--press-squash` from its bottom
  edge; the lift and the release slide at an even speed in `--press-travel`
  (80ms), while the shape springs past full size and settles in
  `--press-spring` (350ms). The logo tile keeps its shape. The shadow has the same
  layers in every state, so it slides instead of fading (`buttons-nav.css`).
- Unavailable: `aria-disabled="true"`, never `disabled`. Dashed `border`
  (the dash says unavailable, the gold keeps the shape), `bg-background`,
  `subtle` label, no shadow; still focusable. An `aria-disabled`
  `.btn-gold-primary` keeps its ink fill and label instead and is drawn
  pressed, in or out of a form.
- Sending: the contact submit is `aria-disabled` in a `data-sending` form but
  keeps its ink fill and is drawn pressed, not unavailable
  (`src/scripts/contact-sending.ts`).
- Current: [Navigation states](#states).

### Markup

- Native elements before ARIA: a modal is `<dialog>` + `showModal()`, a
  disclosure `<details>`/`<summary>`, a click target `<button type="button">`,
  navigation `<a href>`, grouped fields `<fieldset>`/`<legend>`. No
  focus-trap libraries.
- ARIA, alt text and text over photographs:
  [ACCESSIBILITY.md §9](../ACCESSIBILITY.md#9-contributor-checklist).
- Photos: a 4px `border` frame, no shadow or tilt, except the PageHero photo
  (border and 4px shadow in `outer-edge`) and photos in a strip or a
  `.photo-pair` (no border).
- A block's focus ring is its remapped `cyan`, `gold-link` (11.46 on gold,
  13.52 on light); the block's own ring and hover throw keep the page's cyan.
  Focusable content sits far enough inside that its ring stays in the block
  (`tests/blocks.spec.ts`).
- Breadcrumbs stop at the parent; JSON-LD `BreadcrumbList` adds the page
  (`tests/breadcrumbs.spec.ts`).
- An abbreviation's expansion is a `<button popovertarget>` described by its
  popover, not a focusable `<abbr>`: a tap opens it with no script, and the
  WAI-ARIA tooltip pattern covers no touch. Flush below, so the pointer can
  cross onto it (SC 1.4.13). Never inside a link: write the word out there.

## Sections, rhythm and grid

The grid rule in `scripts/check-tokens.mjs` enforces the grid;
`tests/headings.spec.ts` holds section headings to one size.

### Section types

| Type    | Build                                                                                                                                                                                                                                                                                                                                                                                  |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero    | First section on every page except a post; a `.gold-column`. See [Hero](#hero).                                                                                                                                                                                                                                                                                                        |
| Open    | `Section`: `text-h2` heading, optional `.lead` 24px under it, content at `--spacing-head`, `max-w-page` in `.page-gutter`.                                                                                                                                                                                                                                                             |
| Panel   | `Section panel`: the same box, the whole section in one `.card`, its h2 `text-h2` inside the card.                                                                                                                                                                                                                                                                                     |
| Listing | Grid of cards, 1 to 3 columns, `--spacing-grid` gaps: blog index, categories, tags, Home's two grids.                                                                                                                                                                                                                                                                                  |
| Reading | One `.prose` column, `max-w-measure` (36rem): Privacy, Accessibility, Site Map, a post's body.                                                                                                                                                                                                                                                                                         |
| Surface | The gold band (Home, Career, Contact), a `.gold-column`. With the hero slab, the only change of ground.                                                                                                                                                                                                                                                                                |
| Close   | `CloseRow`, its own band, always last, never nested.                                                                                                                                                                                                                                                                                                                                   |
| Brand   | `BrandFrame`: the sections list (`BrandMenu`, `--container-brand-rail` wide, so the search field and its hint have room; sticky from `lg` under the header, scrolling inside itself when the screen is shorter than the list, and static under 30rem tall, and a closed details box under `lg`) beside the content. Plain numbered links; the section you jumped to is the gold block. |

### One treatment per type

Kept by review: no spec compares instances across pages.

- **Text section** (heading and short paragraphs): a panel, heading inside at
  `text-h2`, including "Summary" on `/career` and the message on
  `/contact/sent`.
- **Career's Summary:** the heading stands on the left, 3/9, from `lg`
  (`split` on `Section`), and stacks below it.
- **Career's Open Source:** one wall under the lead, two bricks a row from `sm`.
- **Panel heading:** `text-h2` on every page. A page with panels opens on the
  full slab.
- **Cross-links between two sections:** a chip.
- **The quote sentence:** `text-h2` at 700, on `/about` and on `/contact`'s
  closing band. On `/about` it sits on a gold card under a decorative
  `text-quote-mark`, beside the photo.
- **A name with a line saying what it did** (`/credits`): entries sit
  straight on the card, `--spacing(12)` apart. No rule between entries. On a
  full-width card (Guides), each entry is a row from `lg`: name in 3 of 12
  columns, text in 9 at `max-w-measure`; stacked below.
- **Photo captions:** none on People and places; the alt text names who is in
  each photo. Where a photo carries a caption, it starts at the photo's left edge.
- **Form fields:** a 6px edge. A failing field adds a 4px red inset ring
  inside the 6px edge, which turns red on the page and stays ink in a block.

### How sections separate

- Everything after the hero is a `Section`, one `--spacing-section` from the
  next.
- A gold band's padding is inside its own ground, so the section after it
  keeps its own top: two `--spacing-section` across that join. `CloseRow` is
  `py-section`, not `pb-section`, for this reason.
- The slab's edge separates the hero from the first section; no line under it.
- The only ground change is gold (hero slab and gold surface), 12.78 against
  the page, never color alone.
- Panels and the closing row are cards: `card-edge` and 8px shadow.
- No rules or dividers between sections or before the footer.

### Section headers

- `<section aria-labelledby="{id}-heading">` with `<h2 id="{id}-heading">`.
- Heading: `text-h2`, 700, uppercase, `--tracking-heading`, `text` (18.61). No
  eyebrow label; labels belong to cards.
- Lead: `.lead`, `text-lead` (24px) at 400, 24px under the heading.
- Content: `--spacing-head` under the heading or lead.
- `Section headless` when the heading sits beside a picture: the slot renders
  the `h2` with id `<id>-heading`. No rule above a heading.

### First and last

- First: the hero, owning the page's h1. A post opens on its article header.
- Last: `CloseRow` on pages that end on links (`/`, `/about`, `/career`,
  `/blog`, `/credits`, `/contact/sent`, `/brand` and a post, which
  leads to the next older post); otherwise the last section's bottom
  padding. The footer follows with no separator.

### Grid

- **Below 640px:** one column; 16px gutter.
- **640 to 1023px:** listings in two columns; splits stack; 24px gutter.
- **1024px and up:** listings up to three columns; splits on one 12-column
  grid with `--spacing-grid` gaps: 7/5, 6/6, 5/7 or 3/9.
- **May break the grid, and nothing else:** the hero slab and gold surface
  (right edge reaches toward the screen), a photo strip (scrolls sideways in
  its card as a focusable region), a tilted mark's corners and any hard shadow
  (up to 12px past the column).
- **Reflow:** every type is one column below 640px, on the 288px content box
  at 320px. At 200% zoom a 1280px window is 640 CSS px. Only photo strips
  and, from 640px, wide tables scroll sideways, each in its own region; below
  640px a post table stacks its rows.
- **Below 305px:** `below-reflow:` (under 19rem) is for 500% zoom only: words
  break anywhere. `stickers-wrap:`
  (under 17.5rem) wraps the footer stickers. Nothing changes from 305px up.
- **Short windows:** `short:` (under 30rem of height) makes the header static,
  and in the photo viewer the photo takes the viewer's width, up to the
  window's height or 20rem if that is more, while the dialog scrolls. From
  30rem up the photo fits the window whole.

### Page compositions

| Page                             | Order (type)                                                        |
| -------------------------------- | ------------------------------------------------------------------- |
| Home                             | Hero, Surface, Listing, Listing, Close                              |
| About                            | Hero, Open, Open, Open, Open, Open, Open, Close                     |
| Career                           | Hero, Panel, Open (with the solid block), Open, Surface, Close      |
| Contact                          | Hero, Open, Surface                                                 |
| Contact sent                     | Hero, Panel, Close                                                  |
| Credits                          | Hero, Open (panels) x3, Close                                       |
| Privacy, Accessibility, Site Map | Hero (reading measure), Reading                                     |
| Blog index                       | Hero, Listing, Close                                                |
| Blog category, tag               | Hero, Listing                                                       |
| Post                             | Article header, Reading (contents box from 1280px), Tags nav, Close |
| 404                              | Hero, then the logo cat and Cheshire Cat cards                      |
| Brand                            | Hero (full), Facts, Brand (sections list), Close                    |

- About's last Open, Sources, is there only while the sample persona is set.
- Contact ends on its gold surface, not a closing row: the band is its call to
  action.
- The blog listing has no section heading: each card's title is its h2.
- `/brand`: one page of sections from `src/lib/brand-sections.ts`.
  - The fact strip counts the Foundations and Components sections from their group sizes.
  - Sections list: numbered, sticky from `lg` under the header, scrolls inside itself when shorter than the list.
  - Under 30rem tall (a landscape phone, 400% zoom) the list stays in the flow and each section links back to it (SC 1.4.10, 2.4.11).
  - No script: a link landed on from outside can sit out of view in the list's own scroll.
  - A section: number and name, lead, then parts. A part: h3 name, use, rule, and a stage.
  - Stage: the live example on the dark ground beside an inert, `aria-hidden` copy on the light one (`mirror.ts`).
  - Each half wears the page's 4px edge, so dark on the dark page or light on the light page stays visible; halves that touch share one edge (`tests/brand.spec.ts`).
  - The guide above the first section says how to read the page.
  - A part lists what it keeps for accessibility from `src/lib/brand-a11y.ts`.
  - Two rules show as a Do and Don't pair: one primary per section, and cyan only on hover and focus (`DoDont.astro`).
  - With a script, a Search field above each sections list (wide and narrow) shows the sections whose title, group, lead, tokens, hex values, rules or accessibility lines hold every typed word, ignoring case and accents (`brand-filter.ts`). It counts the matches and Escape clears it.
  - Each part with a live example shows its markup under it, wrapped, never scrolling (`sourceOf` in `mirror.ts`). With a script each block gets an icon Copy button (`src/scripts/copy.ts`) pinned in its top-right corner, named "Copy markup for <part>". A "Copy" tip shows on hover and focus (SC 1.4.13, Escape hides it: `src/scripts/copy-tip.ts`); a press shows a check and "Copied" for 2 s and announces it, or selects the code and says the copy failed, on the page and to screen readers. With no script, no button is drawn.
  - Button parts show rest, hover, focus, pressed and unavailable side by side (`StateRow.astro`, `.state-*` in `brand.css`), with the real tokens; the lift and the transition are not shown.
  - A still state sample on `/brand` may show its hover color; `cyan` at rest stays banned everywhere else.
- Color is one part per role in `src/lib/brand-roles.ts`.
  - Tokens are rows of one swatch size: fills as fills, text colors as "Aa", cyan unpainted.
  - Each role ends in the one pair it is read on; the ratio is computed from the tokens.
  - Any text color under 7 or edge under 3 on either ground fails the build.
- Each section is an id'd anchor; the retired `/brand/<section>/` routes redirect to it in `public/_redirects`.
  - Part ids `ink-and-accents`, `edges-and-focus`, `color-grounds` and `on-gold` are gone.

## Hero

`src/components/PageHero.astro`. Enforced by `tests/page-hero.spec.ts` and
`tests/gold-surface.spec.ts`.

Three openings, no fourth: Home's canvas hero, a post's
`.post-slab`, and `PageHero` everywhere else.

### The slab tiers

Set by `PageHero`'s `slab` prop. The tier follows what is under the title, not
how important the page is.

| Tier    | `slab`      | Routes                                                                                   | Ground                                                              | Title                                                                                          | Aside              | Padding              |
| ------- | ----------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------ | -------------------- |
| Full    | `"full"`    | `/about`, `/career`, `/contact`, `/credits`, `/brand`; `/contact/send`, `/blog/page/<n>` | gold                                                                | `text-h1`; `text-h2` on the last two                                                           | `.standfirst`      | `pt-head pb-section` |
| Compact | `"compact"` | `/blog`                                                                                  | gold                                                                | `text-h1`                                                                                      | none               | `py-6 lg:py-8`       |
| Thin    | `"thin"`    | `/contact/sent` and a post's own `.post-slab`                                            | gold                                                                | `text-post-title`                                                                              | `text-post-teaser` | `pt-head pb-section` |
| Plain   | `"none"`    | `/privacy`, `/accessibility`, `/site-map`, category and tag listings, `/404`             | light block; gold block on categories and tags (`plainFill="gold"`) | `text-reading-h1`; `text-h1` on `/404`; `text-h2` on categories and tags, `text-h1` from 40rem | `text-post-teaser` | `pt-head pb-section` |

- **Full:** the opening is a statement and the other half of the composition
  has content.
- A full slab with a photo keeps `py-section`: the photo is centered in it.
- **Thin:** one short line and no section headings after it. A 32px thin title
  over 28px panel headings is not a 0.8 step, so a page with panels is never
  thin.
- **Compact:** a listing index whose title is the whole opening: `/blog`.
  `.page-hero-compact` (`py-6 lg:py-8`) puts the cards higher; the roundel
  hangs into the next section's top padding.
- **Plain:** a document, or a page whose chips and cards say what it is. Takes
  `.reading-layout` in the same change, which sets `.prose h2` to
  `text-post-h2` (40px title over a 28px first heading).
- The plain tier is a light block in the gold column's shape holding the title
  and roundel; the breadcrumb sits above it and everything else under it, on
  the page body's column (the measure on a reading page, the page column on a
  listing).

### Variants

| Variant  | Where                                                  | Title                            | Column                             |
| -------- | ------------------------------------------------------ | -------------------------------- | ---------------------------------- |
| Home     | `/` only                                               | its own hero, `HeroField.vue`    | its own composition                |
| Standard | About, Career, Contact, Credits, Brand, `/404`         | `text-h1`                        | `max-w-page`; 6 of 12 with a photo |
| Reading  | Privacy, Accessibility, Site Map (`measure="reading"`) | `text-reading-h1`                | `max-w-measure`, the prose column  |
| Compact  | Blog (`slab="compact"`)                                | `text-h1`                        | `max-w-page`                       |
| Listing  | category and tag listings                              | `text-h2`, `text-h1` from 40rem  | `max-w-page`                       |
| Small    | `/contact/send`, `/blog/page/<n>`                      | `text-h2`, still the page's `h1` | `max-w-page`                       |
| Thin     | `/contact/sent`                                        | `text-post-title`                | `max-w-page`                       |

A post opens on its article header, not PageHero, but its slab is the thin
tier and takes its padding.

### Semantics

- One `<section class="page-hero">`, first child of `<main>`, holding the only
  `h1`.
- Breadcrumbs go in the `eyebrow` slot above the `h1`, as a named `nav`,
  with `tone="gold"` on a slab.
- The photo is a `<figure>`; its credit, if any, a `figcaption`.
- The roundel is decoration: `alt=""`, no role, no focus.

### Layout

- Shape: `.gold-column`. Left edge on the page column; right edge reaches past
  it until the red shadow is 48px from the screen edge, never short of the
  page column. Below 40rem it sits in the page gutter.
- Edge: one 4px `block-ink` edge (`--block-edge`) and the 8px red shadow,
  as a card. Text inset by `--hero-column-pad-inline`.
- PageHero and `.post-slab` stand `--hero-pad-block` below the header.
- With a photo, from 1024px: text on 6 of 12 columns, centered; photo on
  columns 8 to 12, 4:5, on the slab's bottom. Below that the photo follows the
  text at `max-w-sm`, 48px under it.
- The photo hangs `--spacing-head` past the slab's bottom edge, and the hero
  keeps `--spacing-head` below it so the next section clears the photo.
- On a landscape window from 1024px the slab fills the window less the
  overhang, so the photo's shadow ends on the fold.
- No line, fill, card or separator strip between the hero and the first
  section.
- Two `--spacing-section` (112 to 192px) between the hero's last line and the
  next content. In forced colors the slab paints Canvas and drops shadows,
  so this gap and the `h1` set the hero apart. `tests/page-hero.spec.ts`
  checks the slab keeps a bottom border in forced colors at 320px.

### The roundel rule

**Every hero carries exactly one mark: the photo if it has one, otherwise the
roundel.**

- `PageHero` renders the roundel whenever it has no `image`. There is no prop.
- About and every post have a photo, so no roundel.
- The homepage is not a PageHero and has no roundel on its window.
- The roundel is the box cat: Rudra sitting in an open cardboard box, with the
  box's own ink edge, tilted 3deg (`src/assets/box-cat-roundel.svg`). `.roundel`
  draws the throw in `mark`: ink in a block, the page's red where it hangs
  below the slab.
- `variant="hero"` is `--spacing-roundel` square; the page variant is 96px,
  128px from `lg`.
- Its center sits `--spacing(1)` above the slab's bottom edge; its right side
  on the column's text edge (`.hero-roundel`).
- On a plain tier it straddles the light block's bottom edge too, and is never
  left off. The slab's bottom padding is half the roundel plus 24px; the text
  under it starts 32px past the roundel's lower half.
- The roundel sets a slab's minimum bottom padding: half of it plus its lift
  plus 24px, 92px at 1280. Only `--spacing-section` clears it, so a thin slab
  is thin at the top only.
- `tests/page-hero.spec.ts` lists each route's tier and holds it to the build:
  a roundel on every gold or plain slab without a photo, none on
  `PHOTO_ROUTES` or a post, and over no text on a gold or plain
  slab. A new PageHero photo adds its route there.

### Color roles and ratios

| What                         | Color on ground                 | Ratio | Needs      |
| ---------------------------- | ------------------------------- | ----- | ---------- |
| Title, standfirst, body      | `gold-text` on gold             | 12.78 | 4.5        |
| Breadcrumb separators        | `gold-muted` on gold            | 11.46 | 4.5        |
| Links (breadcrumbs, mailto)  | `gold-link` on gold, underlined | 11.46 | 4.5        |
| Chip fill against the slab   | `surface` on gold               | 11.76 | 3          |
| Chip label                   | `text` on `surface`             | 17.12 | 4.5        |
| Focus ring                   | `gold-text` on gold             | 12.78 | 3          |
| Photo border and shadow      | `outer-edge`, the page's color  | none  | decoration |
| Roundel box edge on the slab | `gold-text` on gold             | 12.78 | decoration |
| Chip shadows                 | `gold-text` on gold             | 12.78 | decoration |

- No red sits on the slab: every throw on it is ink, and every control has
  its fill or a `gold-text` border.
- The page's own colors fail here: `subtle` 1.05, `border` 1.00, the page link color, `text`, 1.46.

### Calls to action

- Gold buttons only: [Buttons on gold](#buttons-on-gold).
- Career is the one hero with actions: the CV download when `person.cv` is
  set, then Get in Touch (primary when there is no CV), `--spacing-head`
  under the standfirst.
- Career is also the one hero with a line of fact: `mt-4 text-body
text-gold-muted` under the standfirst. Color
  and size both differ, because forced colors flattens the color.

### Media

- Portrait photo: `aspect-portrait` (4:5), `object-cover`, 4px border and 4px
  shadow in `outer-edge`, so where it hangs off the slab both blend into the
  page.
- Eager, `fetchpriority="high"`: it is the largest paint.
- A failed load keeps the 4:5 frame and shows its alt text; see
  [Photo frames and the failed-photo state](#photo-frames-and-the-failed-photo-state).
- Never text over a photo.

### Header relation

- The header is a bar on the hero's column, 12px below the top, with the
  logo tile at its left end, and from 48rem its name too ([Navigation](#navigation)).
- The logo tile keeps its `mark` shadow.
- The sticky header covers the top of the slab on scroll; nothing on the slab
  is fixed.

### Hero motion

None. Gold buttons lift and press like every control
([Control states](#control-states)). The roundel's tilt is static.

### The hero pause control

- Beside the first name at every size (`.hero-motion-toggle`): right edge on
  the window's, `--spacing(4)` above its top rule. The window can be too low to
  hold it clear of the name.
- It takes the other mode's colors, light in dark mode and dark in light mode.
- It sits on the page, not the gold, so its focus ring is the page's `cyan`.
- A first name long enough to reach it would sit under it:
  `tests/hero-fit.spec.ts` measures the letters against its box.
- It is the first stop in `<main>` at every size.

## Posts

Enforced by `tests/post-page.spec.ts`.

### Structure

- One `<article>`: `section.post-slab` (thin gold opening), then
  `.band.py-section` holding `.post-layout`. `BaseLayout` adds no
  element, so articles never nest.
- Source order: the `<header>` in the slab (breadcrumb, `h1`, teaser, date and
  reading time, then the cover), contents list,
  `.prose`, tags.
- A cover takes [Media](#media) in PageHero's photo layout, in its own ratio
  (`.aspect-sizer`): text in the left half, the photo in columns 8 to 12
  crossing the slab's bottom edge, no roundel. `tests/post-page.spec.ts`.
- A cover file keeps its full frame. The post hero and the sharing card show
  it in its own ratio ([ARCHITECTURE](../ARCHITECTURE.md#assets)).
- Every post card, the newest included, shows a 4:3 file the build crops from
  the cover at `coverPosition` (`CARD_COVER_RATIO`), whatever the cover's own
  shape, so cards in a row match. It is the only cropped photo, and the crop is
  deliberate. The cover sits above the text on every stacked card. The `/blog`
  feature puts it in the right half from `md`, and a card filling its row from
  `lg`, where the list has two columns. `alt=""` except the newest post's on `/`
  and `/blog` ([ARCHITECTURE](../ARCHITECTURE.md#content-notes)).
- `coverCredit` puts "Photo: name" in the date line, `text-gold-muted`, linked
  when the name is in `PHOTOGRAPHERS`. Not under the cover: the photo hangs
  below the slab, off the gold ground.
- Below `xl` they stack at `--spacing-head`; from `xl` the contents list sits
  right of the text, capped at `--container-rail`.
- Outline: one `h1`; `h2` per section; `h3` only under an `h2`. The contents
  list and tags carry labels, not headings.

### Measure

- `--container-measure`, 36rem (576px), for the post, its opening, contents
  and tags, and for Privacy, Accessibility and Site Map. At most 75 characters per line
  at the 19.96px body size.
- In rem, not `ch`: Firefox measures Lexend's `ch` wider than Chromium.
- `text-reading-h1` is 40px; ACCESSIBILITY breaks at its soft hyphen at
  305px.
- Body figures break out of the measure; the text does not. A landscape
  takes the page column, and from `xl` the measure plus the track right of it,
  from the text's left edge toward the page column's right edge like the hero
  photo; a height-capped one ends short. A portrait stays
  on the measure, centered.
  Both stop at 80vh tall, uncropped, caption on the image's left edge.
  Placement is design, not tested; the spec checks uncropped, inside the
  viewport and column, under 80vh and off the contents list.
- Figure `sizes`, from `post-figure.mjs`: that slot, capped by the file's width
  and by 80vh times its ratio. Markdown images take `MARKDOWN_WIDTHS`, to 2400.

### The opening

| Relationship              | Value         | Same as                      |
| ------------------------- | ------------- | ---------------------------- |
| Breadcrumb to title       | `mb-6` (24px) | every breadcrumb             |
| Title to teaser           | `mt-6` (24px) | a post card, title to teaser |
| Teaser to date            | `mt-8` (32px) | a post card, teaser to date  |
| A label to what it labels | `mt-4` (16px) | a card's label to its title  |

### Rhythm inside `.prose`

| Element     | Treatment                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Paragraph   | `mt-6`, `text-body` (19.96px, line height 1.62), `text`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `h2`        | `mt-16`, `text-post-h2` (28px); its text follows at the next `mt-6`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `h3`        | `mt-12`, `text-post-h3` (22px). The last level                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Inline code | `.prose code`: the mono stack at `--text-code`, on a `surface` fill with `px-1` and no border                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Code block  | `.prose pre`: mono, scrolls sideways, a named tab stop while it overflows. In a post, `.code-block` (`src/styles/components/code-block.css`): a `--border-width-thin` `code-edge` frame on `code-fill`, the fence language in a gold label brick on its top edge (`block-gold`, `fill-edge`, 4px in both modes), and a Copy button in its top-right corner, the word beside the icon, named "Copy <language> code", 44px, its ring inside. The code group is named "<language> code"; the label is hidden from assistive technology. The room for the button is kept only with JavaScript (`.js`). A failed copy (no clipboard, or the browser refuses) selects the code and says how to copy it, in `red-text` under the block, on `error-fill` in dark mode. No script, no button                                                                                                                                                                                                                                 |
| Lists       | `mt-6 pl-6`, items `mt-3`, gold markers; a link-only item is 44px tall                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Blockquote  | `mt-6`, `edge-l border-border`, `pl-6`, its text at weight 700                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Table       | In a `.table-scroll` box (`mt-6`) that scrolls sideways from 640px, a named tab stop while it overflows; auto layout, words never break from 640px, cells `px-4 py-3` with `hairline` lines in `text`, column headers bold on no fill. Below 640px a post table's rows stack (`.table-stack`; `/brand`'s and any with a spanned cell keep scrolling): the first cell bold as its title, each other value under its column name, and in a two-column table the first value too, in a `text-label` `subtle` label (`aria-hidden`, from `table-stack.mjs`), `hairline` lines between rows and fields, long code breaking anywhere, a word only when it is wider than its cell. Markdown headers get `scope="col"`, a table with row headers is HTML.                                                                                                                                                                                                                                                                   |
| Fold        | `.module-panel` (`src/plugins/post-fold.mjs`): a module as one panel with a `border` edge. Its h2 is the top bar on `surface`; the Steps toggle (`details.post-fold > summary`, `data-module`) is joined at the bar's right end, `--size-module-toggle` wide and the bar's one-line height, with its own `border` edge on the sides it does not share (color 9; 3:1 in both modes). Named "Steps for Module N", its state in the +/- marker and the native expanded state, 44px tall. Open on load; Close All Modules and Open All Modules buttons shown with JavaScript. The toggle drops below the bar on a panel under 20rem, or when Text Size crowds the bar (`src/scripts/post-folds.ts`); its focus ring sits inside it. Figures in a module keep the body's inset. The panel and toggle keep `--edge` in both modes. Inside a module, code keeps its `code-edge` frame and quotes and rules take `subtle` at `--border-width-thin`, so no gold line runs inside. Nothing folds inside a module. Prints open |
| Figure      | `mt-8`, wider than the text ([Measure](#measure)), an `.aspect-frame` sized by the file with a 4px `border` ring; caption `mt-4 text-label text-subtle`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `hr`        | `mt-16`, a 6px `border` rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

- A heading sits 24px above its own text and 48 to 64px below the text before
  it.
- Nested lists have no styles; no post uses them.

#### Syntax highlighting is off

- Shiki writes inline `style` attributes; `public/_headers` sets `style-src`
  without `'unsafe-inline'`, so the browser blocks them.
- `astro.config.mjs` sets `syntaxHighlight: false`; `tests/code-block.spec.ts`
  asserts the setting and the CSP directive together.
- Highlighting needs a palette first (five to ten new tokens, each 4.5:1 on
  `#051927`, added to [Color tokens](#color-tokens), with a forced-colors
  decision), then a class-emitting highlighter (Prism, or Shiki with a
  CSS-variables theme).
- Never widen `style-src` to `'unsafe-inline'`. Hashing Shiki's output is not
  an option: the hashes change with every code block edit.

#### A post stops at `h3`. There is no `h4`

- `tests/headings.spec.ts` holds a post at 1280px and 320px to a 19px floor
  (`HEADING_FLOOR`) and a 0.8 step (`STEP`) between levels.
- `--text-post-h3` is 22px, so an `h4` would need to be at most 17.6px and
  at least 19px. The spec fails it at 320px.
- The heading floor stays 19px and level 4 is not exempt from `STEP`.
- A post that needs a fourth level is reopened as a deliberate decision.

### Contents and tags

- The contents list is a `<nav aria-labelledby>` named by its `summary`, "In
  This Post", around a native `<details>`.
- Closed below `xl`. From `xl`, `src/scripts/post-contents.ts` opens it and
  follows width changes. Without JavaScript it stays closed.
- The summary: `text-label` 700 in its written case, `--tracking-meta`, in `text` (17.12 on `surface`), at
  least 44px tall, a plus or minus marker hidden from assistive technology.
  On hover the label is cyan (`gold-link` in a block) under a
  `--underline-thin` underline, which clears the next line of a wrapped
  label; the marker takes no underline. Every
  `.post-contents-summary` takes it: the post contents, the module toggle and
  the `/brand` disclosures.
- Tags follow the text under a 6px `border` rule: a label 16px above a row of
  `.chip` links.

## Empty, loading and error states

A heading, a sentence, one way on. Enforced by `tests/empty-states.spec.ts`,
`tests/contact.spec.ts` (Worker), `tests/contact-sending.spec.ts` and
`tests/failed-images.spec.ts`.

| State                   | Where                                   | Heading                                                                             | Sentence                                                                  | Action                                        | Announced by                       |
| ----------------------- | --------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------- | ---------------------------------- |
| Not found               | `/404`                                  | `h1` "Lost? This Page Is Gone"                                                      | the page does not exist, and a link to report a broken one                | Follow Me (primary), Or Ask the Cat           | the page load                      |
| Empty category or tag   | not built: pages exist only with a post |                                                                                     |                                                                           |                                               |                                    |
| Empty blog              | `/blog` with no posts                   | `h2` "No Posts Yet"                                                                 | "Nothing has been published here yet."                                    | "Go to the Homepage"                          | the page load                      |
| Invalid form            | `/contact/send`, 422                    | `h2` "There Is One Problem with This Form" or "There Are N Problems with This Form" | one linked entry per field                                                | each entry moves to its field                 | focus on the summary on arrival    |
| Rate-limited or unsaved | `/contact/send`, 429 or 503             | `h2` "Your Message Was Not Sent"                                                    | the reason, and the email address as the way round it                     | the form, still holding what was typed        | focus on the summary on arrival    |
| Message over the cap    | `/contact/send`, 413                    | `h1` "Message Too Long"                                                             | nothing was sent or kept, the 5,000 character limit and the email address | "Back to the Contact Form"                    | the page load                      |
| Offline                 | `/contact`, on submit                   | none: the form stays                                                                | "You are offline, so your message has not been sent…"                     | the form, unchanged                           | the form's `role="status"` region  |
| Sending                 | `/contact`, while the post is in flight | none                                                                                | "Sending your message." and the button reads "Sending"                    | a second submit is blocked                    | the form's `role="status"` region  |
| Failed photo            | any `.aspect-frame`                     | none                                                                                | its alt text on the frame                                                 | none                                          | not announced: the alt is its name |
| Loading a photo         | the photo viewer, past 200ms            | none: a step keeps the previous photo                                               | "Loading photo 4 of 12" in the count                                      | on a step, the previous photo and its caption | the viewer's count region          |
| Photo that never loads  | the photo viewer, on a failed decode    | none                                                                                | "This photo could not be loaded." on the frame                            | the caption still describes it                | the viewer's count region          |

- `.error-summary`: 6px `red` edge on `error-fill` in dark mode and on
  the page in light mode, `tabindex="-1"` and
  `autofocus`, no `role="alert"` (focus already announces it; some screen
  readers read an alert twice).
- A status region exists, empty, before anything is written to it.
- The only live regions: the contact form's status, the photo viewer's count
  and caption, Let It Fall's status, the text size status, the Copy button's
  status and the `/brand` search status. Every
  other state is its own page.
- The photo viewer decodes before it swaps, then writes `src`, caption and
  count together, so nothing is announced before it is painted.
- Loading holds: past 200ms the count reads "Loading photo 4 of 12". On a
  step the previous photo, caption and buttons stay; on open the frame is
  blank, with nothing left from the last photo. Under 200ms nothing is
  announced.
- A failed photo fades out; the frame reads "This photo could not be loaded."
  (`aria-hidden`), the count reads "Photo 4 of 12 could not be loaded", and the
  caption keeps the alt text.
- The message shows on the dialog's ground, never over the photograph.
- Each press takes a token; a decode holding an older token is discarded.

## Footer

`src/components/Footer.astro`, `src/styles/components/footer.css`.
Enforced by `tests/footer.spec.ts`.

### Footer structure

`<footer class="page-gutter">`, outside `<main>`, no headings:

- `nav` "Social": one sticker link per profile plus Email, each an
  `aria-hidden` icon and a visually hidden name
- `nav` "Site": Home, About, Career, Blog
- `nav` "About This Site": the links in `POLICY_LINKS` in `Footer.astro`
- the copyright, then "Cat Drawings and Text Made with AI", an underlined
  `subtle` link to `AI_DISCLOSURE.md` with a 44px-tall box (EU AI Act Art. 50)
- Let It Fall (`src/scripts/let-it-fall.ts`, loaded on demand), above the
  copyright: one press drops everything on screen, the header bar, hero, page
  and footer, and stacks it into a heap with a bounce. Wide blocks land first
  in a shuffled order, then small ones drop into the lowest gaps. Each takes
  its tilted box's room, labels set over its edge included, so nothing
  overlaps and every link and button stays whole and clickable (SC 2.5.8).
  Any control that stays is solid: the heap lands beside or on it, never
  over it. A block taller than 60% of the screen stays and the blocks inside
  it fall; a footer row falls as its link alone.
- Put It Back rises to the top of the screen, centered, over every fallen
  block, with room above it for the mascot. A control that stays pushes it
  down until it and the mascot's room clear that control. The header bar, the main menu,
  becomes a shelf in the heap about two thirds down: the wide blocks land under
  it and it sits on them as low as that allows, at most two thirds down; the
  small blocks fill the gaps and land on it, around a clear stretch kept for
  the mascot, and never on its links. The heap keeps a hop's headroom under Put
  It Back. If it does not fit, it packs tight and level; if it still does not
  fit, it moves down past the screen's bottom, where scrolling reaches it. Bare
  labels land before painted blocks, so painted ones top the heap.
- Once the heap has settled and after a short beat, the footer mascot climbs (`src/scripts/let-it-fall-mascot.ts`, its own
  drawing): it crouches with a squash, leaps on an eased arc with a stretch,
  tipped toward the way it travels, and lands with a squash, pausing between hops. It is never
  mirrored, so its red throw stays bottom right. It hops onto the menu
  shelf's clear stretch, up the blocks on top of it, then onto the risen Put
  It Back and sits on its top edge, clear of its label, and above its focus
  ring while keyboard focus shows it. It is drawn over every fallen block;
  only Put It Back is drawn over it. Where it lands is read from
  the landed page: only the top edge of a painted, fallen surface (a fill or
  edge unlike its ground, or an image) or of Put It Back, level under its
  middle, with nothing painted, no text and no other control or its ring in
  its box. Five hops at most, 70px apart at least; on the button it holds,
  then tips left and right to look around. If the seat has no room, it takes the highest such
  place on the heap, shrinking to fit. On Put It Back it leaps home at once.
  It is `aria-hidden` and takes no pointer; under reduced motion the footer
  sticker is simply on the button and back.
- The same button (now Put It Back), Esc, keyboard focus moving anywhere else
  or a new window width puts it all back. A click or tap on a link or button
  in the heap focuses without `:focus-visible`, so it follows the link; a
  text field takes focus on click, so it puts the page back. The sticky
  header is held in flow while fallen, so its part of the heap scrolls with
  the page.
- `transform` only, stacked on a block's own `translate` and `rotate`, so the
  order and text stay as they are; blocks in a raised or clipping layer stay
  put. Fallen blocks are raised over content that stays, carry their own
  ground so their text keeps its contrast, and never scroll the page
  sideways. The name swaps between Let It Fall and Put It Back, no
  `aria-pressed`; a polite status, in the page from the start, says what
  happened. Under reduced motion the blocks and mascot move at once; in print
  they stand still. Hidden without JavaScript
  (`tests/let-it-fall.spec.ts`).
- the motto, `site.motto` (a `div` with its `lang`, not a heading), as display
  type on a gold band that fills the window's width and ends the page, the motto
  on the page column, the mascot (the box cat, `alt=""`) standing on its last letter

### Text size

`src/components/TextSizeGroup.astro`, `ReadingTab.astro`,
`src/styles/components/reading-tab.css`, `src/scripts/text-size.ts`. Enforced
by `tests/reading-tab.spec.ts`.

- One group, "Text Size": Smaller (smaller), Larger (larger) and Reset
  (100 percent), each 44px at least, and a polite status. Each name is the
  visible label, then the rest in `sr-only` text: "Smaller text", "Reset to
  100 percent". Hidden without a script, and absent in print.
- Where it sits depends on the width. From 86rem (the `tab` variant) the page
  leaves a free gutter beside its 80rem column, and the control is an edge tab
  in it: a `popover` button named "Aa Text Size", fixed to the right at
  mid-height, with the group in its panel; Escape closes it and returns focus
  to the button; a press outside or Tab out closes it. Narrower, below `md` an "Aa" brick beside Theme and Menu opens the group in a
  popover, and from `md` the group is in the theme popover. Below `md` the
  header shows only the logo tile, so the four bricks fit at 320px.
  A test asserts the tab covers no link, button or text at rest.
- While a control in `main` has keyboard focus the tab slides out of the way
  (SC 2.4.11, 2.4.12).
- The buttons step `--text-scale` 75 to 200 percent
  ([why not the root size](../ARCHITECTURE.md#text-size)). A step the page
  cannot hold without sideways scroll is taken back (SC 1.4.10). The size is
  remembered; the head script in `BaseLayout.astro` applies it before first
  paint.

### Footer layout

| Width       | Layout                                                                                                                                                                            |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| below 48rem | one column in source order; the stickers a 4-column grid on the links' left edge; Let It Fall, the copyright, the AI link and the motto centered; the motto one word a line       |
| from 48rem  | three columns, stickers, Site, About This Site, `column-gap` `--spacing(4)`; Let It Fall, copyright and AI label under the stickers, beside the link lists; the motto on one line |
| from 64rem  | inset `--spacing(8)` either side; stickers `--size-sticker-lg`                                                                                                                    |

### Footer spacing

| Relationship                   | Value                                                                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Last section to footer         | that section's `--spacing-section`, then the footer's `--spacing(12)` top                                                             |
| Between the nav groups (phone) | `--spacing(8)`                                                                                                                        |
| Stickers to copyright          | `--spacing(8)` at every width                                                                                                         |
| Between stickers               | `--spacing(6)`; `--spacing(4)` at 48rem; `--spacing(6)` at 64rem                                                                      |
| AI label to the motto band     | `--size-footer-mascot`, room for the mascot standing on the band; from 48rem it is the grid's bottom padding, under the taller column |

No rule or divider joins the footer to the page.

### Links and stickers

- Links are `.label`: Site in `text` (18.61), About This Site in `subtle`
  (12.20), cyan on hover (11.71). Each row is 44px tall (`--spacing-target`).
- The current page has `aria-current` and the 2px text-link underline; hover
  changes color only, so the two never look alike.
- Stickers: `--size-sticker` 48px (`--size-sticker-lg` 56px from 64rem),
  a `--border-width-sticker` 4px transparent edge (drawn only in forced
  colors), so the throw meets the fill; 3deg tilt, 4px red shadow with
  `lift-control`. They straighten on hover and focus.
- On hover and focus the top right corner curls: a `--size-sticker-peel`
  (26px) `::before` draws the cut and the flap in one gradient (`::after` is
  the press's hit strip), `--peel-in-time` 250ms
  in, `--peel-out-time` 200ms out, at once under reduced motion. Never
  `clip-path` on the tile itself: it clips the focus ring.
- One colorway, the `.badge` inversion: `text` fill, `background` glyph
  (18.61). Not cycled by `nth-child`.
- Sizes are `@theme` tokens: `--size-sticker`, `--size-sticker-lg`,
  `--size-sticker-icon` (22px), `--border-width-sticker`, `--size-footer-mascot`
  (72px to 120px).

## Navigation

`src/components/Header.astro`, `src/components/NavList.astro`,
`src/scripts/mobile-menu.ts`, `src/lib/nav.ts`.
Enforced by `tests/nav-current.spec.ts`, `tests/mobile-menu.spec.ts`,
`tests/no-script.spec.ts`, `tests/states.spec.ts`, `tests/focus.spec.ts`,
`tests/header-fit.spec.ts`, `tests/sticky-header.spec.ts` and
`tests/report-band.spec.ts`.

### Report band

- An `<aside>` named "Accessibility help" above `<header>`, on the page ground
  in both modes. It scrolls away; the header still sticks.
- One link, `REPORT_LINK_LABEL` in `src/lib/nav.ts`: "Report an Accessibility
  Problem", to the GitHub issue form (`reportProblemHref` in
  `src/lib/report-link.ts`) with Page Address set to the page's
  canonical URL, or Report a Barrier on `/accessibility` while Public
  reporting is a placeholder. Same tab, no new window. Second
  in tab order, after the skip link (SC 2.4.1, 3.2.6).
- `text-label`, `font-bold`, `.link` underline in `text` (18.61), cyan on
  hover. The link's own box is 44px tall (`min-h-target`). The band is at least 44px
  (`--spacing-target`) and grows as the link wraps at larger text; its
  8px padding keeps the ring inside it, clear of the header.
- First-screen heights (`--spacing-page-top`) count the band at its 44px
  minimum, so at larger text sizes a wrapped band pushes the fold down.
- Its row takes the bar's margins, so the link ends where the bar does.
- The slim header's sentinel marks the full header's place under the band.
- Print hides it with everything outside `<main>`.

### By width

| Width       | Header                                                                                                                                                                                                    |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| below 48rem | the logo tile alone (the link keeps its `aria-label`), the theme switch, the "Aa" text size brick, and the menu button that opens the menu dialog; without JavaScript, a nav row under the header instead |
| from 48rem  | logo link with its name, the Primary nav (About, Career, Blog), the theme switch, and the call to action                                                                                                  |
| from 64rem  | the same on a three-track grid, the nav centered, wider gaps                                                                                                                                              |

- Links come from `NAV_LINKS` and `CTA` in `src/lib/nav.ts`; the desktop
  header uses `HEADER_LINKS` (no Home; the logo links to `/`).
- The header bar (`.header-slab`) is a `block-gold` bar under ink on the dark
  page (12.78) and a blue one under dark words on the light page (10.56). Its 4px
  edge (`--block-edge`) takes its fill; it casts `shadow-hard-red-object`. 80px
  tall in a 104px header. `.site-header` keeps the page's values as `--page-*`
  for the menu dialog.
- The slab sets the bricks through `--slab-fill`, `--slab-mark`,
  `--brick-edge`, `--brick-fill`, `--brick-label`, `--solid-fill`,
  `--solid-label`, `--current-mark`, `--menu-fill`, `--menu-label`,
  `--menu-ring`, `--logo-name` and `--logo-ring`; dark is the base in
  `buttons-nav.css`, light overrides in `light-mode.css`. The menu dialog and
  Theme menu reset them, so their bricks stay gold.
- `--slab-mark` is the one color of the logo's and the call to action's throw,
  `fill-edge`: ink on the gold bar (12.78) and on the blue one (10.56).
- The logo tile, and from 48rem its name, sit inside the bar with no block or
  edge of their own. The tile keeps a 4px throw (`--logo-throw`) in
  `--slab-mark`; the link pads it inside its box
  (`padding-block-end: var(--lift-mark)`), so the ring at the plain 4px gap
  clears it and stays inside the bar, full and slim
  (`tests/header-bricks.spec.ts`). The ring is `--logo-ring`, `gold-link`
  (11.46 on gold, 9.47 on blue).
- Nav links are one row of joined bricks (`.header-bricks`); the right group
  (`.header-actions`) holds the call to action first, then a gap, then a
  second row: the theme switch, the text size brick and the menu button.
  Bricks are 44px tall, the target (SC 2.5.5), sharing their 4px edges, one
  `shadow-brick` per row in `fill-edge`. Each row sits half its throw high. A
  brick after another drops its left edge, so the two share one 4px wall and
  never overlap each other's target.
- The call to action stands alone with its own 6px throw in `--slab-mark`
  (`--cta-shadow`) and its ring inside its edge.
- Link bricks take the page's ground and text (`--brick-fill`,
  `--brick-label`). The solid bricks (theme, text size, call to action, menu
  button) are ink in both modes, with ivory labels (18.61). The current page swaps its brick's fill and
  label, with a 4px underline in the label color.
- Hover: every brick fills cyan `#00DCFD` in dark mode (11.71) or blue `#74C9F5` in
  light mode (10.56), under `#030E19`. The
  ring is inside the brick: `currentColor` on a link brick, the label color on
  a solid brick, the hover label's ink on a hovered brick.
- The bar takes `.gold-column`'s margins, so it starts and ends where the gold
  hero does at every width.
- The menu follows the same rule on the page ground: `fill-edge` edges, each brick
  its own 6px throw, the current page gold.

### By height

- Sticky, 104px (`--spacing-header`), under the report band: the 80px bar and
  12px above and below; `tests/header-fit.spec.ts` holds the 104px.
- Once the page scrolls past it, the header goes slim
  (`src/scripts/header-compact.ts`): 80px (`--spacing-header-compact`), a 68px
  bar, the logo tile at three quarters, bricks still 44px with their throw. A
  state, not an animation. Its flow box keeps 104px, so nothing below moves, and
  the full header's scroll padding still clears it. Not under `short`. `html` keeps focus and anchors
  `--spacing-header` and `--spacing(10)` below the top, so a focused field's
  label stays in view too.
- Under 30rem of viewport height (`short`: a landscape phone, any window under
  960px tall at 200% zoom) it scrolls away and the scroll padding drops to
  `--spacing(4)`.
- Offset with `scroll-padding-top` on `html`, never `scroll-margin-top` on
  elements: WebKit ignores the latter for focused inputs.
- `src/scripts/focus-into-view.ts` scrolls a keyboard-focused control into
  view: Firefox does not scroll one that is partly on screen.

### States

| Item                | Current                                                                                                                                                                                               | Hover                                                                                 | Focus                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Nav link, menu link | `aria-current`, `"page"` on the page and `"true"` inside its section: in the header its brick with fill and label swapped and a 4px underline; in the menu, gold, pressed 6px into its shadow instead | `#00DCFD` fill in dark mode (11.71), `#74C9F5` in light mode (10.56), `#030E19` label | in the header, the ring inside the brick, in the label's color; in the menu, past the throw |
| No-JavaScript link  | the same value, a flat `bg-text` block with a `border` edge, label in `background` (18.61)                                                                                                            | cyan text (11.71), not on the current item                                            | the 4px cyan ring at a 4px offset, on the current item too                                  |
| Call to action      | `aria-current`, `"page"` or `"true"`, the bar's current mark, no hover fill                                                                                                                           | the links' fill; in light mode's menu, dark                                           | in the header, inside the brick in its label's color; in the menu, past the throw           |
| Logo link           | `aria-current="page"` on `/`, no visual state: the homepage hero says where you are                                                                                                                   | none                                                                                  | `--logo-ring`, 4px off the link, inside the bar (11.46 on gold, 9.47 on blue)               |

- `ariaCurrent` in `src/lib/nav.ts` decides the value.
- Inactive no-JavaScript links keep a `border-transparent` 4px edge so nothing
  reflows.
- A current chip is the same flat `bg-text` block, no shadow.
- Forced colors drop the fill, shadow and marker, so a current nav link, call
  to action and chip take a 4px underline there (`tests/forced-colors.spec.ts`).

### The menu

- `src/scripts/mobile-menu.ts` loads at every width. Never gate it on a media
  query: 400% zoom crosses the breakpoint.
- A native `<dialog>` opened with `showModal()`: traps focus, closes on
  Escape, returns focus to the menu button. The button has `aria-expanded`,
  `aria-controls` and the fixed name "Menu". Background scroll is locked.
- Widening past 48rem while open closes it: its root is `display: none`
  there, and an open modal nobody can see leaves the page inert. Focus goes to
  the first Primary nav link, since the menu button is hidden at that width.

## Motion

- Every animation respects `prefers-reduced-motion: reduce`.
- Anything moving automatically for over five seconds needs a pause control
  (SC 2.2.2): the homepage hero field and each About cat.
- Nothing flashes more than three times per second (SC 2.3.1).
- Controls lift off their shadow under a hovering pointer, press into it squashed
  and spring back ([Control states](#control-states)); no movement under reduced motion.
- No marquee.
- Pattern (`src/components/ui/HeroField.vue`, its logic in
  `src/composables/use-hero-field.ts`): start the animation on mount,
  never in server HTML. Under reduced motion render one still frame and no
  button. The state lives in the accessible name ("Play the hero animation" /
  "Pause the hero animation"), no `aria-pressed`. Without JavaScript the hero
  shows that still frame as a WebP (`npm run hero-still` after a change to the
  field).
- `HeroField` loads `client:load`.
- The About cat (`src/components/AboutCats.astro`, `src/scripts/about-cats.ts`) wakes when its band is
  first on screen, plays along it (games like the yarn and the fly carry it),
  and sits still under reduced motion. Its button
  ("Meet Rudra") opens its card; while it is open the cat sits where it is
  and looks round at you, and under reduced motion it stays as it was.
- The cat's SC 2.2.2 control sits in its band's corner: Zz ("Let Rudra nap")
  while it plays, an eye ("Wake Rudra") while it sleeps.
  Hidden under reduced motion, where nothing moves.
- A cat naps after `NAP_AFTER_MS` of on-screen play (`src/lib/about-cats.ts`).
  Lying down, and the "z" after it, end within 5 s, then the cat is
  still.
- Pointing at a cat, or keyboard focus on it, holds it in place, so a target
  being aimed at never moves: a focused target that never moves suits keyboard
  and magnifier users.
- A keyboard-focused cat's button takes the cat's hit box, so the focus ring
  hugs the cat; its band rises above the cards so the ring is never covered.
- A drawing may reach `MAX_OVERHANG` (the phone gutter) past its band's end,
  never over text or a control (`src/lib/about-cats.ts`). A cat about to lie
  down near an end turns to face the band first.
- The cat stands on the brick under it. Where its wall steps up (the raised
  photo brick), the floor follows the brick tops, read from the laid-out wall
  on every resize, and Rudra springs up the step and stretches down it
  (`src/lib/about-cats-climb.ts`). Under reduced motion a cat sits on the brick
  it is on. The wall's empty top takes no clicks, so a cat on the lower brick
  stays a target.
- Games too long for a band are skipped: at a 320px viewport the yarn and fly
  games do not fit, and the cat plays the others.
- The cat lives in a `.cat-perch` band above its card, sized by
  `--spacing-cat-band`, which no move may rise above
  (`tests/about-cats.spec.ts`).
- A band is never a scroll anchor (`overflow-anchor: none` on `.cat-spot`):
  WebKit would scroll the page with a moving cat and carry a focused control
  out of view (SC 2.4.11).
- The hero's poneglyph is line art in the field's inks, drawn to match its
  grass lines; the About cat is a sticker, flat fills with a hard edge, like
  the logo tile. Keep each in its own style.
- The poneglyph stands right of center, below the stickers and clear of the
  name: a broad block with a lit carved face, a shaded side and top, a plinth,
  a soft contact shadow and a short cast shadow. On a narrow frame it moves
  left to stay inside. Stems stand behind it and beside it, never in front.
- A slow light reads its script glyph by glyph, left to right and top to
  bottom, in a loop: each glyph's strokes thicken into a full-ink rim with the
  glow color inside, rising over 0.6 s and fading over 0.6 s as the next
  glyph rises, then wrapping to the start. The rim keeps 6.60:1 on the dark
  face and 16.43:1 on the light (SC 1.4.11). One glyph is far below the general
  flash area and makes one rise and fall a cycle (SC 2.3.1). The pause control
  freezes it; under reduced motion the script stays unlit.
- A theme pick drops a pull cord from under the theme button; a copy of the
  logo mascot hops over, pulls it and hops home, and the cord goes back up and
  is removed (`src/scripts/theme-hop-run.ts`, loaded when the menu opens,
  about 2.5 seconds). The radio and stored choice change at once; the page
  keeps its old theme until the pull bottoms out, held by an inline script in
  `BaseLayout.astro` even while the hop loads, at most 2 seconds. Reduced
  motion, no room, a pick mid-hop, a hidden page or a failed load shows the
  theme at once. The cord exists only after a pick.
  Cord and copy are `aria-hidden`, take no pointer, and never start under
  reduced motion (`tests/theme-hop.spec.ts`).
- The pancake (`src/scripts/pancake-run.ts`): once on load of `/contact/sent/`,
  a copy of the logo mascot drops onto a copy of the Send button in the empty
  side of the card, is pressed flat as the button presses into its shadow,
  springs back and pops away (2.6s). Both copies are removed after. Without room
  beside the card text, or with the card below the fold, nothing plays. Under
  reduced motion nothing happens (`tests/pancake.spec.ts`).
- Typing "kitty" outside a form field, with no modifier key, plays Look Down
  (`src/scripts/keyboard-surprises-run.ts`, loaded on the first word, about 4
  seconds). A `block-gold` block with a `fill-edge` border and hard shadow
  slides in near the bottom; a copy of the logo cat trots off its end, hangs
  still for 0.8 seconds, tilts to look down, flips to face out, then drops
  off the bottom, and the block slides away. Styles are set in the script,
  so no page CSS grows. Both pieces are `aria-hidden`, take no pointer, never
  start twice at once and are removed at the end. Keyboard Surprises in the
  Theme menu turns the word off (SC 2.1.4),
  remembered in local storage; under reduced motion nothing starts
  (`tests/keyboard-surprises.spec.ts`).
- On the 404 page a burrow opens on the first card's top edge, right of its
  sticker; a copy of the logo mascot pops out, looks both ways, reads a map,
  does a double take, shrugs and sinks back, and the hole closes
  (`src/scripts/wrong-page.ts`, its own file, once per load, about 4.2
  seconds). It is `aria-hidden`, takes no pointer, never covers text, skips
  when the gap is too small and never starts under reduced motion
  (`tests/wrong-page.spec.ts`).
- Painted Tunnel (`src/scripts/painted-tunnel.ts`): once a page view, when the footer's name band is first fully on screen, a copy of
  the logo cat paints an arch in the band's free end past the motto, backs
  up, sprints, goes flat against it and slides off the bottom; the arch fades
  (4.5s). Never over the motto; skipped where the free end is too narrow and
  on posts (the mascot below). `aria-hidden`, no pointer, removed after,
  never under reduced motion, stopped if it switches on
  (`tests/painted-tunnel.spec.ts`).
- On a post, the footer mascot (`src/scripts/post-end-mascot.ts`) waits
  below its feet line until the name band is 60% on screen, then pops up
  (600ms) and tilts twice (1.2s), once per page view. Without JavaScript or
  under reduced motion it stands where it always does; Let It Fall puts it
  back at once.

## Focus

- One global `:focus-visible` rule: `--focus-width` 4px cyan outline, offset
  `--focus-gap` 4px plus `--lift`. Never style `:focus`; never remove an
  outline; never `outline-offset: 0`.
- A hard shadow is not a focus indicator.
- `html` `scroll-padding-bottom` is the ring's width, gap, the largest lift and
  `--scroll-rounding` (1px), so a control scrolled to the bottom edge keeps its
  whole ring on screen.
- On gold the ring is `gold-text`. Ratios: [Contrast](#contrast).
- The header's joined bricks draw the ring inside the brick, `--block-edge`
  plus `--focus-gap` in, so it never crosses the next brick: ink on a
  light brick (18.61), `gold-text` on gold (12.78), and ink on a
  hovered brick's cyan (11.71).
- `--lift-control` 4px beside a control's 4px shadow, `--lift-object` (the
  `--hard-throw`, 8px) beside an object's shadow, `--lift-mark` 8px beside the
  logo tile's 8px shadow, so the ring clears the shadow (cyan on red is 2.58). The button,
  `.nav-cta` and `.chip` classes carry it. A current item with no shadow sets
  `--lift: 0px`. A new shadow without its lift is a bug.
- Chip lists and the no-JavaScript nav are `gap-6` so one chip's ring never
  meets the next chip's shadow. `tests/states.spec.ts` measures it.
- `.btn-gold-primary` has a two-tone ring, because its ring color equals its
  fill: `--inset-shadow-gold-btn-ring` and its throw in one
  `box-shadow`, so focus keeps the shadow. Use a two-tone ring only when the
  ring color equals the control's opaque fill.

| Layer                           | Against        | Ratio |
| ------------------------------- | -------------- | ----- |
| inner `#FDFAF0`, 3px, inset     | `#030E19` fill | 18.61 |
| outer `#030E19`, beyond the gap | gold `#FFCB1F` | 12.78 |

- A block's ring is `gold-link` ([Markup](#markup)).
- Any new surface measures its own ring twice: against the ground behind the
  element (the offset gap) and against the element's own edge.
- Native media controls: `:is(video, audio)[controls]:is(:focus, :focus-within)`
  gets the same 4px cyan ring at a 4px offset.

## Photo frames and the failed-photo state

Without the frame holding the shape, WebKit draws a failed photo square and
shows no alt text. Enforced by `tests/replaced-elements.spec.ts` and
`tests/failed-images.spec.ts` in Chromium, Firefox and WebKit.

### The frame

- Every photo sits in an `.aspect-frame` and fills it (`absolute inset-0
size-full object-cover`). Never put `aspect-ratio` on the image: WebKit
  drops it, and the ratio from `width` and `height`, when the image fails.
- A designed ratio is a class on the frame, only where every file already has
  it: `aspect-portrait` (4:5, hero photos), `aspect-square` (square photos),
  `aspect-card-cover` (4:3, post card covers). Never a CSS ratio that crops; a post card
  cover is a 4:3 file the build crops ([Posts](#posts)).
- Two photos side by side are a `.photo-pair`: from `sm` flex shrinks them to
  one height, each in its own ratio; below `sm` they stack.
- A file's own ratio is an `.aspect-sizer`: an empty `aria-hidden` SVG whose
  viewBox is the file's width and height. PhotoTile reads it from image
  metadata; post photos get it at build time in `src/plugins/post-figure.mjs`.
  An inline style is refused by the CSP.
- The frame carries the border and shadow: `border` 4px on the page (12.78 on
  `background`, 11.76 on `surface`), `outer-edge` on the hero slab. Photos in a
  strip or a `.photo-pair` have no border.
- `min-w-0`: WebKit gives a grid item with an aspect ratio a minimum width
  wider than its track.

### Photo credits

- Outside `/credits` a credit is "Photo: Name" (`PHOTO_CREDIT_PREFIX`) in the
  caption's own tokens; `/credits` keeps the full attribution line.
- The name links the photographer's site (`PHOTOGRAPHERS`), else stays plain
  text.
- A Creative Commons photo (`licensedCaption`) links the name to the photo's
  page (`LICENSED_PHOTOS[x].source`) and adds its short license, "Photo: Name
  (CC BY 4.0)", as a plain link to `licenseHref`. No `Abbr`: the deed names
  the license in full (G55, SC 3.1.4). CC BY §4(a) asks for the license link
  with every copy.
- `titleInCaption` puts the title first, linked to `source`, and the name
  links the photographer's site: "Photo: Title by Name (CC BY 2.0)". Set it
  where the license asks for the title (CC BY 2.0 §4(b)); each link names
  where it goes (SC 2.4.9).
- No source site name or changes note in the caption.
  `tests/markdown-plugins.spec.ts` checks each Creative Commons caption's
  source and license links.

### The failed state

| Part     | Treatment                                                    | Ratio               |
| -------- | ------------------------------------------------------------ | ------------------- |
| Frame    | `surface` fill, its own border and shadow                    | border as above     |
| Image    | `opacity: 0`; stays in the accessibility tree with its alt   |                     |
| Alt text | a copy in `.aspect-frame-alt`, `aria-hidden`, `text`         | 17.12 on `surface`  |
| Size     | `text-body`, inset 16px; `text-label` inset 12px below 20rem | 17.12 at both sizes |
| Overflow | clamped to the whole lines the frame holds, then an ellipsis |                     |

- `markFailed` in `src/scripts/failed-frame.ts` sets `data-failed` on the
  frame. `src/scripts/failed-images.ts` calls it for the page's HTML on
  arrival (`complete` with no `naturalWidth`), on `error`, and again on
  `load`; a photo rendered later, like the About cat card's, calls it on
  `error`.
- It sets `--alt-lines` to the whole lines that fit between the insets and
  recounts on resize. Inset, not padding: `overflow` clips at the padding edge.
- A decorative photo (`alt=""`) is marked and shows the empty fill.
- No announcement: the alt is still the accessible name.
- Without JavaScript nothing is marked; the frame keeps its shape and fill and
  the browser's broken-image state shows (alt text in Chromium and Firefox,
  an icon in WebKit).
