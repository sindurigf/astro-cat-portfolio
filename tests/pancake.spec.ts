import { expect, test } from './test';

/** The pancake on /contact/sent/ (src/scripts/pancake-run.ts): decoration only. */
const SENT = '/contact/sent/';
const DESKTOP = { width: 1280, height: 800 };
const RUN_MS = 2600;

test.describe('pancake', () => {
  test.use({ viewport: DESKTOP, colorScheme: 'dark' });

  test('the copies are hidden from assistive technology, take no pointer and are removed after', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(SENT);
    const parts = page.locator('.pancake');
    await expect(parts).toHaveCount(2);
    for (const part of await parts.all()) {
      await expect(part).toHaveAttribute('aria-hidden', 'true');
      await expect(part).toHaveCSS('pointer-events', 'none');
      expect(
        await part.evaluate((element: HTMLElement) => element.inert),
        'A copy must not be focusable.',
      ).toBe(true);
    }
    await expect(
      page.getByRole('button', { name: 'Send Message' }),
      'The copy of the button must not be exposed as a button.',
    ).toHaveCount(0);
    await expect(
      parts,
      'Every copy must be removed after the run.',
    ).toHaveCount(0, { timeout: RUN_MS * 2 });
  });

  test('nothing plays under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(SENT);
    await page.waitForLoadState('load');
    await expect(page.locator('.pancake')).toHaveCount(0);
  });

  test('reduced motion switched on mid-run removes the copies at once', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(SENT);
    await expect(page.locator('.pancake')).toHaveCount(2);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.pancake')).toHaveCount(0, { timeout: 500 });
  });

  test('a stubbed successful send reaches the sent page and plays once, never on the form', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    /* WebKit cannot fulfill a redirect status, so the stub answers with the sent page itself. */
    await page.route('**/contact/send/', async (route) =>
      route.fulfill({ response: await page.request.get(SENT) }),
    );
    await page.goto('/contact/');
    await page.getByLabel('Name').fill('Test');
    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Message').fill('A test message.');
    await expect(
      page.locator('.pancake'),
      'The form page must never play the gag.',
    ).toHaveCount(0);
    await page.getByRole('button', { name: 'Send Message' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Message Sent' }),
    ).toBeVisible();
    await expect(page.locator('.pancake')).toHaveCount(2);
    await expect(page.locator('.pancake')).toHaveCount(0, {
      timeout: RUN_MS * 2,
    });
  });
});
