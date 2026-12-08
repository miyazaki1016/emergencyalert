import csv,math,sys
from datetime import timedelta
from pathlib import Path
from scenic_r5_timing import DATE,FUJI,a,calculate,interval

def main(directory):
    with (directory/"takasu_park_dem.csv").open() as f: path=list(csv.DictReader(f))
    windows=[[],[],[]]
    header=["sample","ground_m","camera_height_MSL_m","target_az_deg","target_el_deg",
            "obstacle_top_at_50m_MSL_m","obstacle_top_at_100m_MSL_m","obstacle_top_at_250m_MSL_m"]
    header += [f"{mode}_{field}" for mode in ("nominal","some","all") for field in ("first","last","span_sec","samples")]
    with (directory/"takasu_refined_windows.csv").open("w",newline="") as f:
        w=csv.writer(f,lineterminator="\n");w.writerow(header)
        for item in path:
            times=[[],[],[]]
            lat,lon,z=map(float,(item["lat"],item["lon"],item["ground_m"]))
            for second in range(-240,241,5):
                t=DATE+timedelta(seconds=second)
                rows=[calculate("takasu",(lat,lon,z+h),FUJI,t,a.Body.Sun) for h in (1.2,1.6,2.0)]
                mid=rows[1]
                radius=mid[-3]; gaps=[n for r in rows for n in r[-2:]]
                test=(mid[-1]<=radius,min(gaps)<=radius,max(gaps)<=radius)
                for passed,l in zip(test,times):
                    if passed:l.append(t)
            h=z+1.6
            az,el=mid[8:10]
            tops=[h+d*math.tan(math.radians(el)) for d in (50,100,250)]
            w.writerow([item["sample"],z,round(h,2),round(az,6),round(el,6),*(round(x,2) for x in tops),*[v for t in times for v in interval(t)]])
            for dest,source in zip(windows,times):dest.extend(source)
    print([interval(w) for w in windows])
if __name__=="__main__":main(Path(sys.argv[1]))
