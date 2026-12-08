// Emergency Mode (Phase 1: case #407; capture expansion: case #431):
// parse JMA disaster-prevention XML telegrams (PULL feeds) and build the
// "currently in effect" state for every disaster-level warning —
//   weather:   every 警報 kind in the VPWW53 telegrams (大雨・洪水・
//              大雪・暴風・暴風雪・波浪・高潮, plus every 特別警報 kind)
//   sediment:  土砂災害警戒情報 (VXWW50) — the telegrams' own titles
//              carry the current official name, レベル４土砂災害
//              危険警報, which is what the state records (see
//              sedimentDisplayKindName below)
//   tsunami:   津波警報・大津波警報
//   river:     指定河川洪水予報 at 氾濫警戒情報 and above (VXKO53/54)
//   senjo:     線状降水帯直前予測 (VPBS50, case #447) — a timed
//              forecast that lapses three hours after its latest
//              telegram instead of being cancelled.
// 注意報 never enter the state.
//
// Data principle: this code never decides what counts as a disaster. It
// follows the Japan Meteorological Agency's own issue / correction /
// cancellation telegrams as they are, keyed on the kind names the
// telegrams themselves carry, and keeps the headline text verbatim.

export const HEAVY_RAIN_SPECIAL_KIND = "大雨特別警報";
export const SEDIMENT_KIND = "土砂災害警戒情報";
export const SENJO_FORECAST_KIND = "線状降水帯直前予測";
// A 直前予測 telegram speaks about the next three hours ("今後3時間
// 以内"), so a senjo_forecast row lives for three hours after its
// latest telegram and then lapses — the product has no cancellation
// telegram, and a lapsed forecast is not a cancellation.
export const SENJO_FORECAST_HOLD_MS = 3 * 3_600_000;
export const TSUNAMI_MAJOR_KIND = "大津波警報";
export const TSUNAMI_WARNING_KIND = "津波警報";
export const EMERGENCY_HOLD_MS = 10 * 60_000; // D3: hold the face 10 min after full cancellation.

// River-flood kinds at warning level and above, in the pre-2026
// names the telegrams used to print (氾濫警戒情報 and above;
// 氾濫注意情報 stays out). Current telegrams print the levelled
// names (レベル３氾濫警報, レベル４氾濫危険警報), which the
// level rule in targetAreas captures; these markers remain for
// the older names.
const RIVER_ALERT_MARKERS = ["氾濫警戒情報", "氾濫危険情報", "氾濫発生情報"];

// A weather kind is warning-level when its name ends with 警報 — which
// covers both 警報 and 特別警報 names and never matches 注意報.
export function isWarningKind(kindName: string): boolean {
  return kindName.endsWith("警報");
}

// Display tiers, by alert level (owner decision 2026-12-07):
//   face  — level 5: every 特別警報 kind, tsunami warnings and
//           氾濫発生情報. The globe takes over completely (glow,
//           framing, band, other layers step aside): lives are
//           already in danger at this level.
//   band  — level 4: sediment-disaster alerts and 氾濫危険情報. The
//           last stage at which people can still act, so the globe
//           shows the emergency band — but no takeover: level 4 is
//           issued somewhere in the country too often for the full
//           treatment, which would cheapen the level-5 moment.
//   layer — level 3: plain 警報 kinds and 氾濫警戒情報. Map markers
//           and the /emergency list only.
// Since the 2026 revision of the disaster-prevention information
// system, kind names themselves carry the alert level as a prefix
// (レベル３氾濫警報, レベル４大雨危険警報, レベル４土砂災害
// 危険警報). When a name carries that prefix, the prefix decides
// the tier: it is the JMA's own grading, so the display follows it
// rather than a mapping of ours. Names without a prefix keep the
// rules above.
export type EmergencyTier = "face" | "band" | "layer";

const FULLWIDTH_DIGITS = "１２３４５";

// The alert level a kind name carries as its レベルN prefix, or
// null when the name carries none.
export function levelOfKindName(kindName: string): number | null {
  const match = kindName.match(/レベル([1-5１-５])/);
  if (!match) return null;
  const digit = match[1];
  return digit >= "1" && digit <= "5" ? Number(digit) : FULLWIDTH_DIGITS.indexOf(digit) + 1;
}

