import { expect, test } from './test';
import { NO_WEBKIT } from './tags';

/** The burrow gag on the 404 page (src/scripts/wrong-page.ts): decoration only. */
const ROUTE = '/no-such-wrong-page';
const SCENE = '.wrong-page';

test.describe('wrong page gag', () => {
  test.use({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });

  test('plays once, hidden from assistive technology, and is removed after', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    const scene = page.locator(SCENE);
    await expect(scene).toHaveCount(1);
    await expect(scene).toHaveAttribute('aria-hidden', 'true');
    await expect(scene).toHaveCSS('pointer-events', 'none');
    await expect(scene, 'The gag must leave once it ends.').toHaveCount(0, {
      timeout: 8_000,
    });
    await page.waitForTimeout(1_000);
    await expect(scene, 'The gag must not play twice.').toHaveCount(0);
    await expect(page.locator('a[data-follow]')).toBeVisible();
  });

  test('reduced motion plays nothing', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ROUTE);
    await page.waitForTimeout(1_500);
    await expect(page.locator(SCENE)).toHaveCount(0);
  });

  test('reduced motion switched on mid-run removes it at once', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    await expect(page.locator(SCENE)).toHaveCount(1);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator(SCENE)).toHaveCount(0, { timeout: 500 });
  });

  test(
    'the map takes the system colors in forced colors',
    NO_WEBKIT,
    async ({ page }) => {
      await page.emulateMedia({
        forcedColors: 'active',
        reducedMotion: 'no-preference',
      });
      await page.goto(ROUTE);
      const map = page.locator(`${SCENE} svg`);
      await expect(map).toHaveCount(1);
      const optedOut = await map.evaluate((art) =>
        [art, ...art.querySelectorAll('*')]
          .filter((part) => getComputedStyle(part).forcedColorAdjust !== 'auto')
          .map((part) => part.tagName),
      );
      expect(
        optedOut,
        'map parts keep their own colors in forced colors',
      ).toEqual([]);
    },
  );
});
