import { existsSync } from 'node:fs';
import { expect, test } from './test';
import { builtHtml, SAMPLED_ROUTES } from './routes';
import { REPORT_LINK_LABEL } from '../src/lib/nav';
import { ACCESSIBILITY_PATH, REPORT_BARRIER_ID } from '../src/lib/paths';
import {
  PERCENT,
  TEXT_SCALE_PROPERTY,
  TEXT_SCALE_STEPS,
} from '../src/lib/text-scale';
import { NARROW_WIDTH } from './wcag';
import { NODE } from './tags';
import { gotoSettled } from './settle';
import { reportBand } from './report-band';

/* The band above the header: one report link, the same place on every page (SC 3.2.6). */

const MAIN_CONTENT_HREF = '#main-content';

const ISSUE_FORM_DIR = '.github/ISSUE_TEMPLATE';

/** The form field (`id: page`) the report link fills with the page's address. */
const PAGE_FIELD = 'page';

const decodeEntities = (href: string): string => href.replaceAll('&amp;', '&');

const canonicalOf = (html: string): string | undefined =>
  /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];

const canonicalBase = (html: string): string => {
  const canonical = canonicalOf(html);
  if (canonical === undefined)
    throw new Error('the page has no canonical URL.');
  return canonical;
};

const withoutTrailingSlash = (path: string): string =>
  path.length > 1 ? path.replace(/\/$/, '') : path;

/** A phone held upright at the narrowest width measured. */
const NARROW_HEIGHT = 640;

/** Every link, button and tabindex stop before <header>, in source order. */
const stopsBeforeHeader = (html: string): string[] => {
  const body = html.slice(html.indexOf('<body'), html.indexOf('<header'));
  return [
    ...body.matchAll(/<(a|button|input|select|textarea)\b[^>]*>|tabindex="0"/g),
  ].map((match) => /href="([^"]*)"/.exec(match[0])?.[1] ?? match[0]);
};

