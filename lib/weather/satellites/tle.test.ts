import { describe, expect, it } from "vitest";
import {
  entryFromLines,
  groupByLaunch,
  launchKeyOf,
  parseTleSet,
  perigeeAltitudeKm,
} from "./tle";

const ISS_TEXT = `ISS (ZARYA)
1 25544U 98067A   26334.10394021  .00004567  00000+0  88986-4 0  9992
2 25544  51.6306 198.9932 0007435  79.6878 280.4949 15.49657432597472
`;

describe("parseTleSet", () => {
  it("parses the ISS fixture with the fields the layer relies on", () => {
    const entries = parseTleSet(ISS_TEXT);
    expect(entries).toHaveLength(1);
    const iss = entries[0];
    expect(iss.name).toBe("ISS (ZARYA)");
    expect(iss.noradId).toBe(25544);
    expect(iss.intlDesignator).toBe("98067A");
    expect(iss.eccentricity).toBeCloseTo(0.0007435, 7);
    expect(iss.meanMotionRevPerDay).toBeCloseTo(15.49657432, 6);
  });

  it("rejects malformed lines", () => {
    expect(entryFromLines("X", "not a tle", "2 also not")).toBeNull();
    expect(parseTleSet("")).toEqual([]);
  });
});

describe("launch grouping", () => {
  it("takes the year + launch number as the key", () => {
    expect(launchKeyOf("24001A")).toBe("24001");
    expect(launchKeyOf("98067A")).toBe("98067");
  });

  it("groups entries by launch", () => {
    const a = entryFromLines(
      "A",
      "1 60001U 26999A   26334.50000000  .00000000  00000+0  00000+0 0  9990",
      "2 60001  53.0000 100.0000 0007435  90.0000   0.0000 15.49657432000000",
    );
    const b = entryFromLines(
      "B",
      "1 60002U 26999B   26334.50000000  .00000000  00000+0  00000+0 0  9990",
      "2 60002  53.0000 100.0000 0007435  90.0000   1.0000 15.49657432000000",
    );
    const iss = parseTleSet(ISS_TEXT)[0];
    const groups = groupByLaunch([a!, b!, iss]);
    expect(groups.get("26999")).toHaveLength(2);
    expect(groups.get("98067")).toHaveLength(1);
  });
});

describe("perigeeAltitudeKm", () => {
  it("puts the ISS near 420 km", () => {
    const iss = parseTleSet(ISS_TEXT)[0];
    const perigee = perigeeAltitudeKm(iss);
    expect(perigee).toBeGreaterThan(400);
    expect(perigee).toBeLessThan(440);
  });
});
