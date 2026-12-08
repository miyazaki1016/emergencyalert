"""Topocentric disk over a sampled Daisen skyline. Research only."""
import csv
from datetime import datetime,timedelta,timezone
import hashlib
import math
from pathlib import Path
import sys

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
sys.path.insert(0,str(ROOT/"2026-12-08-round-10"))
from ridge import a,angles,gap,segment_distance,write
from multi_contact import search
from yonago import TARGET,VIEW

# Three model anchors across the mapped platform vicinity. Not an access polygon.
VIEWS={"reference":VIEW,
       "northwest_10m":(VIEW[0]+0.000065,VIEW[1]-0.00008,VIEW[2]),
       "southeast_10m":(VIEW[0]-0.000065,VIEW[1]+0.00008,VIEW[2])}


def make_profile(folder,out):
    manifest=[]
    points=[]
    for tile in sorted(folder.glob("*.txt")):
        ix,iy=map(int,tile.stem.split("_"))
        raw=tile.read_bytes()
        rows=raw.decode().splitlines()
        if len(rows)!=256:
            raise ValueError(tile)
        manifest.append([ix,iy,hashlib.sha256(raw).hexdigest(),len(raw)])
        for j,row in enumerate(rows):
            lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(iy+(j+0.5)/256)/16384))))
            values=row.split(",")
            if len(values)!=256:
                raise ValueError(tile)
            for i,h in enumerate(values):
                if h in ("e","") or float(h)<900:
                    continue
                lon=(ix+(i+0.5)/256)/16384*360-180
                if math.hypot((lat-TARGET[0])*111132,(lon-TARGET[1])*90730)<=2800:
                    points.append((lat,lon,float(h)))
    assert len(manifest)==9 and points
    write(out/"dem_manifest.csv",["x","y","sha256","bytes"],manifest)
    records=[]
    for key,view in VIEWS.items():
        aim=angles(view,TARGET)[0]
        bins={}
        for p in points:
            az,el=angles(view,p)
            off=(az-aim+180)%360-180
            if abs(off)<=2:
                n=round(off/0.05)
                if n not in bins or el>bins[n][1]:
                    bins[n]=(off,el,*p)
        records.extend([key,n,*[round(v,8) for v in bins[n]]] for n in sorted(bins))
    write(out/"daisen_profile.csv",["view","bin","az_offset_deg","el_deg","lat","lon","elevation_m"],records)


def evaluate(profile,out):
    with profile.open() as f:
        rows=list(csv.DictReader(f))
    records=[]
    jst=timezone(timedelta(hours=9))
    seasons=[
        ("photo_2026_spring","2026-02-21T07:15:00+09:00",[0]),
        ("canceled_2026_autumn","2026-10-24T06:30:00+09:00",[0,1]),
        ("season_2027_spring","2027-02-20T07:15:00+09:00",range(-3,4)),
        ("season_2027_autumn","2027-10-22T06:30:00+09:00",range(-3,4)),
    ]
    for key,view in VIEWS.items():
        az,el=angles(view,TARGET)
        scale=math.cos(math.radians(el))
        observer=a.Observer(*view)
        pts=[(int(r["bin"]),float(r["az_offset_deg"])*scale,float(r["el_deg"]))
             for r in rows if r["view"]==key]
        edges=[(p[1:],q[1:]) for p,q in zip(pts,pts[1:]) if q[0]==p[0]+1]
        summit=[(p,q) for p,q in edges if max(abs(p[0]),abs(q[0]))<=0.35*scale]
        for label,date,days in seasons:
            base=datetime.fromisoformat(date)
            for day in days:
                epoch=base+timedelta(days=day)
                time=a.Time.Parse(epoch.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
                points={}
                def at(t):
                    if t not in points:
                        ts=time.AddDays(t/86400)
                        eq=a.Equator(a.Body.Sun,ts,observer,True,True)
                        sky=a.Horizon(ts,observer,eq.ra,eq.dec,a.Refraction.Normal)
                        radius=math.degrees(math.asin(695700/(149597870.7*eq.dist)))
                        points[t]=(sky.azimuth,sky.altitude,radius)
                    return points[t]
                for method,segments in (("summit_point",[]),("summit_ridge",summit),("local_ridge",edges)):
                    def margin(t):
                        x,y,r=at(t)
                        if not segments:
                            return gap(az,el,x,y)-r
                        x=((x-az+180)%360-180)*scale
                        return min(segment_distance(x,y,p,q) for p,q in segments)-r
                    if method!="summit_point" and not segments:
                        raise ValueError(method)
                    windows,_,_=search(margin,-1800,1800,0.012)
                    iso=lambda s:(epoch+timedelta(seconds=round(s,3))).astimezone(jst).isoformat(timespec="milliseconds")
                    for first,last,state in windows or [(None,None,"none")]:
                        records.append([key,label,day,method,iso(first) if first is not None else "",
                                        iso(last) if last is not None else "",state])
    write(out/"daisen_windows.csv",["view","case","day_offset","geometry","first_jst","last_jst","state"],records)


if __name__=="__main__":
    out=Path(sys.argv[2])
    out.mkdir(parents=True,exist_ok=True)
    if sys.argv[1]=="profile":
        evaluate(Path(sys.argv[3]),out)
    else:
        make_profile(Path(sys.argv[1]),out)
        evaluate(out/"daisen_profile.csv",out)
