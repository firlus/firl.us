// Turns Natural Earth country borders into coarse, slightly separated shapes. Runs at build time only.
import { getCountryData, type TCountryCode } from 'countries-list';
import { geoNaturalEarth1, geoPath, type GeoContext } from 'd3-geo';
import iso from 'i18n-iso-countries';
import { feature, mergeArcs } from 'topojson-client';
import { filter, filterWeight, presimplify, simplify } from 'topojson-simplify';
import type { GeometryCollection, Topology } from 'topojson-specification';
import world from 'world-atlas/countries-50m.json';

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

// Areas without an ISO code of their own, assigned to the country they belong to by ISO.
const partOf: Record<string, string> = { Somaliland: 'SO', 'N. Cyprus': 'CY', 'Ashmore and Cartier Is.': 'AU' };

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

/** One geometry per ISO code */
function merged(): Countries {
  const topology = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
  const parts = new Map<string, number[][][]>();
  for (const g of topology.objects.countries.geometries) {
    if (g.type !== 'Polygon' && g.type !== 'MultiPolygon') continue;
    const name = g.properties?.name ?? '';
    const code = partOf[name] ?? (name === 'Kosovo' ? 'XK' : iso.numericToAlpha2(String(g.id ?? '')));
    if (!code || code === 'AQ') continue;
    for (const polygon of g.type === 'Polygon' ? [g.arcs] : g.arcs) {
      // The data set counts Crimea as Russian; under international law it is Ukrainian.
      let owner = code;
      if (code === 'RU') {
        const outer = feature(topology, { type: 'Polygon', arcs: polygon }).geometry as GeoJSON.Polygon;
        if (contains(outer.coordinates[0] as Point[], [34.1, 45.2])) owner = 'UA';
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
// Corners count by the size of the triangle they form. Europe's small countries keep more of them.
const weighted = presimplify(original, ([[ax, ay], [bx, by], [cx, cy]]) => {
  const size = Math.abs((ax - cx) * (by - ay) - (ax - bx) * (cy - ay)) / 2;
  const europe = bx > -12 && bx < 32 && by > 35 && by < 60;
  return size * Math.cos((by * Math.PI) / 180) * (europe ? 5 : 1);
});
const coarse = shapes(simplify(filter(weighted, filterWeight(weighted, 0.9)), COARSENESS) as Countries);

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

function build(code: string, shape: GeoJSON.Geometry): Country {
  const continent = continentOf[getCountryData(code as TCountryCode)?.continent] ?? 'europe';
  const real = box(largest(project(shape)));
  const rings = project(coarse.get(code) ?? shape);
  const main = rings.length ? largest(rings) : [];
  if (!coarse.has(code) || Math.abs(area(main)) < TINY * TINY * 2) {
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
