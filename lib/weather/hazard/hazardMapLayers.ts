// Hazard map overlay layers for the national map (Issue #485).
//
// Source: ハザードマップポータルサイト (国土交通省・国土地理院), which
// distributes the 「重ねるハザードマップ」 risk layers as XYZ raster
// tiles for real-time loading into websites and applications.
// https://disaportal.gsi.go.jp/hazardmap/copyright/opendata.html
//
// Terms for the layers below: the portal's open-data terms (PDL1.0) —
// no application, commercial and non-commercial use alike, attribution
// required. The attribution text is HAZARD_ATTRIBUTION /
// HAZARD_SOURCE_LABEL.
//
// Deliberately NOT included: 土砂災害警戒区域 (土石流／急傾斜地の崩壊／
// 地すべり) and 雪崩危険箇所. Those tiles are derived from 国土数値情報,
// and the portal states for each of them that use requires agreeing to
// the 国土数値情報ダウンロードサイトコンテンツ利用規約 and to each
// prefecture's own terms on the download site — a step beyond the
// portal's open-data terms, left to the owner. Add them here only once
// that has been settled.
//
// Coverage is NOT nationwide-uniform for any layer (see coverageNote),
// so a place without colour is never "safe": HAZARD_COMMON_NOTES must
// be shown wherever these layers are displayed.

export type HazardLayerId = "flood" | "inland-water" | "storm-surge" | "tsunami";

export interface HazardLayer {
  id: HazardLayerId;
  label: string;
  /** Portal tile URL template (XYZ PNG), read directly at display time. */
  tileUrl: string;
  minZoom: number;
  maxZoom: number;
  /** What the layer shows and where its coverage stops. */
  coverageNote: string;
}

const TILE_BASE = "https://disaportaldata.gsi.go.jp/raster";

export const HAZARD_LAYERS: readonly HazardLayer[] = [
  {
    id: "flood",
    label: "洪水",
    tileUrl: `${TILE_BASE}/01_flood_l2_shinsuishin_data/{z}/{x}/{y}.png`,
    minZoom: 2,
    maxZoom: 17,
    coverageNote:
      "洪水浸水想定区域（想定最大規模）。国管理河川と都道府県管理河川の統合版ですが、都道府県管理分は許諾が得られた都道府県分のみ配信されています。",
  },
  {
    id: "inland-water",
    label: "内水氾濫",
    tileUrl: `${TILE_BASE}/02_naisui_data/{z}/{x}/{y}.png`,
    minZoom: 2,
    maxZoom: 17,
    coverageNote:
      "内水（雨水出水）浸水想定区域。掲載は65市町村のみで、河川の氾濫や高潮による浸水は含まれません。",
  },
  {
    id: "storm-surge",
    label: "高潮",
    tileUrl: `${TILE_BASE}/03_hightide_l2_shinsuishin_data/{z}/{x}/{y}.png`,
    minZoom: 2,
    maxZoom: 17,
    coverageNote: "高潮浸水想定区域。掲載は18都道府県のみです。",
  },
  {
    id: "tsunami",
    label: "津波",
    tileUrl: `${TILE_BASE}/04_tsunami_newlegend_data/{z}/{x}/{y}.png`,
    minZoom: 2,
    maxZoom: 17,
    coverageNote: "津波浸水想定。掲載は40都道府県のみです。",
  },
];

export const HAZARD_SOURCE_LABEL = "出典：ハザードマップポータルサイト";

export const HAZARD_ATTRIBUTION =
  '<a href="https://disaportal.gsi.go.jp/hazardmap/copyright/opendata.html">出典：ハザードマップポータルサイト</a>';

export const HAZARD_COMMON_NOTES: readonly string[] = [
  "色が付いていない場所も安全とは限りません。データが整備・配信されていない地域があります。",
  "市町村が作成したハザードマップと表示が異なる場合があります。最新かつ詳細な情報は、お住まいの市町村のハザードマップで確認してください。",
];

export function hazardLayerById(id: HazardLayerId): HazardLayer {
  const layer = HAZARD_LAYERS.find(candidate => candidate.id === id);
  if (!layer) throw new Error(`unknown hazard layer: ${id}`);
  return layer;
}

/**
 * Zoom ceiling of the dedicated hazard map screen. Hazard zones are
 * read at block level, so the map goes as deep as the tiles are
 * published (every layer above is z2–z17). The national rain map's own
 * ceiling is 9 (municipal level, tuned for the rain forecast) — the
 * hazard map is a separate screen precisely so it can zoom deeper
 * without touching that.
 */
export const HAZARD_MAX_MAP_ZOOM = 17;

/** Toggle one layer in the active set, keeping HAZARD_LAYERS order. */
export function toggleHazardLayer(
  active: readonly HazardLayerId[],
  id: HazardLayerId,
): HazardLayerId[] {
  const next = new Set(active);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return HAZARD_LAYERS.map(layer => layer.id).filter(candidate => next.has(candidate));
}
