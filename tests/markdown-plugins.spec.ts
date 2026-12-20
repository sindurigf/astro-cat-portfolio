import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, relative, resolve } from 'node:path';
import { expect, test } from './test';
import { itemAt } from '../src/lib/defined';
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import { linkListItem } from '../src/plugins/link-list-item.mjs';
import { postAbbr } from '../src/plugins/post-abbr.mjs';
import { captionChildren, postFigure } from '../src/plugins/post-figure.mjs';
import {
  PHOTOGRAPHERS,
  SCREENSHOT_SOURCES,
  type LicensedPhoto,
} from '../src/lib/credits';
import { NODE } from './tags';
import { BLOG_CONTENT_DIR } from './routes';

type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

const childAt = (node: Node, index: number): Node =>
  itemAt(node.children ?? [], index);

const el = (tagName: string, children: Node[] = [], properties = {}): Node => ({
  type: 'element',
  tagName,
  properties,
  children,
});
const text = (value: string): Node => ({ type: 'text', value });

/* The visitor context the content pipeline hands a plugin, over a real tree. */
const contextFor = (root: Node, fileURL?: URL) => {
  const parents = new Map<Node, Node>();
  const index = (node: Node) =>
    node.children?.forEach((child) => {
      parents.set(child, node);
      index(child);
    });
  index(root);
  const textContent = (node: Node): string =>
    node.type === 'text'
      ? (node.value ?? '')
      : (node.children ?? []).map(textContent).join('');
  return {
    fileURL,
    parent: (node: Node) => parents.get(node),
    textContent,
    setProperty: (node: Node, key: string, value: unknown) => {
      node.properties = { ...(node.properties ?? {}), [key]: value };
    },
    replaceNode: (old: Node, replacement: Node) => {
      const parent = parents.get(old)!;
      parent.children = parent.children!.map((c) =>
        c === old ? replacement : c,
      );
      parents.set(replacement, parent);
    },
  };
};

const marked = (li: Node) =>
  ((li.properties?.className as string[] | undefined) ?? []).length > 0;

test.describe('link-list-item', NODE, () => {
  test('marks a list item that is only a link, through bold', () => {
    const link = el('a', [text('Astro')], { href: '/' });
    const li = el('li', [el('strong', [link])]);
    linkListItem.element.visit(link, contextFor(el('ul', [li])));
    expect(marked(li)).toBe(true);
  });

  test('leaves a list item whose link sits in a sentence', () => {
    const link = el('a', [text('Astro')], { href: '/' });
    const li = el('li', [text('I work on '), link, text(' daily.')]);
    linkListItem.element.visit(link, contextFor(el('ul', [li])));
    expect(marked(li), 'a link in a sentence takes the inline exception').toBe(
      false,
    );
  });
});

/* Paths only, unless passed as `fileURL`: then the plugin reads the post for a `cover`. */
const POST_URL = pathToFileURL(resolve(BLOG_CONTENT_DIR, 'any-post.md'));
const PHOTO = relative(
  dirname(fileURLToPath(POST_URL)),
  resolve('tests/fixtures/photo-4x3.png'),
);
const PORTRAIT_PHOTO = relative(
  dirname(fileURLToPath(POST_URL)),
  resolve('tests/fixtures/photo-3x4.png'),
);

