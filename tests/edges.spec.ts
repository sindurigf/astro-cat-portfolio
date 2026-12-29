import { expect, test, type Page } from './test';
import { gotoSettled } from './settle';
import { NON_TEXT, PAGE_HELPERS } from './contrast';

/*
 * One edge role per ground (docs/STYLEGUIDE.md, Borders): SC 1.4.11 for
 * controls on the page and on a gold fill; a card is a block whose fill, edge or
 * throw reads against the page.
 */
const ROUTE = '/';
const PLAIN_CARD =
  'main .card:not(.card-solid):not(.surface-gold):not(.surface-gold *)';
const PAGE_CONTROL = 'main a.btn-secondary';
/* Solid header controls, delimited by their edge or their fill against the header bar, or the menu's page ground (read while closed). */
const SOLID_CONTROLS = [
  'header .header-actions > div > .nav-cta',
  'header .theme-switch',
  '.mobile-menu-dialog .nav-cta',
];
const FOOTER_TILE = 'footer .footer-sticker';

interface Edges {
  cardEdgeRatio: number | null;
  cardFillRatio: number | null;
  cardThrowRatio: number | null;
  controlRatio: number | null;
  fillEdgeRatios: Record<string, number | null>;
  tileFillRatio: number | null;
}

const readEdges = (page: Page): Promise<Edges> =>
  page.evaluate(`(() => {
    ${PAGE_HELPERS}
    const card = document.querySelector(${JSON.stringify(PLAIN_CARD)});
    const control = document.querySelector(${JSON.stringify(PAGE_CONTROL)});
    if (!card || !control) throw new Error('the home page has no plain card or page control');
    const cardStyle = getComputedStyle(card);
    const edge = parse(cardStyle.borderTopColor);
    const cardGround = effectiveBackground(card.parentElement);
    const fill = parse(cardStyle.backgroundColor);
    const controlStyle = getComputedStyle(control);
    const controlEdge = parseFloat(controlStyle.borderTopWidth) >= 1 ? parse(controlStyle.borderTopColor) : null;
    const controlFill = parse(controlStyle.backgroundColor);
    const controlGround = effectiveBackground(control.parentElement);
    const fillEdgeRatios = {};
    for (const selector of ${JSON.stringify(SOLID_CONTROLS)}) {
      const element = document.querySelector(selector);
      const style = element && getComputedStyle(element);
      const dialog = element && element.closest('dialog');
      const ground = dialog ? parse(getComputedStyle(dialog).backgroundColor) : element && effectiveBackground(element.parentElement);
      const rim = style && parse(style.borderTopColor);
      const fill = style && parse(style.backgroundColor);
      fillEdgeRatios[selector] = ground && rim
        ? Math.max(ratio(over(rim, ground), ground), fill && fill.a === 1 ? ratio(fill, ground) : 0)
        : null;
    }
    const tile = document.querySelector(${JSON.stringify(FOOTER_TILE)});
    const tileStyle = tile && getComputedStyle(tile);
    const tileFill = tileStyle && parse(tileStyle.backgroundColor);
    const tileGround = tile && effectiveBackground(tile.parentElement);
    return {
      tileFillRatio: tileFill && tileGround ? ratio(tileFill, tileGround) : null,
      cardEdgeRatio: edge && cardGround ? ratio(over(edge, cardGround), cardGround) : null,
      cardFillRatio: fill && cardGround ? ratio(fill, cardGround) : null,
      cardThrowRatio: cardGround ? throwRatio(card, cardGround) : null,
      /* A control is delimited by a drawn edge or by its own fill, whichever reads (SC 1.4.11). */
      controlRatio: controlGround
        ? Math.max(
            controlEdge ? ratio(over(controlEdge, controlGround), controlGround) : 0,
            controlFill && controlFill.a === 1 ? ratio(controlFill, controlGround) : 0,
          )
        : null,
      fillEdgeRatios,
    };
  })()`) as Promise<Edges>;

const expectFillEdges = (edges: Edges): void => {
  for (const [selector, value] of Object.entries(edges.fillEdgeRatios)) {
    expect(
      value,
      `${selector}'s edge or fill should reach ${NON_TEXT}:1 against the bar it sits on`,
    ).toBeGreaterThanOrEqual(NON_TEXT);
  }
};

for (const colorScheme of ['dark', 'light'] as const) {
  test.describe(`${colorScheme} mode edges`, () => {
    test.use({ colorScheme });

    test(`a card, page and gold controls and a footer tile each reach ${NON_TEXT}:1 against their ground`, async ({
      page,
    }) => {
      await gotoSettled(page, ROUTE);
      const edges = await readEdges(page);
      expect(
        Math.max(
          edges.cardFillRatio ?? 1,
          edges.cardEdgeRatio ?? 1,
          edges.cardThrowRatio ?? 1,
        ),
        `a card's fill, edge or throw should reach ${NON_TEXT}:1 against the page`,
      ).toBeGreaterThanOrEqual(NON_TEXT);
      expect(
        edges.controlRatio,
        `a control on the page should have an edge or fill of at least ${NON_TEXT}:1`,
      ).toBeGreaterThanOrEqual(NON_TEXT);
      expectFillEdges(edges);
      expect(
        edges.tileFillRatio,
        `a footer tile's fill should reach ${NON_TEXT}:1 against the footer`,
      ).toBeGreaterThanOrEqual(NON_TEXT);
    });
  });
}
