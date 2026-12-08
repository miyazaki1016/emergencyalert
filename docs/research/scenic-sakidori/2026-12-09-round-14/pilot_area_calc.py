"""Round 14 pilot: viewpoint-AREA date/time widths for four scenic candidates.

Research only. Nothing computed here is published or announced anywhere.

Basis: VISION-021 #77 (owner concept) - fix the viewpoint first as an AREA
with published sources, treat photo records as track record and computation
as forecast, and express the result as an honest date/time width instead of
requiring an exact reproduction of a past photograph.

Method (continuous with rounds 3-13):
- Sun positions: Astronomy Engine 2.1.19, Refraction.Normal, solar radius
  from the ephemeris distance (same sun_cache construction as round 12
  sakurajima.py).
- Contact definitions (rounds 3/9-13): summit_point = angular gap between
  the apparent sun centre and the summit point <= solar radius;
  summit_ridge = distance from the sun centre to the ridgeline segments
  within +/-0.35 deg of the summit azimuth <= solar radius. Windows are
  found with the round-9 continuous search (multi_contact.search, slope
  bound 0.012, coarse scan every 30 s, search triggered at coarse <= 0.1,
  the round-12 convention).
- Shared-sun approximation: within one pilot area (extent <= ~600 m) the
  sun's apparent position is evaluated once at the area reference observer
  and shared by all samples of that area; only the target direction varies
  per sample. The solar parallax across 600 m is ~1e-6 deg. Check V5 in
  pilot_validation.csv quantifies the window-boundary effect on the most
  distant sample. Validations V1-V4 and V6 use per-sample observers and
  reproduce the established round 3/5/12/13 results before any pilot
  number is trusted.

Area definitions (sources are documented in pilot_cards.md):
- nakachaya: GSI DEM (z14) cells with elevation 140-165 m (the published
  park elevation is about 150 m), within 300 m of prefectural road 478
  (round-12 corridor definition) and within 300 m of the round-12 model
  reference viewpoint, thinned to >= 40 m spacing. Eye height = DEM
  ground + 1.6 m. The round-12 reference viewpoint is included as a
  sample. Subset "core" = samples within 100 m of the reference point.
- maihama: sample points every 25 m along the round-4 aerial-photo trace
  of the promenade (GSI seamlessphoto), eye height 5.0 m (round-3/4
  convention). The round-3 reference point is included as a sample.
- yonago: 5 m grid over +/-15 m around the round-10/13 model viewpoint
  (the tenshu-dai platform vicinity), height fixed at the published
  91.6 m model value.
- takasu: the 40 park-path samples of round 5 (GSI aerial-photo trace +
  DEM5A ground heights), eye height = ground + 1.6 m (round-5 nominal).

Usage:
  python pilot_area_calc.py <sakurajima_tile_dir> <fukuyama_tile_dir> <out_dir>
The tile directories hold the round-12 GSI DEM z14 text tiles
(9 sakurajima + 8 fukuyama files, SHA-256 listed in pilot_dem_manifest.csv).
"""
import csv
import hashlib
import json
import math
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / "2026-12-08-round-03"))
sys.path.insert(0, str(ROOT / "2026-12-08-round-08"))
sys.path.insert(0, str(ROOT / "2026-12-08-round-09"))

from scenic_round3_calc import a, angles, ecef, gap  # noqa: E402
from multi_contact import search  # noqa: E402

JST = timezone(timedelta(hours=9))
FUJI = (35.360833, 138.7275, 3776.0)
DAISEN = (35 + 22 / 60 + 16 / 3600, 133 + 32 / 60 + 46 / 3600, 1729.0)
SAKURAJIMA = (31 + 35 / 60 + 33 / 3600, 130 + 39 / 60 + 24 / 3600, 1117.0)
NAKACHAYA_REF = (31.675219, 130.825175, 154.34)
MAIHAMA_REF = (35.625914, 139.872945, 5.0)
YONAGO_VIEW = (35.42495, 133.32446, 91.6)
ROAD_A = (31.670861, 130.818694)   # road 478 Fukuyama foot (round 12)
ROAD_B = (31.707000, 130.879056)   # road 478 Kareigawa end (round 12)
KX, KY = 95300.0, 111132.0         # metric factors used in rounds 10-12


def write(out, header, rows):
    with out.open("w") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)