test.describe('the report band', () => {
  test(
    'every built page has the skip link, then the report link, before the header',
    NODE,
    () => {
      const pages = builtHtml();
      expect(pages.size, 'no built pages were found').toBeGreaterThan(0);
      for (const [route, html] of pages) {
        expect(
          stopsBeforeHeader(html),
          `${route}: the skip link and the report link must be the only stops before the header, in that order (SC 2.4.1, 3.2.6).`,
        ).toHaveLength(2);
        expect(
          stopsBeforeHeader(html)[0],
          `${route}: the skip link is not the first stop (SC 2.4.1).`,
        ).toBe(MAIN_CONTENT_HREF);
        expect(
          html,
          `${route}: the report link text is not "${REPORT_LINK_LABEL}".`,
        ).toContain(`>${REPORT_LINK_LABEL}</a>`);
      }
    },
  );

  test(
    'on every built page the report link opens the GitHub issue form with the page address filled in',
    NODE,
    () => {
      for (const [route, html] of builtHtml()) {
        const href = decodeEntities(stopsBeforeHeader(html)[1] ?? '');
        const form = new URL(href);
        expect(
          `${form.origin}${form.pathname}`,
          `${route}: the report link does not open a new GitHub issue.`,
        ).toMatch(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/new$/);
        const template = form.searchParams.get('template') ?? '';
        expect(
          existsSync(`${ISSUE_FORM_DIR}/${template}`),
          `${route}: the report link names no issue form in ${ISSUE_FORM_DIR} ("${template}").`,
        ).toBe(true);
        const page = new URL(
          form.searchParams.get(PAGE_FIELD) ?? '',
          'invalid:/',
        );
        expect(
          withoutTrailingSlash(page.pathname),
          `${route}: the report link does not fill in this page's address.`,
        ).toBe(withoutTrailingSlash(route));
        const canonical = canonicalOf(html);
        if (canonical !== undefined) {
          expect(
            page.href,
            `${route}: the report link fills in an address other than the canonical URL.`,
          ).toBe(canonical);
        }
      }
    },
  );

  test('/accessibility keeps the Report a Barrier heading', NODE, () => {
    const route = ACCESSIBILITY_PATH.replace(/\/$/, '');
    const html = builtHtml().get(route);
    expect(html, `${route} was not built`).toBeDefined();
    expect(
      html,
      `${route} has no h2 with id "${REPORT_BARRIER_ID}" reading "Report a Barrier".`,
    ).toMatch(
      new RegExp(
        `<h2[^>]*\\bid="${REPORT_BARRIER_ID}"[^>]*>Report a Barrier</h2>`,
      ),
    );
  });

  for (const route of SAMPLED_ROUTES) {
    test(`${route}: the second Tab reaches the report link`, async ({
      page,
    }) => {
      await gotoSettled(page, route);
      await page.locator('body').press('Tab');
      await page.keyboard.press('Tab');
      await expect(
        reportBand(page).getByRole('link', {
          name: REPORT_LINK_LABEL,
          exact: true,
        }),
        'the second Tab should reach the report link, right after the skip link.',
      ).toBeFocused();
    });
  }

  test('without JavaScript the report link shows and opens the issue form', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    const link = page.getByRole('link', {
      name: REPORT_LINK_LABEL,
      exact: true,
    });
    await expect(
      link,
      'the report link is hidden without JavaScript.',
    ).toBeVisible();
    expect(
      new URL((await link.getAttribute('href')) ?? '').searchParams.get(
        PAGE_FIELD,
      ),
      'without JavaScript the report link does not fill in the page address.',
    ).toBe(new URL('/', canonicalBase(await page.content())).href);
    await context.close();
  });

  test('the report link changes on hover in more than color alone (SC 1.4.1)', async ({
    page,
  }) => {
    await gotoSettled(page, '/');
    const link = reportBand(page).getByRole('link', {
      name: REPORT_LINK_LABEL,
    });
    const look = () =>
      link.evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          color: style.color,
          underline: style.textDecorationThickness,
        };
      });
    const rest = await look();
    await link.hover();
    const hover = await look();
    expect(
      hover.color,
      'the report link keeps its rest color on hover.',
    ).not.toBe(rest.color);
    expect(
      hover.underline,
      'the report link underline keeps its rest thickness on hover.',
    ).not.toBe(rest.underline);
  });

  /* The band grows when the link wraps; its padding keeps the whole ring inside it, clear of the header. */
  for (const step of TEXT_SCALE_STEPS) {
    test(`at ${NARROW_WIDTH}px and text ${step}% the focused link's ring stays inside the band (SC 2.4.7, 2.4.11)`, async ({
      page,
    }) => {
      await page.setViewportSize({
        width: NARROW_WIDTH,
        height: NARROW_HEIGHT,
      });
      await gotoSettled(page, '/');
      await page.evaluate(
        ([property, scale]) =>
          document.documentElement.style.setProperty(property, String(scale)),
        [TEXT_SCALE_PROPERTY, step / PERCENT] as const,
      );
      const band = reportBand(page);
      const link = band.getByRole('link', { name: REPORT_LINK_LABEL });
      await link.focus();
      const { ring, box, outline } = await link.evaluate((el) => {
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const reach =
          parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
        const area = el.closest('aside')!.getBoundingClientRect();
        return {
          ring: { top: rect.top - reach, bottom: rect.bottom + reach },
          box: { top: area.top, bottom: area.bottom },
          outline: style.outlineStyle,
        };
      });
      expect(outline, `at ${step}% the focused link shows no ring.`).not.toBe(
        'none',
      );
      expect(
        ring.top,
        `at ${step}% the ring runs above the band.`,
      ).toBeGreaterThanOrEqual(box.top);
      expect(
        ring.bottom,
        `at ${step}% the ring runs below the band, under the header.`,
      ).toBeLessThanOrEqual(box.bottom);
    });
  }
});