test.describe('post-figure', NODE, () => {
  test('a captioned photo alone in its paragraph becomes a figure with a credit', async () => {
    const img = el('img', [], {
      src: PHOTO,
      alt: 'Two friends',
      title: 'Photo: Someone',
    });
    const p = el('p', [img]);
    const root = el('root', [p]);
    await postFigure().element.visit(img, contextFor(root, POST_URL));
    const figure = childAt(root, 0);
    expect(figure.tagName).toBe('figure');
    const caption = figure.children!.find((c) => c.tagName === 'figcaption');
    expect(caption, 'the title became no caption').toBeDefined();
  });

  for (const [prefix, name, href] of [
    ['Photo: ', 'License and Credit', PHOTOGRAPHERS['License and Credit']],
    ['Screenshot: ', 'Example Project', SCREENSHOT_SOURCES['Example Project']],
  ] as const) {
    test(`a "${prefix}${name}" caption links the listed source`, async () => {
      const img = el('img', [], {
        src: PHOTO,
        alt: 'x',
        title: `${prefix}${name}`,
      });
      const root = el('root', [el('p', [img])]);
      await postFigure().element.visit(img, contextFor(root, POST_URL));
      const caption = childAt(root, 0).children!.find(
        (c) => c.tagName === 'figcaption',
      )!;
      const anchor = caption.children!.find((c) => c.tagName === 'a');
      expect(anchor?.properties?.href, `${name} is not linked`).toBe(href);
    });
  }

  test('a Creative Commons photo credit links its source and short license', () => {
    const photo: LicensedPhoto = {
      photographer: 'License and Credit',
      title: 'A Fixture Photo',
      titleInCaption: false,
      source: 'https://photos.example/fixture',
      sourceName: 'Photos Example',
      license: 'Creative Commons Attribution 4.0',
      licenseShort: 'CC BY 4.0',
      licenseHref: 'https://creativecommons.org/licenses/by/4.0/',
      changes: 'cropped',
    };
    const nodes: Node[] = captionChildren(
      'Photo: License and Credit',
      '../../assets/photos/cc-fixture.jpg',
      { 'cc-fixture': photo },
    );
    const textOf = (node: Node): string =>
      node.type === 'text'
        ? String(node.value)
        : (node.children ?? []).map(textOf).join('');
    const caption = nodes.map(textOf).join('');
    const [name, license] = nodes.filter((node) => node.tagName === 'a');

    expect(caption, 'the caption does not open with "Photo: "').toMatch(
      /^Photo: /,
    );
    expect(name?.properties?.href, 'the name does not link the photo').toBe(
      photo.source,
    );
    if (!name) throw new Error('The caption has no photographer link.');
    expect(textOf(name)).toBe(photo.photographer);
    expect(license?.properties?.href, 'the license is not linked').toBe(
      photo.licenseHref,
    );
    if (!license) throw new Error('The caption has no license link.');
    expect(textOf(license), 'the license link is not its short name').toBe(
      photo.licenseShort,
    );
    for (const dropped of [photo.title, photo.sourceName, photo.changes]) {
      expect(caption, `the caption still says "${dropped}"`).not.toContain(
        dropped,
      );
    }
  });

  test('a Creative Commons photo whose license asks for the title links title, name and license', () => {
    const photo: LicensedPhoto = {
      photographer: 'License and Credit',
      title: 'A Fixture Photo',
      titleInCaption: true,
      source: 'https://photos.example/fixture',
      sourceName: 'Photos Example',
      license: 'Creative Commons Attribution 2.0',
      licenseShort: 'CC BY 2.0',
      licenseHref: 'https://creativecommons.org/licenses/by/2.0/',
      changes: 'cropped',
    };
    const nodes: Node[] = captionChildren(
      'Photo: License and Credit',
      '../../assets/photos/cc-fixture.jpg',
      { 'cc-fixture': photo },
    );
    const textOf = (node: Node): string =>
      node.type === 'text'
        ? String(node.value)
        : (node.children ?? []).map(textOf).join('');
    const links = nodes.filter((node) => node.tagName === 'a');
    const linkTo = (href: string) =>
      links.find((node) => node.properties?.href === href);

    expect(nodes.map(textOf).join(''), 'the caption is out of order').toBe(
      `Photo: ${photo.title} by ${photo.photographer} (${photo.licenseShort})`,
    );
    expect(
      textOf(linkTo(photo.source)!),
      'the title does not link the photo',
    ).toBe(photo.title);
    expect(
      textOf(linkTo(PHOTOGRAPHERS['License and Credit'])!),
      'the name does not link the photographer',
    ).toBe(photo.photographer);
    expect(
      textOf(linkTo(photo.licenseHref)!),
      'the license link is not its short name',
    ).toBe(photo.licenseShort);
  });

  test('a Creative Commons photo credited to someone else fails the build', () => {
    const photo: LicensedPhoto = {
      photographer: 'License and Credit',
      title: 'A Fixture Photo',
      titleInCaption: false,
      source: 'https://photos.example/fixture',
      sourceName: 'Photos Example',
      license: 'Creative Commons Attribution 4.0',
      licenseShort: 'CC BY 4.0',
      licenseHref: 'https://creativecommons.org/licenses/by/4.0/',
      changes: 'cropped',
    };
    expect(() =>
      captionChildren('Photo: Someone Else', 'cc-fixture.jpg', {
        'cc-fixture': photo,
      }),
    ).toThrow(/LICENSED_PHOTOS names/);
  });

  test('a photo not in LICENSED_PHOTOS gets no license text', () => {
    expect(
      captionChildren('Photo: License and Credit', 'other.jpg', {}).length,
      'a license was added to an unlicensed photo',
    ).toBe(2);
  });

  test('a credit naming an unlisted source stays plain text', async () => {
    const img = el('img', [], {
      src: PHOTO,
      alt: 'x',
      title: 'Screenshot: Nobody Listed',
    });
    const root = el('root', [el('p', [img])]);
    await postFigure().element.visit(img, contextFor(root, POST_URL));
    const caption = childAt(root, 0).children!.find(
      (c) => c.tagName === 'figcaption',
    )!;
    expect(
      caption.children!.some((c) => c.tagName === 'a'),
      'an unlisted source was linked',
    ).toBe(false);
  });

  test('an uncaptioned photo alone in a post paragraph still becomes a figure', async () => {
    const img = el('img', [], { src: PHOTO, alt: 'Two friends' });
    const root = el('root', [el('p', [img])]);
    await postFigure().element.visit(img, contextFor(root, POST_URL));
    const figure = childAt(root, 0);
    expect(figure.tagName).toBe('figure');
    expect(
      figure.children!.some((c) => c.tagName === 'figcaption'),
      'an empty caption was added',
    ).toBe(false);
  });

  test('a portrait figure is marked and sized to the measure, a landscape to the page', async () => {
    const figureFor = async (src: string) => {
      const img = el('img', [], { src, alt: 'x', title: 'Photo: Someone' });
      const root = el('root', [el('p', [img])]);
      await postFigure().element.visit(img, contextFor(root, POST_URL));
      return childAt(root, 0);
    };
    const sizesOf = (figure: Awaited<ReturnType<typeof figureFor>>) =>
      String(childAt(childAt(figure, 0), 1).properties?.sizes);
    const portrait = await figureFor(PORTRAIT_PHOTO);
    const landscape = await figureFor(PHOTO);
    expect(portrait.properties?.className).toEqual(['figure-portrait']);
    expect(landscape.properties?.className).toBeUndefined();
    expect(sizesOf(portrait), 'a portrait slot passes the measure').toContain(
      '36rem)',
    );
    expect(sizesOf(portrait)).not.toContain('80rem');
    expect(
      sizesOf(landscape),
      'a landscape slot stops at the measure',
    ).toContain('80rem');
  });

  test('an image inside a sentence keeps its paragraph and its title', async () => {
    const img = el('img', [], { src: PHOTO, alt: 'x', title: 'kept' });
    const p = el('p', [text('See '), img, text(' here.')]);
    const root = el('root', [p]);
    await postFigure().element.visit(img, contextFor(root, POST_URL));
    expect(root.children![0]).toBe(p);
    expect(img.properties?.sizes).toBeTruthy();
  });

  const priorities = async (url: URL): Promise<boolean[]> => {
    const plugin = postFigure();
    const images = [1, 2].map(() => el('img', [], { src: PHOTO, alt: 'x' }));
    const root = el(
      'root',
      images.map((img) => el('p', [text('in '), img])),
    );
    for (const img of images) {
      await plugin.element.visit(img, contextFor(root, url));
    }
    return images.map((img) => img.properties?.priority === true);
  };

  test('a post with a cover gives none of its body images priority', async () => {
    expect(
      await priorities(POST_URL),
      'the cover is the first image; a body image would compete with it.',
    ).toEqual([false, false]);
  });
});

