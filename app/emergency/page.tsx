import type { Metadata } from "next";
import Link from "next/link";
import { readCommentary, readEmergencyView } from "./loadEmergency";
import NearbySupport from "./NearbySupport";
import { layersForEmergency } from "../../lib/emergency/shelters";
import { hazardLayersForEmergency, hazardMapHref } from "../../lib/weather/hazard/hazardMapLink";
import type { EmergencyView, EmergencyViewItem } from "../../lib/weather/jmaXml/jmaEmergency";

// Emergency layer top (case #407; scope widened by case #431): the list
// of disaster-level warnings currently in effect — every 警報 kind
// (特別警報 included), sediment-disaster alerts, tsunami warnings and
// river-flood warnings — exactly as the Japan Meteorological Agency
// issued them. Headlines are JMA's own text, unaltered; this page adds
// no judgement of its own.
export const metadata: Metadata = {
  title: "発令中の警報・土砂災害警戒情報・津波警報 | さきどり",
  description:
    "気象庁が発表中の警報（特別警報を含む）、土砂災害警戒情報、津波警報、指定河川洪水予報の一覧。見出しは気象庁の原文のまま掲載しています。",
  alternates: { canonical: "https://emergencyalert.news/emergency" },
};
export const dynamic = "force-dynamic";

const timeFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

interface EmergencyEvent {
  key: string;
  category: EmergencyViewItem["category"];
  kindName: string;
  headline: string;
  publishingOffice: string;
  reportDateTime: string;
  firstReportDateTime: string;
  cancelled: boolean;
  areas: EmergencyViewItem[];
}

function groupEvents(items: EmergencyViewItem[]): EmergencyEvent[] {
  const groups = new Map<string, EmergencyEvent>();
  for (const item of items) {
    const key = [item.category, item.kindName, item.headline, item.reportDateTime, item.publishingOffice].join("|");
    const group = groups.get(key) ?? {
      key, category: item.category, kindName: item.kindName, headline: item.headline, publishingOffice: item.publishingOffice,
      reportDateTime: item.reportDateTime, firstReportDateTime: item.firstReportDateTime,
      cancelled: item.cancelled, areas: [],
    };
    group.areas.push(item);
    group.cancelled = group.cancelled && item.cancelled;
    if (item.firstReportDateTime < group.firstReportDateTime) group.firstReportDateTime = item.firstReportDateTime;
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => b.reportDateTime.localeCompare(a.reportDateTime));
}

