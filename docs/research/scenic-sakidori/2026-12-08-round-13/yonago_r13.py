"""Round 13 Yonago decomposition + Asagiri reproduction/datum test.
Writes yonago_decomposition.csv and asagiri_reproduction.csv.
"""
import sys, csv
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "2026-12-08-round-03"))
import astronomy as a
from scenic_round3_calc import calculate
from datetime import datetime, timedelta

HERE = Path(__file__).resolve().parent
VIEW = (35.42495, 133.32446, 91.6)
DAISEN = (35 + 22 / 60 + 16 / 3600, 133 + 32 / 60 + 46 / 3600, 1729.0)
KEN = (35.360833, 138.7275, 3776)

def scan(view, target, body, center_iso, span_min, step=5):
    base = datetime.fromisoformat(center_iso)
    best = None; window = []
    for s in range(-span_min * 60, span_min * 60 + 1, step):
        t = base + timedelta(seconds=s)
        r = calculate("scan", view, target, t, body)
        m = r[-1] - r[-3]
        if best is None or m < best[1]: best = (t, m)
        if m <= 0: window.append(t)
    ref = calculate("scan", view, target, base, body)
    return {
        "reference_jst": center_iso,
        "window_first": window[0].isoformat(timespec="seconds") if window else "",
        "window_last": window[-1].isoformat(timespec="seconds") if window else "",
        "min_margin_deg": round(best[1], 3),
        "min_margin_jst": best[0].isoformat(timespec="seconds"),
        "gap_at_reference_deg": round(ref[-1], 3),
        "margin_at_reference_deg": round(ref[-1] - ref[-3], 3),
    }

yrows = []
for case, center, span in [
    ("SKY-0049_feb2026_article_plan_0715", "2026-02-21T07:15:00+09:00", 25),
    ("SKY-0049_oct2026_observed_23rd", "2026-10-23T06:45:00+09:00", 30),
    ("SKY-0049_oct2026_event_24th_timetable_0630", "2026-10-24T06:30:00+09:00", 30),
    ("SKY-0049_oct2026_event_25th_timetable_0630", "2026-10-25T06:30:00+09:00", 30),
]:
    d = scan(VIEW, DAISEN, a.Body.Sun, center, span)
    yrows.append([case] + [d[k] for k in ("reference_jst", "window_first", "window_last", "min_margin_deg", "min_margin_jst", "gap_at_reference_deg", "margin_at_reference_deg")])
with (HERE / "yonago_decomposition.csv").open("w", newline="") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["case", "reference_jst", "point_contact_window_first", "point_contact_window_last",
                "min_margin_deg", "min_margin_jst", "gap_at_reference_deg", "margin_at_reference_deg"])
    w.writerows(yrows)

base_pt = (35 + 22.764 / 60, 138 + 34.735 / 60, 796 + 1.6)
tokyo_pt = (base_pt[0] + 365 / 111195.0, base_pt[1] - 297 / (111195.0 * 0.819), base_pt[2])
shutter = datetime.fromisoformat("2013-09-19T18:29:32+09:00")
arows = []
for label, obs in (("as_published_wgs84_reading", base_pt), ("tokyo_datum_reading", tokyo_pt)):
    best = None
    for s in range(-3600, 3601, 5):
        t = shutter + timedelta(seconds=s)
        r = calculate("SKY-0038", obs, KEN, t, a.Body.Moon)
        m = r[-1] - r[-3]
        if best is None or m < best[1]: best = (t, m)
    r0 = calculate("SKY-0038", obs, KEN, shutter, a.Body.Moon)
    arows.append([label, round(obs[0], 6), round(obs[1], 6), obs[2], round(best[1], 3),
                  best[0].isoformat(timespec="seconds"), round(r0[-1] - r0[-3], 3)])
with (HERE / "asagiri_reproduction.csv").open("w", newline="") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["reading", "lat", "lon", "observer_height_m", "min_margin_deg", "min_margin_jst", "margin_at_shutter_deg"])
    w.writerows(arows)
print(yrows)
print(arows)
