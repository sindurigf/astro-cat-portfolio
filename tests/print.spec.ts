import { expect, test } from './test';
import { AA_TEXT, PAGE_HELPERS } from './contrast';
import { gotoSettled } from './settle';
import { CONTENTS_POST_ROUTE, NO_CONTENTS_POST } from './routes';
import { requireContent } from './content';

/** A4 at 96 dpi; any page size behaves the same. */
const A4 = { width: 794, height: 1123 } as const;

test.use({ viewport: A4 });

/* SC 1.3.1: a printed post keeps its contents list; a closed disclosure would print only its summary. */
test('a post prints its In This Post list open', async ({ page }) => {
  requireContent(CONTENTS_POST_ROUTE, NO_CONTENTS_POST);
  await gotoSettled(page, CONTENTS_POST_ROUTE!);
  await page.emulateMedia({ media: 'print' });
  const contents = page.locator('details[data-post-contents]');
  await expect(contents, 'the contents are closed on paper').toHaveAttribute(
    'open',
    '',
  );
  await expect(
    contents.getByRole('link').first(),
    'the contents links do not print',
  ).toBeVisible();
});

/* A printer drops fills unless told to keep them, and light words then stand on white paper. */
for (const route of ['/', '/career'])
  test(`${route} keeps the fill under words too light for paper in light mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await gotoSettled(page, route);
    await page.emulateMedia({ colorScheme: 'light', media: 'print' });
    const words = await page.evaluate<
      { text: string; ratio: number; keepsFill: boolean }[]
    >(`(() => {
    ${PAGE_HELPERS}
    const paper = { r: 255, g: 255, b: 255 };
    return [...document.querySelectorAll('main *')]
      .filter((el) =>
        el.checkVisibility() &&
        [...el.childNodes].some((node) => node.nodeType === 3 && node.data.trim()))
      .map((el) => {
        const style = getComputedStyle(el);
        return {
          text: el.textContent.trim().slice(0, 40),
          ratio: ratio(parse(style.color), paper),
          keepsFill: style.printColorAdjust === 'exact',
        };
      });
  })()`);
    expect(words.length, `no words found on ${route}`).toBeGreaterThan(0);
    expect(
      words.filter((word) => word.ratio < AA_TEXT && !word.keepsFill),
      'light words lose the dark fill under them in print',
    ).toEqual([]);
  });
