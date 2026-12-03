"use client";

// Sky viewer (case #416): hold the phone up to the sky and the ISS's
// upcoming path is drawn over the camera view. No WebXR (iPhone Safari
// has none) — this is the sensor-overlay approach: camera video +
// device orientation (compass / tilt) + GPS position, with the orbit
// itself computed from the same TLE feed and SGP4 code as the globe.
// When a sensor is unavailable the view degrades gracefully: no camera
// → dark sky background; no orientation → a static chart framing the
// pass peak. The compass is the weak link, and the UI says so.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  entryFromLines,
  type TleEntry,
} from "../../../lib/weather/satellites/tle";
import {
  satelliteGeoAt,
  satelliteSunlitAt,
} from "../../../lib/weather/satellites/passes";
import { lookAngles } from "../../../lib/weather/satellites/lookAngles";

const TOKYO = { lat: 35.6762, lon: 139.6503 };
const CARDINALS: { az: number; label: string }[] = [
  { az: 0, label: "北" },
  { az: 45, label: "北東" },
  { az: 90, label: "東" },
  { az: 135, label: "南東" },
  { az: 180, label: "南" },
  { az: 225, label: "南西" },
  { az: 270, label: "西" },
  { az: 315, label: "北西" },
];

interface Sample {
  at: Date;
  az: number;
  el: number;
  sunlit: boolean;
}

function compassWord(az: number): string {
  return CARDINALS[Math.round(az / 45) % 8].label;
}

function angDiff(deg: number): number {
  return ((deg + 540) % 360) - 180;
}

