// Turns Natural Earth country borders into coarse, slightly separated shapes. Runs at build time only.
import { getCountryData, type TCountryCode } from 'countries-list';
import { geoNaturalEarth1, geoPath, type GeoContext } from 'd3-geo';
import iso from 'i18n-iso-countries';
import { feature, mergeArcs } from 'topojson-client';
import { topology as toTopology } from 'topojson-server';
import { filter, filterWeight, presimplify, simplify } from 'topojson-simplify';
import type { GeometryCollection, Topology } from 'topojson-specification';
import world from 'world-atlas/countries-50m.json';
import { cutOut, missing, overseas, territories } from './territories';

type Point = [number, number];
type Countries = Topology<{ countries: GeometryCollection<{}> }>;
/** Centre and size on the map */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Country extends Box {
  code: string;
  continent: Continent;
  path: string;
  tiny: boolean;
  /** Drawn with its own outline although it is tiny */
  island?: boolean;
}

export const WIDTH = 1600;
export const HEIGHT = 760;
const COARSENESS = 2.2; // higher = fewer corners
const GAP = 0.8; // distance of each border to the real border line
const TINY = 1.7; // radius of the hexagon that stands for very small countries

// Areas shown when a continent is opened: west, south, east, north
const views = {
  europe: [-13, 35, 44, 70],
  africa: [-19, -35, 52, 37],
  asia: [27, -10, 147, 58],
  'north-america': [-165, 8, -54, 74],
  'south-america': [-82, -55, -34, 12],
  oceania: [112, -47, 179, 0],
} as const;
export type Continent = keyof typeof views;
export const continentKeys = Object.keys(views) as Continent[];
const continentOf: Record<string, Continent> = {
  EU: 'europe',
  AF: 'africa',
  AS: 'asia',
  NA: 'north-america',
  SA: 'south-america',
  OC: 'oceania',
  AN: 'africa', // a few islands in the Southern Ocean
};
const continentOverrides: Record<string, Continent> = { GS: 'south-america' };

// Areas without an ISO code of their own
const codeOf: Record<string, string> = {
  Kosovo: 'XK',
  'Ashmore and Cartier Is.': 'AU',
  ...Object.fromEntries(Object.entries(territories).flatMap(([code, t]) => (t.shape ? [[t.shape, code]] : []))),
};

const area = (ring: Point[]) =>
  ring.reduce((sum, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return sum + (x * ny - nx * y) / 2;
  }, 0);

const contains = (ring: Point[], [x, y]: Point) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
};

/** Moves every edge inwards by `gap`; for holes, outwards into the country. */
function inset(ring: Point[], gap: number): Point[] {
  const side = Math.sign(area(ring)) * gap;
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length];
    const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const n1 = [-(p[1] - a[1]) / l1, (p[0] - a[0]) / l1], n2 = [-(b[1] - p[1]) / l2, (b[0] - p[0]) / l2];
    // Sharp corners would shoot far inwards, so limit the shift.
    const f = side / Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * f, p[1] + (n1[1] + n2[1]) * f];
  });
}

const round = (n: number) => Math.round(n * 10) / 10;
const toPath = (ring: Point[]) => `M${ring.map((p) => p.map(round).join(' ')).join('L')}Z`;
const box = (points: Point[]): Box => {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: round((l + r) / 2), y: round((t + b) / 2), w: round(r - l), h: round(b - t) };
};

/** Cuts a ring in two along a line between two of its corners: [the larger part, the smaller part] */
function split(ring: Point[], line: Point[]): [Point[], Point[]] {
  const open = ring.slice(0, -1);
  const nearest = ([x, y]: Point) => {
    const distances = open.map((p) => Math.hypot(p[0] - x, p[1] - y));
    return distances.indexOf(Math.min(...distances));
  };
  const from = nearest(line[0]), to = nearest(line[line.length - 1]);
  const inner = line.slice(1, -1);
  /** Along the ring from corner a to corner b, both included */
  const along = (a: number, b: number) => (a <= b ? open.slice(a, b + 1) : [...open.slice(a), ...open.slice(0, b + 1)]);
  const parts = [[...along(to, from), ...inner], [...along(from, to), ...inner.toReversed()]];
  const [large, small] = parts.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
  return [[...large, large[0]], [...small, small[0]]];
}

type Named = Topology<{ countries: GeometryCollection<{ name: string }> }>;

