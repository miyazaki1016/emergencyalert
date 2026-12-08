"""Keep the nationwide registry stable and audit the 107 inherited gaps."""
import csv
from pathlib import Path
import re
import sys

HERE=Path(__file__).resolve().parent
PREV=HERE.parent/"2026-12-08-round-09"
PRIORITY={"SKY-0018","SKY-0040","SKY-0047","SKY-0049","SKY-0069","SKY-0074","SKY-0075","SKY-0080","SKY-0110"}


def source_for(row):
    path,_,line=row["完全な原資料行"].partition("#L")
    with (PREV/path).open(encoding="utf-8-sig") as f:
        data=list(csv.DictReader(f))
    return data[int(line)-2]


def statuses(row):
    src=source_for(row)
    time=row["撮影日時・注記"]
    exact=bool(re.search(r"\d{4}[-/]\d\d?[-/]\d\d?.*\d\d?:\d\d:\d\d",time))
    if any(x in time for x in ("不明","未確認","推定","頃")):
        exact=False
    coord=bool(src.get("観賞地点緯度_WGS84") and src.get("観賞地点経度_WGS84"))
    target=bool(src.get("ランドマーク緯度") and src.get("ランドマーク経度"))
    height=bool(src.get("観賞地点標高_m") or src.get("観賞標高"))
    return [
        "原本表記要照合" if exact else "秒時刻なし・未判定",
        "座標値あり・役割要照合" if coord else "撮影点WGS84欄不足",
        "標高値あり・基準要照合" if height else "視点標高不足",
        "対象点あり・形状別確認" if target else "対象部位座標・形状不足",
        "個別判定資料を照合" if row["管理ID"] in PRIORITY else "立入・安全・視界の根拠照合待ち",
    ]


def run(out):
    with (PREV/"national_registry.csv").open() as f:
        r=csv.DictReader(f)
        fields=r.fieldnames
        records=list(r)
    review=[]
    for row in records:
        sid=row["管理ID"]
        if row["計算分類"]=="条件不足":
            review.append([sid,row["都道府県"],*statuses(row),"優先" if sid in PRIORITY else "継続"])
        url=row["完全な原資料行"]
        if not url.startswith("../"):
            row["完全な原資料行"]=f"../{PREV.name}/{url}"
        if sid=="SKY-0049":
            row.update({"確度":"B・公式観望実績","撮影日時・注記":"2026-02-21（公式写真。07:15は記事の観望目安）",
                        "計算分類":"計算可能","分類理由":"天守台の範囲のモデル座標・標高と大山の標高点。実撮影点未確定。公表案内は季節・場所のみ可"})
            row["完全な原資料行"]="public_review.csv#L2"
    assert len(review)==107
    with (HERE/"candidate_delta.csv").open() as f:
        records.extend(csv.DictReader(f))
    assert len({r["管理ID"] for r in records})==126
    with (out/"national_registry.csv").open("w") as f:
        w=csv.DictWriter(f,fields,lineterminator="\n")
        w.writeheader()
        w.writerows(records)
    with (out/"gap_audit.csv").open("w") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(["管理ID","都道府県","撮影日時","視点座標","視点標高","対象部位","公開条件","優先順"])
        w.writerows(review)

if __name__=="__main__":
    run(Path(sys.argv[1]))