/* Build correctness and SC 3.1.4: a post's abbreviation without an expansion fails the build. */
test(
  'post-abbr expands a titled abbr and fails the build on an untitled one',
  NODE,
  async () => {
    const processor = await createSatteriMarkdownProcessor({
      features: { rawHtml: true },
      hastPlugins: [postAbbr] as never,
      syntaxHighlight: false,
    });
    const titled = await processor.render(
      'We did <abbr title="quality assurance">QA</abbr>.',
      { fileURL: pathToFileURL(resolve(BLOG_CONTENT_DIR, 'abbr.md')) },
    );
    expect(titled.code, 'the expansion is missing from the output').toContain(
      'quality assurance',
    );
    await expect(
      processor.render('We did <abbr>QA</abbr>.', {
        fileURL: pathToFileURL(resolve(BLOG_CONTENT_DIR, 'abbr.md')),
      }),
    ).rejects.toThrow('needs a title');
  },
);

/* Build correctness and accessibility: an abbr inside a link would build a button inside an <a>, invalid nested interactive content. */
test('post-abbr fails the build on an abbr inside a link', NODE, async () => {
  const processor = await createSatteriMarkdownProcessor({
    features: { rawHtml: true },
    hastPlugins: [postAbbr] as never,
    syntaxHighlight: false,
  });
  await expect(
    processor.render(
      'See [the <abbr title="quality assurance">QA</abbr> notes](/qa/).',
      { fileURL: pathToFileURL(resolve(BLOG_CONTENT_DIR, 'abbr.md')) },
    ),
  ).rejects.toThrow('cannot sit inside a link');
});