/** The map data with the territories that have no shape of their own there cut out of their countries */
function withTerritories(): Named {
  const source = world as unknown as Named;
  const collection = feature(source, source.objects.countries);
  for (const [code, { parent, border }] of Object.entries(territories)) {
    if (!border) continue;
    const country = collection.features.find((f) => iso.numericToAlpha2(String(f.id ?? '')) === parent);
    if (country?.geometry.type !== 'Polygon') throw new Error(`No simple shape for ${parent} to cut ${code} out of`);
    const [rest, territory] = split(country.geometry.coordinates[0] as Point[], border);
    country.geometry.coordinates[0] = rest;
    collection.features.push({
      type: 'Feature', properties: { name: code }, geometry: { type: 'Polygon', coordinates: [territory] },
    });
    codeOf[code] = code;
  }
  for (const [code, [x, y]] of Object.entries(missing)) {
    const d = 0.02;
    const square = [[x - d, y - d], [x - d, y + d], [x + d, y + d], [x + d, y - d], [x - d, y - d]];
    collection.features.push({
      type: 'Feature', properties: { name: code }, geometry: { type: 'Polygon', coordinates: [square] },
    });
    codeOf[code] = code;
  }
  return toTopology({ countries: collection }) as unknown as Named;
}

/** One geometry per country code */
function merged(): Countries {
  const topology = withTerritories();
  const parts = new Map<string, number[][][]>();
  for (const g of topology.objects.countries.geometries) {
    if (g.type !== 'Polygon' && g.type !== 'MultiPolygon') continue;
    const name = g.properties?.name ?? '';
    const code = codeOf[name] ?? iso.numericToAlpha2(String(g.id ?? ''));
    if (!code || code === 'AQ') continue;
    for (const polygon of g.type === 'Polygon' ? [g.arcs] : g.arcs) {
      let owner = code;
      const areas = cutOut.filter((c) => c.from === code);
      if (code === 'RU' || areas.length) {
        const outer = feature(topology, { type: 'Polygon', arcs: polygon }).geometry as GeoJSON.Polygon;
        const ring = outer.coordinates[0] as Point[];
        // The data set counts Crimea as Russian; under international law it is Ukrainian.
        if (code === 'RU' && contains(ring, [34.1, 45.2])) owner = 'UA';
        owner = areas.find(({ box: [w, s, e, n] }) => ring.every(([x, y]) => x > w && x < e && y > s && y < n))?.code ?? owner;
      }
      parts.set(owner, [...(parts.get(owner) ?? []), polygon]);
    }
  }
  const geometries = [...parts].map(([id, arcs]) => ({ ...mergeArcs(topology, [{ type: 'MultiPolygon', arcs }]), id }));
  return { ...topology, objects: { countries: { type: 'GeometryCollection', geometries } } } as Countries;
}

const shapes = (t: Countries) =>
  new Map(
    (feature(t, t.objects.countries).features as GeoJSON.Feature<GeoJSON.MultiPolygon>[])
      .filter((f) => f.geometry?.coordinates?.length)
      .map((f) => [String(f.id), f.geometry]),
  );

const original = merged();
const exact = shapes(original);
// Corners count by the size of the triangle they form. Europe's small countries keep more of them,
// the small territories and the countries around them most.
const detailed = [[28, 45.4, 30.2, 48.5], [32, 34.4, 34.7, 35.8], [39.9, 41, 46.8, 43.7]]; // Moldova, Cyprus, Georgia
const isDetailed = ([x, y]: Point) =>
  detailed.some(([west, south, east, north]) => x > west && x < east && y > south && y < north);
const weighted = presimplify(original, ([[ax, ay], [bx, by], [cx, cy]]) => {
  const size = Math.abs((ax - cx) * (by - ay) - (ax - bx) * (cy - ay)) / 2;
  const europe = bx > -12 && bx < 32 && by > 35 && by < 60;
  return size * Math.cos((by * Math.PI) / 180) * (isDetailed([bx, by]) ? 40 : europe ? 5 : 1);
});
// Drops islands, but not the small territories
const large = filterWeight(weighted, 0.9);
const kept = filter(weighted, (ring, interior) => {
  const polygon = { type: 'Polygon' as const, arcs: [ring as unknown as number[]] };
  const points = (feature(weighted, polygon).geometry as GeoJSON.Polygon).coordinates[0] as Point[];
  return large(ring, interior) || (Math.abs(area(points)) > 0.1 && points.every(isDetailed));
});
const coarse = shapes(simplify(kept, COARSENESS) as Countries);

const projection = geoNaturalEarth1()
  .fitExtent([[0, 0], [WIDTH, HEIGHT]], { type: 'GeometryCollection', geometries: [...exact.values()] })
  .precision(0);

