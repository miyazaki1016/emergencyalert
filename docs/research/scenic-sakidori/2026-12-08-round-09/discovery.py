"""Year-long screening of public facility anchors; geometric models only."""
import csv
from pathlib import Path
import sys

from multi_contact import search

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
sys.path.insert(0,str(ROOT/"2026-12-08-round-06"))
from annual_scan import a,scan,iso,BASE_TIME
from scenic_round3_calc import angles,gap
import math


def run():
    with (HERE/"discovery_inputs.csv").open() as stream:
        for r in csv.DictReader(stream):
            o=tuple(float(r[f"o{k}"]) for k in ("lat","lon","h"))
            target=tuple(float(r[f"t{k}"]) for k in ("lat","lon","h"))
            az,el=angles(o,target)
            observer=a.Observer(*o)
            for body in (a.Body.Sun,a.Body.Moon):
                found,_,_=scan(o,target,body,1800)
                def margin(t):
                    time=BASE_TIME.AddDays(t/86400)
                    eq=a.Equator(body,time,observer,True,True)
                    pos=a.Horizon(time,observer,eq.ra,eq.dec,a.Refraction.Normal)
                    radius=math.degrees(math.asin((695700 if body==a.Body.Sun else 1737.4)/(149597870.7*eq.dist)))
                    return gap(az,el,pos.azimuth,pos.altitude)-radius
                if not found:
                    yield [r["id"],body.name,"","","","none_on_coarse_model"]
                for event in found:
                    windows,_,_=search(margin,max(0,event[0]-15),min(365*86400,event[-1]+15),0.012)
                    for first,last,state in windows:
                        yield [r["id"],body.name,iso(round(first,3)),iso(round(last,3)),round(last-first,3),state]


if __name__=="__main__":
    with Path(sys.argv[1]).open("w") as stream:
        w=csv.writer(stream,lineterminator="\n")
        w.writerow(["id","body","first_jst_model","last_jst_model","width_s","status"])
        w.writerows(run())
