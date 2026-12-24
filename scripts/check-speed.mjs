/*
 * The live home page's median Largest Contentful Paint over RUNS Lighthouse
 * mobile loads, against Google's "good" line (https://web.dev/articles/lcp).
 * Timing varies by machine, so it runs weekly and never on a pull request.
 *
 * Usage: node scripts/check-speed.mjs
 * Exit:  0 fast enough, 1 too slow, 2 the check could not run.
 */

import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PLAUSIBLE_ORIGIN } from '../src/lib/analytics.ts';
import { placeholderSiteNotice } from '../src/lib/example-host.ts';
import { SITE_CONFIG } from '../src/site.config.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LIGHTHOUSE = fileURLToPath(
  new URL('../node_modules/lighthouse/cli/index.js', import.meta.url),
);
const RUNS = 5;
const RUN_TIMEOUT_MS = 120_000;
const MAX_REPORT_BYTES = 64 * 1024 * 1024;
export const LCP_LIMIT_MS = 2500;

/** LCP in ms from a Lighthouse JSON report; throws if the load failed. */
export const lcpOf = (report) => {
  const { runtimeError, audits } = report;
  if (runtimeError) {
    throw new Error(
      `Lighthouse could not load the page: ${runtimeError.message}`,
    );
  }
  const lcp = audits?.['largest-contentful-paint']?.numericValue;
  if (!Number.isFinite(lcp)) {
    throw new Error('the Lighthouse report has no Largest Contentful Paint');
  }
  return lcp;
};

/** Middle value of an odd number of values. */
export const median = (values) =>
  values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];

export const isTooSlow = (lcps) => median(lcps) > LCP_LIMIT_MS;

const measure = (url) => {
  const run = spawnSync(
    process.execPath,
    [
      LIGHTHOUSE,
      url,
      '--quiet',
      '--output=json',
      '--only-categories=performance',
      '--no-enable-error-reporting',
      '--chrome-flags=--headless=new',
      /* Keeps these loads out of the visit counts. */
      `--blocked-url-patterns=${PLAUSIBLE_ORIGIN}/*`,
    ],
    {
      cwd: ROOT,
      encoding: 'utf8',
      timeout: RUN_TIMEOUT_MS,
      maxBuffer: MAX_REPORT_BYTES,
    },
  );
  if (run.error) throw run.error;
  try {
    return lcpOf(JSON.parse(run.stdout));
  } catch (cause) {
    throw new Error(`${cause.message}\n${run.stderr}`, { cause });
  }
};

const main = () => {
  const { url: siteUrl } = SITE_CONFIG.site;
  const placeholder = placeholderSiteNotice(siteUrl);
  if (placeholder) throw new Error(placeholder);
  const url = new URL('/', siteUrl).href;
  const lcps = Array.from({ length: RUNS }, (_, index) => {
    const lcp = measure(url);
    console.log(`  load ${index + 1} of ${RUNS}: ${Math.round(lcp)} ms`);
    return lcp;
  });
  const result = `median LCP of ${url} is ${Math.round(median(lcps))} ms, limit ${LCP_LIMIT_MS} ms`;
  if (isTooSlow(lcps)) {
    console.error(
      `Speed: too slow, ${result}. Run it again: a slow runner can cause this.`,
    );
    return 1;
  }
  console.log(`Speed: ${result}.`);
  return 0;
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    process.exitCode = main();
  } catch (error) {
    console.error(`Speed: could not run. ${error.message}`);
    process.exitCode = 2;
  }
}
