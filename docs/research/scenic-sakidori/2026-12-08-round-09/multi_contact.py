"""Research only. Sign enclosures require a valid Lipschitz bound."""
from pathlib import Path
import sys

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"2026-12-08-round-08"))
from contact import minimum,boundary


def search(function, start, stop, slope_bound, resolution=0.02, epsilon=1e-10):
    if not start<stop or min(slope_bound,resolution,epsilon)<=0:
        raise ValueError("invalid domain or tolerance")
    cache={}
    def f(t):
        if t not in cache:
            cache[t]=function(t)
        return cache[t]

    leaves=[]
    def visit(a,b):
        fa,fb=f(a),f(b)
        radius=slope_bound*(b-a)/2
        if min(fa,fb)>radius+epsilon:
            return
        if max(fa,fb)<-radius-epsilon:
            return
        if b-a<=resolution:
            leaves.append((a,b))
            return
        mid=(a+b)/2
        visit(a,mid)
        visit(mid,b)
    visit(start,stop)

    # Optimize each unresolved leaf; there is no single minimizer for a cluster.
    brackets=[]
    for left,right in leaves:
        mid=(left+right)/2
        if f(mid)<=min(f(left),f(right)) and min(f(left),f(right))>=-epsilon:
            brackets.append((left,right))
    pre=sorted(cache)
    for left,mid,right in zip(pre,pre[1:],pre[2:]):
        if (right-left<=2*resolution and -epsilon<=f(mid)<=min(f(left),f(right))
                and (f(mid)<f(left) or f(mid)<f(right))):
            brackets.append((left,right))
    for left,right in brackets:
        t=minimum(f,left,right)
        f(t)

    xs=sorted(cache)
    windows=[]
    inside=None
    for i,t in enumerate(xs):
        negative=f(t)<-epsilon
        if negative and inside is None:
            inside=start if i==0 else boundary(f,xs[i-1],t) if f(xs[i-1])>0 else xs[i-1]
        if inside is not None and (not negative or i==len(xs)-1):
            end= t if negative or f(t)<=0 else boundary(f,t,xs[i-1])
            windows.append((inside,end,"interval"))
            inside=None
    # Separate zero-duration or numerically indistinguishable local approaches.
    possible=[]
    for i,t in enumerate(xs):
        if abs(f(t))>epsilon or any(a-resolution<=t<=b+resolution for a,b,_ in windows):
            continue
        if i and f(t)>f(xs[i-1]) or i+1<len(xs) and f(t)>f(xs[i+1]):
            continue
        if possible and t-possible[-1]<=resolution:
            if abs(f(t))<abs(f(possible[-1])):
                possible[-1]=t
        else:
            possible.append(t)
    windows.extend((t,t,"tangent_candidate") for t in possible)
    return sorted(windows),len(cache),len(leaves)
