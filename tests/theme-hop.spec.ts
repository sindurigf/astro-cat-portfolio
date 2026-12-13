import { THEME_STORAGE_KEY } from '../src/lib/theme';
import { expect, test, type Page } from './test';

/** The hop on a theme pick (src/scripts/theme-hop-run.ts): decoration only. */
const ROUTE = '/';
const DESKTOP = { width: 1280, height: 800 };
/* px of cord at the bottom of the pull: CORD_LENGTH plus PULL_DEPTH in theme-hop-run.ts. */
const PULLED_CORD = 70;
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
      const frames: { cord: number; theme?: string }[] = [];
      (window as unknown as { cordFrames: typeof frames }).cordFrames = frames;
      const sample = () => {
        const cord = document.querySelector('.theme-cord');
        if (cord)
          frames.push({
            cord: cord.getBoundingClientRect().height,
            theme: document.documentElement.dataset.theme,
          });
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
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
    const frames = await page.evaluate(
      () =>
        (
          window as unknown as {
            cordFrames: { cord: number; theme?: string }[];
          }
        ).cordFrames,
    );
    const atBottom = ({ cord }: { cord: number }) =>
      cord >= PULLED_CORD - CORD_TOLERANCE;
    const bottom = frames.findIndex(atBottom);
    expect(bottom, 'The cord must reach its lowest point.').toBeGreaterThan(0);
    const release =
      bottom + frames.slice(bottom).findIndex((f) => !atBottom(f));
    expect(
      frames.slice(0, bottom + 1).every(({ theme }) => theme === 'dark'),
      'The old theme must hold until the pull bottoms out.',
    ).toBe(true);
    expect(
      frames
        .slice(release, release + 2)
        .every(({ theme }) => theme === 'light'),
      'The new theme must show right after the pull bottoms out.',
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
    ).toHaveAttribute('data-theme', 'dark');
    await expect(
      page.locator('.theme-cord'),
      'The hop must not run before its script loads.',
    ).toHaveCount(0);
    release();
    await expect(page.locator('.theme-cord')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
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
