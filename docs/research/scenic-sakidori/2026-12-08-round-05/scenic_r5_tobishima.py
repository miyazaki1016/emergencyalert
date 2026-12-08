import json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/"2026-12-08-round-04"))
from round4_corridors import a,run_grid,feature,shift
case=("tobishima_forecast",a.Body.Sun,(39.099444,140.048889,2236),(39.1848,139.5467),300,300,20,4,2,"2027-10-14T06:06:00+09:00",60)
nominal,possible,best=run_grid(case)
geo={"type":"FeatureCollection","features":[feature(case,pts,kind) for kind,pts in [("nominal",nominal),("scenario_union",possible)] if pts]}
Path(sys.argv[1]).write_text(json.dumps(geo,separators=(",",":"))+"\n")
print(len(nominal),len(possible),best[1],round(best[-1],6))
pts=[shift(*case[3],n,e) for n,e in possible]
print([round(x,8) for ax in zip(*pts) for x in [min(ax),max(ax)]])
