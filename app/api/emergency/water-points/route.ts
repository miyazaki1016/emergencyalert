import { NextResponse } from "next/server";
import { fetchWaterPointsForLocation } from "@/app/emergency/loadWaterPoints";

export const dynamic = "force-dynamic";

// Water-supply points for the caller's area (case #442). Fail-safe by
// design, like /api/emergency/current: any problem answers
// { status: "unavailable" } and the client keeps its bundled-dataset
// behaviour. Only the municipality code derived from the coordinates
// is ever stored — never the location itself.
export async function GET(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  try {
    const params = new URL(request.url).searchParams;
    const lat = Number(params.get("lat"));
    const lon = Number(params.get("lng") ?? params.get("lon"));
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < 20 || lat > 46 || lon < 122 || lon > 154) {
      return NextResponse.json({ status: "unavailable" }, { headers });
    }
    return NextResponse.json(await fetchWaterPointsForLocation(lat, lon), { headers });
  } catch {
    return NextResponse.json({ status: "unavailable" }, { headers });
  }
}
