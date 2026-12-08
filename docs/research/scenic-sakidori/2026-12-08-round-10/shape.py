"""Local angular-plane proof of concept for disk contacts and apertures."""
import math
from pathlib import Path
import sys

from ridge import segment_distance,write
from multi_contact import search


def rectangle(x,y,box):
    left,bottom,right,top=box
    dx=max(left-x,x-right,0)
    dy=max(bottom-y,y-top,0)
    if dx or dy:
        return math.hypot(dx,dy)
    return -min(x-left,right-x,y-bottom,top-y)


def simulate():
    # All dimensions and motion in this test are synthetic angular quantities.
    radius=0.055
    speed=0.012
    cases=[
        ("ridge","limb_touches_ridge",[(0,0.08),(0.16,0.14),(0.32,0.0),(0.48,0.15),(0.64,0.04)],0.16,0),
        ("castle","disk_overlaps_keep",[(0.12,0.0,0.44,0.17),(0.18,0.17,0.37,0.24)],0.20,0),
        ("tower","disk_overlaps_top",[(0.27,0.0,0.30,0.32),(0.22,0.12,0.35,0.20)],0.31,0),
        ("bridge","disk_overlaps_piers",[(0.16,0,0.19,0.3),(0.43,0,0.46,0.3)],0.12,0),
        ("torii","disk_inside_opening",[(0.16,0.03,0.44,0.26)],0.15,1),
        ("sea_cave","disk_inside_opening",[(0.17,0.05,0.43,0.23)],0.14,1),
    ]
    for name,kind,geometry,y,inside in cases:
        def margin(seconds):
            x=seconds*speed
            if name=="ridge":
                return min(segment_distance(x,y,p,q) for p,q in zip(geometry,geometry[1:]))-radius
            distances=[rectangle(x,y,box) for box in geometry]
            return distances[0]+radius if inside else min(distances)-radius
        windows,calls,leaves=search(margin,0,55,speed)
        reference=[]
        start=None
        step=0.001
        for index in range(55001):
            t=index*step
            if margin(t)<-1e-10 and start is None:
                start=t
            if start is not None and (margin(t)>=-1e-10 or index==55000):
                reference.append((start,t-step if margin(t)>=-1e-10 else t))
                start=None
        assert len(windows)==len(reference) and all(max(abs(a-c),abs(b-d))<0.002 for (a,b,_),(c,d) in zip(windows,reference))
        for (a,b,state),(c,d) in zip(windows,reference):
            yield [name,kind,round(a,6),round(b,6),state,round(c,6),round(d,6),calls,leaves]


if __name__=="__main__":
    write(Path(sys.argv[1]),["target","criterion","adaptive_first_s","adaptive_last_s","state","dense_first_s","dense_last_s","calls","leaves"],simulate())
