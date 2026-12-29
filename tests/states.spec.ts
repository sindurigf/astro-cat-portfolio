import sharp from 'sharp';
import { expect, test, type Locator, type Page } from './test';
import { gotoSettled } from './settle';
import { AAA_TEXT, NON_TEXT, PAGE_HELPERS } from './contrast';
import { hoveredTextBelowAaa } from './hover-contrast';
import { DESKTOP_VIEWPORT, PHONE_VIEWPORT, SUBPIXEL_TOLERANCE } from './wcag';
import {
  CATEGORY_ROUTES,
  NO_PUBLISHED_POST,
  PUBLISHED_POST_ROUTES,
  ROUTES,
} from './routes';
import { requireContent } from './content';
import { WITH_CONTACT_FORM } from './feature-tags';

type Look = { paint: string; text: number | null };

/** Color, fill and shadow of the control and its hover surface, and its text against the composited ground. */
const look = async (
  page: Page,
  control: Locator,
  surface: Locator = control,
): Promise<Look> => {
  await control.evaluate((el) =>
    el.setAttribute('data-state-probe', 'control'),
  );
  await surface.evaluate((el) => el.setAttribute('data-state-surface', ''));
  const found = (await page.evaluate(`(() => {
    ${PAGE_HELPERS}
    const el = document.querySelector('[data-state-probe]');
    const box = document.querySelector('[data-state-surface]');
    const paint = (node) => {
      const s = getComputedStyle(node);
      return [
        s.color,
        s.backgroundColor,
        s.boxShadow,
        s.textDecorationLine,
      ].join(' | ');
    };
    const ground = compositeBackground(el);
    const color = parse(getComputedStyle(el).color);
    return {
      paint: paint(el) + ' || ' + paint(box),
      text: ground && color ? ratio(over(color, ground), ground) : null,
    };
  })()`)) as Look;
  await page.evaluate(() => {
    document
      .querySelectorAll('[data-state-probe], [data-state-surface]')
      .forEach((el) => {
        el.removeAttribute('data-state-probe');
        el.removeAttribute('data-state-surface');
      });
  });
  return found;
};

const expectHoverReadsAndDiffers = async (
  page: Page,
  control: Locator,
  surface: Locator = control,
) => {
  await page.mouse.move(0, 0);
  const rest = await look(page, control, surface);
  await surface.hover();
  await surface.evaluate((el) =>
    Promise.all(
      el
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished),
    ),
  );
  const hovered = await look(page, control, surface);
  expect(
    hovered.paint,
    'hover drew nothing: rest and hover paint alike',
  ).not.toBe(rest.paint);
  expect(
    hovered.text,
    'the hovered text has no resolvable ground',
  ).not.toBeNull();
  expect(hovered.text!, 'the hovered text contrast').toBeGreaterThanOrEqual(
    AAA_TEXT,
  );
};

const PRIMARY_ROUTE = '/brand';
const PRIMARY_BUTTON =
  'main [data-component="primary-button"] [data-example] a.btn-primary';
const CONTACT_SUBMIT = 'main form .contact-submit';

