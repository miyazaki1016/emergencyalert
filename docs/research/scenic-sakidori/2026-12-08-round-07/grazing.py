"""Synthetic near-tangent disk tests at real ephemeris positions."""
# CSV output uses the shared deterministic writer.
import math
import sys

from validate_r7 import a, gap, write

OBSERVER = a.Observer(35.63232578, 139.92008328, 4.28)
TIMES = {"Sun":"2027-02-18T08:14:45Z","Moon":"2027-02-18T09:00:00Z"}


def position(body, t):
    eq = a.Equator(body,t,OBSERVER,True,True)
    sky = a.Horizon(t,OBSERVER,eq.ra,eq.dec,a.Refraction.Normal)
    radius = math.degrees(math.asin((695700 if body == a.Body.Sun else 1737.4)/(149597870.7*eq.dist)))
    return sky.azimuth,sky.altitude,radius


def run():
    results=[]
    for name, date in TIMES.items():
        body=getattr(a.Body,name)
        t=a.Time.Parse(date)
        az,el,r=position(body,t)
        az2,el2,_=position(body,t.AddDays(1/86400))
        cos_el=math.cos(math.radians(el))
        vx=((az2-az+180)%360-180)*cos_el
        vy=el2-el
        speed=math.hypot(vx,vy)
        for ratio in (0.9,0.999,0.99995,1.002):
            aim=(az-vy/speed*r*ratio/cos_el,el+vx/speed*r*ratio)
            for phase in (0,2.5):
                distances={}
                for i in range(-480,481):
                    second=i/4+phase
                    x,y,radius=position(body,t.AddDays(second/86400))
                    distances[second]=gap(*aim,x,y)-radius
                dense=[s for s,v in distances.items() if v<=0]
                five=[s for s in dense if (s-phase)%5==0]
                results.append([name,round(el,4),ratio,phase,len(dense),len(five),round(dense[-1]-dense[0],2) if dense else ""])
    return results


if __name__=="__main__":
    from pathlib import Path
    write(Path(sys.argv[1]),["body","body_altitude_deg","offset_as_radius_fraction","grid_phase_s","quarter_second_hits","five_second_hits","reference_span_s"],run())
