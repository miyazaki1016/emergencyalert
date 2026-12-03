// Orthographic globe projection helpers for the LIVE JAPAN face (case #365).
// Pure functions shared by the globe component and its tests: no DOM, no data.

export const GLOBE_QUIET_SPAN_DEG = 6.2;
/** Case #375: tightened from 3 so a single-point cluster opens about
 * as close as the flat map's zoom-8 cap (case #363) makes it feel. */
export const GLOBE_MIN_SPAN_DEG = 2;
export const GLOBE_MAX_SPAN_DEG = 175;
/** Case #367: cluster framing opens one step tighter than the raw bounds. */
export const GLOBE_CLUSTER_SPAN_FACTOR = 0.75;

const RAD = Math.PI / 180;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Great-circle angular distance between two lat/lon points, in degrees. */
export function angularDistanceDeg(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const phi1 = lat1 * RAD;
  const phi2 = lat2 * RAD;
  const dPhi = (lat2 - lat1) * RAD;
  const dLam = (lon2 - lon1) * RAD;
  const h =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLam / 2) ** 2;
  return (2 * Math.asin(Math.min(1, Math.sqrt(h)))) / RAD;
}

/**
 * Orthographic projection around (centerLat, centerLon). `scale` is the disc
 * radius in pixels; (cx, cy) is the screen position of the centre point.
 * Points on the far side return visible: false.
 */
export function projectPoint(
  lat: number,
  lon: number,
  centerLat: number,
  centerLon: number,
  scale: number,
  cx: number,
  cy: number,
): { x: number; y: number; visible: boolean } {
  const phi = lat * RAD;
  const phi0 = centerLat * RAD;
  const lam = (lon - centerLon) * RAD;
  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const cosLam = Math.cos(lam);
  const cosc = Math.sin(phi0) * sinPhi + Math.cos(phi0) * cosPhi * cosLam;
  return {
    x: cx + scale * cosPhi * Math.sin(lam),
    y: cy - scale * (Math.cos(phi0) * sinPhi - Math.sin(phi0) * cosPhi * cosLam),
    visible: cosc > 0,
  };
}

/**
 * The initial span (degrees across the short screen side) for a cluster
 * bounds as produced by initialGlowBounds: twice the largest angular
 * distance from the centre to a bounds corner, tightened by
 * GLOBE_CLUSTER_SPAN_FACTOR (case #367) and clamped so a single point
 * still opens close and a nationwide spread never exceeds the disc.
 * Quiet weather (null bounds) uses the fixed quiet span.
 */
export function framingSpanDeg(
  bounds: [[number, number], [number, number]] | null,
  center: [number, number],
): number {
  if (!bounds) return GLOBE_QUIET_SPAN_DEG;
  const [[minLat, minLon], [maxLat, maxLon]] = bounds;
  const radius = Math.max(
    angularDistanceDeg(center[0], center[1], minLat, minLon),
    angularDistanceDeg(center[0], center[1], minLat, maxLon),
    angularDistanceDeg(center[0], center[1], maxLat, minLon),
    angularDistanceDeg(center[0], center[1], maxLat, maxLon),
  );
  return clamp(
    2 * radius * GLOBE_CLUSTER_SPAN_FACTOR,
    GLOBE_MIN_SPAN_DEG,
    GLOBE_MAX_SPAN_DEG,
  );
}

/** Scale (disc radius in px) that makes `spanDeg` span exactly `sizePx`. */
export function scaleForSpan(spanDeg: number, sizePx: number): number {
  const radiusRad = (clamp(spanDeg, GLOBE_MIN_SPAN_DEG, 180) / 2) * RAD;
  return sizePx / 2 / Math.sin(radiusRad);
}

/** Inverse of scaleForSpan: the span visible across `sizePx` at `scale`. */
export function visibleSpanDeg(scale: number, sizePx: number): number {
  if (scale <= sizePx / 2) return 180;
  return (2 * Math.asin(Math.min(1, sizePx / 2 / scale))) / RAD;
}
