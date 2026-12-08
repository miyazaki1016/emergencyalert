"""Extend the round-seven lookup while retaining stable IDs."""
import csv
from pathlib import Path
import sys

HERE=Path(__file__).resolve().parent
PREV=HERE.parent/"2026-12-08-round-07"/"national_registry.csv"

def build(path):
    with PREV.open() as source:
        reader=csv.DictReader(source)
        fields=reader.fieldnames
        old=list(reader)
    for row in old:
        url=row["完全な原資料行"]
        if not url.startswith("../"):
            row["完全な原資料行"]="../2026-12-08-round-07/"+url
        if row["管理ID"]=="SKY-0111":
            row["計算分類"]="計算対象外"
            row["分類理由"]="SKY-0049と同一原本・現象。米子市周辺の広域索引として保持"
    with (HERE/"candidate_delta.csv").open() as source:
        rows=old+list(csv.DictReader(source))
    assert [r["管理ID"] for r in rows]==[f"SKY-{i:04}" for i in range(1,124)]
    with path.open("w") as stream:
        writer=csv.DictWriter(stream,fields,lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)

if __name__=="__main__":
    build(Path(sys.argv[1]))
