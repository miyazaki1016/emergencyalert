// Emergency Mode Phase 1 (case #407): poll the JMA disaster-prevention
// XML PULL feeds, store new telegrams verbatim, and fold them into the
// "currently in effect" state for heavy-rain special warnings and
// tsunami warnings.
//
// This is the only fetcher for these feeds (JMA asks heavy consumers to
// stay well under its published access guidance). Dedupe is by telegram
// URL: a telegram is downloaded and applied exactly once. The short
// feeds cover the last ten minutes; the long feed is fetched in the same
// run as the backfill safety net, so a missed cycle self-heals.
//
// Feed XML and telegram XML are passed through unaltered — the state is
// derived from the telegrams' own kind names and area codes only.

import { createClient } from "@supabase/supabase-js";
import {
  applyTelegram, parseTelegram, purgeExpired, type EmergencyRow, type ParsedTelegram,
} from "../lib/weather/jmaXml/jmaEmergency";

const FEEDS: { name: string; url: string }[] = [
  { name: "extra", url: "https://www.data.jma.go.jp/developer/xml/feed/extra.xml" },
  { name: "eqvol", url: "https://www.data.jma.go.jp/developer/xml/feed/eqvol.xml" },
  { name: "extra_l", url: "https://www.data.jma.go.jp/developer/xml/feed/extra_l.xml" },
];
const ROW_FIELDS = "category,area_code,area_name,kind_name,publishing_office,event_id,headline_text,report_datetime,first_report_datetime,cancelled_at";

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

// Phase 1 watches weather-warning telegrams (the VPWW53 series carries
// special warnings) and every tsunami telegram. Other telegrams are not
// downloaded at all.
function isCandidate(entry: FeedEntry): boolean {
  return entry.title.includes("気象特別警報・警報・注意報") || entry.title.includes("津波");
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

  // 2. Drop the ones already ingested (dedupe by URL, checked against
  // exactly the candidate set so the lookup never hits a row cap).
  const known = await db.from("jma_emergency_telegrams").select("source_url")
    .in("source_url", [...candidates.keys()]).abortSignal(deadline);
  if (known.error) throw new Error("TELEGRAM_LOG_UNAVAILABLE");
  const knownUrls = new Set((known.data ?? []).map(row => row.source_url as string));
  const fresh = [...candidates.values()].filter(({ entry }) => !knownUrls.has(entry.url));

  // 3. Download and parse the new telegrams.
  const parsedNew: { sourceUrl: string; feed: string; parsed: ParsedTelegram; raw: string }[] = [];
  for (const { entry, feed } of fresh) {
    try {
      const raw = await fetchText(entry.url, 30_000);
      const parsed = parseTelegram(raw);
      if (parsed && parsed.category !== "other") parsedNew.push({ sourceUrl: entry.url, feed, parsed, raw });
    } catch {
      // A telegram that cannot be fetched now stays unknown (never read
      // as "no warning"); the long feed offers it again next run.
    }
  }
  parsedNew.sort((a, b) => a.parsed.reportDateTime.localeCompare(b.parsed.reportDateTime));

  // 4. Store the telegrams verbatim, then fold them into the state.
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
    if (insert.error) throw new Error("TELEGRAM_LOG_INSERT_FAILED");
  }

  const current = await db.from("jma_emergency_current").select(ROW_FIELDS).abortSignal(deadline);
  if (current.error) throw new Error("CURRENT_STATE_UNAVAILABLE");
  let rows = (current.data ?? []) as unknown as EmergencyRow[];
  for (const { parsed } of parsedNew) rows = applyTelegram(rows, parsed);
  rows = purgeExpired(rows, now);

  if (rows.length) {
    const upsert = await db.from("jma_emergency_current").upsert(rows, { onConflict: "category,area_code" }).abortSignal(deadline);
    if (upsert.error) throw new Error("CURRENT_STATE_UPSERT_FAILED");
  }
  const keep = new Set(rows.map(row => `${row.category}:${row.area_code}`));
  const stale = (current.data ?? []).filter(row => !keep.has(`${row.category}:${row.area_code}`));
  for (const row of stale) {
    await db.from("jma_emergency_current").delete()
      .eq("category", row.category as string).eq("area_code", row.area_code as string).abortSignal(deadline);
  }

  console.log(JSON.stringify({
    feeds: feedResults,
    candidates: candidates.size,
    newTelegrams: parsedNew.length,
    activeItems: rows.filter(row => !row.cancelled_at).length,
    heldItems: rows.filter(row => row.cancelled_at).length,
  }));
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "JMA_XML_INGEST_FAILED");
  process.exitCode = 1;
});
