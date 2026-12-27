#!/usr/bin/env python3
"""Build nationwide town (町丁・字等) boundary dataset, municipality-split TopoJSON.gz."""
import zipfile, io, gzip, json, hashlib, os, sys, collections, datetime
import shapefile
from shapely.geometry import shape, mapping
from shapely.validation import make_valid
import topojson

VERSION = "v2020-2026-12-27"
OUT = os.path.join("..", VERSION)
EPS_DEG = 25 / 111320.0  # ~25m in latitude degrees
os.makedirs(OUT, exist_ok=True)

stats = {
    "total_shapes_raw": 0, "total_shapes_kept": 0,
    "excluded": collections.Counter(), "hcode": collections.Counter(),
    "files": [], "municipalities": 0, "invalid_fixed": 0, "empty": 0,
}
index = {}  # muni_code -> {name, pref, shapes, file, bytes_gz}

for pref_i in range(1, 48):
    pref = f"{pref_i:02d}"
    zpath = f"raw/r2ka{pref}.zip"
    if not os.path.exists(zpath):
        print("MISSING", zpath); sys.exit(1)
    zf = zipfile.ZipFile(zpath); base = f"r2ka{pref}"
    r = shapefile.Reader(shp=io.BytesIO(zf.read(base + ".shp")),
                         dbf=io.BytesIO(zf.read(base + ".dbf")),
                         shx=io.BytesIO(zf.read(base + ".shx")), encoding="cp932")
    fields = [f[0] for f in r.fields[1:]]; idx = {n: i for i, n in enumerate(fields)}
    by_muni = collections.defaultdict(list)
    muni_names = {}
    for sr in r.iterShapeRecords():
        rec = sr.record
        stats["total_shapes_raw"] += 1
        hcode = rec[idx["HCODE"]]
        stats["hcode"][str(hcode)] += 1
        # HCODE 8154 = 水面調査区 (water), 8155? keep all except water-only areas with no town name
        name = (rec[idx["S_NAME"]] or "").strip()
        if hcode == 8154:
            stats["excluded"]["water_8154"] += 1
            continue
        geom = shape(sr.shape.__geo_interface__)
        if geom.is_empty:
            stats["empty"] += 1; continue
        if not geom.is_valid:
            geom = make_valid(geom); stats["invalid_fixed"] += 1
            if geom.is_empty or geom.geom_type not in ("Polygon", "MultiPolygon"):
                # extract polygonal parts
                parts = [g for g in getattr(geom, "geoms", []) if g.geom_type in ("Polygon", "MultiPolygon")]
                if not parts:
                    stats["excluded"]["non_polygonal_after_fix"] += 1; continue
                from shapely.ops import unary_union
                geom = unary_union(parts)
        muni = rec[idx["PREF"]] + rec[idx["CITY"]]
        muni_names[muni] = (rec[idx["PREF_NAME"]], rec[idx["CITY_NAME"]])
        by_muni[muni].append({
            "type": "Feature",
            "properties": {"code": rec[idx["KEY_CODE"]], "name": name},
            "geometry": mapping(geom),
        })
        stats["total_shapes_kept"] += 1
    for muni, feats in sorted(by_muni.items()):
        fc = {"type": "FeatureCollection", "features": feats}
        topo = topojson.Topology(fc, prequantize=100000, toposimplify=EPS_DEG,
                                 object_name="towns", prevent_oversimplify=True)
        s = topo.to_json()
        gz = gzip.compress(s.encode(), 9, mtime=0)
        fname = f"{muni}.topojson.gz"
        with open(os.path.join(OUT, fname), "wb") as f:
            f.write(gz)
        pref_name, city_name = muni_names[muni]
        index[muni] = {"prefecture": pref_name, "municipality": city_name,
                       "shapes": len(feats), "file": fname, "bytes_gz": len(gz),
                       "bytes_raw": len(s.encode()),
                       "sha256": hashlib.sha256(gz).hexdigest()}
        stats["files"].append((len(gz), muni, city_name, len(feats)))
    stats["municipalities"] += len(by_muni)
    print(pref, "done, muni total", stats["municipalities"], "kept", stats["total_shapes_kept"], flush=True)

stats["files"].sort(reverse=True)
total_gz = sum(f[0] for f in stats["files"])
manifest = {
    "dataset": "さきどり 全国町丁・字等境界データセット",
    "version": VERSION,
    "source": "e-Stat統計GIS 令和2年国勢調査 小地域(町丁・字等)境界データ (dlserveyId=A002005212020, 都道府県単位Shapefile)",
    "source_url_pattern": "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=<都道府県2桁>&coordSys=1&format=shape&downloadType=5&datum=2011",
    "related": "CODH Geoshape 国勢調査町丁・字等別境界データセット doi:10.20676/00000450",
    "license": "CC BY 4.0 (Geoshape) / e-Stat利用規約。出典表示必須。",
    "attribution": "『国勢調査町丁・字等別境界データセット』(CODH作成)「令和2年国勢調査町丁・字等別境界データ」(e-Stat)を加工",
    "acquired": "2026-12-27",
    "boundary_basis": "2020年国勢調査の調査区境界。住居表示の実際の町丁・字境界・名称と一致しない場合がある。",
    "format": "市区町村単位TopoJSON (objects.towns)、アーク単位Douglas-Peucker簡略化 約25m、量子化prequantize=100000、gzip圧縮",
    "properties": {"code": "町丁・字等コード(KEY_CODE)", "name": "町丁・字等名(S_NAME)"},
    "filename": "<市区町村コード5桁>.topojson.gz",
    "shapes_raw_total": stats["total_shapes_raw"],
    "shapes_kept_total": stats["total_shapes_kept"],
    "geoshape_public_count": 220814,
    "excluded": dict(stats["excluded"]),
    "hcode_distribution": dict(stats["hcode"]),
    "invalid_fixed": stats["invalid_fixed"], "empty": stats["empty"],
    "municipality_files": len(stats["files"]),
    "total_bytes_gz": total_gz,
    "largest_file": {"bytes_gz": stats["files"][0][0], "code": stats["files"][0][1],
                     "municipality": stats["files"][0][2], "shapes": stats["files"][0][3]},
    "index": index,
}
with open(os.path.join(OUT, "manifest.json"), "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in manifest.items() if k != "index"}, ensure_ascii=False, indent=1))
