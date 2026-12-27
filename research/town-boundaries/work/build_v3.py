#!/usr/bin/env python3
"""Build v3: adaptive simplification so shapes stay valid BOTH on quantized integer grid and after lon/lat decode; UNKNOWN kept, never dropped."""
import zipfile, io, gzip, json, hashlib, os, sys, collections
import shapefile
from shapely.geometry import shape, mapping
from shapely.validation import make_valid
from shapely.ops import unary_union
import topojson

VERSION = "v2020-2026-12-27.3"
OUT = os.path.join("..", VERSION)
os.makedirs(OUT, exist_ok=True)
EPS_LADDER = [(25,100000),(12.5,100000),(6.25,100000),(3.125,100000),(1.5625,100000),(0,100000),(12.5,1000000),(6.25,1000000),(3.125,1000000),(1.5625,1000000),(0,1000000),(0,2000000),(0,5000000),(0,10000000)]

def decode_geoms(topo, integer_grid=False):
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
            out.append((g.get("properties"), None)); continue
        out.append((g.get("properties"), {"type": g["type"], "coordinates": coords}))
    return out

def count_invalid(topo_dict):
    # valid on BOTH the quantized integer grid and after lon/lat decode
    bad = []
    seen_bad = set()
    for integer_grid in (True, False):
     for props, geom in decode_geoms(topo_dict, integer_grid=integer_grid):
         key = ((props or {}).get('code'), (props or {}).get('name'))
         if key in seen_bad:
             continue
         bad_geom = geom is None
         if not bad_geom:
             try:
                 g = shape(geom)
                 bad_geom = g.is_empty or not g.is_valid
             except Exception:
                 bad_geom = True
         if bad_geom:
             seen_bad.add(key); bad.append(props)
    return bad

stats = collections.Counter()
index = {}
source_zips = []
unknown_list = []
eps_used = collections.Counter()
invalid_at_25 = 0
repaired_munis = []

