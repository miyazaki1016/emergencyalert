// Emergency Mode (Phase 1: case #407; capture expansion: case #431):
// poll the JMA disaster-prevention XML PULL feeds, store new telegrams,
// and fold them into the "currently in effect" state for every
// disaster-level warning — all 警報 kinds, sediment-disaster alerts,
// tsunami warnings and river-flood warnings at 氾濫警戒情報 and above.
//
// This is the only fetcher for these feeds (JMA asks heavy consumers to
// stay well under its published access guidance). Two scale guards keep
// it light:
//  - Weather-warning telegrams (VPWW53) are issued by every office many
//    times a day, but the current state only ever depends on each
//    office's newest one — so per office and run, only the newest
//    not-yet-logged telegram is downloaded. A per-office watermark from
//    the ingest log guarantees a stale telegram is never applied over a
//    newer state, even if it is downloaded later.
//  - The raw XML is kept verbatim for state-relevant telegrams (tsunami
//    telegrams, telegrams carrying a Phase 1 target kind, and telegrams
//    from offices with live state rows). All other telegrams are logged
//    as metadata only, which keeps the log's growth near zero while
//    dedupe and watermarks keep working for every telegram seen.
//
// Feed XML and telegram content are never altered — the state is
// derived from the telegrams' own kind names and area codes only.

import { createClient } from "@supabase/supabase-js";
import {
  applyCommentary, applyTelegram, parseTelegram, purgeCommentary, purgeExpired, targetAreas,
  type CommentaryRow, type EmergencyRow, type ParsedTelegram,
} from "../lib/weather/jmaXml/jmaEmergency";

const FEEDS: { name: string; url: string }[] = [
  { name: "extra", url: "https://www.data.jma.go.jp/developer/xml/feed/extra.xml" },
  { name: "eqvol", url: "https://www.data.jma.go.jp/developer/xml/feed/eqvol.xml" },
  { name: "extra_l", url: "https://www.data.jma.go.jp/developer/xml/feed/extra_l.xml" },
];
const ROW_FIELDS = "category,area_code,area_name,kind_name,publishing_office,event_id,headline_text,report_datetime,first_report_datetime,cancelled_at";
const LOG_PAGE = 1000;
const LOG_MAX_PAGES = 8;

interface FeedEntry { title: string; url: string }

function feedEntries(xml: string): FeedEntry[] {
  const entries: FeedEntry[] = [];
  for (const match of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const title = match[1].match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? "";
    const url = match[1].match(/<link[^>]*href="([^"]+)"/)?.[1] ?? "";
    if (title && url) entries.push({ title, url });
  }
  return entries;
}

// The watched families: weather-warning telegrams (VPWW53), tsunami
// telegrams, sediment-disaster alerts (VXWW50), designated-river
// flood forecasts (VXKO53/54) and 線状降水帯直前予測 telegrams
// (VPBS50 府県気象防災速報, case #447). Weather-information
// telegrams (VPFJ50/VPCJ50) are also downloaded, capped per run:
// they carry the 線状降水帯 occurrence information and the
// 気象防災速報（短時間大雪）(case #474, folded into the state by
// the parser). Any telegram whose headline mentions 線状降水帯 —
// and any 気象防災速報 telegram, identified or not — is logged
// with its raw XML kept, so the next real occurrence is never
// missed and the snow flash's identification key can be confirmed
// from a real issuance. Other telegrams are not downloaded.
const TRAP_TITLES = new Set(["府県気象情報", "地方気象情報"]);
const TRAP_PER_RUN = 40;
function isCandidate(entry: FeedEntry): boolean {
  return entry.title.includes("気象特別警報・警報・注意報")
    || entry.title.includes("津波")
    || entry.title.includes("土砂災害警戒情報")
    || entry.title.includes("指定河川洪水予報")
    || entry.title.includes("府県気象防災速報")
    || TRAP_TITLES.has(entry.title);
}
function isTrap(entry: FeedEntry): boolean {
  return TRAP_TITLES.has(entry.title);
}

