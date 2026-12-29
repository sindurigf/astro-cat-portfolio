# Accessibility

The accessibility statement this template ships with: what it aims for, what
is tested, what is not, and how to report a barrier. The public summary is the
site's `/accessibility` page, built from this file.

The Accessibility owner and both reporting rows in section 1 are the template
maintainer's own details, so the template's statement reaches a real person. In
a fork, replace the project, owner and reporting rows with yours and review the
rest before you publish: until you do, your visitors' barrier reports go to the
template maintainer. The build fails, and `npm run check:live` exits 2, while a
real `site.url` still publishes the maintainer's rows.

The statement is voluntary for a personal site and follows the
[W3C model for accessibility statements](https://www.w3.org/WAI/planning/statements/).

## 1. Project information

<!-- TODO(fork): Replace the Project, Accessibility owner and both reporting rows with your own, and set Last reviewed once you have reviewed this file. -->

| Field               | Value                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------ |
| Project             | astro-cat-portfolio                                                                        |
| Project type        | Static personal website with one on-demand contact route (Astro, one Vue island, Tailwind) |
| Accessibility owner | Sinduri Guntupalli                                                                         |
| Public reporting    | <https://github.com/sindurigf/astro-cat-portfolio/issues/new?template=accessibility.yml>   |
| Private reporting   | <lol@sinduri.lol>                                                                          |
| Target standard     | WCAG 2.2 Level AA, with AAA text contrast                                                  |
| Conformance status  | **Target only. No claim that the site meets it.**                                          |
| Last reviewed       | 2026-10-16                                                                                 |

`src/lib/accessibility-facts.ts` reads the Target standard, Conformance status,
Last reviewed and both reporting rows into `/accessibility` at build time and
throws if a row is missing. `tests/accessibility-page.spec.ts` asserts the
status is still "Target only. No claim that the site meets it." While the
Public reporting URL or the repository is on an example host, the page leaves
out its link.

## 2. Commitment

- WCAG 2.2 AA is the floor. AAA criteria are met where practical (below).
- Both color modes are measured: dark by default, light on request.
- Keyboard first: every control is reachable, visible when focused, and never
  hidden under the sticky header.
- No motion traps: the homepage hero field and each About cat can be paused,
  and nothing moves under `prefers-reduced-motion: reduce`.
- Native HTML before ARIA.
- Every color is measured against every ground it is used on.
- Automated checks run in CI and a violation blocks the merge.
- Untested means untested: gaps are listed in [section 7](#7-known-gaps), not
  implied away.

### AAA criteria in scope

| Criterion                            | What we do                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.4.6 Contrast (Enhanced)            | Every text token at rest clears 7:1 on every ground it is used on, dark, light and gold. `red` is never text; `red-text` is, in its own light box in dark mode. Ratios: [contrast table](docs/STYLEGUIDE.md#contrast). Under the pointer, sampled controls on every route are hovered and their text measured at 7:1, large text included: dark mode across header, main and footer (`tests/states.spec.ts`), light mode in `<main>` (`tests/light-mode.spec.ts`).                                                                                                                                                                                                                              |
| 1.4.8 Visual Presentation            | `tests/visual-presentation.spec.ts`, every route at 390, 1280 and 1920: a visible `p`, `li` or `dd` of more than one sentence has at most 80 characters a line, line height 1.5 or more and no justification; each `p` followed by a `p` leaves 2.5em of the larger text from its last line box's top to the next one's first. Width at 200%: `tests/reflow.spec.ts`; at the 500% zoom some headings need for 2x, `tests/zoom-lines.spec.ts` keeps every line on screen at 200 and 256px. Colors: browsers can override them (G156); the theme switch offers light and dark (`tests/light-mode.spec.ts`).                                                                                       |
| 2.2.4 Interruptions                  | Nothing interrupts: no alerts, assertive live regions or automatic refresh.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2.3.3 Animation from Interactions    | Under `prefers-reduced-motion: reduce` a pressed control does not move into its shadow, the hero field is drawn once and held, and the About cat sits still on the brick under it (`tests/press.spec.ts`, `tests/motion.spec.ts`, `tests/about-cats.spec.ts`).                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 2.4.9 Link Purpose (Link Only)       | Within a page, one link name leads to one place. Hidden text completes short names: "Community tag", "Robin on GitHub". Exception: link text in posts, listed in `tests/link-purpose.spec.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 2.4.12 Focus Not Obscured (Enhanced) | No focused control is even partly covered. On pages, none sits under the sticky header in either Tab direction (`tests/focus.spec.ts`); the About cat's sleep control sits beside its button, and its band ends at the raised card above it; inside the open cat card, photo viewer and menu, every stop is wholly uncovered (`tests/focus-obscured.spec.ts`).                                                                                                                                                                                                                                                                                                                                  |
| 2.4.13 Focus Appearance              | One solid ring, `--focus-width` wide. At every page focus stop it covers at least a 2px perimeter of the control and reaches 3:1 against the ground it paints over.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2.5.1 Pointer Gestures               | Every action is a single click or tap: no script listens for a touch, drag, wheel or multipoint gesture, and none captures the pointer (`tests/pointer-input.spec.ts`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 2.5.2 Pointer Cancellation           | No action runs on a press. The theme switch, mobile menu button, blog cards and Let It Fall act on release only, and a press moved off the control before release does nothing. A new down listener fails `tests/pointer-input.spec.ts` until it is vetted.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2.5.5 Target Size (Enhanced)         | Every pointer target outside a sentence has a 44 by 44px area of its own, never shared: controls are drawn at `--spacing-target` (44px); header nav bricks are 44px tall; breadcrumb links and the report link are 44px tall boxes; the no-JS nav links get a pointer area wider than their drawn box (`.hit-target`); footer links are 44px rows. `tests/target-size.spec.ts` hit-tests every target at 305px and 1280px on every page, listings sampled, in the open cat card, photo viewer and Theme menu, and in the open menu and Aa menu at 305px. A Theme menu row is its whole label.                                                                                                   |
| 2.5.6 Concurrent Input Mechanisms    | No input is turned off because another one was detected.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 3.1.3 Unusual Words                  | On functional pages (`FUNCTIONAL_ROUTES` in `tests/first-use.ts`: statement, brand, credits, privacy, contact, its sent page and the 404 page), jargon is written in plain words, or defined in the sentence of its first use and marked with `<dfn>` (G112, H54). Posts, About and Career are editorial copy ([AGENTS.md](AGENTS.md#copy)) and are not checked.                                                                                                                                                                                                                                                                                                                                |
| 3.1.4 Abbreviations                  | On functional pages (the routes named under 3.1.3 above), each abbreviation's first use is a `<button popovertarget>` around an `<abbr>`, described by its expansion (`aria-describedby`). A tap or Enter opens the expansion with no script, and Escape or a press elsewhere closes it; a script adds hover and focus and places it under the abbreviation. A browser without popovers reads the expansion inline in brackets, and the script removes the button there. A Creative Commons license in a photo caption ("CC BY 4.0") is instead a link to its deed, which names it in full (G55). Posts, About and Career are editorial copy ([AGENTS.md](AGENTS.md#copy)) and are not checked. |
| 3.2.5 Change on Request              | No new windows, automatic refresh or navigation by script.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

axe's `wcag2aaa` rules are not run.

## 3. Scope and supported environments

In scope:

- Every route in `tests/routes.ts`, and the layouts, components, tokens and
  Markdown they are built from.
- `/contact/send/`, the one on-demand route, tested over HTTP and, for its
  error pages, in Chromium (`tests/contact.spec.ts`).
- Every PDF under `public/`: a CV once `person.cv` is set in
  `src/site.config.ts`. The template ships none.

Not in scope: third-party sites linked from the footer, and forks.

| Environment      | Support                                                                                                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Browsers         | Chrome and Edge 120, Firefox 128, Safari and iOS Safari 17 ([ARCHITECTURE.md](ARCHITECTURE.md#browser-support))        |
| Engines tested   | Chromium and Firefox locally and in CI; WebKit in CI and through Docker (`npm run test:webkit`)                        |
| Color modes      | Dark by default. With JavaScript, the Theme menu offers System (follows the device), Light and Dark (remembered)       |
| Forced colors    | Windows High Contrast (`forced-colors: active`)                                                                        |
| No JavaScript    | Navigation and the contact form work; the page stays dark and the theme switch is hidden; the hero shows a still frame |
| Zoom and spacing | 400% zoom at 1280px (320px reflow), SC 1.4.12 text spacing                                                             |
| Screen readers   | None tested. See [gap 2](#7-known-gaps)                                                                                |

## 4. What the site supports

- **axe, WCAG tags.** Every route passes `wcag2a`, `wcag2aa`, `wcag21a`,
  `wcag21aa` and `wcag22aa` with no rule disabled and no result excluded, in
  dark mode, in light mode, at 320px in both, and with the mobile menu open.
  The photo viewer open and a post's contents open are scanned too. The experimental rules in those tags, which axe ships off,
  are turned on (`AXE_EXPERIMENTAL_RULES` in `tests/wcag.ts`).
  The `Test weakening` check fails on the common ways to disable a rule or
  exclude a node, until the maintainer approves the change; it matches text, so
  it can be evaded.
- **axe, best practice.** Every route passes `best-practice` in its own block.
- **AccessLint, a second engine.** `@accesslint/core`, with its own rule code,
  runs its WCAG 2.2 A, AA and best-practice rules in dark mode at 1280 and
  320px, listings sampled (`SAMPLED_ROUTES`). Two false positives are
  dropped, each on named elements and only while its reason holds
  ([ARCHITECTURE.md](ARCHITECTURE.md#rejected-findings)).
- **HTML_CodeSniffer, a third engine.** `@pa11y/html_codesniffer` runs its WCAG
  2.1 AA sniffs in dark mode at 1280 and 320px on the same routes. Errors fail,
  and so does H42 (a paragraph that is only bold text, a likely heading); other
  warnings and notices are prompts for a person. No result is dropped.
- **Undecided results.** Every `incomplete` result from the WCAG scans is
  decided (`tests/incomplete.ts`): contrast by walking the paint stack, label
  in name (SC 2.5.3) by passing only a control whose visible text is symbols,
  which
  [Understanding 2.5.3](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)
  puts out of scope.
- **Reflow.** No route scrolls sideways at 305px (320px less a classic 15px
  scrollbar, the stricter case), with and without the SC 1.4.12 override, or at
  640px, 768px, 1024px, 1280px and 1920px. Open dialogs and menus are outside
  this sweep. The content box matches the
  [heading floors](docs/STYLEGUIDE.md#heading-floors), no heading word is wider
  than its box, and no text or control sits past either edge. Below 320px
  (1000px and 1280px windows at 500% zoom), every line of text stays on
  screen and no route scrolls sideways at 200px or 256px (SC 1.4.8). On a
  short window (320x256, 667x375, 683x384) the photo viewer draws each photo
  no smaller than its thumbnail, whole in a window of 20rem or taller, and
  scrolls to its buttons (`tests/photo-viewer.spec.ts`).
- **Text resize.** Headings other than the homepage name reach 2x at 200% zoom; it and other text reach 2x by
  page zoom in Chromium and Firefox ([Text resize](#text-resize-sc-144)).
- **Text size control.** Smaller, Larger and Reset step the reading text
  (lead, standfirst, post teaser, body, label) from 75 to 200 percent. From
  86rem wide it is an "Aa Text Size" button on the right edge that opens a
  native popover, the first tab stop after the header (SC 2.4.3); below that an
  "Aa Text Size" button in the header opens the same group in a popover below
  `md`, and from `md` it is in the Theme menu, whose button is then named "Theme
  and Text Size" (SC 2.4.6). Escape closes the popover and returns focus to its
  button, a press outside or Tab out closes it, and it slides away while a
  control in the page has keyboard focus (SC 2.4.11). A step that would scroll
  the page sideways is taken back and announced (SC 1.4.10), so some pages at
  some widths stop below 200 percent, where a long word or a control outgrows
  its column. The breadcrumb, chips, post card labels and footer links break
  inside a word instead, so they never cause the stop. Just above 768px, where
  Get in Touch joins the header row, and just above 1024px, where the row
  becomes a grid, every page stops at 150 percent: the header row does not fit
  at 200 percent. The logo keeps its width there, so the row scrolls sideways
  and the step is taken back; it never slides under the links. The browser's own zoom and text-only
  zoom still work (SC 1.4.4). `tests/reading-tab.spec.ts`.
- **Target size.** A 44px square centered on every target outside a sentence
  hits only that target, at 305px and 1280px, on every page (listings sampled
  as below) and in the open cat card, photo viewer, menu, Theme menu and Aa
  menu (SC 2.5.5).
- **Keyboard.** The tab order is walked in both directions on every page at
  two widths; category and tag listings, one template differing only by label,
  are walked once per group that shows the same posts. Each stop is hit-tested
  against the sticky header, with no part under it (SC 2.4.11, 2.4.12), and
  its ring measured against the ground it lands on (SC 1.4.11) and for area
  (SC 2.4.13). Inside the open cat card, photo viewer and menu, no stop is even
  partly covered (SC 2.4.12). The walk proves each stop is reached, not that
  it works when pressed ([gap 6](#7-known-gaps)).
- **Sticky header.** Below 30rem of viewport height the header scrolls away
  instead of covering the page.
- **Focus ring.** One global ring, offset past the element's shadow, measured
  on every ground ([STYLEGUIDE Focus](docs/STYLEGUIDE.md#focus)).
- **Mobile menu.** A native modal `<dialog>` that returns focus and works at
  400% zoom ([STYLEGUIDE The menu](docs/STYLEGUIDE.md#the-menu)).
- **No JavaScript.** A fallback navigation replaces the mobile menu, sits
  below the header and never duplicates the primary nav.
- **Current page.** `aria-current` in every navigation, plus a shape change,
  never color alone: an inverted brick with a 4px inset mark in the header, a brick
  pressed into its shadow in the menu, a filled block in the no-JavaScript
  navigation, an underline in the footer.
- **Help.** Every page opens with the same "Report an Accessibility Problem"
  link in a band above the header, second in tab order after the skip link,
  with and without JavaScript. It opens the GitHub issue form with the page
  address filled in; the form names the email address for private reports.
  While Public reporting is a placeholder it leads to Report a Barrier on
  `/accessibility`, which offers email and, once set, GitHub. Every page also
  has the Get in Touch link: in the header from 48rem, in the menu below it
  (SC 2.4.1, 3.2.6).
- **Headings and titles.** One `h1`, no skipped level, nothing under 19px
  outside a dialog.
  Every `<title>` is distinct, and every one but the homepage's names the
  page before the site.
- **Language.** One language, declared in `<html lang>`, `og:locale`,
  structured data and the feed. Latin phrases carry `lang="la"`.
- **Alt text.** Every image in the build is named or decorative on purpose;
  a failed photo shows its alt text on its frame without doubling it for a
  screen reader.
- **Motion.** The hero field on `/` has a pause control and the cat on
  `/about` a sleep control (SC 2.2.2). Both are still under reduced motion,
  as is the footer mascot on a post, and typing "kitty" sends no cats; nothing else animates ([STYLEGUIDE Motion](docs/STYLEGUIDE.md#motion)).
- **Forced colors.** Every non-link control keeps a painted border or opaque
  background; links are distinct
  from body text, every focus stop on `/` keeps an outline, and the menu
  button's bars take `ButtonText`. Each named color swatch on `/brand` keeps
  its color, its content, with a `CanvasText` edge (Microsoft's
  [forced colors guidance](https://blogs.windows.com/msedgedev/2020/09/17/styling-for-windows-high-contrast-with-new-standards-for-forced-colors/)).
- **Contact form.** Labels with "(required)" in words, `autocomplete` on name
  and email (SC 1.3.5), a focused error summary on failure, typed values kept
  on a 422, `aria-disabled` on the button and a `role="status"` message while
  sending, with no `aria-busy` to hold that message back. Details
  in gap 1. With `contact.form: 'none'` there is no form and `/contact` shows
  the email address.
- **Font loading.** No WCAG criterion. Lexend is preloaded with
  `font-display: optional`; a page that paints first keeps a fallback sized to
  Lexend's average width and line box, so text never moves after first paint
  (`tests/font-fallback.spec.ts`, `tests/performance.spec.ts`, Chromium).
  Reflow, heading fit, line length and text resize are tested in Lexend only.

Passing axe is not conformance.

### Text resize (SC 1.4.4)

[Understanding 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html):
"it should still be possible to get 200% text enlargement in some way
compared to the default 100% zoom".

- **Headings:** page, reading, section (h2 and h3), post and card
  titles are fixed sizes, so they reach 2x at 200% zoom at every width, in every browser and
  with text-only zoom. `tests/text-resize.spec.ts` asserts it at 390, 1000,
  1280 and 1920px.
- **The homepage name:** 36px to 88px with the window. It reaches 2x at 200%
  at 390px and at 500% at 1000, 1280 and 1920px; Safari's 300% does not reach
  2x from 1000px up.
- **Other text:** tokens with a `vw` or `svh` term grow less than the zoom
  factor, so 2x comes at a higher page zoom, up to 500% in Chromium and
  Firefox. The spec finds the lowest zoom that reaches 2x for each and fails
  if none does.
- **Safari:** its Page Zoom list stops at 300% on macOS and iOS, not
  confirmed from an Apple or WebKit source. The spec runs WebKit up to 300%
  and pins which tokens fall short of 2x there, failing if that changes. Others reach 2x in
  Safari only through system magnification (Zoom on macOS and iOS); the site
  does not use Dynamic Type (`-apple-system-body`). Known limit.
- **Text-only zoom:** Firefox "Zoom Text Only" scales the `rem` parts only,
  so `vw` text other than headings does not reach 2x that way. Under
  [F94](https://www.w3.org/WAI/WCAG22/Techniques/failures/F94) one working
  method is enough.

The lowest zoom each token needs, per browser and width, is the spec's "lowest
zoom reaching 2x" annotation in the Playwright report.

## 5. Color and contrast

Every token, ratio and color rule is in [docs/STYLEGUIDE.md](docs/STYLEGUIDE.md).
The [contrast table](docs/STYLEGUIDE.md#contrast) there is generated from the
CSS and `tests/contrast-table.spec.ts` fails when it drifts.

### Dark surfaces

- `text`, `subtle`, `gold`, `cyan` and `sticker-text` clear 7:1 on `background`
  and `surface`; `red-text` clears it on `error-fill`, the light box behind
  every error.
- `border` carries every boundary but table lines, which
  take `text`; both clear SC 1.4.11.
- `red` is non-text only and reaches 4.5:1 on the page ground
  (`tests/red-contrast.spec.ts`); `red-text` carries error words.
- The focus ring clears every shadow it could touch
  ([Focus](docs/STYLEGUIDE.md#focus)).

### The gold surface

A full or thin PageHero slab, the closing band on `/contact`, the quote on
`/about`, the close row card and any
`Section surface="gold"` are `#FFCB1F`. Every dark
token fails on it, so `.surface-gold` swaps in a near-black set, links stay
underlined (SC 1.4.1) and the dark buttons are replaced by gold ones:
[Gold surface](docs/STYLEGUIDE.md#gold-surface).

### Blocks

Every card, the plain hero slab and the post contents are gold or light blocks
with a 4px ink edge. Inside, the color tokens are remapped, so text is ink at
7:1 or more and the focus ring is `gold-link` (`tests/blocks.spec.ts`,
[Colors](docs/STYLEGUIDE.md#color-tokens)).

### Light mode

With JavaScript, the page turns light when the
header's Theme menu is on Light, or on System (the default) while
`prefers-color-scheme` is `light`; System follows a device change at once.
Light and Dark are remembered. Without JavaScript the page stays dark and the
switch is hidden. Every text color clears 7:1 on its ground:
[Light mode](docs/STYLEGUIDE.md#light-mode).

## 6. How it is tested

### Automated

Playwright runs the production build in Chromium and Firefox, and WebKit in
CI, on every pull request and every push to `main`. Any failure blocks the
merge.

| Check                               | WCAG                                                             | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/a11y.spec.ts`                | 2.2 A and AA                                                     | axe on every route, at 320px, menu open, open states; decides `incomplete` contrast                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `tests/accesslint.spec.ts`          | 2.2 A and AA                                                     | AccessLint at 1280 and 320px, listings sampled; each dropped false positive must still occur                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tests/htmlcs.spec.ts`              | 2.1 AA                                                           | HTML_CodeSniffer at 1280 and 320px, listings sampled; errors and H42 fail; none dropped as a false positive, and any dropped must still occur                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tests/reading-tab.spec.ts`         | 1.4.4, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.6, 2.4.11, 2.5.5, 4.1.2 | Text size control: each name starts with its visible label and says what the button does (SC 2.5.3), a keyboard reaching it right after the header at 390 to 1920px, 44px targets, axe open in each placement, Escape, outside press and Tab out, forced-colors edges, reduced motion, no sideways scroll at 400% zoom, nothing covered at rest, breadcrumb, chip, card and footer labels inside 320px at 200%, no header control over another at a saved 200% from 1024px                                                                                                                                                                                                                                     |
| `tests/painted-tunnel.spec.ts`      | 2.3.3, 4.1.2                                                     | Painted Tunnel: plays when the name band shows; aria-hidden, no pointer events, removed after; never under reduced motion and stopped when it switches on; no trigger on posts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/post-end-mascot.spec.ts`     | 2.3.3                                                            | The footer mascot on a post: still under reduced motion, empty alt, out of Let It Fall's way                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tests/let-it-fall.spec.ts`         | 2.3.3, 2.4.11, 2.5.5, 2.5.8, 4.1.3                               | One press stacks the screen into a heap above the button, which keeps focus; no target covered; axe on the heap; no sideways scroll; button, Esc or keyboard focus restores; a heap link works; mascot covers no control; announced; reduced motion; no button without JavaScript                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/light-mode.spec.ts`          | 2.2 A and AA, 1.4.11, 2.1.1, 2.4.7, 2.5.5, 4.1.2                 | axe in light mode on every route and at 320px; control edges at 3:1; Theme menu: its names, keys and Escape, a pick closing it with focus back on the button, choices across a reload, System following the device live, on screen at 320 and 1280px, its ring and forced colors; the theme set before `<body>`                                                                                                                                                                                                                                                                                                                                                                                                |
| `tests/gold-surface.spec.ts`        | 1.4.3, 1.4.11                                                    | Text on gold and control edges on every gold section; the `/contact` ring at 305px                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/gold-link.spec.ts`           | 1.4.1, 1.4.3                                                     | Links on gold at rest and under the pointer                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `tests/blocks.spec.ts`              | 1.4.3, 1.4.6, 1.4.11, 2.4.7, 1.4.10                              | Every block's fill or edge 3:1 and its text 7:1, dark and light; links in blocks through hover and focus, ring inside the block; no sideways scroll at 1280, 390, 305; forced colors keep block edges                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tests/contrast-table.spec.ts`      |                                                                  | STYLEGUIDE.md contrast table matches the tokens                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tests/focus.spec.ts`               | 2.4.7, 2.4.11, 2.4.12, 2.4.13, 1.4.11                            | Tab and Shift+Tab on every page at two widths, listings sampled; no stop under the header; ring contrast and area                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/ring-clearance.spec.ts`      | 1.4.11                                                           | A focus ring outside its control never starts inside that control's own shadow, at rest or hovered                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/focus-obscured.spec.ts`      | 2.4.12                                                           | Every stop in the open cat card, photo viewer and menu, and the About cat's control, wholly uncovered                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tests/sticky-header.spec.ts`       | 2.4.11                                                           | Header static under 30rem; no focused control under it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/report-band.spec.ts`         | 1.4.1, 2.4.1, 2.4.7, 2.4.11, 3.2.6                               | On every built page the skip link and the report link are the only stops before the header, in that order; on sampled routes with JavaScript the second Tab reaches it, and without JavaScript it shows; the link opens the issue form with the page address filled in, and `/accessibility` keeps Report a Barrier; on hover it changes color and underline thickness; at 305px its focus ring stays inside the band at every text size step                                                                                                                                                                                                                                                                  |
| `tests/edge-contrast.spec.ts`       | 1.4.11                                                           | Every drawn edge 3:1 against its ground unless its fill is, every route, dark and light, 390px and 1280px; at rest only                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tests/edges.spec.ts`               | 1.4.11                                                           | One edge role per ground on `/`: a card's fill or edge, page controls, gold-fill edges and footer tiles reach 3:1, dark and light                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/states.spec.ts`              | 1.4.1, 1.4.6, 1.4.11, 2.4.7, 2.4.13                              | Hover drawn; dark-mode hovered text at 7:1 on every route; current page is a shape; chip rings clear neighbors; keyboard focus shows on the current header link, hovered text size controls and post contents links                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `tests/nav-current.spec.ts`         | 1.3.1, 4.1.2                                                     | `aria-current` in every nav                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `tests/link-purpose.spec.ts`        | 2.4.9                                                            | One link name, one destination, on every route; hidden text keeps the visible words first                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `tests/multiple-ways.spec.ts`       | 2.4.5                                                            | `/site-map/` links every built page but `/404`, `/contact/sent` and `/blog/page/<n>`; every page's footer links `/site-map/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tests/consistency.spec.ts`         | 3.2.3, 3.2.4                                                     | On every route, the skip, band, header and footer links keep the homepage order by destination, and each repeated link and control keeps its homepage name at 390, 1280 and 1376px                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/unusual-words.spec.ts`       | 3.1.3                                                            | Each listed term a `<dfn>` at first use, defined in its sentence; every `<dfn>` listed; replaced jargon stays out; `/404` links its idioms                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tests/abbreviations.spec.ts`       | 3.1.4, 1.4.13                                                    | First use of each listed abbreviation described by its expansion, which opens without JavaScript; focus and tap show it, Escape and a second tap hide it, the pointer can cross onto it, it opens with no gap to cross and inside 320px; no unlisted abbreviation on functional pages; no "min read"                                                                                                                                                                                                                                                                                                                                                                                                           |
| `tests/text-resize.spec.ts`         | 1.4.4                                                            | Lowest page zoom, up to 500%, at which each viewport-sized text token reaches 2x, at four widths                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/target-size.spec.ts`         | 2.5.5                                                            | Every target's 44px square, on pages and in open dialogs and popovers, at 305px and 1280px                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tests/reflow.spec.ts`              | 1.4.10, 1.4.12                                                   | No sideways scroll; content box; heading word fit; footer motto in its band under text spacing                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/table-scroll.spec.ts`        | 1.4.10, 2.1.1, 2.4.6, 4.1.2                                      | A post table splits no word at 320px and scrolls in its own box, a tab stop only while it overflows; each scroller on a page has its own name                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tests/table-stack.spec.ts`         | 1.3.1, 1.4.10, 1.4.11, 4.1.2                                     | Below 640px a post table stacks with its table, row, header and cell roles in Chromium's tree, column labels hidden from assistive technology and left out of cell names, no sideways scroll at 320 or 390px and no split word; table lines 3:1 against the page, dark and light                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/post-fold.spec.ts`           | 1.3.1, 1.4.4, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.5.3, 2.5.5, 4.1.2  | Post modules start open with their h2 outside the fold, and nothing folds inside a module; Close All and Open All change every module and hide without JavaScript; a module toggle opens and closes from the keyboard, keeps the name "Steps for Module N" across toggles, is 44px tall, never covers the heading text at 320, 390 or 1280px or at 200% Text Size, where it drops below the bar, opens and scrolls into view for a link inside it or to its heading, survives a malformed hash, and prints open with the buttons left out, and draws its edge at 3:1 against the page and the heading bar in both modes; checked on a fixture body that the site's Markdown pipeline renders into a built post |
| `tests/visual-presentation.spec.ts` | 1.4.8                                                            | Line length, line height and paragraph spacing at three widths, open cat card included                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/zoom-lines.spec.ts`          | 1.4.8                                                            | Every line of text on screen and no sideways scroll at 200px and 256px, the 500% zoom widths; code blocks, tables and photo strips scroll in their own region                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tests/hero-fit.spec.ts`            | 1.4.10, 1.4.11, 1.4.12, 2.2.2, 2.4.11                            | Hero name unclipped and uncovered; no visible sticker over text in a window too short for it; pause control on the first screen beside the first name, every point of it reachable, clear of the name, edge and ring 3:1 on the page                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `tests/close-row.spec.ts`           | 1.4.10                                                           | The close row's sticker never covers its text                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tests/code-block.spec.ts`          | 1.4.10, 1.4.11, 2.1.1, 2.5.3, 2.5.5, 3.3.1, 4.1.3                | Code scrolls inside its column and is a tab stop only while it overflows; in a post its Copy button copies the code, announces Copied and keeps the name "Copy <language> code", is 44px and absent without JavaScript; a missing or refused clipboard is shown on the page and selects the code; the code group is named with its language and the visible label is hidden from assistive technology; one button per block; no button without JavaScript, on posts and /brand; the label and button never cover the code at 320 or 1280px; the frame edge is 3:1 against the page and its fill in both modes                                                                                                  |
| `tests/mobile-menu.spec.ts`         | 2.1.1, 2.4.3                                                     | Menu opens, takes focus, returns it; widened from 320px it closes, leaves one Primary navigation and no dialog                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/no-script.spec.ts`           | 2.1.1, 1.3.1                                                     | Navigation, the About cat's name and the hero still with scripting off                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/noscript-hover.spec.ts`      | 1.4.3                                                            | Without JavaScript, a hovered nav link changes look and keeps at least 4.5:1 text contrast                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tests/forced-colors.spec.ts`       | 1.4.1, 1.4.11, 2.4.7                                             | Forced colors, listings sampled; every focus stop on /; /brand's named color swatches keep their colors with a CanvasText edge; not WebKit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tests/keyboard-surprises.spec.ts`  | 2.1.4, 2.3.3, 4.1.2                                              | Keyboard Surprises: a labelled switch in the Theme menu, reached by keyboard and kept across a reload; switched off, or typed in a field, "kitty" sends nothing; the cats are aria-hidden with no pointer events; nothing starts under reduced motion                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tests/motion.spec.ts`              | 2.2.2, 2.3.3                                                     | Hero field pauses; nothing moves under reduced motion                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tests/pancake.spec.ts`             | 2.3.3, 4.1.2                                                     | The pancake on /contact/sent/: the button and mascot copies are aria-hidden, inert, take no pointer and are removed after; nothing plays under reduced motion, and switching it on mid-run ends it; a stubbed send reaches the page and the form never plays it                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tests/about-cats.spec.ts`          | 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.2.2, 2.4.11, 2.5.5               | Cat button, card dialog, focus return, sleep control, reduced motion; a moving cat never scrolls the page; on a stepped wall a cat on the lower brick stays clickable                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tests/headings.spec.ts`            | 1.3.1, 2.4.6                                                     | One `h1`, no skipped level, no heading under 19px                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/structure.spec.ts`           | 1.3.1, 2.4.1, 2.4.6                                              | The accessibility tree: one banner, main and contentinfo in order, named unique landmarks, one `h1` opening main, an `h2` opening each region, the home link named for the site                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tests/titles.spec.ts`              | 2.4.2                                                            | Titles distinct and descriptive                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tests/site-language.spec.ts`       | 3.1.1                                                            | One declared language everywhere                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/alt-text.spec.ts`            | 1.1.1                                                            | Every image named or decorative on purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tests/photo-links.spec.ts`         | 2.4.4, 1.3.1                                                     | Every photo link is named by its alt plus "(opens full size)", with no stray comma                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/card-click.spec.ts`          | best practice (Intopia Card)                                     | A blog card follows its title link on a click and keeps its teaser selectable on a drag                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tests/list-semantics.spec.ts`      | 1.3.1                                                            | Every list drawn without markers outside `<nav>` carries `role="list"`, which Safari needs to keep it a list                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tests/blog.spec.ts`                | 1.1.1, 1.3.2                                                     | A post card cover is decorative except the newest post's on `/` and `/blog`, which keeps its alt; the cover comes first in reading order and stacked cards draw it above the text (1.3.2)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `tests/failed-images.spec.ts`       | 1.1.1                                                            | A failed photo shows its alt text; its name is exposed once, with and without JavaScript                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/print.spec.ts`               | 1.3.1, 1.3.2                                                     | On paper a post prints its In This Post list open                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/contact.spec.ts`             | 3.3.1, 3.3.2, 3.3.3, 3.3.5, 3.3.6, 2.4.12                        | 422 and 503 in a browser: input kept, hints beside errors, no focus covered; honeypot, rate limit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/contact-sending.spec.ts`     | 4.1.3                                                            | Status text, no busy ancestor, no second submit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tests/word-spacing.spec.ts`        | 1.3.1                                                            | No word glued to an inline element                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/wave-alerts.spec.ts`         |                                                                  | WAVE's possible-heading, redundant-link and noscript alerts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `tests/console.spec.ts`             |                                                                  | No console error, CSP violation or failed request on any route, or while the About cat's card opens and closes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/not-found.spec.ts`           |                                                                  | An unknown path returns 404, not 200; Follow Me leads to the page a mistyped address meant, or home without a match or JavaScript, with that title under it and hidden from assistive technology; Or Ask the Cat opens the sections without JavaScript                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/accessibility-page.spec.ts`  |                                                                  | `/accessibility` linked from every page and matches section 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `scripts/check-pdf.mjs`             | PDF/UA-1                                                         | veraPDF on every PDF under `public/` (`npm run check:pdf`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `scripts/check-images-of-text.mjs`  | 1.4.5, 1.4.9                                                     | No SVG `<text>` or `<tspan>` under `src/assets`, `public` or the build, and no canvas `fillText` or `strokeText` (`npm run check:images-of-text`). Raster images are not read: a screenshot or photo is judged in review                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/media-alternatives.spec.ts`  | 1.2.6, 1.2.7, 1.2.8, 1.4.7                                       | Fails any video or audio without its captions, transcript, sign language and description links; no embeds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `tests/change-on-request.spec.ts`   | 3.2.5, 2.2.4                                                     | No new windows, automatic refresh, script navigation, alerts or assertive live regions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/input-mechanisms.spec.ts`    | 2.5.6                                                            | No pointer, hover or touch detection that could turn an input off                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/abbr-punctuation.spec.ts`    | 1.4.10                                                           | Without popovers an abbreviation's inline expansion wraps at 320px                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/brand-guide.spec.ts`         | 13, each named in its test                                       | `/brand`: how to use it before the first section; state samples match the real button; example code never scrolls sideways at 320px; search counts and clears on Escape; Copy buttons copy, announce, report a refusal, keep a 3:1 icon and a tip that stays and hides on Escape, in forced colors and reduced motion                                                                                                                                                                                                                                                                                                                                                                                          |
| `tests/brand.spec.ts`               | 1.3.1, 1.4.3, 1.4.6, 1.4.11, 2.4.13                              | `/brand`: contrast tables with a caption and row headers; stated ratios and hex values match the shipped colors; a focused last section link stays in view; the light half is a picture with no headings or controls                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `tests/category-style.spec.ts`      | 1.4.6                                                            | Homepage category glyphs and blog card category labels at 7:1, dark and light                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tests/chip-row.spec.ts`            | 1.4.3, 1.4.11                                                    | The current filter chip's marker at 3:1 and every chip label readable, dark and light                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tests/footer.spec.ts`              | 1.4.6, 1.4.11                                                    | Profile links named; sticker icons 3:1 against their tile; footer words at 7:1; nothing covers a footer link; the mascot is decoration, clear of links                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/sticker-peel.spec.ts`        | 2.3.3, 2.4.7, 2.4.11                                             | The footer tiles' corner curl keeps the focus ring whole, takes no pointer events, and shows at once under reduced motion                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `tests/header-bricks.spec.ts`       | 1.4.11, 2.4.13                                                   | Each header focus ring sits inside its brick or on the bar, reads on its fill at rest and hovered, and clears the label                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tests/header-fit.spec.ts`          | 2.4.11, 2.5.5                                                    | The header row fits without covering a control or scrolling; the slim header keeps 44px targets and does not animate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `tests/photo-strip.spec.ts`         | 2.4.3, 4.1.2                                                     | The arrows report the strip's end; the strip is a named tab stop only while it overflows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/post-page.spec.ts`           | 1.4.1, 1.4.8, 1.4.10                                             | At most 75 characters a line in a post paragraph; the contents list a closed disclosure below 1280px, its hovered label underlined; body figures whole and inside the page                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tests/table-scope.spec.ts`         | 1.3.1                                                            | Every table header cell on every built page has a scope                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tests/canonical.spec.ts`           | 1.3.5                                                            | The contact form's name and email carry `autocomplete` and no spellcheck                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/contact-form.spec.ts`        | 3.3.1                                                            | Each refused field gets its own message; every failing field is reported at once                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/text-size.spec.ts`           | Site rule                                                        | Nothing drawn under 16px at phone widths                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/tilt.spec.ts`                | Site rule                                                        | Tilted text is a short label of three words or fewer, and no tilted element is drawn as its own layer, which blurs its text                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `tests/pointer-input.spec.ts`       | 2.5.1, 2.5.2                                                     | Source scan for gesture and pointer-capture APIs and for new down listeners; theme switch, mobile menu button, blog card and Let It Fall do nothing on press or on a press moved off before release                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `npm run typecheck`                 |                                                                  | Templates, scripts and the Vue island type-check                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

Limits:

- Only rules in the WCAG A and AA tags, experimental ones included, and
  `best-practice` run. A green suite says nothing about AAA rules.
- A contrast rule measures a label against its own control, not the control
  against the ground: a control with no visible edge passes axe.
  `tests/gold-surface.spec.ts` checks fill or border against the ground.
- `overflow-wrap: break-word` hides a heading floor that is too large: the
  heading breaks mid-word instead of overflowing. The heading word fit check
  covers this.
- WebKit does not run `tests/forced-colors.spec.ts` beyond one test: it
  reports `forced-colors: active` and paints the author palette anyway. That
  test fails if this changes in any engine.
- Headless WebKit is not Safari and says nothing about VoiceOver.
- Some checks run in fewer engines, by tag (`tests/tags.ts`): forced colors
  not in WebKit; touch and sized full screen not in Firefox; the contact server
  error pages, layout shift, `@engine-invariant` specs and the WAVE alerts in
  Chromium only; `@webkit-only` tests in WebKit only. WebKit's page zoom
  stops at 300%, so `tests/text-resize.spec.ts` pins the tokens it leaves
  short of 2x and fails when that list changes.
- `tests/contact.spec.ts` needs the Worker and runs in Chromium only
  (`playwright.worker.config.ts`). Specs tagged `@node` read the build with no
  browser.

### Manual

[docs/MANUAL_TESTING.md](docs/MANUAL_TESTING.md) is the checklist. The
template ships with none of it run; record your own results. Not automated:

- Whether the focus order makes sense and the ring is easy to find.
- Screen reader announcements, including how CSS-uppercased names are read
  (Chromium exposes `"ABOUT"` for markup `About`).
- Reduced motion, 400% zoom and text-only zoom, by hand.
- Firefox and Safari, by hand.
- Plain language, cognitive load and reading order.
- Jargon or idioms not yet listed (SC 3.1.3): no machine tells a term of art
  from an ordinary word, so a person reads the functional pages for them.

## 7. Known gaps

1. **The contact form's error path is untested by a person.** Asserted over
   HTTP: labels, a 422 keeping typed values, `aria-invalid`, summary links,
   "(required)" in each label, honeypot, rate limit, the summary's
   `autofocus`. Asserted in the browser: `aria-disabled` and "Sending" on the
   button, the status text, no busy ancestor, no second submit, the
   back-forward cache reset. Asserted in Chromium only, on the 422 and 503
   pages: focus lands on the summary, axe finds no WCAG 2.2 AA violation,
   typed values stay, each hint and error stays tied to its field, and no
   focused control is covered at 320px and 1280px, walking Tab from the summary
   and Shift+Tab from the last footer link. In markup only: `novalidate`, the
   summary's `tabindex="-1"` (no `role="alert"`, to avoid a double read), and
   the inset red error ring.
   `/contact/send/` is outside `tests/routes.ts`, so the route-level suites
   never render the error state and Firefox and WebKit never see it. Nobody
   has judged whether the messages help (SC 3.3.1, 3.3.3) or heard them with a
   screen reader. SC 3.3.7 and 3.3.8 do not apply.
2. **No screen reader testing.** No NVDA, JAWS, VoiceOver or Orca run.
   [MANUAL_TESTING.md](docs/MANUAL_TESTING.md) §6 is an Orca pass in Firefox,
   with §6.4 in Chrome for the uppercase question; §6.10.1 and §6.10.2 are
   widget steps for TalkBack on Android and Orca. A pass narrows this gap; it
   does not close it.
3. **The gold surface has been measured, not looked at.**
   `tests/gold-surface.spec.ts` measures every route at desktop width, and
   the `/contact` button at 305px:

   | Measured                                    | Result                                     |
   | ------------------------------------------- | ------------------------------------------ |
   | `.btn-gold-primary` on `/contact`, at 305px | its fill delimits it on gold               |
   | its focus ring                              | inner `#FFFFFF` ring, at least 3:1 on fill |
   | every string on a gold ground, every route  | nothing below 7:1                          |

   `.btn-gold-secondary` (on `/` and `/career`) is measured by its border edge
   on gold, in the same spec.
   Nobody has tabbed, zoomed or listened to a gold band.
   [MANUAL_TESTING.md](docs/MANUAL_TESTING.md) §5 checks the ring on gold by
   eye; nothing there covers zooming or listening to a gold band.

4. **Fixture and in-situ gold tests cover different mistakes.** Fixtures can be
   broken on purpose; only the in-situ test catches a mistake in a shipped
   route. Both stay.
5. **Prose has not been judged.** Reading order, heading usefulness and link
   text out of context have not been assessed by a person on any page.
6. **Keyboard use is reached, not pressed.** `tests/focus.spec.ts` proves
   every control is reached and its ring visible. Activation by Enter or Space
   is tested only for the menu (`tests/mobile-menu.spec.ts`), the skip link,
   the cat buttons, the theme switch, the hero pause control, the
   photo viewer, the contact form, the Text Size control, post modules, the
   post contents list, Let It Fall, and the blog filter and tag links.

## 8. Reporting a barrier

If something on this site blocks you, report it. You do not need to know the
WCAG criterion or say anything about yourself.

- **Public:** <https://github.example/robin-ohara/example-site/issues>
- **Private:** <hello@example.com>

Useful, never required: the page address, the problem, steps to reproduce,
severity, your browser and device, any assistive technology, and screenshots or
recordings.

Replies aim to arrive within the number of days set as
`accessibility.responseDays` in `src/site.config.ts`.

Content that does not work for someone is sent another way on request, for
example as plain text.

| Severity | Meaning                                                  | Priority                 |
| -------- | -------------------------------------------------------- | ------------------------ |
| Blocker  | You cannot complete a task (read, navigate, send a form) | Above everything else    |
| Serious  | You can complete it only with a workaround or with help  | Next, before new work    |
| Moderate | It works but is confusing, slow or tiring                | Scheduled with new work  |
| Minor    | Cosmetic or best practice; nothing is blocked            | When the area is touched |

## 9. Contributor checklist

Rules this repository follows. Values and reasons:
[docs/STYLEGUIDE.md](docs/STYLEGUIDE.md).

- **Contrast.** Measure a new color on every ground it can meet
  ([Adding a color](docs/STYLEGUIDE.md#adding-a-color)). Never `red` on
  text; never `red-text` on non-text.
- **Gold.** Build gold grounds with `.surface-gold` only. Never the dark
  tokens, `.btn-primary` or `.btn-secondary` on gold.
- **Focus.** Never remove an outline. A focusable element that casts a shadow
  sets `lift-control` or `lift-object`. A new ground gets its ring measured
  against the ground and the element's edge. Never `outline-offset: 0`.
- **Keyboard.** Check tab order in both directions: Shift+Tab is the direction
  that goes under the sticky header.
- **Targets.** A 44x44px pointer area of its own, never overlapping another.
- **Motion.** [STYLEGUIDE Motion](docs/STYLEGUIDE.md#motion).
- **Semantics.** Native elements first: `<button>`, `<dialog>`, `<details>`.
  One `h1`, no skipped level. Name a `<section>` only with its visible
  heading. No "navigation" in a nav label.
- **Case.** Follow the [case rule](docs/STYLEGUIDE.md#uppercase) and uppercase with CSS.
- **Images.** Alt describes the content, never the type or filename; `alt=""`
  when decorative. Never text over a photograph; the axe scans fail it. Photos
  sit in an `.aspect-frame`.
- **Links.** Underlined in running text. Link text makes sense on its own.
  Current page: `aria-current` plus a shape change, never color alone.
- **SVG.** Decorative SVG is `aria-hidden="true" focusable="false"`.
- **ARIA.** Only where no native element works, with a comment saying why.
  No `aria-label` over visible text, except one that repeats it exactly: the
  logo link, where a `<wbr>` splits Chromium's computed name. Below 48rem the
  name is not drawn and the `aria-label` is the link's only name. A toggle with
  `aria-expanded` or `aria-pressed` keeps a constant name; the hero's transport
  control is named for its action, "Pause the hero animation" or "Play the
  hero animation".
- **Media.** No embedded players: an `<iframe>` hides its media from
  `tests/media-alternatives.spec.ts`. A `<video id>` has a captions track
  (1.2.2) and links with `data-media-for="<id>"` and `data-media-alternative`
  of `transcript` (1.2.8), `sign-language` (1.2.6) and `extended-description`
  (1.2.7). An `<audio id>` has a `transcript` link (1.2.1) and
  `data-background-audio-checked` once a person has heard background sound
  stay 20 dB under speech (1.4.7).
- **Forms.** Visible labels with "(required)" in words, `autocomplete` on
  personal fields, `aria-invalid` and `aria-describedby` on errors, a focused
  error summary. `aria-disabled`, never `disabled`, on buttons.
- **Forced colors.** A control bounded only by a shadow has no edge in forced
  colors: give it a border or an opaque fill.
- **Reflow.** Never add horizontal padding to a page container. A display
  heading word over twelve characters takes a soft hyphen.
- **Conflicting needs.** When one group's need works against another's, name
  both groups, choose, and record the choice and its reason in this file. A
  W3C note, opinion here, gives an example:
  [low vision needs](https://www.w3.org/TR/low-vision-needs/), high contrast
  against light sensitivity.
  Choices made:
  - A dark page against a light one: the Theme menu in the header offers
    System, Light and Dark. System, the default, follows the device and is dark
    when the device states no preference; a choice is remembered.
  - High contrast against light sensitivity: text keeps 7:1 in both modes;
    the dark default carries the light-sensitive need.
  - Capitals against dyslexia: uppercase only on headings, labels and
    buttons of a few words, never on running text
    ([why](ARCHITECTURE.md#rejected-findings)).
- **Scripts.** Never hold content back behind a script. What a page says is in
  its HTML; a script only adds to it. Tested for navigation, the About
  cat's name and the homepage hero's still frame
  (`tests/no-script.spec.ts`).
- **Sources.** WCAG 2.2 and the specifications it relies on (HTML, WAI-ARIA,
  CSS) are normative; the Understanding documents are informative W3C
  guidance. Mark any other source cited here, an article, checklist or tool, as
  opinion.
- **Unusual words.** On a functional page, write jargon in plain words. Where
  the term is needed, define it in the sentence of its first use, mark it with
  `<dfn>`, and list it in `tests/unusual-words.spec.ts`.
- **This file.** Update it in the same commit as the change. A gap is removed
  when it has been tested, not when it was fixed in passing.

## 10. Criteria that do not apply

| Criterion                       | Why                                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1.2.x Time-based media          | No video or audio is published; `tests/media-alternatives.spec.ts` fails the first one without its alternatives |
| 2.5.7 Dragging Movements        | Nothing drags                                                                                                   |
| 3.3.7 Redundant Entry           | Nothing is asked twice                                                                                          |
| 3.3.8 Accessible Authentication | No authentication                                                                                               |