export function tierFor(category: EmergencyCategory, kindName: string): EmergencyTier {
  if (category === "tsunami") return "face";
  if (kindName.endsWith("特別警報")) return "face";
  if (category === "river_flood" && kindName.includes("氾濫発生情報")) return "face";
  const level = levelOfKindName(kindName);
  if (level === 5) return "face";
  if (level === 4) return "band";
  if (level === 3) return "layer";
  if (category === "sediment") return "band";
  if (category === "river_flood" && kindName.includes("氾濫危険情報")) return "band";
  // 線状降水帯直前予測 (case #447): a linear rain band is predicted
  // within three hours — the last stage at which people can still
  // act, so it rides the band like the other level-4 items. The
  // occurrence information (顕著な大雨に関する情報) will take the
  // face tier when it is captured.
  if (category === "senjo_forecast") return "band";
  return "layer";
}

export type TelegramCategory = "weather_warning" | "tsunami" | "sediment" | "river_flood" | "senjo_forecast" | "other";
export type EmergencyCategory = "weather" | "tsunami" | "sediment" | "river_flood" | "senjo_forecast";

export interface TelegramItem {
  areaCode: string;
  areaName: string;
  kindNames: string[];
}

export interface ParsedTelegram {
  controlTitle: string;
  // The Head block's own Title: for sediment telegrams this is
  // "<prefecture><official kind name>" (佐賀県レベル４土砂災害
  // 危険警報) — the current official name lives here, while the
  // Control title and InfoKind keep the product name.
  headTitle: string;
  publishingOffice: string;
  infoType: string; // 発表 / 訂正 / 取消
  infoKind: string;
  eventId: string | null;
  reportDateTime: string; // ISO 8601, as printed in the telegram head.
  headlineText: string;
  category: TelegramCategory;
  // Municipality-level items for weather warnings and sediment alerts,
  // forecast-zone items for tsunami and river-flood telegrams — the
  // finest area granularity the headline carries, which is the level
  // the current state is built from.
  items: TelegramItem[];
}

export interface EmergencyRow {
  category: EmergencyCategory;
  area_code: string;
  area_name: string;
  kind_name: string;
  publishing_office: string;
  event_id: string | null;
  headline_text: string;
  report_datetime: string;
  first_report_datetime: string;
  cancelled_at: string | null;
}

function text(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return match ? match[1].trim() : "";
}

function parseItems(informationBlock: string): TelegramItem[] {
  const items: TelegramItem[] = [];
  for (const itemMatch of informationBlock.matchAll(/<Item>([\s\S]*?)<\/Item>/g)) {
    const item = itemMatch[1];
    const kindNames = [...item.matchAll(/<Kind>\s*<Name>([\s\S]*?)<\/Name>/g)].map(m => m[1].trim());
    for (const areaMatch of item.matchAll(/<Area>\s*<Name>([\s\S]*?)<\/Name>\s*<Code>([\s\S]*?)<\/Code>/g)) {
      items.push({ areaName: areaMatch[1].trim(), areaCode: areaMatch[2].trim(), kindNames });
    }
  }
  return items;
}

