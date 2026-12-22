// Territories that run themselves but are recognised by few or no states. ISO has no codes for them;
// these come from its range for private use (XA–XZ), like the widely used XK for Kosovo.
import type { Lang } from './i18n';

interface Territory {
  /** Country it belongs to by ISO; decides the continent */
  parent: string;
  name: Record<Lang, string>;
  /** Name in the map data, if it has a shape of its own there */
  shape?: string;
  /** Otherwise its border with the rest of the parent country, from one end on the parent's outline to the other */
  border?: [number, number][];
}

// Borders: Natural Earth, ne_50m_admin_0_breakaway_disputed_areas (public domain)
// prettier-ignore
export const territories: Record<string, Territory> = {
  XN: { parent: 'CY', name: { de: 'Nordzypern', en: 'Northern Cyprus' }, shape: 'N. Cyprus' },
  XS: { parent: 'SO', name: { de: 'Somaliland', en: 'Somaliland' }, shape: 'Somaliland' },
  XT: {
    parent: 'MD',
    name: { de: 'Transnistrien', en: 'Transnistria' },
    // Simplified and moved west by up to 20 km: at its real width it would vanish in places.
    border: [[29.92, 46.54], [29.5, 46.6], [29.2, 46.9], [28.88, 47.15], [28.85, 47.5], [28.65, 47.85], [28.46, 48.09]],
  },
  XH: {
    parent: 'GE',
    name: { de: 'Abchasien', en: 'Abkhazia' },
    border: [
      [42.09, 43.2], [42.1, 43.14], [42.02, 43.05], [41.94, 42.99], [41.91, 42.92], [41.93, 42.86], [41.9, 42.81],
      [41.93, 42.65], [41.86, 42.59], [41.72, 42.5], [41.58, 42.4],
    ],
  },
  XO: {
    parent: 'GE',
    name: { de: 'Südossetien', en: 'South Ossetia' },
    border: [
      [44.2, 42.65], [44.35, 42.51], [44.39, 42.46], [44.55, 42.36], [44.6, 42.34], [44.62, 42.3], [44.64, 42.18],
      [44.62, 42.14], [44.54, 42.03], [44.49, 42], [44.34, 42], [44.3, 42.01], [44.25, 42.07], [44.22, 42.09],
      [44.18, 42.09], [44.13, 42.12], [44.08, 42.17], [44.01, 42.17], [43.94, 42.15], [43.91, 42.13], [43.83, 42.06],
      [43.81, 42.06], [43.78, 42.09], [43.75, 42.11], [43.7, 42.1], [43.66, 42.11], [43.61, 42.15], [43.6, 42.2],
      [43.62, 42.25], [43.64, 42.28], [43.61, 42.3], [43.58, 42.34], [43.58, 42.37], [43.57, 42.39], [43.57, 42.54],
      [43.6, 42.61], [43.7, 42.67], [43.74, 42.71], [43.78, 42.75],
    ],
  },
};

/** Overseas and other dependent territories with an ISO code of their own: separate places on the map */
// prettier-ignore
export const overseas = new Set([
  'BL', 'GF', 'GP', 'MF', 'MQ', 'NC', 'PF', 'PM', 'RE', 'TF', 'WF', 'YT', // France
  'AI', 'BM', 'FK', 'GG', 'GI', 'GS', 'IM', 'IO', 'JE', 'KY', 'MS', 'PN', 'SH', 'TC', 'VG', // United Kingdom
  'AW', 'BQ', 'CW', 'SX', // Netherlands
  'AS', 'GU', 'MP', 'PR', 'VI', // United States
  'AX', 'CC', 'CK', 'CX', 'FO', 'GL', 'HM', 'NF', 'NU', 'SJ', 'TK', // Finland, Australia, New Zealand, Denmark, Norway
]);

/** Those that the map data counts as part of another country: [west, south, east, north] around them */
export const cutOut: { from: string; code: string; box: [number, number, number, number] }[] = [
  { from: 'FR', code: 'GP', box: [-62, 15.7, -60.9, 16.6] },
  { from: 'FR', code: 'MQ', box: [-61.4, 14.3, -60.7, 15] },
  { from: 'FR', code: 'GF', box: [-55, 2, -51, 6] },
  { from: 'FR', code: 'RE', box: [55, -21.5, 56, -20.7] },
  { from: 'FR', code: 'YT', box: [44.8, -13.2, 45.5, -12.5] },
  { from: 'NL', code: 'BQ', box: [-69, 11.9, -62.8, 17.8] },
  { from: 'NO', code: 'SJ', box: [-10, 70.7, -7, 71.3] },
  { from: 'NO', code: 'SJ', box: [10, 74, 34, 81] },
  { from: 'NZ', code: 'TK', box: [-173, -10, -171, -8] },
];

/** Those that are missing in the map data: longitude and latitude */
export const missing: Record<string, [number, number]> = { GI: [-5.35, 36.14], CX: [105.63, -10.49], CC: [96.83, -12.17] };

/** UN members and the observer states Vatican City and Palestine */
export const isUnCountry = (code: string) =>
  !(code in territories) && !overseas.has(code) && !['XK', 'TW', 'HK', 'MO', 'EH'].includes(code);
