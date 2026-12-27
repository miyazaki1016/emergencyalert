#!/usr/bin/env python3
"""Verify built dataset: all files parse, shape counts, Shiohama point-in-polygon."""
import gzip, json, os, glob, sys

VERSION = "v2020-2026-12-27"
OUT = os.path.join("..", VERSION)
manifest = json.load(open(os.path.join(OUT, "manifest.json")))
files = sorted(glob.glob(os.path.join(OUT, "*.topojson.gz")))
print("files", len(files), "manifest files", manifest["municipality_files"])
total_shapes = 0; largest = (0, None); errors = []
for path in files:
    try:
        data = json.loads(gzip.decompress(open(path, "rb").read()))
        geoms = data["objects"]["towns"]["geometries"]
        total_shapes += len(geoms)
        for g in geoms:
            assert "code" in g["properties"] and "name" in g["properties"]
        size = os.path.getsize(path)
        if size > largest[0]: largest = (size, os.path.basename(path))
    except Exception as e:
        errors.append((path, str(e)))
print("total shapes in files", total_shapes, "manifest kept", manifest["shapes_kept_total"])
print("largest", largest, "errors", errors[:5])

# Decode Koto (13108) and test Shiohama 1/2 point-in-polygon
from shapely.geometry import shape, Point

def topo_to_features(data):
    # minimal TopoJSON decode (delta arcs + transform)
    arcs = data["arcs"]; tr = data.get("transform")
    def decode_arc(i):
        rev = i < 0; arc = arcs[~i if rev else i]
        x = y = 0; pts = []
        for dx, dy in arc:
            x += dx; y += dy
            if tr:
                pts.append((x * tr["scale"][0] + tr["translate"][0],
                            y * tr["scale"][1] + tr["translate"][1]))
            else:
                pts.append((x, y))
        return pts[::-1] if rev else pts
    def ring(indexes):
        pts = []
        for i in indexes:
            seg = decode_arc(i)
            pts.extend(seg[1:] if pts else seg)
        return pts
    def polygon(rings):
        return {"type": "Polygon", "coordinates": [ring(r) for r in rings]}
    feats = []
    for g in data["objects"]["towns"]["geometries"]:
        if g["type"] == "Polygon":
            geom = polygon(g["arcs"])
        elif g["type"] == "MultiPolygon":
            geom = {"type": "MultiPolygon", "coordinates": [[ring(r) for r in poly] for poly in g["arcs"]]}
        else:
            continue
        feats.append((g["properties"], shape(geom)))
    return feats

koto = json.loads(gzip.decompress(open(os.path.join(OUT, "13108.topojson.gz"), "rb").read()))
feats = topo_to_features(koto)
shiohama = [(p, g) for p, g in feats if "塩浜" in p["name"]]
print("Koto shapes", len(feats), "Shiohama:", [(p, round(g.area, 8), g.is_valid) for p, g in shiohama])
for p, g in shiohama:
    c = g.representative_point()
    hits = [q["name"] for q, h in feats if h.contains(c)]
    print(p["name"], "centroid", (round(c.x, 5), round(c.y, 5)), "-> contains hits:", hits)
# boundary midpoint between the two: point on shared border should hit both or neither -> 付近 fallback
if len(shiohama) == 2:
    inter = shiohama[0][1].boundary.intersection(shiohama[1][1].boundary)
    if not inter.is_empty:
        pt = inter.representative_point()
        hits = [q["name"] for q, h in feats if h.buffer(0.0001).contains(pt)]
        print("shared border point", (round(pt.x, 5), round(pt.y, 5)), "nearby towns:", hits)
print("VERIFY DONE")
