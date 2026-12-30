// Placeholders to replace before a deploy: the TODO(fork) lines. The account
// comes from `cf auth login` or CLOUDFLARE_ACCOUNT_ID, never this file. Local
// builds and tests need none.
import { bindings, defineConfig, triggers } from 'cf/config';

/* `--mode` at build time; `cf deploy` reuses the build's. */
const PRODUCTION_MODE = 'production';
const DEMO_MODE = 'demo';

/* `migrate:local` in package.json must match. cf rejects the all-zero UUID. */
export const LOCAL_DATABASE_ID = '00000000-0000-4000-8000-000000000000';

// Must match the dashboard's Worker name, or Workers Builds refuses to deploy.
// TODO(fork): Your Worker's name in Cloudflare.
const PRODUCTION_NAME = 'example-site';

const shared = {
  compatibilityDate: '2026-09-11',

  // Adds the scheduled handler; the adapter's default entry has fetch only.
  entrypoint: './src/worker.ts',

  // Off: the workers.dev address would be a second copy of the site.
  workersDev: false,

  // Explicit: it defaults to `workersDev`, which would turn PR previews off.
  previewUrls: true,

  // Only what the Worker's code logs: /privacy says page loads are not logged.
  // Set here, not in the dashboard: docs/DEPLOYMENT.md#when-a-deploy-stops.
  observability: {
    logs: {
      enabled: true,
      headSamplingRate: 1,
      invocationLogs: false,
      persist: true,
    },
    traces: { enabled: false },
  },

  assets: {
    // Navigations to asset-less paths skip the Worker, so a form POST gets 405.
    // /videos/*: the asset layer ignores Range; Safari needs a 206.
    // /_image: images on on-demand pages, which the asset layer answers with 404.html.
    // Pages: gzipped by the Worker; COMPRESSED_PAGE_PATHS must match.
    runWorkerFirst: [
      '/contact/send',
      '/contact/send/',
      '/videos/*',
      '/_image',
      '/',
      '/about/',
      '/brand/',
    ],

    // Workers does not serve 404.html by default: tests/not-found.spec.ts.
    notFoundHandling: '404-page' as const,

    // Serves /about/ from about/index.html. Its 307 for an unslashed page path
    // never runs: _redirects answers first with a 301 (scripts/slash-redirects.mjs).
    htmlHandling: 'auto-trailing-slash' as const,
  },
};

/** The demo's domain, kept out of the repository: docs/DEPLOYMENT.md#run-a-demo. */
const demoHostname = (): string => {
  const siteUrl = process.env.SITE_URL;
  if (!siteUrl) {
    throw new Error('--mode demo needs SITE_URL: its hostname is the domain.');
  }
  return new URL(siteUrl).hostname;
};

export default defineConfig(({ mode, isPreview }) => {
  // No bindings: CONTACT_FORM=none needs no database, mailer or rate limit.
  if (mode === DEMO_MODE) {
    return {
      worker: {
        ...shared,
        // TODO(fork): Your demo Worker's name, or remove the demo block.
        name: 'astro-cat-portfolio-demo',
        ...(isPreview ? {} : { domains: [demoHostname()] }),
      },
    };
  }

  // Previews are public: nothing here may reach live messages or mail.
  if (isPreview) return { worker: { ...shared, name: PRODUCTION_NAME } };

  const isProduction = mode === PRODUCTION_MODE;

  return {
    worker: {
      ...shared,

      name: PRODUCTION_NAME,

      // The full list: a deploy drops dashboard-only domains, or stops.
      // TODO(fork): Your domain.
      domains: ['example.com'],

      // Daily retention sweep, not retried on failure. /privacy states the timing.
      triggers: [triggers.scheduled({ schedule: '17 3 * * *' })],

      env: {
        // No production `id`: deploy finds the database by name, or creates it.
        // Create it first in the EU, as /privacy states: docs/DEPLOYMENT.md#d1.
        MESSAGES_DB: bindings.d1({
          // TODO(fork): Your database's name in Cloudflare D1.
          name: 'example-site',
          ...(isProduction
            ? { jurisdiction: 'eu' as const }
            : { id: LOCAL_DATABASE_ID }),
        }),

        // Must match `contact.notificationSender` in src/site.config.ts.
        CONTACT_MAILER: bindings.sendEmail({
          // TODO(fork): The address the contact form sends from, the same as in src/site.config.ts.
          allowedSenderAddresses: ['contact-form@example.com'],
        }),

        // A declared secret is required at deploy, and this one is optional.
        CONTACT_NOTIFY_TO: isProduction ? undefined : bindings.secret(),

        // Keyed on a hash, never the address: src/lib/contact-env.ts.
        CONTACT_RATE_LIMIT: bindings.rateLimit({
          // TODO(fork): Your rate limit's namespace number from Cloudflare.
          namespace: '1001',
          simple: { limit: 5, period: 60 },
        }),
      },
    },
  };
});
