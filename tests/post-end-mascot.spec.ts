import { expect, test } from './test';
import { gotoSettled } from './settle';

/**
 * The footer mascot on a post waits below the band and pops up once the band
 * shows. Only its accessibility is tested: still under reduced motion, never
 * left hidden, hidden from assistive technology, and out of Let It Fall's way.
 */

const POST = '/blog/sample-post/';
const mascot = '.footer-mascot';

test.describe('the mascot at the end of a post', () => {
  test('under reduced motion it never leaves its place', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await gotoSettled(page, POST);
    const r = page.locator(mascot);
    await expect(
      r,
      'the mascot is tucked away under reduced motion',
    ).not.toHaveAttribute('data-tucked');
    await page.locator('.footer-name').scrollIntoViewIfNeeded();
    expect(
      await r.evaluate((el) => el.getAnimations().length),
      'the mascot moves under reduced motion',
    ).toBe(0);
  });

  test('it is back in place, with an empty alt, once the band shows', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await gotoSettled(page, POST);
    const r = page.locator(mascot);
    await expect(r).toHaveAttribute('alt', '');
    await page.locator('.footer-name').scrollIntoViewIfNeeded();
    await expect(
      r,
      'the mascot stays hidden after the band shows',
    ).not.toHaveAttribute('data-tucked');
    await expect
      .poll(() => r.evaluate((el) => el.getAnimations().length), {
        message: 'the mascot is still moving long after the band showed',
      })
      .toBe(0);
  });

  test('Let It Fall still takes the mascot before the band shows', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await gotoSettled(page, POST);
    const button = page.locator('[data-let-it-fall]');
    await button.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await button.click();
    await expect(
      page.locator(mascot),
      'the mascot stays tucked while the page falls',
    ).not.toHaveAttribute('data-tucked');
    await expect(button, 'Let It Fall lost focus').toBeFocused();
  });
});