export default async function EmergencyPage() {
  let view: EmergencyView = { active: false, faceActive: false, bandActive: false, items: [], generatedAt: new Date().toISOString() };
  try {
    view = await readEmergencyView();
  } catch {
    // Storage not ready yet (migration pending) — show the quiet state.
  }
  const events = groupEvents(view.items);
  // 気象解説情報 (case #478): situation commentary, not warnings —
  // shown verbatim below the warning list, newest first.
  // Display priority (owner decision 2026-12-18):
  // level 5 > level 4 > commentary > heavy rain > sky/good things.
  // Commentary therefore never takes the band or the face, and on
  // this page it always sits under the warnings (folded while any
  // warning is in effect).
  const commentary = await readCommentary();
  // Phase 2 (case #432): shelter filtering follows the hazards currently
  // in effect. Cancelled (held) items no longer filter.
  const activeItems = view.items.filter(item => !item.cancelled);
  const activeLayers = layersForEmergency(activeItems);
  const activeKindNames = [...new Set(activeItems.map(item => item.kindName))];

  return (
    <main
      style={{
        minHeight: "100vh",
        boxSizing: "border-box",
        padding: "32px clamp(16px, 5vw, 48px) 48px",
        background: "radial-gradient(ellipse at 75% 0, #4a1620, #241019 50%, #170b12 85%)",
        color: "#fdf0f0",
        fontFamily: '"Hiragino Sans", "Noto Sans JP", system-ui, sans-serif',
        lineHeight: 1.7,
      }}
    >
      <div style={{ maxWidth: 720, marginInline: "auto" }}>
        <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>発令中の警報</h1>
        <p style={{ fontSize: 14, opacity: 0.85, margin: "0 0 20px" }}>
          気象庁が発表している警報（特別警報を含む）、土砂災害警戒情報、津波警報と、指定河川洪水予報のうち氾濫警戒情報以上の一覧です。
          見出しは気象庁の発表文をそのまま載せています。解除されたものは、解除から10分間だけ「解除」と示して残ります。
        </p>

        {events.length === 0 ? (
          <p style={{ fontSize: 15, padding: "16px 18px", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 10 }}>
            現在、発令中の警報・土砂災害警戒情報・津波警報はありません。
          </p>
        ) : (
          events.map(event => (
            <section
              key={event.key}
              style={{
                padding: "16px 18px",
                marginBottom: 14,
                border: `1px solid ${event.cancelled ? "rgba(255,255,255,0.25)" : "rgba(255,90,80,0.65)"}`,
                borderRadius: 10,
                background: event.cancelled ? "rgba(255,255,255,0.04)" : "rgba(120,10,10,0.25)",
                opacity: event.cancelled ? 0.75 : 1,
              }}
            >
              <p style={{ margin: "0 0 6px", fontSize: 13 }}>
                <strong
                  style={{
                    display: "inline-block",
                    padding: "1px 8px",
                    marginRight: 8,
                    borderRadius: 999,
                    background: event.cancelled ? "#5b6b82" : "#c81e1e",
                    color: "#fff",
                    fontSize: 12,
                  }}
                >
                  {event.kindName}
                </strong>
                {event.cancelled ? "解除されました" : "発令中"}
                {" ・ "}
                {event.publishingOffice}
                {" ・ "}
                {timeFormat.format(new Date(event.reportDateTime))} 発表
              </p>
              <h2 style={{ fontSize: 16, margin: "0 0 8px", lineHeight: 1.6 }}>{event.headline}</h2>
              <p style={{ fontSize: 13, margin: 0, opacity: 0.9 }}>
                対象：{event.areas.map(area => area.areaName).join("、")}
              </p>
              {/* Issue #490: from a warning to that municipality's hazard
                  map, centred on its representative point with the layers
                  matching the warning kind. Areas without a point
                  (tsunami zones, river reaches) get no link. */}
              {event.areas.some(area => area.point) && (
                <p style={{ fontSize: 13, margin: "6px 0 0" }}>
                  この地域のハザードマップ：
                  {event.areas.filter(area => area.point).map((area, index) => (
                    <span key={`${area.areaCode}-${area.areaName}`}>
                      {index > 0 && "、"}
                      <Link
                        href={hazardMapHref(area.point!, hazardLayersForEmergency(event.category, event.kindName))}
                        style={{ color: "#fda4a4" }}
                      >
                        {area.areaName}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </section>
          ))
        )}

        {commentary.length > 0 && (
          <>
            <h2 style={{ fontSize: 18, margin: "28px 0 8px" }}>気象解説情報</h2>
            <p style={{ fontSize: 13, opacity: 0.85, margin: "0 0 14px" }}>
              各地の気象台が発表している状況の解説です。警報ではありません。本文は気象庁の発表文をそのまま載せています。
            </p>
            {commentary.map(row => (
              <section
                key={`${row.area_code}:${row.kind_name}`}
                style={{
                  padding: "16px 18px",
                  marginBottom: 14,
                  border: "1px solid rgba(255,255,255,0.25)",
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.04)",
                }}
              >
                <p style={{ margin: "0 0 6px", fontSize: 13 }}>
                  <strong
                    style={{
                      display: "inline-block",
                      padding: "1px 8px",
                      marginRight: 8,
                      borderRadius: 999,
                      background: "#5b6b82",
                      color: "#fff",
                      fontSize: 12,
                    }}
                  >
                    {row.area_name}
                  </strong>
                  {row.kind_name}
                  {" ・ "}
                  {row.publishing_office}
                  {" ・ "}
                  {timeFormat.format(new Date(row.report_datetime))} 発表
                </p>
                <h3 style={{ fontSize: 15, margin: "0 0 8px", lineHeight: 1.6 }}>{row.headline_text}</h3>
                {/* Warnings first: while any warning is in effect the
                    commentary body folds away so it can never push
                    level-4/5 warnings out of view. */}
                {events.length > 0 ? (
                  <details>
                    <summary style={{ fontSize: 13, cursor: "pointer" }}>解説の本文を開く</summary>
                    <p style={{ fontSize: 13, margin: "8px 0 0", whiteSpace: "pre-wrap" }}>{row.body_text}</p>
                  </details>
                ) : (
                  <p style={{ fontSize: 13, margin: 0, whiteSpace: "pre-wrap" }}>{row.body_text}</p>
                )}
              </section>
            ))}
          </>
        )}

        <NearbySupport activeLayers={activeLayers} activeKindNames={activeKindNames} />

        <p style={{ marginTop: 32, fontSize: 13 }}>
          <Link href="/hazard-map" style={{ color: "#fda4a4" }}>現在地のまわりの浸水想定区域をハザードマップで見る</Link>
        </p>
        <p style={{ fontSize: 13 }}>
          <Link href="/" style={{ color: "#fda4a4" }}>トップ（LIVE JAPAN）に戻る</Link>
        </p>
        <p style={{ fontSize: 12, opacity: 0.6 }}>
          出典：気象庁「防災情報XML」で発表された電文をもとに、発表・訂正・取消へそのまま追随して表示しています。
        </p>
      </div>
    </main>
  );
}
