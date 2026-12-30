import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createTestServer, type TestServer } from '@cloudflare/test-server';
import { bindings } from 'cf/config';
import { BUILD_DIR, CLIENT_DIR, WORKER_DIR } from '../scripts/build-output.mjs';
import { expect, test } from './test';
import { NOTIFY_TO } from '../playwright.worker.config';
import { RESEND_AFTER_MS } from '../src/lib/contact-resend';
import { retentionCutoff } from '../src/lib/contact-retention';
import { DAY_MS } from '../src/lib/time';
import type { D1Database } from '../src/lib/contact-env';
import { CONTACT_FORM_ON } from '../src/lib/contact';

/**
 * src/worker.ts as built, run in workerd with chosen bindings, so a sweep can
 * fail and a binding can be missing; the preview server always has them all.
 */

const WORKER_CONFIG = join(WORKER_DIR, 'worker.config.json');

interface WorkerConfig {
  assets?: unknown;
  triggers: { schedule: string }[];
  env: Record<string, unknown>;
}

const readConfig = (path: string): WorkerConfig =>
  JSON.parse(readFileSync(path, 'utf8'));

/**
 * A copy of the build whose Worker lacks `missing`: the test server replaces a
 * declared binding but cannot remove one. Served files stay behind.
 */
const buildWithout = (...missing: string[]): string => {
  const projectDir = test.info().outputPath('project');
  cpSync(BUILD_DIR, join(projectDir, BUILD_DIR), {
    recursive: true,
    filter: (source) => resolve(source) !== resolve(CLIENT_DIR),
  });
  const path = join(projectDir, WORKER_CONFIG);
  const { assets: _, ...config } = readConfig(path);
  const env = Object.fromEntries(
    Object.entries(config.env).filter(([name]) => !missing.includes(name)),
  );
  writeFileSync(path, JSON.stringify({ ...config, env }));
  return projectDir;
};

const SWEEP_BLOCKED = 'sweep blocked';

/* With `contact.form: 'none'` the cron job returns at once, needing no database. */
const formOnOrOff = <T>(on: T, off: T): T => (CONTACT_FORM_ON ? on : off);

const servers: TestServer[] = [];

const start = async (projectDir: string): Promise<TestServer> => {
  const server = createTestServer({
    workers: [
      {
        projectDir,
        envOverrides: { CONTACT_NOTIFY_TO: bindings.text(NOTIFY_TO) },
      },
    ],
  });
  servers.push(server);
  await server.listen();
  return server;
};

test.afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => server.close()));
});

const runCron = (server: TestServer) => {
  const cron = readConfig(WORKER_CONFIG).triggers[0]?.schedule;
  if (!cron) throw new Error('cloudflare.config.ts declares no cron trigger.');
  return server.getWorker().scheduled({ cron });
};

test.describe('the scheduled job when the sweep fails', () => {
  test('still resends once, and the run fails', async () => {
    const server = await start(buildWithout('ASSETS'));
    const worker = server.getWorker();
    await worker.applyD1Migrations('MESSAGES_DB', {
      dir: resolve('migrations'),
    });
    const { MESSAGES_DB } = await worker.getEnv<{ MESSAGES_DB: D1Database }>();

    const now = Date.now();
    const insert = MESSAGES_DB.prepare(
      'INSERT INTO messages (id, name, email, body, created_at) VALUES (?, ?, ?, ?, ?)',
    );
    await insert
      .bind(
        'expired',
        'Old',
        'old@example.com',
        'expired',
        retentionCutoff(now) - DAY_MS,
      )
      .run();
    await insert
      .bind(
        'unsent',
        'New',
        'new@example.com',
        'unsent',
        now - 2 * RESEND_AFTER_MS,
      )
      .run();
    await MESSAGES_DB.prepare(
      'CREATE TRIGGER block_sweep BEFORE DELETE ON messages ' +
        `BEGIN SELECT RAISE(ABORT, '${SWEEP_BLOCKED}'); END`,
    ).run();

    const { outcome } = await runCron(server);

    expect(
      outcome,
      'a failed sweep was swallowed, so the cron run reports success and nobody is alerted.',
    ).toBe(formOnOrOff('exception', 'ok'));
    const logs = server.getLogs().map(({ message }) => message);
    expect(
      logs.filter((line) => line.includes(SWEEP_BLOCKED)),
      'the sweep failure was not logged.',
    ).toHaveLength(formOnOrOff(1, 0));
    expect(
      logs.filter((line) => line.startsWith('notification resend:')),
      'a failed sweep should not stop the resend, nor run it twice.',
    ).toEqual(
      formOnOrOff(
        ['notification resend: sent 1 of 1 unsent notifications'],
        [],
      ),
    );

    const { results } = await MESSAGES_DB.prepare(
      'SELECT id FROM messages WHERE notified_at IS NOT NULL',
    ).all<{ id: string }>();
    expect(
      results.map(({ id }) => id),
      'the resent notification was not marked sent.',
    ).toEqual(formOnOrOff(['unsent'], []));
  });
});

test.describe('a missing binding fails the request or run', () => {
  test('without MESSAGES_DB the cron run fails before any resend, unless the form is off', async () => {
    const server = await start(buildWithout('ASSETS', 'MESSAGES_DB'));

    const { outcome } = await runCron(server);

    expect(
      outcome,
      'the cron run succeeded with no database, so the retention /privacy promises silently stopped.',
    ).toBe(formOnOrOff('exception', 'ok'));
    // getLogs() holds console output only; workerd never surfaces a scheduled exception's message.
    expect(
      server.getLogs().map(({ message }) => message),
      'the run went past the missing database.',
    ).not.toContainEqual(
      expect.stringMatching(/^(retention sweep|notification resend)\b/),
    );
  });

  test('without ASSETS a /videos/ request fails naming the binding', async () => {
    const server = await start(buildWithout('ASSETS'));

    const response = await server.getWorker().fetch('/videos/missing.webm');

    expect(
      response.status,
      'a video was answered with no assets to read.',
    ).toBe(500);
    expect(
      await response.text(),
      'the error does not say which binding is missing.',
    ).toContain('ASSETS binding missing');
  });
});
