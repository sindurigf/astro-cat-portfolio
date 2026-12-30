import { expect, test, type Page } from './test';
import { gotoSettled } from './settle';
import { ROUTES } from './routes';
import { NON_TEXT, PAGE_HELPERS } from './contrast';
import { DESKTOP_VIEWPORT, PHONE_VIEWPORT } from './wcag';

/*
 * A drawn edge must read against the ground it sits on (SC 1.4.11), unless
 * its own fill already does. A transparent edge is a choice, not a lost one, and
 * so is a page-colored one on a block whose throw reads or around a photo:
 * the photo is content and its frame marks nothing.
 */
const SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const;

const FRAMES_PHOTO = `const page = parse(getComputedStyle(document.body).backgroundColor);
    const framesPhoto = (element, edge) =>
      element.querySelector(':scope > img, :scope > picture') !== null &&
      ratio(edge, page) === 1;`;

const lostEdges = (page: Page): Promise<string[]> =>
  page.evaluate(`(() => {
    ${PAGE_HELPERS}
    const NON_TEXT = ${NON_TEXT};
    const SIDES = ${JSON.stringify(SIDES)};
    ${FRAMES_PHOTO}
    const out = [];
    for (const element of document.querySelectorAll('body *')) {
      const style = getComputedStyle(element);
      if (style.visibility !== 'visible' || style.display === 'contents') continue;
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      const ground = compositeBackground(element.parentElement, box);
      if (!ground) continue;
      const fill = parse(style.backgroundColor);
      if (fill && fill.a === 1 && ratio(fill, ground) >= NON_TEXT) continue;
      const lost = SIDES.filter((side) => {
        if (['none', 'hidden'].includes(style['border' + side + 'Style'])) return false;
        if (parseFloat(style['border' + side + 'Width']) <= 0) return false;
        const edge = parse(style['border' + side + 'Color']);
        if (!edge || edge.a === 0) return false;
        if (framesPhoto(element, edge)) return false;
        const drawn = ratio(over(edge, ground), ground);
        if (drawn === 1 && throwRatio(element, ground) >= NON_TEXT) return false;
        return drawn < NON_TEXT;
      });
      if (lost.length === 0) continue;
      const edge = parse(style['border' + lost[0] + 'Color']);
      out.push(
        describe(element) + ' ' + lost.join('/').toLowerCase() + ': ' +
          ratio(over(edge, ground), ground).toFixed(2) + ' on ' + style.backgroundColor,
      );
    }
    return out;
  })()`) as Promise<string[]>;

/* Where the fill does not reach 3:1 on its ground, an edge painted the fill's own color draws no boundary at all. */
const edgesHiddenInFill = (page: Page): Promise<string[]> =>
  page.evaluate(`(() => {
    ${PAGE_HELPERS}
    const NON_TEXT = ${NON_TEXT};
    const SIDES = ${JSON.stringify(SIDES)};
    ${FRAMES_PHOTO}
    const out = [];
    for (const element of document.querySelectorAll('body *')) {
      const style = getComputedStyle(element);
      if (style.visibility !== 'visible' || style.display === 'contents') continue;
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      const fill = parse(style.backgroundColor);
      if (!fill || fill.a !== 1) continue;
      const ground = compositeBackground(element.parentElement, box);
      if (!ground || ratio(fill, ground) >= NON_TEXT) continue;
      const hidden = SIDES.filter((side) => {
        if (['none', 'hidden'].includes(style['border' + side + 'Style'])) return false;
        if (parseFloat(style['border' + side + 'Width']) <= 0) return false;
        const edge = parse(style['border' + side + 'Color']);
        if (!edge || edge.a === 0) return false;
        if (framesPhoto(element, edge)) return false;
        const painted = over(edge, fill);
        return painted.r === fill.r && painted.g === fill.g && painted.b === fill.b;
      });
      if (hidden.length === 0) continue;
      out.push(describe(element) + ' ' + hidden.join('/').toLowerCase() + ' on ' + style.backgroundColor);
    }
    return out;
  })()`) as Promise<string[]>;

for (const colorScheme of ['dark', 'light'] as const) {
  for (const viewport of [PHONE_VIEWPORT, DESKTOP_VIEWPORT]) {
    test.describe(`drawn edges read in ${colorScheme} mode at ${viewport.width}px`, () => {
      test.use({ colorScheme, viewport });

      for (const route of ROUTES) {
        test(route, async ({ page }) => {
          await gotoSettled(page, route);
          /* Open every fold in <main>, so the edges inside them are measured on their own ground. */
          await page.evaluate(() => {
            for (const fold of document.querySelectorAll('main details')) {
              (fold as HTMLDetailsElement).open = true;
            }
          });
          expect(
            await lostEdges(page),
            `edges under ${NON_TEXT}:1 against their ground, on an element whose fill does not reach it either`,
          ).toEqual([]);
          expect(
            await edgesHiddenInFill(page),
            'edges painted the same color as the fill they enclose',
          ).toEqual([]);
        });
      }

      test('a hovered menu link keeps an edge or fill that reads', async ({
        page,
      }) => {
        await gotoSettled(page, '/about/');
        const phone = viewport === PHONE_VIEWPORT;
        if (phone) await page.getByRole('button', { name: 'Menu' }).click();
        const menu = phone
          ? page.getByRole('dialog', { name: 'Menu' })
          : page.getByRole('banner');
        await menu.getByRole('link', { name: 'Blog' }).hover();
        await expect
          .poll(() => lostEdges(page), {
            message: `a hovered link's edge and fill are both under ${NON_TEXT}:1 against the ground`,
          })
          .toEqual([]);
      });

      /* An invalid field keeps the card's fill, so its edge alone marks the field. */
      test('/contact/ with every field invalid', async ({ page }) => {
        await gotoSettled(page, '/contact/');
        const invalid = await page.evaluate(() => {
          const fields = document.querySelectorAll('.field-control');
          for (const field of fields)
            field.setAttribute('aria-invalid', 'true');
          return fields.length;
        });
        expect(invalid, '/contact/ has no form fields').toBeGreaterThan(0);
        expect(
          await lostEdges(page),
          `invalid field edges under ${NON_TEXT}:1 against their ground`,
        ).toEqual([]);
      });
    });
  }
}
