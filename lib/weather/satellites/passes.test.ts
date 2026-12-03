import { describe, expect, it } from "vitest";
import { parseTleSet } from "./tle";
import {
  groundTrack,
  predictPasses,
  satelliteGeoAt,
  satelliteSunlitAt,
} from "./passes";

const ISS = parseTleSet(
  `ISS (ZARYA)
1 25544U 98067A   26334.10394021  .00004567  00000+0  88986-4 0  9992
2 25544  51.6306 198.9932 0007435  79.6878 280.4949 15.49657432597472
`,
)[0];

describe("satelliteGeoAt", () => {
  it("places the ISS in a sane orbit", () => {
    const geo = satelliteGeoAt(ISS, new Date("2026-11-30T12:00:00Z"));
    expect(geo).not.toBeNull();
    expect(geo!.heightKm).toBeGreaterThan(380);
    expect(geo!.heightKm).toBeLessThan(460);
    // Geodetic latitude runs ~0.1 deg past the 51.63 deg inclination.
    expect(Math.abs(geo!.lat)).toBeLessThanOrEqual(51.9);
  });
});

describe("satelliteSunlitAt", () => {
  it("returns a boolean either way", () => {
    expect(
      typeof satelliteSunlitAt(ISS, new Date("2026-11-30T12:00:00Z")),
    ).toBe("boolean");
    expect(
      typeof satelliteSunlitAt(ISS, new Date("2026-11-30T00:00:00Z")),
    ).toBe("boolean");
  });
});

describe("groundTrack", () => {
  it("returns points inside the ISS inclination band", () => {
    const track = groundTrack(ISS, new Date("2026-11-30T12:00:00Z"), 45, 60);
    expect(track.length).toBeGreaterThan(80);
    for (const point of track) {
      expect(Math.abs(point.lat)).toBeLessThanOrEqual(51.9);
    }
  });
});

describe("predictPasses", () => {
  it("finds several Japan windows in 48 hours", () => {
    const passes = predictPasses(ISS, new Date("2026-11-30T00:00:00Z"), 48);
    expect(passes.length).toBeGreaterThanOrEqual(3);
    for (const pass of passes) {
      expect(pass.start.getTime()).toBeLessThanOrEqual(pass.peak.getTime());
      expect(pass.peak.getTime()).toBeLessThanOrEqual(pass.end.getTime());
      expect(pass.minDistanceDeg).toBeLessThan(25);
    }
  });
});