const HOVERED_ON_MAIN = {
  'a linked card': async (page: Page) => {
    requireContent(
      PUBLISHED_POST_ROUTES.length >= 2,
      'fewer than two published posts, so /blog has no card beside the feature',
    );
    await gotoSettled(page, '/blog/');
    // Every block's links are walked in tests/blocks.spec.ts.
    const card = page
      .locator('article.card:has(.card-link):not(.card-solid)')
      .first();
    await expect(card).toHaveCount(1);
    await expectHoverReadsAndDiffers(page, card.locator('.card-link'), card);
  },
  // The one `.btn-primary` link on a real route; its stage is dark in both schemes.
  "a primary button on /brand's dark sample": async (page: Page) => {
    await gotoSettled(page, PRIMARY_ROUTE);
    const button = page.locator(PRIMARY_BUTTON);
    await expect(button).toHaveCount(1);
    await expectHoverReadsAndDiffers(page, button);
  },
  'a gold primary button under reduced motion: label 7:1, edge 7:1, ring 3:1 (SC 1.4.3, 1.4.11)':
    async (page: Page) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await gotoSettled(page, '/blog/');
      const button = page
        .locator('main .surface-gold a.btn-gold-primary')
        .first();
      await expect(button).toHaveCount(1);
      await expectHoverReadsAndDiffers(page, button);
      await button.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await button.hover();
      const { edge, ring, ringDrawn } = (await button.evaluate(
        (el, source) => (0, eval)(source)(el),
        `(el => {
      ${PAGE_HELPERS}
      const s = getComputedStyle(el);
      const ground = compositeBackground(el.parentElement);
      return {
        edge: ratio(over(parse(s.borderTopColor), ground), ground),
        ring: ratio(over(parse(s.outlineColor), ground), ground),
        ringDrawn:
          el.matches(':focus-visible') &&
          s.outlineStyle !== 'none' &&
          parseFloat(s.outlineWidth) > 0,
      };
    })`,
      )) as { edge: number; ring: number; ringDrawn: boolean };
      expect(
        ringDrawn,
        'the hovered button has no visible focus ring (SC 2.4.7)',
      ).toBe(true);
      expect(
        edge,
        'the hovered edge is below 7:1 on its ground (SC 1.4.11)',
      ).toBeGreaterThanOrEqual(AAA_TEXT);
      expect(
        ring,
        'the focus ring on the hovered button is below 3:1 (SC 1.4.11)',
      ).toBeGreaterThanOrEqual(NON_TEXT);
    },
  'a secondary button on gold': async (page: Page) => {
    await gotoSettled(page, '/');
    const button = page
      .locator('main .surface-gold a.btn-gold-secondary')
      .first();
    await expect(button).toHaveCount(1);
    await expectHoverReadsAndDiffers(page, button);
  },
  'a secondary summary on gold': async (page: Page) => {
    await gotoSettled(page, '/404.html');
    const summary = page
      .locator('main .surface-gold summary.btn-gold-secondary')
      .first();
    await expect(summary).toHaveCount(1);
    await expectHoverReadsAndDiffers(page, summary);
  },
};

const hoverContactSubmit = async (page: Page) => {
  await gotoSettled(page, '/contact');
  const button = page.locator(CONTACT_SUBMIT);
  await expect(button).toHaveCount(1);
  await expectHoverReadsAndDiffers(page, button);
};

for (const scheme of ['dark', 'light'] as const) {
  test.describe(`hover is drawn and readable, ${scheme}`, () => {
    test.use({ colorScheme: scheme });
    for (const [name, run] of Object.entries(HOVERED_ON_MAIN)) {
      test(name, async ({ page }) => run(page));
    }
    test(
      'the contact submit in its block',
      WITH_CONTACT_FORM,
      async ({ page }) => hoverContactSubmit(page),
    );
  });
}

for (const scheme of ['dark', 'light'] as const) {
  test(
    `the contact submit's hover is drawn under reduced motion, ${scheme} (SC 1.4.1)`,
    WITH_CONTACT_FORM,
    async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await hoverContactSubmit(page);
    },
  );
}

/* Light mode, header and footer included, is in tests/light-mode.spec.ts and tests/footer.spec.ts. */
test.describe('dark mode reaches AAA contrast under the pointer (SC 1.4.6)', () => {
  test.use({ colorScheme: 'dark' });

  for (const route of ROUTES) {
    test(`${route}: hovered text is at least 7:1, large text included`, async ({
      page,
    }) => {
      await gotoSettled(page, route);
      expect(
        await hoveredTextBelowAaa(page, 'header, main, footer'),
        `${route}: hovered text below AAA in dark mode`,
      ).toEqual([]);
    });
  }
});

/** What marks a link without color: its underline, outline and edge. */
const shapeOf = (link: Locator): Promise<string> =>
  link.evaluate((el) => {
    const s = getComputedStyle(el);
    return [
      s.textDecorationLine,
      s.outlineStyle,
      s.borderBottomStyle,
      s.fontWeight,
    ].join(' ');
  });

