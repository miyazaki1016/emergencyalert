"""Topocentric point-model cross-check; no claim of exact shutter position."""
from datetime import datetime,timedelta
from pathlib import Path
import sys

from ridge import a,write
from scenic_round3_calc import calculate
from multi_contact import search

# Approximate platform-area point from GSI imagery; hill elevation is published.
VIEW=(35.42495,133.32446,91.6)
TARGET=(35+22/60+16/3600,133+32/60+46/3600,1729.0)


def run():
    for label,when in [("observed_day_reference","2026-02-21T07:15:00+09:00"),
                       ("2027_spring_reference","2027-02-20T07:15:00+09:00"),
                       ("2027_autumn_reference","2027-10-22T06:30:00+09:00")]:
        base=datetime.fromisoformat(when)
        for day in (range(-2,3) if label!="observed_day_reference" else (0,)):
            epoch=base+timedelta(days=day)
            def f(t):
                r=calculate(label,VIEW,TARGET,epoch+timedelta(seconds=t),a.Body.Sun)
                return r[-1]-r[-3]
            windows,_,_=search(f,-900,900,0.012)
            ref=calculate(label,VIEW,TARGET,epoch,a.Body.Sun)
            for s,e,state in windows or [(None,None,"none_in_model")]:
                a0=(epoch+timedelta(seconds=s)).isoformat(timespec="seconds") if s is not None else ""
                a1=(epoch+timedelta(seconds=e)).isoformat(timespec="seconds") if e is not None else ""
                yield [label,day,epoch.isoformat(),round(ref[-8],5),round(ref[-7],5),round(f(0),5),a0,a1,state]


if __name__=="__main__":
    write(Path(sys.argv[1]),["case","day_offset","reference_jst","az_deg","target_el_deg","reference_margin_deg","first_jst","last_jst","status"],run())
