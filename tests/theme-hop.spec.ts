import { THEME_STORAGE_KEY } from '../src/lib/theme';
import { expect, test, type Page } from './test';

/** The hop on a theme pick (src/scripts/theme-hop-run.ts): decoration only. */
const ROUTE = '/';
const DESKTOP = { width: 1280, height: 800 };
/* px of cord at the bottom of the pull: CORD_LENGTH plus PULL_DEPTH in theme-hop-run.ts. */
const PULLED_CORD = 70;
/* light-mode.css keys on `.light`, which the hold keeps back; data-theme changes at once. */
const LIGHT = /\blight\b/;
const CORD_TOLERANCE = 1;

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
      const root = document.documentElement;
      const record = {
        frames: [] as boolean[],
        swap: null as { cord: number; frame: number } | null,
      };
      (window as unknown as { pullRecord: typeof record }).pullRecord = record;
      const sample = () => {
        if (document.querySelector('.theme-cord'))
          record.frames.push(root.classList.contains('light'));
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
      new MutationObserver(() => {
        const cord = document.querySelector('.theme-cord');
        if (record.swap || !cord || !root.classList.contains('light')) return;
        record.swap = {
          cord: cord.getBoundingClientRect().height,
          frame: record.frames.length,
        };
      }).observe(root, { attributeFilter: ['class'] });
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
    ).not.toHaveClass(LIGHT);
    await expect(page.locator('html')).toHaveClass(LIGHT);
    const { frames, swap } = await page.evaluate(
      () =>
        (
          window as unknown as {
            pullRecord: {
              frames: boolean[];
              swap: { cord: number; frame: number } | null;
            };
          }
        ).pullRecord,
    );
    expect(
      swap,
      'The theme must change while the cord is down.',
    ).not.toBeNull();
    expect(
      swap!.cord,
      'The theme must change only once the pull bottoms out.',
    ).toBeGreaterThanOrEqual(PULLED_CORD - CORD_TOLERANCE);
    expect(
      frames.slice(0, swap!.frame).every((light) => !light),
      'The old theme must hold until the pull bottoms out.',
    ).toBe(true);
    expect(
      frames.slice(swap!.frame).every((light) => light),
      'The new theme must show from the pull onward.',
    ).toBe(true);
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

  test('a pick on the label text holds the theme until the cord is pulled', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(ROUTE);
    await page.evaluate(() => {
      const root = document.documentElement;
      new MutationObserver(() => {
        if (!root.classList.contains('light')) return;
        const cord = document.querySelector('.theme-cord');
        (window as unknown as { swapCord: number }).swapCord = cord
          ? cord.getBoundingClientRect().height
          : -1;
      }).observe(root, { attributeFilter: ['class'] });
    });
    await page.locator('.theme-switch[popovertarget="theme-menu"]').click();
    await page
      .locator('#theme-menu label')
      .filter({ hasText: 'Light' })
      .click();
    await expect(page.locator('html')).toHaveClass(LIGHT);
    expect(
      await page.evaluate(
        () => (window as unknown as { swapCord: number }).swapCord,
      ),
      'A label click must not show the theme before the pull bottoms out.',
    ).toBeGreaterThanOrEqual(PULLED_CORD - CORD_TOLERANCE);
  });

  test('a pick while the hop script loads keeps the old theme until the pull', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    let release = () => {};
    const loaded = new Promise<void>((done) => (release = done));
    await page.route('**/theme-hop-run*', async (route) => {
      await loaded;
      await route.continue();
    });
    await page.goto(ROUTE);
    await pickLight(page);
    await expect(
      page.locator('html'),
      'A pick must wait for the loading hop.',
    ).not.toHaveClass(LIGHT);
    await expect(
      page.locator('.theme-cord'),
      'The hop must not run before its script loads.',
    ).toHaveCount(0);
    release();
    await expect(page.locator('.theme-cord')).toHaveCount(1);
    await expect(page.locator('html')).toHaveClass(LIGHT);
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
