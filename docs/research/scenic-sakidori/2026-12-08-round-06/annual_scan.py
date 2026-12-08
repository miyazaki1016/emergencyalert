"""Annual point/disk intersection experiment with Astronomy Engine 2.1.19."""

import argparse
import csv
from datetime import datetime, timedelta, timezone
import math
from pathlib import Path
import sys
from time import perf_counter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "2026-12-08-round-03"))
from scenic_round3_calc import a, angles, gap

START = datetime(2027, 1, 1, tzinfo=timezone(timedelta(hours=9)))
BASE_TIME = a.Time.Parse("2026-12-31T15:00:00Z")
DAY = 86400
YEAR = 365 * DAY


def scan(observer, target, body, step):
    obs = a.Observer(*observer)
    az, alt = angles(observer, target)
    cache = {}

    def sample(second):
        if second not in cache:
            time = BASE_TIME.AddDays(second / DAY)
            eq = a.Equator(body, time, obs, True, True)
            sky = a.Horizon(time, obs, eq.ra, eq.dec, a.Refraction.Normal)
            radius_km = 695700 if body == a.Body.Sun else 1737.4
            radius = math.degrees(math.asin(radius_km / (149597870.7 * eq.dist)))
            cache[second] = gap(az, alt, sky.azimuth, sky.altitude) - radius
        return cache[second]

    coarse = [sample(second) for second in range(0, YEAR + 1, step)]
    for index in range(len(coarse) - 1):
        if min(coarse[index:index + 2]) > 0.35 * step / 120 + 0.15:
            continue
        for second in range(index * step, (index + 1) * step + 1, 60):
            if sample(second) <= 0.35:
                for fine in range(max(0, second - 60), min(YEAR, second + 61), 5):
                    sample(fine)

    events = []
    for second in sorted(cache):
        if second >= YEAR or cache[second] > 0:
            continue
        if not events or second - events[-1][-1] > 5:
            events.append([])
        events[-1].append(second)
    daily = [min(coarse[i:i + DAY // step]) for i in range(0, len(coarse) - 1, DAY // step)]
    preferred = set(sorted(range(365), key=daily.__getitem__)[:24])
    return events, cache, preferred


def observer_for(rule, lat, lon):
    if rule == "prior":
        return (35.63232578, 139.92008328, 4.28)
    if rule == "gifu":
        return (35.433333, 136.762139, 15)
    return (lat, lon + (-0.060 if rule == "west" else 0.060), 15.0)


def iso(second):
    return (START + timedelta(seconds=second)).isoformat()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    with (HERE / "annual_inputs.csv").open() as stream:
        inputs = list(csv.DictReader(stream))
    with (args.out / "annual_events.csv").open("w") as numbers, (args.out / "annual_benchmark.csv").open("w") as metrics:
        out = csv.writer(numbers, lineterminator="\n")
        bench = csv.writer(metrics, lineterminator="\n")
        out.writerow(["region","target","body","observer_lat","observer_lon","observer_h_m","start_jst","end_jst","best_jst","best_margin_deg","calendar24","ranked24"])
        bench.writerow(["region","body","baseline_events","coarse_events","baseline_only","coarse_only","baseline_calls","coarse_calls","baseline_sec","coarse_sec"])
        for row in inputs:
            lat, lon, h = (float(row[k]) for k in ("lat", "lon", "height_m"))
            target = (lat, lon, h)
            observer = observer_for(row["observer_rule"], lat, lon)
            for body in (a.Body.Sun, a.Body.Moon):
                started = perf_counter()
                baseline, values, _ = scan(observer, target, body, 600)
                midpoint = perf_counter()
                screened, screen_values, ranked = scan(observer, target, body, 1800)
                finished = perf_counter()
                a_set = {tuple(event) for event in baseline}
                b_set = {tuple(event) for event in screened}
                bench.writerow([row["region"],body.name,len(baseline),len(screened),len(a_set-b_set),len(b_set-a_set),len(values),len(screen_values),round(midpoint-started,3),round(finished-midpoint,3)])
                for event in baseline:
                    best = min(event, key=values.__getitem__)
                    day = START + timedelta(seconds=best)
                    out.writerow([row["region"],row["target"],body.name,*observer,iso(event[0]),iso(event[-1]),iso(best),round(values[best],8),int(day.day in (1,15)),int(best // DAY in ranked)])
                print(row["region"], body.name, len(baseline), len(screened), flush=True)


if __name__ == "__main__":
    main()
