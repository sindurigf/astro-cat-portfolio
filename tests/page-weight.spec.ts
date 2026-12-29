import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test, type Page, type Response } from './test';
import { gotoSettled } from './settle';
import { ROUTES } from './routes';
import { CHROMIUM_ONLY } from './tags';
import { COMPRESSED_PAGE_PATHS } from '../src/lib/html-compression';

/* Bytes a phone downloads on a cold load. Neither is ever raised: a page over one is trimmed (ARCHITECTURE.md#page-weight). */
const PAGE_WEIGHT_BUDGET = 235_520;
const PAGE_SCRIPT_BUDGET = 61_440;

/* What the live site's headers add to each response; the preview server sends none of them. */
const RESPONSE_HEADER_BYTES = 1_360;

/* Chrome requests these on the live site; the test browser never does. */
const UNREQUESTED_FILES = ['favicon.ico', 'speculationrules.json'] as const;

/* Headless Chromium estimates no connection speed, so it would load images 2500px ahead; Chrome on 4G loads them 1250px ahead. */
const LAZY_IMAGES_AS_ON_4G =
  '--blink-settings=lazyLoadingImageMarginPx4G=1250,lazyLoadingImageMarginPxUnknown=1250';

const HTML_TYPE = /^text\/html/;
const COMPRESSED_TYPES = /^(?:text|application)\/|\+xml/;
const FIRST_REDIRECT = 300;
const QUIET_MS = 500;

interface Download {
  readonly path: string;
  readonly type: string;
  readonly bytes: number;
}

/** Among pages only COMPRESSED_PAGE_PATHS are gzipped; the rest are sent as they are. */
const isSentCompressed = (path: string, contentType: string): boolean =>
  HTML_TYPE.test(contentType)
    ? COMPRESSED_PAGE_PATHS.has(path)
    : COMPRESSED_TYPES.test(contentType);

const downloadOf = async (response: Response): Promise<Download> => {
  const path = new URL(response.url()).pathname;
  const contentType = response.headers()['content-type'] ?? '';
  const body = await response.body();
  const sent = isSentCompressed(path, contentType) ? gzipSync(body) : body;
  return {
    path,
    type: response.request().resourceType(),
    bytes: sent.length + RESPONSE_HEADER_BYTES,
  };
};

const UNREQUESTED: readonly Download[] = UNREQUESTED_FILES.map((file) => ({
  path: `/${file}`,
  type: 'other',
  bytes: readFileSync(join('public', file)).length + RESPONSE_HEADER_BYTES,
}));

const downloadsOf = async (
  page: Page,
  route: string,
): Promise<readonly Download[]> => {
  const pending: Promise<Download>[] = [];
  /* The live site's cache headers save a second request; the preview server has none. */
  const seen = new Set<string>();
  page.on('response', (response) => {
    if (response.status() >= FIRST_REDIRECT || seen.has(response.url())) return;
    seen.add(response.url());
    pending.push(downloadOf(response));
  });
  /* One cold load: a reload would count every file twice. */
  await gotoSettled(page, route, { webFont: false });
  /* Not `networkidle`: on a slow processor Chromium may never report it. */
  let counted = -1;
  while (counted !== pending.length) {
    counted = pending.length;
    await Promise.all(pending);
    await page.waitForTimeout(QUIET_MS);
  }
  return [...(await Promise.all(pending)), ...UNREQUESTED];
};

const totalOf = (downloads: readonly Download[]): number =>
  downloads.reduce((sum, { bytes }) => sum + bytes, 0);

const listed = (downloads: readonly Download[]): string =>
  [...downloads]
    .sort((a, b) => b.bytes - a.bytes)
    .map(({ path, bytes }) => `  ${path} ${bytes}`)
    .join('\n');

test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  launchOptions: { args: [LAZY_IMAGES_AS_ON_4G] },
});

for (const colorScheme of ['light', 'dark'] as const)
  test.describe(`page weight in ${colorScheme} mode`, CHROMIUM_ONLY, () => {
    test.use({ colorScheme });

    for (const route of ROUTES)
      test(`${route} stays within the page and script budgets`, async ({
        page,
      }) => {
        const downloads = await downloadsOf(page, route);
        const types = new Set(downloads.map(({ type }) => type));
        expect(
          ['document', 'stylesheet', 'script', 'font'].filter(
            (type) => !types.has(type),
          ),
          `${route} never downloaded these, so its weight is undercounted.`,
        ).toEqual([]);

        const scripts = downloads.filter(({ type }) => type === 'script');
        const scriptBytes = totalOf(scripts);
        const pageBytes = totalOf(downloads);
        expect
          .soft(
            scriptBytes,
            `${route} downloads ${scriptBytes} bytes of script, over the ${PAGE_SCRIPT_BUDGET} budget:\n${listed(scripts)}`,
          )
          .toBeLessThanOrEqual(PAGE_SCRIPT_BUDGET);
        expect(
          pageBytes,
          `${route} downloads ${pageBytes} bytes, over the ${PAGE_WEIGHT_BUDGET} budget:\n${listed(downloads)}`,
        ).toBeLessThanOrEqual(PAGE_WEIGHT_BUDGET);
      });
  });