/** Projected rings, collected through a minimal drawing context */
function project(shape: GeoJSON.Geometry): Point[][] {
  const rings: Point[][] = [];
  const context = {
    beginPath() {},
    arc() {},
    closePath() {},
    moveTo: (x: number, y: number) => void rings.push([[x, y]]),
    lineTo: (x: number, y: number) => {
      const ring = rings[rings.length - 1];
      if (ring.every((q) => Math.hypot(q[0] - x, q[1] - y) > 1e-6)) ring.push([x, y]);
    },
  } satisfies GeoContext;
  geoPath(projection, context)(shape);
  return rings.filter((r) => r.length > 2);
}

const largest = (rings: Point[][]) => rings.reduce((a, b) => (Math.abs(area(b)) > Math.abs(area(a)) ? b : a));

/** Removes the flattest corners until every one forms a triangle of at least `min` */
function coarsen(ring: Point[], min: number): Point[] {
  const points = [...ring];
  while (points.length > 4) {
    const sizes = points.map((p, i) =>
      Math.abs(area([points[(i + points.length - 1) % points.length], p, points[(i + 1) % points.length]])),
    );
    const smallest = Math.min(...sizes);
    if (smallest >= min) break;
    points.splice(sizes.indexOf(smallest), 1);
  }
  return points;
}

/** Outline of a small island group around its main island, enlarged to a little more than the hexagons */
function outline(rings: Point[][]): Point[][] | undefined {
  if (!rings.length) return;
  const main = largest(rings);
  if (main.length < 6) return;
  const centre = box(main);
  const reach = Math.max(centre.w, centre.h, 0.5) * 1.2;
  const group = rings.filter((ring) => {
    const b = box(ring);
    return Math.abs(area(ring)) > Math.abs(area(main)) * 0.25 && Math.hypot(b.x - centre.x, b.y - centre.y) < reach;
  });
  const xs = group.flat().map((p) => p[0]), ys = group.flat().map((p) => p[1]);
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const x = (l + r) / 2, y = (t + b) / 2;
  const scale = Math.max(1, (2.4 * TINY) / Math.max(r - l, b - t));
  const detail = Math.max(r - l, b - t) * scale * 0.04;
  return group.map((ring) =>
    coarsen(ring.map((p): Point => [x + (p[0] - x) * scale, y + (p[1] - y) * scale]), detail),
  );
}

function build(code: string, shape: GeoJSON.Geometry): Country {
  const continent = continentOverrides[code] ?? continentOf[getCountryData((territories[code]?.parent ?? code) as TCountryCode)?.continent] ?? 'europe';
  const real = box(largest(project(shape)));
  const rings = project(coarse.get(code) ?? shape);
  const main = rings.length ? largest(rings) : [];
  // Territories and their countries lie side by side: hexagons would cover each other.
  const keep = main.length > 0 && (code in territories || Object.values(territories).some((t) => t.parent === code));
  if (!keep && (!coarse.has(code) || Math.abs(area(main)) < TINY * TINY * 2)) {
    const island = overseas.has(code) && outline(project(shape));
    if (island) {
      const size = box(island.flat());
      return { code, continent, path: island.map(toPath).join(''), tiny: Math.max(size.w, size.h) < 5 * TINY, island: true, ...size };
    }
    const hexagon = [0, 1, 2, 3, 4, 5].map((i): Point => {
      const angle = (i * Math.PI) / 3;
      return [real.x + TINY * Math.cos(angle), real.y + TINY * Math.sin(angle)];
    });
    return { code, continent, path: toPath(hexagon), tiny: true, ...box(hexagon) };
  }
  const path = rings
    .map((ring) => {
      const small = inset(ring, Math.min(GAP, Math.sqrt(Math.abs(area(ring))) * 0.08));
      return Math.sign(area(small)) === Math.sign(area(ring)) ? toPath(small) : '';
    })
    .join('');
  return { code, continent, path, tiny: false, ...box(main) };
}

export const countries = new Map([...exact].map(([code, shape]) => [code, build(code, shape)]));

export const continents = Object.fromEntries(
  continentKeys.map((key) => {
    const [west, south, east, north] = views[key];
    const edge: Point[] = [];
    for (let i = 0; i <= 10; i++) {
      const lon = west + ((east - west) * i) / 10, lat = south + ((north - south) * i) / 10;
      for (const p of [[lon, south], [lon, north], [west, lat], [east, lat]]) edge.push(projection(p as Point)!);
    }
    return [key, box(edge)];
  }),
) as Record<Continent, Box>;

/** Russia belongs to Europe; east of the Urals a click on the world map opens Asia. */
export const URAL = round(projection([60, 60])![0]);
