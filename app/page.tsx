import NationalHeavyRainForecast from "./components/NationalHeavyRainForecast";
import SiteHeader from "./components/SiteHeader";
import TheaterHome from "./components/TheaterHome";
import MyForecastLegacyLink from "./my-forecast-legacy-link";
import styles from "./forecast-home.module.css";

export default async function ForecastHome({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const mode = (await searchParams).view;
  const view = mode === "forecast" ? "list" : "map";
  if (!mode) return (
    <main className={styles.theater}>
      <MyForecastLegacyLink />
      <SiteHeader current="live" />
      <div className={styles.theaterStage}>
        <TheaterHome />
      </div>
    </main>
  );
  return (
    <div className={styles.site}>
      <MyForecastLegacyLink />
      <SiteHeader current={view === "map" ? "map" : "forecast"} />
      <main className={styles.main}>
        <NationalHeavyRainForecast view={view} />
      </main>
    </div>
  );
}
