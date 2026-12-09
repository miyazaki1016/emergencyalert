// Links into the hazard map (Issue #490): /emergency sends readers to
// /hazard-map centred on the warned municipality with the layers that
// match the warning kind already on. The coordinates that travel in
// the URL are municipality representative points — public reference
// data already used for the national map's municipality points
// (nationalMapMunicipalityPoints.json) — never the reader's own
// location. The hazard map screen itself still never sends or stores
// the reader's coordinates (see HazardMap.tsx).

import {
  HAZARD_LAYERS, SEDIMENT_LAYER_IDS, type HazardLayerId,
} from "./hazardMapLayers";

/** Zoom for a municipality-centred hazard map: block level, readable. */
export const HAZARD_LINK_ZOOM = 14;

const FLOOD_LAYERS: readonly HazardLayerId[] = ["flood", "inland-water"];

/**
 * Layers to switch on for a warning, by its emergency category and
 * JMA kind name. Kind names arrive both in the classic form
 * （大雨警報） and the level-prefixed form （レベル４大雨危険警報）;
 * substring matching covers both. Warning kinds with no corresponding
 * hazard layer （暴風・大雪・波浪など） map to no layers — the link
 * still centres the map on the municipality.
 */
export function hazardLayersForEmergency(category: string, kindName: string): HazardLayerId[] {
  switch (category) {
    case "sediment":
      return [...SEDIMENT_LAYER_IDS];
    case "tsunami":
      return ["tsunami"];
    case "river_flood":
    case "senjo_forecast":
      return [...FLOOD_LAYERS];
    case "weather": {
      if (kindName.includes("高潮")) return ["storm-surge"];
      if (kindName.includes("津波")) return ["tsunami"];
      if (kindName.includes("大雨") || kindName.includes("洪水") || kindName.includes("浸水")) {
        return [...FLOOD_LAYERS];
      }
      return [];
    }
    default:
      return [];
  }
}

/**
 * Hazard kinds the entrance screen (Issue #492) offers as
 * "最初に表示する災害". Each kind is a named bundle of the existing
 * layer definitions: 洪水・内水 is the pair the heavy-rain warnings
 * open with, 土砂災害 is the sediment group. The entrance hands the
 * chosen bundle to the map through the same layers parameter the
 * /emergency links use, so every route into the map opens it the
 * same way.
 */
export type HazardEntranceKindId = "flood-inland" | "storm-surge" | "tsunami" | "sediment";

export interface HazardEntranceKind {
  id: HazardEntranceKindId;
  label: string;
  layers: HazardLayerId[];
}

export const HAZARD_ENTRANCE_KINDS: readonly HazardEntranceKind[] = [
  { id: "flood-inland", label: "洪水・内水", layers: [...FLOOD_LAYERS] },
  { id: "storm-surge", label: "高潮", layers: ["storm-surge"] },
  { id: "tsunami", label: "津波", layers: ["tsunami"] },
  { id: "sediment", label: "土砂災害", layers: [...SEDIMENT_LAYER_IDS] },
];

/** The kind the entrance preselects when nothing else is known. */
export const DEFAULT_HAZARD_ENTRANCE_KIND: HazardEntranceKind = HAZARD_ENTRANCE_KINDS[0];

export function hazardEntranceKind(id: string): HazardEntranceKind {
  return HAZARD_ENTRANCE_KINDS.find(kind => kind.id === id) ?? DEFAULT_HAZARD_ENTRANCE_KIND;
}

/**
 * The entrance kind whose layer bundle is exactly the given set, or
 * null when no bundle matches — so a layers-only arrival (no centre)
 * can preselect the matching kind without inventing a selection.
 */
export function matchHazardEntranceKind(layers: readonly HazardLayerId[]): HazardEntranceKind | null {
  const wanted = new Set(layers);
  return (
    HAZARD_ENTRANCE_KINDS.find(
      kind => kind.layers.length === wanted.size && kind.layers.every(id => wanted.has(id)),
    ) ?? null
  );
}

/**
 * The entrance kind whose layer bundle is exactly the given set, so a
 * layers-only arrival (no centre) can preselect the matching kind.
 * Falls back to the default kind when no bundle matches.
 */
export function hazardEntranceKindForLayers(layers: readonly HazardLayerId[]): HazardEntranceKind {
  return matchHazardEntranceKind(layers) ?? DEFAULT_HAZARD_ENTRANCE_KIND;
}

/** Every hazard layer, in HAZARD_LAYERS order. */
export const ALL_HAZARD_LAYER_IDS: readonly HazardLayerId[] = HAZARD_LAYERS.map(layer => layer.id);

/**
 * Initial layers for a move from the entrance to the map (owner
 * decision, 2026-12-09, Issue #492):
 * - a kind the reader explicitly chose at the entrance opens with
 *   only that kind's layers on;
 * - a place chosen on its own (address search / current location /
 *   map picker, no kind chosen) opens with every layer on — the
 *   reader came to see all the risks at that place, and which hazards
 *   apply is only clear once they look. NHK's hazard map starts from
 *   the same all-on state.
 * This governs only moves that pass through the entrance; the map
 * opened directly with no parameters keeps its own initial state.
 */
export function hazardEntranceInitialLayers(kindId: HazardEntranceKindId | null): HazardLayerId[] {
  if (kindId === null) return [...ALL_HAZARD_LAYER_IDS];
  return [...hazardEntranceKind(kindId).layers];
}

/** Build a /hazard-map URL centred on a municipality point. */
export function hazardMapHref(
  point: readonly [number, number],
  layers: readonly HazardLayerId[],
  zoom: number = HAZARD_LINK_ZOOM,
): string {
  const params = new URLSearchParams({
    lat: point[0].toFixed(5),
    lng: point[1].toFixed(5),
    z: String(zoom),
  });
  if (layers.length > 0) params.set("layers", layers.join(","));
  return `/hazard-map?${params.toString()}`;
}

export interface HazardMapQuery {
  /** Municipality centre to open on, or null for the default Japan view. */
  center: [number, number] | null;
  /** Initial zoom when a centre is given; null falls back to HAZARD_LINK_ZOOM. */
  zoom: number | null;
  /** Layers to switch on initially, in HAZARD_LAYERS order. */
  layers: HazardLayerId[];
}

// Bounds of the area the municipality points cover (Japan, including
// the remote islands). Anything outside is treated as no centre, so a
// hand-edited URL cannot throw the map somewhere meaningless.
const LAT_RANGE: readonly [number, number] = [20, 46.5];
const LNG_RANGE: readonly [number, number] = [122, 154.5];

function parseCoordinate(raw: string | undefined, range: readonly [number, number]): number | null {
  if (raw === undefined) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < range[0] || value > range[1]) return null;
  return value;
}

/** Parse and validate the /hazard-map query parameters. */
export function parseHazardMapQuery(params: {
  lat?: string;
  lng?: string;
  z?: string;
  layers?: string;
}): HazardMapQuery {
  const lat = parseCoordinate(params.lat, LAT_RANGE);
  const lng = parseCoordinate(params.lng, LNG_RANGE);
  const center: [number, number] | null = lat !== null && lng !== null ? [lat, lng] : null;

  let zoom: number | null = null;
  if (params.z !== undefined) {
    const parsed = Number(params.z);
    if (Number.isFinite(parsed)) zoom = Math.min(17, Math.max(2, Math.trunc(parsed)));
  }

  const requested = new Set((params.layers ?? "").split(",").map(part => part.trim()));
  const layers = HAZARD_LAYERS.map(layer => layer.id).filter(id => requested.has(id));
  return { center, zoom, layers };
}
