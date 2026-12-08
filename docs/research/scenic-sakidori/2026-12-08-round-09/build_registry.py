import csv
from pathlib import Path
import sys

HERE=Path(__file__).resolve().parent
PREV=HERE.parent/"2026-12-08-round-08"

def build(output):
    with (PREV/"national_registry.csv").open() as f:
        records=csv.DictReader(f)
        fields=records.fieldnames
        rows=list(records)
    for row in rows:
        url=row["完全な原資料行"]
        if not url.startswith("../"):
            row["完全な原資料行"]=f"../{PREV.name}/{url}"
    with (HERE/"candidate_delta.csv").open() as f:
        rows.extend(csv.DictReader(f))
    assert [r["管理ID"] for r in rows]==[f"SKY-{i:04}" for i in range(1,126)]
    with output.open("w") as f:
        w=csv.DictWriter(f,fields,lineterminator="\n")
        w.writeheader()
        w.writerows(rows)

if __name__=="__main__":
    build(Path(sys.argv[1]))