for pref_i in range(1, 48):
    pref = f"{pref_i:02d}"
    zpath = f"raw/r2ka{pref}.zip"
    zbytes = open(zpath, "rb").read()
    zf = zipfile.ZipFile(io.BytesIO(zbytes)); base = f"r2ka{pref}"
    crs = zf.read(base + ".prj").decode("ascii", "replace").strip()
    r = shapefile.Reader(shp=io.BytesIO(zf.read(base + ".shp")),
                         dbf=io.BytesIO(zf.read(base + ".dbf")),
                         shx=io.BytesIO(zf.read(base + ".shx")), encoding="cp932")
    fields = [f[0] for f in r.fields[1:]]; idx = {n: i for i, n in enumerate(fields)}
    by_muni = collections.defaultdict(list); muni_names = {}
    pref_raw = pref_kept = pref_water = 0
    for sr in r.iterShapeRecords():
        rec = sr.record; pref_raw += 1; stats["raw"] += 1
        hcode = rec[idx["HCODE"]]; stats[f"hcode_{hcode}"] += 1
        if hcode == 8154:
            pref_water += 1; stats["excluded_water_8154"] += 1; continue
        name = (rec[idx["S_NAME"]] or "").strip()
        code = str(rec[idx["KEY_CODE"]])
        geom = shape(sr.shape.__geo_interface__)
        if geom.is_empty:
            stats["empty_source"] += 1
            # keep as UNKNOWN placeholder? empty source has no shape; record only
            unknown_list.append({"code": code, "name": name, "reason": "empty_source_geometry",
                                 "municipality_code": rec[idx["PREF"]] + rec[idx["CITY"]]})
            continue
        if not geom.is_valid:
            geom = make_valid(geom); stats["source_invalid_fixed"] += 1
            if geom.geom_type not in ("Polygon", "MultiPolygon"):
                parts = [g for g in getattr(geom, "geoms", []) if g.geom_type in ("Polygon", "MultiPolygon")]
                if parts:
                    geom = unary_union(parts)
                else:
                    unknown_list.append({"code": code, "name": name, "reason": "non_polygonal_after_make_valid",
                                         "municipality_code": rec[idx["PREF"]] + rec[idx["CITY"]]})
                    stats["non_polygonal"] += 1; continue
        muni = rec[idx["PREF"]] + rec[idx["CITY"]]
        muni_names[muni] = (rec[idx["PREF_NAME"]], rec[idx["CITY_NAME"]])
        props = {"code": code, "name": name}
        reasons = []
        if not name: reasons.append("empty_name")
        if len(code) not in (9, 11): reasons.append("nonstandard_code_length")
        elif not code.startswith(muni): reasons.append("code_prefix_mismatch")
        if reasons:
            props["unknown"] = True
            props["unknown_reason"] = ",".join(reasons)
            unknown_list.append({"code": code, "name": name, "reason": ",".join(reasons),
                                 "municipality_code": muni,
                                 "municipality": rec[idx["PREF_NAME"]] + rec[idx["CITY_NAME"]]})
            stats["unknown_flagged"] += 1
        by_muni[muni].append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
        pref_kept += 1; stats["kept"] += 1
    source_zips.append({"prefecture_code": pref, "file": f"r2ka{pref}.zip",
                        "bytes": len(zbytes), "sha256": hashlib.sha256(zbytes).hexdigest(),
                        "crs_prj": crs, "shapes_raw": pref_raw, "shapes_kept": pref_kept,
                        "excluded_water_8154": pref_water})
    for muni, feats in sorted(by_muni.items()):
        fc = {"type": "FeatureCollection", "features": feats}
        chosen = None
        for eps_m, pq in EPS_LADDER:
            eps = eps_m / 111320.0 if eps_m else 0
            topo = topojson.Topology(fc, prequantize=pq, toposimplify=eps,
                                     object_name="towns", prevent_oversimplify=True)
            topo_dict = json.loads(topo.to_json())
            bad = count_invalid(topo_dict)
            if eps_m == 25:
                invalid_at_25 += len(bad)
            if not bad:
                chosen = (eps_m, pq, topo_dict, bad); break
            chosen = (eps_m, pq, topo_dict, bad)
        eps_m, pq, topo_dict, bad = chosen
        eps_used[str(eps_m)] += 1
        if eps_m != 25:
            repaired_munis.append({"municipality_code": muni, "eps_m": eps_m, "prequantize": pq,
                                   "invalid_remaining": len(bad)})
        for props in bad:
            unknown_list.append({"code": (props or {}).get("code"), "name": (props or {}).get("name"),
                                 "reason": "invalid_geometry_unrepaired", "municipality_code": muni})
            stats["invalid_unrepaired"] += 1
        s = json.dumps(topo_dict, ensure_ascii=False, separators=(",", ":"))
        gz = gzip.compress(s.encode(), 9, mtime=0)
        fname = f"{muni}.topojson.gz"
        with open(os.path.join(OUT, fname), "wb") as f:
            f.write(gz)
        pref_name, city_name = muni_names[muni]
        index[muni] = {"prefecture": pref_name, "municipality": city_name,
                       "shapes": len(feats), "file": fname, "bytes_gz": len(gz),
                       "bytes_raw": len(s.encode()), "sha256": hashlib.sha256(gz).hexdigest(),
                       "simplify_eps_m": eps_m, "prequantize": pq, "invalid_remaining": len(bad)}
    print(pref, "kept", stats["kept"], "invalid@25 so far", invalid_at_25, flush=True)

