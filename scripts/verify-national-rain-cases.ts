import { createClient } from "@supabase/supabase-js";
import { fetchObservationTargetTimes } from "../lib/weather/providers/jma/observationTargetTimes";
import { buildJmaRainTileUrl } from "../lib/weather/providers/jma/tileUrl";
import { openNationwidePixelMasks } from "../lib/weather/rain/lightRainPixelMaskLoader";
import {
  CASE_OBSERVATION_METHOD, collectCaseObservations, type ObservationMask,
} from "../lib/weather/rain/nationalRainCaseObservations";
import { forecastTime } from "../lib/weather/rain/nationalForecastSnapshot";

const ANALYSIS_VERSION = "jma-n1-lrpm-20260101-v1";
const MAX_LEAD_MS = 60 * 60_000;

async function main() {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, JMA_Z10_PIXEL_MASK_DIR } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !JMA_Z10_PIXEL_MASK_DIR) {
    throw new Error("Case observation inputs are unavailable");
  }
  const deadline = AbortSignal.timeout(45_000);
  const targets = await fetchObservationTargetTimes((input, init) => fetch(input, {
    ...init, signal: AbortSignal.any([deadline, AbortSignal.timeout(5_000)]),
  }));
  const published = new Set(targets.map(t => t.validtime).filter(t => /^\d{14}$/.test(t) && Number.isFinite(forecastTime(t))));
  const latestObservation = Math.max(...[...published].map(forecastTime));
  if (!Number.isFinite(latestObservation)) throw new Error("No valid JMA observation times");
  const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const cacheEnabled = process.env.NATIONAL_RAIN_OBSERVATION_CACHE_ENABLED === "true";
  const { data: endedCases, error } = await db.from("national_rain_cases")
    .select("slug,municipality_code").eq("status", "ended").is("verification_summary", null)
    .lte("ended_at", new Date(latestObservation - MAX_LEAD_MS).toISOString())
    .or(`details_expire_at.is.null,details_expire_at.gt.${new Date().toISOString()}`)
    .order("ended_at").order("slug").limit(12).abortSignal(deadline);
  if (error) throw new Error("Could not read ended rain cases");
  // Opt-in until the isolated migration and operational load are approved.
  const { data: activeCases, error: activeError } = cacheEnabled
    ? await db.from("national_rain_cases").select("slug,municipality_code").eq("status","forecast")
      .order("last_base",{ascending:false}).order("slug").limit(12).abortSignal(deadline)
    : {data: [],error:null};
  if (activeError) throw new Error("Could not read active rain cases");
  const active = (activeCases ?? []).map(row=>({...row,active:true}));
  const ended = (endedCases ?? []).map(row=>({...row,active:false}));
  // Alternate the first lane each five-minute cycle; legacy mode remains unchanged.
  const lanes = Math.floor(latestObservation / 300_000) % 2 ? [active, ended] : [ended, active];
  const cases = Array.from({length: Math.max(active.length, ended.length)}, (_, i) =>
    lanes.flatMap(lane => lane[i] ? [lane[i]] : [])).flat();
  if (!cases.length) return;

  const masks = openNationwidePixelMasks(JMA_Z10_PIXEL_MASK_DIR, "20260101");
  const byCode = new Map<string, ObservationMask[]>(cases.map(row => [row.municipality_code, []]));
  for (const tile of masks.coordinates()) {
    deadline.throwIfAborted();
    for (const entry of masks.load(tile.x, tile.y).entries) {
      byCode.get(entry.code)?.push({ ...tile, mask: entry.mask });
    }
  }

  const cache = new Map<string, Promise<Buffer | null>>();
  function readTile(stamp: string, x: number, y: number) {
    const key = `${stamp}/${x}/${y}`;
    let request = cache.get(key);
    if (!request) {
      request = (async () => {
        const response = await fetch(buildJmaRainTileUrl({ basetime: stamp, validtime: stamp }, 10, x, y), {
          cache: "no-store", signal: AbortSignal.any([deadline, AbortSignal.timeout(5_000)]),
        });
        if (response.status === 404) return null;
        if (!response.ok) throw new Error(`Observation tile HTTP ${response.status}`);
        return Buffer.from(await response.arrayBuffer());
      })();
      cache.set(key, request);
    }
    return request;
  }

  for (const incident of cases) {
    if (deadline.aborted) break;
    try {
      const times = new Set<string>();
      let after: string | undefined;
      const pageSize = 100;
      while (true) {
        let query = db.from("national_rain_case_versions").select("base_time,slots")
          .eq("slug", incident.slug).order("base_time").limit(pageSize);
        if (after) query = query.gt("base_time", after);
        const { data, error: readError } = await query.abortSignal(deadline);
        if (readError) throw new Error("Could not read stored forecast times");
        for (const version of data) {
          for (const slot of version.slots as { validTime: string }[]) times.add(slot.validTime);
        }
        if (data.length < pageSize) break;
        after = data.at(-1)?.base_time;
      }
      if (!times.size || (!incident.active && [...times].some(time => forecastTime(time) > latestObservation))) continue;
      const eligible = [...times].filter(time => forecastTime(time) <= latestObservation)
        .sort((a,b) => forecastTime(b)-forecastTime(a));
      const observations: Record<string, 0|30|50|80|null> = {};
      if (!cacheEnabled) Object.assign(observations, await collectCaseObservations({validTimes:times,published,masks:byCode.get(incident.municipality_code) ?? [],readTile,signal:deadline}));
      for (const time of cacheEnabled ? eligible : []) {
        deadline.throwIfAborted();
        if (cacheEnabled) {
          const {data: stored,error: cacheError} = await db.from("national_rain_observation_cache")
            .select("tier").eq("municipality_code",incident.municipality_code).eq("valid_time",time)
            .eq("analysis_version",ANALYSIS_VERSION).abortSignal(deadline).maybeSingle();
          if (cacheError) throw new Error("Observation cache read failed");
          if (stored && stored.tier !== null) { observations[time] = stored.tier; continue; }
        }
        const result = await collectCaseObservations({validTimes:[time],published,
          masks:byCode.get(incident.municipality_code) ?? [],readTile,signal:deadline});
        observations[time] = result[time];
        if (cacheEnabled) {
          const {error: saveError} = await db.rpc("save_national_rain_observation",{
            p_code:incident.municipality_code,p_time:time,p_version:ANALYSIS_VERSION,p_tier:result[time]
          }).abortSignal(deadline);
          if (saveError) throw new Error("Observation cache write failed");
          const {data: saved,error: savedError} = await db.from("national_rain_observation_cache")
            .select("tier").eq("municipality_code",incident.municipality_code).eq("valid_time",time)
            .eq("analysis_version",ANALYSIS_VERSION).abortSignal(deadline).single();
          if (savedError) throw new Error("Observation cache confirmation failed");
          observations[time] = saved.tier;
        }
      }
      if (incident.active) continue;
      const { error: writeError } = await db.rpc("verify_national_rain_case", {
        p_slug: incident.slug, p_method: CASE_OBSERVATION_METHOD, p_observations: observations,
      }).abortSignal(deadline);
      if (writeError) throw new Error(`Verification RPC failed: ${writeError.code}`);
      console.log(JSON.stringify({ event: "CASE_OBSERVATIONS", slug: incident.slug,
        available: Object.values(observations).filter(tier => tier !== null).length, total: times.size }));
    } catch (error) {
      console.warn(JSON.stringify({ event: "CASE_OBSERVATIONS_DEFERRED", slug: incident.slug,
        reason: error instanceof Error ? error.name : "Error" }));
    }
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.name : "CASE_OBSERVATIONS_FAILED");
  process.exitCode = 1;
});
