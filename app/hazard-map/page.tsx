import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import HazardMap from "./HazardMap";
import HazardMapEntrance from "./HazardMapEntrance";
import { parseHazardMapQuery } from "../../lib/weather/hazard/hazardMapLink";

// Hazard map screen (Issue #485): a dedicated screen, separate from the
// national rain map, because the primary use is checking the risks
// around a chosen place — it centres on the place and zooms to block
// level (z17), neither of which the rain map does. The zones shown are
// the official inundation estimates and sediment-hazard zones
// published by the Hazard Map Portal (GSI / MLIT) as open data, read
// directly at display time; this service creates or alters no zone
// data.
//
// Layout (Issue #488): the header is a compact block so the map can be
// fullscreen (full width, one viewport height), and the source and
// notes are consolidated in one fixed block below the map, rendered by
// HazardMap itself.
//
// Query parameters (Issue #490): /emergency links here with
// ?lat=&lng=&z=&layers= to open on a warned municipality with the
// matching layers on. The coordinates are the municipality's public
// representative point.
//
// Entrance (Issue #492): opened without parameters, the screen starts
// at an entrance — like the portal's own front door and MYアメふる's
// place picker, the reader chooses a place (address search / current
// location / map picker) and a hazard kind first, then moves to the
// fullscreen map through the same query parameters. A current-location
// choice fills only this site's own URL so the map can open there;
// the coordinates are never sent to an external API or stored.
export const metadata: Metadata = {
  title: "ハザードマップ | さきどり",
  description:
    "場所を選ぶと、そのまわりの洪水・内水・高潮・津波の浸水想定区域と土砂災害警戒区域を地図で確認できます。出典はハザードマップポータルサイト（国土交通省・国土地理院）のオープンデータ。",
  alternates: { canonical: "https://emergencyalert.news/hazard-map" },
};

const columnStyle: CSSProperties = {
  maxWidth: 860,
  marginInline: "auto",
  padding: "0 clamp(16px, 5vw, 48px)",
};

export default async function HazardMapPage({
  searchParams,
}: {
  searchParams: Promise<{ lat?: string; lng?: string; z?: string; layers?: string }>;
}) {
  const query = parseHazardMapQuery(await searchParams);
  const showMap = query.center !== null;
  return (
    <main
      style={{
        minHeight: "100vh",
        boxSizing: "border-box",
        padding: "0 0 48px",
        background:
          "radial-gradient(ellipse at 75% 0, #213e62, #101f35 50%, #0c1828 85%)",
        color: "#edf5ff",
        fontFamily:
          '"Hiragino Sans", "Noto Sans JP", system-ui, sans-serif',
        lineHeight: 1.7,
      }}
    >
      <div style={{ ...columnStyle, padding: "24px clamp(16px, 5vw, 48px) 16px" }}>
        <h1 style={{ fontSize: 22, margin: "0 0 6px" }}>ハザードマップ</h1>
        {showMap ? (
          <p style={{ fontSize: 14, opacity: 0.85, margin: 0 }}>
            洪水・内水氾濫・高潮・津波のときに水が来るおそれのある区域と、土砂災害のおそれのある区域を表示しています。
            「現在地」ボタンを押すと、あなたのいる場所を中心に表示します。位置情報は地図の表示にだけ使い、外部へ送ったり保存したりはしません。
            表示する災害は地図の左下で切り替えてください。
          </p>
        ) : (
          <p style={{ fontSize: 14, opacity: 0.85, margin: 0 }}>
            見たい場所と災害の種類を選ぶと、その場所のハザードマップを全画面で表示します。
            洪水・内水氾濫・高潮・津波のときに水が来るおそれのある区域と、土砂災害のおそれのある区域を確認できます。
          </p>
        )}
      </div>
      {showMap ? (
        <>
          <HazardMap center={query.center} zoom={query.zoom} layers={query.layers} />
          <div style={columnStyle}>
            <p style={{ marginTop: 32, fontSize: 13 }}>
              <Link href="/hazard-map" style={{ color: "#fda4a4" }}>場所を選び直す</Link>
              {"　"}
              <Link href="/emergency" style={{ color: "#fda4a4" }}>発令中の警報を見る</Link>
              {"　"}
              <Link href="/" style={{ color: "#fda4a4" }}>トップ（LIVE JAPAN）に戻る</Link>
            </p>
          </div>
        </>
      ) : (
        <div style={columnStyle}>
          <HazardMapEntrance initialLayers={query.layers} />
          <p style={{ marginTop: 32, fontSize: 13 }}>
            <Link href="/emergency" style={{ color: "#fda4a4" }}>発令中の警報を見る</Link>
            {"　"}
            <Link href="/" style={{ color: "#fda4a4" }}>トップ（LIVE JAPAN）に戻る</Link>
          </p>
        </div>
      )}
    </main>
  );
}