files = sorted(((v["bytes_gz"], k, v["municipality"], v["shapes"]) for k, v in index.items()), reverse=True)
manifest = {
    "dataset": "さきどり 全国町丁・字等境界データセット",
    "version": VERSION,
    "source": "総務省 令和2年国勢調査 小地域(町丁・字等)境界データ(政府統計の総合窓口 e-Stat、dlserveyId=A002005212020、都道府県単位Shapefile)をさきどりで加工",
    "source_url_pattern": "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=<都道府県2桁>&coordSys=1&format=shape&downloadType=5&datum=2011",
    "attribution": "総務省 令和2年国勢調査 小地域(町丁・字等)境界データ(政府統計の総合窓口 e-Stat)をさきどりで加工",
    "license": "e-Stat利用規約(https://www.e-stat.go.jp/terms-of-use)および統計GIS利用規約(https://www.e-stat.go.jp/gis-terms)に従う。出典・加工表示必須。",
    "reference_only": "CODH Geoshape 国勢調査町丁・字等別境界データセット doi:10.20676/00000450 は参考資料。本データセットの入力ではない。",
    "acquired": "2026-12-27",
    "boundary_basis": "2020年国勢調査の調査区境界。住居表示の実際の町丁・字境界・名称と一致しない場合がある。町名表示は参考であり、実際の住所・安全を保証しない。",
    "format": "市区町村単位TopoJSON (objects.towns)、アーク単位Douglas-Peucker簡略化(原則約25m、量子化整数グリッドと緯度経度デコード後の両方でinvalid geometryが出る市区町村は段階的に弱める。市区町村ごとの値はindex.simplify_eps_m/prequantize)、gzip圧縮",
    "properties": {"code": "町丁・字等コード(KEY_CODE、文字列のまま保持。9桁=市区町村5桁+4桁、11桁=市区町村5桁+6桁、2桁等の非標準コードも原データどおり保持)",
                   "name": "町丁・字等名(S_NAME。空名は原データどおり空)",
                   "unknown": "trueの形状は町名判定不能(UNKNOWN)。形状は削除せず保持する",
                   "unknown_reason": "empty_name / nonstandard_code_length / code_prefix_mismatch"},
    "filename": "<市区町村コード5桁>.topojson.gz",
    "shapes_raw_total": stats["raw"], "shapes_kept_total": stats["kept"],
    "excluded": {"water_8154": stats["excluded_water_8154"]},
    "hcode_distribution": {k[6:]: v for k, v in stats.items() if k.startswith("hcode_")},
    "source_invalid_fixed": stats["source_invalid_fixed"],
    "invalid_at_25m_total": invalid_at_25,
    "invalid_unrepaired_total": stats["invalid_unrepaired"],
    "validity_check": "全形状を量子化整数グリッドと緯度経度デコード後の両方でShapely is_valid検査。両方validになる簡略化/量子化条件を市区町村ごとに採用",
    "simplify_eps_m_distribution": dict(eps_used),
    "repaired_municipalities": repaired_munis,
    "unknown_flagged_total": stats["unknown_flagged"],
    "unknown_list_file": "unknown.json",
    "municipality_files": len(index),
    "total_bytes_gz": sum(f[0] for f in files),
    "largest_file": {"bytes_gz": files[0][0], "code": files[0][1], "municipality": files[0][2], "shapes": files[0][3]},
    "hamamatsu_ward_reorganization": {
        "note": "浜松市は2024年1月1日に7区から3区へ再編。本データは2020年国勢調査時点の旧7区(22131〜22137)で収録。現行N03等の新区コード(22138中央区・22139浜名区・22140天竜区)で絞る場合は下表で旧区ファイル群を読むこと。旧北区は中央区と浜名区に分割されるため単純なコード置換は不可で、形状単位の照合が必要。",
        "old_to_new": {
            "22131": {"old": "中区", "new": ["22138 中央区"]},
            "22132": {"old": "東区", "new": ["22138 中央区"]},
            "22133": {"old": "西区", "new": ["22138 中央区"]},
            "22134": {"old": "南区", "new": ["22138 中央区"]},
            "22135": {"old": "北区", "new": ["22138 中央区", "22139 浜名区"], "split": True},
            "22136": {"old": "浜北区", "new": ["22139 浜名区"]},
            "22137": {"old": "天竜区", "new": ["22140 天竜区"]},
        },
        "source": "https://www.city.hamamatsu.shizuoka.jp/kikaku/kuseido/index.html",
    },
    "geoshape_public_count_note": "Geoshape公称220,814件との差は、水面調査区のみの町丁・字等の扱い等の定義差を含む可能性があり、水面除外だけが原因とは確定しない。",
    "source_zips": source_zips,
    "index": index,
}
with open(os.path.join(OUT, "manifest.json"), "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=1)
with open(os.path.join(OUT, "unknown.json"), "w") as f:
    json.dump({"version": VERSION, "count": len(unknown_list), "items": unknown_list}, f, ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in manifest.items() if k not in ("index", "source_zips", "repaired_municipalities")}, ensure_ascii=False, indent=1))
print("repaired munis:", len(repaired_munis))
