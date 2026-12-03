import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { caseStamp, municipalityCaseTiles, planNationalRainCaseVersion } from "../lib/weather/rain/nationalRainCases";
import { NATIONAL_FORECAST_RECORD_GRACE_MS } from "../lib/weather/rain/nationalForecastSnapshot";
import { requireCompleteNationwideN03 } from "../lib/weather/rain/lightRainNationwideN03";
import type { ForecastTileVersion } from "../lib/weather/rain/nationalForecastTiles";

async function main() {
  const [mode, target, evidencePath] = process.argv.slice(2);
  if (!target || (mode !== "ingest" && !(mode === "verify" && evidencePath))) {
    throw new Error("Usage: national-rain-cases.ts ingest <n03-root> | verify <slug> <radar-observations.json>");
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing case storage credentials");
  const db = createClient(url, key, { auth: { persistSession: false } });
  const deadline = AbortSignal.timeout(30_000);
  if (mode === "verify") {
    const evidence = JSON.parse(await readFile(evidencePath, "utf8"));
    const { error } = await db.rpc("verify_national_rain_case", {
      p_slug: target, p_method: evidence.method, p_observations: evidence.observations,
    }).abortSignal(deadline);
    if (error) throw new Error(`CASE_VERIFICATION_FAILED: ${error.code}`);
    return;
  }

  const now = Date.now();
  const { data, error } = await db.from("national_rain_forecast_tile_versions")
    .select("valid_time,base_time,extended,x,y,payload")
    // Case #353: include frames whose valid time just passed so a delayed
    // ingest still records the edition's first frames.
    .gt("valid_time", caseStamp(now - NATIONAL_FORECAST_RECORD_GRACE_MS)).lte("base_time", caseStamp(now))
    .order("valid_time").order("base_time").order("extended").order("x").order("y")
    .limit(1000).abortSignal(deadline);
  if (error || !data || data.length === 1000) throw new Error("CASE_FORECAST_READ_INCOMPLETE");
  const { areas } = requireCompleteNationwideN03(target);
  const planned = planNationalRainCaseVersion(data as ForecastTileVersion[], now, municipalityCaseTiles(areas));
  if (!planned) return;
  const saved = await db.rpc("ingest_national_rain_case_version", planned).abortSignal(deadline);
  if (saved.error) throw new Error(`CASE_INGEST_FAILED: ${saved.error.code}`);
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "CASE_STEP_FAILED");
  process.exitCode = 1;
});
