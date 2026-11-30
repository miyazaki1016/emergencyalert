import { describe, expect, it } from "vitest";
import {
  angularDistanceDeg,
  framingSpanDeg,
  projectPoint,
  scaleForSpan,
  visibleSpanDeg,
  GLOBE_CLUSTER_SPAN_FACTOR,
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

  it("widens with the cluster spread, tightened by the cluster factor", () => {
    const center: [number, number] = [40.0, 140.5];
    const bounds: [[number, number], [number, number]] = [
      [36.0, 136.0],
      [44.0, 145.0],
    ];
    const radius = Math.max(
      angularDistanceDeg(center[0], center[1], 36.0, 136.0),
      angularDistanceDeg(center[0], center[1], 36.0, 145.0),
      angularDistanceDeg(center[0], center[1], 44.0, 136.0),
      angularDistanceDeg(center[0], center[1], 44.0, 145.0),
    );
    const span = framingSpanDeg(bounds, center);
    expect(span).toBeCloseTo(2 * radius * GLOBE_CLUSTER_SPAN_FACTOR, 6);
    expect(span).toBeLessThan(2 * radius);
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