def iso(base, seconds):
    if seconds is None:
        return ""
    return (base + timedelta(seconds=round(seconds, 3))).astimezone(JST).isoformat(timespec="milliseconds")


def make_sun(base, observer):
    """Sun (az, alt, radius) at t seconds after base; same as round 12."""
    epoch = a.Time.Parse(base.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    cache = {}

    def at(t):
        if t not in cache:
            ts = epoch.AddDays(t / 86400)
            eq = a.Equator(a.Body.Sun, ts, observer, True, True)
            sky = a.Horizon(ts, observer, eq.ra, eq.dec, a.Refraction.Normal)
            radius = math.degrees(math.asin(695700 / (149597870.7 * eq.dist)))
            cache[t] = (sky.azimuth, sky.altitude, radius)
        return cache[t]

    return at


def point_margin(az, el, at):
    def margin(t):
        x, y, r = at(t)
        return gap(az, el, x, y) - r
    return margin


def segment_distance_np(px, py, seg):
    """Vectorised point-to-segment distance; seg is (n,2,2) [x already scaled]."""
    x1, y1 = seg[:, 0, 0], seg[:, 0, 1]
    x2, y2 = seg[:, 1, 0], seg[:, 1, 1]
    dx, dy = x2 - x1, y2 - y1
    l2 = dx * dx + dy * dy
    s = np.where(l2 > 0, ((px - x1) * dx + (py - y1) * dy) / np.maximum(l2, 1e-30), 0.0)
    s = np.clip(s, 0.0, 1.0)
    return float(np.hypot(px - (x1 + s * dx), py - (y1 + s * dy)).min())


def ridge_margin(az, el, seg, at):
    scale = math.cos(math.radians(el))

    def margin(t):
        x, y, r = at(t)
        xx = ((x - az + 180) % 360 - 180) * scale
        return segment_distance_np(xx, y, seg) - r
    return margin


def run_windows(margin, domain):
    coarse = min(margin(t) for t in range(domain[0], domain[1] + 1, 30))
    if coarse > 0.1:
        return coarse, []
    found, _, _ = search(margin, domain[0], domain[1], 0.012)
    return coarse, found


# ---------------------------------------------------------------- DEM tiles
def read_tiles(folder):
    """Same parsing as round-12 sakurajima.py; returns (manifest, cells)."""
    manifest, cells = [], []
    for tile in sorted(folder.glob("*.txt")):
        ix, iy = map(int, tile.stem.split("_"))
        raw = tile.read_bytes()
        manifest.append([ix, iy, hashlib.sha256(raw).hexdigest(), len(raw)])
        rows = raw.decode().splitlines()
        if len(rows) != 256:
            raise ValueError(tile)
        for j, row in enumerate(rows):
            lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (iy + (j + 0.5) / 256) / 16384))))
            values = row.split(",")
            if len(values) != 256:
                raise ValueError(tile)
            for i, h in enumerate(values):
                if h in ("e", ""):
                    continue
                lon = (ix + (i + 0.5) / 256) / 16384 * 360 - 180
                cells.append((lat, lon, float(h)))
    return manifest, cells


def corridor_distance_m(lat, lon):
    """Round-12 definition: distance to the road-478 segment."""
    px, py = (lon - ROAD_A[1]) * KX, (lat - ROAD_A[0]) * KY
    bx, by = (ROAD_B[1] - ROAD_A[1]) * KX, (ROAD_B[0] - ROAD_A[0]) * KY
    t = max(0.0, min(1.0, (px * bx + py * by) / (bx * bx + by * by)))
    return math.hypot(px - t * bx, py - t * by)


def dist_m(p, q):
    return math.hypot((p[0] - q[0]) * KY, (p[1] - q[1]) * KX)


# ------------------------------------------------- Sakurajima ridgeline data
def sakurajima_points(cells):
    pts = [(lat, lon, h) for lat, lon, h in cells
           if h >= 700 and math.hypot((lat - SAKURAJIMA[0]) * KY, (lon - SAKURAJIMA[1]) * KX) <= 3000]
    assert pts
    return (np.array([p[0] for p in pts]), np.array([p[1] for p in pts]),
            np.array([p[2] for p in pts]))


