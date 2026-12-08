"""Replay artificial-duration and real-landmark geometry experiments."""
import math
from pathlib import Path
import sys
from time import perf_counter

from contact import contacts,minimum

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
sys.path.insert(0,str(ROOT/"2026-12-08-round-07"))
from grazing import OBSERVER, TIMES, position
from validate_r7 import a,angles,gap,dicts,write

DURATIONS=(0,0.5,1.5,5,30,180)


def sample(f,start,end,step):
    matches=[]
    for i in range(round((end-start)/step)+1):
        t=start+i*step
        if f(t)<=0:
            matches.append(t)
    return matches


def artificial():
    output=[]
    performance=[]
    for name, date in TIMES.items():
        body=getattr(a.Body,name)
        epoch=a.Time.Parse(date)
        az,el,r=position(body,epoch)
        for phase in (0.0,2.5):
            for duration in (*DURATIONS,-1):
                # Phase shifts the grid relative to a smooth synthetic touch.
                # The window centre and exact width are known analytically.
                velocity=0.004
                impact=r if duration==0 else r+0.0001 if duration<0 else math.sqrt(r*r-(velocity*duration/2)**2) if velocity*duration/2<r else 0
                scale=velocity if duration<=30 else 2*math.sqrt(r*r-(0.6*r)**2)/duration
                if duration>30:
                    impact=0.6*r
                def f(t):
                    return math.hypot(scale*(t-phase),impact)-r
                before=perf_counter()
                fixed=sample(f,-120,120,5)
                mid=perf_counter()
                found, evaluations=contacts(f,-120,120,0.006)
                adaptive=perf_counter()
                reference=sample(f,-120,120,0.01)
                after=perf_counter()
                first,last,state=found[0] if found else (None,None,"none")
                expected=duration>=0
                assert bool(reference)==expected
                output.append([name,"analytic",phase,duration,int(expected),int(bool(fixed)),int(bool(found)),state,evaluations,len(reference),
                               "" if first is None else round(first-(phase-duration/2),6),
                               "" if last is None else round(last-(phase+duration/2),6)])
                performance.append([name,"analytic",phase,duration,49,evaluations,24001,
                                    round(mid-before,7),round(adaptive-mid,7),round(after-adaptive,7)])

        # An artificial aim near an actual apparent ephemeris. Offset each
        # function vertically so its minimum has a known sign or tangency.
        az2,el2,_=position(body,epoch.AddDays(1/86400))
        co=math.cos(math.radians(el))
        vx=((az2-az+180)%360-180)*co
        vy=el2-el
        speed=math.hypot(vx,vy)
        aim=(az-vy/speed*r/co,el+vx/speed*r)
        def raw(t):
            x,y,radius=position(body,epoch.AddDays(t/86400))
            return gap(*aim,x,y)-radius
        center=minimum(raw,-30,30)
        floor=raw(center)
        for duration in (0,0.5,1.5,5,30):
            threshold=(raw(center-duration/2)+raw(center+duration/2))/2 if duration else floor
            def f(t): return raw(t)-threshold
            before=perf_counter()
            fixed=sample(f,center-62.5,center+62.5,5)
            mid=perf_counter()
            found,evaluations=contacts(f,center-62.5,center+62.5,0.012)
            adaptive=perf_counter()
            # The injected tangent uses the independent local minimizer output.
            den=sample(f,center-62.5,center+62.5,0.01)
            after=perf_counter()
            first,last,state=found[0] if found else (None,None,"none")
            output.append([name,"ephemeris_synthetic",2.5,duration,1,int(bool(fixed)),int(bool(found)),state,evaluations,len(den),
                           "" if first is None else round(first-min(den),6),"" if last is None else round(last-max(den),6)])
            performance.append([name,"ephemeris_synthetic",2.5,duration,26,evaluations,12501,
                                round(mid-before,7),round(adaptive-mid,7),round(after-adaptive,7)])
    return output,performance


def physical():
    result=[]
    points=dicts(ROOT/"2026-12-08-round-05"/"takasu_park_dem.csv")
    cases=[("takasu_february","Sun","2027-02-18T08:14:45Z",points,(35.360833,138.7275,3776)),
           ("takasu_october","Sun","2027-10-24T07:45:05Z",points,(35.360833,138.7275,3776)),
           ("takasu_moon_daytime","Moon","2027-10-28T06:30:35Z",points[:1],(35.360833,138.7275,3776)),
           ("tobishima_port_proxy","Sun","2027-10-13T21:06:00Z",[{"sample":"port_proxy","lat":"39.1848","lon":"139.5467","ground_m":"2.4"}],(39.099444,140.048889,2236))]
    for label,name,when,views,target in cases:
        for row in views:
            view=(float(row["lat"]),float(row["lon"]),float(row["ground_m"])+1.6)
            observer=a.Observer(*view)
            epoch=a.Time.Parse(when)
            aim=angles(view,target)
            def f(t):
                ts=epoch.AddDays(t/86400)
                body=getattr(a.Body,name)
                eq=a.Equator(body,ts,observer,True,True)
                sky=a.Horizon(ts,observer,eq.ra,eq.dec,a.Refraction.Normal)
                radius=math.degrees(math.asin((695700 if name=="Sun" else 1737.4)/(149597870.7*eq.dist)))
                return gap(*aim,sky.azimuth,sky.altitude)-radius
            windows,count=contacts(f,-240,240,0.012)
            for first,last,status in windows:
                reference=sample(f,-240,240,0.05) if row["sample"] in ("1","port_proxy") else []
                result.append([label,row["sample"],when,round(first,4),round(last,4),round(last-first,4),status,count,
                               round(first-reference[0],5) if reference else "",round(last-reference[-1],5) if reference else ""])
    return result


if __name__=="__main__":
    out=Path(sys.argv[1])
    out.mkdir(parents=True,exist_ok=True)
    examples,performance=artificial()
    write(out/"synthetic.csv",["body","model","phase_s","nominal_span_s","reference_detected","fixed_detected","adaptive_detected","state","evals","dense_hits","start_delta_s","end_delta_s"],examples)
    write(out/"timing.csv",["body","model","phase_s","span_s","fixed_evals","adaptive_evals","reference_evals","fixed_seconds","adaptive_seconds","reference_seconds"],performance)
    write(out/"field_windows.csv",["case","view","center_utc","first_offset_s","last_offset_s","duration_s","status","evaluations","dense_start_delta_s","dense_end_delta_s"],physical())
