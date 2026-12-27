import type { Metadata } from "next";
import { readEmergencyView } from "@/app/emergency/loadEmergency";
import { nextSkyEvent } from "@/lib/weather/skyEvents";
import AdaptiveHome from "./AdaptiveHome";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "さきどり 新ホーム検証", robots: { index: false, follow: false } };

// Preview route only. A failed storage read must not become an empty and
// apparently safe warning feed. Use the existing read-only source directly.
export default async function AdaptiveHomePage() {
  const warnings = await readEmergencyView().catch(() => null);
  return <AdaptiveHome warnings={warnings} sky={nextSkyEvent(new Date())} />;
}
