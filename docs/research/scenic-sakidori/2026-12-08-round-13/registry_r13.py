"""Build the round-13 national registry from the round-12 registry.

Round 13 adds no candidates and changes no classifications; it only replaces
the classification-reason text of the eight shortlist rows examined this
round (SKY-0038, SKY-0049, SKY-0069, SKY-0073, SKY-0119..SKY-0123), and
writes those updated rows to candidate_delta.csv.
"""
import csv
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / "2026-12-08-round-12" / "national_registry.csv"

MATSUDA_TAIL = (
    "公表シミュレーションの地形データ上の山頂表現に起因すると整合するが、"
    "当時の版・地形データ・設定は未取得のため差異は未解消。 matsuda_analysis.md参照"
)

def matsuda(off_a, off_b, az_a, az_b):
    return (
        "松田町が公表するカシミール3Dによるシミュレーションの視点DMS・標高を入力にした条件付き計算。"
        "公表日は町公表値をそのまま保持。"
        f"第13回：公表日との差異（最良日で{off_a}日/{off_b}日）を切り分け。"
        f"公表時刻の太陽は山頂の高度にほぼ一致するが方位で{az_a}〜{az_b}度先行し、"
        "視点・基準年・測地系級の平行移動・単一の目標点移動では説明できない。"
        + MATSUDA_TAIL
    )

UPDATES = {
    "SKY-0038": (
        "公開された視点を用いた条件付き計算。公表座標は度分・小数形式（北緯35度22.764分、東経138度34.735分、高度796m）で"
        "消費者向けGPSの読み値と整合するが、原資料に測地系の明記はなく未確認。"
        "第13回：公表値をWGS84として読む再現では月は山頂一点に接触せず（最接近2013-09-19 18:33、隔たり0.81度）、"
        "東京測地系として読むとさらに悪化する（最接近の隔たり約2.0度）。山頂近傍を通過する記録であり、再現正例にはしない。"
        " asagiri_r13.md参照"
    ),
    "SKY-0049": (
        "公式の場所・季節案内可。第13回：2026年2月記事の07:15は主催者の予定時刻であり、"
        "山頂一点の接触窓07:12:05–07:13:45（モデル視点）との差は定義差の範囲（07:15時点でも太陽円盤は山頂近傍±0.35度に重なる）。"
        "2026年秋の観望会は荒天中止（米子市2026-10-23発表）。10月23日に市民が観測した出現（6:45頃）は稜線からの出現と整合し、"
        "山頂一点の接触ではない（一点の最接近06:43:35、隔たり0.46度）。日時予測は出さない。 yonago_r13.md参照"
    ),
    "SKY-0069": (
        "公式の場所・季節案内可。第12回に国土地理院DEMのモデル視点（県道478号沿い・標高140–165mセル重心、公表標高約150mに対応）で稜線試算を実施。"
        "山頂近傍接触は2026年12月11日–2027年1月1日、2025年12月15日の撮影実績を参照視点で再現。視点座標は未確認のモデル点のため計算可能にはしない。 sakurajima_study.md参照"
        " 第13回：実視点の特定を試みた。霧島市・Visit霧島の公式案内は季節（11月下旬〜1月中旬、見頃は12月中〜下旬、16:55頃）と"
        "「桜島の中央辺りに沈む」目安（12月13〜15日頃）を示すが座標は示さない。公開撮影記録の撮影位置は駐車場付近・展望台・展望台下のコスモス畑など"
        "公園内に分布し、好まれる対象は稜線のV字の切れ目。座標の裏付けのある単一視点は得られず、視点未確認のまま条件不足。 nakachaya_viewpoint.md参照"
    ),
    "SKY-0073": (
        "公式開催枠の案内可。第12回重点検証で元旦入場の曜日不一致は主催者プレスリリース（2026年12月3日、1月1日（金））により解消。料金・事前予約不要・駐車場約1500台を確認。採用範囲は通常枠2026年12月28–30日のまま。 motosuko_focus.md参照"
        " 第13回：同プレスリリースは鑑賞時刻を公式サイトの早見表に委ねている。元旦分の早見表そのものは本回では確認できなかった"
        "（二次資料が示す8:02は前回開催＝2026年元旦分の値であり、当年度分の確認ではない）。採用範囲は通常枠2026年12月28–30日のまま変更なし。 motosuko_update.md参照"
    ),
    "SKY-0119": matsuda("-6", "+7", "+3.35", "+3.50"),
    "SKY-0120": matsuda("-3", "+4", "+1.86", "+1.99"),
    "SKY-0121": matsuda("-6", "+6", "+2.04", "+2.14"),
    "SKY-0122": matsuda("-6", "+7", "+2.19", "+2.38"),
    "SKY-0123": matsuda("-8", "+10", "+4.08", "+4.39"),
}


def main():
    with SOURCE.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = list(reader)
        fields = reader.fieldnames
    by_id = {row["管理ID"]: row for row in rows}
    for candidate_id, reason in UPDATES.items():
        by_id[candidate_id]["分類理由"] = reason
    for row in rows:
        row["完全な原資料行"] = row["完全な原資料行"].replace(
            "../2026-12-08-round-12/", "../2026-12-08-round-13/")
    expected = [f"SKY-{i:04d}" for i in range(1, len(rows) + 1)]
    assert [row["管理ID"] for row in rows] == expected
    with (HERE / "national_registry.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    with (HERE / "candidate_delta.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        for candidate_id in UPDATES:
            writer.writerow(by_id[candidate_id])


if __name__ == "__main__":
    main()