def angles_np(obs, lats, lons, hs):
    """Vectorised form of round-3 angles() (identical ECEF formulae)."""
    ox, oy, oz = ecef(*obs)
    p = np.radians(lats)
    l = np.radians(lons)
    e2 = 0.00669437999014
    n = 6378137 / np.sqrt(1 - e2 * np.sin(p) ** 2)
    x = (n + hs) * np.cos(p) * np.cos(l) - ox
    y = (n + hs) * np.cos(p) * np.sin(l) - oy
    z = (n * (1 - e2) + hs) * np.sin(p) - oz
    po, lo = math.radians(obs[0]), math.radians(obs[1])
    east = -x * math.sin(lo) + y * math.cos(lo)
    north = -math.sin(po) * (x * math.cos(lo) + y * math.sin(lo)) + z * math.cos(po)
    up = math.cos(po) * (x * math.cos(lo) + y * math.sin(lo)) + z * math.sin(po)
    az = np.degrees(np.arctan2(east, north)) % 360
    el = np.degrees(np.arctan2(up, np.hypot(east, north)))
    return az, el


def profile_segments(points, view):
    """Ridgeline bins exactly as round-12 make_profile; returns (all, summit)
    segment arrays with azimuth offsets pre-scaled by cos(summit elevation)."""
    lats, lons, hs = points
    aim = angles(view, SAKURAJIMA)[0]
    az, el = angles_np(view, lats, lons, hs)
    off = (az - aim + 180) % 360 - 180
    keep = np.abs(off) <= 2
    off, el = off[keep], el[keep]
    bins = {}
    for o, e in zip(off.tolist(), el.tolist()):
        n = round(o / 0.05)
        if n not in bins or e > bins[n][1]:
            bins[n] = (o, e)
    keys = sorted(bins)
    _, summit_el = angles(view, SAKURAJIMA)
    scale = math.cos(math.radians(summit_el))
    pts = [(bins[k][0] * scale, bins[k][1]) for k in keys]
    all_seg, summit_seg = [], []
    for (k1, p), (k2, q) in zip(zip(keys, pts), zip(keys[1:], pts[1:])):
        if k2 == k1 + 1:
            all_seg.append((p, q))
            if max(abs(p[0]), abs(q[0])) <= 0.35 * scale:
                summit_seg.append((p, q))
    return (np.array(all_seg, dtype=float).reshape(-1, 2, 2),
            np.array(summit_seg, dtype=float).reshape(-1, 2, 2),
            bins, scale)


# ------------------------------------------------------------------- samples
class Sample:
    def __init__(self, sid, view, subset, note=""):
        self.id, self.view, self.subset, self.note = sid, view, subset, note


def nakachaya_samples(fukuyama_cells):
    band = [(lat, lon, h) for lat, lon, h in fukuyama_cells
            if 140 <= h <= 165 and corridor_distance_m(lat, lon) <= 300
            and dist_m((lat, lon), NAKACHAYA_REF) <= 300]
    band.sort()
    kept = [NAKACHAYA_REF]
    samples = [Sample("NK-REF", NAKACHAYA_REF, "core", "round-12 model reference viewpoint")]
    for lat, lon, h in band:
        if all(dist_m((lat, lon), k) >= 40 for k in kept):
            kept.append((lat, lon))
            d = dist_m((lat, lon), NAKACHAYA_REF)
            samples.append(Sample(f"NK-{len(samples):03d}", (lat, lon, h + 1.6),
                                  "core" if d <= 100 else "area",
                                  f"DEM cell {h:.1f} m + eye 1.6 m; {d:.0f} m from reference"))
    return samples


def maihama_samples():
    geo = json.loads((ROOT / "2026-12-08-round-04" / "viewing_corridors.geojson").read_text())
    line = []
    for f in geo["features"]:
        if f["properties"].get("case") == "maihama_observed" and f["properties"].get("kind") == "aerial_trace":
            def flat(x):
                if isinstance(x[0], (int, float)):
                    return [(x[1], x[0])]  # -> (lat, lon)
                out = []
                for y in x:
                    out += flat(y)
                return out
            line = flat(f["geometry"]["coordinates"])
    assert len(line) >= 2
    samples = [Sample("MH-REF", MAIHAMA_REF, "area", "round-3 reference viewpoint")]
    total, prev = 0.0, line[0]
    marks = [line[0]]
    for pt in line[1:]:
        seg = dist_m(pt, prev)
        while total + seg >= 25 * len(marks) and seg > 0:
            frac = (25 * len(marks) - total) / seg
            marks.append((prev[0] + (pt[0] - prev[0]) * frac, prev[1] + (pt[1] - prev[1]) * frac))
        total += seg
        prev = pt
    for i, (lat, lon) in enumerate(marks):
        samples.append(Sample(f"MH-{i:02d}", (lat, lon, 5.0), "area",
                              "promenade trace resampled every 25 m; eye height 5.0 m"))
    return samples


