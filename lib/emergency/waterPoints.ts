// Water-supply points, on-demand coverage (case #442): the pure shaping
// behind GET /api/emergency/water-points. Points are the publishing
// municipality / water utility's values verbatim, carried with their
// provenance; "not collected yet" is a first-class state and is never
// presented as "there are no water points".

export type WaterPointRecord = {
  name: string;
  type: string;
  address: string;
  lat: number;
  lon: number;
};

export type WaterPointsPayload =
  | {
      status: "ready";
      municipalityCode: string;
      points: WaterPointRecord[];
      source: { label: string; url: string; retrievedAt: string };
    }
  | { status: "collecting"; municipalityCode: string }
  | { status: "unavailable" };

export type WaterCoverageRow = {
  municipality_code: string;
  status: string;
  source_url: string | null;
  source_label: string | null;
  last_fetched_at: string | null;
};

export type WaterPointRow = {
  name: string;
  type: string;
  address: string;
  lat: number;
  lon: number;
};

// The GSI reverse geocoder (LonLatToAddress) answers { results:
// { muniCd: "13108", lv01Nm: "…" } }. Anything else is not a location we
// can serve.
export function parseMunicipalityCode(json: unknown): string | null {
  if (typeof json !== "object" || json === null) return null;
  const results = (json as { results?: unknown }).results;
  if (typeof results !== "object" || results === null) return null;
  const code = (results as { muniCd?: unknown }).muniCd;
  if (typeof code !== "string" || !/^\d{5}$/.test(code)) return null;
  return code;
}

export function buildWaterPointsPayload(
  coverage: WaterCoverageRow | null,
  points: WaterPointRow[],
): WaterPointsPayload {
  if (!coverage) return { status: "unavailable" };
  if (coverage.status === "ready") {
    return {
      status: "ready",
      municipalityCode: coverage.municipality_code,
      points: points.map(point => ({
        name: point.name,
        type: point.type,
        address: point.address,
        lat: point.lat,
        lon: point.lon,
      })),
      source: {
        label: coverage.source_label ?? "",
        url: coverage.source_url ?? "",
        retrievedAt: (coverage.last_fetched_at ?? "").slice(0, 10),
      },
    };
  }
  // 'collecting' and 'needs_source' are the same to the reader: the area
  // is known and being worked on, just not collected yet.
  return { status: "collecting", municipalityCode: coverage.municipality_code };
}
