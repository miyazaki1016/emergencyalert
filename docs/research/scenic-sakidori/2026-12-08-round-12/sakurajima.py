"""Sakurajima skyline from a documented Fukuyama hillside model viewpoint.

Research only. The viewpoint is NOT a surveyed shutter position: it is the
centroid of GSI DEM cells (140-165 m) within 300 m of prefectural road 478
on the Fukuyama side, matching the published park elevation (about 150 m).
The summit target is the JMA elevation point for Ontake (Kitadake):
31 deg 35 min 33 s N, 130 deg 39 min 24 s E, 1117 m.
"""
import csv
from datetime import datetime, timedelta, timezone
import hashlib
import math
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / "2026-12-08-round-10"))
from ridge import a, angles, gap, segment_distance, write
from multi_contact import search

TARGET = (31 + 35 / 60 + 33 / 3600, 130 + 39 / 60 + 24 / 3600, 1117.0)
ROAD_A = (31.670861, 130.818694)   # road 478 Fukuyama foot (Route 220 junction)
ROAD_B = (31.707000, 130.879056)   # road 478 Kareigawa end
JST = timezone(timedelta(hours=9))


def read_tiles(folder):
    tiles = []
    for tile in sorted(folder.glob("*.txt")):
        ix, iy = map(int, tile.stem.split("_"))
        raw = tile.read_bytes()
        rows = raw.decode().splitlines()
        if len(rows) != 256:
            raise ValueError(tile)
        cells = []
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
        tiles.append((ix, iy, hashlib.sha256(raw).hexdigest(), len(raw), cells))
    return tiles


def corridor_distance_m(lat, lon):
    kx, ky = 95300.0, 111132.0
    px, py = (lon - ROAD_A[1]) * kx, (lat - ROAD_A[0]) * ky
    bx, by = (ROAD_B[1] - ROAD_A[1]) * kx, (ROAD_B[0] - ROAD_A[0]) * ky
    t = max(0.0, min(1.0, (px * bx + py * by) / (bx * bx + by * by)))
    return math.hypot(px - t * bx, py - t * by)


def derive_viewpoint(fukuyama_tiles):
    band = []
    for _, _, _, _, cells in fukuyama_tiles:
        for lat, lon, h in cells:
            if 140 <= h <= 165 and corridor_distance_m(lat, lon) <= 300:
                band.append((lat, lon, h))
    assert band, "no corridor band cells"
    lat = sum(b[0] for b in band) / len(band)
    lon = sum(b[1] for b in band) / len(band)
    ground = sum(b[2] for b in band) / len(band)
    return (lat, lon, ground + 1.6), len(band)


def views(reference):
    lat, lon, h = reference
    d = 250 / 111132.0
    e = 250 / 95300.0
    return {"reference": reference,
            "north_250m": (lat + d, lon, h),
            "south_250m": (lat - d, lon, h),
            "east_250m": (lat, lon + e, h),
            "west_250m": (lat, lon - e, h)}


def make_profile(sakurajima_tiles, view_map, out):
    points = []
    for _, _, _, _, cells in sakurajima_tiles:
        for lat, lon, h in cells:
            if h >= 700 and math.hypot((lat - TARGET[0]) * 111132, (lon - TARGET[1]) * 95300) <= 3000:
                points.append((lat, lon, h))
    assert points
    records = []
    for key, view in view_map.items():
        aim = angles(view, TARGET)[0]
        bins = {}
        for p in points:
            az, el = angles(view, p)
            off = (az - aim + 180) % 360 - 180
            if abs(off) <= 2:
                n = round(off / 0.05)
                if n not in bins or el > bins[n][1]:
                    bins[n] = (off, el, *p)
        records.extend([key, n, *[round(v, 8) for v in bins[n]]] for n in sorted(bins))
    write(out / "sakurajima_profile.csv",
          ["view", "bin", "az_offset_deg", "el_deg", "lat", "lon", "elevation_m"], records)


def sun_cache(observer, epoch):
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


