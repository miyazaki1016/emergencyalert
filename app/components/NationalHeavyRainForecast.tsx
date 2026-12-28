"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { forecastTime, NATIONAL_FORECAST_FRESHNESS_MS, type NationalForecastSnapshot, type NationalForecastFrame } from "../../lib/weather/rain/nationalForecastSnapshot";
import { forecastMapSelection, type ForecastMapBand } from "../../lib/weather/rain/nationalForecastMap";
import { rainCaseHref, rainCasePreparing, type ActiveRainCaseSlugs } from "../../lib/weather/rain/nationalRainCaseDisplay";
import ForecastMapTimeline from "./ForecastMapTimeline";
import { homeRainSummary } from "../../lib/weather/home/homeRainSummary";
import municipalityPoints from "../../lib/weather/rain/nationalMapMunicipalityPoints.json";
import LiveJapanForecastMap, { type AdaptiveMapContext } from "./LiveJapanForecastMap";
import styles from "./national-heavy-rain-forecast.module.css";

const formatTime = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

const timeLabel = (value: string) => formatTime.format(forecastTime(value));

type Municipality = NationalForecastFrame["municipalities"][number];
type AreaCard = Municipality & {
  peakTime: string;
  intensityByTime: Map<string, Municipality["minimumMmPerHour"]>;
};

