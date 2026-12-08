"""Round 13 Matsuda cluster: (1) implied offsets at the published instants,
(2) contact-date scoring for the Kengamine baseline and for a common displaced
target (grid search), (3) published-instant check against the winning target.
Reads round-08 matsuda_inputs.csv from the sibling round folder, mirroring the
layout convention of rounds 8-12. Requires astronomy-engine (round-3 calc).
"""
import sys, math, csv
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "2026-12-08-round-03"))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "2026-12-08-round-08"))
import numpy as np
import astronomy as a
from scenic_round3_calc import angles, calculate
from datetime import datetime, timedelta, timezone

JST = timezone(timedelta(hours=9))
KEN = (35.360833, 138.7275, 3776)
RAD = math.pi / 180
HERE = Path(__file__).resolve().parent
INPUTS = Path(__file__).resolve().parents[1] / "2026-12-08-round-08" / "matsuda_inputs.csv"

def dms(r, p):
    return float(r[p + "_deg"]) + float(r[p + "_min"]) / 60 + float(r[p + "_sec"]) / 3600

rows = list(csv.DictReader(INPUTS.open()))
sites = [(r["id"], (dms(r, "lat"), dms(r, "lon"), float(r["ground_m"]) + 1.6),
          {"a": (r["month_day_a"], r["jst_a"]), "b": (r["month_day_b"], r["jst_b"])}) for r in rows]

# (1) implied offsets at published instants (2027)
off_rows = []
for sid, obs, pub in sites:
    taz, tel = angles(obs, KEN)
    dlat = (KEN[0] - obs[0]) * 111195
    dlon = (KEN[1] - obs[1]) * 111195 * math.cos(math.radians(obs[0]))
    dist = math.hypot(dlat, dlon)
    for ssn in ("a", "b"):
        md, tm = pub[ssn]
        dt = datetime.fromisoformat(f"2027-{md}T{tm}").replace(tzinfo=JST)
        out = calculate(sid, obs, KEN, dt, a.Body.Sun)
        daz, dele = out[10] - taz, out[12] - tel
        off_rows.append([sid, ssn, dt.isoformat(), round(daz, 3), round(dele, 3), round(out[15], 3),
                         round(math.radians(daz) * dist * math.cos(math.radians(tel))),
                         round(math.radians(dele) * dist), round(dist / 1000, 1)])
with (HERE / "matsuda_offsets.csv").open("w", newline="") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["id", "season", "published_jst_2027", "sun_minus_summit_az_deg", "sun_minus_summit_el_deg",
                "apparent_gap_deg", "implied_target_east_m", "implied_target_up_m", "distance_km"])
    w.writerows(off_rows)

# (2) cached sun tracks and date scoring
STEP = 15
conds = []
for si, (sid, obs, pub) in enumerate(sites):
    o = a.Observer(*obs)
    for ssn in ("a", "b"):
        md, tm = pub[ssn]
        base = datetime.fromisoformat(f"2027-{md}T{tm}").replace(tzinfo=JST)
        days = []
        for d in range(-16, 17):
            t0 = base + timedelta(days=d) - timedelta(minutes=50)
            n = int(100 * 60 / STEP) + 1
            azs = np.empty(n); els = np.empty(n); rds = np.empty(n)
            for i in range(n):
                when = t0 + timedelta(seconds=i * STEP)
                ut = when.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
                t = a.Time.Parse(ut)
                eq = a.Equator(a.Body.Sun, t, o, True, True)
                ap = a.Horizon(t, o, eq.ra, eq.dec, a.Refraction.Normal)
                azs[i] = ap.azimuth; els[i] = ap.altitude
                rds[i] = math.degrees(math.asin(695700 / (149597870.7 * eq.dist)))
            days.append((azs, els, rds))
        conds.append((si, ssn, days))

def score(tp_per_site):
    total = 0; offs = []; hits = 0
    for (si, ssn, days), (taz, tel) in zip(conds, [tp_per_site[c[0]] for c in conds]):
        best_off, best_gap = None, 1e9
        for di, (azs, els, rds) in enumerate(days):
            g = 2 * np.degrees(np.arcsin(np.sqrt(np.clip(
                np.sin((els - tel) * RAD / 2) ** 2 + np.cos(els * RAD) * math.cos(tel * RAD) * np.sin((azs - taz) * RAD / 2) ** 2, 0, 1))))
            mg = float(np.min(g - rds))
            if mg < best_gap: best_gap, best_off = mg, di - 16
            if di == 16 and mg <= 0: hits += 1
        total += abs(best_off); offs.append(best_off)
    return total, offs, hits

def target_from_offset(dE, dN, height):
    return (KEN[0] + dN / 111195.0, KEN[1] + dE / (111195.0 * math.cos(KEN[0] * RAD)), height)

summary = []
b = score([angles(obs, KEN) for _, obs, _ in sites])
summary.append(["baseline_kengamine", "", "", 3776, b[0], " ".join(map(str, b[1])), b[2]])
best = (1e9, None, None)
for dE in range(-3500, 3501, 250):
    for dN in range(-3500, 3501, 250):
        s = score([angles(obs, target_from_offset(dE, dN, 3776)) for _, obs, _ in sites])
        if s[0] < best[0]: best = (s[0], (dE, dN), s)
summary.append(["best_target_offset_coarse", best[1][0], best[1][1], 3776, best[0], " ".join(map(str, best[2][1])), best[2][2]])
bestf = (1e9, None, None)
for dE in range(-3000, -499, 125):
    for dN in range(500, 3001, 125):
        s = score([angles(obs, target_from_offset(dE, dN, 3776)) for _, obs, _ in sites])
        if s[0] < bestf[0]: bestf = (s[0], (dE, dN), s)
summary.append(["best_target_offset_fine_h3776", bestf[1][0], bestf[1][1], 3776, bestf[0], " ".join(map(str, bestf[2][1])), bestf[2][2]])
for height in (3550, 3350):
    bh = (1e9, None, None)
    for dE in range(-3000, -499, 250):
        for dN in range(500, 3001, 250):
            s = score([angles(obs, target_from_offset(dE, dN, height)) for _, obs, _ in sites])
            if s[0] < bh[0]: bh = (s[0], (dE, dN), s)
    summary.append([f"best_target_offset_h{height}", bh[1][0], bh[1][1], height, bh[0], " ".join(map(str, bh[2][1])), bh[2][2]])
with (HERE / "matsuda_summary.csv").open("w", newline="") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["scenario", "target_east_offset_m", "target_north_offset_m", "target_height_m",
                "total_abs_day_error", "best_day_offsets_a_b_per_site", "published_day_contacts"])
    w.writerows(summary)

# (3) published-instant check against the fine winner
win = target_from_offset(bestf[1][0], bestf[1][1], 3776)
for sid, obs, pub in sites:
    for ssn in ("a", "b"):
        md, tm = pub[ssn]
        dt = datetime.fromisoformat(f"2027-{md}T{tm}").replace(tzinfo=JST)
        out = calculate(sid, obs, win, dt, a.Body.Sun)
        print(f"{sid} {ssn} vs winner target: apparent_gap={out[15]:.3f} radius={out[13]:.3f}")
print("summary:", summary)
