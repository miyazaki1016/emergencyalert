import { NextResponse } from "next/server";
import { readEmergencyView } from "@/app/emergency/loadEmergency";

export const dynamic = "force-dynamic";

// The face (globe / flat map) polls this for Emergency Mode (case #407).
// Fail-safe by design: any storage problem answers "no emergency", so a
// broken read can never take the face down or fabricate a warning.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    return NextResponse.json(await readEmergencyView(), { headers });
  } catch {
    return NextResponse.json({ active: false, items: [], generatedAt: new Date().toISOString() }, { headers });
  }
}
