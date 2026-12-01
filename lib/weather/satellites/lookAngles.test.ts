import { describe, expect, it } from "vitest";
import { lookAngles } from "./lookAngles";

const TOKYO = { lat: 35.6762, lon: 139.6503 };

describe("lookAngles", () => {
  it("puts a satellite directly overhead at elevation 90 and range = height", () => {
    const look = lookAngles(TOKYO, { lat: TOKYO.lat, lon: TOKYO.lon, heightKm: 420 });
    expect(look.elevationDeg).toBeCloseTo(90, 1);
    expect(look.rangeKm).toBeCloseTo(420, 0);
  });

  it("puts a satellite to the east at azimuth near 90 and lower elevation", () => {
    const look = lookAngles(TOKYO, { lat: TOKYO.lat, lon: TOKYO.lon + 5, heightKm: 420 });
    expect(look.azimuthDeg).toBeGreaterThan(80);
    expect(look.azimuthDeg).toBeLessThan(100);
    expect(look.elevationDeg).toBeGreaterThan(0);
    expect(look.elevationDeg).toBeLessThan(45);
  });

  it("puts a satellite on the far side of the Earth below the horizon", () => {
    const look = lookAngles(TOKYO, { lat: -TOKYO.lat, lon: TOKYO.lon + 180, heightKm: 420 });
    expect(look.elevationDeg).toBeLessThan(-80);
  });
});
