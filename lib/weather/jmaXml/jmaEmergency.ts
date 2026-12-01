// Emergency Mode Phase 1 (case #407): parse JMA disaster-prevention XML
// telegrams (PULL feeds) and build the "currently in effect" state for the
// two Phase 1 targets — heavy-rain special warnings (大雨特別警報) and
// tsunami warnings (津波警報・大津波警報).
//
// Data principle: this code never decides what counts as a disaster. It
// follows the Japan Meteorological Agency's own issue / correction /
// cancellation telegrams as they are, keyed on the kind names the
// telegrams themselves carry, and keeps the headline text verbatim.

export const HEAVY_RAIN_SPECIAL_KIND = "大雨特別警報";
export const TSUNAMI_MAJOR_KIND = "大津波警報";
export const TSUNAMI_WARNING_KIND = "津波警報";
export const EMERGENCY_HOLD_MS = 10 * 60_000; // D3: hold the face 10 min after full cancellation.

export type TelegramCategory = "weather_warning" | "tsunami" | "other";
export type EmergencyCategory = "heavy_rain_special" | "tsunami";

export interface TelegramItem {
  areaCode: string;
  areaName: string;
  kindNames: string[];
}

export interface ParsedTelegram {
  controlTitle: string;
  publishingOffice: string;
  infoType: string; // 発表 / 訂正 / 取消
  infoKind: string;
  eventId: string | null;
  reportDateTime: string; // ISO 8601, as printed in the telegram head.
  headlineText: string;
  category: TelegramCategory;
  // Municipality-level items for weather warnings, forecast-zone items
  // for tsunami telegrams — the finest area granularity the headline
  // carries, which is the level the current state is built from.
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

function allTexts(block: string, tag: string): string[] {
  return [...block.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g"))].map(m => m[1].trim());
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
  const infoKind = text(head, "InfoKind");
  const headline = head.match(/<Headline>([\s\S]*?)<\/Headline>/)?.[1] ?? "";
  const headlineText = text(headline, "Text");

  const category: TelegramCategory =
    controlTitle.includes("津波") || infoKind.includes("津波")
      ? "tsunami"
      : infoKind === "気象警報・注意報" || controlTitle.includes("気象特別警報・警報・注意報")
        ? "weather_warning"
        : "other";

  // Pick the finest-granularity headline information: municipality items
  // for weather warnings, forecast-zone items for tsunami telegrams.
  const marker = category === "tsunami" ? "津波予報区" : "市町村等";
  let items: TelegramItem[] = [];
  for (const infoMatch of headline.matchAll(/<Information type="([^"]*)">([\s\S]*?)<\/Information>/g)) {
    if (infoMatch[1].includes(marker)) items = parseItems(infoMatch[2]);
  }
  if (!items.length && category !== "other") {
    // Fallback: no marked block (format variant) — take every headline
    // item whose areas carry a code of the expected shape.
    const all = [...headline.matchAll(/<Information type="[^"]*">([\s\S]*?)<\/Information>/g)]
      .flatMap(m => parseItems(m[1]));
    items = category === "tsunami"
      ? all.filter(item => item.areaCode.length <= 4)
      : all.filter(item => item.areaCode.length === 7);
  }

  return {
    controlTitle,
    publishingOffice: text(control, "PublishingOffice"),
    infoType: text(head, "InfoType"),
    infoKind,
    eventId: text(head, "EventID") || null,
    reportDateTime: text(head, "ReportDateTime"),
    headlineText,
    category,
    items,
  };
}

// The areas a telegram puts into (or keeps in) the Phase 1 target state.
export function targetAreas(parsed: ParsedTelegram): { areaCode: string; areaName: string; kindName: string }[] {
  const targets: { areaCode: string; areaName: string; kindName: string }[] = [];
  for (const item of parsed.items) {
    if (parsed.category === "weather_warning" && item.kindNames.includes(HEAVY_RAIN_SPECIAL_KIND)) {
      targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName: HEAVY_RAIN_SPECIAL_KIND });
    } else if (parsed.category === "tsunami") {
      const kindName = item.kindNames.includes(TSUNAMI_MAJOR_KIND)
        ? TSUNAMI_MAJOR_KIND
        : item.kindNames.includes(TSUNAMI_WARNING_KIND)
          ? TSUNAMI_WARNING_KIND
          : null;
      if (kindName) targets.push({ areaCode: item.areaCode, areaName: item.areaName, kindName });
    }
  }
  return targets;
}

const keyOf = (row: Pick<EmergencyRow, "category" | "area_code">) => `${row.category}:${row.area_code}`;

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
  const upsert = (category: EmergencyCategory, target: { areaCode: string; areaName: string; kindName: string }) => {
    const key = `${category}:${target.areaCode}`;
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
    const officeRows = rows.filter(row => row.category === "heavy_rain_special" && row.publishing_office === parsed.publishingOffice);
    if (parsed.infoType === "取消") {
      const mentioned = new Set(parsed.items.map(item => item.areaCode));
      for (const row of officeRows) if (!mentioned.size || mentioned.has(row.area_code)) cancel(row);
      return [...next.values()];
    }
    const targets = targetAreas(parsed);
    const targetCodes = new Set(targets.map(target => target.areaCode));
    for (const target of targets) upsert("heavy_rain_special", target);
    // A weather-warning telegram is the complete current set for its
    // office: a municipality it lists without the special-warning kind,
    // and — when it lists municipalities but no target at all — every
    // municipality of that office, has left the target state.
    for (const row of officeRows) {
      if (targetCodes.has(row.area_code)) continue;
      if (!targets.length && parsed.items.length) cancel(row);
      else if (parsed.items.some(item => item.areaCode === row.area_code)) cancel(row);
    }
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
export function purgeExpired(rows: EmergencyRow[], nowMs: number): EmergencyRow[] {
  return rows.filter(row => !row.cancelled_at || nowMs - Date.parse(row.cancelled_at) < EMERGENCY_HOLD_MS);
}

// The face is in emergency mode while any row is active or still inside
// its post-cancellation hold.
export function isEmergencyActive(rows: EmergencyRow[], nowMs: number): boolean {
  return purgeExpired(rows, nowMs).length > 0;
}

export interface EmergencyViewItem {
  category: EmergencyCategory;
  kindName: string;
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
  active: boolean;
  items: EmergencyViewItem[];
  generatedAt: string;
}

// Shape database rows into the view the face and the layer top consume.
// `pointFor` resolves a municipality code (first five digits) to its
// representative point; tsunami forecast zones have no point in Phase 1.
export function toEmergencyView(
  rows: EmergencyRow[],
  nowMs: number,
  pointFor: (municipalityCode: string) => [number, number] | null,
): EmergencyView {
  const live = purgeExpired(rows, nowMs);
  const items = live.map(row => ({
    category: row.category,
    kindName: row.kind_name,
    areaCode: row.area_code,
    areaName: row.area_name,
    headline: row.headline_text,
    publishingOffice: row.publishing_office,
    reportDateTime: row.report_datetime,
    firstReportDateTime: row.first_report_datetime,
    cancelled: Boolean(row.cancelled_at),
    point: row.category === "heavy_rain_special" ? pointFor(row.area_code.slice(0, 5)) : null,
  }));
  items.sort((a, b) => a.category.localeCompare(b.category) || a.areaName.localeCompare(b.areaName, "ja"));
  return { active: items.length > 0, items, generatedAt: new Date(nowMs).toISOString() };
}
