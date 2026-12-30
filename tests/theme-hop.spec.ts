import { THEME_STORAGE_KEY } from '../src/lib/theme';
import { expect, test, type Page } from './test';

/** The hop on a theme pick (src/scripts/theme-hop-run.ts): decoration only. */
const ROUTE = '/';
const DESKTOP = { width: 1280, height: 800 };
/* light-mode.css keys on `.light`, which the hold keeps back; data-theme changes at once. */
const LIGHT = /\blight\b/;

const pickLight = async (page: Page) => {
  await page.locator('.theme-switch[popovertarget="theme-menu"]').click();
  await page.getByRole('radio', { name: 'Light' }).check();
};

test.describe('theme hop', () => {
  test.use({ viewport: DESKTOP, colorScheme: 'dark' });

  test('a pick changes the theme and the hopping copy is hidden from assistive technology', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    const cord = page.locator('.theme-cord');
    await page.locator('.theme-switch[popovertarget="theme-menu"]').click();
    await expect(cord, 'The cord must not exist before a pick.').toHaveCount(0);
    const light = page.getByRole('radio', { name: 'Light' });
    await light.check();
    await expect(
      page.getByRole('radio', { name: 'Light', includeHidden: true }),
      'The radio must take the pick at once.',
    ).toBeChecked();
    expect(
      await page.evaluate(
        (key) => localStorage.getItem(key),
        THEME_STORAGE_KEY,
      ),
      'The pick must be stored at once.',
    ).toBe('light');
    await expect(cord).toHaveCount(1);
    await expect(page.locator('html')).toHaveClass(LIGHT);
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

  test('a pick on the label text changes the theme', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    await page.locator('.theme-switch[popovertarget="theme-menu"]').click();
    await page
      .locator('#theme-menu label')
      .filter({ hasText: 'Light' })
      .click();
    await expect(
      page.locator('html'),
      'A click on the label text must change the theme.',
    ).toHaveClass(LIGHT);
  });

  test('a second pick during the wait applies its theme at once', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    await pickLight(page);
    await page.locator('.theme-switch[popovertarget="theme-menu"]').click();
    await page.getByRole('radio', { name: 'Dark' }).check();
    await expect(
      page.locator('html'),
      'A second pick must not wait for the cord.',
    ).not.toHaveClass(LIGHT, { timeout: 500 });
  });

  test('reduced motion changes the theme at once with no hop', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ROUTE);
    await pickLight(page);
    expect(
      await page.locator('html').getAttribute('data-theme'),
      'Reduced motion must apply the theme at once.',
    ).toBe('light');
    await expect(
      page.locator('html'),
      'Reduced motion must not hold the theme for a hop.',
    ).toHaveClass(LIGHT, { timeout: 500 });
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
