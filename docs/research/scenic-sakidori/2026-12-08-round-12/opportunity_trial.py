"""Current-location opportunity extraction trial (round 12, section 7).

Straight-line distance and travel time are kept strictly separate:
distance is computed only when both endpoint coordinates have a
published source; travel time is recorded only from published access
information. Missing values stay missing.
"""
import csv
import math
from pathlib import Path


def haversine_km(p, q):
    r = 6371.0088
    p1, p2 = math.radians(p[0]), math.radians(q[0])
    dp = math.radians(q[0] - p[0])
    dl = math.radians(q[1] - p[1])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


# Coordinates with published sources only.
YONAGO_STATION = (35.423439, 133.336722)      # Wikipedia (station location)
YONAGO_VIEW = (35.42585, 133.32521)           # Yonago city published DMS, round 10
KAWAGUCHIKO_IC = (35.489169, 138.776336)      # Wikipedia (IC location)
NAKACHAYA_MODEL_VIEW = (31.675219, 130.825175)  # Round-12 DEM model point (not a facility coordinate)

ROWS = [
    ["OPP-01", "SKY-0049", "米子城跡天守台（ダイヤモンド大山）", "米子駅",
     "駅座標はWikipedia掲載値", f"{haversine_km(YONAGO_STATION, YONAGO_VIEW):.2f}",
     "徒歩約15分（駅から入口）＋園内約20分（入口から天守台）", "米子市公式（第10回visitor_spec）",
     "到達可能（日の出前の暗所歩行に注意）", "24時間出入り自由（米子市）", "未照合",
     "夜間・早朝の石段と暗所に注意", "A（公式の場所・季節案内）",
     "現象は日の出。接触時刻帯は第11回計算の季節内時刻を参照。"],
    ["OPP-02", "SKY-0069", "中茶屋公園（ダイヤモンド桜島）", "国分IC",
     "IC座標は第12回で未取得（検索失敗）のため直線距離は未算出", "",
     "車で約10分", "鹿児島県観光サイト（中茶屋公園ページ）",
     "到達可能（日没前の到達が容易な範囲）", "散策自由・駐車場あり無料（霧島市観光協会）", "未照合",
     "夕方以降の山道運転に注意", "A（公式の場所・季節案内）",
     "観賞地点は第12回のDEMモデル点であり施設座標ではない。現象は日没（12月中旬16:54–17:05頃、第12回試算）。"],
    ["OPP-03", "SKY-0073", "富士本栖湖リゾート（ダイヤモンド富士鑑賞会）", "河口湖IC",
     "IC座標はWikipedia掲載値。会場座標は未取得のため直線距離は未算出", "",
     "車で約25分（国道139号経由）", "主催者プレスリリース（2026年12月3日）",
     "到達可能（開催枠7:00–9:00、入場開始7:00。早朝のため公共交通では到達不可）",
     "事前予約不要・当日現金払い・駐車場約1500台無料", "未照合",
     "元旦のみ2:00入場。早朝の凍結・暗所に注意", "A（公式日時指定）",
     "採用案内範囲は通常枠2026年12月28–30日（第11回決定を維持）。"],
]

if __name__ == "__main__":
    out = Path(__file__).with_name("opportunity_trial.csv")
    with out.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["機会ID", "候補ID", "観賞地", "起点", "起点・地点座標の出典", "直線距離km",
                    "移動時間", "移動時間の出典", "到達可否", "施設・開場条件", "気象照合",
                    "安全・注意", "確度", "注記"])
        w.writerows(ROWS)
