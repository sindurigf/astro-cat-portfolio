import { THEME_STORAGE_KEY } from '../src/lib/theme';
import { expect, test, type Page } from './test';

/** The hop on a theme pick (src/scripts/theme-hop-run.ts): decoration only. */
const ROUTE = '/';
const DESKTOP = { width: 1280, height: 800 };
/* px between the mascot's top and the cord's end while it holds the knob. */
const KNOB_TOLERANCE = 4;

const pickLight = async (page: Page) => {
  await page.locator('.theme-switch[popovertarget="theme-menu"]').click();
  await page.getByRole('radio', { name: 'Light' }).check();
};

test.describe('theme hop', () => {
  test.use({ viewport: DESKTOP, colorScheme: 'dark' });

  test('the theme changes on the cord pull and the hopping copy is hidden from assistive technology', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    await page.evaluate(() => {
      /* theme-switch.ts paints the pick and the hop puts the old theme back in the same task; the last swap is the one shown. */
      const observer = new MutationObserver((records) => {
        if (
          document.documentElement.dataset.theme !== 'light' ||
          records.at(-1)?.oldValue === 'light'
        )
          return;
        const mascot = document.querySelector('.theme-hop');
        const cord = document.querySelector('.theme-cord');
        (window as unknown as { gapAtSwap: number | null }).gapAtSwap =
          mascot && cord
            ? Math.abs(
                mascot.getBoundingClientRect().top -
                  cord.getBoundingClientRect().bottom,
              )
            : null;
      });
      observer.observe(document.documentElement, {
        attributeFilter: ['data-theme'],
        attributeOldValue: true,
      });
    });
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
    await expect(
      page.locator('html'),
      'The old theme must hold until the cord is pulled.',
    ).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const gapAtSwap = await page.evaluate(
      () => (window as unknown as { gapAtSwap: number | null }).gapAtSwap,
    );
    expect(
      gapAtSwap,
      'The theme must change while the mascot holds the cord knob.',
    ).not.toBeNull();
    expect(gapAtSwap!).toBeLessThanOrEqual(KNOB_TOLERANCE);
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
    ).toHaveAttribute('data-theme', 'dark', { timeout: 500 });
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
