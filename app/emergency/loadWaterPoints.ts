import "server-only";

import { createClient } from "@supabase/supabase-js";
import {
  buildWaterPointsPayload,
  parseMunicipalityCode,
  type WaterCoverageRow,
  type WaterPointRow,
  type WaterPointsPayload,
} from "../../lib/emergency/waterPoints";

// Serve water-supply points for the caller's municipality (case #442).
// Ready coverage answers from the database; a first visit to an
// uncollected municipality registers it as 'collecting' — that row IS
// the collection request the collector script works from. Any failure
// (geocoder, storage, the migration not applied yet) answers
// "unavailable" and the client falls back to the bundled Tokyo dataset,
// so this can never make the emergency page worse than before.
export async function fetchWaterPointsForLocation(lat: number, lon: number): Promise<WaterPointsPayload> {
  let municipalityCode: string | null = null;
  try {
    const geo = await fetch(
      `https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=${lat}&lon=${lon}`,
      { signal: AbortSignal.timeout(4000) },
    );
    if (geo.ok) municipalityCode = parseMunicipalityCode(await geo.json());
  } catch {
    municipalityCode = null;
  }
  if (!municipalityCode) return { status: "unavailable" };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return { status: "unavailable" };
  const db = createClient(url, key, { auth: { persistSession: false } });

  const coverageResult = await db
    .from("water_supply_coverage")
    .select("municipality_code,status,source_url,source_label,last_fetched_at")
    .eq("municipality_code", municipalityCode)
    .abortSignal(AbortSignal.timeout(5000))
    .maybeSingle();
  if (coverageResult.error) return { status: "unavailable" };

  const coverage = coverageResult.data as WaterCoverageRow | null;
  if (!coverage) {
    // First search from this municipality: leave the collection request.
    // A lost race just errors on the primary key and is ignored — the
    // answer is 'collecting' either way.
    await db.from("water_supply_coverage").insert({ municipality_code: municipalityCode, status: "collecting" });
    return { status: "collecting", municipalityCode };
  }
  if (coverage.status !== "ready") return buildWaterPointsPayload(coverage, []);

  const pointsResult = await db
    .from("water_supply_points")
    .select("name,type,address,lat,lon")
    .eq("municipality_code", municipalityCode)
    .limit(300)
    .abortSignal(AbortSignal.timeout(5000));
  if (pointsResult.error) return { status: "unavailable" };
  return buildWaterPointsPayload(coverage, (pointsResult.data ?? []) as WaterPointRow[]);
}
