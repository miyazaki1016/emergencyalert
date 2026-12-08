// Nearest designated emergency shelters (指定緊急避難場所) — case #432
// (Emergency Mode Phase 2).
//
// Data source: Geospatial Information Authority of Japan (国土地理院),
// "指定緊急避難場所・指定避難所データ", distributed as GeoJSON tiles
// (skhb01..skhb08, zoom 10), one layer per hazard kind. This module holds
// only pure logic — tile maths, parsing, de-duplication, distance and
// filtering. Names, addresses and remarks are the source data verbatim;
// nothing here derives or alters shelter information.
//
// Layer numbers follow GSI's disaster1..disaster8 flags:
//   1 洪水 / 2 崖崩れ・土石流・地滑り / 3 高潮 / 4 地震 /
//   5 津波 / 6 大規模な火事 / 7 内水氾濫 / 8 火山現象

export const SHELTER_TILE_ZOOM = 10;
export const ALL_SHELTER_LAYERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const DISASTER_LABELS: Record<number, string> = {
  1: "洪水",
  2: "土砂災害",
  3: "高潮",
  4: "地震",
  5: "津波",
  6: "大規模な火事",
  7: "内水氾濫",
  8: "火山",
};

export interface Shelter {
  name: string;
  address: string;
  remarks: string | null;
  lat: number;
  lon: number;
  /** Hazard kinds (1..8) this place is designated for, per GSI flags. */
  disasters: number[];
}

export interface LatLon {
  lat: number;
  lon: number;
}

export function shelterTileUrl(layer: number, x: number, y: number): string {
  const id = `skhb${String(layer).padStart(2, "0")}`;
  return `https://cyberjapandata.gsi.go.jp/xyz/${id}/${SHELTER_TILE_ZOOM}/${x}/${y}.geojson`;
}

export function tileFor(lat: number, lon: number, zoom: number = SHELTER_TILE_ZOOM): { x: number; y: number } {
  const n = 2 ** zoom;
  const x = Math.floor(((lon + 180) / 360) * n);
  const latRad = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
  return { x, y };
}

/** The tile itself plus its 8 neighbours, centre first. */
export function tilesAround(lat: number, lon: number): { x: number; y: number }[] {
  const { x, y } = tileFor(lat, lon);
  const tiles: { x: number; y: number }[] = [{ x, y }];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx !== 0 || dy !== 0) tiles.push({ x: x + dx, y: y + dy });
    }
  }
  return tiles;
}

/** Geographic bounds of a tile, for edge-distance checks. */
export function tileBounds(x: number, y: number, zoom: number = SHELTER_TILE_ZOOM): { north: number; south: number; west: number; east: number } {
  const n = 2 ** zoom;
  const west = (x / n) * 360 - 180;
  const east = ((x + 1) / n) * 360 - 180;
  const latOf = (ty: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * ty) / n))) * 180) / Math.PI;
  return { north: latOf(y), south: latOf(y + 1), west, east };
}

interface GsiFeatureCollection {
  features?: {
    geometry?: { type?: string; coordinates?: number[] };
    properties?: Record<string, unknown>;
  }[];
}

/** Parse one GSI shelter tile. Malformed features are skipped, never guessed. */
export function parseShelterTile(json: unknown): Shelter[] {
  const fc = json as GsiFeatureCollection;
  if (!fc || !Array.isArray(fc.features)) return [];
  const shelters: Shelter[] = [];
  for (const feature of fc.features) {
    const coords = feature.geometry?.coordinates;
    const props = feature.properties ?? {};
    if (feature.geometry?.type !== "Point" || !coords || coords.length < 2) continue;
    const [lon, lat] = coords;
    if (typeof lat !== "number" || typeof lon !== "number") continue;
    const name = typeof props.name === "string" ? props.name : "";
    if (!name) continue;
    const disasters: number[] = [];
    for (let kind = 1; kind <= 8; kind++) {
      if (props[`disaster${kind}`] === 1) disasters.push(kind);
    }
    shelters.push({
      name,
      address: typeof props.address === "string" ? props.address : "",
      remarks: typeof props.remarks === "string" && props.remarks ? props.remarks : null,
      lat,
      lon,
      disasters,
    });
  }
  return shelters;
}

