// Starlink train qualification (case #379, decision D1 = A). A launch
// group counts as a "train" while it is still a tight, low string that
// has not yet raised to its operational shell:
//   1. at least 8 members in the launch group,
//   2. median perigee below 480 km (orbit raising still in progress),
//   3. members clustered along the orbit — the mean resultant length of
//      the propagated unit position vectors is at least 0.9, so the
//      group spans only a small arc instead of the whole orbit ring.
// The grouping follows the launch part of the international designator,
// the same approach as WatchSat / EarthBrowser / CelesTrak's by-launch
// listings.
import { propagate, twoline2satrec } from "satellite.js";
import {
  groupByLaunch,
  perigeeAltitudeKm,
  type TleEntry,
} from "./tle";

export const TRAIN_MIN_MEMBERS = 8;
export const TRAIN_MAX_MEDIAN_PERIGEE_KM = 480;
export const TRAIN_MIN_CLUSTERING = 0.9;

export interface TrainGroup {
  launchKey: string;
  members: TleEntry[];
}

export function median(values: number[]): number {
  if (!values.length) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Length of the mean of unit vectors: 1 = same point, 0 = spread out. */
export function meanResultantLength(
  vectors: [number, number, number][],
): number {
  if (!vectors.length) return 0;
  let x = 0;
  let y = 0;
  let z = 0;
  for (const v of vectors) {
    x += v[0];
    y += v[1];
    z += v[2];
  }
  return Math.hypot(x, y, z) / vectors.length;
}

function unitPositionAt(
  entry: TleEntry,
  when: Date,
): [number, number, number] | null {
  try {
    const satrec = twoline2satrec(entry.line1, entry.line2);
    const pv = propagate(satrec, when);
    const pos: unknown = pv?.position;
    if (!pos || typeof pos !== "object") return null;
    const p = pos as { x: number; y: number; z: number };
    const len = Math.hypot(p.x, p.y, p.z);
    if (!len) return null;
    return [p.x / len, p.y / len, p.z / len];
  } catch {
    return null;
  }
}

export function qualifyTrainGroups(
  entries: TleEntry[],
  now: Date,
): TrainGroup[] {
  const trains: TrainGroup[] = [];
  for (const [launchKey, members] of groupByLaunch(entries)) {
    if (members.length < TRAIN_MIN_MEMBERS) continue;
    const perigees = members.map(perigeeAltitudeKm);
    if (median(perigees) >= TRAIN_MAX_MEDIAN_PERIGEE_KM) continue;
    const vectors: [number, number, number][] = [];
    for (const member of members) {
      const v = unitPositionAt(member, now);
      if (v) vectors.push(v);
    }
    if (vectors.length < TRAIN_MIN_MEMBERS) continue;
    if (meanResultantLength(vectors) < TRAIN_MIN_CLUSTERING) continue;
    trains.push({ launchKey, members });
  }
  return trains.sort((a, b) => a.launchKey.localeCompare(b.launchKey));
}
