"""Generate local XYZ tiles from a licensed VIIRS radiance GeoTIFF.
Requires rasterio, numpy, Pillow. Input must be a georeferenced radiance raster.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import numpy as np
import rasterio
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_bounds
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument("source", type=Path)
p.add_argument("--credit", required=True)
p.add_argument("--source-url", required=True)
p.add_argument("--output", type=Path, default=Path("public/viirs"))
args = p.parse_args()
root = args.output
root.mkdir(parents=True, exist_ok=True)
extent = 20037508.342789244
def xy(lon, lat, z):
    n = 2 ** z
    return int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
with rasterio.open(args.source) as src:
    if not src.crs:
        raise ValueError("Source CRS required")
    for z in range(2, 8):
        x0, y0 = xy(122, 47, z)
        x1, y1 = xy(155, 23, z)
        step = 2 * extent / (2 ** z)
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                left, top = -extent + x * step, extent - y * step
                data = np.full((256, 256), np.nan, dtype=np.float32)
                reproject(rasterio.band(src, 1), data, dst_transform=from_bounds(left, top-step, left+step, top, 256, 256), dst_crs="EPSG:3857", dst_nodata=np.nan, resampling=Resampling.average)
                alpha = np.where(np.isfinite(data), np.clip(np.log1p(np.maximum(data, 0)) / 5, 0, 1), 0)
                rgba = np.zeros((256,256,4), dtype=np.uint8)
                rgba[:,:,:3] = (255, 220, 155)
                rgba[:,:,3] = (alpha * 255).astype(np.uint8)
                target = root / str(z) / str(x) / f"{y}.png"
                target.parent.mkdir(parents=True, exist_ok=True)
                Image.fromarray(rgba).save(target)
digest = hashlib.sha256()
with args.source.open("rb") as f:
    for chunk in iter(lambda: f.read(1024*1024), b""):
        digest.update(chunk)
(root / "manifest.json").write_text(json.dumps({"credit":args.credit,"sourceUrl":args.source_url,"sha256":digest.hexdigest(),"minZoom":2,"maxNativeZoom":7}, ensure_ascii=False), encoding="utf-8")
