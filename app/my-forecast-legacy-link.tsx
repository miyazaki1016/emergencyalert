"use client";

import { useEffect } from "react";

export default function MyForecastLegacyLink() {
  useEffect(() => {
    const openMyPage = () => {
      const { search, hash } = window.location;
      const query = new URLSearchParams(search);
      const standalone = window.matchMedia("(display-mode: standalone)").matches
        || (navigator as Navigator & { standalone?: boolean }).standalone === true;
      // A user who deliberately tapped the site header's navigation
      // this session stays where they went (owner report 2026-12-07:
      // the LIVE JAPAN button bounced straight back to MYアメふる).
      // The standalone forward below is only for app launches and
      // notification landings, which never carry this mark.
      let navigated = false;
      try {
        navigated = sessionStorage.getItem("sakidori:navigated") === "1";
      } catch {
        navigated = false;
      }
      if (hash === "#my-amefuru" || hash.startsWith("#rain-feedback-")
        || query.get("resume_debug") === "1" || (standalone && !navigated && query.get("view") !== "forecast")) {
        window.location.replace("/my-amefuru" + search + hash);
      }
    };
    openMyPage();
    window.addEventListener("hashchange", openMyPage);
    return () => window.removeEventListener("hashchange", openMyPage);
  }, []);
  return null;
}
