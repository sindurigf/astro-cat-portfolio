import cloudflareConfig from '../cloudflare.config';
import { expect, test } from './test';
import { NODE } from './tags';

/* `env` holds the database, mailer, rate limit and secret. */
const LIVE_ONLY = ['env', 'triggers', 'domains'];

/* Privacy: a preview is public, so it must not reach stored messages or send mail. */
test.describe('a preview deployment', NODE, () => {
  test('the live settings it must not have are the ones production declares', () => {
    const { worker } = cloudflareConfig({
      mode: 'production',
      isPreview: false,
    });
    expect(Object.keys(worker)).toEqual(expect.arrayContaining(LIVE_ONLY));
  });

  for (const mode of ['production', 'demo', 'test']) {
    test(`has no binding, cron or domain in ${mode} mode`, () => {
      const { worker } = cloudflareConfig({ mode, isPreview: true });
      expect(
        Object.keys(worker).filter((key) => LIVE_ONLY.includes(key)),
        'cloudflare.config.ts gives a public preview live settings.',
      ).toEqual([]);
    });
  }
});
