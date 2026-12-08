"""Check public simulation coordinates against 2027 geometry."""
from datetime import datetime,timedelta,timezone
from pathlib import Path
import sys

from contact import contacts, minimum
from experiment import HERE,a,dicts,write
from scenic_round3_calc import calculate

TARGET=(35.360833,138.7275,3776)
JST=timezone(timedelta(hours=9))

def dms(row,prefix):
    deg,minute,second=(float(row[prefix+"_"+k]) for k in ("deg","min","sec"))
    return deg+minute/60+second/3600

def run():
    for row in dicts(HERE/"matsuda_inputs.csv"):
        observer=dms(row,"lat"),dms(row,"lon"),float(row["ground_m"])+1.6
        for suffix in ("a","b"):
            epoch=datetime.fromisoformat("2027-"+row["month_day_"+suffix]+"T"+row["jst_"+suffix]).replace(tzinfo=JST)
            for day in range(-14,15):
                t0=epoch+timedelta(days=day)
                def f(seconds):
                    out=calculate(row["id"],observer,TARGET,t0+timedelta(seconds=seconds),a.Body.Sun)
                    return out[-1]-out[-3]
                events,_=contacts(f,-2700,2700,0.012)
                best=minimum(f,-2700,2700)
                margin=round(f(best),6)
                if events:
                    for first,last,status in events:
                        iso=lambda x:(t0+timedelta(seconds=round(x,3))).isoformat(timespec="milliseconds")
                        yield [row["id"],round(observer[0],8),round(observer[1],8),observer[2],epoch.isoformat(),day,iso(first),iso(last),status,margin]
                else:
                    yield [row["id"],round(observer[0],8),round(observer[1],8),observer[2],epoch.isoformat(),day,"","","none_in_test_range",margin]

if __name__=="__main__":
    write(Path(sys.argv[1]),["id","lat_dms_decimal","lon_dms_decimal","observer_height_model_m",
         "reference_calendar_in_2027","date_offset","first_jst_model","last_jst_model","status","min_gap_minus_disk_radius_deg"],run())
