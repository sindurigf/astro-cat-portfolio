/*
 * Hashes every file git would commit, not a hand-kept input list that could
 * miss one, plus the installed lockfile, `.env` files, Node version and
 * COVERAGE. Checks reading the build refuse a stale one.
 */
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  readlinkSync,
} from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { BUILD_DIR } from './build-output.mjs';

const ROOT =
  process.env.CHECK_ROOT ?? fileURLToPath(new URL('..', import.meta.url));
/* Beside the Worker's folders, so it is neither served nor deployed. */
const STAMP = join(ROOT, BUILD_DIR, '.build-fingerprint');
const INSTALLED = 'node_modules/.package-lock.json';
const ENV_FILE = /^\.env(\..+)?$/;
const ENV_VARIABLES = ['COVERAGE'];

const gitFiles = () =>
  execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: ROOT, encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean);

const envFiles = () => readdirSync(ROOT).filter((name) => ENV_FILE.test(name));

/* Unstaged deletions hash as missing; symlinks as their target, like git. */
const hashFile = (hash, path) => {
  hash.update(`${path}\0`);
  const stat = lstatSync(join(ROOT, path), { throwIfNoEntry: false });
  if (stat === undefined) hash.update('missing\0');
  else if (stat.isSymbolicLink()) {
    hash.update(`link:${readlinkSync(join(ROOT, path))}\0`);
  } else hash.update(readFileSync(join(ROOT, path))).update('\0');
};

export const fingerprint = () => {
  const files = [...new Set([...gitFiles(), INSTALLED, ...envFiles()])].sort();
  const hash = createHash('sha256');
  for (const file of files) hashFile(hash, file);
  for (const name of ENV_VARIABLES) {
    hash.update(`${name}=${process.env[name] ?? ''}\0`);
  }
  hash.update(`node=${process.version}\0`);
  return hash.digest('hex');
};

/*
 * Taken at build start so an edit during the build reads as stale. Skipped in
 * Workers Builds (WORKERS_CI=1), whose image does not document git.
 */
export const recordFingerprint = () => {
  let taken = null;
  return {
    name: 'build-fingerprint',
    hooks: {
      'astro:config:setup': async ({ command }) => {
        if (command === 'build' && process.env.WORKERS_CI !== '1') {
          /* A build that fails must not leave the last one's stamp. */
          await rm(STAMP, { force: true });
          taken = fingerprint();
        }
      },
      'astro:build:done': async () => {
        if (taken !== null) await writeFile(STAMP, taken);
      },
    },
  };
};

export const assertBuildCurrent = async (label, buildDir) => {
  if (buildDir !== undefined && !existsSync(buildDir)) {
    console.error(
      `${label}: ${relative(ROOT, buildDir)} does not exist. Run \`npm run build\` ` +
        'first; this check reads the build output.',
    );
    process.exit(1);
  }
  const recorded = existsSync(STAMP) ? await readFile(STAMP, 'utf8') : null;
  if (recorded === fingerprint()) return;
  console.error(
    recorded === null
      ? `${label}: the build has no fingerprint, run npm run build.`
      : `${label}: the build was made from other files or settings than these, run npm run build.`,
  );
  process.exit(1);
};
