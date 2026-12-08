"""Analytic truth plus independent 1 ms reference; synthetic Sun/Moon scales."""
import csv
import math
from pathlib import Path
import sys
from time import perf_counter

from multi_contact import search
from contact import contacts

CASES=[
 ("separated",[(8.123,1.0),(29.789,1.5)]),
 ("neighbors",[(13.131,0.13),(13.493,0.16),(13.801,0.12)]),
 ("short",[(21.417,0.024),(32.371,0.16)]),
 ("boundary",[(0,0),(40,0)]),
 ("clipped",[(0,0.55),(40,0.43)]),
 ("tangencies",[(11.137,0),(11.691,0),(24.491,0.17)]),
 ("near_miss",[(19.133,-0.17),(23.105,-0.25)]),
 ("mixed",[(9.982,0.24),(10.251,0),(10.471,0.12),(25.651,-0.22)]),
]


def rows():
    for body,speed in (("Sun",0.0041),("Moon",0.0038)):
        radius=0.27
        for label,features in CASES:
            def f(x):
                return min(math.hypot(speed*(x-c),math.hypot(radius,speed*w) if w<0
                                      else math.sqrt(radius*radius-(speed*w)**2))-radius for c,w in features)
            truth=[(max(0,c-w),min(40,c+w)) for c,w in features if w>=0]
            before=perf_counter()
            dense=[i/1000 for i in range(40001) if f(i/1000)<-1e-10]
            middle=perf_counter()
            new,calls,unresolved=search(f,0,40,speed)
            end=perf_counter()
            old,old_calls=contacts(f,0,40,speed)
            matches=set()
            false=0
            worst=0.0
            for a,b,_ in new:
                options=[(max(abs(a-c),abs(b-d)),i) for i,(c,d) in enumerate(truth) if i not in matches]
                error,index=min(options,default=(math.inf,-1))
                if error<0.02:
                    matches.add(index)
                    worst=max(worst,error)
                else:
                    false+=1
            old_hits=sum(any(max(abs(a-c),abs(b-d))<0.02 for a,b,_ in old) for c,d in truth)
            yield [body,label,len(truth),len(new),len(truth)-len(matches),false,old_hits,calls,unresolved,
                   len(dense),round(worst,7),old_calls,round(end-middle,6),round(middle-before,6)]


if __name__=="__main__":
    with Path(sys.argv[1]).open("w") as stream:
        w=csv.writer(stream,lineterminator="\n")
        w.writerow(["body","case","truth","new","misses","false","old_hits","evaluations","ambiguous_leaves",
                    "dense_negative_samples","max_endpoint_error_s","old_evaluations","adaptive_s","dense_s"])
        w.writerows(rows())