const FOOTER_CURRENT = [
  ['/privacy', 'About This Site'],
  ['/about', 'Site'],
] as const;

for (const scheme of ['dark', 'light'] as const) {
  test.describe(`the footer's current page, ${scheme}`, () => {
    test.use({ colorScheme: scheme });
    for (const [route, name] of FOOTER_CURRENT) {
      test(`${route} is marked in "${name}" by more than color, and hover and focus do not copy the mark (SC 1.4.1)`, async ({
        page,
      }) => {
        await page.setViewportSize(DESKTOP_VIEWPORT);
        await gotoSettled(page, route);
        const nav = page
          .getByRole('contentinfo')
          .getByRole('navigation', { name, exact: true });
        const current = nav.locator('a[aria-current="page"]');
        await expect(current, `no current link in "${name}"`).toHaveCount(1);
        const rest = nav.locator('a:not([aria-current])').first();
        const currentShape = await shapeOf(current);
        const restShape = await shapeOf(rest);
        expect(
          currentShape,
          'the current link has the shape of any other',
        ).not.toBe(restShape);

        await rest.hover();
        expect(
          await shapeOf(rest),
          'a hovered link takes the current mark',
        ).not.toBe(currentShape);

        await current.focus();
        await page.keyboard.press('Tab');
        const focused = nav.locator('a:focus');
        await expect(
          focused,
          'Tab left the navigation or landed on the current link',
        ).not.toHaveAttribute('aria-current');
        const focusedShape = await shapeOf(focused);
        expect(focusedShape, 'focus draws nothing').not.toBe(restShape);
        expect(
          focusedShape,
          'a focused link looks like the current one',
        ).not.toBe(currentShape);
      });
    }
  });
}

for (const scheme of ['dark', 'light'] as const) {
  test.describe(`${scheme} mode`, () => {
    test.use({ colorScheme: scheme });

    test('hover is drawn and readable on a mobile menu link', async ({
      page,
    }) => {
      await page.setViewportSize(PHONE_VIEWPORT);
      await gotoSettled(page, '/');
      await page.getByRole('button', { name: 'Menu' }).click();
      const link = page
        .getByRole('dialog', { name: 'Menu' })
        .getByRole('link', { name: 'Blog' });
      await expectHoverReadsAndDiffers(page, link);
    });

    // SC 1.4.11: the current item is told apart by its fill or its edge.
    test('the current page stands apart from its siblings and reads', async ({
      page,
    }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT);
      await gotoSettled(page, '/about/');
      const found = (await page.evaluate(`(() => {
        ${PAGE_HELPERS}
        const nav = document.querySelector('header nav[aria-label="Primary"]');
        const current = nav.querySelector('a[aria-current="page"]');
        const sibling = nav.querySelector('a:not([aria-current])');
        if (!current || !sibling) return null;
        const ground = compositeBackground(nav);
        const fill = (el) => over(parse(getComputedStyle(el).backgroundColor), ground);
        const own = fill(current);
        const style = getComputedStyle(current);
        /* The edge is a border or an inset ring: "rgb(…) 0px 0px 0px 4px inset". */
        const ring = /^(rgba?\\([^)]*\\)) 0px 0px 0px [1-9][\\d.]*px inset/.exec(style.boxShadow);
        const edges = [
          parseFloat(style.borderTopWidth) > 0 && style.borderTopColor,
          ring && ring[1],
        ].filter(Boolean);
        const edge = Math.max(1, ...edges.map((color) => ratio(over(parse(color), ground), ground)));
        return {
          fromSibling: ratio(own, fill(sibling)),
          boundary: Math.max(ratio(own, ground), edge),
          text: ratio(over(parse(style.color), own), own),
        };
      })()`)) as {
        fromSibling: number;
        boundary: number;
        text: number;
      } | null;
      expect(
        found,
        'no current item and non-current sibling in the nav',
      ).not.toBeNull();
      expect(
        found!.fromSibling,
        'the current item is filled like its siblings',
      ).toBeGreaterThan(1);
      expect(
        found!.boundary,
        'neither the current fill nor its edge reaches 3:1 on the header',
      ).toBeGreaterThanOrEqual(NON_TEXT);
      expect(
        found!.text,
        'the current label on its fill',
      ).toBeGreaterThanOrEqual(AAA_TEXT);
    });
  });
}

