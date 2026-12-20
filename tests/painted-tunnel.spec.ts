import { expect, test, type Page } from './test';
import { DESKTOP_VIEWPORT } from './wcag';

/**
 * Painted Tunnel (src/scripts/painted-tunnel.ts): decoration on the footer's
 * name band. Only function and accessibility are tested, never the motion.
 */
const ROUTE = '/career/';
const POST = '/blog/how-i-get-to-know-a-new-island/';
/* ms: longer than the 4.5s run. */
const RUN_MS = 6000;
/* ms: long enough for the load and the first frame of a run that would start. */
const START_MS = 1500;

const gag = (page: Page) => page.locator('.painted-tunnel');
const showBand = (page: Page) =>
  page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));

test.describe('painted tunnel', () => {
  test.use({ viewport: DESKTOP_VIEWPORT, colorScheme: 'dark' });

  test('plays when the band shows, hidden from assistive technology, with no pointer, and is removed after', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    await expect(gag(page), 'Nothing plays before the band shows.').toHaveCount(
      0,
    );
    await showBand(page);
    await expect(gag(page), 'The run starts once the band shows.').toHaveCount(
      1,
    );
    await expect(gag(page)).toHaveAttribute('aria-hidden', 'true');
    await expect(gag(page)).toHaveCSS('pointer-events', 'none');
    await expect(gag(page), 'Every part is removed after the run.').toHaveCount(
      0,
      { timeout: RUN_MS },
    );
  });

  test('plays once a page view', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    await showBand(page);
    await expect(gag(page)).toHaveCount(1);
    await expect(gag(page)).toHaveCount(0, { timeout: RUN_MS });
    await page.evaluate(() => scrollTo(0, 0));
    await showBand(page);
    await page.waitForTimeout(START_MS);
    await expect(
      gag(page),
      'Showing the band again on the same page plays nothing.',
    ).toHaveCount(0);
  });

  test('nothing plays under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ROUTE);
    await showBand(page);
    await page.waitForTimeout(START_MS);
    await expect(gag(page)).toHaveCount(0);
  });

  test('reduced motion switched on mid-run removes it at once', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    await showBand(page);
    await expect(gag(page)).toHaveCount(1);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(gag(page)).toHaveCount(0);
  });

  for (const route of [POST])
    test(`${route} has no trigger, where another toy plays on the band`, async ({
      page,
    }) => {
      await page.goto(route);
      await expect(page.locator('[data-on-view]')).toHaveCount(0);
    });
});
