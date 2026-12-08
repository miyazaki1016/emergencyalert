"""Round 14 trial: apply the redesigned (VISION-021 #77) publication
criteria to the round-13 national registry (128 rows) WITHOUT changing the
registry itself. The output is a trial table only.

The rules are mechanical applications of the new criteria to the registry's
own text fields (evidence grade, calculation class, recorded reason), plus
explicit overrides for the cases whose status was established by the
round 12-14 research itself. They are NOT a per-row re-verification: a row
counted as "実績あり・エリア未設定" still needs its viewpoint area to be
identified from sources before it can become a publishable candidate.

Rule order (first match wins):
 1. calculation class = out of scope      -> 対象外（比較・参考記録）
 2. Matsuda cluster SKY-0119..0123        -> 保留（松田型：公表と計算の食い違い未解消）
 3. SKY-0073 (Motosuko)                   -> 公式情報で案内可能（日時指定）
 4. Pilots SKY-0014 / 0049 / 0069         -> 幅つき公開候補（パイロット検証済み）
 5. SKY-0038 (Asagiri)                    -> 幅つき公開候補（条件付き・要エリア計算）
 6. grade B, calculation class lacking    -> 実績あり・エリア未設定
 7. grade C, calculation class lacking    -> 公開情報あり・実績照合待ち
 8. grade D, calculation class lacking    -> 手がかりのみ
 9. anything else                         -> 要個別確認 (must stay empty; asserted)

Usage: python reclassification_trial.py <out_dir>
Reads ../2026-12-08-round-13/national_registry.csv.
"""
import csv
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent

MATSUDA = {f"SKY-{n:04d}" for n in range(119, 124)}
PILOTS = {
    "SKY-0014": "遮蔽（橋・市街地）の現地確認。対象定義は富士山頂（構図は橋を含む）",
    "SKY-0049": "モデル視点の実測裏付け。公式の場所・季節案内と併用可",
    "SKY-0069": "視点エリアはDEMによるモデル定義（公園敷地の実測境界ではない）。遮蔽の現地確認",
}
DATETIME_RE = re.compile(r"\d{4}-\d{2}-\d{2} \d{2}:\d{2}")


def classify(row):
    sid = row["管理ID"]
    grade = row["確度"][:1]
    calc = row["計算分類"]
    if calc == "計算対象外":
        return "対象外（比較・参考記録）", "—", "従来どおり計算の正例集計から除外"
    if sid in MATSUDA:
        return "保留（松田型）", "公表情報と計算の食い違いの切り分け", \
            "第13回で原因の所在は切り分け済み。切り分け完了まで公開候補にしない"
    if sid == "SKY-0073":
        return "公式情報で案内可能（日時指定）", "—（公式情報の鮮度管理が前提）", \
            "主催者公式の開催枠。通常枠2026-12-28–30を採用済み"
    if sid in PILOTS:
        return "幅つき公開候補（パイロット検証済み）", PILOTS[sid], \
            "第14回パイロットで視点エリアと日付・時刻の幅を計算済み"
    if sid == "SKY-0038":
        return "幅つき公開候補（条件付き・要エリア計算）", \
            "測地系の確定と対象定義の再検討", \
            "第13回：公表座標では山頂一点に接触しない。再現正例にはしない"
    if calc == "条件不足" and grade == "B":
        return "実績あり・エリア未設定", "視点エリアの同定（記録・公式資料から）", ""
    if calc == "条件不足" and grade == "C":
        return "公開情報あり・実績照合待ち", "撮影実績との照合（実績の確定）", ""
    if calc == "条件不足" and grade == "D":
        return "手がかりのみ", "実績の裏付け", ""
    return "要個別確認", "", "ルール未適用：試算の前提が崩れるため要確認"


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    with (ROOT / "2026-12-08-round-13" / "national_registry.csv").open() as f:
        rows = list(csv.DictReader(f))
    result = []
    for row in rows:
        category, missing, note = classify(row)
        if DATETIME_RE.search(row["撮影日時・注記"]):
            note = (note + "／" if note else "") + "時刻つき実績あり（エリア設定の優先候補）"
        result.append([row["管理ID"], row["都道府県"], row["市区町村"], row["視点"], row["対象"],
                       row["天体"], row["確度"], row["計算分類"], category, missing, note])
    assert all(r[8] != "要個別確認" for r in result), "unclassified rows remain"
    with (out / "reclassification_trial.csv").open("w") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["管理ID", "都道府県", "市区町村", "視点", "対象", "天体",
                    "旧確度", "旧計算分類", "新基準試算区分", "不足条件", "根拠メモ"])
        w.writerows(result)
    from collections import Counter
    counts = Counter(r[8] for r in result)
    print(f"total: {len(result)}")
    for k, v in counts.most_common():
        print(f"  {k}: {v}")


if __name__ == "__main__":
    main()
