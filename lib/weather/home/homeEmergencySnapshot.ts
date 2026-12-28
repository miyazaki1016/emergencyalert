import type { EmergencyView, EmergencyViewItem } from "../jmaXml/jmaEmergency";

// Existing emergency API returns a deliberately empty legacy fallback
// on read failure. That response omits faceActive/bandActive. It is never
// a successful snapshot for the new home.
export function parseHomeEmergency(value: unknown, now = Date.now()): EmergencyView | null {
  if (!value || typeof value !== "object") return null;
  const x = value as Partial<EmergencyView>;
  if (typeof x.active !== "boolean" || typeof x.faceActive !== "boolean" || typeof x.bandActive !== "boolean" ||
      typeof x.generatedAt !== "string" || !Array.isArray(x.items)) return null;
  const generated = Date.parse(x.generatedAt);
  if (!Number.isFinite(generated) || generated > now + 60_000 || now - generated > 3*60_000) return null;
  const valid = (i: EmergencyViewItem) => i && typeof i.category==="string" && typeof i.kindName==="string" &&
    ["face","band","layer"].includes(i.tier) && typeof i.areaCode==="string" && typeof i.areaName==="string" &&
    typeof i.headline==="string" && typeof i.publishingOffice==="string" && typeof i.reportDateTime==="string" &&
    Number.isFinite(Date.parse(i.reportDateTime)) && typeof i.firstReportDateTime==="string" &&
    Number.isFinite(Date.parse(i.firstReportDateTime)) && typeof i.cancelled==="boolean" &&
    (i.point===null || Array.isArray(i.point) && i.point.length===2 && i.point.every(p=>typeof p==="number"&&Number.isFinite(p)));
  if (!x.items.every(valid)) return null;
  if (x.active !== (x.items.length>0) || x.faceActive !== x.items.some(i=>i.tier==="face") || x.bandActive !== x.items.some(i=>i.tier!=="layer")) return null;
  return x as EmergencyView;
}

/** generatedAt is the read time, never an ingestion-success timestamp.
 * Keep a previous snapshot explicitly marked as previous on read failure.
 * No snapshot, including a coherent empty read, proves feed coverage.
 */
export function homeWarningDisplay(latest: EmergencyView | null, previous: EmergencyView | null, now: number) {
  const current = parseHomeEmergency(latest, now);
  const view = current ?? latest ?? previous;
  return {
    view,
    readState: current ? "read" as const : view ? "previous" as const : "unavailable" as const,
    feedState: "unverified" as const,
  };
}

/** Scenic mode is a labelled reference, never evidence of no danger. A
 * missing/stale read or any active warning suppresses it entirely. */
export function homeSceneryAllowed(display:ReturnType<typeof homeWarningDisplay>):boolean {
  return display.readState==="read"&&display.view!==null&&!display.view.active&&!display.view.faceActive&&!display.view.bandActive;
}
