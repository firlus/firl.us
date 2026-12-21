import type { APIRoute } from 'astro';
import { articlePaths, countriesWithPosts, feedPosts } from '../blog';
import { languages, otherLang, path } from '../i18n';
import { absolute } from '../seo';

// Same rules as the `noindex` props of the views: pages without content of their own are left out.
export const GET: APIRoute = async () => {
  const pages: { url: string; date?: Date; alternates: [string, string][] }[] = [];
  const both = async (...segments: string[]) => {
    for (const lang of languages)
      pages.push({ url: path(lang, ...segments), alternates: languages.map((l) => [l, path(l, ...segments)]) });
  };
  await both();
  await both('cv');
  if ((await feedPosts('de')).length) await both('blog');
  await both('map');
  for (const code of await countriesWithPosts()) await both('map', code.toLowerCase());
  for (const lang of languages) {
    for (const { params, props } of await articlePaths(lang)) {
      const alternates = props.translated ? [lang, otherLang(lang)] : [lang];
      pages.push({
        url: path(lang, 'blog', params.slug),
        date: props.entry.data.date,
        alternates: alternates.map((l) => [l, path(l, 'blog', params.slug)]),
      });
    }
  }
  const urls = pages.map(({ url, date, alternates }) =>
    [
      '<url>',
      `<loc>${absolute(url)}</loc>`,
      date ? `<lastmod>${date.toISOString().slice(0, 10)}</lastmod>` : '',
      ...(alternates.length > 1
        ? alternates.map(([l, p]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${absolute(p)}"/>`)
        : []),
      '</url>',
    ].join(''),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