def yonago_samples():
    samples = []
    for n in range(-15, 16, 5):
        for e in range(-15, 16, 5):
            lat = YONAGO_VIEW[0] + n / KY
            lon = YONAGO_VIEW[1] + e / (111320.0 * math.cos(math.radians(YONAGO_VIEW[0])))
            sid = "YN-REF" if (n, e) == (0, 0) else f"YN-{n:+03d}-{e:+03d}"
            samples.append(Sample(sid, (lat, lon, YONAGO_VIEW[2]), "area",
                                  f"platform grid offset N{n:+d} m E{e:+d} m; height 91.6 m"))
    return samples


def takasu_samples():
    samples = []
    with (ROOT / "2026-12-08-round-05" / "takasu_park_dem.csv").open() as f:
        for row in csv.DictReader(f):
            lat, lon, g = float(row["lat"]), float(row["lon"]), float(row["ground_m"])
            samples.append(Sample(f"TK-{int(row['sample']):02d}", (lat, lon, g + 1.6), "area",
                                  f"round-5 park path sample; DEM5A ground {g:.2f} m + eye 1.6 m"))
    return samples


# -------------------------------------------------------------- season runner
def season_point(pilot, samples, target, sun_observer, first_day, n_days, base_hm, domain):
    daily, windows = [], []
    for d in range(n_days):
        day = first_day + timedelta(days=d)
        base = datetime(day.year, day.month, day.day, base_hm[0], base_hm[1], tzinfo=JST)
        at = make_sun(base, sun_observer)
        for s in samples:
            az, el = angles(s.view, target)
            coarse, found = run_windows(point_margin(az, el, at), domain)
            daily.append([pilot, s.id, day.isoformat(), "summit_point", round(coarse, 6)])
            if coarse <= 0.1:
                for first, last, state in found or [(None, None, "none")]:
                    windows.append([pilot, s.id, day.isoformat(), "summit_point",
                                    iso(base, first), iso(base, last), state])
    return daily, windows


def season_nakachaya(samples, points, first_day, n_days):
    daily, windows = [], []
    profiles = {}
    for s in samples:
        all_seg, summit_seg, _, _ = profile_segments(points, s.view)
        profiles[s.id] = (all_seg, summit_seg)
    for d in range(n_days):
        day = first_day + timedelta(days=d)
        base = datetime(day.year, day.month, day.day, 17, 0, tzinfo=JST)
        at = make_sun(base, a.Observer(*NAKACHAYA_REF))
        for s in samples:
            az, el = angles(s.view, SAKURAJIMA)
            all_seg, summit_seg = profiles[s.id]
            for definition, margin in (
                    ("summit_point", point_margin(az, el, at)),
                    ("summit_ridge", ridge_margin(az, el, summit_seg, at))):
                coarse, found = run_windows(margin, (-2400, 2400))
                daily.append(["nakachaya", s.id, day.isoformat(), definition, round(coarse, 6)])
                if coarse <= 0.1:
                    for first, last, state in found or [(None, None, "none")]:
                        windows.append(["nakachaya", s.id, day.isoformat(), definition,
                                        iso(base, first), iso(base, last), state])
    return daily, windows


