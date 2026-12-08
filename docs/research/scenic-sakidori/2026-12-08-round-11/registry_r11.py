"""Update nationwide lookup with official evidence linked separately."""
import csv
from pathlib import Path
import sys

HERE=Path(__file__).resolve().parent
PREV=HERE.parent/"2026-12-08-round-10"


def run(path):
    with (PREV/"national_registry.csv").open() as f:
        reader=csv.DictReader(f)
        fields=reader.fieldnames
        old=list(reader)
    updates={"SKY-0049":"公式の場所・季節案内可。大山稜線の代表点モデル。過去時刻との差は未解決。",
             "SKY-0069":"公式の場所・季節案内可。撮影点と稜線の計算条件は不足。",
             "SKY-0073":"公式開催枠の案内可。運営主体を参照。地点と現象秒時刻は計算条件不足。",
             "SKY-0126":"公式の場所・季節情報を確認。工事注記と立ち位置の安全境界は未確認。"}
    for row in old:
        url=row["完全な原資料行"]
        if not url.startswith("../"):
            row["完全な原資料行"]=f"../{PREV.name}/{url}"
        if row["管理ID"] in updates:
            row["分類理由"]=updates[row["管理ID"]]+" official_evidence.csv参照"
    with (HERE/"candidate_delta.csv").open() as f:
        rows=old+list(csv.DictReader(f))
    assert [r["管理ID"] for r in rows]==[f"SKY-{n:04}" for n in range(1,128)]
    with path.open("w") as f:
        w=csv.DictWriter(f,fields,lineterminator="\n")
        w.writeheader()
        w.writerows(rows)

if __name__=="__main__":
    run(Path(sys.argv[1]))
