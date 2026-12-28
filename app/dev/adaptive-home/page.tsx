import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readEmergencyView } from "@/app/emergency/loadEmergency";
import { parseHomeEmergency } from "@/lib/weather/home/homeEmergencySnapshot";
import { nextSkyEvent } from "@/lib/weather/skyEvents";
import AdaptiveHome from "./AdaptiveHome";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "さきどり 新ホーム検証", robots: { index: false, follow: false } };

// Preview route only. A failed storage read must not become an empty and
// apparently safe warning feed. Use the existing read-only source directly.
export default async function AdaptiveHomePage() {
  // Keep the experimental route closed in production until release approval.
  if(process.env.VERCEL_ENV === "production") notFound();
  const previewPublic = process.env.VERCEL_ENV === "preview";
  const warnings = previewPublic ? await (async () => {
    try {
      const response = await fetch("https://emergencyalert.news/api/emergency/current",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000)});
      return response.ok ? parseHomeEmergency(await response.json()) : null;
    } catch { return null; }
  })() : await readEmergencyView().then(value => parseHomeEmergency(value)).catch(() => null);
  return <AdaptiveHome warnings={warnings} warningsReadAt={warnings?new Date().toISOString():null} sky={nextSkyEvent(new Date())} previewPublic={previewPublic} />;
}