// Telegram URLs look like .../20261201041821_0_VPWW53_070000.xml — the
// leading digits are the issue time (lexicographically sortable) and
// the trailing six digits are the publishing office's code.
function urlStamp(url: string): string {
  return url.match(/\/(\d{14})_\d+_/)?.[1] ?? "";
}
function urlOffice(url: string): string | null {
  return url.match(/_VPWW\d{2}_(\d{6})\.xml$/)?.[1] ?? null;
}

// The URL stamp is the telegram's issue time in JST — the same instant
// as its report datetime — so it can be compared with the watermarks
// (which are report times) before anything is downloaded.
function stampToMs(stamp: string): number {
  const m = stamp.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);
  if (!m) return 0;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - 9 * 3_600_000;
}

async function fetchText(url: string, timeoutMs: number): Promise<string> {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) throw new Error(`FETCH_${response.status}:${url}`);
  return response.text();
}

async function main() {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("INGEST_SECRETS_UNAVAILABLE");
  const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const deadline = AbortSignal.timeout(100_000);
  const now = Date.now();

  // 1. Collect candidate telegram URLs from every reachable feed.
  const candidates = new Map<string, { entry: FeedEntry; feed: string }>();
  const feedResults: Record<string, string> = {};
  for (const feed of FEEDS) {
    try {
      const xml = await fetchText(feed.url, 30_000);
      const entries = feedEntries(xml).filter(isCandidate);
      feedResults[feed.name] = `ok:${entries.length}`;
      for (const entry of entries) if (!candidates.has(entry.url)) candidates.set(entry.url, { entry, feed: feed.name });
    } catch {
      feedResults[feed.name] = "failed";
    }
  }
  if (Object.values(feedResults).every(result => result === "failed")) throw new Error("ALL_FEEDS_UNAVAILABLE");

  // 2. Load the ingest log (paginated, newest first): the known-URL set
  // for dedupe plus per-office / per-event watermarks — the newest
  // report time already reflected in the state, per scope.
  const knownUrls = new Set<string>();
  const officeWatermark = new Map<string, number>();
  const eventWatermark = new Map<string, number>();
  for (let page = 0; page < LOG_MAX_PAGES; page++) {
    const { data, error } = await db.from("jma_emergency_telegrams")
      .select("source_url,report_datetime,event_id,info_kind")
      .order("fetched_at", { ascending: false })
      .range(page * LOG_PAGE, page * LOG_PAGE + LOG_PAGE - 1)
      .abortSignal(deadline);
    if (error) throw new Error(`TELEGRAM_LOG_UNAVAILABLE:${error.message}`);
    for (const row of data ?? []) {
      const url = row.source_url as string;
      knownUrls.add(url);
      const reportMs = Date.parse(row.report_datetime as string);
      const office = urlOffice(url);
      if (office && reportMs > (officeWatermark.get(office) ?? 0)) officeWatermark.set(office, reportMs);
      if (row.event_id && reportMs > (eventWatermark.get(row.event_id as string) ?? 0)) {
        eventWatermark.set(row.event_id as string, reportMs);
      }
    }
    if (!data || data.length < LOG_PAGE) break;
  }

  // 3. Fresh telegrams: all tsunami candidates, but only the newest per
  // office for weather warnings (the state never needs the older ones).
  const fresh = [...candidates.values()].filter(({ entry }) => !knownUrls.has(entry.url));
  const weatherByOffice = new Map<string, { entry: FeedEntry; feed: string }>();
  const toFetch: { entry: FeedEntry; feed: string }[] = [];
  const trapPool: { entry: FeedEntry; feed: string }[] = [];
  for (const item of fresh) {
    const office = urlOffice(item.entry.url);
    if (!item.entry.title.includes("津波") && office) {
      const current = weatherByOffice.get(office);
      if (!current || urlStamp(item.entry.url) > urlStamp(current.entry.url)) weatherByOffice.set(office, item);
    } else if (isTrap(item.entry)) {
      trapPool.push(item);
    } else {
      toFetch.push(item);
    }
  }
  // Weather-information telegrams are a sample trap (see isCandidate):
  // newest first, capped per run — the rest stay unknown and the
  // long feed offers them again on later runs.
  trapPool.sort((a, b) => urlStamp(b.entry.url).localeCompare(urlStamp(a.entry.url)));
  const trapItems = trapPool.slice(0, TRAP_PER_RUN);
  const trapUrls = new Set(trapItems.map(item => item.entry.url));
  toFetch.push(...trapItems);
  // Groups whose newest telegram is not newer than the office's
  // watermark can never change the state — skip them without
  // downloading (they are re-checked cheaply on every run).
  let skippedByWatermark = 0;
  for (const [office, item] of weatherByOffice) {
    if (stampToMs(urlStamp(item.entry.url)) > (officeWatermark.get(office) ?? 0)) toFetch.push(item);
    else skippedByWatermark++;
  }

  // 4. Download and parse.
  const parsedNew: { sourceUrl: string; feed: string; parsed: ParsedTelegram; raw: string }[] = [];
  for (const { entry, feed } of toFetch) {
    try {
      const raw = await fetchText(entry.url, 30_000);
      const parsed = parseTelegram(raw);
      // Trap telegrams are logged even when they parse to "other", so
      // their URLs dedupe like every other telegram; the raw XML is
      // kept only for state-relevant telegrams and the capture traps
      // (see keepRaw).
      if (parsed && (parsed.category !== "other" || trapUrls.has(entry.url))) {
        parsedNew.push({ sourceUrl: entry.url, feed, parsed, raw });
      }
    } catch {
      // A telegram that cannot be fetched now stays unknown (never read
      // as "no warning"); the long feed offers it again next run.
    }
  }
  parsedNew.sort((a, b) => a.parsed.reportDateTime.localeCompare(b.parsed.reportDateTime));

  // 5. Load the current state, then fold the new telegrams in report
  // order behind the watermark guard.
  const current = await db.from("jma_emergency_current").select(ROW_FIELDS).abortSignal(deadline);
  if (current.error) throw new Error(`CURRENT_STATE_UNAVAILABLE:${current.error.message}`);
  let rows = (current.data ?? []) as unknown as EmergencyRow[];
  const liveOffices = new Set(rows.map(row => row.publishing_office));
  const keepRaw = ({ parsed }: { parsed: ParsedTelegram }) =>
    parsed.category !== "weather_warning" || targetAreas(parsed).length > 0 || liveOffices.has(parsed.publishingOffice)
    || parsed.headlineText.includes("線状降水帯")
    // Capture traps (cases #447 / #474): a 気象防災速報 telegram
    // keeps its raw XML even when the parser did not fold it (a
    // 線状降水帯 occurrence report, or a snow flash in a shape the
    // identification key did not expect), and so does any telegram
    // whose headline mentions the short-time heavy snow flash — the
    // next real issuance is the evidence the key is confirmed from.
    || parsed.headTitle.includes("気象防災速報")
    || parsed.headlineText.includes("短時間大雪");

  let applied = 0;
  let skippedStale = 0;
  for (const item of parsedNew) {
    const { parsed, sourceUrl } = item;
    const reportMs = Date.parse(parsed.reportDateTime);
    const office = urlOffice(sourceUrl);
    if (parsed.category === "weather_warning" && office && reportMs <= (officeWatermark.get(office) ?? 0)) {
      skippedStale++;
      item.raw = "";
      continue;
    }
    if (parsed.category !== "weather_warning" && parsed.eventId && reportMs <= (eventWatermark.get(parsed.eventId) ?? 0)) {
      skippedStale++;
      item.raw = "";
      continue;
    }
    rows = applyTelegram(rows, parsed);
    applied++;
    if (office) officeWatermark.set(office, reportMs);
    if (parsed.eventId) eventWatermark.set(parsed.eventId, reportMs);
    item.raw = keepRaw(item) ? item.raw : "";
  }
  rows = purgeExpired(rows, now);

  // 気象解説情報 (case #478): folded into its own table, never the
  // warning state. Until the migration is applied the table does
  // not exist — that must not break warning ingest, so any failure
  // here only skips commentary for this run.
  let commentaryCount = -1;
  try {
    const currentCommentary = await db.from("jma_weather_commentary_current")
      .select("area_code,area_name,kind_name,publishing_office,event_id,headline_text,body_text,report_datetime")
      .abortSignal(deadline);
    if (currentCommentary.error) throw new Error(currentCommentary.error.message);
    let commentary = (currentCommentary.data ?? []) as unknown as CommentaryRow[];
    for (const { parsed } of parsedNew) commentary = applyCommentary(commentary, parsed);
    commentary = purgeCommentary(commentary, now);
    if (commentary.length) {
      const upsert = await db.from("jma_weather_commentary_current")
        .upsert(commentary, { onConflict: "area_code,kind_name" }).abortSignal(deadline);
      if (upsert.error) throw new Error(upsert.error.message);
    }
    const keepCommentary = new Set(commentary.map(row => `${row.area_code}:${row.kind_name}`));
    for (const row of currentCommentary.data ?? []) {
      if (!keepCommentary.has(`${row.area_code}:${row.kind_name}`)) {
        await db.from("jma_weather_commentary_current").delete()
          .eq("area_code", row.area_code as string).eq("kind_name", row.kind_name as string)
          .abortSignal(deadline);
      }
    }
    commentaryCount = commentary.length;
  } catch {
    commentaryCount = -1; // table not ready yet; warnings unaffected
  }

  // 6. Store the telegrams (verbatim where state-relevant), then write
  // the state back: upsert the surviving rows, delete the rest.
  if (parsedNew.length) {
    const insert = await db.from("jma_emergency_telegrams").insert(parsedNew.map(({ sourceUrl, feed, parsed, raw }) => ({
      source_url: sourceUrl,
      feed,
      control_title: parsed.controlTitle,
      info_kind: parsed.infoKind,
      event_id: parsed.eventId,
      info_type: parsed.infoType,
      report_datetime: parsed.reportDateTime,
      headline_text: parsed.headlineText,
      raw_xml: raw,
    }))).abortSignal(deadline);
    if (insert.error) throw new Error(`TELEGRAM_LOG_INSERT_FAILED:${insert.error.message}`);
  }
  if (rows.length) {
    const upsert = await db.from("jma_emergency_current").upsert(rows, { onConflict: "category,area_code,kind_name" }).abortSignal(deadline);
    if (upsert.error) throw new Error(`CURRENT_STATE_UPSERT_FAILED:${upsert.error.message}`);
  }
  const keep = new Set(rows.map(row => `${row.category}:${row.area_code}:${row.kind_name}`));
  const stale = (current.data ?? []).filter(row => !keep.has(`${row.category}:${row.area_code}:${row.kind_name}`));
  for (const row of stale) {
    await db.from("jma_emergency_current").delete()
      .eq("category", row.category as string).eq("area_code", row.area_code as string)
      .eq("kind_name", row.kind_name as string).abortSignal(deadline);
  }

  console.log(JSON.stringify({
    feeds: feedResults,
    candidates: candidates.size,
    downloaded: parsedNew.length,
    applied,
    skippedStale,
    skippedByWatermark,
    activeItems: rows.filter(row => !row.cancelled_at).length,
    heldItems: rows.filter(row => row.cancelled_at).length,
    commentaryItems: commentaryCount,
  }));
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "JMA_XML_INGEST_FAILED");
  process.exitCode = 1;
});
