import { describe, expect, it } from "vitest";
import { entryFromLines, type TleEntry } from "./tle";
import {
  meanResultantLength,
  median,
  qualifyTrainGroups,
} from "./trains";

// Build a synthetic TLE entry on a shared orbit. Only the fields the
// parser and satellite.js read are carefully placed; satellite.js does
// not verify checksums.
function makeEntry(
  norad: number,
  designator: string,
  opts: { meanMotion?: number; meanAnomaly?: number } = {},
): TleEntry {
  const mm = (opts.meanMotion ?? 15.49657432).toFixed(8);
  const ma = (opts.meanAnomaly ?? 0).toFixed(4).padStart(8, " ");
  const replace = (s: string, from: number, to: number, v: string) =>
    s.slice(0, from) + v + s.slice(to);
  const line1 = `1 ${String(norad).padStart(5, "0")}U ${designator.padEnd(8, " ")}  26334.50000000  .00000000  00000+0  00000+0 0  9990`;
  let line2 =
    "2 25544  51.6306 198.9932 0007435  79.6878 280.4949 15.49657432597472";
  line2 = replace(line2, 2, 7, String(norad).padStart(5, "0"));
  line2 = replace(line2, 43, 51, ma);
  line2 = replace(line2, 52, 63, mm);
  const entry = entryFromLines("TEST", line1, line2);
  if (!entry) throw new Error("bad synthetic TLE");
  return entry;
}

function makeGroup(
  count: number,
  opts: { meanMotion?: number; spreadDeg?: number } = {},
): TleEntry[] {
  const spread = opts.spreadDeg ?? 8;
  return Array.from({ length: count }, (_, i) =>
    makeEntry(60000 + i, `26999${String.fromCharCode(65 + i)}`, {
      meanMotion: opts.meanMotion,
      meanAnomaly: count > 1 ? (i * spread) / (count - 1) : 0,
    }),
  );
}

const NOW = new Date("2026-11-30T12:00:00Z");

describe("median / meanResultantLength", () => {
  it("computes medians", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });
  it("measures clustering", () => {
    expect(
      meanResultantLength([
        [1, 0, 0],
        [1, 0, 0],
      ]),
    ).toBeCloseTo(1, 6);
    expect(
      meanResultantLength([
        [1, 0, 0],
        [-1, 0, 0],
      ]),
    ).toBeCloseTo(0, 6);
  });
});

describe("qualifyTrainGroups (decision D1 = A)", () => {
  it("accepts a tight, low group of 8+", () => {
    const trains = qualifyTrainGroups(makeGroup(10), NOW);
    expect(trains).toHaveLength(1);
    expect(trains[0].launchKey).toBe("26999");
    expect(trains[0].members).toHaveLength(10);
  });

  it("rejects a group spread around the whole orbit", () => {
    const trains = qualifyTrainGroups(makeGroup(10, { spreadDeg: 360 }), NOW);
    expect(trains).toHaveLength(0);
  });

  it("rejects a tight group already at operational altitude", () => {
    // Mean motion 15.06 rev/day puts perigee near 550 km.
    const trains = qualifyTrainGroups(
      makeGroup(10, { meanMotion: 15.06 }),
      NOW,
    );
    expect(trains).toHaveLength(0);
  });

  it("rejects a group smaller than 8", () => {
    const trains = qualifyTrainGroups(makeGroup(7), NOW);
    expect(trains).toHaveLength(0);
  });
});
