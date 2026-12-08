import type { Metadata } from "next";
import SkyCalendar from "./SkyCalendar";

// Sky layer top (case #405): the calendar-shaped layer top for the sky
// layer, per the navigation grammar decided 2026-11-30 (tap a glowing
// phenomenon on the face -> the layer top -> the individual page).
// Events are NAOJ's published calendar, hand-checked into
// lib/weather/skyEvents.ts with source links; nothing here is computed
// or created by the service.
export const metadata: Metadata = {
  title: "空の予定 | さきどり",
  description:
    "流星群・満月・惑星の見頃と、各地の絶景イベントを月ごとにまとめた、空の予定カレンダー。出典は国立天文台「ほしぞら情報」など各イベントの公式情報。",
  alternates: { canonical: "https://emergencyalert.news/sky" },
};

export default function SkyPage() {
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
      <div style={{ maxWidth: 720, marginInline: "auto" }}>
        <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>空の予定</h1>
        <p style={{ fontSize: 14, opacity: 0.85, margin: "0 0 20px" }}>
          流星群や満月など、これからの空の出来事を月ごとにまとめました。
          地球儀の顔で月や星が光っているときにタップすると、この予定に来ます。
          イベント名にリンクがあるものは、さきどりの個別ページで詳しく紹介しています。
        </p>
        <SkyCalendar />
        <p style={{ marginTop: 32, fontSize: 13 }}>
          <a href="/" style={{ color: "#9fd0ff" }}>
            トップへ戻る
          </a>
        </p>
        <p style={{ fontSize: 11, opacity: 0.55 }}>
          出典：国立天文台「ほしぞら情報」（月別ページ）など、各イベントの公式情報。さきどりはデータを作らず、届ける形だけを作ります。
        </p>
      </div>
    </main>
  );
}
