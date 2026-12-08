import csv, hashlib, math, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/"2026-12-08-round-03"))
from scenic_round3_calc import angles
T=(35.360833,138.7275,3776)
# Three cross-section anchors on the interior route studied in round five.
def pos(lat,lon):
    n=2**14; x=(lon+180)/360*n
    y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
    return int(x),int(y),int((x%1)*256),int((y%1)*256)
def fetch(tile, cache):
    x,y=tile; p=cache/f"{x}_{y}.txt"
    u=f"https://cyberjapandata.gsi.go.jp/xyz/dem/14/{x}/{y}.txt"
    try:
        if not p.exists():
            with urllib.request.urlopen(u,timeout=10) as r: b=r.read()
            if len(b.splitlines())!=256: return tile,(u,None,None)
            p.write_bytes(b)
        else: b=p.read_bytes()
        return tile,(u,hashlib.sha256(b).hexdigest(),[l.split(",") for l in b.decode().splitlines()])
    except Exception:
        return tile,(u,None,None)

def main(out,timing):
    out.mkdir(parents=True,exist_ok=True)
    cache=Path("/tmp/scenic-r5-dem-cache");cache.mkdir(exist_ok=True)
    with timing.open() as f: path=list(csv.DictReader(f))
    source=[path[0],path[len(path)//2],path[-1]]
    # Equirectangular offsets used only to choose sample spacing along the short ray.
    entries=[]
    for row in source:
        a,b=float(row["lat"]),float(row["lon"])
        length=111132*math.hypot(T[0]-a,(T[1]-b)*math.cos(math.radians((T[0]+a)/2)))
        ds=list(range(30,501,20))+list(range(550,int(length)-2000,250))
        for d in ds:
            f=d/length
            lat=a+(T[0]-a)*f; lon=b+(T[1]-b)*f
            entries.append((row["sample"],a,b,d,lat,lon,pos(lat,lon)))
    with ThreadPoolExecutor(max_workers=6) as ex: tiles=dict(ex.map(lambda t:fetch(t,cache),sorted(set(p[-1][:2] for p in entries))))
    with (out/"dem_tile_manifest.csv").open("w",newline="") as f:
        w=csv.writer(f,lineterminator="\n");w.writerow(["url","sha256","retrieval"])
        for u,h,_ in tiles.values(): w.writerow([u,h or "", "success" if h else "unavailable"])
    grouped={}
    for ident,olat,olon,d,lat,lon,(x,y,px,py) in entries:
        _,_,tile=tiles[(x,y)]
        value=None if tile is None else tile[py][px]
        bucket="0-500m" if d<=500 else ("0.55-5km" if d<5000 else "5km-to-2km-before-summit")
        g=grouped.setdefault((ident,bucket),[0,0,None])
        g[0]+=1
        if value in (None,"e"):g[1]+=1;continue
        elev=float(value)
        ang=angles((olat,olon,5),(lat,lon,elev))[1]
        item=(ang,d,lat,lon,elev)
        if g[2] is None or item>g[2]:g[2]=item
    with (out/"terrain_screen.csv").open("w",newline="") as f:
        w=csv.writer(f,lineterminator="\n");w.writerow(["path_sample","range","attempted","missing","max_terrain_el_deg","distance_m","lat","lon","terrain_m"])
        for (ident,b), (n,m,result) in grouped.items():w.writerow([ident,b,n,m,*([round(v,7) for v in result] if result else [""]*5)])
if __name__=="__main__":
    main(Path(sys.argv[1]),Path(sys.argv[2]))
