import { territories } from './territories';

export const languages = ['de', 'en'] as const;
export type Lang = (typeof languages)[number];

export const siteName = 'Michael Firlus';

/** Links below the intro on the landing page */
export const profiles = [
  { name: 'Instagram', url: 'https://www.instagram.com/michaelfirlus/' },
  { name: 'GitHub', url: 'https://github.com/firlus' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/firlus/' },
];

export const ui = {
  de: {
    tagline:
      'Ich entwickle und betreibe Software, auf die es ankommt, reise an außergewöhnliche Orte und bewege etwas mit Kommunalpolitik und politischem Aktivismus.',
    homeTitle: 'Michael Firlus – Full-Stack Engineer & Co-Founder aus Freising',
    description:
      'Michael Firlus aus Freising: Full-Stack Engineer und Co-Founder von Rathauslotse und CiviReach. Software, KI, Reisen und Kommunalpolitik.',
    cvDescription:
      'Lebenslauf von Michael Firlus: Full-Stack Engineer und Co-Founder mit Schwerpunkt KI-Agenten, Laravel, TypeScript und SAP. Dazu Ehrenamt und Kenntnisse.',
    nav: { blog: 'Blog', map: 'Reisekarte', cv: 'Lebenslauf', about: 'Über mich' },
    legal: { label: 'Rechtliches', impressum: 'Impressum', datenschutz: 'Datenschutz' },
    navLabel: 'Hauptnavigation',
    skip: 'Zum Inhalt springen',
    switchTo: 'English',
    photoAlt: 'Michael Firlus auf einem Dach über der Stadt, davor eine große Pfütze',
    photo: { by: 'Bild von', place: 'Ehemaliges Observatorium des Pionierpalasts', city: 'Chișinău, Moldau' },
    blogIntro: 'Eigene Texte und Beiträge, in denen ich vorkomme.',
    blogDescription: 'Blog von Michael Firlus: eigene Texte über Software, Reisen und Politik und Beiträge aus anderen Medien.',
    empty: 'Hier steht noch nichts.',
    newTab: 'öffnet in neuem Tab',
    otherLanguage: 'auf Englisch',
    back: 'Alle Beiträge',
    map: {
      intro: 'Interaktive Weltkarte mit allen Ländern, in denen Michael Firlus schon war, mit Reiseberichten und Empfehlungen.',
      countryTitle: 'Reiseberichte und Empfehlungen',
      hint: 'Klick auf einen Kontinent und dann auf ein weißes Land, um Reiseberichte und Empfehlungen zu sehen.',
      label: 'Weltkarte',
      world: 'Welt',
      close: 'Schließen',
      continents: {
        europe: 'Europa',
        africa: 'Afrika',
        asia: 'Asien',
        'north-america': 'Nordamerika',
        'south-america': 'Südamerika',
        oceania: 'Ozeanien',
      },
      visited: 'besucht',
      notVisited: 'noch nicht besucht',
      count: 'Länder und Territorien besucht',
      unCountries: 'UN-Länder',
      unNote: 'Als UN-Länder zählen auch die Beobachterstaaten Vatikanstadt und Palästina.',
      report: 'Reisebericht',
      tip: 'Empfehlung',
      reports: 'Reiseberichte',
      tips: 'Empfehlungen',
      posts: { one: 'Beitrag', other: 'Beiträge' },
      empty: 'Hier war ich schon, aber geschrieben habe ich darüber noch nichts.',
    },
    today: 'heute',
    cv: { experience: 'Berufserfahrung', education: 'Ausbildung', volunteering: 'Ehrenamt', skills: 'Kenntnisse' },
  },
  en: {
    tagline:
      'I build and run software that matters, travel to exceptional places and make an impact with municipal politics and political activism.',
    homeTitle: 'Michael Firlus – Full-Stack Engineer & Co-Founder from Freising',
    description:
      'Michael Firlus from Freising, Germany: full-stack engineer and co-founder of Rathauslotse and CiviReach. Software, AI, travel and local politics.',
    cvDescription:
      'CV of Michael Firlus: full-stack engineer and co-founder focused on AI agents, Laravel, TypeScript and SAP, with civic engagement and skills.',
    nav: { blog: 'Blog', map: 'Travel map', cv: 'CV', about: 'About' },
    legal: { label: 'Legal', impressum: 'Legal notice', datenschutz: 'Privacy' },
    navLabel: 'Main navigation',
    skip: 'Skip to content',
    switchTo: 'Deutsch',
    photoAlt: 'Michael Firlus on a rooftop above the city, a large puddle in front',
    photo: { by: 'Picture by', place: 'Former observatory of the Pioneer Palace', city: 'Chișinău, Moldova' },
    blogIntro: 'My own writing, and articles I appear in.',
    blogDescription: 'Blog of Michael Firlus: original writing on software, travel and politics, and articles from other media.',
    empty: 'Nothing here yet.',
    newTab: 'opens in a new tab',
    otherLanguage: 'in German',
    back: 'All posts',
    map: {
      intro: 'Interactive world map of all the countries Michael Firlus has visited, with travel reports and recommendations.',
      countryTitle: 'Travel reports and recommendations',
      hint: 'Click a continent, then a white country, to see travel reports and recommendations.',
      label: 'World map',
      world: 'World',
      close: 'Close',
      continents: {
        europe: 'Europe',
        africa: 'Africa',
        asia: 'Asia',
        'north-america': 'North America',
        'south-america': 'South America',
        oceania: 'Oceania',
      },
      visited: 'visited',
      notVisited: 'not visited yet',
      count: 'countries and territories visited',
      unCountries: 'UN countries',
      unNote: 'UN countries include the observer states Vatican City and Palestine.',
      report: 'Travel report',
      tip: 'Recommendation',
      reports: 'Travel reports',
      tips: 'Recommendations',
      posts: { one: 'post', other: 'posts' },
      empty: 'I have been here, but have not written about it yet.',
    },
    today: 'today',
    cv: { experience: 'Experience', education: 'Education', volunteering: 'Civic engagement', skills: 'Skills' },
  },
} as const;

export const otherLang = (lang: Lang): Lang => (lang === 'de' ? 'en' : 'de');

/** path('en', 'blog') → '/en/blog/', path('de') → '/' */
export function path(lang: Lang, ...segments: string[]): string {
  const parts = [...(lang === 'de' ? [] : [lang]), ...segments];
  return parts.length ? `/${parts.join('/')}/` : '/';
}

export const countryName = (code: string, lang: Lang): string =>
  territories[code]?.name[lang] ?? new Intl.DisplayNames([lang], { type: 'region' }).of(code) ?? code;

export const formatDate = (date: Date, lang: Lang): string =>
  new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(date);