function shelterKey(shelter: Shelter): string {
  return `${shelter.name}|${shelter.lon.toFixed(6)},${shelter.lat.toFixed(6)}`;
}

/**
 * Merge shelter lists fetched from several layers/tiles. The same place
 * appears once per layer it serves; duplicates are folded by name +
 * coordinates and their hazard flags are unioned.
 */
export function mergeShelters(lists: Shelter[][]): Shelter[] {
  const byKey = new Map<string, Shelter>();
  for (const list of lists) {
    for (const shelter of list) {
      const key = shelterKey(shelter);
      const existing = byKey.get(key);
      if (!existing) {
        byKey.set(key, { ...shelter, disasters: [...shelter.disasters] });
      } else {
        for (const kind of shelter.disasters) {
          if (!existing.disasters.includes(kind)) existing.disasters.push(kind);
        }
        existing.disasters.sort((a, b) => a - b);
        if (!existing.remarks && shelter.remarks) existing.remarks = shelter.remarks;
      }
    }
  }
  return [...byKey.values()];
}

export function distanceKm(a: LatLon, b: LatLon): number {
  const earthRadiusKm = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

export interface ShelterWithDistance extends Shelter {
  distanceKm: number;
}

/**
 * Nearest shelters to `origin`. When `layers` is given, only places
 * designated for at least one of those hazard kinds are kept.
 */
export function nearestShelters(
  shelters: Shelter[],
  origin: LatLon,
  options: { layers?: number[] | null; limit?: number } = {},
): ShelterWithDistance[] {
  const { layers = null, limit = 10 } = options;
  const layerSet = layers && layers.length > 0 ? new Set(layers) : null;
  return shelters
    .filter(shelter => !layerSet || shelter.disasters.some(kind => layerSet.has(kind)))
    .map(shelter => ({ ...shelter, distanceKm: distanceKm(origin, shelter) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

/**
 * Distance from a point inside a tile to the nearest tile edge (km).
 * Used to decide whether the centre tile alone can hold the true
 * nearest results, or the neighbouring tiles must be fetched too.
 */
export function distanceToTileEdgeKm(point: LatLon, x: number, y: number): number {
  const bounds = tileBounds(x, y);
  const candidates: LatLon[] = [
    { lat: bounds.north, lon: point.lon },
    { lat: bounds.south, lon: point.lon },
    { lat: point.lat, lon: bounds.west },
    { lat: point.lat, lon: bounds.east },
  ];
  return Math.min(...candidates.map(edge => distanceKm(point, edge)));
}

/**
 * Map currently-issued emergency information to the GSI shelter layers
 * that match it (case #432 design: the mapping is data, so new warning
 * kinds from case #431 slot in here). Returns null when nothing is in
 * effect that shelters are designated for — the list then stays
 * unfiltered. Wind/snow warnings have no shelter designation and
 * contribute nothing.
 */
export function layersForEmergency(items: { category: string; kindName: string; cancelled?: boolean }[]): number[] | null {
  const layers = new Set<number>();
  for (const item of items) {
    if (item.cancelled) continue;
    if (item.category === "tsunami") {
      layers.add(5);
      continue;
    }
    if (item.kindName.includes("土砂災害警戒情報")) layers.add(2);
    if (item.kindName.includes("大雨") || item.kindName.includes("洪水")) {
      layers.add(1);
      layers.add(2);
      layers.add(7);
    }
    if (item.kindName.includes("高潮")) layers.add(3);
  }
  return layers.size > 0 ? [...layers].sort((a, b) => a - b) : null;
}
