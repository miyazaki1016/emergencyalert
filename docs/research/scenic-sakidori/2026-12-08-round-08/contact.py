"""Research interval screening and local root refinement."""
import math


def minimum(f, left, right, tolerance=1e-5):
    ratio=(math.sqrt(5)-1)/2
    x=right-ratio*(right-left)
    y=left+ratio*(right-left)
    fx,fy=f(x),f(y)
    while right-left>tolerance:
        if fx<fy:
            right,y,fy=y,x,fx
            x=right-ratio*(right-left)
            fx=f(x)
        else:
            left,x,fx=x,y,fy
            y=left+ratio*(right-left)
            fy=f(y)
    return min((left,x,y,right),key=f)


def boundary(f, outside, inside):
    while abs(outside-inside)>1e-5:
        mid=(inside+outside)/2
        if f(mid)<=0:
            inside=mid
        else:
            outside=mid
    return (outside+inside)/2


def contacts(function, begin, end, speed, leaf=2.0, epsilon=1e-10):
    """Assume speed bounds variation, and one minimum per retained local cluster."""
    cache={}
    def f(t):
        if t not in cache:
            cache[t]=function(t)
        return cache[t]

    def partition(left,right):
        a,b=f(left),f(right)
        radius=speed*(right-left)/2
        if min(a,b)>radius+epsilon:
            return
        if right-left<=leaf or max(a,b)<-radius:
            yield left,right
        else:
            mid=(left+right)/2
            yield from partition(left,mid)
            yield from partition(mid,right)

    clusters=[]
    for left,right in partition(begin,end):
        if clusters and clusters[-1][1]==left:
            clusters[-1]=(clusters[-1][0],right)
        else:
            clusters.append((left,right))
    windows=[]
    for left,right in clusters:
        t=minimum(f,left,right)
        if f(t)>epsilon:
            continue
        if f(t)>=-epsilon:
            windows.append((t,t,"tangent_within_tolerance"))
        else:
            first=left if f(left)<=0 else boundary(f,left,t)
            last=right if f(right)<=0 else boundary(f,right,t)
            windows.append((first,last,"interval"))
    return windows,len(cache)
