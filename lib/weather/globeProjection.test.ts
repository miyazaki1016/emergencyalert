import { describe, expect, it } from "vitest";
import {
  angularDistanceDeg,
  framingSpanDeg,
  projectPoint,
  scaleForSpan,
  visibleSpanDeg,
  GLOBE_MIN_SPAN_DEG,
  GLOBE_QUIET_SPAN_DEG,
} from "./globeProjection";

describe("angularDistanceDeg", () => {
  it("is zero for the same point and ~111km per degree of latitude", () => {
    expect(angularDistanceDeg(36.65, 138.19, 36.65, 138.19)).toBe(0);
    expect(angularDistanceDeg(36, 138, 37, 138)).toBeCloseTo(1, 5);
  });
});

describe("projectPoint", () => {
  it("projects the centre to the screen centre, visible", () => {
    const p = projectPoint(36.65, 138.19, 36.65, 138.19, 300, 200, 400);
    expect(p.x).toBeCloseTo(200, 6);
    expect(p.y).toBeCloseTo(400, 6);
    expect(p.visible).toBe(true);
  });

  it("hides points on the far side of the globe", () => {
    const p = projectPoint(0, -41.81, 0, 138.19, 300, 200, 400);
    expect(p.visible).toBe(false);
  });

  it("places an eastern point to the right of the centre", () => {
    const p = projectPoint(36.65, 148.19, 36.65, 138.19, 300, 200, 400);
    expect(p.x).toBeGreaterThan(200);
    expect(p.visible).toBe(true);
  });
});

describe("framingSpanDeg", () => {
  it("uses the quiet span when there is no cluster", () => {
    expect(framingSpanDeg(null, [36.65, 138.19])).toBe(GLOBE_QUIET_SPAN_DEG);
  });

  it("clamps a single-point cluster to the minimum span", () => {
    const span = framingSpanDeg(
      [
        [39.77, 140.47],
        [39.77, 140.47],
      ],
      [39.77, 140.47],
    );
    expect(span).toBe(GLOBE_MIN_SPAN_DEG);
  });

  it("widens with the cluster spread", () => {
    const span = framingSpanDeg(
      [
        [38.5, 139.0],
        [41.0, 142.0],
      ],
      [39.77, 140.47],
    );
    expect(span).toBeGreaterThan(3);
    expect(span).toBeLessThan(10);
  });
});

describe("scaleForSpan / visibleSpanDeg", () => {
  it("fits the whole disc at span 180", () => {
    expect(scaleForSpan(180, 400)).toBeCloseTo(200, 6);
    expect(visibleSpanDeg(200, 400)).toBe(180);
  });

  it("round-trips", () => {
    const scale = scaleForSpan(6.2, 800);
    expect(visibleSpanDeg(scale, 800)).toBeCloseTo(6.2, 4);
  });
});
