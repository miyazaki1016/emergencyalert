// Moon phase/position and sky-event geometry (case #395). Everything here
// is computed from published astronomical constants — the same stance as
// the satellite layer's TLE/SGP4: the service creates no data, it computes
// positions from public ephemeris material and labels them as such.

const SYNODIC_DAYS = 29.530588853;
const REFERENCE_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14);
const RAD = Math.PI / 180;

const norm360 = (deg: number) => ((deg % 360) + 360) % 360;

export interface MoonPhase {
  ageDays: number;
  /** 0 at new moon, 0.5 at full moon. */
  fraction: number;
  /** 0..1 illuminated fraction of the disc. */
  illumination: number;
  nameJa: string;
  /** 0..31, indexes the bundled /moon/moon-NN.jpg phase stills. */
  imageIndex: number;
}

export function moonPhase(when: Date): MoonPhase {
  const elapsed =
    (((when.getTime() - REFERENCE_NEW_MOON_MS) / 86_400_000) % SYNODIC_DAYS +
      SYNODIC_DAYS) %
    SYNODIC_DAYS;
  const fraction = elapsed / SYNODIC_DAYS;
  const illumination = (1 - Math.cos(2 * Math.PI * fraction)) / 2;
  const nameJa =
    fraction < 0.034 || fraction >= 0.966
      ? "新月"
      : fraction < 0.216
        ? "三日月"
        : fraction < 0.284
          ? "上弦の月"
          : fraction < 0.466
            ? "満ちゆく月"
            : fraction < 0.534
              ? "満月"
              : fraction < 0.716
                ? "欠けゆく月"
                : fraction < 0.784
                  ? "下弦の月"
                  : "有明の月";
  return {
    ageDays: elapsed,
    fraction,
    illumination,
    nameJa,
    imageIndex: Math.round(fraction * 32) % 32,
  };
}

function gmstDeg(when: Date): number {
  const jd = when.getTime() / 86_400_000 + 2440587.5;
  return norm360(280.46061837 + 360.98564736629 * (jd - 2451545.0));
}

/** The point on Earth where a body with the given RA/Dec is at the zenith. */
export function subPointOf(
  raDeg: number,
  decDeg: number,
  when: Date,
): { lat: number; lon: number } {
  const lon = ((raDeg - gmstDeg(when) + 540) % 360) - 180;
  return { lat: decDeg, lon };
}

/**
 * Sub-lunar point from a low-precision geocentric lunar position
 * (Meeus-series main terms; good to a few tenths of a degree, which is
 * all a globe marker needs).
 */
export function moonSubPoint(when: Date): { lat: number; lon: number } {
  const jd = when.getTime() / 86_400_000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;
  const Lp = norm360(218.3164477 + 481267.88123421 * T);
  const D = norm360(297.8501921 + 445267.1114034 * T);
  const M = norm360(357.5291092 + 35999.0502909 * T);
  const Mp = norm360(134.9633964 + 477198.8675055 * T);
  const F = norm360(93.2720950 + 483202.0175233 * T);
  const sin = (deg: number) => Math.sin(deg * RAD);
  const lonEcl =
    Lp +
    6.289 * sin(Mp) +
    1.274 * sin(2 * D - Mp) +
    0.658 * sin(2 * D) +
    0.214 * sin(2 * Mp) -
    0.186 * sin(M) -
    0.114 * sin(2 * F);
  const latEcl =
    5.128 * sin(F) +
    0.281 * sin(Mp + F) +
    0.278 * sin(Mp - F) +
    0.173 * sin(2 * D - F);
  const eps = (23.439 - 0.0000004 * (jd - 2451545.0)) * RAD;
  const lo = lonEcl * RAD;
  const la = latEcl * RAD;
  const ra =
    Math.atan2(
      Math.sin(lo) * Math.cos(eps) - Math.tan(la) * Math.sin(eps),
      Math.cos(lo),
    ) / RAD;
  const dec =
    Math.asin(
      Math.sin(la) * Math.cos(eps) +
        Math.cos(la) * Math.sin(eps) * Math.sin(lo),
    ) / RAD;
  return subPointOf(norm360(ra), dec, when);
}

/**
 * Geminids 2026 (case #395): radiant in Gemini at RA 7h28m, Dec +33
 * (NAOJ published values); the marker shows during the nights around
 * the Dec 14 ~23:00 JST maximum.
 */
export const GEMINIDS = {
  raDeg: (7 + 28 / 60) * 15,
  decDeg: 33,
  start: new Date("2026-12-13T09:00:00Z"),
  end: new Date("2026-12-14T21:00:00Z"),
};

export function geminidsActive(when: Date): boolean {
  return when >= GEMINIDS.start && when <= GEMINIDS.end;
}
