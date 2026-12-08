"""GSI elevation raster to an approximate local Fuji skyline; research only."""
import csv
from datetime import datetime,timedelta,timezone
import hashlib
import math
from pathlib import Path
import sys

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
sys.path.insert(0,str(ROOT/"2026-12-08-round-09"))
sys.path.insert(0,str(ROOT/"2026-12-08-round-03"))
from multi_contact import minimum
from scenic_round3_calc import a,angles,gap
from matsuda_sensitivity import TARGET,dms,JST

BIN=0.05


def raster(directory):
    points=[]
    manifest=[]
    for path in sorted(directory.glob("*.txt")):
        x,y=map(int,path.stem.split("_"))
        content=path.read_bytes()
        manifest.append([x,y,hashlib.sha256(content).hexdigest(),len(content)])
        rows=content.decode().splitlines()
        if len(rows)!=256:
            raise ValueError(path)
        for j,row in enumerate(rows):
            values=row.split(",")
            if len(values)!=256:
                raise ValueError(path)
            lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(y+(j+0.5)/256)/16384))))
            for i,v in enumerate(values):
                lon=(x+(i+0.5)/256)/16384*360-180
                if v!="e" and v!="" and float(v)>2300:
                    if math.hypot((lat-TARGET[0])*111132,(lon-TARGET[1])*90730)<3000:
                        points.append((lat,lon,float(v)))
    return points,manifest


def write(out,header,rows):
    with out.open("w") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)


def profiles(directory,out):
    points,manifest=raster(directory)
    assert len(manifest)==9 and points
    write(out/"dem_manifest.csv",["x","y","sha256","bytes"],manifest)
    outputs=[]
    for r in inputs():
        observer=view(r)
        center,_=angles(observer,TARGET)
        bins={}
        for point in points:
            az,el=angles(observer,point)
            delta=(az-center+180)%360-180
            if abs(delta)<=1.8:
                key=round(delta/BIN)
                if key not in bins or el>bins[key][1]:
                    bins[key]=(delta,el,*point)
        outputs.extend([r["id"],k,*[round(v,8) for v in bins[k]]] for k in sorted(bins))
    write(out/"ridge_profile.csv",["id","bin","az_offset_deg","el_deg","lat","lon","h_dem_m"],outputs)


def inputs():
    with (ROOT/"2026-12-08-round-08"/"matsuda_inputs.csv").open() as f:
        return list(csv.DictReader(f))


def view(row):
    return dms(row,"lat"),dms(row,"lon"),float(row["ground_m"])+1.6


def segment_distance(x,y,p,q):
    u,v=q[0]-p[0],q[1]-p[1]
    s=max(0,min(1,((x-p[0])*u+(y-p[1])*v)/(u*u+v*v))) if u or v else 0
    return math.hypot(x-p[0]-s*u,y-p[1]-s*v)


def compare(profile_path,out):
    with profile_path.open() as f:
        data=list(csv.DictReader(f))
    result=[]
    for r in inputs():
        observer=view(r)
        az,el=angles(observer,TARGET)
        o=a.Observer(*observer)
        scale=math.cos(math.radians(el))
        selected=[(int(z["bin"]),float(z["az_offset_deg"])*scale,float(z["el_deg"]))
                  for z in data if z["id"]==r["id"]]
        segments=[(p[1:],q[1:]) for p,q in zip(selected,selected[1:]) if q[0]==p[0]+1]
        for season in ("a","b"):
            local=datetime.fromisoformat("2027-"+r["month_day_"+season]+"T"+r["jst_"+season]).replace(tzinfo=JST)
            base=a.Time.Parse(local.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
            for day in range(-14,15):
                epoch=base.AddDays(day)
                cache={}
                def sun(t):
                    if t not in cache:
                        dt=epoch.AddDays(t/86400)
                        eq=a.Equator(a.Body.Sun,dt,o,True,True)
                        sky=a.Horizon(dt,o,eq.ra,eq.dec,a.Refraction.Normal)
                        radius=math.degrees(math.asin(695700/(149597870.7*eq.dist)))
                        cache[t]=(sky.azimuth,sky.altitude,radius)
                    return cache[t]
                def point(t):
                    x,y,radius=sun(t)
                    return gap(az,el,x,y)-radius
                def ridge(t):
                    x,y,radius=sun(t)
                    x=((x-az+180)%360-180)*scale
                    return min(segment_distance(x,y,p,q) for p,q in segments)-radius
                sample=list(range(-2700,2701,30))
                def best(f):
                    v=[f(t) for t in sample]
                    pairs=[(v[0],sample[0]),(v[-1],sample[-1])]
                    for i in range(1,len(v)-1):
                        if v[i]<=min(v[i-1],v[i+1]):
                            t=minimum(f,sample[i-1],sample[i+1],0.05)
                            pairs.append((f(t),t))
                    return min(pairs)
                p,pt=best(point)
                g,gt=best(ridge)
                result.append([r["id"],season,day,len(segments),round(p,6),round(g,6),round(pt,2),round(gt,2)])
    write(out/"ridge_compare.csv",["id","season","day_offset","segments","point_margin_deg","ridge_margin_deg","point_offset_s","ridge_offset_s"],result)


if __name__=="__main__":
    output=Path(sys.argv[2])
    output.mkdir(parents=True,exist_ok=True)
    if sys.argv[1]=="profile":
        compare(Path(sys.argv[3]),output)
    else:
        profiles(Path(sys.argv[1]),output)
        compare(output/"ridge_profile.csv",output)
