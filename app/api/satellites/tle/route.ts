import { NextResponse } from "next/server";
import { parseTleSet, type TleEntry } from "@/lib/weather/satellites/tle";
import { qualifyTrainGroups } from "@/lib/weather/satellites/trains";

// Satellite layer data (case #379). TLE comes from CelesTrak (US Space
// Force tracking data, published as TLE) and is passed through unaltered;
// this route only selects what the face needs: the ISS, and the Starlink
// launch groups that still qualify as trains (decision D1 = A). Fetches
// are cached for hours — CelesTrak asks clients to download each file
// once per update, and the browser never talks to CelesTrak directly.
export const dynamic = "force-dynamic";

const ISS_TLE_URL =
  "https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE";
const STARLINK_TLE_URL =
  "https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=TLE";
const REVALIDATE_SECONDS = 10800; // 3 hours

async function fetchTleText(url: string): Promise<string> {
  const response = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS },
    headers: {
      "User-Agent": "emergencyalert.news satellite layer (case 379)",
    },
  });
  if (!response.ok) throw new Error(`TLE fetch failed: ${response.status}`);
  return response.text();
}

function pick(entry: TleEntry) {
  return { name: entry.name, line1: entry.line1, line2: entry.line2 };
}

export async function GET() {
  try {
    const [issText, starlinkText] = await Promise.all([
      fetchTleText(ISS_TLE_URL),
      fetchTleText(STARLINK_TLE_URL),
    ]);
    const iss = parseTleSet(issText)[0] ?? null;
    const trains = qualifyTrainGroups(parseTleSet(starlinkText), new Date());
    return NextResponse.json(
      {
        fetchedAt: new Date().toISOString(),
        iss: iss ? pick(iss) : null,
        trains: trains.map((train) => ({
          id: train.launchKey,
          members: train.members.map(pick),
        })),
      },
      {
        headers: {
          "Cache-Control":
            "public, max-age=3600, s-maxage=10800, stale-while-revalidate=3600",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "SATELLITE_TLE_UNAVAILABLE" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
