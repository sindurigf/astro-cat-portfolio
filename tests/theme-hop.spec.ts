import { expect, test, type Page } from './test';

/** The hop on a theme pick (src/scripts/theme-hop-run.ts): decoration only. */
const ROUTE = '/';
const DESKTOP = { width: 1280, height: 800 };

const pickLight = async (page: Page) => {
  await page.locator('.theme-switch[popovertarget="theme-menu"]').click();
  await page.getByRole('radio', { name: 'Light' }).check();
};

test.describe('theme hop', () => {
  test.use({ viewport: DESKTOP, colorScheme: 'dark' });

  test('the theme changes at once and the hopping copy is hidden from assistive technology', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    const cord = page.locator('.theme-cord');
    await page.locator('.theme-switch[popovertarget="theme-menu"]').click();
    await expect(cord, 'The cord must not exist before a pick.').toHaveCount(0);
    await page.getByRole('radio', { name: 'Light' }).check();
    await expect(
      page.locator('html'),
      'The pick must not wait for the hop.',
    ).toHaveAttribute('data-theme', 'light');
    await expect(cord).toHaveAttribute('aria-hidden', 'true');
    await expect(cord).toHaveCSS('pointer-events', 'none');
    const copy = page.locator('.theme-hop');
    await expect(copy).toHaveAttribute('aria-hidden', 'true');
    await expect(copy).toHaveCSS('pointer-events', 'none');
    await expect(copy, 'The copy must leave once the hop ends.').toHaveCount(
      0,
      { timeout: 5_000 },
    );
    await expect(cord, 'The cord must leave once the hop ends.').toHaveCount(0);
    await expect(page.locator('.logo-tile img')).toBeVisible();
  });

  test('reduced motion changes the theme with no hop', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ROUTE);
    await pickLight(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(
      page.locator('.theme-hop'),
      'Reduced motion must not start a hop.',
    ).toHaveCount(0);
    await expect(
      page.locator('.theme-cord'),
      'Reduced motion must not drop the cord.',
    ).toHaveCount(0);
    await expect(page.locator('.logo-tile img')).toBeVisible();
  });
});
