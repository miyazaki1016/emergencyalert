// Build the Tokyo water-supply points dataset (case #432, Emergency
// Mode Phase 2) from the Tokyo Metropolitan Bureau of Waterworks open
// data "給水拠点一覧データ" (災害時給水ステーション, 213 locations).
//
// Source values are carried verbatim — this script only reshapes the
// CSV into JSON and stamps provenance. Re-run to refresh; the dataset
// file records where it came from and when it was retrieved.
//
// Usage: node scripts/build-water-points.mjs
import { writeFile } from "node:fs/promises";

const PACKAGE_API = "https://catalog.data.metro.tokyo.lg.jp/api/3/action/package_show?id=t000019d0000000001";
const FALLBACK_CSV_URL = "https://www.opendata.metro.tokyo.lg.jp/suidou/R7/kyoten_20251211.csv";
const OUTPUT = new URL("../lib/emergency/waterPointsTokyo.json", import.meta.url);

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (ch !== "\r") field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

async function resolveCsvUrl() {
  try {
    const res = await fetch(PACKAGE_API);
    if (!res.ok) throw new Error(`catalog ${res.status}`);
    const pkg = await res.json();
    const csv = pkg?.result?.resources?.find(r => (r.format || "").toUpperCase() === "CSV");
    if (csv?.url) return csv.url;
  } catch {
    // fall through to the last known URL
  }
  return FALLBACK_CSV_URL;
}

const csvUrl = await resolveCsvUrl();
const res = await fetch(csvUrl);
if (!res.ok) throw new Error(`CSV download failed: ${res.status}`);
const buffer = await res.arrayBuffer();
let text;
try {
  text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
} catch {
  text = new TextDecoder("shift_jis").decode(buffer);
}
const rows = parseCsv(text.replace(/^﻿/, ""));
const header = rows[0];
const col = name => header.indexOf(name);
const iLat = col("緯度"), iLon = col("経度"), iName = col("施設名"), iType = col("種別"), iAddress = col("所在地");
if ([iLat, iLon, iName, iAddress].some(i => i < 0)) throw new Error(`Unexpected CSV header: ${header.join(",")}`);

const points = [];
for (const row of rows.slice(1)) {
  const lat = Number(row[iLat]);
  const lon = Number(row[iLon]);
  const name = (row[iName] || "").trim();
  if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
  points.push({
    name,
    type: (row[iType] || "").trim(),
    address: (row[iAddress] || "").trim(),
    lat,
    lon,
  });
}
if (points.length < 100) throw new Error(`Suspiciously few points parsed: ${points.length}`);

const dataset = {
  source: "東京都水道局「給水拠点一覧データ」（東京都オープンデータカタログ）",
  sourceDatasetUrl: "https://catalog.data.metro.tokyo.lg.jp/dataset/t000019d0000000001",
  csvUrl,
  retrievedAt: new Date().toISOString().slice(0, 10),
  coverage: "東京都（区部・多摩）",
  points,
};
await writeFile(OUTPUT, JSON.stringify(dataset, null, 2) + "\n", "utf-8");
console.log(`Wrote ${points.length} water points from ${csvUrl}`);
