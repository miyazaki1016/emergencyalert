"""Round 4 research only. Reuse round 3 topocentric angle and WGS84 geometry."""
import csv
import json
import sys
from datetime import datetime, timedelta
from math import atan, asinh, cos, degrees, hypot, pi, radians, sinh, tan
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "2026-12-08-round-03"))
from scenic_round3_calc import a, calculate  # noqa: E402

FUJI = (35.360833, 138.7275, 3776)
SKYTREE = (35.71006, 139.810689, 638)
G_CASTLE = (35.433927, 136.782034, 344)
CHOKAI = (39.099444, 140.048889, 2236)
# Search rectangles are explicit research bounds, not surveyed access geometry.
CASES = [
    ("hirai_observed", a.Body.Moon, SKYTREE, (35.7155, 139.8485), 400, 280, 20, 8, 4, "2024-02-12T19:04:40+09:00", 0),
    ("maihama_observed", a.Body.Sun, FUJI, (35.625914, 139.872945), 320, 500, 25, 5, 3, "2026-02-18T17:13:55+09:00", 0),
    ("gifu_observed", a.Body.Moon, G_CASTLE, (35.442, 136.738), 650, 650, 25, 15, 10, "2024-09-17T18:00:00+09:00", 120),
    ("tobishima_observed", a.Body.Sun, CHOKAI, (39.1848, 139.5467), 850, 520, 35, 5, 10, "2024-10-18T06:12:00+09:00", 600),
]
# The park reference point is a search anchor and the 2027 date is a forecast trial.
FORECAST = ("takasu_forecast", a.Body.Sun, FUJI, (35.6318285, 139.9207433), 280, 350, 25, 5, 3, None, 0)

def shift(lat, lon, north, east):
    return lat + north/111132.0, lon + east/(111320.0*cos(radians(lat)))

def forecast_window(case):
    name, body, target, center, *_ = case
    anchor = datetime.fromisoformat("2027-02-18T17:00:00+09:00")
    rows = []
    for day in range(-12, 13):
        for minute in range(-15, 41):
            dt = anchor + timedelta(days=day, minutes=minute)
            rows.append(calculate(name, (*center, 5), target, dt, body))
    rows.sort(key=lambda x: x[-1])
    return rows[0][1], rows[0][-1]

def run_grid(case):
    name, body, target, center, nmax, emax, step, h, dh, when, delta = case
    nominal = datetime.fromisoformat(when)
    offsets = sorted(set((-delta, 0, delta)))
    strong, possible, best = [], [], None
    for n in range(-nmax, nmax+1, step):
        for e in range(-emax, emax+1, step):
            lat, lon = shift(*center, n, e)
            base = calculate(name, (lat, lon, h), target, nominal, body)
            if best is None or base[-1] < best[-1]:
                best = base
            if base[-1] <= base[-3]:
                strong.append((n,e))
            samples = [calculate(name,(lat,lon,z),target,nominal+timedelta(seconds=t),body)
                       for z in (h-dh,h+dh) for t in offsets]
            samples.append(base)
            if any(min(x[-2],x[-1]) <= x[-3] for x in samples):
                possible.append((n,e))
    return strong, possible, best

def feature(case, points, label):
    name, _, _, center, _, _, step, *_ = case
    rings = []
    for n in sorted({x[0] for x in points}):
        east = sorted(x[1] for x in points if x[0] == n)
        groups = [[east[0]]]
        for e in east[1:]:
            if e == groups[-1][-1] + step: groups[-1].append(e)
            else: groups.append([e])
        for lo, *rest in groups:
            hi = rest[-1] if rest else lo
            a0,b0,c0,d0=n-step/2,n+step/2,lo-step/2,hi+step/2
            rings.append([[list(reversed(shift(*center, nn, ee))) for nn,ee in [(a0,c0),(a0,d0),(b0,d0),(b0,c0),(a0,c0)]]])
    return {"type":"Feature","geometry":{"type":"GeometryCollection","geometries":[{"type":"Polygon","coordinates":ring} for ring in rings]},
            "properties":{"case":name,"kind":label,"grid_m":step,"samples":len(points),"access":"unverified"}}

