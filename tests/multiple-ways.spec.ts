import { expect, test } from './test';
import { builtHtml } from './routes';
import { NODE } from './tags';
import { PAGED_SEGMENT, SITE_MAP_PATH } from '../src/lib/paths';

/*
 * SC 2.4.5: every page has two ways in, the site map being one. Left out: the
 * 404 page and /contact/sent (each the result of a process), the site map itself,
 * and /blog/page/<n>, which only reorders posts the site map lists.
 */
const SITE_MAP_ROUTE = SITE_MAP_PATH.replace(/\/$/, '');
const EXEMPT = new Set(['/404', '/contact/sent', SITE_MAP_ROUTE]);
const isPaged = (route: string): boolean =>
  route.startsWith(`/blog/${PAGED_SEGMENT}/`);

const hrefsIn = (html: string): Set<string> =>
  new Set(
    [...html.matchAll(/href="(\/[^"#?]*)"/g)].map(
      ([, href = '']) => href.replace(/\/$/, '') || '/',
    ),
  );

const mainOf = (html: string): string =>
  /<main\b[\s\S]*?<\/main>/.exec(html)?.[0] ?? '';

// After </main>: a <blockquote> inside main may hold its own <footer>.
const footerOf = (html: string): string =>
  /<\/main>[\s\S]*?(<footer\b[\s\S]*<\/footer>)/.exec(html)?.[1] ?? '';

test.describe('multiple ways to every page (SC 2.4.5)', NODE, () => {
  test('the site map links every page but the exempt ones', () => {
    const pages = builtHtml();
    const siteMap = pages.get(SITE_MAP_ROUTE);
    expect(siteMap, `${SITE_MAP_PATH} was not built.`).toBeDefined();
    const listed = hrefsIn(mainOf(siteMap ?? ''));

    const missing = [...pages.keys()].filter(
      (route) => !EXEMPT.has(route) && !isPaged(route) && !listed.has(route),
    );
    expect(missing, 'pages the site map does not list.').toEqual([]);
  });

  test("every page's footer links the site map", () => {
    const route = SITE_MAP_ROUTE;
    const without = [...builtHtml()]
      .filter(([, html]) => footerOf(html) !== '')
      .filter(([, html]) => !hrefsIn(footerOf(html)).has(route))
      .map(([page]) => page);
    expect(without, 'pages whose footer has no site map link.').toEqual([]);
  });
});
