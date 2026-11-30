import { describe, expect, it } from "vitest";
import { forecastMapSelection, GLOW_QUIET_CENTER, initialGlowBounds, initialGlowCenter } from "./nationalForecastMap";
import { forecastMarkersOverlap, forecastMarkerZIndex, missingLandOverlay } from "./nationalForecastMapOverlay";
import { forecastTime, type NationalForecastFrame, type NationalForecastSnapshot } from "./nationalForecastSnapshot";

const base = "20261125090000";
const municipality = (code: string, minimumMmPerHour: 30 | 50 | 80) => ({
  code, municipality: code, prefecture: "石川県", minimumMmPerHour, basetime: base,
});
function frame(minute: number, ...municipalities: NationalForecastFrame["municipalities"]): NationalForecastFrame {
  return { validTime: new Date(forecastTime(base) + minute * 60_000).toISOString(), municipalities };
}
function snapshot(frames: NationalForecastFrame[], extendedFrames?: NationalForecastFrame[]): NationalForecastSnapshot {
  return { source: "JMA", n03Version: "20260101", basetime: base, tileVersions: true, frames, extendedFrames };
}

describe("national forecast map", () => {
  it("aggregates both bands, with the same coverage and maximum as the list heading", () => {
    const detail = Array.from({ length: 6 }, (_, i) => frame((i + 1) * 5, municipality("shared", 30), municipality("detail", 50)));
    const extended = Array.from({ length: 11 }, (_, i) => frame(35 + i * 5, municipality("extended", 50)));
    extended[2].municipalities.push(municipality("shared", 80));
    const forecast = snapshot(detail, extended);
    const allAreas = [...detail, ...extended].flatMap(item => item.municipalities);
    const { frame: combined, peaks } = forecastMapSelection(forecast, "all", null);
    expect(combined?.municipalities).toHaveLength(new Set(allAreas.map(area => area.code)).size);
    expect(peaks.get("shared")).toEqual({ area: municipality("shared", 80), time: extended[2].validTime });
    expect(Math.max(...combined!.municipalities.map(area => area.minimumMmPerHour)))
      .toBe(Math.max(...allAreas.map(area => area.minimumMmPerHour)));
    expect(forecastMapSelection(forecast, "detail", null).peaks.has("extended")).toBe(false);
    expect(forecastMapSelection(forecast, "extended", null).peaks.has("detail")).toBe(false);
    expect(forecastMapSelection(forecast, "all", forecastTime(detail[0].validTime)).peaks.has("extended")).toBe(false);
    expect(forecastMapSelection(forecast, "all", null).peaks.size).toBe(3);
  });

  it("marks only interior gaps and makes a missing time selectable", () => {
    const forecast = snapshot([frame(10), frame(20)], [frame(35), frame(40)]);
    const detail = forecastMapSelection(forecast, "detail", null);
    expect(detail.slots.map(slot => slot.missing)).toEqual([false, true, false]);
    expect(forecastMapSelection(forecast, "extended", null).slots.map(slot => slot.missing)).toEqual([false, false]);
    const selected = forecastMapSelection(forecast, "detail", detail.slots[1].time);
    expect(selected).toMatchObject({ activeTime: detail.slots[1].time, hasCoverage: false });
    expect(selected.frame).toBeUndefined();
    expect(forecastMapSelection(forecast, "detail", detail.slots[2].time).frame?.incomplete).toBe(false);
    expect(forecastMapSelection(snapshot([frame(10), frame(15)]), "all", null).frame?.incomplete).toBe(false);
  });

  it("hatches only tiles without a completed version in the selection", () => {
    const unavailable = { x: 14, y: 6 };
    const other = { x: 13, y: 6 };
    const forecast = snapshot([
      { ...frame(5), tileCoverage: [unavailable, other], incomplete: true },
      { ...frame(10), tileCoverage: [{ ...unavailable, basetime: base }, other], incomplete: true },
    ]);
    expect(forecastMapSelection(forecast, "all", null).frame?.tileCoverage?.filter(tile => !tile.basetime)).toEqual([other]);
    const first = forecastMapSelection(forecast, "all", forecastTime(forecast.frames[0].validTime));
    expect(first.frame?.tileCoverage).toEqual([unavailable, other]);
    expect(first.hasCoverage).toBe(false);
  });

  it("shows a fallback with municipalities but without invented tile coverage or gaps", () => {
    const fallback = { ...snapshot([frame(5, municipality("fallback", 30)), frame(15)]), tileVersions: undefined };
    const result = forecastMapSelection(fallback, "all", null);
    expect(result.hasCoverage).toBe(true);
    expect(result.frame?.municipalities).toEqual([municipality("fallback", 30)]);
    expect(result.frame?.tileCoverage).toBeUndefined();
    expect(result.slots.map(slot => slot.missing)).toEqual([false, false]);
  });
});

