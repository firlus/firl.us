import { path, profiles, siteName, ui, type Lang } from './i18n';

const site = import.meta.env.SITE;
export const absolute = (p: string) => new URL(p, site).href;

/** Preview for links shared in messengers and social networks, 1200 × 630 */
export const shareImage = absolute('/og.jpg');

type Thing = Record<string, unknown>;
const personId = absolute('/#person');
const websiteId = absolute('/#website');

const person = (lang: Lang): Thing => ({
  '@type': 'Person',
  '@id': personId,
  name: siteName,
  givenName: 'Michael',
  familyName: 'Firlus',
  url: absolute('/'),
  image: { '@type': 'ImageObject', url: shareImage, width: 1200, height: 630, creditText: '@joana.bayraktar' },
  jobTitle: 'Full-Stack Software Engineer',
  description: ui[lang].tagline,
  worksFor: [
    { '@type': 'Organization', name: 'Rathauslotse', url: 'https://rathauslotse.de/' },
    { '@type': 'Organization', name: 'CiviReach UG' },
  ],
  homeLocation: { '@type': 'City', name: 'Freising' },
  knowsAbout: ['AI agents', 'Large language models', 'Laravel', 'TypeScript', 'PostgreSQL', 'SAP', 'GovTech'],
  knowsLanguage: ['de', 'en', 'fr', 'it'],
  sameAs: profiles.map((p) => p.url),
});

export interface Crumb { name: string; href: string }

/** Everything search engines get as JSON-LD: the person, the website, this page and the way to it. */
export function structuredData(page: {
  lang: Lang;
  url: string;
  title: string;
  description: string;
  type?: 'WebPage' | 'ProfilePage' | 'CollectionPage';
  crumbs?: Crumb[];
  article?: { headline: string; date: Date; countries: string[] };
}): string {
  const { lang, url, title, description, type = 'WebPage', crumbs = [], article } = page;
  const graph: Thing[] = [
    person(lang),
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: siteName,
      url: absolute('/'),
      inLanguage: ['de', 'en'],
      publisher: { '@id': personId },
    },
    {
      '@type': type,
      '@id': url,
      url,
      name: title,
      description,
      inLanguage: lang,
      isPartOf: { '@id': websiteId },
      ...(type === 'ProfilePage' ? { mainEntity: { '@id': personId } } : {}),
      ...(crumbs.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    },
  ];
  if (crumbs.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [{ name: siteName, href: path(lang) }, ...crumbs].map(({ name, href }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: absolute(href),
      })),
    });
  }
  if (article) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: article.headline,
      description,
      datePublished: article.date.toISOString(),
      inLanguage: lang,
      image: shareImage,
      author: { '@id': personId },
      publisher: { '@id': personId },
      mainEntityOfPage: { '@id': url },
      ...(article.countries.length ? { about: article.countries.map((name) => ({ '@type': 'Country', name })) } : {}),
    });
  }
  // "<" escaped, so that no text can close the script element
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}