# ---------------------------------------------------------------- validation
def validation(sakura_cells, points, out):
    rows = []

    def check(name, expected, computed, ok):
        rows.append([name, expected, computed, "match" if ok else "MISMATCH"])

    # V6: numpy profile vs round-12 saved profile (reference view).
    _, _, bins, _ = profile_segments(points, NAKACHAYA_REF)
    saved = {}
    with (ROOT / "2026-12-08-round-12" / "sakurajima_profile.csv").open() as f:
        for r in csv.DictReader(f):
            if r["view"] == "reference":
                saved[int(r["bin"])] = (float(r["az_offset_deg"]), float(r["el_deg"]))
    common = set(bins) & set(saved)
    max_el = max(abs(bins[k][1] - saved[k][1]) for k in common)
    max_off = max(abs(bins[k][0] - saved[k][0]) for k in common)
    check("V6_profile_vs_round12", "max |dEl| < 1e-4 deg over common bins",
          f"max|dEl|={max_el:.2e}, max|dOff|={max_off:.2e}, bins={len(common)}/{len(saved)}",
          max_el < 1e-4 and len(common) == len(saved))

    # V1: round-12 reference-view windows, per-sample observer, from saved CSV.
    expected = {}
    with (ROOT / "2026-12-08-round-12" / "sakurajima_windows.csv").open() as f:
        for r in csv.DictReader(f):
            if r["view"] == "reference":
                expected[(r["case"], r["geometry"])] = r
    az, el = angles(NAKACHAYA_REF, SAKURAJIMA)
    all_seg, summit_seg, _, _ = profile_segments(points, NAKACHAYA_REF)
    for case, base_iso in (("photo_2025_12_15", "2025-12-15T17:00:00+09:00"),):
        base = datetime.fromisoformat(base_iso)
        at = make_sun(base, a.Observer(*NAKACHAYA_REF))
        for definition, margin in (("summit_point", point_margin(az, el, at)),
                                   ("summit_ridge", ridge_margin(az, el, summit_seg, at))):
            _, found = run_windows(margin, (-2400, 2400))
            got = [(iso(base, f), iso(base, l)) for f, l, st in found if st == "interval"]
            exp = expected[(case, definition)]
            exp_pair = [(exp["first_jst"], exp["last_jst"])]
            ok = len(got) == 1 and abs((datetime.fromisoformat(got[0][0]) -
                                        datetime.fromisoformat(exp_pair[0][0])).total_seconds()) <= 2 \
                and abs((datetime.fromisoformat(got[0][1]) -
                         datetime.fromisoformat(exp_pair[0][1])).total_seconds()) <= 2
            check(f"V1_{case}_{definition}", f"{exp_pair[0][0]} .. {exp_pair[0][1]}",
                  f"{got[0][0]} .. {got[0][1]}" if got else "no window", ok)
    # V1c: season date sets for the reference view (round-12: 51 days from Dec 1).
    season_dates = {"summit_point": set(), "summit_ridge": set()}
    for d in range(51):
        day = datetime(2026, 12, 1, tzinfo=JST) + timedelta(days=d)
        base = datetime(day.year, day.month, day.day, 17, 0, tzinfo=JST)
        at = make_sun(base, a.Observer(*NAKACHAYA_REF))
        for definition, margin in (("summit_point", point_margin(az, el, at)),
                                   ("summit_ridge", ridge_margin(az, el, summit_seg, at))):
            coarse, found = run_windows(margin, (-2400, 2400))
            if any(st == "interval" for _, _, st in found):
                season_dates[definition].add(day.date().isoformat())
    exp_dates = {"summit_point": set(), "summit_ridge": set()}
    with (ROOT / "2026-12-08-round-12" / "sakurajima_windows.csv").open() as f:
        for r in csv.DictReader(f):
            if r["view"] == "reference" and r["case"] == "season_2026_2027" and r["state"] == "interval" \
                    and r["geometry"] in exp_dates:
                day = (datetime(2026, 12, 1, tzinfo=JST) + timedelta(days=int(r["day_offset"]))).date().isoformat()
                exp_dates[r["geometry"]].add(day)
    for definition in exp_dates:
        got = sorted(season_dates[definition])
        check(f"V1c_season_{definition}", f"{min(exp_dates[definition])}..{max(exp_dates[definition])} ({len(exp_dates[definition])}d)",
              f"{got[0]}..{got[-1]} ({len(got)}d)" if got else "none",
              season_dates[definition] == exp_dates[definition])

    # V2: Yonago reference point window, 2026-02-21 (round 13).
    az, el = angles(YONAGO_VIEW, DAISEN)
    base = datetime(2026, 2, 21, 7, 15, tzinfo=JST)
    at = make_sun(base, a.Observer(*YONAGO_VIEW))
    _, found = run_windows(point_margin(az, el, at), (-1800, 1800))
    got = [(iso(base, f), iso(base, l)) for f, l, st in found if st == "interval"]
    ok = len(got) == 1 and got[0][0].startswith("2026-02-21T07:12:0") and got[0][1].startswith("2026-02-21T07:13:4")
    check("V2_yonago_2026-02-21_point", "2026-02-21 07:12:05 .. 07:13:45 (round 13)",
          f"{got[0][0]} .. {got[0][1]}" if got else "no window", ok)

    # V3: Maihama reference point, 2026-02-18 (round 3 min apparent gap).
    az, el = angles(MAIHAMA_REF, FUJI)
    base = datetime(2026, 2, 18, 17, 13, 55, tzinfo=JST)
    at = make_sun(base, a.Observer(*MAIHAMA_REF))
    margin = point_margin(az, el, at)
    vals = [(margin(t), t) for t in range(-2400, 2401, 5)]
    best, bt = min(vals)
    radius = at(bt)[2]
    check("V3_maihama_2026-02-18_mingap", "min apparent gap 0.228125 deg (round 3)",
          f"min gap {best + radius:.6f} deg at {iso(base, bt)}", abs(best + radius - 0.228125) < 0.001)

    # V4: Takasu union on 2027-02-18 vs round-5 nominal union 17:13:35-17:16:05.
    samples = takasu_samples()
    base = datetime(2027, 2, 18, 17, 15, tzinfo=JST)
    firsts, lasts = [], []
    for s in samples:
        at = make_sun(base, a.Observer(*s.view))
        az, el = angles(s.view, FUJI)
        _, found = run_windows(point_margin(az, el, at), (-1200, 1200))
        for f, l, st in found:
            if st == "interval":
                firsts.append(f)
                lasts.append(l)
    got = (iso(base, min(firsts)), iso(base, max(lasts))) if firsts else ("", "")
    ok = firsts and abs((datetime.fromisoformat(got[0]) -
                         datetime.fromisoformat("2027-02-18T17:13:35+09:00")).total_seconds()) <= 10 \
        and abs((datetime.fromisoformat(got[1]) -
                 datetime.fromisoformat("2027-02-18T17:16:05+09:00")).total_seconds()) <= 10
    check("V4_takasu_2027-02-18_union", "17:13:35 .. 17:16:05 (round 5 nominal)",
          f"{got[0]} .. {got[1]}", ok)
    write(out / "pilot_validation.csv", ["check", "expected", "computed", "result"], rows)
    return rows


