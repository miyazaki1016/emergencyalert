import { forecastTime, type NationalForecastFrame, type NationalForecastSnapshot } from "./nationalForecastSnapshot";

export type ForecastMapBand = "all" | "detail" | "extended";
type Municipality = NationalForecastFrame["municipalities"][number];
const FIVE_MINUTES = 5 * 60_000;

// Case #361: the glow map's initial view. Quiet times open on Nagano at
// zoom 6.5; when rain is present the view opens on the densest cluster of
// the strongest tier in the initial frame, at the same zoom.
export const GLOW_INITIAL_ZOOM = 6.5;
export const GLOW_QUIET_CENTER: [number, number] = [36.65, 138.19];
const GLOW_CLUSTER_RADIUS_KM = 100;

function distanceKm(a: [number, number], b: [number, number]) {
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const lat1 = a[0] * rad;
  const lat2 = b[0] * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function initialGlowCenter(
  areas: readonly Pick<Municipality, "code" | "minimumMmPerHour">[],
  points: Record<string, number[] | undefined>,
): [number, number] {
  if (!areas.length) return [...GLOW_QUIET_CENTER];
  const topTier = Math.max(...areas.map(area => area.minimumMmPerHour));
  const candidates = areas
    .filter(area => area.minimumMmPerHour === topTier)
    .map(area => ({ code: area.code, point: points[area.code] }))
    .filter((candidate): candidate is { code: string; point: [number, number] } =>
      Array.isArray(candidate.point) && candidate.point.length >= 2)
    .map(candidate => ({ code: candidate.code, point: [candidate.point[0], candidate.point[1]] as [number, number] }))
    .sort((a, b) => a.code.localeCompare(b.code));
  if (!candidates.length) return [...GLOW_QUIET_CENTER];
  let winner: { neighbors: typeof candidates; total: number } | undefined;
  for (const candidate of candidates) {
    const neighbors = candidates.filter(other => distanceKm(candidate.point, other.point) <= GLOW_CLUSTER_RADIUS_KM);
    const total = neighbors.reduce((sum, other) => sum + distanceKm(candidate.point, other.point), 0);
    if (!winner || neighbors.length > winner.neighbors.length
      || (neighbors.length === winner.neighbors.length && total < winner.total)) {
      winner = { neighbors, total };
    }
  }
  const group = winner!.neighbors;
  return [
    group.reduce((sum, candidate) => sum + candidate.point[0], 0) / group.length,
    group.reduce((sum, candidate) => sum + candidate.point[1], 0) / group.length,
  ];
}

export function forecastMapSelection(
  forecast: NationalForecastSnapshot | null | undefined,
  band: ForecastMapBand,
  time: number | null,
) {
  const detail = forecast?.frames ?? [];
  const extended = forecast?.extendedFrames ?? [];
  const bandFrames = band === "detail" ? detail : band === "extended" ? extended : [...detail, ...extended];
  const framesByTime = new Map<number, NationalForecastFrame[]>();
  for (const frame of bandFrames) {
    const timestamp = forecastTime(frame.validTime);
    const simultaneous = framesByTime.get(timestamp) ?? [];
    simultaneous.push(frame);
    framesByTime.set(timestamp, simultaneous);
  }

  const times = [...framesByTime.keys()].sort((a, b) => a - b);
  const slots: { time: number; missing: boolean }[] = [];
  for (const [index, timestamp] of times.entries()) {
    const previous = times[index - 1];
    if (forecast?.tileVersions && previous !== undefined) {
      for (let gap = previous + FIVE_MINUTES; gap < timestamp; gap += FIVE_MINUTES) {
        slots.push({ time: gap, missing: true });
      }
    }
    slots.push({ time: timestamp, missing: false });
  }
  const activeTime = slots.some(slot => slot.time === time) ? time : null;
  const visible = activeTime === null ? bandFrames : framesByTime.get(activeTime) ?? [];
  const peaks = new Map<string, { area: Municipality; time: string }>();
  const tiles = new Map<string, NonNullable<NationalForecastFrame["tileCoverage"]>[number]>();
  for (const item of visible) {
    for (const area of item.municipalities) {
      const previous = peaks.get(area.code);
      if (!previous || previous.area.minimumMmPerHour < area.minimumMmPerHour) {
        peaks.set(area.code, { area, time: item.validTime });
      }
    }
    if (!forecast?.tileVersions) continue;
    for (const tile of item.tileCoverage ?? []) {
      const key = `${tile.x}/${tile.y}`;
      const previous = tiles.get(key);
      if (!previous || (tile.basetime && (!previous.basetime || forecastTime(tile.basetime) > forecastTime(previous.basetime)))) {
        tiles.set(key, tile);
      }
    }
  }

  const frame = visible.length ? {
    ...visible[0],
    municipalities: [...peaks.values()].map(peak => peak.area),
    incomplete: (activeTime === null && slots.some(slot => slot.missing)) || visible.some(item =>
      item.incomplete || (forecast?.tileVersions && item.tileCoverage?.some(tile => !tile.basetime))),
    tileCoverage: forecast?.tileVersions && tiles.size ? [...tiles.values()] : undefined,
  } : undefined;
  const hasCoverage = visible.some(item =>
    !forecast?.tileVersions || !item.tileCoverage || item.tileCoverage.some(tile => tile.basetime));
  return { bandFrames, slots, activeTime, peaks, frame, hasCoverage };
}
