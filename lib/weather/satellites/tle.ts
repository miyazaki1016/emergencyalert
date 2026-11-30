// TLE (two-line element) parsing and launch grouping for the satellite
// layer (case #379). Pure functions: no I/O, no propagation. The data
// itself comes from CelesTrak (US Space Force tracking, published as TLE)
// and is never altered — this module only reads its fields.

export interface TleEntry {
  name: string;
  noradId: number;
  /** International designator as printed in line 1, e.g. "24001A". */
  intlDesignator: string;
  line1: string;
  line2: string;
  /** Revolutions per day, from line 2. */
  meanMotionRevPerDay: number;
  /** Decimal fraction, from line 2 (implied leading "0."). */
  eccentricity: number;
}

export function entryFromLines(
  name: string,
  line1: string,
  line2: string,
): TleEntry | null {
  if (!line1.startsWith("1 ") || !line2.startsWith("2 ")) return null;
  const noradId = Number.parseInt(line1.slice(2, 7), 10);
  const intlDesignator = line1.slice(9, 17).trim();
  const eccentricity = Number.parseFloat(`0.${line2.slice(26, 33).trim()}`);
  const meanMotionRevPerDay = Number.parseFloat(line2.slice(52, 63).trim());
  if (
    !Number.isFinite(noradId) ||
    !intlDesignator ||
    !Number.isFinite(eccentricity) ||
    !Number.isFinite(meanMotionRevPerDay)
  ) {
    return null;
  }
  return {
    name: name.trim(),
    noradId,
    intlDesignator,
    line1,
    line2,
    meanMotionRevPerDay,
    eccentricity,
  };
}

/** Parse a whole TLE file (name line + line 1 + line 2 per object). */
export function parseTleSet(text: string): TleEntry[] {
  const lines = text.split(/\r?\n/);
  const entries: TleEntry[] = [];
  let name = "";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (
      line.startsWith("1 ") &&
      i + 1 < lines.length &&
      lines[i + 1].startsWith("2 ")
    ) {
      const entry = entryFromLines(name, line, lines[i + 1]);
      if (entry) entries.push(entry);
      name = "";
      i++;
    } else if (line.trim() && !line.startsWith("2 ")) {
      name = line.replace(/^0 /, "").trim();
    }
  }
  return entries;
}

/**
 * Launch part of the international designator: two-digit year plus the
 * three-digit launch number of that year (e.g. "24001A" -> "24001").
 * Objects launched together share this key.
 */
export function launchKeyOf(intlDesignator: string): string {
  return intlDesignator.slice(0, 5);
}

const MU_KM3_S2 = 398600.4418;
const EARTH_RADIUS_KM = 6371;

/** Perigee altitude in km, derived from mean motion and eccentricity. */
export function perigeeAltitudeKm(entry: TleEntry): number {
  const nRadPerSec = (entry.meanMotionRevPerDay * 2 * Math.PI) / 86400;
  const semiMajorKm = Math.cbrt(MU_KM3_S2 / (nRadPerSec * nRadPerSec));
  return semiMajorKm * (1 - entry.eccentricity) - EARTH_RADIUS_KM;
}

export function groupByLaunch(
  entries: TleEntry[],
): Map<string, TleEntry[]> {
  const groups = new Map<string, TleEntry[]>();
  for (const entry of entries) {
    const key = launchKeyOf(entry.intlDesignator);
    if (key.length < 5) continue;
    const list = groups.get(key);
    if (list) list.push(entry);
    else groups.set(key, [entry]);
  }
  return groups;
}
