"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import NationalHeavyRainForecast from "./NationalHeavyRainForecast";
import styles from "./live-japan-globe.module.css";

// Theater top (case #365): the globe is the face visitors land on; the flat
// glow map stays one tap away and unchanged. The globe chunk (geometry and
// light-point data) loads lazily so the flat view pays nothing for it.
const LiveJapanGlobe = dynamic(() => import("./LiveJapanGlobe"), {
  ssr: false,
});

export default function TheaterHome() {
  const [view, setView] = useState<"globe" | "flat">("globe");
  return (
    <>
      {view === "globe" ? (
        <LiveJapanGlobe onEnterFlat={() => setView("flat")} />
      ) : (
        <NationalHeavyRainForecast glow />
      )}
      <div className={styles.viewSwitch} aria-label="表示切替">
        <button
          type="button"
          className={view === "globe" ? styles.viewSwitchActive : undefined}
          onClick={() => setView("globe")}
        >
          地球儀
        </button>
        <button
          type="button"
          className={view === "flat" ? styles.viewSwitchActive : undefined}
          onClick={() => setView("flat")}
        >
          平面
        </button>
      </div>
    </>
  );
}
