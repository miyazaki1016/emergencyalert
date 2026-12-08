"""Build the round-12 national registry from the round-11 registry."""
import csv
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / "2026-12-08-round-11" / "national_registry.csv"

UPDATES = {
    "SKY-0069": "公式の場所・季節案内可。第12回に国土地理院DEMのモデル視点（県道478号沿い・標高140–165mセル重心、公表標高約150mに対応）で稜線試算を実施。山頂近傍接触は2026年12月11日–2027年1月1日、2025年12月15日の撮影実績を参照視点で再現。視点座標は未確認のモデル点のため計算可能にはしない。 sakurajima_study.md参照",
    "SKY-0073": "公式開催枠の案内可。第12回重点検証で元旦入場の曜日不一致は主催者プレスリリース（2026年12月3日、1月1日（金））により解消。料金・事前予約不要・駐車場約1500台を確認。採用範囲は通常枠2026年12月28–30日のまま。 motosuko_focus.md参照",
    "SKY-0080": "公式の場所・季節情報を確認。早朝立入と施設境界は未確認。 official_evidence.csv参照。第12回：酒田市公式の定期船・景観情報を再確認。早朝の立入境界は未確認のまま。",
    "SKY-0126": "公式の場所・季節情報を確認。工事注記と立ち位置の安全境界は未確認。 official_evidence.csv参照。第12回：県観光情報で参拝自由・駐車場10台を確認。工事状況と安全な立ち位置は未確認のまま。",
}


def main():
    with SOURCE.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = list(reader)
        fields = reader.fieldnames
    by_id = {row["管理ID"]: row for row in rows}
    for candidate_id, reason in UPDATES.items():
        by_id[candidate_id]["分類理由"] = reason
    with (HERE / "candidate_delta.csv").open(newline="", encoding="utf-8") as f:
        additions = list(csv.DictReader(f))
    rows.extend(additions)
    for row in rows:
        row["完全な原資料行"] = row["完全な原資料行"].replace(
            "../2026-12-08-round-11/", "../2026-12-08-round-12/")
    expected = [f"SKY-{i:04d}" for i in range(1, len(rows) + 1)]
    assert [row["管理ID"] for row in rows] == expected
    with (HERE / "national_registry.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    main()