// Parse one telegram XML. Returns null only when the document has no
// recognisable Report/Head structure at all.
export function parseTelegram(xml: string): ParsedTelegram | null {
  const control = xml.match(/<Control>([\s\S]*?)<\/Control>/)?.[1] ?? "";
  const head = xml.match(/<Head[\s>]([\s\S]*?)<\/Head>/)?.[1] ?? "";
  if (!control || !head) return null;
  const controlTitle = text(control, "Title");
  const headTitle = text(head, "Title");
  const infoKind = text(head, "InfoKind");
  const headline = head.match(/<Headline>([\s\S]*?)<\/Headline>/)?.[1] ?? "";
  const headlineText = text(headline, "Text");
  const eventId = text(head, "EventID") || null;

  // A 線状降水帯直前予測 rides the 府県気象防災速報 (VPBS50) family
  // and identifies itself with a structured tag in the headline:
  // an 情報タグ item whose condition is 線状降水帯直前.
  const isSenjoForecast = headline.includes("線状降水帯直前");
  const category: TelegramCategory =
    isSenjoForecast
      ? "senjo_forecast"
      : controlTitle.includes("津波") || infoKind.includes("津波")
        ? "tsunami"
        : infoKind === SEDIMENT_KIND || controlTitle === SEDIMENT_KIND
          ? "sediment"
          : infoKind.includes("指定河川洪水予報") || controlTitle.includes("指定河川洪水予報")
            ? "river_flood"
            : infoKind === "気象警報・注意報" || controlTitle.includes("気象特別警報・警報・注意報")
              ? "weather_warning"
              : "other";

  // Pick the finest-granularity headline information: municipality
  // items for weather warnings and sediment alerts, forecast-zone
  // items for tsunami and river-flood telegrams, sub-prefecture areas
  // for senjo forecasts.
  const marker =
    category === "tsunami" ? "津波予報区"
    : category === "sediment" ? SEDIMENT_KIND
    : category === "river_flood" ? "予報区域"
    : category === "senjo_forecast" ? "情報タグ"
    : "市町村等";
  let items: TelegramItem[] = [];
  for (const infoMatch of headline.matchAll(/<Information type="([^"]*)">([\s\S]*?)<\/Information>/g)) {
    if (infoMatch[1].includes(marker)) items = parseItems(infoMatch[2]);
  }
  if (!items.length && category !== "other") {
    // Fallback: no marked block (format variant) — take every headline
    // item whose areas carry a code of the expected shape.
    const all = [...headline.matchAll(/<Information type="[^"]*">([\s\S]*?)<\/Information>/g)]
      .flatMap(m => parseItems(m[1]));
    items =
      category === "tsunami" ? all.filter(item => item.areaCode.length <= 4)
      : category === "river_flood" ? all.filter(item => item.areaCode === eventId)
      : category === "senjo_forecast" ? all.filter(item => item.areaCode.length === 6)
      : all.filter(item => item.areaCode.length === 7);
  }

  return {
    controlTitle,
    headTitle,
    publishingOffice: text(control, "PublishingOffice"),
    infoType: text(head, "InfoType"),
    infoKind,
    eventId,
    reportDateTime: text(head, "ReportDateTime"),
    headlineText,
    category,
    items,
  };
}

// The kind name a sediment telegram puts into the state: the
// official current name as the telegram's own Head title prints it
// (レベル４土砂災害危険警報 — the prefecture prefix is not part
// of the kind name). Titles without a level prefix (older format)
// fall back to the product name.
export function sedimentDisplayKindName(headTitle: string): string {
  const at = headTitle.indexOf("レベル");
  return at >= 0 ? headTitle.slice(at).trim() : SEDIMENT_KIND;
}

export interface TelegramTarget {
  areaCode: string;
  areaName: string;
  kindName: string;
  // A removal entry: the telegram lifts this area (sediment 解除 items,
  // river-flood downgrades and releases). Fold semantics differ per
  // category, so removals travel with the targets.
  remove?: boolean;
}

// The areas a telegram puts into (or lifts out of) the warning state.
export function targetAreas(parsed: ParsedTelegram): TelegramTarget[] {
  const targets: TelegramTarget[] = [];
  for (const item of parsed.items) {
    if (parsed.category === "weather_warning") {
      for (const kindName of item.kindNames) {
        if (isWarningKind(kindName)) {
          targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName });
        }
      }
    } else if (parsed.category === "tsunami") {
      const kindName = item.kindNames.includes(TSUNAMI_MAJOR_KIND)
        ? TSUNAMI_MAJOR_KIND
        : item.kindNames.includes(TSUNAMI_WARNING_KIND)
          ? TSUNAMI_WARNING_KIND
          : null;
      if (kindName) targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName });
    } else if (parsed.category === "sediment") {
      // A sediment item's kind name is its status: 警戒 keeps the area
      // in the state, 解除 lifts it. One telegram can carry both.
      // The row's kind name is the telegram's official name (see
      // sedimentDisplayKindName); a sediment row's identity is its
      // area alone, so the name never affects matching.
      const displayKind = sedimentDisplayKindName(parsed.headTitle);
      if (item.kindNames.includes("解除")) {
        targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName: displayKind, remove: true });
      } else if (item.kindNames.includes("警戒")) {
        targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName: displayKind });
      }
    } else if (parsed.category === "senjo_forecast") {
      // The tag item's kind name is just 情報タグ; the warning kind is
      // the product name itself.
      targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName: SENJO_FORECAST_KIND });
    } else if (parsed.category === "river_flood") {
      const rawKind = item.kindNames[0] ?? "";
      const level = levelOfKindName(rawKind);
      if (rawKind.includes("解除")) {
        targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName: rawKind, remove: true });
      } else if ((level !== null && level >= 3) || RIVER_ALERT_MARKERS.some(marker => rawKind.includes(marker))) {
        targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName: rawKind });
      } else if (rawKind) {
        // A downgrade to 氾濫注意情報 clears the zone's warning rows.
        targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName: rawKind, remove: true });
      }
    }
  }
  return targets;
}

