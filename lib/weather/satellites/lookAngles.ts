// Observer-relative look angles for a satellite (case #416): given the
// observer's position and the satellite's geodetic position (from
// satelliteGeoAt), return the azimuth / elevation to look at and the
// slant range. Spherical-Earth geometry — plenty for a sky overlay,
// where the device compass dominates the error budget anyway. This is
// display math only; the underlying orbital data is never altered.

import type { GeoPoint } from "./passes";

export interface LookAngles {
  azimuthDeg: number;
  elevationDeg: number;
  rangeKm: number;
}

const EARTH_RADIUS_KM = 6371;
const RAD = Math.PI / 180;

export function lookAngles(
  observer: { lat: number; lon: number },
  sat: GeoPoint,
): LookAngles {
  const phi1 = observer.lat * RAD;
  const lam1 = observer.lon * RAD;
  const phi2 = sat.lat * RAD;
  const lam2 = sat.lon * RAD;
  const r1 = EARTH_RADIUS_KM;
  const r2 = EARTH_RADIUS_KM + sat.heightKm;
  const obs: [number, number, number] = [
    r1 * Math.cos(phi1) * Math.cos(lam1),
    r1 * Math.cos(phi1) * Math.sin(lam1),
    r1 * Math.sin(phi1),
  ];
  const pos: [number, number, number] = [
    r2 * Math.cos(phi2) * Math.cos(lam2),
    r2 * Math.cos(phi2) * Math.sin(lam2),
    r2 * Math.sin(phi2),
  ];
  const d: [number, number, number] = [
    pos[0] - obs[0],
    pos[1] - obs[1],
    pos[2] - obs[2],
  ];
  const east: [number, number, number] = [-Math.sin(lam1), Math.cos(lam1), 0];
  const north: [number, number, number] = [
    -Math.sin(phi1) * Math.cos(lam1),
    -Math.sin(phi1) * Math.sin(lam1),
    Math.cos(phi1),
  ];
  const up: [number, number, number] = [
    Math.cos(phi1) * Math.cos(lam1),
    Math.cos(phi1) * Math.sin(lam1),
    Math.sin(phi1),
  ];
  const dot = (a: [number, number, number], b: [number, number, number]) =>
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const e = dot(d, east);
  const n = dot(d, north);
  const u = dot(d, up);
  const rangeKm = Math.hypot(e, n, u);
  return {
    azimuthDeg: (Math.atan2(e, n) / RAD + 360) % 360,
    elevationDeg: Math.asin(u / rangeKm) / RAD,
    rangeKm,
  };
}
