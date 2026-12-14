"use client";

import { useMemo, useState } from "react";
import {
  SKY_EVENT_MONTHS,
  daysUntil,
  isSkyEventPast,
  jstDateString,
  nextSkyEvent,
  skyEventsInMonth,
  type SkyEvent,
} from "@/lib/weather/skyEvents";

// Sky layer top (case #405): a calendar of the sky's upcoming events.
// The seed is NAOJ's published calendar, hand-checked (see
// lib/weather/skyEvents.ts); this component only lays it out — past
// events grey out, the next event carries the countdown.
const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

const dateLabelFormat = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  weekday: "short",
  timeZone: "Asia/Tokyo",
});

function dateLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return dateLabelFormat.format(new Date(Date.UTC(y, m - 1, d)));
}

function monthTitle(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${y}年${m}月`;
}

function calendarCells(month: string): (number | null)[] {
  const [y, m] = month.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= lastDay; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const kindColor: Record<SkyEvent["kind"], string> = {
  "流星群": "#ffd97a",
  "月": "#dfe9f5",
  "惑星": "#ffb37a",
  "季節": "#9fe8b1",
  "絶景": "#ff9e8a",
};

export default function SkyCalendar() {
  const now = useMemo(() => new Date(), []);
  const today = jstDateString(now);
  const next = nextSkyEvent(now);
  const initialMonth = SKY_EVENT_MONTHS.includes(today.slice(0, 7))
    ? today.slice(0, 7)
    : SKY_EVENT_MONTHS[0];
  const [month, setMonth] = useState(initialMonth);
  const monthIndex = SKY_EVENT_MONTHS.indexOf(month);
  const events = skyEventsInMonth(month);
  const eventsByDay = useMemo(() => {
    const map = new Map<number, SkyEvent[]>();
    for (const event of events) {
      const day = Number(event.date.slice(8, 10));
      const list = map.get(day) ?? [];
      list.push(event);
      map.set(day, list);
    }
    return map;
  }, [events]);
  const cells = calendarCells(month);

  return (
    <div>
      {next && (
        <section
          aria-label="次の空イベント"
          style={{
            padding: "16px 18px",
            border: "1px solid rgba(255, 217, 122, 0.45)",
            borderRadius: 16,
            background: "rgba(7, 20, 35, 0.82)",
            marginBottom: 24,
          }}
        >
          <p style={{ margin: "0 0 4px", fontSize: 12, opacity: 0.8 }}>
            次の空イベント
            {daysUntil(next, now) < 0
              ? "（案内中）"
              : daysUntil(next, now) === 0
                ? "（今日）"
                : `（あと${daysUntil(next, now)}日）`}
          </p>
          <p style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>
            {next.pagePath ? (
              <a href={next.pagePath} style={{ color: "#ffe9a8" }}>
                {next.name}
              </a>
            ) : (
              next.name
            )}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: 13, opacity: 0.9 }}>
            {dateLabel(next.date)}
            {next.timeLabel ? ` ${next.timeLabel}` : ""} — {next.note}
          </p>
        </section>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <button
          type="button"
          disabled={monthIndex <= 0}
          onClick={() => setMonth(SKY_EVENT_MONTHS[monthIndex - 1])}
          style={{
            background: "none",
            border: "1px solid rgba(160, 200, 255, 0.35)",
            borderRadius: 10,
            color: "#eaf2ff",
            padding: "6px 14px",
            fontSize: 14,
            opacity: monthIndex <= 0 ? 0.35 : 1,
            cursor: monthIndex <= 0 ? "default" : "pointer",
          }}
        >
          ← 前の月
        </button>
        <h2 style={{ fontSize: 18, margin: 0 }}>{monthTitle(month)}</h2>
        <button
          type="button"
          disabled={monthIndex >= SKY_EVENT_MONTHS.length - 1}
          onClick={() => setMonth(SKY_EVENT_MONTHS[monthIndex + 1])}
          style={{
            background: "none",
            border: "1px solid rgba(160, 200, 255, 0.35)",
            borderRadius: 10,
            color: "#eaf2ff",
            padding: "6px 14px",
            fontSize: 14,
            opacity: monthIndex >= SKY_EVENT_MONTHS.length - 1 ? 0.35 : 1,
            cursor:
              monthIndex >= SKY_EVENT_MONTHS.length - 1 ? "default" : "pointer",
          }}
        >
          次の月 →
        </button>
      </div>

      <div
        role="grid"
        aria-label={`${monthTitle(month)}のカレンダー`}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 4,
          marginBottom: 28,
        }}
      >
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            style={{
              textAlign: "center",
              fontSize: 12,
              opacity: 0.7,
              padding: "4px 0",
            }}
          >
            {weekday}
          </div>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <div key={`blank-${index}`} />;
          const date = `${month}-${String(day).padStart(2, "0")}`;
          const dayEvents = eventsByDay.get(day) ?? [];
          const isToday = date === today;
          const isPast = date < today;
          return (
            <div
              key={date}
              style={{
                minHeight: 64,
                padding: "6px 7px",
                borderRadius: 10,
                border: isToday
                  ? "1px solid rgba(255, 217, 122, 0.8)"
                  : "1px solid rgba(160, 200, 255, 0.16)",
                background: isToday
                  ? "rgba(255, 217, 122, 0.10)"
                  : "rgba(7, 20, 35, 0.55)",
                opacity: isPast ? 0.45 : 1,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: isToday ? 700 : 400 }}>
                {day}
                {isToday ? "・今日" : ""}
              </div>
              {dayEvents.map((event) => (
                <div
                  key={event.id}
                  style={{
                    fontSize: 10.5,
                    lineHeight: 1.45,
                    color: kindColor[event.kind],
                    marginTop: 2,
                  }}
                >
                  {event.name}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {events.map((event) => {
          const isPast = isSkyEventPast(event, now);
          const isNext = next?.id === event.id;
          return (
            <li
              key={event.id}
              style={{
                padding: "12px 14px",
                marginBottom: 10,
                border: isNext
                  ? "1px solid rgba(255, 217, 122, 0.6)"
                  : "1px solid rgba(160, 200, 255, 0.25)",
                borderRadius: 12,
                background: "rgba(7, 20, 35, 0.82)",
                opacity: isPast ? 0.5 : 1,
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 600 }}>
                <span style={{ opacity: 0.85, fontWeight: 400 }}>
                  {dateLabel(event.date)}
                  {event.timeLabel ? ` ${event.timeLabel}` : ""}
                </span>{" "}
                {event.pagePath ? (
                  <a href={event.pagePath} style={{ color: "#9fd0ff" }}>
                    {event.name}
                  </a>
                ) : (
                  event.name
                )}{" "}
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 400,
                    color: kindColor[event.kind],
                    border: `1px solid ${kindColor[event.kind]}`,
                    borderRadius: 999,
                    padding: "1px 8px",
                    verticalAlign: "middle",
                  }}
                >
                  {event.kind}
                </span>
                {isNext && (
                  <span style={{ fontSize: 12, color: "#ffd97a" }}>
                    {" "}
                    {daysUntil(event, now) < 0
                      ? "案内中"
                      : daysUntil(event, now) === 0
                        ? "今日"
                        : `あと${daysUntil(event, now)}日`}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 13, opacity: 0.88, marginTop: 4 }}>
                {event.note}
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.65, marginTop: 4 }}>
                出典：
                <a
                  href={event.sourceUrl}
                  style={{ color: "#9fd0ff" }}
                  target="_blank"
                  rel="noreferrer"
                >
                  {event.sourceLabel ?? "国立天文台「ほしぞら情報」"}
                </a>
                {event.pagePath ? " ／ さきどりのイベントページがあります" : ""}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
