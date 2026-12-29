# Deployment

The site deploys to Cloudflare Workers with static assets, built from
[`cloudflare.config.ts`](../cloudflare.config.ts). Nothing in CI deploys: connect the
repository to Workers Builds, or run `npm run deploy` yourself.

## Before the first deploy

1. Fill in [`src/site.config.ts`](../src/site.config.ts): name, URL, person,
   profiles, and the analytics, Bing verification and contact switches.
   While `site.url` is on an example host, the build warns and
   `npm run check:live` exits 2, even with a target passed: every canonical
   would name another domain.
   On a real `site.url` the build fails and the live check exits 2 while
   `ACCESSIBILITY.md` section 1 still names the template's maintainer in its
   owner or reporting rows.
2. Replace the placeholders in `cloudflare.config.ts`:
   - `name`: the Worker's name, which must match the dashboard's.
   - `domains`: your domain.
   - `MESSAGES_DB`: the database's `name` ([D1](#d1)). There is no production
     `id` to fill in; `LOCAL_DATABASE_ID` is for local builds and stays.
   - `CONTACT_MAILER`: the sender, equal to `contact.notificationSender`.
   - `CONTACT_RATE_LIMIT`: `namespace` ([rate limit](#rate-limit)).
3. Log in with `npx cf auth login`, or set `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID`. The account never goes in a file.

| Workers Builds setting | Value                    |
| ---------------------- | ------------------------ |
| Build command          | `npm run build`          |
| Deploy command         | `npm run deploy`         |
| Preview command        | `npm run deploy:preview` |
| Root directory         | `/`                      |

A dashboard command applies to every branch. Naming a script lets each branch
bring its own command.

To check the configuration without deploying:

```sh
npm run build && npm run deploy -- --dry-run
```

- Custom domains belong in `cloudflare.config.ts`. A deploy removes domains set
  only in the dashboard, or [stops](#when-a-deploy-stops).
- Published PDFs are kept out of search: `/*.pdf` in `public/_headers` sends
  `X-Robots-Tag: noindex`, so the page that links a PDF is the search result.
  To have them indexed, delete that rule and the two tests that assert it
  (`tests/headers-rules.spec.ts`, `tests/served-types.spec.ts`).
- Preview deployments run on workers.dev, outside the zone, so zone features
  (e.g. JavaScript Detections) only show on production.
- `previewUrls` is set in `cloudflare.config.ts`. A deploy resets the dashboard
  toggle, or [stops](#when-a-deploy-stops).

### Previews

- `npm run deploy:preview` builds again and uploads a
  [Worker Preview](https://developers.cloudflare.com/workers/previews/) named
  after the branch. Production does not change.
- `CLOUDFLARE_PREVIEW_BUILD=true` marks that build as a preview. Cloudflare does
  not document it: it is what `cf` sets for its own build, which skips
  `prebuild` and `--force`. `cf previews deploy --prebuilt` refuses a build
  without the mark.
- A preview is public to anyone with the URL and gets no database, mail, rate
  limit or secret, so its contact form cannot store or send a message.
- Keep it that way: `tests/preview-settings.spec.ts` checks
  `cloudflare.config.ts`, and nothing checks Settings, Previews Base in the
  dashboard.

### When a deploy stops

- `cf` compares the file with the live Worker when Cloudflare records the last
  change as made in the dashboard, and asks before undoing anything. For a last
  change made through the API it always asks.
- Workers Builds has no terminal to ask in, so the build fails before the
  upload and the old version stays live.
- A database declared by `name` always counts as a difference, so a dashboard
  change stops the next build even when every setting matches the file.
- To continue, copy the change into `cloudflare.config.ts`, then run
  `npm run build && npm run deploy` in a terminal, read the difference and
  confirm.

## After a deploy

- Run `npm run check:live` and `npm run check:live:console`. The live check
  compares the deployed headers, redirects and dashboard-dependent behavior
  with this repository. The console check stubs Plausible, so it counts no visits.
- To run `check:live` and `check:live:speed` weekly from
  `.github/workflows/scheduled.yml`, set the repository variable `CHECK_LIVE`
  to `1`.
- After a change to the hero or to what a page loads, run Lighthouse (mobile:
  412px, 4x CPU, Slow 4G) 5 times on the home page and the changed page, and
  note the median LCP and Total Blocking Time. For a changed control, also note
  INP from a timespan run that uses it. The bar is Google's
  [good](https://web.dev/articles/vitals) line: LCP 2500 ms, INP 200 ms.
- `npm run check:live:speed` fails when the median LCP of 5 home page loads is
  over 2500 ms. Run it again before acting on a failure: timing varies on shared
  runners, so no pull request runs it. On pull requests
  `tests/performance.spec.ts` covers script and CSS bytes and layout shift.
- Compare Lighthouse times only between runs of the same Lighthouse version: a
  release can change how it simulates a slow phone.

## Run a demo

A second Worker built from the same source, kept out of search:
the `demo` mode in `cloudflare.config.ts`. Its domain is not in the repository:
the build takes it from the hostname of `SITE_URL`.

| Build variable     | Effect                                                                        |
| ------------------ | ----------------------------------------------------------------------------- |
| `SITE_URL`         | https origin; replaces `site.url` in canonicals, feeds, OG; the demo's domain |
| `CONTACT_FORM`     | `none` or `cloudflare-d1`; replaces `contact.form`                            |
| `NOINDEX`          | `1`: `X-Robots-Tag: noindex` on every response, no sitemap                    |
| `REPOSITORY_URL`   | https repository URL; replaces `site.repository` in every link to the source  |
| `SECURITY_CONTACT` | `mailto:` or `https:` URI; the `Contact` in `/.well-known/security.txt`       |

Unset, each leaves `src/site.config.ts` as it is; any other value fails the
build.

| Workers Builds setting               | Value                         |
| ------------------------------------ | ----------------------------- |
| Worker name                          | `name` in the `demo` mode     |
| Build command                        | `npm run build:demo`          |
| Deploy command                       | `npm run deploy:demo`         |
| Non-production branch deploy command | `npm run deploy:demo:preview` |

```sh
export SITE_URL=https://demo.example.com CONTACT_FORM=none NOINDEX=1 \
  REPOSITORY_URL=https://github.com/owner/site SECURITY_CONTACT=mailto:you@your-domain
npm run build:demo && npm run deploy:demo -- --dry-run
```

- `build:demo` builds with `--mode demo`, and stops when `SITE_URL` is missing.
  A deploy uses the settings of its build: `deploy:demo` refuses a plain
  `npm run build`.
- The `demo` mode has no D1, email or rate limit bindings, so it needs
  `CONTACT_FORM=none`.
- `SECURITY_CONTACT` takes the place of `person.email` in `security.txt`
  only. Without it, and while `person.email` is on an example host, no
  `security.txt` is built. Its value stays in the build variables, not in the
  repository.
- `NOINDEX` keeps `robots.txt` open: a crawler it blocks never reads the
  noindex header, and Google then indexes the bare URL.
- `NOINDEX` also drops the `/sitemap.xml` redirect from `_redirects`, so it
  answers 404 rather than redirect to a sitemap that is not built.
- Tested by `npm run test:demo` (`playwright.demo.config.ts`).

## Contact options

`contact.form` in `src/site.config.ts` picks the backend.

| Option                  | Setup                                                                                | Tradeoff                                                             |
| ----------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Cloudflare Workers + D1 | `form: 'cloudflare-d1'` (default), [D1](#d1) and [email](#contact-form-email)        | Built in and tested; needs a D1 database, Email Routing and a secret |
| A hosted form service   | Point `ContactForm.astro`'s `action` at the service; add its origin to `form-action` | No server to run; a third party sees every message; not tested here  |
| `mailto:` link          | `form: 'none'`                                                                       | No backend and no stored data; the address is public and gets spam   |
| No contact page         | `form: 'none'`, then remove `/contact` from `src/lib/nav.ts` and delete the page     | Nothing to maintain; visitors can only use the footer profiles       |

- With `none`, `/contact` shows the email address, `/contact/send/` answers
  404, the daily job does nothing, and `/privacy`, `security.txt` and
  `llms.txt` stop mentioning the form. Also delete `MESSAGES_DB` and
  `CONTACT_MAILER` from `cloudflare.config.ts`, so the deploy needs no
  database.
- A hosted service changes the CSP's `form-action`:
  [ARCHITECTURE.md](../ARCHITECTURE.md#the-csp).

## Bindings

The Worker's bindings, declared in [`cloudflare.config.ts`](../cloudflare.config.ts)
except `ASSETS`, which the Astro adapter adds, and the secret
([pipeline](../ARCHITECTURE.md#the-contact-endpoint)).

| Binding              | Type          | Used by                                                  |
| -------------------- | ------------- | -------------------------------------------------------- |
| `MESSAGES_DB`        | D1            | Contact messages, the retention sweep, resend            |
| `CONTACT_MAILER`     | Send Email    | Notification email ([setup](#contact-form-email))        |
| `CONTACT_RATE_LIMIT` | Rate Limiting | Submissions per sender key ([setup](#rate-limit))        |
| `ASSETS`             | Static assets | `/videos/*` byte ranges, gzipped `COMPRESSED_PAGE_PATHS` |
| `CONTACT_NOTIFY_TO`  | Secret        | Notification recipient                                   |

## D1

`cloudflare.config.ts` names the production database but carries no `id`. On a
deploy, `cf` looks the database up by `name` and, if none exists, creates it
with the `jurisdiction` in the file.

`/privacy` says messages are stored in the EU, and the jurisdiction is fixed at
creation. Create the database yourself first, so you can check it before a
message is stored:

```sh
npx cf d1 create --name <name> --jurisdiction eu
```

Deploy, then apply the schema. `cf` takes the database's ID, not its name;
`npx cf d1 list` shows it:

```sh
npm run deploy
npx cf d1 migrations apply <database-id>
```

- **`cf d1` commands act on the live database unless given `--local`.**
- A deploy stops when the database exists outside the EU. A jurisdiction cannot
  be changed: create an EU database under a new `name` and copy the messages.
- Until the migrations run, the deployed form answers 503: the table it writes
  to does not exist yet.
- Run the migrations command before deploying any commit that adds a file to
  `migrations/`: the Worker reads the new schema as soon as it is live.
- A daily cron deletes messages older than the retention `/privacy` states,
  then resends any notification email that failed. `npm run check:live` counts
  messages still waiting.
- Local builds and `test:worker` use a local D1 and need no account.

## Rate limit

`CONTACT_RATE_LIMIT` in `cloudflare.config.ts` limits form submissions per sender
(5 per 60 seconds). Details: [ARCHITECTURE.md](../ARCHITECTURE.md#the-contact-forms-honeypot).

- `namespace` is a string holding a positive integer that identifies the
  namespace within your Cloudflare account. Bindings that share one, across
  Workers too, share their counters.
- Keep the shipped `1001` unless another binding in the account already uses
  it; then pick an unused integer.
- `period` is `10` or `60` seconds. Counts are per Cloudflare location.
- Without the binding the form still works, unlimited: the Worker logs
  `CONTACT_RATE_LIMIT binding missing` and accepts the submission.
- Source: [Workers Rate Limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

## Contact form email

Needs Email Routing on the zone, your inbox verified as a destination, and that
address as a runtime secret:

```sh
npx cf workers secrets update CONTACT_NOTIFY_TO --worker <name> --type secret_text
```

`cf` asks for the address, which keeps it out of the shell history.

In the dashboard it goes under the Worker's Settings > Variables and Secrets,
not Build (the runtime never sees Build). Without it, messages are still stored,
no email is sent, and the endpoint logs whether the binding or the secret is
missing.

## Plausible

Off by default. To turn it on:

1. Add a site in Plausible Cloud with your domain as its name.
2. Set `analytics: true` in `src/site.config.ts`.
3. Add `https://plausible.io/api/event` to `connect-src` in `public/_headers`;
   `tests/headers-rules.spec.ts` fails until you do.
4. Check `/privacy`, which now describes the visit counting, and
   `PLAUSIBLE_RETENTION_YEARS` in
   [`src/lib/platform-facts.ts`](../src/lib/platform-facts.ts) against your
   plan.
5. In Plausible, add a custom event goal for each name in `CLICK_EVENTS`
   (`src/lib/analytics.ts`), and allow only your hostname under Shields >
   Hostnames.

- Click props (label, area, target) show only on the Business plan.
- `canSend` in [`src/lib/analytics.ts`](../src/lib/analytics.ts) keeps the
  tracker off on local, test and preview hosts and under Do Not Track;
  `filterPayload` strips query strings and fragments.
- The npm tracker takes its options from `init()` in
  [`src/scripts/analytics.ts`](../src/scripts/analytics.ts), not from the
  dashboard's tracking toggles.
- The tracker and the click tracker add about 7.8 KB of script to every
  page. `tests/performance.spec.ts` allows them `ANALYTICS_SCRIPT_BUDGET` on
  top of each route's own budget, which does not change.
- `@plausible-analytics/tracker` is pinned to an exact version and gets its
  own Dependabot pull request. Before a bump,
  read its changelog for new fields, storage or hosts:
  `tests/analytics.spec.ts` fails on an undisclosed field and
  `tests/privacy.spec.ts` on a storage write. Update `/privacy` if what is
  sent changed.

## Bing Webmaster Tools

Off by default. To verify the site:

1. Add the site in Bing Webmaster Tools and choose the HTML meta tag method.
2. Set `bingSiteVerification` in `src/site.config.ts` to the tag's `content`
   value, 32 hexadecimal characters.
3. Deploy, then select Verify in Bing Webmaster Tools.

- The homepage alone carries `<meta name="msvalidate.01">`. Removing the code
  unverifies the site.
- The tag loads nothing from Microsoft, so `/privacy` has nothing to add.

## Cloudflare settings

Dashboard settings that change what ships without a file change.
`npm run check:live` catches most.

| Setting                   | Required state | Why                                                        |
| ------------------------- | -------------- | ---------------------------------------------------------- |
| Web Analytics             | Off            | Injects a script from another domain                       |
| Email Address Obfuscation | Off            | Rewrites `mailto:` links into a script-dependent page      |
| JavaScript Detections     | On, forced     | Free plan; `no-transform` in `_headers` keeps it off pages |
| Compression               | Default        | Assets only; the Worker gzips `COMPRESSED_PAGE_PATHS`      |
| Bot Fight Mode            | Off            | Challenges the search engine crawlers the site wants       |
| Zone HSTS                 | Off            | Replaces the `Strict-Transport-Security` in `_headers`     |
| Minimum TLS version       | 1.2            | 1.3 alone locks out older devices that cannot update       |
| Hotlink Protection        | Off            | Refuses images to link previews and feed readers           |

### Missing hashed files

- For minutes during a deploy, a location still on the old version answers 404
  for the new version's `/_astro/` files
  ([version skew](https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/)).
- `public/_headers` cannot match on status, so that 404 also carries
  `immutable`, and browsers keep it for a year.
- A response header rule replaces the header. In the zone: Rules, Overview,
  Create rule, Response Header Transform Rule.
  - Name: `Never store missing hashed files`
  - Custom filter expression:
    `(starts_with(http.request.uri.path, "/_astro/") and http.response.code ge 400)`
  - Set static, `Cache-Control`, `no-store`
- Not in the Worker: `/_astro/*` or every 404 would then count toward the Free
  plan's 100,000 requests a day, and past that the homepage answers 429.

## Repository settings

- CI (`.github/workflows/a11y.yml`) needs no secrets and no Cloudflare
  account: it builds, checks and tests locally, with D1 and the rate limiter
  simulated by Miniflare.
- CI reports one status, `Required checks`, which passes only when every job
  passes. A branch ruleset requires a status by its job `name`, so requiring
  this one covers every job, the test shards included. Rename it in the
  workflow and the ruleset together, or no pull request can merge.
- A pull request that changes only root `*.md`, `docs/**/*.md` or
  `.github/*.md` skips the Playwright shards; `Required checks` accepts the
  skip only then. `ACCESSIBILITY.md`, `ARCHITECTURE.md`, `SECURITY.md`,
  `docs/DEPLOYMENT.md` and `docs/STYLEGUIDE.md` always run them: a page or a
  spec reads each (`scripts/docs-only.mjs`, which `tests/docs-only.spec.ts`
  keeps complete). Pushes to `main` always run them.
- CI runs on pushes to `main` and on every pull request, whatever its base
  branch, so a stacked pull request gets the full gate. Its commits are checked
  against its own base branch, not `main`.
- `Test weakening` (`.github/workflows/test-weakening.yml`) is a second
  status ([rule](../ARCHITECTURE.md#tests),
  [approving](DEVELOPMENT.md#approving-a-test-change)). To require it, in both
  repositories:
  1. Settings, Rules, Rulesets, the `main` ruleset, Require status checks to
     pass, Add checks, type `Test weakening`, pick the GitHub Actions source,
     Save. The name is offered once the check has run on a pull request.
  2. Add `.github/CODEOWNERS` (not in this repository yet) naming the
     maintainer's GitHub account for
     `/.github/` and `/scripts/check-test-weakening.mjs`, and turn on Require
     review from Code Owners in the `main` ruleset. A workflow could report a
     job also named `Test weakening`; this keeps such a change from merging.
- `Pull request text` (`.github/workflows/pr-text.yml`) checks the title and
  description for AI attribution and with `check:wording`, and re-runs on each
  edit. Once the workflow is on `main`, require it in both repositories (a
  required check a branch cannot run blocks its pull request): Settings,
  Rules, Rulesets, the `main` ruleset, Require status checks to pass, Add
  checks, type `Pull request text`, pick the GitHub Actions source, Save.
  Dependabot pull requests skip it, which counts as passed.
- Agents run `gh` with the maintainer's token, so they can post the marker. Fix:
  a machine account with write access and a fine-grained token (Contents, Pull
  requests: read and write) for both repositories; log agents in with it and
  remove the maintainer token from their keyring.
- Turn on Dependabot alerts, automated security fixes and private
  vulnerability reporting ([SECURITY.md](../SECURITY.md)).
- Optional Actions secret `CLOUDFLARE_API_TOKEN` and variable
  `CLOUDFLARE_ACCOUNT_ID`: let the weekly `check:live` count unsent
  notifications in production D1. Scope the token to D1 Read on your account.
  Without both, the workflow sets `CHECK_LIVE_SKIP_D1=1` and `check:live`
  prints a skip line for the D1 check.
- Discourse sync for issues and pull requests lives in
  [github-discourse-sync](https://github.com/sindurigf/github-discourse-sync).
