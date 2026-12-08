import astronomy as a
import csv, sys, math
from datetime import datetime, timedelta, timezone
from pathlib import Path
rad=math.pi/180
def ecef(lat, lon, height):
    p,l=lat*rad,lon*rad
    n=6378137/math.sqrt(1-0.00669437999014*math.sin(p)**2)
    return ((n+height)*math.cos(p)*math.cos(l),(n+height)*math.cos(p)*math.sin(l),(n*(1-0.00669437999014)+height)*math.sin(p))
def angles(observer,target):
    p,l=observer[0]*rad,observer[1]*rad
    x,y,z=[v-u for u,v in zip(ecef(*observer),ecef(*target))]
    east=-x*math.sin(l)+y*math.cos(l)
    north=-math.sin(p)*(x*math.cos(l)+y*math.sin(l))+z*math.cos(p)
    up=math.cos(p)*(x*math.cos(l)+y*math.sin(l))+z*math.sin(p)
    return math.degrees(math.atan2(east,north))%360,math.degrees(math.atan2(up,math.hypot(east,north)))
def gap(a1,h1,a2,h2):
    a1,h1,a2,h2=[x*rad for x in [a1,h1,a2,h2]]
    s=math.sin((h1-h2)/2)**2+math.cos(h1)*math.cos(h2)*math.sin((a1-a2)/2)**2
    return 2*math.degrees(math.asin(math.sqrt(min(1,max(0,s)))))
def calculate(case,obs,target,when,body):
    ut=when.astimezone(timezone.utc).isoformat().replace('+00:00','Z')
    time=a.Time.Parse(ut)
    o=a.Observer(*obs)
    eq=a.Equator(body,time,o,True,True)
    geometric=a.Horizon(time,o,eq.ra,eq.dec,a.Refraction.Airless)
    apparent=a.Horizon(time,o,eq.ra,eq.dec,a.Refraction.Normal)
    radius=math.degrees(math.asin((695700 if body==a.Body.Sun else 1737.4)/(149597870.7*eq.dist)))
    az,el=angles(obs,target)
    return [case,when.isoformat(),*obs,*target,az,el,geometric.azimuth,geometric.altitude,apparent.altitude,radius,gap(az,el,geometric.azimuth,geometric.altitude),gap(az,el,apparent.azimuth,apparent.altitude)]
def read_case(c):
    pt=lambda prefix: tuple(float(c[prefix+k]) for k in ('lat','lon','h'))
    start=datetime.fromisoformat(c['start'])
    end=datetime.fromisoformat(c['end'])
    step=int(c['step_sec'])
    body=getattr(a.Body,c['body'])
    for dt in range(0,int((end-start).total_seconds())+1,step):
        yield calculate(c['case'],pt('o'),pt('t'),start+timedelta(seconds=dt),body)
def main():
    fields=['case','JST','olat','olon','oh','tlat','tlon','th','target_az','target_el','body_az','body_true_el','body_apparent_el','disk_radius','true_gap','apparent_gap']
    w=csv.writer(sys.stdout,lineterminator='\n')
    w.writerow(fields)
    with Path(sys.argv[1]).open() as f:
        for case in csv.DictReader(f):
            results=list(read_case(case))
            for row in dict.fromkeys(tuple(x) for x in [results[len(results)//2], min(results,key=lambda r:r[-1])]):
                w.writerow([round(v,6) if isinstance(v,float) else v for v in row])
if __name__=='__main__': main()
