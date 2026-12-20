/*
 * Turns `<abbr title="…">` in a post into the markup of
 * src/components/Abbr.astro (SC 3.1.4), so feeds and the .md copy keep a plain
 * `<abbr>`. The two must stay in step.
 */

const abbrId = (short) =>
  `abbr-${short.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

const text = (value) => ({ type: 'text', value });

/* A suffix or punctuation glued to the abbreviation, "DDoSed." or "QA,": Abbr's `after` prop. */
const GLUED = /^[^\s]+/;

const element = (tagName, properties, children) => ({
  type: 'element',
  tagName,
  properties,
  children,
});

const insideLink = (node, ctx) => {
  for (let up = ctx.parent(node); up; up = ctx.parent(up)) {
    if (up.type === 'element' && up.tagName === 'a') return true;
  }
  return false;
};

export const postAbbr = {
  name: 'post-abbr',

  element: {
    filter: ['abbr'],

    visit(node, ctx) {
      const long = node.properties?.title;
      if (typeof long !== 'string' || long.trim() === '') {
        throw new Error(
          'post-abbr: an <abbr> in a post needs a title with its expansion.',
        );
      }
      /* The abbr becomes a button, and a button inside a link is invalid nested interactive content. */
      if (insideLink(node, ctx)) {
        throw new Error(
          'post-abbr: an <abbr> in a post cannot sit inside a link. Move it out of the link text.',
        );
      }
      const short = ctx.textContent(node).trim();
      const id = abbrId(short);
      const siblings = ctx.parent(node)?.children ?? [];
      const next = siblings[(ctx.indexOf(node) ?? -1) + 1];
      const after =
        next?.type === 'text' ? (next.value.match(GLUED)?.[0] ?? '') : '';
      if (after) ctx.replaceNode(next, text(next.value.slice(after.length)));
      ctx.replaceNode(
        node,
        element('span', { dataAbbr: '', className: ['abbr-unit'] }, [
          element(
            'button',
            {
              type: 'button',
              className: ['abbr-trigger'],
              popoverTarget: id,
              ariaDescribedBy: id,
            },
            [element('abbr', {}, [text(short)])],
          ),
          element(
            'span',
            { className: ['abbr-tip'], id, popover: '', role: 'tooltip' },
            [text(long.trim())],
          ),
          ...(after ? [text(after)] : []),
        ]),
      );
    },
  },
};
