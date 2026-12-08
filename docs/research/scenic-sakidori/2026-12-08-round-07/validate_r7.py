"""Round 7 research replay. Astronomy Engine 2.1.19."""
import csv
from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys
from time import perf_counter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
R6 = ROOT / "2026-12-08-round-06"
R5 = ROOT / "2026-12-08-round-05"
R3 = ROOT / "2026-12-08-round-03"
sys.path.insert(0, str(R6))
from annual_scan import a, scan, observer_for, iso
from scenic_round3_calc import angles, calculate, gap

REPLAY = {"北海道", "関東", "中部"}


def dicts(path):
    with path.open() as stream:
        return list(csv.DictReader(stream))


def annual(out):
    results = []
    for r in dicts(R6 / "annual_inputs.csv"):
        if r["region"] not in REPLAY:
            continue
        target = tuple(float(r[k]) for k in ("lat", "lon", "height_m"))
        observer = observer_for(r["observer_rule"], *target[:2])
        for body in (a.Body.Sun, a.Body.Moon):
            start = perf_counter()
            reference, _, _ = scan(observer, target, body, 120)
            middle = perf_counter()
            coarse, samples, _ = scan(observer, target, body, 1800)
            finish = perf_counter()
            ref_set = {tuple(e) for e in reference}
            coarse_set = {tuple(e) for e in coarse}
            width = [e[-1] - e[0] for e in reference]
            results.append([r["region"],body.name,len(reference),len(coarse),len(ref_set-coarse_set),
                            len(coarse_set-ref_set),min(width,default=""),len(samples),round(middle-start,4),round(finish-middle,4)])
            print(r["region"],body.name,flush=True)
    write(out/"annual_precision.csv",["region","body","reference","coarse","missed_window","extra_window","min_span_s","coarse_evals","reference_s","coarse_s"],results)


def write(path, header, rows):
    with path.open("w") as stream:
        w=csv.writer(stream,lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)


def obs_point(row,prefix):
    return tuple(float(row[prefix+k]) for k in ("lat","lon","h"))


def photo(out):
    rows = []
    for r in dicts(R3 / "scenic_round3_inputs.csv"):
        if r["case"] == "hirai_mathematical_candidate":
            continue
        when = datetime.fromisoformat(r["start"])
        delta = datetime.fromisoformat(r["end"]) - when
        when += delta / 2
        observer = obs_point(r,"o")
        target = obs_point(r,"t")
        body = getattr(a.Body,r["body"])
        time = a.Time.Parse(when.astimezone(timezone.utc).isoformat().replace("+00:00", "Z"))
        o = a.Observer(*observer)
        geovector = a.RotateVector(a.Rotation_EQJ_EQD(time),a.GeoVector(body,time,True))
        geo = a.EquatorFromVector(geovector)
        geoh = a.Horizon(time,o,geo.ra,geo.dec,a.Refraction.Airless)
        nominal = calculate(r["case"],observer,target,when,body)
        az,el,sky_az,sky_el,apparent,radius,_,distance = nominal[-8:]
        for label, site, landmark, timestamp in (
            ("base",observer,target,when),
            ("time_plus30s",observer,target,when+timedelta(seconds=30)),
            ("view_lon_plus0.00025deg",(observer[0],observer[1]+0.00025,observer[2]),target,when),
            ("view_height_plus3m",(*observer[:2],observer[2]+3),target,when),
            ("target_height_plus10m",observer,(*target[:2],target[2]+10),when),
            ("target_lon_plus0.00025deg",observer,(target[0],target[1]+0.00025,target[2]),when),
        ):
            n=calculate(r["case"],site,landmark,timestamp,body)
            az,el,sky_az,sky_el,apparent,radius,_,distance=n[-8:]
            values = [(sky_az-az+180)%360-180,apparent-el,distance,radius,apparent-sky_el,
                      gap(geoh.azimuth,geoh.altitude,sky_az,sky_el) if label=="base" else None]
            rows.append([r["case"],label,timestamp.isoformat(),*[round(v,7) if v is not None else "" for v in values]])
    write(out/"photo_sensitivity.csv",["case","scenario","JST","az_residual_deg","apparent_el_residual_deg",
          "angular_gap_deg","disk_radius_deg","refraction_deg","geocentric_to_topocentric_deg"],rows)


def inverse(out):
    points = dicts(R5/"takasu_park_dem.csv")
    candidates = [r for r in dicts(R6/"annual_events.csv") if r["region"]=="関東" and r["body"]=="Sun" and "-10-" in r["best_jst"]]
    assert len(candidates)==1
    middle = datetime.fromisoformat(candidates[0]["best_jst"])
    rows = []
    target = (35.360833,138.7275,3776)
    for r in points:
        view = float(r["lat"]),float(r["lon"]),float(r["ground_m"])+1.6
        matched=[]
        for second in range(-240,241,5):
            t=middle+timedelta(seconds=second)
            x=calculate("takasu_october",view,target,t,a.Body.Sun)
            if x[-1]<=x[-3]:
                matched.append(second)
        if matched:
            assert len(matched)==(matched[-1]-matched[0])//5+1 and abs(matched[0])<240 and abs(matched[-1])<240
            first,last=matched[0],matched[-1]
            rows.append([r["sample"],*view,(middle+timedelta(seconds=first)).isoformat(),
                         (middle+timedelta(seconds=last)).isoformat(),last-first])
    write(out/"discovery_takasu_october.csv",["view_id","lat","lon","eye_m","first_jst","last_jst","duration_s"],rows)


if __name__=="__main__":
    out=Path(sys.argv[1])
    out.mkdir(exist_ok=True,parents=True)
    photo(out)
    inverse(out)
    annual(out)
