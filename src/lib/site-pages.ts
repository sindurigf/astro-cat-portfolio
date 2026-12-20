import {
  categoryLabel,
  getCategoriesWithPosts,
  getPostsByTag,
  getSortedPosts,
  tagLabel,
} from './blog';
import { BRAND_SECTIONS, BRAND_PATH, brandHref } from './brand-sections';
import { NAV_LINKS } from './nav';
import {
  ACCESSIBILITY_PATH,
  BLOG_PATH,
  CONTACT_PATH,
  CREDITS_PATH,
  PRIVACY_PATH,
  SITE_FEED_PATH,
  SITE_MAP_PATH,
  categoryHref,
  postHref,
  tagHref,
} from './paths';
import type { MatchablePage } from './page-match';
import { CV_PATH } from './profiles';

export interface SiteMapSection {
  title: string;
  pages: MatchablePage[];
}

/* Every page with a second way in (SC 2.4.5); tests/multiple-ways.spec.ts holds it to the build. */
export const siteMapSections = async (): Promise<SiteMapSection[]> => [
  {
    title: 'Pages',
    pages: [
      ...NAV_LINKS.filter(({ href }) => href !== BLOG_PATH).map(
        ({ label, href }) => ({ title: label, path: href }),
      ),
      { title: 'Contact', path: CONTACT_PATH },
    ],
  },
  {
    title: 'Blog',
    pages: [
      { title: 'All Posts', path: BLOG_PATH },
      ...(await getCategoriesWithPosts()).map((category) => ({
        title: categoryLabel(category),
        path: categoryHref(category),
      })),
      ...(await getSortedPosts()).map((post) => ({
        title: post.data.title,
        path: postHref(post.id),
      })),
    ],
  },
  {
    title: 'Topics',
    pages: [...(await getPostsByTag()).keys()].map((tag) => ({
      title: `Posts Tagged ${tagLabel(tag)}`,
      path: tagHref(tag),
    })),
  },
  {
    title: 'About This Site',
    pages: [
      { title: 'Accessibility', path: ACCESSIBILITY_PATH },
      { title: 'Privacy', path: PRIVACY_PATH },
      { title: 'Credits', path: CREDITS_PATH },
      { title: 'Brand', path: BRAND_PATH },
    ],
  },
];

/* The pages a lost visitor may have meant: the 404 page matches the address against these. */
export const sitePages = async (): Promise<MatchablePage[]> => {
  return [
    ...NAV_LINKS.map(({ label, href }) => ({ title: label, path: href })),
    { title: 'Contact', path: CONTACT_PATH },
    { title: 'Brand', path: BRAND_PATH },
    { title: 'Accessibility', path: ACCESSIBILITY_PATH },
    { title: 'Privacy', path: PRIVACY_PATH },
    { title: 'Credits', path: CREDITS_PATH },
    { title: 'Site Map', path: SITE_MAP_PATH },
    ...(CV_PATH ? [{ title: 'CV', path: CV_PATH }] : []),
    ...(await getCategoriesWithPosts()).map((category) => ({
      title: categoryLabel(category),
      path: categoryHref(category),
    })),
    ...[...(await getPostsByTag()).keys()].map((tag) => ({
      title: tagLabel(tag),
      path: tagHref(tag),
    })),
    { title: 'RSS Feed', path: SITE_FEED_PATH },
    ...(await getSortedPosts()).map((post) => ({
      title: post.data.title,
      path: postHref(post.id),
    })),
    ...BRAND_SECTIONS.map(({ slug, title }) => ({
      title,
      path: brandHref(slug),
    })),
  ];
};
