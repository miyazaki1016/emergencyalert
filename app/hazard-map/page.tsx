import type { Metadata } from "next";
import Link from "next/link";
import HazardMap from "./HazardMap";
import { HAZARD_COMMON_NOTES } from "../../lib/weather/hazard/hazardMapLayers";

// Hazard map screen (Issue #485): a dedicated screen, separate from the
// national rain map, because the primary use is checking the risks
// around your own location — it centres on the reader via GPS and
// zooms to block level (z17), neither of which the rain map does.
// The zones shown are the official inundation estimates published by
// the Hazard Map Portal (GSI / MLIT) as open data, read directly at
// display time; this service creates or alters no zone data.
export const metadata: Metadata = {
  title: "ハザードマップ | さきどり",
  description:
    "現在地のまわりの洪水・内水・高潮・津波の浸水想定区域を地図で確認できます。出典はハザードマップポータルサイト（国土交通省・国土地理院）のオープンデータ。",
  alternates: { canonical: "https://emergencyalert.news/hazard-map" },
};

export default function HazardMapPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        boxSizing: "border-box",
        padding: "32px clamp(16px, 5vw, 48px) 48px",
        background:
          "radial-gradient(ellipse at 75% 0, #213e62, #101f35 50%, #0c1828 85%)",
        color: "#edf5ff",
        fontFamily:
          '"Hiragino Sans", "Noto Sans JP", system-ui, sans-serif',
        lineHeight: 1.7,
      }}
    >
      <div style={{ maxWidth: 860, marginInline: "auto" }}>
        <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>ハザードマップ</h1>
        <p style={{ fontSize: 14, opacity: 0.85, margin: "0 0 20px" }}>
          現在地のまわりで、洪水・内水氾濫・高潮・津波のときに水が来るおそれのある区域を確認できます。
          「現在地」ボタンを押すと、あなたのいる場所を中心に表示します。位置情報はこの画面の表示にだけ使い、サーバーへ送ったり保存したりはしません。
          表示する災害は地図の左下で切り替えてください。
        </p>
        <HazardMap />
        <div style={{ marginTop: 20, fontSize: 13, opacity: 0.9 }}>
          {HAZARD_COMMON_NOTES.map(note => <p key={note} style={{ margin: "0 0 6px" }}>{note}</p>)}
          <p style={{ margin: "0 0 6px" }}>
            土砂災害警戒区域は、元データ（国土数値情報）の利用条件の確認が済んでいないため、現在は表示していません。
          </p>
        </div>
        <p style={{ marginTop: 32, fontSize: 13 }}>
          <Link href="/emergency" style={{ color: "#fda4a4" }}>発令中の警報を見る</Link>
          {"　"}
          <Link href="/" style={{ color: "#fda4a4" }}>トップ（LIVE JAPAN）に戻る</Link>
        </p>
        <p style={{ fontSize: 12, opacity: 0.6 }}>
          出典：ハザードマップポータルサイト（国土交通省・国土地理院）がオープンデータとして配信する「重ねるハザードマップ」のタイルを、表示時にそのまま読み込んでいます。
        </p>
      </div>
    </main>
  );
}
