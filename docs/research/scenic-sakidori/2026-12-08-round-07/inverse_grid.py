"""Reverse screen for the October Takasu candidate discovered in the annual search."""
import json
from pathlib import Path
import sys

from validate_r7 import R6, ROOT, dicts

sys.path.insert(0, str(ROOT/"2026-12-08-round-04"))
from round4_corridors import FORECAST, clip_trace, feature, run_grid

if __name__=="__main__":
    when=next(r["best_jst"] for r in dicts(R6/"annual_events.csv")
              if r["region"]=="関東" and r["body"]=="Sun" and "-10-" in r["best_jst"])
    case=(*FORECAST[:-2],when,30)
    nominal,possible,best=run_grid(case)
    subsets={"nominal":nominal,"sensitivity_union":possible,"near_aerial_traces":clip_trace(case,nominal)}
    geo={"type":"FeatureCollection","features":[feature(case,points,name) for name,points in subsets.items() if points]}
    Path(sys.argv[1]).write_text(json.dumps(geo,ensure_ascii=False,separators=(",",":"))+"\n")
    print(when,{name:len(points) for name,points in subsets.items()})