// Row identity: weather kinds coexist per municipality (大雨警報 and
// 洪水警報 side by side), so kind is part of a weather row's identity.
// The other families carry one warning per area — a tsunami zone's
// 大津波警報 downgraded to 津波警報, or a river zone's level rising,
// is the same warning continuing, so the kind updates in place.
const keyOf = (row: Pick<EmergencyRow, "category" | "area_code" | "kind_name">) =>
  row.category === "weather"
    ? `${row.category}:${row.area_code}:${row.kind_name}`
    : `${row.category}:${row.area_code}`;

// Apply one telegram to the current-state rows and return the next rows.
// Pure: the ingest script loads rows from the database, folds every new
// telegram through here in report-time order, and writes the result back.
export function applyTelegram(rows: EmergencyRow[], parsed: ParsedTelegram): EmergencyRow[] {
  if (parsed.category === "other") return rows;
  const at = parsed.reportDateTime;
  const next = new Map(rows.map(row => [keyOf(row), row]));
  const cancel = (row: EmergencyRow) => {
    if (!row.cancelled_at) next.set(keyOf(row), { ...row, cancelled_at: at });
  };
  const upsert = (category: EmergencyCategory, target: TelegramTarget) => {
    const key = keyOf({ category, area_code: target.areaCode, kind_name: target.kindName });
    const existing = next.get(key);
    next.set(key, {
      category,
      area_code: target.areaCode,
      area_name: target.areaName,
      kind_name: target.kindName,
      publishing_office: parsed.publishingOffice,
      event_id: parsed.eventId,
      headline_text: parsed.headlineText,
      report_datetime: at,
      first_report_datetime: existing && !existing.cancelled_at ? existing.first_report_datetime : at,
      cancelled_at: null,
    });
  };

  if (parsed.category === "weather_warning") {
    const officeRows = rows.filter(row => row.category === "weather" && row.publishing_office === parsed.publishingOffice);
    if (parsed.infoType === "取消") {
      const mentioned = new Set(parsed.items.map(item => item.areaCode));
      for (const row of officeRows) if (!mentioned.size || mentioned.has(row.area_code)) cancel(row);
      return [...next.values()];
    }
    const targets = targetAreas(parsed).filter(target => !target.remove);
    const targetKeys = new Set(targets.map(target => `${target.areaCode}:${target.kindName}`));
    for (const target of targets) upsert("weather", target);
    // A weather-warning telegram is the complete current set for its
    // office: a municipality it lists without a given warning kind has
    // left that kind's state, and — when it lists municipalities but no
    // warning kind at all — every municipality of that office has.
    const mentioned = new Set(parsed.items.map(item => item.areaCode));
    for (const row of officeRows) {
      if (targetKeys.has(`${row.area_code}:${row.kind_name}`)) continue;
      if (!targets.length && parsed.items.length) cancel(row);
      else if (mentioned.has(row.area_code)) cancel(row);
    }
    return [...next.values()];
  }

  if (parsed.category === "sediment") {
    // Sediment telegrams are deltas for a prefecture-scoped event: each
    // one restates the areas it keeps on alert and lifts the areas it
    // names with 解除 — areas it does not mention keep their state.
    const eventRows = rows.filter(row => row.category === "sediment"
      && (parsed.eventId ? row.event_id === parsed.eventId : row.publishing_office === parsed.publishingOffice));
    for (const target of targetAreas(parsed)) {
      if (target.remove) {
        for (const row of eventRows) if (row.area_code === target.areaCode) cancel(row);
      } else {
        upsert("sediment", target);
      }
    }
    return [...next.values()];
  }

  if (parsed.category === "river_flood") {
    // River-flood telegrams are event-scoped (one forecast zone): each
    // new telegram states the zone's current level, so its upserts are
    // the complete set and everything else for the event is lifted.
    const eventRows = rows.filter(row => row.category === "river_flood"
      && (parsed.eventId ? row.event_id === parsed.eventId : row.publishing_office === parsed.publishingOffice));
    const targets = targetAreas(parsed).filter(target => !target.remove);
    if (parsed.infoType === "取消" || !targets.length) {
      for (const row of eventRows) cancel(row);
      return [...next.values()];
    }
    const targetCodes = new Set(targets.map(target => target.areaCode));
    for (const target of targets) upsert("river_flood", target);
    for (const row of eventRows) if (!targetCodes.has(row.area_code)) cancel(row);
    return [...next.values()];
  }

  if (parsed.category === "senjo_forecast") {
    // A 直前予測 is a timed forecast, not a state the agency later
    // lifts: each telegram upserts its areas, and purgeExpired lapses
    // a row three hours after its latest telegram. A 取消 (not part
    // of the product today) would lift the event's rows.
    const eventRows = rows.filter(row => row.category === "senjo_forecast"
      && (parsed.eventId ? row.event_id === parsed.eventId : row.publishing_office === parsed.publishingOffice));
    if (parsed.infoType === "取消") {
      for (const row of eventRows) cancel(row);
      return [...next.values()];
    }
    for (const target of targetAreas(parsed)) upsert("senjo_forecast", target);
    return [...next.values()];
  }

  // Tsunami telegrams are event-scoped: each new telegram for an event
  // carries that event's complete current zone set.
  const eventRows = rows.filter(row => row.category === "tsunami"
    && (parsed.eventId ? row.event_id === parsed.eventId : true));
  const targets = targetAreas(parsed);
  if (parsed.infoType === "取消" || !targets.length) {
    for (const row of eventRows) cancel(row);
    return [...next.values()];
  }
  const targetCodes = new Set(targets.map(target => target.areaCode));
  for (const target of targets) upsert("tsunami", target);
  for (const row of eventRows) if (!targetCodes.has(row.area_code)) cancel(row);
  return [...next.values()];
}