# --------------------------------------------------------------- aggregation
def aggregate(pilots):
    import statistics
    rows = []
    for pilot, samples, windows in pilots:
        subsets = {"area": [s.id for s in samples],
                   "reference": [s.id for s in samples if s.id.endswith("REF")]}
        if any(s.subset == "core" for s in samples):
            subsets["core"] = [s.id for s in samples if s.subset == "core"]
        definitions = sorted({w[3] for w in windows if w[0] == pilot})
        for definition in definitions:
            for subset_name, ids in subsets.items():
                if not ids:
                    continue
                idset = set(ids)
                per_date = {}
                for w in windows:
                    if w[0] == pilot and w[3] == definition and w[1] in idset and w[6] == "interval":
                        per_date.setdefault(w[2], []).append(w)
                if not per_date:
                    rows.append([pilot, definition, subset_name, len(ids),
                                 "", "", 0, 0, "", "", "", "", ""])
                    continue
                dates = sorted(per_date)
                inter = sum(1 for dt in dates if len({w[1] for w in per_date[dt]}) == len(ids))
                best = sorted(dates, key=lambda dt: (-len({w[1] for w in per_date[dt]}), dt))[0]
                bw = per_date[best]
                firsts = [datetime.fromisoformat(w[4]) for w in bw]
                lasts = [datetime.fromisoformat(w[5]) for w in bw]
                durs = [(l - f).total_seconds() for f, l in zip(firsts, lasts)]
                rows.append([pilot, definition, subset_name, len(ids),
                             dates[0], dates[-1], len(dates), inter, best,
                             len({w[1] for w in bw}),
                             min(firsts).strftime("%H:%M:%S"), max(lasts).strftime("%H:%M:%S"),
                             round(statistics.median(durs), 1)])
    return rows


