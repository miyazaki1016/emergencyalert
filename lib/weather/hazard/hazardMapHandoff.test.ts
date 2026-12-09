import { describe, expect, it } from "vitest";
import { HAZARD_HANDOFF_ZOOM, hazardHandoffZoom, hazardHrefFromNationalMap } from "./hazardMapHandoff";

describe("hazardHandoffZoom", () => {
  it("lifts the national map's coarse zooms to the handoff zoom", () => {
    expect(hazardHandoffZoom(2)).toBe(HAZARD_HANDOFF_ZOOM);
    expect(hazardHandoffZoom(6)).toBe(HAZARD_HANDOFF_ZOOM);
    // The national forecast map caps at zoom 9 (municipalZoom).
    expect(hazardHandoffZoom(9)).toBe(HAZARD_HANDOFF_ZOOM);
    expect(hazardHandoffZoom(9.75)).toBe(HAZARD_HANDOFF_ZOOM);
  });

  it("keeps a closer view, rounded and clamped to the hazard range", () => {
    expect(hazardHandoffZoom(14)).toBe(14);
    expect(hazardHandoffZoom(14.6)).toBe(15);
    expect(hazardHandoffZoom(20)).toBe(17);
  });

  it("falls back to the handoff zoom for non-finite input", () => {
    expect(hazardHandoffZoom(Number.NaN)).toBe(HAZARD_HANDOFF_ZOOM);
    expect(hazardHandoffZoom(Number.POSITIVE_INFINITY)).toBe(HAZARD_HANDOFF_ZOOM);
  });
});

describe("hazardHrefFromNationalMap", () => {
  it("builds a hazard-map URL on the viewed centre with flood layers", () => {
    const href = hazardHrefFromNationalMap([35.68123, 139.76712], 9);
    const url = new URL(href, "https://emergencyalert.news");
    expect(url.pathname).toBe("/hazard-map");
    expect(url.searchParams.get("lat")).toBe("35.68123");
    expect(url.searchParams.get("lng")).toBe("139.76712");
    expect(url.searchParams.get("z")).toBe(String(HAZARD_HANDOFF_ZOOM));
    expect(url.searchParams.get("layers")).toBe("flood,inland-water");
  });
});
