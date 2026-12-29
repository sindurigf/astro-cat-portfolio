import { expect, test, type Page } from './test';
import { gotoSettled } from './settle';
import { ROUTES } from './routes';
import { LAYOUT_SHIFT, layoutShiftOf } from './layout-shift';
import { CHROMIUM_ONLY } from './tags';

/*
 * Only measures that are machine-independent: load time depends on the runner,
 * so it is checked with Lighthouse on the live site (docs/DEPLOYMENT.md).
 */

test.describe('layout stability', CHROMIUM_ONLY, () => {
  for (const route of ROUTES) {
    /* Zero, not Lighthouse's 0.1: every route measures 0. */
    test(`${route} does not shift while it loads`, async ({ page }) => {
      await page.addInitScript(LAYOUT_SHIFT);
      /* The cold load is the one measured, not a warm reload. */
      await gotoSettled(page, route, { webFont: false });
      /* Chromium measures a shift between painted frames; headless can settle before its first paint. */
      await page.waitForFunction(
        () => performance.getEntriesByName('first-contentful-paint').length > 0,
      );

      const { shift, sources } = await layoutShiftOf(page);
      expect(
        shift,
        `${route} shifted its layout while loading (value, element, x,y,w,h before -> after):\n${sources.join('\n')}`,
      ).toBe(0);
    });
  }

  /* The 404 page's script fills in the page a mistyped address meant, after first paint. */
  /* A short title and one long enough to need the clamp at a phone width. */
  const MISTYPED = [
    '/blgo/how-i-get-to-know-a-new-ilsand',
    '/blog/sample-tlak',
  ];
  for (const [address, width] of MISTYPED.flatMap((typo) =>
    [390, 768, 1024, 1280].map((w) => [typo, w] as const),
  )) {
    test(`the 404 page for ${address} does not shift at ${width}px`, async ({
      page,
      browser,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(LAYOUT_SHIFT);
      await page.goto(address, { waitUntil: 'networkidle' });
      await page.waitForFunction(
        () => performance.getEntriesByName('first-contentful-paint').length > 0,
      );

      const { shift, sources } = await layoutShiftOf(page);
      expect(
        shift,
        `${address} shifted its layout while loading at ${width}px:\n${sources.join('\n')}`,
      ).toBe(0);

      /* Below the fold a shift scores 0, so the label and title sizes are compared with the page without the script. */
      const followBox = (on: Page) =>
        on.locator('a[data-follow], [data-follow-title]').evaluateAll((parts) =>
          parts.map((part) => {
            const { width: w, height: h } = part.getBoundingClientRect();
            return { w, h };
          }),
        );
      const before = await browser.newContext({
        javaScriptEnabled: false,
        viewport: { width, height: 900 },
      });
      const still = await before.newPage();
      await still.goto(address);
      expect(
        await followBox(page),
        'Follow Me or the title under it changed size once the script named its page',
      ).toEqual(await followBox(still));
      await before.close();
    });
  }
});
