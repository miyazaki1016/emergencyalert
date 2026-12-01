import "server-only";

import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { toEmergencyView, type EmergencyRow, type EmergencyView } from "../../lib/weather/jmaXml/jmaEmergency";
import municipalityPoints from "../../lib/weather/rain/nationalMapMunicipalityPoints.json";

const fields = "category,area_code,area_name,kind_name,publishing_office,event_id,headline_text,report_datetime,first_report_datetime,cancelled_at";
const points: Record<string, number[] | undefined> = municipalityPoints;

// Read the current emergency state (case #407). Rows are written only by
// scripts/jma-xml-ingest.ts from JMA telegrams; this reader never derives
// or alters warning information. Before the production migration is
// applied the table does not exist and this throws — callers treat any
// failure as "no emergency information", never as a broken page.
export const readEmergencyView = cache(async (): Promise<EmergencyView> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Emergency storage is unavailable");
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await db.from("jma_emergency_current").select(fields)
    .abortSignal(AbortSignal.timeout(5000));
  if (error) throw new Error("Emergency state is unavailable");
  return toEmergencyView((data ?? []) as unknown as EmergencyRow[], Date.now(), code => {
    const point = points[code];
    return point && point.length >= 2 ? [point[0], point[1]] : null;
  });
});