// Drop cancelled rows whose hold window (D3) has passed by `nowMs`.
// Senjo-forecast rows are never cancelled by telegram; they lapse
// three hours after their latest telegram instead (see
// SENJO_FORECAST_HOLD_MS).
export function purgeExpired(rows: EmergencyRow[], nowMs: number): EmergencyRow[] {
  return rows.filter(row => {
    if (row.category === "senjo_forecast" && !row.cancelled_at) {
      return nowMs - Date.parse(row.report_datetime) < SENJO_FORECAST_HOLD_MS;
    }
    return !row.cancelled_at || nowMs - Date.parse(row.cancelled_at) < EMERGENCY_HOLD_MS;
  });
}

// The face is in emergency mode while any row is active or still inside
// its post-cancellation hold.
export function isEmergencyActive(rows: EmergencyRow[], nowMs: number): boolean {
  return purgeExpired(rows, nowMs).length > 0;
}

export interface EmergencyViewItem {
  category: EmergencyCategory;
  kindName: string;
  tier: EmergencyTier;
  areaCode: string;
  areaName: string;
  headline: string;
  publishingOffice: string;
  reportDateTime: string;
  firstReportDateTime: string;
  cancelled: boolean;
  point: [number, number] | null;
}

export interface EmergencyView {
  // Any warning item at all (including rows inside the hold window).
  active: boolean;
  // The face-takeover tier only: alert level 5 (see tierFor).
  faceActive: boolean;
  // The band shows for the face and band tiers (levels 5 and 4).
  bandActive: boolean;
  items: EmergencyViewItem[];
  generatedAt: string;
}

// Shape database rows into the view the face and the layer top consume.
// `pointFor` resolves a municipality code (first five digits) to its
// representative point; tsunami zones and river reaches have none.
export function toEmergencyView(
  rows: EmergencyRow[],
  nowMs: number,
  pointFor: (municipalityCode: string) => [number, number] | null,
): EmergencyView {
  const live = purgeExpired(rows, nowMs);
  const items = live.map(row => ({
    category: row.category,
    kindName: row.kind_name,
    tier: tierFor(row.category, row.kind_name),
    areaCode: row.area_code,
    areaName: row.area_name,
    headline: row.headline_text,
    publishingOffice: row.publishing_office,
    reportDateTime: row.report_datetime,
    firstReportDateTime: row.first_report_datetime,
    cancelled: Boolean(row.cancelled_at),
    point: row.category === "weather" || row.category === "sediment"
      ? pointFor(row.area_code.slice(0, 5))
      : null,
  }));
  const tierRank = { face: 0, band: 1, layer: 2 } as const;
  items.sort((a, b) =>
    tierRank[a.tier] - tierRank[b.tier]
    || a.category.localeCompare(b.category)
    || a.areaName.localeCompare(b.areaName, "ja"));
  return {
    active: items.length > 0,
    faceActive: items.some(item => item.tier === "face"),
    bandActive: items.some(item => item.tier !== "layer"),
    items,
    generatedAt: new Date(nowMs).toISOString(),
  };
}