def margins(view, profile_rows):
    az, el = angles(view, TARGET)
    scale = math.cos(math.radians(el))
    pts = [(int(r["bin"]), float(r["az_offset_deg"]) * scale, float(r["el_deg"]))
           for r in profile_rows]
    edges = [(p[1:], q[1:]) for p, q in zip(pts, pts[1:]) if q[0] == p[0] + 1]
    summit = [(p, q) for p, q in edges if max(abs(p[0]), abs(q[0])) <= 0.35 * scale]
    return az, el, scale, summit, edges


def evaluate(profile_path, view_map, out):
    with profile_path.open() as f:
        rows = list(csv.DictReader(f))
    windows = []
    scan = []

    def run_case(key, view, label, base_iso, days, do_search=True):
        az, el, scale, summit, edges = margins(view, [r for r in rows if r["view"] == key])
        observer = a.Observer(*view)
        base = datetime.fromisoformat(base_iso)
        for day in days:
            epoch_dt = base + timedelta(days=day)
            epoch = a.Time.Parse(epoch_dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
            at = sun_cache(observer, epoch)

            def make_margin(segments):
                def margin(t):
                    x, y, r = at(t)
                    if not segments:
                        return gap(az, el, x, y) - r
                    xx = ((x - az + 180) % 360 - 180) * scale
                    return min(segment_distance(xx, y, p, q) for p, q in segments) - r
                return margin

            for method, segments in (("summit_point", []), ("summit_ridge", summit), ("local_ridge", edges)):
                margin = make_margin(segments)
                coarse = min(margin(t) for t in range(-2400, 2401, 30))
                scan.append([key, label, day, method, round(coarse, 6)])
                if not do_search or coarse > 0.1:
                    continue
                found, _, _ = search(margin, -2400, 2400, 0.012)
                iso = lambda s: (epoch_dt + timedelta(seconds=round(s, 3))).astimezone(JST).isoformat(timespec="milliseconds")
                for first, last, state in found or [(None, None, "none")]:
                    windows.append([key, label, day, method,
                                    iso(first) if first is not None else "",
                                    iso(last) if last is not None else "", state])

    ref = view_map["reference"]
    run_case("reference", ref, "photo_2025_12_10", "2025-12-10T16:51:00+09:00", [0])
    run_case("reference", ref, "photo_2025_12_15", "2025-12-15T17:00:00+09:00", [0])
    run_case("reference", ref, "season_2026_2027", "2026-12-01T17:00:00+09:00", range(51))
    # Sensitivity anchors on the two photo days and the best season day.
    best_day = min((r for r in scan if r[0] == "reference" and r[1] == "season_2026_2027" and r[3] == "summit_ridge"),
                   key=lambda r: r[4])
    best_date = (datetime(2026, 12, 1, 17, 0, tzinfo=JST) + timedelta(days=best_day[2])).isoformat()
    for key, view in view_map.items():
        if key == "reference":
            continue
        run_case(key, view, "photo_2025_12_10", "2025-12-10T16:51:00+09:00", [0])
        run_case(key, view, "photo_2025_12_15", "2025-12-15T17:00:00+09:00", [0])
        run_case(key, view, "season_best_day", best_date, [0])
    write(out / "sakurajima_windows.csv",
          ["view", "case", "day_offset", "geometry", "first_jst", "last_jst", "state"], windows)
    write(out / "sakurajima_season_scan.csv",
          ["view", "case", "day_offset", "geometry", "coarse_min_margin_deg"], scan)


if __name__ == "__main__":
    tile_dir = Path(sys.argv[1])
    out = Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    sakura = read_tiles(tile_dir / "sakurajima")
    fukuyama = read_tiles(tile_dir / "fukuyama")
    manifest = [[x, y, sha, size] for x, y, sha, size, _ in sakura + fukuyama]
    write(out / "sakurajima_dem_manifest.csv", ["x", "y", "sha256", "bytes"], sorted(manifest))
    reference, n_cells = derive_viewpoint(fukuyama)
    view_map = views(reference)
    write(out / "sakurajima_viewpoint.csv", ["view", "lat", "lon", "height_m"],
          [[k, round(v[0], 6), round(v[1], 6), round(v[2], 2)] for k, v in view_map.items()] +
          [["corridor_band_cells", n_cells, "", ""]])
    make_profile(sakura, view_map, out)
    evaluate(out / "sakurajima_profile.csv", view_map, out)