/**
 * SC 1.4.11 measures a ring against what it touches: a chip's ring (offset plus
 * width) must not meet a neighbor's box plus its hard shadow. A joined chip's
 * inset ring ends on the shared edge; Firefox lays out in 1/60px units.
 */
test('a focused chip ring stays clear of the chips beside it', async ({
  page,
}) => {
  requireContent(CATEGORY_ROUTES.length > 0, NO_PUBLISHED_POST);
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await gotoSettled(page, `${CATEGORY_ROUTES[0]}/`);
  const { count, overlaps } = await page.evaluate((tolerance) => {
    const chips = [...document.querySelectorAll<HTMLElement>('main a.chip')];
    const reach = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      /* One entry per shadow layer; an inset layer casts nothing outward. */
      const offsets = s.boxShadow
        .split(/,(?![^(]*\))/)
        .filter((layer) => !layer.includes('inset'))
        .map((layer) => layer.match(/(-?\d+)px (-?\d+)px 0px 0px/))
        .filter((m): m is RegExpMatchArray => m !== null)
        .map((m): [number, number] => [Number(m[1]), Number(m[2])]);
      const [dx, dy] = offsets.at(-1) ?? [0, 0];
      return {
        l: r.left,
        t: r.top,
        r: r.right + Math.max(0, dx),
        b: r.bottom + Math.max(0, dy),
      };
    };
    const out: string[] = [];
    for (const chip of chips) {
      chip.focus();
      const s = getComputedStyle(chip);
      const ring = parseFloat(s.outlineOffset) + parseFloat(s.outlineWidth);
      const r = chip.getBoundingClientRect();
      const box = {
        l: r.left - ring,
        t: r.top - ring,
        r: r.right + ring,
        b: r.bottom + ring,
      };
      for (const other of chips) {
        if (other === chip) continue;
        const o = reach(other);
        const hit =
          box.l < o.r - tolerance &&
          box.r > o.l + tolerance &&
          box.t < o.b - tolerance &&
          box.b > o.t + tolerance;
        if (hit)
          out.push(
            `${chip.textContent?.trim()} touches ${other.textContent?.trim()}`,
          );
      }
    }
    return { count: chips.length, overlaps: out };
  }, SUBPIXEL_TOLERANCE);
  expect(
    count,
    'fewer than two chips, so nothing was compared',
  ).toBeGreaterThan(1);
  expect(overlaps).toEqual([]);
});

for (const scheme of ['dark', 'light'] as const) {
  test(
    `the contact submit's fill or edge stands off its block, ${scheme} (SC 1.4.11)`,
    WITH_CONTACT_FORM,
    async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await gotoSettled(page, '/contact');
      await expect(page.locator(CONTACT_SUBMIT)).toHaveCount(1);
      const against = (await page.evaluate(`(() => {
      ${PAGE_HELPERS}
      const button = document.querySelector('${CONTACT_SUBMIT}');
      const style = getComputedStyle(button);
      const block = compositeBackground(button.closest('.card'));
      const sides = [style.backgroundColor, style.borderTopColor].map(parse);
      return block && sides.every(Boolean)
        ? Math.max(...sides.map((side) => ratio(over(side, block), block)))
        : null;
    })()`)) as number | null;
      expect(
        against,
        'the button or its block has no resolvable fill',
      ).not.toBe(null);
      expect(
        against!,
        'the button fill and edge against the block it sits in',
      ).toBeGreaterThanOrEqual(NON_TEXT);
    },
  );
}

/** A header control on its own page, where the current mark and the focus ring share one place. */
const HEADER_CURRENT = ['/about/', '/contact/'] as const;

/** SC 2.4.13 asks for the area of a line this thick around the control. */
const INDICATOR_WIDTH = 2;

