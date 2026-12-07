import Link from "next/link";
import styles from "../forecast-home.module.css";

// The one site header (owner direction 2026-12-07): the same slim
// header on the LIVE JAPAN top and on the national pages — brand and
// tagline on one line, the page switch (now including the LIVE JAPAN
// top itself) beside them.
export default function SiteHeader({ current }: { current: "live" | "map" | "forecast" | "my" | null }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <div className={styles.identity}>
          <Link className={styles.brand} href="/" aria-label="さきどり トップ">
            さき<span>どり</span>
          </Link>
          <span className={styles.tagline}>暮らしを少し先回りする</span>
        </div>
        <nav className={styles.nav} aria-label="ページ切替">
          <Link href="/" aria-current={current === "live" ? "page" : undefined}>LIVE JAPAN</Link>
          <Link href="/?view=rain" aria-current={current === "map" ? "page" : undefined}>全国地図</Link>
          <Link href="/?view=forecast" aria-current={current === "forecast" ? "page" : undefined}>全国の大雨</Link>
          <Link href="/my-amefuru" aria-current={current === "my" ? "page" : undefined}>MYアメふる</Link>
        </nav>
      </div>
    </header>
  );
}
