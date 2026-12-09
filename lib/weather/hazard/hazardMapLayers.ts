// Hazard map overlay layers for the national map (Issue #485).
//
// Source: ハザードマップポータルサイト (国土交通省・国土地理院), which
// distributes the 「重ねるハザードマップ」 risk layers as XYZ raster
// tiles for real-time loading into websites and applications.
// https://disaportal.gsi.go.jp/hazardmap/copyright/opendata.html
//
// Terms for the flood / inland-water / storm-surge / tsunami layers:
// the portal's open-data terms (PDL1.0) — no application, commercial
// and non-commercial use alike, attribution required. The attribution
// text is HAZARD_ATTRIBUTION / HAZARD_SOURCE_LABEL.
//
// The sediment layers (土石流／急傾斜地の崩壊／地すべり) are derived
// from 国土数値情報 (土砂災害警戒区域データ A33), and the portal asks
// users to agree to the 国土数値情報ダウンロードサイトコンテンツ
// 利用規約 and each prefecture's terms. That was settled on
// 2026-12-09 (Issue #490): the current A33 terms (2025 edition, CC BY
// 4.0 with restrictions) impose no application or notification duty;
// the prefectural conditions are met by attribution and the notes in
// SEDIMENT_NOTES. 京都府 restricts secondary use to non-commercial
// use; the owner has decided this site is and stays non-commercial, so
// the sediment layers are shown nationwide on that basis (revisit if
// the site ever becomes commercial). Their source line is
// SEDIMENT_SOURCE_LABEL.
//
// Deliberately NOT included: 雪崩危険箇所 — a separate dataset
// (土砂災害危険箇所, Heisei 22) that is out of scope for Issue #490.
//
// Coverage is NOT nationwide-uniform for any layer (see coverageNote),
// so a place without colour is never "safe": HAZARD_COMMON_NOTES must
// be shown wherever these layers are displayed.

export type HazardLayerId =
  | "flood"
  | "inland-water"
  | "storm-surge"
  | "tsunami"
  | "sediment-debris-flow"
  | "sediment-steep-slope"
  | "sediment-landslide";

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
  {
    id: "sediment-debris-flow",
    label: "土石流",
    tileUrl: `${TILE_BASE}/05_dosekiryukeikaikuiki/{z}/{x}/{y}.png`,
    minZoom: 2,
    maxZoom: 17,
    coverageNote: "土砂災害警戒区域（土石流）。渓流から土石流が流れ出すおそれのある区域です。",
  },
  {
    id: "sediment-steep-slope",
    label: "急傾斜地の崩壊",
    tileUrl: `${TILE_BASE}/05_kyukeishakeikaikuiki/{z}/{x}/{y}.png`,
    minZoom: 2,
    maxZoom: 17,
    coverageNote: "土砂災害警戒区域（急傾斜地の崩壊）。がけ崩れのおそれのある区域です。",
  },
  {
    id: "sediment-landslide",
    label: "地すべり",
    tileUrl: `${TILE_BASE}/05_jisuberikeikaikuiki/{z}/{x}/{y}.png`,
    minZoom: 2,
    maxZoom: 17,
    coverageNote: "土砂災害警戒区域（地すべり）。地すべりのおそれのある区域です。",
  },
];

/** The three sediment （土砂災害警戒区域） layers, toggled as a group. */
export const SEDIMENT_LAYER_IDS: readonly HazardLayerId[] = [
  "sediment-debris-flow",
  "sediment-steep-slope",
  "sediment-landslide",
];

export function isSedimentLayer(id: HazardLayerId): boolean {
  return SEDIMENT_LAYER_IDS.includes(id);
}

export const HAZARD_SOURCE_LABEL = "出典：ハザードマップポータルサイト";

export const HAZARD_ATTRIBUTION =
  '<a href="https://disaportal.gsi.go.jp/hazardmap/copyright/opendata.html">出典：ハザードマップポータルサイト</a>';

export const HAZARD_COMMON_NOTES: readonly string[] = [
  "色が付いていない場所も安全とは限りません。データが整備・配信されていない地域があります。",
  "市町村が作成したハザードマップと表示が異なる場合があります。最新かつ詳細な情報は、お住まいの市町村のハザードマップで確認してください。",
];

/**
 * Source line for the sediment layers, as published on the portal's
 * open-data page: the tiles are GSI's processing of the MLIT
 * 国土数値情報 sediment-hazard-zone data (Issue #490).
 */
export const SEDIMENT_SOURCE_LABEL =
  "土砂災害警戒区域の出典：国土交通省政策統括官付地理空間情報課「国土数値情報（令和７年度土砂災害警戒区域）」をもとに国土地理院が加工したデータを、ハザードマップポータルサイト経由で表示しています。";

/**
 * Notes specific to the sediment data's nature (A33 terms, Issue
 * #490). They complement HAZARD_COMMON_NOTES without repeating them:
 * the common notes already cover "uncoloured is not safe" and checking
 * the municipality's own hazard map.
 */
export const SEDIMENT_NOTES: readonly string[] = [
  "土砂災害警戒区域は概略の位置を示すもので、精度は縮尺1/25,000〜1/50,000相当です。法定の図書ではありません。",
  "区域の指定・解除は随時行われますが、この表示への反映には時間差があり、指定済みの区域でも表示されていない場合があります。",
  "申請など、根拠を示す必要がある資料には使えません。正確な情報は都道府県の所管機関でも確認してください。",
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

/**
 * Toggle the sediment group as a whole: all three on, unless all three
 * are already on, in which case all three go off. Individual sediment
 * layers are then fine-tuned with toggleHazardLayer.
 */
export function toggleSedimentLayers(active: readonly HazardLayerId[]): HazardLayerId[] {
  const next = new Set(active);
  const allOn = SEDIMENT_LAYER_IDS.every(id => next.has(id));
  for (const id of SEDIMENT_LAYER_IDS) {
    if (allOn) next.delete(id);
    else next.add(id);
  }
  return HAZARD_LAYERS.map(layer => layer.id).filter(candidate => next.has(candidate));
}