# GSI seamlessphoto Z17 pixel traces, visually screened at native image resolution.
# Trace buffers mark places to inspect on site, with no assumption about legal access.
TRACES = {
    "hirai_observed": (116452, 51597, [[(198,38),(219,56),(225,80),(244,92),(255,106)]]),
    "maihama_observed": (116462, 51638, [[(24,6),(27,42),(77,56),(140,74),(198,92),(255,109)]]),
    "takasu_forecast": (116479, 51635, [[(89,48),(81,67),(97,98),(130,124),(189,144),(218,143)],
                                         [(109,254),(156,225),(218,192),(250,177)]]),
}
TRACE_M = 12

def px(lat,lon,tile_x,tile_y):
    n=2**17
    return ((n*(lon+180)/360-tile_x)*256,(n*(1-asinh(tan(radians(lat)))/pi)/2-tile_y)*256)

def ll(x,y,tile_x,tile_y):
    n=2**17
    return [(tile_x+x/256)/n*360-180, degrees(atan(sinh(pi*(1-2*(tile_y+y/256)/n))))]

def segment_distance(point,start,end):
    sx,sy=start
    ex,ey=end
    x,y=point
    dx,dy=ex-sx,ey-sy
    t=max(0,min(1,((x-sx)*dx+(y-sy)*dy)/(dx*dx+dy*dy)))
    return hypot(x-sx-t*dx,y-sy-t*dy)

def clip_trace(case, cells):
    name,_,_,center, *_ = case
    tx,ty,lines=TRACES[name]
    dist_per_px=40075016.686*cos(radians(center[0]))/(2**17*256)
    selected=[]
    for n,e in cells:
        p=px(*shift(*center,n,e),tx,ty)
        d=min(segment_distance(p,x,y) for line in lines for x,y in zip(line,line[1:]))
        if d*dist_per_px<=TRACE_M:
            selected.append((n,e))
    return selected

def main(out):
    out.mkdir(parents=True,exist_ok=True)
    dt, score = forecast_window(FORECAST)
    future=(*FORECAST[:-2],dt,60)
    features=[]
    with (out/"corridor_summary.csv").open("w", newline="") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(["case","nominal_JST","grid_step_m","nominal_cells","scenario_union_cells","best_lat","best_lon","best_nominal_gap_deg","semi_diameter_deg","lat_min","lat_max","lon_min","lon_max","aerial_trace_cells","trace_lat_min","trace_lat_max","trace_lon_min","trace_lon_max"])
        for c in CASES+[future]:
            strong,possible,best=run_grid(c)
            fts=[feature(c,p,l) for p,l in [(strong,"nominal"),(possible,"scenario_union")] if p]
            features.extend(fts)
            traced=clip_trace(c,possible) if c[0] in TRACES else []
            if traced:
                features.append(feature(c,traced,"aerial_trace_intersection"))
            if c[0] in TRACES:
                tx,ty,lines=TRACES[c[0]]
                features.append({"type":"Feature","geometry":{"type":"MultiLineString","coordinates":[[ll(x,y,tx,ty) for x,y in line] for line in lines]},"properties":{"case":c[0],"kind":"aerial_trace","access":"unverified","attribution":"GSI seamlessphoto"}})
            tb=[round(x,7) for ax in zip(*(shift(*c[3],n,e) for n,e in traced)) for x in [min(ax),max(ax)]]
            bounds=list(zip(*(shift(*c[3],n,e) for n,e in possible)))
            ext=[round(x,7) for ax in bounds for x in [min(ax),max(ax)]]
            w.writerow([c[0],c[-2],c[6],len(strong),len(possible),*(round(x,7) for x in best[2:4]),round(best[-1],6),round(best[-3],6),*ext,*([""]*(4-len(ext))),len(traced),*tb,*([""]*(4-len(tb)))])
    # Use the nominal/sensitivity regions as sampled cell polygons, not a continuous certainty claim.
    (out/"viewing_corridors.geojson").write_text(json.dumps({"type":"FeatureCollection","features":features},separators=(",",":"))+"\n")
    print("Forecast anchor minimum",dt,round(score,6))

if __name__ == "__main__":
    main(Path(sys.argv[1]))
