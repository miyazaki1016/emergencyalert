#!/usr/bin/env python3
"""Verify v3 dataset: hashes, counts, all-shape validity on integer grid AND lon/lat, empty/unknown, Shiohama."""
import gzip, json, hashlib, os, collections, sys
from shapely.geometry import shape, Point

VERSION = sys.argv[1] if len(sys.argv) > 1 else "v2020-2026-12-27.3"
DIR = os.path.join("..", VERSION)
manifest = json.load(open(os.path.join(DIR, "manifest.json")))

def decode(topo, integer_grid=False):
    arcs = []
    sx, sy = topo["transform"]["scale"]; tx, ty = topo["transform"]["translate"]
    for arc in topo["arcs"]:
        x = y = 0; pts = []
        for dx, dy in arc:
            x += dx; y += dy
            pts.append((x, y) if integer_grid else (x * sx + tx, y * sy + ty))
        arcs.append(pts)
    def ring(idxs):
        pts = []
        for i in idxs:
            a = arcs[i] if i >= 0 else list(reversed(arcs[~i]))
            pts.extend(a[1:] if pts else a)
        return pts
    out = []
    for g in topo["objects"]["towns"]["geometries"]:
        if g["type"] == "Polygon":
            coords = [ring(r) for r in g["arcs"]]
        elif g["type"] == "MultiPolygon":
            coords = [[ring(r) for r in p] for p in g["arcs"]]
        else:
            coords = None
        out.append((g.get("properties") or {}, {"type": g["type"], "coordinates": coords} if coords else None))
    return out

total = invalid = invalid_grid = invalid_lonlat = empty_name = unknown = 0
code_lens = collections.Counter()
errors = []
for code, info in manifest["index"].items():
    path = os.path.join(DIR, info["file"])
    raw = open(path, "rb").read()
    if hashlib.sha256(raw).hexdigest() != info["sha256"]:
        errors.append(f"sha mismatch {code}")
    if len(raw) != info["bytes_gz"]:
        errors.append(f"size mismatch {code}")
    topo = json.loads(gzip.decompress(raw))
    geoms = decode(topo)
    geoms_grid = decode(topo, integer_grid=True)
    if len(geoms) != info["shapes"]:
        errors.append(f"count mismatch {code}")
    for (props, geom), (_, geom_grid) in zip(geoms, geoms_grid):
        total += 1
        code_lens[len(str(props.get("code", "")))] += 1
        if not (props.get("name") or "").strip():
            empty_name += 1
        if props.get("unknown"):
            unknown += 1
        bad_lonlat = geom is None or not shape(geom).is_valid or shape(geom).is_empty
        bad_grid = geom_grid is None or not shape(geom_grid).is_valid or shape(geom_grid).is_empty
        invalid_lonlat += bad_lonlat
        invalid_grid += bad_grid
        if bad_lonlat or bad_grid:
            invalid += 1
            if len(errors) < 20:
                errors.append(f"invalid grid={bad_grid} lonlat={bad_lonlat} {code} {props}")

# Shiohama check
topo = json.loads(gzip.decompress(open(os.path.join(DIR, "13108.topojson.gz"), "rb").read()))
shio = {}
for props, geom in decode(topo):
    if props.get("name") in ("塩浜一丁目", "塩浜二丁目"):
        shio[props["name"]] = shape(geom)
assert len(shio) == 2, shio.keys()
for name, g in shio.items():
    assert g.is_valid
    pt = g.representative_point()
    hits = [n for n, gg in shio.items() if gg.covers(pt)]
    assert hits == [name], (name, hits)

print(json.dumps({
    "version": VERSION, "files": len(manifest["index"]), "total_shapes": total,
    "invalid": invalid, "invalid_integer_grid": invalid_grid, "invalid_lonlat": invalid_lonlat, "empty_name": empty_name, "unknown_flagged": unknown,
    "code_lens": dict(code_lens), "errors": errors[:20],
    "manifest_kept": manifest["shapes_kept_total"],
    "total_bytes_gz": manifest["total_bytes_gz"],
    "largest_file": manifest["largest_file"],
    "shiohama": "PASS",
}, ensure_ascii=False, indent=1))
assert total == manifest["shapes_kept_total"]
assert not errors
print("VERIFY PASS")
