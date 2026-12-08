// Collect water-supply points for municipalities that asked for them
// (case #442). Coverage rows appear in water_supply_coverage when a
// visitor searches from an uncollected area; this job works through
// them: for areas with a registered official source it fetches the
// source CSV, files every point under its municipality (via the GSI
// reverse geocoder) and marks the area ready. Areas without a
// registered source are marked needs_source — never guessed at.
// Source values are stored verbatim, with provenance.
//
// Usage: SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/water-points-collect.mjs
import { readFile } from "node:fs/promises";

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required");
  process.exit(1);
}
const REST = `${SUPABASE_URL.replace(/\/$/, "")}/rest/v1`;
const REFRESH_AFTER_MS = 30 * 24 * 3600 * 1000;

async function rest(path, options = {}) {
  const res = await fetch(`${REST}${path}`, {
    ...options,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Supabase ${options.method || "GET"} ${path}: ${res.status} ${await res.text()}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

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

async function fetchSourcePoints(source) {
  let csvUrl = source.fallbackCsvUrl;
  if (source.catalogApi) {
    try {
      const res = await fetch(source.catalogApi);
      if (res.ok) {
        const pkg = await res.json();
        const csv = pkg?.result?.resources?.find(r => (r.format || "").toUpperCase() === "CSV");
        if (csv?.url) csvUrl = csv.url;
      }
    } catch {
      // fall through to the last known URL
    }
  }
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
  const iLat = col(source.columns.lat), iLon = col(source.columns.lon);
  const iName = col(source.columns.name), iType = col(source.columns.type), iAddress = col(source.columns.address);
  if ([iLat, iLon, iName, iAddress].some(i => i < 0)) throw new Error(`Unexpected CSV header: ${header.join(",")}`);
  const points = [];
  for (const row of rows.slice(1)) {
    const lat = Number(row[iLat]);
    const lon = Number(row[iLon]);
    const name = (row[iName] || "").trim();
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    points.push({ name, type: (row[iType] || "").trim(), address: (row[iAddress] || "").trim(), lat, lon });
  }
  return points;
}

const geocodeCache = new Map();
async function municipalityOf(lat, lon) {
  const cacheKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  if (geocodeCache.has(cacheKey)) return geocodeCache.get(cacheKey);
  let code = null;
  try {
    const res = await fetch(`https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=${lat}&lon=${lon}`);
    if (res.ok) {
      const json = await res.json();
      const candidate = json?.results?.muniCd;
      if (typeof candidate === "string" && /^\d{5}$/.test(candidate)) code = candidate;
    }
  } catch {
    code = null;
  }
  geocodeCache.set(cacheKey, code);
  return code;
}

async function replaceMunicipalityPoints(code, points, source, retrievedAt) {
  await rest(`/water_supply_points?municipality_code=eq.${code}`, { method: "DELETE" });
  for (let i = 0; i < points.length; i += 200) {
    const chunk = points.slice(i, i + 200).map(point => ({
      municipality_code: code,
      name: point.name,
      type: point.type,
      address: point.address,
      lat: point.lat,
      lon: point.lon,
      source_url: source.datasetPage,
      source_label: source.label,
      retrieved_at: retrievedAt,
    }));
    await rest(`/water_supply_points`, { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(chunk) });
  }
  await rest(`/water_supply_coverage?municipality_code=eq.${code}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      status: "ready",
      source_url: source.datasetPage,
      source_label: source.label,
      last_fetched_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }),
  });
}

const registry = JSON.parse(await readFile(new URL("../lib/emergency/waterPointSources.json", import.meta.url), "utf-8"));
const sources = registry.sources || [];
const sourceFor = code =>
  sources.find(source =>
    (source.municipalityCodes || []).includes(code) || (source.prefectureCodes || []).includes(code.slice(0, 2)));

const staleBefore = new Date(Date.now() - REFRESH_AFTER_MS).toISOString();
const collecting = await rest(`/water_supply_coverage?status=eq.collecting&select=*`);
const staleReady = await rest(`/water_supply_coverage?status=eq.ready&last_fetched_at=lt.${encodeURIComponent(staleBefore)}&select=*`);
const targets = [...(collecting || []), ...(staleReady || [])];
console.log(`targets: ${targets.length} (collecting ${(collecting || []).length}, stale ready ${(staleReady || []).length})`);

const bySource = new Map();
for (const target of targets) {
  const source = sourceFor(target.municipality_code);
  if (!source) {
    if (target.status === "collecting") {
      await rest(`/water_supply_coverage?municipality_code=eq.${target.municipality_code}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ status: "needs_source", updated_at: new Date().toISOString() }),
      });
      console.log(`${target.municipality_code}: no registered source -> needs_source`);
    }
    continue;
  }
  if (!bySource.has(source.id)) bySource.set(source.id, { source, codes: [] });
  bySource.get(source.id).codes.push(target.municipality_code);
}

for (const { source, codes } of bySource.values()) {
  const points = await fetchSourcePoints(source);
  const minPoints = source.minPoints ?? 1;
  if (points.length < minPoints) {
    console.error(`${source.id}: suspiciously few points parsed (${points.length} < ${minPoints}); leaving coverage untouched`);
    continue;
  }
  const retrievedAt = new Date().toISOString().slice(0, 10);
  const grouped = new Map();
  for (const point of points) {
    const code = await municipalityOf(point.lat, point.lon);
    if (!code || !codes.includes(code)) continue;
    if (!grouped.has(code)) grouped.set(code, []);
    grouped.get(code).push(point);
  }
  for (const code of codes) {
    const mine = grouped.get(code) || [];
    await replaceMunicipalityPoints(code, mine, source, retrievedAt);
    console.log(`${code}: ready with ${mine.length} points from ${source.id}`);
  }
}
console.log("done");
