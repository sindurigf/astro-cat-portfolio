import { expect, test } from './test';
import { gotoSettled } from './settle';

/* The footer tiles' corner peel is decoration on a link: it must never hide the ring or take the press. */

const TILE = 'footer .footer-sticker';

const peelState = (tile: Element) => {
  const box = tile.getBoundingClientRect();
  const outline = getComputedStyle(tile);
  const flap = getComputedStyle(tile, '::after');
  const cut = getComputedStyle(tile, '::before');
  const size = parseFloat(flap.width);
  const top = parseFloat(flap.top);
  const right = parseFloat(flap.right);
  const border = parseFloat(outline.borderTopWidth);
  return {
    outlineWidth: parseFloat(outline.outlineWidth),
    outlineStyle: outline.outlineStyle,
    scale: [flap.scale, cut.scale],
    durations: [flap.transitionDuration, cut.transitionDuration],
    pointerEvents: [flap.pointerEvents, cut.pointerEvents],
    insideBox: top >= -border && right >= -border && size <= box.width,
  };
};

test('a focused tile keeps its whole ring with the corner curled, and the curl never covers it (SC 2.4.7, 2.4.11)', async ({
  page,
}) => {
  await gotoSettled(page, '/');
  const tile = page.locator(TILE).first();
  await tile.focus();
  await expect(tile).toBeFocused();
  await expect
    .poll(() => tile.evaluate((el) => getComputedStyle(el, '::after').scale))
    .toBe('1');
  const state = await tile.evaluate(peelState);
  expect(state.outlineStyle, 'the focused tile draws no outline').not.toBe(
    'none',
  );
  expect(
    state.outlineWidth,
    'the focused tile has no ring width',
  ).toBeGreaterThan(0);
  expect(state.insideBox, 'the curl reaches past the tile into its ring').toBe(
    true,
  );
});

test('the curl takes no pointer events, so a press on the corner still reaches the link', async ({
  page,
}) => {
  await gotoSettled(page, '/');
  const tile = page.locator(TILE).first();
  await tile.hover();
  const state = await tile.evaluate(peelState);
  expect(state.pointerEvents, 'the curl takes pointer events').toEqual([
    'none',
    'none',
  ]);
  const hit = await tile.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const target = document.elementFromPoint(box.right - 3, box.top + 3);
    return target === el || el.contains(target);
  });
  expect(hit, 'a press on the curled corner misses the link').toBe(true);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the curl shows its end state at once with no movement (SC 2.3.3)', async ({
    page,
  }) => {
    await gotoSettled(page, '/');
    const tile = page.locator(TILE).first();
    await tile.focus();
    const state = await tile.evaluate(peelState);
    expect(
      state.durations,
      'the curl still transitions under reduced motion',
    ).toEqual(['0s', '0s']);
    expect(state.scale, 'the curl is not in its end state').toEqual(['1', '1']);
  });
});
