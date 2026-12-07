import { describe, expect, it } from "vitest";
import { buildWaterPointsPayload, parseMunicipalityCode } from "./waterPoints";

describe("parseMunicipalityCode", () => {
  it("reads the GSI reverse-geocoder municipality code", () => {
    expect(parseMunicipalityCode({ results: { muniCd: "13108", lv01Nm: "木場五丁目" } })).toBe("13108");
    expect(parseMunicipalityCode({ results: { muniCd: "14113" } })).toBe("14113");
  });

  it("rejects anything that is not a 5-digit code", () => {
    expect(parseMunicipalityCode(null)).toBeNull();
    expect(parseMunicipalityCode({})).toBeNull();
    expect(parseMunicipalityCode({ results: {} })).toBeNull();
    expect(parseMunicipalityCode({ results: { muniCd: "131" } })).toBeNull();
    expect(parseMunicipalityCode({ results: { muniCd: 13108 } })).toBeNull();
    expect(parseMunicipalityCode("13108")).toBeNull();
  });
});

describe("buildWaterPointsPayload", () => {
  const point = { name: "都立日比谷公園", type: "給水拠点", address: "東京都千代田区日比谷公園1", lat: 35.67, lon: 139.75 };

  it("shapes a ready coverage with points and provenance", () => {
    const payload = buildWaterPointsPayload(
      {
        municipality_code: "13101",
        status: "ready",
        source_url: "https://example.jp/dataset",
        source_label: "東京都水道局「給水拠点一覧データ」",
        last_fetched_at: "2026-12-07T05:00:00.000Z",
      },
      [point],
    );
    expect(payload).toEqual({
      status: "ready",
      municipalityCode: "13101",
      points: [point],
      source: { label: "東京都水道局「給水拠点一覧データ」", url: "https://example.jp/dataset", retrievedAt: "2026-12-07" },
    });
  });

  it("keeps a ready-but-empty list ready (the source lists none here)", () => {
    const payload = buildWaterPointsPayload(
      { municipality_code: "13101", status: "ready", source_url: null, source_label: null, last_fetched_at: null },
      [],
    );
    expect(payload.status).toBe("ready");
    if (payload.status === "ready") expect(payload.points).toEqual([]);
  });

  it("reports collecting and needs_source alike as collecting", () => {
    for (const status of ["collecting", "needs_source"]) {
      expect(
        buildWaterPointsPayload(
          { municipality_code: "14113", status, source_url: null, source_label: null, last_fetched_at: null },
          [],
        ),
      ).toEqual({ status: "collecting", municipalityCode: "14113" });
    }
  });

  it("reports a missing coverage row as unavailable", () => {
    expect(buildWaterPointsPayload(null, [])).toEqual({ status: "unavailable" });
  });
});
