"""Replay intersection, shared ephemerides, and Takasu window aggregation."""

import csv
import json
from pathlib import Path
from time import perf_counter

from shapely.geometry import shape
from shapely.strtree import STRtree

from annual_scan import BASE_TIME, HERE, a, observer_for

PREV = HERE.parent / "2026-12-08-round-05"


def check_tree():
    data = json.loads((HERE.parent / "2026-12-08-round-04" / "viewing_corridors.geojson").read_text())
    cases = sorted({f["properties"]["case"] for f in data["features"] if f["properties"]["kind"] == "aerial_trace"})
    result = {}
    for case in cases:
        by_kind = {f["properties"]["kind"]: shape(f["geometry"]) for f in data["features"] if f["properties"]["case"] == case}
        polygons = list(by_kind["nominal"].geoms)
        lines = list(by_kind["aerial_trace"].geoms)
        hits = {(i, j) for i, line in enumerate(lines) for j, poly in enumerate(polygons) if line.intersects(poly)}
        tree = STRtree(polygons)
        pairs = {(i, int(j)) for i, line in enumerate(lines) for j in tree.query(line, predicate="intersects")}
        assert pairs == hits
        result[case] = {
            "polygons": len(polygons),
            "lines": len(lines),
            "full_pair_checks": len(polygons) * len(lines),
            "indexed_envelope_pairs": sum(len(tree.query(line)) for line in lines),
            "exact_intersections": len(hits),
        }
    return result


def shared_ephemeris():
    with (HERE / "annual_inputs.csv").open() as stream:
        observers = [a.Observer(*observer_for(r["observer_rule"], float(r["lat"]), float(r["lon"]))) for r in csv.DictReader(stream)]
    times = [BASE_TIME.AddDays(i / 24) for i in range(24 * 7)]
    jobs = [(body, t) for body in (a.Body.Sun, a.Body.Moon) for t in times]
    start = perf_counter()
    direct = [a.Equator(body, t, o, True, True) for body, t in jobs for o in observers]
    reference_sec = perf_counter() - start
    start = perf_counter()
    shared = []
    for body, t in jobs:
        rotation = a.Rotation_EQJ_EQD(t)
        geo = a.RotateVector(rotation, a.GeoVector(body, t, True))
        for o in observers:
            v = a.ObserverVector(t, o, True)
            shared.append(a.EquatorFromVector(a.Vector(geo.x-v.x, geo.y-v.y, geo.z-v.z, t)))
    shared_sec = perf_counter() - start
    ra_delta = max(abs((p.ra-q.ra+12) % 24 - 12)*15 for p,q in zip(direct,shared))
    dec_delta = max(abs(p.dec-q.dec) for p,q in zip(direct,shared))
    distance_delta = max(abs(p.dist-q.dist) for p,q in zip(direct,shared))
    assert max(ra_delta, dec_delta, distance_delta) < 1e-8
    return {"observer_pairs":len(direct),"geovectors_direct":len(direct),"geovectors_shared":len(jobs),
            "ra_difference_deg":round(ra_delta,10),"dec_difference_deg":round(dec_delta,10),
            "distance_difference_AU":round(distance_delta,12),
            "direct_seconds":round(reference_sec,4),"shared_seconds":round(shared_sec,4)}


def park_windows():
    with (PREV / "takasu_refined_windows.csv").open() as stream:
        rows = list(csv.DictReader(stream))
    result = {}
    for mode in ("nominal", "some", "all"):
        first = [r[mode+"_first"] for r in rows if r[mode+"_first"]]
        last = [r[mode+"_last"] for r in rows if r[mode+"_last"]]
        spans = [int(r[mode+"_span_sec"]) for r in rows if r[mode+"_first"]]
        result[mode] = {"points": len(spans), "point_span_seconds": [min(spans),max(spans)],
                        "all_points_envelope": [min(first),max(last)],
                        "common_envelope": [max(first),min(last)] if len(spans)==len(rows) and max(first)<=min(last) else None}
    return result


if __name__ == "__main__":
    print(json.dumps({"intersections":check_tree(),"ephemeris":shared_ephemeris(),
                      "takasu":park_windows()}, ensure_ascii=False, indent=2))
