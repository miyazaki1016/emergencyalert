import type { Metadata } from "next";
import SatellitePassList from "./SatellitePassList";

// Satellite layer top (case #379): a list-shaped layer top, because for
// satellites the events themselves are the star (navigation grammar
// decided 2026-11-30). Entries from SNS posts land on this list too
// until per-pass pages exist.
export const metadata: Metadata = {
  title: "衛星の通過 | さきどり",
  description:
    "ISSとスターリンクトレインが日本上空にかかる通過の予測。軌道データ（TLE）からの計算による予報です。",
};

export default function SatellitesPage() {
  return (
    <main
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: "24px 16px 48px",
        color: "#eaf2ff",
        lineHeight: 1.7,
      }}
    >
      <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>衛星の通過</h1>
      <p style={{ fontSize: 14, opacity: 0.85, margin: "0 0 16px" }}>
        ISS（国際宇宙ステーション）とスターリンクトレインが、日本上空にかかる今後の通過です。
        地球儀の顔で軌道が光っているときにタップすると、この一覧に来ます。
      </p>
      <p style={{ margin: "0 0 20px" }}>
        <a
          href="/satellites/skyview"
          style={{
            display: "inline-block",
            color: "#dff2ff",
            background: "rgba(20, 60, 100, 0.9)",
            border: "1px solid rgba(160, 220, 255, 0.55)",
            borderRadius: 999,
            padding: "8px 18px",
            fontSize: 14,
            textDecoration: "none",
          }}
        >
          空にかざして見る
        </a>{" "}
        <span style={{ fontSize: 12.5, opacity: 0.75 }}>
          スマホを空に向けると、ISSの通り道がカメラの映像に重なって見えます
        </span>
      </p>
      <SatellitePassList />
      <p style={{ marginTop: 32, fontSize: 13 }}>
        <a href="/" style={{ color: "#9fd0ff" }}>
          トップへ戻る
        </a>
      </p>
      <p style={{ fontSize: 11, opacity: 0.55 }}>
        軌道データ：CelesTrak（TLE）。計算：SGP4。さきどりはデータを作らず、届ける形だけを作ります。
      </p>
    </main>
  );
}
