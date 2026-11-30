import { NextResponse } from "next/server";
import { parseTleSet, type TleEntry } from "@/lib/weather/satellites/tle";
import { qualifyTrainGroups } from "@/lib/weather/satellites/trains";

// Satellite layer data (case #379). TLE comes from CelesTrak (US Space
// Force tracking data, published as TLE) and is passed through unaltered;
// this route only selects what the face needs: the ISS, and the Starlink
// launch groups that still qualify as trains (decision D1 = A). Fetches
// are cached for hours — CelesTrak asks clients to download each file
// once per update, and the browser never talks to CelesTrak directly.
//
// Failure handling: CelesTrak occasionally answers 503 for a single
// endpoint (seen in production minutes after the #379 launch, where the
// single-satellite endpoint failed while the group file answered). The
// ISS therefore comes from the stations group file, each source is
// retried once, and a source that still fails degrades to empty instead
// of taking the whole layer down; 503 is returned only when both do.
export const dynamic = "force-dynamic";

const ISS_NORAD_ID = 25544;
const STATIONS_TLE_URL =
  "https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=TLE";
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

async function fetchTleTextWithRetry(url: string): Promise<string | null> {
  try {
    return await fetchTleText(url);
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 800));
    try {
      return await fetchTleText(url);
    } catch {
      return null;
    }
  }
}

function pick(entry: TleEntry) {
  return { name: entry.name, line1: entry.line1, line2: entry.line2 };
}

export async function GET() {
  const [stationsText, starlinkText] = await Promise.all([
    fetchTleTextWithRetry(STATIONS_TLE_URL),
    fetchTleTextWithRetry(STARLINK_TLE_URL),
  ]);
  if (stationsText === null && starlinkText === null) {
    return NextResponse.json(
      { error: "SATELLITE_TLE_UNAVAILABLE" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  const iss =
    stationsText === null
      ? null
      : (parseTleSet(stationsText).find(
          (entry) => entry.noradId === ISS_NORAD_ID,
        ) ?? null);
  const trains =
    starlinkText === null
      ? []
      : qualifyTrainGroups(parseTleSet(starlinkText), new Date());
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
}