def main():
    from datetime import date
    sakura_dir, fukuyama_dir, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    out.mkdir(parents=True, exist_ok=True)
    man_s, sakura_cells = read_tiles(sakura_dir)
    man_f, fukuyama_cells = read_tiles(fukuyama_dir)
    write(out / "pilot_dem_manifest.csv", ["x", "y", "sha256", "bytes"], sorted(man_s + man_f))
    points = sakurajima_points(sakura_cells)

    vrows = validation(sakura_cells, points, out)
    for r in vrows:
        print("validation:", r[0], "->", r[3])

    nk = nakachaya_samples(fukuyama_cells)
    mh = maihama_samples()
    yn = yonago_samples()
    tk = takasu_samples()
    print(f"samples: nakachaya={len(nk)} maihama={len(mh)} yonago={len(yn)} takasu={len(tk)}")
    srows = []
    for pilot, samples in (("nakachaya", nk), ("maihama", mh), ("yonago", yn), ("takasu", tk)):
        for s in samples:
            srows.append([pilot, s.id, round(s.view[0], 6), round(s.view[1], 6),
                          round(s.view[2], 2), s.subset, s.note])
    write(out / "pilot_samples.csv",
          ["pilot", "sample_id", "lat", "lon", "height_m", "subset", "basis"], srows)

    daily, windows = [], []
    d, w = season_nakachaya(nk, points, date(2026, 12, 1), 46)
    daily += d
    windows += w
    print("nakachaya done")
    d, w = season_point("maihama", mh, FUJI, a.Observer(*MAIHAMA_REF), date(2027, 2, 1), 29, (17, 10), (-2400, 2400))
    daily += d
    windows += w
    print("maihama done")
    d, w = season_point("yonago", yn, DAISEN, a.Observer(*YONAGO_VIEW), date(2027, 2, 10), 19, (7, 15), (-1800, 1800))
    daily += d
    windows += w
    print("yonago done")
    d, w = season_point("takasu", tk, FUJI, a.Observer(*tk[19].view), date(2027, 2, 8), 21, (17, 15), (-1200, 1200))
    daily += d
    windows += w
    print("takasu done")
    write(out / "pilot_daily.csv", ["pilot", "sample_id", "date", "definition", "coarse_min_margin_deg"], daily)
    write(out / "pilot_windows.csv", ["pilot", "sample_id", "date", "definition", "first_jst", "last_jst", "state"], windows)

    summary = aggregate([("nakachaya", nk, windows), ("maihama", mh, windows),
                         ("yonago", yn, windows), ("takasu", tk, windows)])
    write(out / "pilot_summary.csv",
          ["pilot", "definition", "subset", "n_samples", "union_first_date", "union_last_date",
           "union_n_dates", "intersection_n_dates", "best_date", "best_date_n_samples",
           "best_date_earliest_first", "best_date_latest_last", "best_date_median_duration_sec"],
          summary)
    for r in summary:
        print("summary:", r)

    # V5: shared-sun approximation on the most distant nakachaya sample.
    far = max(nk, key=lambda s: dist_m(s.view, NAKACHAYA_REF))
    own_dates = [r for r in daily if r[0] == "nakachaya" and r[1] == far.id and r[3] == "summit_ridge"]
    best_day = min(own_dates, key=lambda r: r[4])
    day = datetime.fromisoformat(best_day[2]).date()
    base = datetime(day.year, day.month, day.day, 17, 0, tzinfo=JST)
    az, el = angles(far.view, SAKURAJIMA)
    _, summit_seg, _, _ = profile_segments(points, far.view)
    results = {}
    for label, observer in (("shared", a.Observer(*NAKACHAYA_REF)), ("own", a.Observer(*far.view))):
        at = make_sun(base, observer)
        _, found = run_windows(ridge_margin(az, el, summit_seg, at), (-2400, 2400))
        results[label] = [(f, l) for f, l, st in found if st == "interval"]
    if results["shared"] and results["own"]:
        df = abs(results["shared"][0][0] - results["own"][0][0])
        dl = abs(results["shared"][0][1] - results["own"][0][1])
        vrows.append(["V5_shared_sun_approximation",
                      "window boundary shift <= 2 s on the most distant sample",
                      f"sample {far.id} ({dist_m(far.view, NAKACHAYA_REF):.0f} m), {day}: "
                      f"|dFirst|={df:.2f} s, |dLast|={dl:.2f} s",
                      "match" if max(df, dl) <= 2 else "MISMATCH"])
    else:
        vrows.append(["V5_shared_sun_approximation", "both computations produce a window",
                      f"sample {far.id}, {day}: shared={results['shared']}, own={results['own']}", "MISMATCH"])
    write(out / "pilot_validation.csv", ["check", "expected", "computed", "result"], vrows)
    print("validation V5:", vrows[-1])


if __name__ == "__main__":
    main()
