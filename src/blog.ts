import { getCollection, type CollectionEntry } from 'astro:content';
import { otherLang, type Lang } from './i18n';
import { visited } from './travel';
import { countries } from './worldmap';

export type Post = { entry: CollectionEntry<'blog'>; lang: Lang; slug: string };

async function allPosts(): Promise<Post[]> {
  // Drafts are visible in `astro dev` only.
  const entries = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return entries.map((entry) => {
    const [lang, slug] = entry.id.split('/') as [Lang, string];
    return { entry, lang, slug };
  });
}

/** Posts for the blog feed. */
export const feedPosts = async (lang: Lang) => (await listPosts(lang)).filter((p) => p.entry.data.feed);

/** Posts about one country, whether or not they are in the feed. */
export const countryPosts = async (lang: Lang, code: string) =>
  (await listPosts(lang)).filter((p) => p.entry.data.country?.includes(code));

/** Codes of the countries with at least one post. */
export const countriesWithPosts = async (): Promise<string[]> =>
  [...new Set((await allPosts()).flatMap((p) => p.entry.data.country ?? []))].sort();

/** Codes of all countries that have a page: visited ones and those with posts. */
export async function travelledCountries(): Promise<string[]> {
  const codes = new Set([...visited, ...(await allPosts()).flatMap((p) => p.entry.data.country ?? [])]);
  for (const code of codes) {
    if (!countries.has(code)) throw new Error(`Unknown country code "${code}" in src/travel.ts or a blog post`);
  }
  return [...codes];
}

/** Newest first; a post missing in `lang` appears in its other language. */
export async function listPosts(lang: Lang): Promise<Post[]> {
  const posts = await allPosts();
  const own = posts.filter((p) => p.lang === lang);
  const slugs = new Set(own.map((p) => p.slug));
  const rest = posts.filter((p) => p.lang !== lang && !slugs.has(p.slug));
  return [...own, ...rest].sort((a, b) => b.entry.data.date.valueOf() - a.entry.data.date.valueOf());
}

/** getStaticPaths for articles; link posts have no page of their own. */
export async function articlePaths(lang: Lang) {
  const articles = (await allPosts()).filter((p) => p.entry.data.type === 'article');
  return articles
    .filter((p) => p.lang === lang)
    .map((p) => ({
      params: { slug: p.slug },
      props: {
        entry: p.entry,
        translated: articles.some((o) => o.lang === otherLang(lang) && o.slug === p.slug),
      },
    }));
}
