"""Compact nationwide lookup with links back to full evidence rows."""
import csv
from pathlib import Path

HERE=Path(__file__).resolve().parent
BASE=HERE.parent
SOURCES=[BASE/"2026-12-08"/"scenic_spots.csv"]
SOURCES.extend(sorted((BASE/"2026-12-08-round-02").glob("*_candidates.csv")))
SOURCES.extend(BASE/f"2026-12-08-round-{n:02}"/"candidate_delta.csv" for n in range(3,8))
OUTSIDE={"SKY-0096","SKY-0097","SKY-0104","SKY-0105","SKY-0108","SKY-0112","SKY-0113","SKY-0114","SKY-0115"}


def generate(destination):
    table=[]
    for path in SOURCES:
        with path.open(encoding="utf-8-sig") as stream:
            for line,r in enumerate(csv.DictReader(stream),2):
                def get(*keys):
                    return next((r[k] for k in keys if r.get(k)),"")
                sid=r["管理ID"]
                status="条件不足"
                note="確定視点・対象部位の座標/高さ・観測時刻を原本と照合"
                if sid in OUTSIDE:
                    status="計算対象外"
                    note="比較記録または雲で接触未撮影。幾何学的接触の正例集計から除外"
                elif sid=="SKY-0038":
                    status="計算可能"
                    note="公開された視点を用いた条件付き計算。測地系未確認・再現正例にはしない"
                table.append([sid,get("都道府県","県"),get("市区町村","市町村"),
                              get("スポット名","観賞視点","観賞地点","視点"),
                              get("ランドマーク名","ランドマーク","対象","天体と地物","現象"),
                              get("対象天体","天体"),get("重なりの種類","構図","重なり","天体と地物","現象"),
                              get("撮影日時（原本表記・日本現地時刻）","撮影日時","撮影日時の扱い","撮影日"),
                              get("観賞可能時期（公表）","季節","観賞時期"),get("確度","検証状態"),
                              get("原本","主要根拠URL","出典","写真原本","根拠URL"),status,note,
                              f"../{path.relative_to(BASE)}#L{line}"])
    table.sort()
    assert [r[0] for r in table]==[f"SKY-{i:04}" for i in range(1,117)]
    with destination.open("w") as stream:
        w=csv.writer(stream,lineterminator="\n")
        w.writerow(["管理ID","都道府県","市区町村","視点","対象","天体","構図","撮影日時・注記","公表季節","確度","原本URL","計算分類","分類理由","完全な原資料行"])
        w.writerows(table)


if __name__=="__main__":
    import sys
    generate(Path(sys.argv[1]))
