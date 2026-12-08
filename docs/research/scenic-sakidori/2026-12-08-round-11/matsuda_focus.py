"""Reuse round ten's GSI skyline; isolate the summit neighborhood."""
import csv
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"2026-12-08-round-10"))
from ridge import compare,write

PREV=ROOT/"2026-12-08-round-10"


def read(path):
    with path.open() as f:
        r=csv.DictReader(f)
        return r.fieldnames,list(r)


def run(out):
    fields,rows=read(PREV/"ridge_profile.csv")
    _,broad=read(PREV/"ridge_compare.csv")
    baseline={(r["id"],r["season"],r["day_offset"]):r for r in broad}
    block=[]
    with TemporaryDirectory() as temp:
        folder=Path(temp)
        for width in (0.35,0.8):
            profile=folder/"profile.csv"
            write(profile,fields,[[row[k] for k in fields] for row in rows if abs(float(row["az_offset_deg"]))<=width])
            compare(profile,folder)
            groups={}
            for r in read(folder/"ridge_compare.csv")[1]:
                groups.setdefault((r["id"],r["season"]),[]).append(r)
            for (identifier,season),rs in groups.items():
                ref=next(r for r in rs if r["day_offset"]=="0")
                best=min(rs,key=lambda r:float(r["ridge_margin_deg"]))
                hits=[r["day_offset"] for r in rs if float(r["ridge_margin_deg"])<=0]
                old=baseline[identifier,season,"0"]
                block.append([identifier,season,width,ref["point_margin_deg"],old["ridge_margin_deg"],
                              ref["ridge_margin_deg"],best["day_offset"]," ".join(hits)])
    write(out,["id","season","az_half_width_deg","point_public_day_margin_deg","wide_ridge_public_day_margin_deg",
               "restricted_ridge_public_day_margin_deg","best_day_offset","contact_days"],block)


if __name__=="__main__":
    run(Path(sys.argv[1]))
