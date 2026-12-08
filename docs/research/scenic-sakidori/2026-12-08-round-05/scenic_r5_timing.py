import csv, sys, time, math
from datetime import datetime,timedelta
from pathlib import Path
root=Path(__file__).resolve().parents[1]
for r in ["03","04"]: sys.path.insert(0,str(root/("2026-12-08-round-"+r)))
from scenic_round3_calc import a,calculate
from round4_corridors import ll
DATE=datetime.fromisoformat("2027-02-18T17:15:00+09:00")
FUJI=(35.360833,138.7275,3776)
PARK=[(89,48),(81,67),(97,98),(130,124),(189,144),(218,143)]
def park_points():
    for (x,y),(u,v) in zip(PARK,PARK[1:]):
        n=math.ceil(math.hypot(u-x,v-y)*.97/5)
        for i in range(n):
            lon,lat=ll(x+(u-x)*i/n,y+(v-y)*i/n,116479,51635)
            yield round(lat,8),round(lon,8)
    lon,lat=ll(*PARK[-1],116479,51635)
    yield round(lat,8),round(lon,8)
def interval(times):
    if not times: return ["","","",0]
    return [min(times).isoformat(),max(times).isoformat(),int((max(times)-min(times)).total_seconds()),len(set(times))]
def park(out):
    fields=["sample","lat","lon"]+[f"{mode}_{field}" for mode in ("nominal","some","all") for field in ("first","last","span_sec","samples")]
    all_times=[[],[],[]]; begin=time.perf_counter(); count=0
    with (out/"takasu_path_windows.csv").open("w",newline="") as f:
        w=csv.writer(f,lineterminator="\n");w.writerow(fields)
        for i,(lat,lon) in enumerate(park_points(),1):
            time_lists=[[],[],[]]
            for seconds in range(-240,241,5):
                dt=DATE+timedelta(seconds=seconds)
                values=[calculate("takasu",(lat,lon,h),FUJI,dt,a.Body.Sun) for h in (3,5,8)]
                count+=3
                r=values[1][-3]; gaps=[x for v in values for x in v[-2:]]
                for result,times in zip([values[1][-1]<=r,min(gaps)<=r,max(gaps)<=r],time_lists):
                    if result:times.append(dt)
            w.writerow([i,lat,lon,*[x for times in time_lists for x in interval(times)]])
            for dst,src in zip(all_times,time_lists):dst.extend(src)
    print("park",i,count,round(time.perf_counter()-begin,3),[interval(t) for t in all_times])
def future(out):
    cases=[("tobishima_harbor",a.Body.Sun,(39.1848,139.5467,4),(39.099444,140.048889,2236),"2027-10-18T06:15:00+09:00"),
           ("hirai_math_anchor",a.Body.Moon,(35.71624,139.8486383,8),(35.71006,139.810689,638),"2027-02-01T00:00:00+09:00")]
    with (out/"non_fuji_screen.csv").open("w",newline="") as f:
        w=csv.writer(f,lineterminator="\n");w.writerow(["case","best_JST","gap_deg","radius_deg","samples","disc_matches"])
        for name,body,site,target,start in cases:
            begin=time.perf_counter()
            times=[datetime.fromisoformat(start)+timedelta(days=d,minutes=m) for d in range(-5,6) for m in (range(-25,26) if body==a.Body.Sun else range(0,1440,5))]
            rows=[calculate(name,site,target,t,body) for t in times]
            best=min(rows,key=lambda x:x[-1])
            w.writerow([name,best[1],round(best[-1],6),round(best[-3],6),len(rows),sum(x[-1]<=x[-3] for x in rows)])
            print("future",name,len(rows),round(time.perf_counter()-begin,3))
if __name__=="__main__":
    out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
    park(out);future(out)