function ForecastBand({ frames, basetime, extended, tileVersions, caseSlugs }: {
  frames?: NationalForecastFrame[]; basetime?: string; extended: boolean; tileVersions?: true; caseSlugs: ActiveRainCaseSlugs;
}) {
  const municipalities = new Map<string, AreaCard>();
  for (const frame of frames ?? []) {
    for (const area of frame.municipalities) {
      const current = municipalities.get(area.code);
      const intensityByTime = current?.intensityByTime ?? new Map();
      const intensity = intensityByTime.get(frame.validTime);
      if (intensity === undefined || intensity < area.minimumMmPerHour) {
        intensityByTime.set(frame.validTime, area.minimumMmPerHour);
      }
      if (!current || current.minimumMmPerHour < area.minimumMmPerHour) {
        municipalities.set(area.code, { ...area, peakTime: frame.validTime, intensityByTime });
      }
    }
  }
  const cards = [...municipalities.values()].sort((a, b) =>
    b.minimumMmPerHour - a.minimumMmPerHour ||
    a.prefecture.localeCompare(b.prefecture, "ja") ||
    a.peakTime.localeCompare(b.peakTime) || a.code.localeCompare(b.code));
  const groups = new Map<number, Map<string, AreaCard[]>>();
  for (const area of cards) {
    if (!groups.has(area.minimumMmPerHour)) groups.set(area.minimumMmPerHour, new Map());
    const prefectures = groups.get(area.minimumMmPerHour)!;
    if (!prefectures.has(area.prefecture)) prefectures.set(area.prefecture, []);
    prefectures.get(area.prefecture)!.push(area);
  }
  const incomplete = frames?.some(frame => frame.incomplete);
  const preparing = rainCasePreparing(basetime, Date.now());
  const title = extended ? "35〜60分先の予報" : "30分先までの詳細予報";
  return (
    <section className={styles.band} aria-label={title}>
      <div className={styles.bandHeading}>
        <h2>{title}</h2>
        <span>{extended ? "1km" : "250m"}</span>
        <span>{!frames ? "未取得" : frames.length ? `${cards.length}市区町村` : "対象時刻終了"}</span>
      </div>
      {!!frames?.length && cards.length === 0 && <p>取得済みの範囲では、30mm/h以上の該当地域はありません。</p>}
      {incomplete && <p role="status">一部の時刻・地域は未取得です。</p>}
      {tileVersions && !!frames?.length && <details>
        <summary>時刻ごとの取得状況と基準時刻</summary>
        <ul>{frames.map(frame => <li key={frame.validTime}>{timeLabel(frame.validTime)}　
          {frame.basetimes?.length ? `${frame.basetimes.map(timeLabel).join(" / ")} 基準` : "未取得"}
          {frame?.incomplete && !!frame.basetimes?.length && "・一部未取得"}
          {frame.refreshPending && "・一部は前の予報を表示"}</li>)}</ul>
      </details>}
      {!frames && basetime && <p role="status">この時間帯の予報は現在取得できていません。</p>}
      {[...groups].map(([tier, prefectures]) => (
        <section className={styles.tierGroup} key={tier} aria-label={`${tier}mm/h以上`}>
          <h3 className={styles.tierHeading} data-tier={tier}>{tier}mm/h以上 <small>{[...prefectures.values()].reduce((sum, list) => sum + list.length, 0)}地域</small></h3>
          {[...prefectures].map(([prefecture, entries]) => (
            <div className={styles.prefectureGroup} key={prefecture}>
              <h4 className={styles.prefectureHeading}>{prefecture} <small>{entries.length}地域</small></h4>
              <div className={styles.compactList}>
                {entries.map(area => {
                  const times = [...area.intensityByTime.keys()].sort();
                  const caseHref = rainCaseHref(caseSlugs[area.code], area.code);
                  return (
                    <article className={styles.compactCard} key={area.code}>
                      <div className={styles.compactRow}>
                        <strong>{area.municipality}</strong>
                        <span className={styles.compactTime}>{timeLabel(times[0])}ごろから</span>
                        <span className={styles.intensity} data-tier={area.minimumMmPerHour}>{area.minimumMmPerHour}<small> mm/h以上</small></span>
                        {caseHref ? <Link href={caseHref} prefetch={false}
                          aria-label={`${area.prefecture}${area.municipality}の事案を見る`}>事案を見る</Link>
                          : preparing && <span className={styles.casePreparing} role="status"
                            aria-label={`${area.prefecture}${area.municipality}の事案ページは準備中`}>事案ページ準備中</span>}
                      </div>
                      <div className={styles.timeStrip} role="img" aria-label={times.map(time =>
                        `${timeLabel(time)} ${area.intensityByTime.get(time)}mm/h以上`).join("、")}>
                        {frames?.map(({ validTime, incomplete }) => {
                          const intensity = area.intensityByTime.get(validTime);
                          return <span key={validTime} data-tier={intensity}
                            title={`${timeLabel(validTime)} ${intensity ? `${intensity}mm/h以上` : incomplete ? "未取得を含む" : "30mm/h以上の予報なし"}`} />;
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ))}
    </section>
  );
}

export default function NationalHeavyRainForecast({ view = "map", glow = false, home }: { view?: "map" | "list"; glow?: boolean; home?: AdaptiveMapContext }) {
  const previewPublic = home?.previewPublic === true;
  const homeMode = home !== undefined;
  const [homeReadFailed,setHomeReadFailed]=useState(false);
  const [homeReadAt,setHomeReadAt]=useState<number|null>(null);
  const [band, setBand] = useState<ForecastMapBand>("all");
  const [time, setTime] = useState<number | null>(null);
  const [forecast, setForecast] = useState<NationalForecastSnapshot | null>();
  const [caseSlugs, setCaseSlugs] = useState<ActiveRainCaseSlugs>({});
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(previewPublic?"/dev/adaptive-home/data/forecast":"/api/rain/national-forecast", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Forecast unavailable");
        const snapshot: NationalForecastSnapshot = await response.json();
        if (!controller.signal.aborted) {
          setForecast(snapshot);
          if(homeMode){setHomeReadFailed(false);setHomeReadAt(Date.now());}
        }
      } catch {
        if (!controller.signal.aborted) {
          setForecast(current => current ?? null);
          if(homeMode)setHomeReadFailed(true);
        }
      }
    }
    async function refreshCaseSlugs() {
      try {
        const response = await fetch(previewPublic?"/dev/adaptive-home/data/cases":"/api/rain/active-cases", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Case links unavailable");
        const slugs: ActiveRainCaseSlugs = await response.json();
        if (!controller.signal.aborted) setCaseSlugs(slugs);
      } catch {
        if (!controller.signal.aborted) setCaseSlugs({});
      }
    }
    function refreshPageData() {
      void refresh();
      void refreshCaseSlugs();
    }
    refreshPageData();
    const interval = window.setInterval(refreshPageData, 60_000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [previewPublic,homeMode]);

  useEffect(() => {
    if (!forecast) return;
    const frames = [...forecast.frames, ...(forecast.extendedFrames ?? [])];
    const now = Date.now();
    const refreshNoticeAt = forecastTime(forecast.basetime) + NATIONAL_FORECAST_FRESHNESS_MS + 1;
    const nextChange = Math.min(refreshNoticeAt > now ? refreshNoticeAt : Infinity,
      ...frames.map(frame => forecastTime(frame.validTime)));
    const timer = window.setTimeout(() => {
      const cutoff = Date.now();
      const upcoming = (frame: NationalForecastFrame) => forecastTime(frame.validTime) > cutoff;
      const frames = forecast.frames.filter(upcoming);
      const extendedFrames = forecast.extendedFrames?.filter(upcoming);
      setForecast(current => current !== forecast ? current
        : frames.length || extendedFrames?.length ? { ...forecast, frames, extendedFrames } : null);
    }, Math.max(0, nextChange - now));
    return () => window.clearTimeout(timer);
  }, [forecast]);

  const { slots, activeTime, peaks, frame, hasCoverage } = useMemo(
    () => {
      const initial = forecastMapSelection(forecast, band, time);
      if (!glow || initial.activeTime !== null) return initial;
      const next = initial.slots.find(slot => slot.time > Date.now());
      return next ? forecastMapSelection(forecast, band, next.time) : { ...initial, frame: undefined, peaks: new Map(), hasCoverage: false };
    }, [forecast, band, time, glow],
  );
  const activeSlot = slots.find(slot => slot.time === activeTime);
  const selectedTimeLabel = activeSlot
    ? formatTime.format(activeSlot.time) + (activeSlot.missing ? "（未取得）" : "")
    : "全時刻";
  const expired = time !== null && activeTime === null;
  const [timeExpired, setTimeExpired] = useState(false);
  useEffect(() => {
    if (!expired) return;
    setTime(null);
    setTimeExpired(true);
  }, [expired]);

  const chooseTime = useCallback((value: number | null) => {
    setTime(value);
    setTimeExpired(false);
  }, []);
  const areas = forecast
    ? [...forecast.frames, ...(forecast.extendedFrames ?? [])].flatMap(frame => frame.municipalities)
    : [];
  const count = new Set(areas.map(area => area.code)).size;
  const tier = areas.reduce((maximum, area) => Math.max(maximum, area.minimumMmPerHour), 0);
  const peakAreas = areas.filter(area => area.minimumMmPerHour === tier);
  const peakCount = new Set(peakAreas.map(area => area.code)).size;
  const peakPrefectures = [...new Set(peakAreas.map(area => area.prefecture))]
    .sort((a, b) => a.localeCompare(b, "ja"));
  const latestTime = (forecast?.extendedFrames?.filter(frame => !frame.basetimes || frame.basetimes.length).slice(-1)[0] ?? forecast?.frames.filter(frame => !frame.basetimes || frame.basetimes.length).slice(-1)[0])?.validTime;
  const waitingForUpdate = forecast && Date.now() - forecastTime(forecast.basetime) > NATIONAL_FORECAST_FRESHNESS_MS;
  const casePreparing = rainCasePreparing(forecast?.basetime, Date.now());
  const homeRows=homeMode?homeRainSummary(forecast,Date.now(),home?.point??null,municipalityPoints):[];

  if(homeMode&&home?.layer&&home.layer!=="rain"){
    const strongest=homeRows.filter(row=>row.count>0).sort((a,b)=>b.maximum-a.maximum||a.time-b.time)[0];
    const incomplete=!forecast?.extendedFrames||!homeRows.length||homeRows.some(row=>row.state!=="stored");
    return <section className={styles.homeMapCompact} aria-label="警報地図">
      <LiveJapanForecastMap peaks={peaks} caseSlugs={caseSlugs} home={home}/>
      <div className={styles.homeOutlook} aria-label="大雨のこのあと・要約">
        <strong>{home.point?"周辺の大雨のこのあと（参考）":"全国の大雨のこのあと"}</strong>
        {strongest?<p>{formatTime.format(strongest.time)}ごろ · 最大 {strongest.maximum}mm/h以上 · {strongest.count}自治体（その時刻）</p>:<p>{homeReadFailed||!forecast||waitingForUpdate||incomplete?"予報未取得・確認中":"取得済み予報に30mm/h以上の該当行なし"}</p>}
        {(homeReadFailed||waitingForUpdate)&&<p role="status">最新予報を確認できません。{forecast?"前回取得分を参照しています。":"予報データ未取得です。"}</p>}
        {incomplete&&<p>未取得の時刻・地域を含みます。大雨なしを確認したものではありません。</p>}
        <small>気象庁 · {forecast?timeLabel(forecast.basetime)+" 基準":"基準時刻未取得"} · {homeReadAt!==null?formatTime.format(homeReadAt)+" 読取":"読取時刻未取得"}</small>
        <p><a href={previewPublic?"https://emergencyalert.news/?view=forecast":"/?view=forecast"}>全国大雨予測・事案記録の詳細</a></p>
      </div>
    </section>;
  }

  if (glow) return <section className={styles.glowTheater} aria-label="LIVE JAPAN 光の地図">
    <LiveJapanForecastMap frame={frame} peaks={peaks} caseSlugs={caseSlugs} casePreparing={casePreparing} glow home={home} />
    <div className={styles.glowStatus} role="status">{!hasCoverage ? "予報データ未取得" : selectedTimeLabel + "の予報"}{waitingForUpdate ? "・更新待ち" : ""}{frame?.incomplete ? "・一部未取得" : ""}</div>
  </section>;

  return (
    <section className={`${styles.forecast} ${homeMode?styles.homeOnly:""}`} aria-label={view === "map" ? "全国の大雨を地図で見る" : undefined} aria-labelledby={view === "map" ? undefined : "national-rain-heading"}>
      {view === "map" ? <section aria-label="全国の大雨を地図で見る" className={`${styles.band} ${styles.bandFlush}`}>
        {homeMode&&<div role="status" className={styles.summaryNote}>
          {forecast?<>気象庁 {timeLabel(forecast.basetime)} 基準{homeReadAt!==null?<> · {formatTime.format(homeReadAt)} 読取</>:null}{latestTime?<> · {timeLabel(latestTime)}まで</>:null}
            {(homeReadFailed||waitingForUpdate)&&<p>最新予報に更新できていません。前回取得分を表示。</p>}
            {!forecast.extendedFrames&&<p>35〜60分先の予報は未取得です。</p>}
          </>:homeReadFailed?<p>全国の大雨予報を取得できません。大雨がないことを確認したものではありません。</p>:<p>全国の大雨予報を確認中。</p>}
        </div>}
        {homeMode&&homeRows.length>0&&<section className={styles.homeOutlook} aria-label="大雨のこのあと">
          <strong>{home?.point?"周辺の大雨のこのあと（参考）":"全国の大雨のこのあと"}</strong>
          <p>{home?.point?"周辺の自治体・最大階級（地点予報ではありません）":"30mm/h以上の自治体数・最大階級"}</p>
          <div className={styles.homeTimes}>
            {homeRows.map(row=><button key={row.time} type="button" aria-pressed={activeTime===row.time} data-tier={row.maximum||undefined} onClick={()=>{setBand("all");chooseTime(row.time);}}>
              <strong>{formatTime.format(row.time)}</strong>
              {row.state==="missing"?<span>未取得</span>:row.count?<><b>最大 {row.maximum} mm/h以上</b><span>合計 {row.count} 自治体</span></>:<span>該当行なし</span>}
              {row.state==="partial"&&<small>一部未確認</small>}
              {row.updating&&<small>一部前回版</small>}
            </button>)}
          </div>
        </section>}
        <ForecastMapTimeline key={band} slots={slots} activeTime={activeTime}
          expired={expired || timeExpired} setTime={chooseTime} formatTime={time => formatTime.format(time)}
          label={selectedTimeLabel} />
        <div className={styles.forecastMapShell}>
          <LiveJapanForecastMap frame={frame} peaks={peaks} caseSlugs={caseSlugs} casePreparing={casePreparing} glow={glow} home={home} />
          <output className={styles.timelineTime} htmlFor="forecast-map-time">{selectedTimeLabel}</output>
        </div>
        <div className={styles.controls} aria-label="予報帯">
          <button type="button" aria-pressed={band === "all"} onClick={() => { setBand("all"); chooseTime(null); }}>すべて</button>
          <button type="button" aria-pressed={band === "detail"} onClick={() => { setBand("detail"); chooseTime(null); }}>詳細 +5〜30分</button>
          <button type="button" aria-pressed={band === "extended"} onClick={() => { setBand("extended"); chooseTime(null); }}>延長 +35〜60分</button>
        </div>
        <div className={styles.legend} aria-label="降水強度の凡例">
          <span>降水強度 mm/h</span><span><i />30–50未満</span><span><i />50–80未満</span><span><i />80以上</span>
        </div>
        {frame?.tileCoverage?.some(tile => !tile.basetime) && <p>地図の斜線は予報データを未取得の陸地です。</p>}
        {forecast === undefined ? <p role="status">予報を取得中…</p>
          : !hasCoverage ? <p role="status">{activeTime === null ? "この予報帯のデータは表示できません。" : "この予報時刻のデータは未取得です。"}</p>
          : <>
            {frame?.incomplete && <p role="status">一部の時刻・地域は未取得です。地図にマーカーがない場所でも、大雨なしとは限りません。</p>}
            {!frame?.municipalities.length && <p>取得済みの範囲で30mm/h以上の予報はありません。</p>}
          </>}
        {homeMode&&<details><summary>時刻カード・予報の詳細</summary><p>同じ予報時刻の市区町村を重複せず集計し、最大階級を表示します。時刻を押すとその時刻の地図に反映します。MYは代表地点50km以内の参考情報で、選択地点で降ることを示す予報ではありません。</p></details>}
        <Link className={styles.forecastLink} href={previewPublic?"https://emergencyalert.news/?view=forecast":"/?view=forecast"}>全国の大雨予報一覧を見る →</Link>
      </section> : <>
      <div className={styles.summary}>
        <div>
          <h1 id="national-rain-heading">全国の<span>大雨</span>予報</h1>
          <p>降水強度30mm/h以上が予測される市区町村を、時間帯ごとに表示します。</p>
        </div>
        <div className={styles.summaryData}>
          <dl className={styles.stats}>
            <div><dt>大雨予報の地域</dt><dd>{forecast ? `${count}地域` : "—"}</dd></div>
            <div><dt>最大階級</dt><dd>{tier ? `${tier}mm/h以上・${peakCount}地域` : "—"}</dd></div>
            <div><dt>{forecast?.tileVersions ? "最新の予報基準" : "気象庁の予報基準"}</dt><dd>{forecast ? `${timeLabel(forecast.basetime)} JST` : "—"}</dd></div>
            {latestTime && <div><dt>取得済みの予報</dt><dd>{timeLabel(latestTime)}まで</dd></div>}
          </dl>
          {waitingForUpdate && <p className={styles.summaryNote}>更新待ちのため、{timeLabel(forecast.basetime)}時点の予報を表示しています。</p>}
          {peakPrefectures.length > 0 && <p className={styles.summaryNote}>最大階級の都道府県：{peakPrefectures.join("、")}</p>}
          {forecast && !forecast.extendedFrames && <p className={styles.summaryNote}>35〜60分先の予報は未取得です。</p>}
          <div className={styles.legend} aria-label="降水強度の凡例">
            <span>降水強度 mm/h</span>
            <span><i />30–50</span><span><i />50–80</span><span><i />80以上</span>
          </div>
        </div>
      </div>
      <aside className={styles.myBanner}>
        <div><strong>自分の場所の雨は、MYアメふるで。</strong><p>現在地の雨や、登録した場所の雨通知を確認できます。</p></div>
        <Link href="/my-amefuru">MYアメふるを開く →</Link>
      </aside>
      {forecast === undefined && <p role="status">全国の予報を取得中…</p>}
      {forecast === null && <p role="status">現在、全国の予報を確認できません。</p>}
      <ForecastBand frames={forecast?.frames} basetime={forecast?.basetime} tileVersions={forecast?.tileVersions} caseSlugs={caseSlugs} extended={false} />
      <ForecastBand frames={forecast?.extendedFrames} basetime={forecast?.basetime} tileVersions={forecast?.tileVersions} caseSlugs={caseSlugs} extended />
      </>}
    </section>
  );
}
