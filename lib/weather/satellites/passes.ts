// Satellite geometry for the satellite layer (case #379): current
// positions, ground tracks, sunlight, and pass prediction over Japan.
// Everything is computed from TLE with SGP4 (satellite.js), so every
// value is a prediction — the UI says so and shows the TLE fetch time.
import {
  degreesLat,
  degreesLong,
  eciToGeodetic,
  gstime,
  propagate,
  twoline2satrec,
  type SatRec,
} from "satellite.js";
import { angularDistanceDeg } from "../globeProjection";
import { sunPosition } from "../solarAmbience";
import type { TleEntry } from "./tle";

export interface GeoPoint {
  lat: number;
  lon: number;
  heightKm: number;
}

const satrecCache = new Map<number, SatRec>();

function satrecFor(entry: TleEntry): SatRec {
  const cached = satrecCache.get(entry.noradId);
  if (cached) return cached;
  const satrec = twoline2satrec(entry.line1, entry.line2);
  satrecCache.set(entry.noradId, satrec);
  return satrec;
}

function eciAt(
  entry: TleEntry,
  when: Date,
): [number, number, number] | null {
  try {
    const pv = propagate(satrecFor(entry), when);
    const pos: unknown = pv?.position;
    if (!pos || typeof pos !== "object") return null;
    const p = pos as { x: number; y: number; z: number };
    return [p.x, p.y, p.z];
  } catch {
    return null;
  }
}

export function satelliteGeoAt(
  entry: TleEntry,
  when: Date,
): GeoPoint | null {
  try {
    const pv = propagate(satrecFor(entry), when);
    const pos: unknown = pv?.position;
    if (!pos || typeof pos !== "object") return null;
    const geo = eciToGeodetic(
      pos as { x: number; y: number; z: number },
      gstime(when),
    );
    return {
      lat: degreesLat(geo.latitude),
      lon: degreesLong(geo.longitude),
      heightKm: geo.height,
    };
  } catch {
    return null;
  }
}

const EARTH_RADIUS_KM = 6371;

/**
 * Whether the satellite is in sunlight at `when`. Uses the subsolar
 * point from the site's own solar math and a cylindrical Earth shadow:
 * lit when on the sun side, or far enough off the sun line that the
 * Earth does not block the sun.
 */
export function satelliteSunlitAt(entry: TleEntry, when: Date): boolean {
  const eci = eciAt(entry, when);
  if (!eci) return false;
  const sun = sunPosition(when);
  const ra = sun.longitude + gstime(when);
  const dec = sun.declination;
  const s: [number, number, number] = [
    Math.cos(dec) * Math.cos(ra),
    Math.cos(dec) * Math.sin(ra),
    Math.sin(dec),
  ];
  const dot = eci[0] * s[0] + eci[1] * s[1] + eci[2] * s[2];
  if (dot >= 0) return true;
  const px = eci[0] - dot * s[0];
  const py = eci[1] - dot * s[1];
  const pz = eci[2] - dot * s[2];
  return Math.hypot(px, py, pz) > EARTH_RADIUS_KM;
}

/** The archipelago window a pass must cross to count as "over Japan". */
export const JAPAN_REGION = {
  minLat: 23,
  maxLat: 47,
  minLon: 122,
  maxLon: 151,
} as const;

/** Wider window for showing an approaching object on the globe face. */
export const DISPLAY_REGION = {
  minLat: 5,
  maxLat: 65,
  minLon: 100,
  maxLon: 170,
} as const;

export function inRegion(
  point: GeoPoint,
  region: { minLat: number; maxLat: number; minLon: number; maxLon: number },
): boolean {
  return (
    point.lat >= region.minLat &&
    point.lat <= region.maxLat &&
    point.lon >= region.minLon &&
    point.lon <= region.maxLon
  );
}

const TOKYO = { lat: 35.68, lon: 139.69 };

export interface PassWindow {
  start: Date;
  end: Date;
  /** Closest approach to Tokyo inside the window. */
  peak: Date;
  minDistanceDeg: number;
  sunlitAtPeak: boolean;
}

/**
 * Contiguous windows in which the satellite's subpoint crosses
 * JAPAN_REGION, scanning forward from `from` for `hours` hours.
 */
export function predictPasses(
  entry: TleEntry,
  from: Date,
  hours: number,
  stepSec = 60,
): PassWindow[] {
  const steps = Math.floor((hours * 3600) / stepSec);
  const windows: PassWindow[] = [];
  let current: { startIdx: number; peakIdx: number; minDist: number } | null =
    null;
  const finish = (endIdx: number) => {
    if (!current) return;
    const at = (idx: number) =>
      new Date(from.getTime() + idx * stepSec * 1000);
    const peak = at(current.peakIdx);
    windows.push({
      start: at(current.startIdx),
      end: at(endIdx),
      peak,
      minDistanceDeg: current.minDist,
      sunlitAtPeak: satelliteSunlitAt(entry, peak),
    });
    current = null;
  };
  for (let i = 0; i <= steps; i++) {
    const when = new Date(from.getTime() + i * stepSec * 1000);
    const geo = satelliteGeoAt(entry, when);
    if (geo && inRegion(geo, JAPAN_REGION)) {
      const dist = angularDistanceDeg(geo.lat, geo.lon, TOKYO.lat, TOKYO.lon);
      if (!current) {
        current = { startIdx: i, peakIdx: i, minDist: dist };
      } else if (dist < current.minDist) {
        current.minDist = dist;
        current.peakIdx = i;
      }
    } else if (current) {
      finish(i - 1);
    }
  }
  if (current) finish(steps);
  return windows;
}

/** Subpoints around `center`, for drawing the ground track. */
export function groundTrack(
  entry: TleEntry,
  center: Date,
  spanMinutes: number,
  stepSec = 30,
): GeoPoint[] {
  const points: GeoPoint[] = [];
  const halfSec = spanMinutes * 60;
  for (let s = -halfSec; s <= halfSec; s += stepSec) {
    const geo = satelliteGeoAt(entry, new Date(center.getTime() + s * 1000));
    if (geo) points.push(geo);
  }
  return points;
}
