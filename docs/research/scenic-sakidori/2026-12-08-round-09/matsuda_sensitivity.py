"""One-factor sensitivity, no fitting to the published date."""
import csv
from datetime import datetime,timedelta,timezone
import math
from pathlib import Path
import sys

from multi_contact import minimum

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"2026-12-08-round-03"))
from scenic_round3_calc import a,angles,gap

TARGET=(35.360833,138.727500,3776)
JST=timezone(timedelta(hours=9))
SCENARIOS=["base","year_2000","year_2008","year_2012","year_2026","year_2028",
           "north_250m","south_250m","east_250m","west_250m","ground_up_10m","ground_down_10m",
           "summit_lat_minus_1arcsec","summit_height_minus_1m","shape_az_plus_0.3deg","shape_az_minus_0.3deg",
           "shape_el_plus_0.3deg","shape_el_minus_0.3deg","center_within_0.01deg","no_refraction","flat_earth"]


def dms(row,p):
    return sum(float(row[p+"_"+k])/n for k,n in zip(("deg","min","sec"),(1,60,3600)))


def evaluate(row,season,scenario):
    lat,lon=dms(row,"lat"),dms(row,"lon")
    target=TARGET
    height=float(row["ground_m"])+1.6
    north=250/111132
    east=250/(111320*math.cos(math.radians(lat)))
    if scenario=="north_250m":lat+=north
    if scenario=="south_250m":lat-=north
    if scenario=="east_250m":lon+=east
    if scenario=="west_250m":lon-=east
    if scenario=="ground_up_10m":height+=10
    if scenario=="ground_down_10m":height-=10
    if scenario=="summit_lat_minus_1arcsec":target=(target[0]-1/3600,*target[1:])
    if scenario=="summit_height_minus_1m":target=(*target[:2],target[2]-1)
    az,el=angles((lat,lon,height),target)
    if scenario=="flat_earth":
        meters=math.hypot((lat-target[0])*111132,(lon-target[1])*111320*math.cos(math.radians((lat+target[0])/2)))
        el=math.degrees(math.atan2(target[2]-height,meters))
    if scenario=="shape_az_plus_0.3deg":az+=0.3
    if scenario=="shape_az_minus_0.3deg":az-=0.3
    if scenario=="shape_el_plus_0.3deg":el+=0.3
    if scenario=="shape_el_minus_0.3deg":el-=0.3
    refraction=a.Refraction.Airless if scenario=="no_refraction" else a.Refraction.Normal
    year=int(scenario.split("_")[1]) if scenario.startswith("year_") else 2027
    center=datetime.fromisoformat(f"{year}-"+row["month_day_"+season]+"T"+row["jst_"+season]).replace(tzinfo=JST)
    reference=a.Time.Parse(center.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    observer=a.Observer(lat,lon,height)
    def margin(epoch,second):
        t=epoch.AddDays(second/86400)
        eq=a.Equator(a.Body.Sun,t,observer,True,True)
        sun=a.Horizon(t,observer,eq.ra,eq.dec,refraction)
        radius=0.01 if scenario=="center_within_0.01deg" else math.degrees(math.asin(695700/(149597870.7*eq.dist)))
        return gap(az,el,sun.azimuth,sun.altitude)-radius
    dates=[]
    for day in range(-14,15):
        epoch=reference.AddDays(day)
        f=lambda t: margin(epoch,t)
        sec=minimum(f,-2700,2700,0.02)
        dates.append((f(sec),day,sec))
    value,day,second=min(dates)
    match_days=[str(d) for v,d,_ in dates if v<=0]
    best=(center+timedelta(days=day,seconds=second)).isoformat(timespec="seconds")
    sunset=a.SearchRiseSet(a.Body.Sun,observer,a.Direction.Set,reference.AddDays(day-0.25),0.5)
    sunset_delta=round((sunset.ut-reference.ut-day)*86400-second,1) if sunset else ""
    return [row["id"],season,scenario,center.isoformat(),round(az,7),round(el,7),round(dates[14][0],6),day,
            " ".join(match_days),best,round(value,7),sunset_delta]


if __name__=="__main__":
    with (ROOT/"2026-12-08-round-08"/"matsuda_inputs.csv").open() as f:
        rows=list(csv.DictReader(f))
    with Path(sys.argv[1]).open("w") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(["id","season","scenario","published_month_day_time_in_test_year","aim_az_deg","aim_el_deg",
                    "published_day_best_margin_deg","best_day_offset","contact_day_offsets","best_jst","best_margin_deg",
                    "almanac_horizon_set_minus_peak_best_s"])
        for row in rows:
            for season in ("a","b"):
                for scenario in SCENARIOS:
                    w.writerow(evaluate(row,season,scenario))