/** Pixels of `control` that keyboard focus repaints at 3:1 or more, and how many the indicator needs. */
const focusChange = async (
  page: Page,
  control: Locator,
): Promise<{ changed: number; needed: number }> => {
  await control.scrollIntoViewIfNeeded();
  const clip = await control.boundingBox();
  if (!clip) throw new Error('the control has no box to measure.');
  const capture = async (): Promise<Buffer> =>
    sharp(await page.screenshot({ clip, scale: 'css' }))
      .removeAlpha()
      .raw()
      .toBuffer();
  const rest = await capture();
  await page.keyboard.press('Tab');
  await control.focus();
  await expect(control).toBeFocused();
  const focused = await capture();
  const pairs = new Map<string, number>();
  for (let i = 0; i < rest.length; i += 3) {
    const before = rest.subarray(i, i + 3).join(' ');
    const after = focused.subarray(i, i + 3).join(' ');
    if (before === after) continue;
    const pair = `${before} ${after}`;
    pairs.set(pair, (pairs.get(pair) ?? 0) + 1);
  }
  const changed = (await page.evaluate(`(() => {
    ${PAGE_HELPERS}
    return ${JSON.stringify([...pairs])}.reduce((sum, [pair, count]) => {
      const [r, g, b, R, G, B] = pair.split(' ').map(Number);
      return ratio({ r, g, b, a: 1 }, { r: R, g: G, b: B, a: 1 }) >= ${NON_TEXT}
        ? sum + count
        : sum;
    }, 0);
  })()`)) as number;
  return {
    changed,
    needed: 2 * INDICATOR_WIDTH * (clip.width + clip.height),
  };
};

for (const colorScheme of ['dark', 'light'] as const)
  for (const route of HEADER_CURRENT)
    test(`keyboard focus shows on the header's current link on ${route} in ${colorScheme} mode (SC 2.4.7, 2.4.13)`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize(DESKTOP_VIEWPORT);
      await gotoSettled(page, route);
      const current = page.locator(
        '.header-slab [aria-current="page"]:visible',
      );
      await expect(current).toHaveCount(1);
      const { changed, needed } = await focusChange(page, current);
      expect(
        changed,
        `focus repaints ${changed} pixels at 3:1 or more; the indicator needs ${needed}`,
      ).toBeGreaterThanOrEqual(needed);
    });

/** A window wide enough for the text size tab on the right edge. */
const READING_TAB_VIEWPORT = { width: 1920, height: 900 };

for (const colorScheme of ['dark', 'light'] as const)
  test(`keyboard focus shows on a hovered text size control in ${colorScheme} mode (SC 2.4.7, 2.4.13)`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.setViewportSize(READING_TAB_VIEWPORT);
    await gotoSettled(page, '/about/');
    const tab = page.locator('.reading-tab');
    const opener = tab.locator('.reading-tab-button');
    const size = tab.locator('.text-size-button:not([aria-disabled="true"])');
    for (const [name, control] of [
      ['the tab', opener],
      ['a size button', size.first()],
    ] as const) {
      await control.hover();
      const { changed, needed } = await focusChange(page, control);
      expect(
        changed,
        `focus repaints ${changed} pixels of ${name} at 3:1 or more; the indicator needs ${needed}`,
      ).toBeGreaterThanOrEqual(needed);
      if (control === opener) await opener.click();
    }
  });

for (const colorScheme of ['dark', 'light'] as const)
  test(`keyboard focus shows on a link in a post's contents in ${colorScheme} mode (SC 2.4.7, 2.4.13)`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.setViewportSize(DESKTOP_VIEWPORT);
    requireContent(PUBLISHED_POST_ROUTES[0], NO_PUBLISHED_POST);
    await gotoSettled(page, PUBLISHED_POST_ROUTES[0]!);
    const link = page.locator('.post-contents a').first();
    await expect(link).toBeVisible();
    const { changed, needed } = await focusChange(page, link);
    expect(
      changed,
      `focus repaints ${changed} pixels at 3:1 or more; the indicator needs ${needed}`,
    ).toBeGreaterThanOrEqual(needed);
  });
