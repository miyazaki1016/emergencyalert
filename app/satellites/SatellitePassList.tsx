"use client";

import { useEffect, useState } from "react";
import {
  entryFromLines,
  type TleEntry,
} from "@/lib/weather/satellites/tle";
import { predictPasses, type PassWindow } from "@/lib/weather/satellites/passes";

// Satellite layer top (case #379): the upcoming passes of the ISS and of
// qualifying Starlink trains over Japan, computed in the browser from
// the same TLE the globe face uses. Per decision D2 = A every pass over
// Japan is listed; whether the satellite is sunlit at its peak is shown
// as a mark, never as a promise that it will be visible.
interface TlePayload {
  name: string;
  line1: string;
  line2: string;
}

interface SatellitePayload {
  fetchedAt: string;
  iss: TlePayload | null;
  trains: { id: string; members: TlePayload[] }[];
}

interface ListedPass extends PassWindow {
  key: string;
  label: string;
  memberCount: number;
}

const timeFormat = new Intl.DateTimeFormat("ja-JP", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Tokyo",
});
const dayFormat = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  weekday: "short",
  timeZone: "Asia/Tokyo",
});
const fetchedFormat = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Tokyo",
});

export default function SatellitePassList() {
  const [state, setState] = useState<
    | { kind: "loading" }
    | { kind: "error" }
    | { kind: "ready"; fetchedAt: string; passes: ListedPass[] }
  >({ kind: "loading" });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const response = await fetch("/api/satellites/tle");
        if (!response.ok) throw new Error("tle unavailable");
        const payload = (await response.json()) as SatellitePayload;
        const objects: { key: string; label: string; entry: TleEntry; memberCount: number }[] = [];
        if (payload.iss) {
          const entry = entryFromLines(
            payload.iss.name,
            payload.iss.line1,
            payload.iss.line2,
          );
          if (entry) {
            objects.push({
              key: "iss",
              label: "ISS（国際宇宙ステーション）",
              entry,
              memberCount: 1,
            });
          }
        }
        for (const train of payload.trains) {
          const members = train.members
            .map((m) => entryFromLines(m.name, m.line1, m.line2))
            .filter((e): e is TleEntry => e !== null);
          if (!members.length) continue;
          objects.push({
            key: `train-${train.id}`,
            label: `スターリンクトレイン（${members.length}基の列）`,
            entry: members[0],
            memberCount: members.length,
          });
        }
        const now = new Date();
        const passes: ListedPass[] = [];
        for (const object of objects) {
          for (const pass of predictPasses(object.entry, now, 48)) {
            passes.push({
              ...pass,
              key: `${object.key}-${pass.start.getTime()}`,
              label: object.label,
              memberCount: object.memberCount,
            });
          }
        }
        passes.sort((a, b) => a.start.getTime() - b.start.getTime());
        if (!alive) return;
        setState({ kind: "ready", fetchedAt: payload.fetchedAt, passes });
      } catch {
        if (alive) setState({ kind: "error" });
      }
    };
    void load();
    return () => {
      alive = false;
    };
  }, []);

  if (state.kind === "loading") {
    return <p style={{ opacity: 0.8 }}>通過を計算しています…</p>;
  }
  if (state.kind === "error") {
    return (
      <p style={{ opacity: 0.8 }}>
        衛星データを取得できませんでした。時間をおいて開き直してください。
      </p>
    );
  }

  const days: { day: string; passes: ListedPass[] }[] = [];
  for (const pass of state.passes) {
    const day = dayFormat.format(pass.start);
    const group = days.find((d) => d.day === day);
    if (group) group.passes.push(pass);
    else days.push({ day, passes: [pass] });
  }

  return (
    <div>
      <p style={{ fontSize: 13, opacity: 0.75, lineHeight: 1.8 }}>
        軌道データ（TLE）取得：{fetchedFormat.format(new Date(state.fetchedAt))}
        。通過はそのデータからの計算による予測で、実際の見え方は天気や空の明るさによって変わります。
      </p>
      {days.length === 0 && (
        <p style={{ opacity: 0.8 }}>
          今後48時間に、日本上空にかかる通過はありません。
        </p>
      )}
      {days.map((group) => (
        <section key={group.day} style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 16, margin: "0 0 8px" }}>{group.day}</h2>
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {group.passes.map((pass) => (
              <li
                key={pass.key}
                style={{
                  padding: "10px 12px",
                  marginBottom: 8,
                  border: "1px solid rgba(160, 200, 255, 0.25)",
                  borderRadius: 12,
                  background: "rgba(7, 20, 35, 0.82)",
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 600 }}>
                  {timeFormat.format(pass.start)}〜{timeFormat.format(pass.end)}
                  <span style={{ marginLeft: 10, fontWeight: 400 }}>
                    {pass.label}
                  </span>
                </div>
                <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>
                  {pass.sunlitAtPeak
                    ? "最接近のころ、太陽に照らされています"
                    : "最接近のころ、地球の影の中です"}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