describe("initialGlowCenter (case #361)", () => {
  const area = (code: string, minimumMmPerHour: 30 | 50 | 80) => ({ code, minimumMmPerHour });

  it("opens on Nagano when the frame has no rain areas", () => {
    expect(initialGlowCenter([], {})).toEqual(GLOW_QUIET_CENTER);
  });

  it("opens on Nagano when no area has a representative point", () => {
    expect(initialGlowCenter([area("99999", 80)], {})).toEqual(GLOW_QUIET_CENTER);
  });

  it("centers on a single strongest-tier municipality", () => {
    const center = initialGlowCenter(
      [area("04201", 80), area("04101", 30)],
      { "04201": [38.27, 140.87], "04101": [38.3, 140.9] },
    );
    expect(center).toEqual([38.27, 140.87]);
  });

  it("prefers the strongest tier over a denser weaker cluster", () => {
    const center = initialGlowCenter(
      [area("23101", 50), area("23102", 50), area("23103", 50), area("04201", 80)],
      {
        "23101": [35.18, 136.9], "23102": [35.0, 136.95], "23103": [35.3, 137.0],
        "04201": [38.27, 140.87],
      },
    );
    expect(center).toEqual([38.27, 140.87]);
  });

  it("centers on the densest cluster of the strongest tier, not the midpoint of all clusters", () => {
    const center = initialGlowCenter(
      [area("01101", 80), area("01102", 80), area("40101", 80), area("40102", 80), area("40103", 80)],
      {
        "01101": [43.06, 141.35], "01102": [43.2, 141.6],
        "40101": [33.6, 130.4], "40102": [33.4, 130.3], "40103": [33.5, 130.7],
      },
    );
    expect(center[0]).toBeCloseTo((33.6 + 33.4 + 33.5) / 3, 6);
    expect(center[1]).toBeCloseTo((130.4 + 130.3 + 130.7) / 3, 6);
  });

  it("uses the 30mm cluster when no stronger tier is present", () => {
    const center = initialGlowCenter(
      [area("13101", 30), area("13102", 30)],
      { "13101": [35.68, 139.77], "13102": [35.65, 139.75] },
    );
    expect(center[0]).toBeCloseTo((35.68 + 35.65) / 2, 6);
    expect(center[1]).toBeCloseTo((139.77 + 139.75) / 2, 6);
  });

  it("breaks ties between equal single-municipality clusters by municipality code", () => {
    const center = initialGlowCenter(
      [area("46201", 80), area("01101", 80)],
      { "46201": [31.59, 130.55], "01101": [43.06, 141.35] },
    );
    expect(center).toEqual([43.06, 141.35]);
  });
});

describe("initialGlowBounds (case #363)", () => {
  const area = (code: string, minimumMmPerHour: 30 | 50 | 80) => ({ code, minimumMmPerHour });
  const expectBounds = (
    bounds: [[number, number], [number, number]] | null,
    expected: [[number, number], [number, number]],
  ) => {
    expect(bounds).not.toBeNull();
    expect(bounds![0][0]).toBeCloseTo(expected[0][0], 6);
    expect(bounds![0][1]).toBeCloseTo(expected[0][1], 6);
    expect(bounds![1][0]).toBeCloseTo(expected[1][0], 6);
    expect(bounds![1][1]).toBeCloseTo(expected[1][1], 6);
  };

  it("returns null when the frame has no rain areas", () => {
    expect(initialGlowBounds([], {})).toBeNull();
  });

  it("returns null when no area has a representative point", () => {
    expect(initialGlowBounds([area("99999", 80)], {})).toBeNull();
  });

  it("gives a single municipality the minimum margin on every side", () => {
    expectBounds(
      initialGlowBounds([area("04201", 80)], { "04201": [38.27, 140.87] }),
      [[38.15, 140.75], [38.39, 140.99]],
    );
  });

  it("frames only the strongest tier's cluster, ignoring weaker tiers nearby", () => {
    expectBounds(
      initialGlowBounds(
        [area("04201", 80), area("04101", 50), area("04102", 50)],
        { "04201": [38.27, 140.87], "04101": [38.3, 140.9], "04102": [38.24, 140.84] },
      ),
      [[38.15, 140.75], [38.39, 140.99]],
    );
  });

  it("expands a wide cluster by a quarter of its span", () => {
    expectBounds(
      initialGlowBounds(
        [area("01101", 80), area("01102", 80)],
        { "01101": [40.0, 140.0], "01102": [40.7, 140.5] },
      ),
      [[39.825, 139.875], [40.875, 140.625]],
    );
  });

  it("keeps a tight cluster's bounds small, so the fitted zoom can rise above 6.5", () => {
    const bounds = initialGlowBounds(
      [area("13101", 30), area("13102", 30)],
      { "13101": [35.68, 139.77], "13102": [35.65, 139.75] },
    );
    expect(bounds![1][0] - bounds![0][0]).toBeCloseTo(0.27, 6);
    expect(bounds![1][1] - bounds![0][1]).toBeCloseTo(0.26, 6);
  });
});

describe("national forecast map layers", () => {
  it("aligns the ocean-transparent polygon hatch to the missing tile", () => {
    const overlay = missingLandOverlay(14, 6);
    expect(overlay.southwest).toEqual([3584, 1792]);
    expect(overlay.northeast).toEqual([3840, 1536]);
    const svg = decodeURIComponent(overlay.url.split(",")[1]);
    expect(svg).toContain('viewBox="3584 1536 256 256"');
    expect(svg).toMatch(/<path d="M[\d.]+ [\d.]+L[^"]+Z" fill="url\(#missing\)" fill-rule="evenodd"/);
    expect(svg).not.toContain("<rect");
  });

  it("puts stronger markers in front and identifies nearby markers across tile groups", () => {
    expect(forecastMarkerZIndex(80)).toBeGreaterThan(forecastMarkerZIndex(50));
    expect(forecastMarkerZIndex(50)).toBeGreaterThan(forecastMarkerZIndex(30));
    const origin = { x: 100, y: 100 };
    expect(forecastMarkersOverlap(origin, { x: 110, y: 125 })).toBe(true);
    expect(forecastMarkersOverlap(origin, { x: 110, y: 132 })).toBe(false);
  });
});
