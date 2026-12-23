/*
 * No npm advisory of any severity, dev packages included, outside
 * AUDIT_EXCEPTIONS. Needs the network, so it is not part of `npm run check`.
 */

import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AUDIT_EXCEPTIONS } from './check-allow-lists.mjs';

const ROOT =
  process.env.CHECK_ROOT ?? fileURLToPath(new URL('..', import.meta.url));
const AUDIT_ARGS = ['audit', '--json', '--package-lock-only', '--include=dev'];
const AUDIT_TIMEOUT_MS = 120_000;

const advisoriesIn = (report) => {
  if (!report?.vulnerabilities) {
    throw new Error(
      `npm audit returned no report: ${report?.message ?? JSON.stringify(report)}`,
    );
  }
  const packages = Object.values(report.vulnerabilities);
  const advisories = packages
    .flatMap(({ via }) => via)
    .filter((cause) => typeof cause === 'object')
    .map(({ name, url, severity, title }) => ({
      key: `${url.split('/').at(-1)} ${name}`,
      url,
      severity,
      title,
    }));
  if (packages.length > 0 && advisories.length === 0) {
    throw new Error('npm audit lists vulnerable packages but no advisory');
  }
  return advisories;
};

/** Failures for a parsed `npm audit --json` report; throws if it is not one. */
export const auditFailures = (report, exceptions = AUDIT_EXCEPTIONS) => {
  const advisories = advisoriesIn(report);
  const found = new Set(advisories.map(({ key }) => key));
  return [
    ...advisories
      .filter(({ key }) => !exceptions.has(key))
      .map(
        ({ key, severity, title, url }) =>
          `${key}  ${severity}: ${title}\n    ${url}`,
      ),
    ...[...exceptions.keys()]
      .filter((key) => !found.has(key))
      .map(
        (key) =>
          `${key}  no longer reported; remove it from AUDIT_EXCEPTIONS in scripts/check-allow-lists.mjs.`,
      ),
  ];
};

const readReport = () => {
  const run = spawnSync('npm', AUDIT_ARGS, {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: AUDIT_TIMEOUT_MS,
  });
  if (run.error) throw run.error;
  try {
    return JSON.parse(run.stdout);
  } catch (cause) {
    throw new Error(`npm audit printed no JSON: ${run.stderr}`, { cause });
  }
};

const main = () => {
  const failures = auditFailures(readReport());
  if (failures.length > 0) {
    console.error(`Audit: ${failures.length} to fix\n`);
    for (const failure of failures) console.error(`  ${failure}`);
    return 1;
  }
  console.log(
    `Audit: no advisory outside the ${AUDIT_EXCEPTIONS.size} accepted.`,
  );
  return 0;
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    process.exitCode = main();
  } catch (error) {
    console.error(`Audit: could not run. ${error.message}`);
    process.exitCode = 1;
  }
}
