import { expect, test, type Page } from './test';
import { DESKTOP_VIEWPORT, MIN_TARGET } from './wcag';
import { SURPRISE_WORD } from '../src/lib/keyboard-surprises';

/** Keyboard Surprises (src/scripts/keyboard-surprises.ts): a character key shortcut with an off switch, SC 2.1.4. */
const ROUTE = '/';
const FORM_ROUTE = '/contact';
const SWITCH_NAME = 'Keyboard Surprises';
/* ms: long enough for the on-demand script to load and start a run. */
const SETTLE_MS = 600;

const openMenu = async (page: Page) => {
  await page.locator('.theme-switch[popovertarget="theme-menu"]').click();
  await expect(page.locator('#theme-menu')).toBeVisible();
};

const cats = (page: Page) => page.locator('.keyboard-surprise');

test.describe('keyboard surprises', () => {
  test.use({ viewport: DESKTOP_VIEWPORT, colorScheme: 'dark' });

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });

  test('the switch is labelled, on by default, reached by keyboard and remembered', async ({
    page,
  }) => {
    await page.goto(ROUTE);
    await openMenu(page);
    const toggle = page
      .locator('#theme-menu')
      .getByRole('checkbox', { name: SWITCH_NAME });
    await expect(toggle, 'Keyboard Surprises starts on.').toBeChecked();
    await expect(page.getByRole('radio', { name: 'System' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(
      toggle,
      'Tab from the theme radios must reach the switch.',
    ).toBeFocused();
    const row = await page
      .locator('#theme-menu .keyboard-surprises')
      .boundingBox();
    expect(
      row?.height,
      'The switch row is a 44px target.',
    ).toBeGreaterThanOrEqual(MIN_TARGET);
    await page.keyboard.press('Space');
    await expect(toggle).not.toBeChecked();
    await page.reload();
    await expect(
      page.locator('#theme-menu [data-keyboard-surprises]'),
      'The off choice must survive a reload.',
    ).not.toBeChecked();
  });

  test('typing kitty sends a cat and block hidden from assistive technology that take no pointer', async ({
    page,
  }) => {
    await page.goto(ROUTE);
    await page.keyboard.type(SURPRISE_WORD);
    await expect(cats(page).first()).toBeAttached();
    for (const cat of await cats(page).all()) {
      await expect(cat).toHaveAttribute('aria-hidden', 'true');
      await expect(cat).toHaveCSS('pointer-events', 'none');
    }
    await expect(
      cats(page),
      'Every piece must leave once the gag ends.',
    ).toHaveCount(0, { timeout: 6_000 });
  });

  test('with the switch off, typing kitty sends nothing', async ({ page }) => {
    await page.goto(ROUTE);
    await openMenu(page);
    await page
      .locator('#theme-menu')
      .getByRole('checkbox', { name: SWITCH_NAME })
      .uncheck();
    await page.keyboard.press('Escape');
    await page.keyboard.type(SURPRISE_WORD);
    await page.waitForTimeout(SETTLE_MS);
    await expect(
      cats(page),
      'Switched off, the word must do nothing.',
    ).toHaveCount(0);
  });

  test('typing kitty in a form field sends nothing', async ({ page }) => {
    await page.goto(FORM_ROUTE);
    const field = page.locator('main input:not([type="hidden"])').first();
    await field.click();
    await page.keyboard.type(SURPRISE_WORD);
    await expect(field).toHaveValue(SURPRISE_WORD);
    await page.waitForTimeout(SETTLE_MS);
    await expect(
      cats(page),
      'Text typed in a field must not count as the word.',
    ).toHaveCount(0);
  });

  test('nothing starts under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ROUTE);
    await page.keyboard.type(SURPRISE_WORD);
    await page.waitForTimeout(SETTLE_MS);
    await expect(
      cats(page),
      'Reduced motion must not start the cats.',
    ).toHaveCount(0);
  });
});