function hhmm(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function SkyView() {
  const [phase, setPhase] = useState<"intro" | "starting" | "live">("intro");
  const [status, setStatus] = useState("");
  const [assumedPlace, setAssumedPlace] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const issRef = useRef<TleEntry | null>(null);
  const tleFailedRef = useRef(false);
  const observerRef = useRef<{ lat: number; lon: number }>(TOKYO);
  const orientRef = useRef<{ heading: number; pitch: number; has: boolean; lastAt: number }>({
    heading: 0,
    pitch: 30,
    has: false,
    lastAt: 0,
  });
  const permRef = useRef<"unknown" | "granted" | "denied" | "none">("unknown");
  const liveSinceRef = useRef(0);
  const [banner, setBanner] = useState<string | null>(null);
  const bannerRef = useRef<string | null>(null);
  const samplesRef = useRef<{ at: number; samples: Sample[] }>({ at: 0, samples: [] });
  const statusRef = useRef("");

  const setStatusOnce = useCallback((text: string) => {
    if (text !== statusRef.current) {
      statusRef.current = text;
      setStatus(text);
    }
  }, []);

  const setBannerOnce = useCallback((text: string | null) => {
    if (text !== bannerRef.current) {
      bannerRef.current = text;
      setBanner(text);
    }
  }, []);

  const start = useCallback(async () => {
    setPhase("starting");
    // GPS first (the user is fine being asked: it is what makes the
    // overlay line up with their sky). Fallback: Tokyo, clearly marked.
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 8000,
          maximumAge: 60_000,
        });
      });
      observerRef.current = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      setAssumedPlace(false);
    } catch {
      observerRef.current = TOKYO;
      setAssumedPlace(true);
    }
    // Motion permission (iOS requires a user-gesture request).
    try {
      const doe = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<string>;
      };
      if (typeof doe.requestPermission === "function") {
        const result = await doe.requestPermission();
        permRef.current = result === "granted" ? "granted" : "denied";
      } else {
        permRef.current = "none";
      }
    } catch {
      // Denied or unsupported: the static-chart fallback covers it,
      // and the banner says so out loud (case #418).
      permRef.current = "denied";
    }
    // Camera (best effort: without it the overlay still works on a
    // dark background).
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch {
      // No camera: dark-sky mode.
    }
    // Orbit data: the same feed the globe uses.
    try {
      const response = await fetch("/api/satellites/tle");
      if (response.ok) {
        const payload = (await response.json()) as {
          iss: { name: string; line1: string; line2: string } | null;
        };
        issRef.current = payload.iss
          ? entryFromLines(payload.iss.name, payload.iss.line1, payload.iss.line2)
          : null;
        if (!issRef.current) tleFailedRef.current = true;
      } else {
        tleFailedRef.current = true;
      }
    } catch {
      tleFailedRef.current = true;
    }
    liveSinceRef.current = Date.now();
    setPhase("live");
  }, []);

  // Orientation listener (registered once; reads land in a ref).
  useEffect(() => {
    const onOrient = (event: DeviceOrientationEvent) => {
      const e = event as DeviceOrientationEvent & {
        webkitCompassHeading?: number;
      };
      let heading: number | null = null;
      if (typeof e.webkitCompassHeading === "number") {
        heading = e.webkitCompassHeading;
      } else if (typeof event.alpha === "number") {
        heading = (360 - event.alpha) % 360;
      }
      // Camera pointing elevation is beta - 90 (beta=90: phone upright,
      // camera level → 0°; beta=180: camera at the zenith → +90°). The
      // original 90 - beta inverted the tilt, so raising the phone
      // pushed the overlay the wrong way and the path never slid in
      // (case #418).
      const pitch =
        typeof event.beta === "number"
          ? Math.max(-90, Math.min(90, event.beta - 90))
          : null;
      if (heading !== null && pitch !== null) {
        const prev = orientRef.current;
        orientRef.current = {
          heading: prev.has
            ? (prev.heading + angDiff(heading - prev.heading) * 0.35 + 360) % 360
            : heading,
          pitch: prev.has ? prev.pitch + (pitch - prev.pitch) * 0.35 : pitch,
          has: true,
          lastAt: Date.now(),
        };
      }
    };
    window.addEventListener("deviceorientation", onOrient);
    window.addEventListener("deviceorientationabsolute", onOrient as EventListener);
    return () => {
      window.removeEventListener("deviceorientation", onOrient);
      window.removeEventListener("deviceorientationabsolute", onOrient as EventListener);
    };
  }, []);

  // Draw loop.
  useEffect(() => {
    if (phase !== "live") return;
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (canvas.width !== Math.round(w * devicePixelRatio) || canvas.height !== Math.round(h * devicePixelRatio)) {
        canvas.width = Math.round(w * devicePixelRatio);
        canvas.height = Math.round(h * devicePixelRatio);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const iss = issRef.current;
      if (!iss) {
        setStatusOnce(
          tleFailedRef.current
            ? "軌道データを取得できませんでした。通信環境を確認して、開き直してみてください。"
            : "軌道データを読み込み中…",
        );
        return;
      }

      // Recompute the path samples about once a second: now-1min to
      // now+12min in 10-second steps.
      const nowMs = Date.now();
      if (nowMs - samplesRef.current.at > 1000) {
        const samples: Sample[] = [];
        for (let offsetSec = -60; offsetSec <= 720; offsetSec += 10) {
          const at = new Date(nowMs + offsetSec * 1000);
          const geo = satelliteGeoAt(iss, at);
          if (!geo) continue;
          const look = lookAngles(observerRef.current, geo);
          samples.push({
            at,
            az: look.azimuthDeg,
            el: look.elevationDeg,
            sunlit: satelliteSunlitAt(iss, at),
          });
        }
        samplesRef.current = { at: nowMs, samples };
      }
      const samples = samplesRef.current.samples;
      const nowSample = samples.length
        ? samples.reduce((best, s) =>
            Math.abs(s.at.getTime() - nowMs) < Math.abs(best.at.getTime() - nowMs) ? s : best,
          )
        : null;
      const peak = samples.length
        ? samples.reduce((best, s) => (s.el > best.el ? s : best))
        : null;

      // Camera framing: live orientation when it is actually flowing,
      // otherwise a static chart centred on the pass peak.
      const orient = orientRef.current;
      const compassAlive = orient.has && nowMs - orient.lastAt < 3000;
      const heading = compassAlive ? orient.heading : peak ? peak.az : 180;
      const pitch = compassAlive ? orient.pitch : peak ? Math.max(25, peak.el) : 35;
      // A dead compass must not fail silently (case #418): after a
      // grace period, put a banner up naming the peak's direction in
      // words, so the viewer still knows which way to face.
      if (!compassAlive && liveSinceRef.current && nowMs - liveSinceRef.current > 2500) {
        const lead =
          permRef.current === "denied"
            ? "モーション（コンパス）の許可が取れていないため、固定表示になっています。"
            : "コンパスが取れていないため、固定表示になっています。";
        setBannerOnce(
          peak && peak.el > 0
            ? `${lead}ピークは${compassWord(peak.az)}の空（方位${Math.round(peak.az)}°）・高度${Math.round(peak.el)}°です。`
            : lead,
        );
      } else {
        setBannerOnce(null);
      }
      const vfov = w > h ? 42 : 55;
      const hfov = (2 * Math.atan(Math.tan(((vfov / 2) * Math.PI) / 180) * (w / h)) * 180) / Math.PI;
      const project = (az: number, el: number): [number, number] => [
        w / 2 + (angDiff(az - heading) / hfov) * w,
        h / 2 - ((el - pitch) / vfov) * h,
      ];

      // Horizon line + cardinal labels.
      ctx.strokeStyle = "rgba(160, 210, 255, 0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let az = heading - hfov; az <= heading + hfov; az += 4) {
        const [x, y] = project(az, 0);
        if (az === heading - hfov) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = "rgba(210, 235, 255, 0.9)";
      ctx.font = "13px sans-serif";
      ctx.textAlign = "center";
      for (const c of CARDINALS) {
        if (Math.abs(angDiff(c.az - heading)) > hfov / 2) continue;
        const [x, y] = project(c.az, 0);
        ctx.fillText(c.label, x, y - 8);
      }

      // The path: past minute dimmer, upcoming brighter; sunlit parts
      // warm, eclipsed parts cool.
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i - 1];
        const b = samples[i];
        if (a.el < -2 && b.el < -2) continue;
        const [x1, y1] = project(a.az, a.el);
        const [x2, y2] = project(b.az, b.el);
        const past = b.at.getTime() < nowMs;
        ctx.strokeStyle = b.sunlit
          ? past
            ? "rgba(255, 220, 150, 0.45)"
            : "rgba(255, 220, 150, 0.95)"
          : past
            ? "rgba(140, 190, 255, 0.35)"
            : "rgba(140, 190, 255, 0.8)";
        ctx.lineWidth = past ? 1.5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      // Peak marker.
      if (peak && peak.el > 0) {
        const [px, py] = project(peak.az, peak.el);
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "12px sans-serif";
        ctx.fillText(`${hhmm(peak.at)} ピーク ${Math.round(peak.el)}°`, px, py - 10);
      }
      // The ISS right now.
      if (nowSample && nowSample.el > -2) {
        const [x, y] = project(nowSample.az, nowSample.el);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 26);
        glow.addColorStop(0, nowSample.sunlit ? "rgba(255,240,200,0.95)" : "rgba(170,210,255,0.8)");
        glow.addColorStop(1, "rgba(255,240,200,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fffbe8";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "bold 14px sans-serif";
        ctx.fillText("ISS", x, y - 16);
      }

      // Off-screen guide (case #418): when the thing to look at is
      // outside the frame, point at the edge it will slide in from and
      // say how far to turn.
      const guideTarget =
        nowSample && nowSample.el >= 0 ? nowSample : peak && peak.el > 0 ? peak : null;
      if (guideTarget) {
        const [gx, gy] = project(guideTarget.az, guideTarget.el);
        if (gx < 0 || gx > w || gy < 0 || gy > h) {
          const turn = Math.round(angDiff(guideTarget.az - heading));
          const arrow =
            gx > w ? "»" : gx < 0 ? "«" : guideTarget.el > pitch ? "∧" : "∨";
          const label =
            Math.abs(turn) >= 8
              ? `あと${turn > 0 ? "右" : "左"}へ ${Math.abs(turn)}°`
              : guideTarget.el > pitch
                ? "もう少し上"
                : "もう少し下";
          const ax = Math.max(34, Math.min(w - 34, gx));
          const ay = Math.max(96, Math.min(h - 176, gy));
          ctx.fillStyle = "rgba(255, 240, 200, 0.95)";
          ctx.textAlign = "center";
          ctx.font = "bold 26px sans-serif";
          ctx.fillText(arrow, ax, ay);
          ctx.font = "bold 13px sans-serif";
          ctx.fillText(label, ax, ay + 22);
        }
      }

      // Status line.
      if (nowSample && nowSample.el >= 0) {
        setStatusOnce(
          `ISSは今、${compassWord(nowSample.az)}の空・高度${Math.round(nowSample.el)}°あたり。` +
            (nowSample.sunlit ? "日に照らされている時間帯です。" : "ただし地球の影の中なので、光って見えないかもしれません。"),
        );
      } else if (peak && peak.el > 0) {
        setStatusOnce(
          `ISSはまだ地平線の下。${hhmm(peak.at)}ごろ、${compassWord(peak.az)}の空で高度${Math.round(peak.el)}°まで上がります。`,
        );
      } else {
        setStatusOnce("この場所では、しばらくの間ISSは地平線より上に来ません。");
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [phase, setStatusOnce, setBannerOnce]);

  // Stop the camera when leaving.
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#04070d",
        color: "#eaf2ff",
        overflow: "hidden",
      }}
    >
      <video
        ref={videoRef}
        playsInline
        muted
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: phase === "live" ? "block" : "none",
        }}
      />
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          display: phase === "live" ? "block" : "none",
        }}
      />
      <a
        href="/satellites"
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          zIndex: 5,
          color: "#dff2ff",
          background: "rgba(7, 30, 50, 0.75)",
          border: "1px solid rgba(160, 220, 255, 0.4)",
          borderRadius: 999,
          padding: "6px 12px",
          fontSize: 13,
          textDecoration: "none",
        }}
      >
        ← 通過リスト
      </a>
      {phase === "live" && banner && (
        <div
          style={{
            position: "absolute",
            top: 56,
            left: 12,
            right: 12,
            zIndex: 5,
            background: "rgba(96, 34, 8, 0.88)",
            border: "1px solid rgba(255, 190, 120, 0.55)",
            borderRadius: 12,
            padding: "10px 14px",
            fontSize: 13.5,
            lineHeight: 1.6,
          }}
        >
          {banner}
        </div>
      )}
      {phase === "live" && (
        <div
          style={{
            position: "absolute",
            left: 12,
            right: 12,
            bottom: 12,
            zIndex: 5,
            background: "rgba(4, 12, 24, 0.78)",
            border: "1px solid rgba(160, 220, 255, 0.25)",
            borderRadius: 12,
            padding: "10px 14px",
            fontSize: 13.5,
            lineHeight: 1.6,
          }}
        >
          <div>{status}</div>
          <div style={{ fontSize: 11.5, opacity: 0.7, marginTop: 4 }}>
            方角はスマホのコンパス頼みなので、少しずれることがあります（8の字に振ると補正されることがあります）。
            {assumedPlace && "位置情報が取れなかったので、東京の空で計算しています。"}
          </div>
        </div>
      )}
      {phase !== "live" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div style={{ maxWidth: 440, textAlign: "center" }}>
            <h1 style={{ fontSize: 22, margin: "0 0 12px" }}>空にかざして見る</h1>
            <p style={{ fontSize: 14.5, lineHeight: 1.8, opacity: 0.9 }}>
              スマホを空に向けると、カメラの映像の上にISSがこれから通る道と、
              今いる場所の光の点が重なって見えます。
            </p>
            <p style={{ fontSize: 13, lineHeight: 1.8, opacity: 0.75 }}>
              位置情報（GPS）・カメラ・モーションの許可を使います。
              位置は、あなたの空に合わせるためだけに使います。スマホは縦持ちでどうぞ。
            </p>
            <button
              type="button"
              onClick={start}
              disabled={phase === "starting"}
              style={{
                marginTop: 16,
                fontSize: 16,
                padding: "12px 32px",
                borderRadius: 999,
                border: "1px solid rgba(160, 220, 255, 0.6)",
                background: "rgba(20, 60, 100, 0.9)",
                color: "#eaf6ff",
                cursor: "pointer",
              }}
            >
              {phase === "starting" ? "準備中…" : "はじめる"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
