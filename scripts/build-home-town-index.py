"""Compact browser-only Tokyo reference names from Digital Agency ABR.
Source: https://data.address-br.digital.go.jp/mt_rsdtdsp_blk_pos/pref/mt_rsdtdsp_blk_pos_pref13.csv.zip
Data terms: https://www.digital.go.jp/policies/base_registry_address_tos
Original street-block position year: 2020; zip member dated 2025-10-27.
Run: python3 scripts/build-home-town-index.py downloaded.zip > public/home-places/tokyo-blocks-abr2020.json.gz.b64
No user coordinates are inputs or outputs. The result is NOT official boundaries.
"""
import base64
import csv
import gzip
import hashlib
import io
import json
import sys
import zipfile
from pathlib import Path

raw = Path(sys.argv[1]).read_bytes()
sha = hashlib.sha256(raw).hexdigest()
if sha != "2de7b38314b176535976ac48aa72a4af08dd9c17e92eb5c23588352bc216a493":
    raise ValueError("Unexpected data version; verify schema and source first")
with zipfile.ZipFile(io.BytesIO(raw)) as archive:
    with archive.open("mt_rsdtdsp_blk_pos_pref13.csv") as file:
        rows = list(csv.DictReader(io.TextIOWrapper(file, encoding="utf-8-sig")))
points, names = set(), set()
for row in rows:
    if row["pos_pref"] != "東京都" or not row["pos_oaza_cho_chome"] or not row["pos_city"]:
        continue
    if row["rep_srid"] != "EPSG:4612" or row["pos_data_mnt_year"] != "2020":
        raise ValueError("Unexpected reference system or vintage")
    name = row["pos_pref"] + row["pos_city"] + row["pos_oaza_cho_chome"]
    lat, lon = float(row["rep_lat"]), float(row["rep_lon"])
    if not (20 <= lat <= 37 and 136 <= lon <= 155):
        continue
    names.add(name)
    points.add((round(lat*100000), round(lon*100000), name))
labels = sorted(names)
index = {name: i for i, name in enumerate(labels)}
lastlat = lastlon = 0
values = []
for lat, lon, name in sorted(points):
    values.extend([lat-lastlat, lon-lastlon, index[name]])
    lastlat, lastlon = lat, lon
obj = {
    "labels": labels, "points": values,
    "source": "デジタル庁 アドレス・ベース・レジストリ 住居表示-街区マスター位置参照拡張（東京都）",
    "sourceFile": "mt_rsdtdsp_blk_pos_pref13.csv.zip",
    "sourceSha256": sha, "count": len(points),
}
data = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode()
sys.stdout.write(base64.b64encode(gzip.compress(data, mtime=0)).decode())
