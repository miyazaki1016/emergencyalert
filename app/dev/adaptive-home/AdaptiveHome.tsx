"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { EmergencyView } from "@/lib/weather/jmaXml/jmaEmergency";
import type { SkyEvent } from "@/lib/weather/skyEvents";
import { homeWarningDisplay } from "@/lib/weather/home/homeEmergencySnapshot";
import { warningAreas, nearbyWarningAreas, validHomePoint, homeGpsFix, homeGpsError, rememberHomeGpsMode, shouldRestoreHomeGpsMode, type HomeGpsFix, type WarningArea } from "@/lib/weather/home/adaptiveHome";
import { lookupHomeTown, lookupPreviewHomeTown, couldUseTokyoTown, type DisplayHomeTown } from "@/lib/weather/home/homeTown";
import NationalHeavyRainForecast from "@/app/components/NationalHeavyRainForecast";
import styles from "./adaptive-home.module.css";
import { previewRegisterDisplayOnly, type HomeSavedPlace, type PreviewPlace } from "@/lib/weather/home/homeRegistration";

type SavedPlace = HomeSavedPlace;
type PlaceState = { status: "loading" | "unavailable" | "ready"; places: SavedPlace[] };
const clock = new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
function timeLabel(value: string) {
  const time = Date.parse(value);
  return Number.isFinite(time) ? clock.format(time) + " JST" : "時刻未取得";
}
function AreaList({ areas }: { areas: WarningArea[] }) {
  return <div className={styles.areas}>{areas.map(area => <article className={styles.area} key={area.key} data-tier={area.tier}>
    <strong>{area.areaName}</strong>
    <div className={styles.chips}>{area.items.map(item => <span key={item.kindName} className={styles.chip} data-tier={item.tier}>{item.kindName}</span>)}</div>
    <details><summary>発表の詳細</summary>{area.items.map(item => <div key={item.kindName} className={styles.detail}>
      <strong>{item.kindName}</strong> · {timeLabel(item.reportDateTime)}<br/>{item.publishingOffice}<br/>{item.headline || "見出し未取得"}
    </div>)}{!area.point && <p>代表地点未取得（地図上の位置は表示しません）</p>}</details>
  </article>)}</div>;
}

export default function AdaptiveHome({ warnings, sky, previewPublic = false }: { warnings: EmergencyView | null; sky: SkyEvent | null; previewPublic?: boolean }) {
  const router = useRouter();
  const [placeState,setPlaceState] = useState<PlaceState>({status:"loading",places:[]});
  const [selectedId,setSelectedId] = useState<string | null>(null);
  const [previewPlaces,setPreviewPlaces]=useState<PreviewPlace[]>([]);
  const previewPlacesRef=useRef<PreviewPlace[]>([]);
  const [previewLabel,setPreviewLabel]=useState("");
  const [previewStatus,setPreviewStatus]=useState("");
  const previewPlaceCounter=useRef(0);
  const [national,setNational] = useState(false);
  const [showAll,setShowAll] = useState(false);
  const [gpsFix,setGpsFix] = useState<HomeGpsFix | null>(null);
  const gpsPoint=gpsFix?.point??null;
  const [gpsState,setGpsState] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [gpsError,setGpsError]=useState("");
  const [town,setTown]=useState<DisplayHomeTown | null>(null);
  const [townState,setTownState]=useState<"idle"|"loading"|"ready"|"unknown"|"outside">("idle");
  const gpsRequest=useRef(0);
  useEffect(()=>()=>{++gpsRequest.current;},[]);
  const clearGps=()=>{try{rememberHomeGpsMode(window.localStorage,false);}catch{}++gpsRequest.current;setGpsFix(null);setGpsState("idle");setGpsError("");setTown(null);setTownState("idle");};
  const [lastWarnings,setLastWarnings] = useState<EmergencyView | null>(warnings);
  const [now,setNow] = useState(()=>Date.now());
  useEffect(()=>{if(warnings)setLastWarnings(warnings);},[warnings]);
  useEffect(()=>{
    const tick=()=>setNow(Date.now());
    tick();
    const timer=window.setInterval(tick,15_000);
    document.addEventListener("visibilitychange",tick);
    return ()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",tick);};
  },[]);
  const locate=useCallback(()=>{
    try{rememberHomeGpsMode(window.localStorage,true);}catch{}
    const request=++gpsRequest.current;
    setGpsFix(null);setNational(true);setGpsError("");setGpsState("loading");setTown(null);setTownState("idle");
    const fail=(code?:number)=>{
      if(request!==gpsRequest.current)return;
      if(code===1){try{rememberHomeGpsMode(window.localStorage,false);}catch{}}
      setGpsFix(null);setGpsState("error");setGpsError(homeGpsError(code));
    };
    if (!navigator.geolocation) {fail();return;}
    try {
      navigator.geolocation.getCurrentPosition(
        pos=>{
          if(request!==gpsRequest.current)return;
          const result=homeGpsFix(pos);
          if(!result){fail(2);return;}
          setGpsFix(result);setNational(false);setGpsState("success");
          if(!previewPublic&&!couldUseTokyoTown(result)){setTownState("outside");return;}
          setTownState("loading");
          const lookup=previewPublic?lookupPreviewHomeTown(result):lookupHomeTown(result).then(name=>name?{name:name.name+"付近",source:"abr" as const}:null);
          void lookup.then(name=>{if(request===gpsRequest.current){setTown(name);setTownState(name?"ready":"unknown");}}).catch(()=>{if(request===gpsRequest.current){setTown(null);setTownState("unknown");}});
        },
        error=>fail(error.code),
        {enableHighAccuracy:true,timeout:15_000,maximumAge:0}
      );
    } catch {fail();}
  },[previewPublic]);
  useEffect(()=>{try{if(shouldRestoreHomeGpsMode(window.localStorage))locate();}catch{}},[locate]);
  // Read the existing signed-in user's own watch_targets. No implicit
  // sign-in, location lookup, registration, notification toggle, or mutation.
  useEffect(()=>{
    if(previewPublic){setPlaceState({status:"ready",places:[]});return;}
    let alive=true, generation=0;
    let authCleanup: (()=>void) | undefined;
    let refresh: number | undefined;
    try {
      const client=getSupabaseBrowserClient();
      const load=async()=>{
        const id=++generation;
        try {
          const {data:{session},error:authError}=await client.auth.getSession();
          if(authError) throw authError;
          if(!session){
            if(alive&&id===generation){setPlaceState({status:"ready",places:[]});setSelectedId(null);}
            return;
          }
          const {data,error}=await client.from("watch_targets")
            .select("id,label,enabled,notifications_enabled,latitude,longitude")
            .eq("owner_id",session.user.id).order("created_at",{ascending:true});
          if(error) throw error;
          if(alive&&id===generation){
            const places=(data??[]) as SavedPlace[];
            setPlaceState({status:"ready",places});
            setSelectedId(old=>places.some(p=>p.id===old)?old:(places[0]?.id??null));
          }
        } catch {
          if(alive&&id===generation){setPlaceState({status:"unavailable",places:[]});setSelectedId(null);}
        }
      };
      const {data:{subscription}}=client.auth.onAuthStateChange(()=>{
        // Auth callbacks must not await additional Supabase operations.
        ++generation;
        setPlaceState({status:"loading",places:[]});setSelectedId(null);
        if(refresh!==undefined) window.clearTimeout(refresh);
        refresh=window.setTimeout(()=>void load(),0);
      });
      authCleanup=()=>subscription.unsubscribe();
      void load();
    } catch {setPlaceState({status:"unavailable",places:[]});}
    return ()=>{alive=false;++generation;authCleanup?.();if(refresh!==undefined)window.clearTimeout(refresh);};
  },[previewPublic]);
  useEffect(()=>{
    const refresh=()=>{if(document.visibilityState==="visible")router.refresh();};
    const timer=window.setInterval(refresh,60_000);
    document.addEventListener("visibilitychange",refresh);
    return ()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",refresh);};
  },[router]);
  const selectablePlaces=useMemo(()=>[...(placeState.status==="ready"?placeState.places:[]),...(previewPublic?previewPlaces:[])],[placeState,previewPublic,previewPlaces]);
  const place=selectablePlaces.find(p=>p.id===selectedId);
  // Rehearsal only: keep a preview row in memory. It must never create a
  // Supabase session, write watch_targets, or send a GPS coordinate.
  const savePreviewPlace=()=>{
    if(!previewPublic)return;
    const result=previewRegisterDisplayOnly(gpsFix,previewLabel,townState==="ready"?town?.name??null:null,[...(placeState.status==="ready"?placeState.places:[]),...previewPlacesRef.current],`preview-display-${++previewPlaceCounter.current}`);
    if(result.status==="invalid"){setPreviewStatus("登録できません。GPS精度100m以内で再取得し、名前は30文字以内にしてください。");return;}
    if(result.status==="created"){previewPlacesRef.current=[...previewPlacesRef.current,result.place];setPreviewPlaces(previewPlacesRef.current);}
    setSelectedId(result.place.id);setNational(false);clearGps();setPreviewLabel("");
    setPreviewStatus(result.status==="created"?"表示専用の仮登録ができました。見張り・通知はOFFです。":"既存の地点を選択しました。見張り・通知設定は変えていません。");
  };
  const local=Boolean((gpsPoint||place)&&!national);
  const point=useMemo(()=>local?(gpsPoint??(place?validHomePoint(place.latitude,place.longitude):null)):null,[local,place,gpsPoint]);
  const warningDisplay=useMemo(()=>homeWarningDisplay(warnings,lastWarnings,now),[warnings,lastWarnings,now]);
  const visibleWarnings=warningDisplay.view;
  const areas=useMemo(()=>warningAreas(visibleWarnings?.items??[]),[visibleWarnings]);
  const near=useMemo(()=>point?nearbyWarningAreas(areas,point):[],[areas,point]);
  const shown=local?near:areas;
  const priority=visibleWarnings?.faceActive?"face":visibleWarnings?.bandActive?"band":areas.length?"layer":null;
  const [focusRevision,setFocusRevision]=useState(0);
  const mapContext=useMemo(()=>({point,warnings:visibleWarnings,previewPublic,gps:local?gpsFix:null,focusRevision,focusLabel:local?(gpsPoint?"現在地":place?.label??"選択地点"):undefined}),[point,visibleWarnings,previewPublic,local,gpsFix,focusRevision,gpsPoint,place?.label]);
  const groups=useMemo(()=>{
    const result=new Map<string,{name:string;count:number;tier:WarningArea["tier"]}>();
    for(const area of shown)for(const item of area.items){
      const old=result.get(item.kindName);
      const rank={face:0,band:1,layer:2};
      result.set(item.kindName,{name:item.kindName,count:(old?.count??0)+1,tier:old&&rank[old.tier]<rank[item.tier]?old.tier:item.tier});
    }
    return [...result.values()].sort((a,b)=>({face:0,band:1,layer:2}[a.tier]-{face:0,band:1,layer:2}[b.tier])||b.count-a.count||a.name.localeCompare(b.name,"ja"));
  },[shown]);
  const existingHref=(path:string)=>previewPublic?"https://emergencyalert.news"+path:path;
  const topTitle=local?(gpsPoint?"現在地のこれから":place?.label+"のこれから"):"日本のいま、このあと";
  return <main className={styles.shell} data-priority={priority??"normal"}>
    <header className={styles.header}><div><span className={styles.brand}><span aria-hidden="true" className={styles.sunmark}>◉</span> さきどり <span className={styles.liveTag}>LIVE JAPAN</span></span><small>暮らしを、少し先回りする。</small></div><Link href={existingHref("/")}>現行トップ</Link></header>
    <div className={styles.lab}>検証版 · 本番登録・通知なし</div>
    {priority&&<section className={styles.alert} data-tier={priority} aria-label="警報情報">
      <strong>{priority==="face"?"最優先の緊急情報":priority==="band"?"緊急の気象・防災情報":"保存されている警報情報"}</strong>
      <span>{warningDisplay.readState==="previous"?"前回取得分・現在の状況は未確認":"公式配信の最新状況は未確認"}</span>
      <span>{areas.length?Array.from(new Set(areas.flatMap(a=>a.items.map(i=>i.kindName)))).join("・"):"解除後の表示保持中（現行仕様）"}</span><Link href={existingHref("/emergency")}>公式発表の詳細を見る</Link>
    </section>}
    <div className={styles.switcher}>
      <button type="button" aria-pressed={!local} onClick={()=>{clearGps();setNational(true);}}>全国</button>
      <button type="button" aria-pressed={local&&!gpsPoint} disabled={!place} onClick={()=>{clearGps();setNational(false);}}>MY地域</button>
      <button type="button" aria-pressed={local&&!!gpsPoint} disabled={gpsState==="loading"} onClick={locate}>{gpsState==="loading"?"現在地を確認中…":gpsState==="success"?"現在地を再取得":"現在地"}</button>
      {selectablePlaces.length?<label><span className={styles.sr}>表示する登録地点</span><select value={selectedId??""} onChange={e=>{clearGps();setSelectedId(e.target.value||null);setNational(false);}}><option value="" disabled>地点を選択</option>{selectablePlaces.map(p=><option key={p.id} value={p.id}>{p.label}{p.id.startsWith("preview-display-")?"（仮登録）":""}</option>)}</select></label>:previewPublic?<small>検証版は本番MY未接続</small>:placeState.status==="loading"?<small role="status">登録地点を確認中</small>:placeState.status==="unavailable"?<small role="status">登録地点を取得できません</small>:<Link href={existingHref("/my-amefuru")}>登録地点を管理</Link>}
    </div>
    {gpsState!=="idle"&&<section role="status" aria-live="polite" className={gpsState==="error"?styles.unknown:styles.locationCard}>
      {gpsState==="loading"?<strong>現在地を取得中…</strong>:gpsState==="error"?<><strong>現在地を取得できませんでした</strong><p>{gpsError}</p></>:gpsFix?<><div className={styles.locationIcon} aria-hidden="true">◎</div><div><small>現在地取得済み{townState==="ready"?" · 参考地名":""}</small><strong>{townState==="ready"&&town?town.name:townState==="loading"?"地名を確認中…":"町名は判定不能"}</strong><small>精度 {gpsFix.accuracy===null?"不明":"約"+gpsFix.accuracy+"m"} · {gpsFix.capturedAt===null?"時刻不明":timeLabel(new Date(gpsFix.capturedAt).toISOString())}</small></div></>:null}
    </section>}
    {previewPublic&&gpsState==="success"&&gpsFix&&<details className={styles.compactDetails}><summary>この地点を表示用に登録（仮）</summary><form onSubmit={e=>{e.preventDefault();savePreviewPlace();}}><p>画面内だけの仮登録です。再読み込みで消え、本番MYには保存されません。通知・見張りは開始しません。</p><label>地点名 <input value={previewLabel} maxLength={30} style={{boxSizing:"border-box",width:"100%",minHeight:44,fontSize:16}} onChange={e=>setPreviewLabel(e.target.value)} placeholder={townState==="ready"?town?.name??"現在地":"現在地"}/></label><button type="submit" className={styles.more}>表示専用で仮登録</button></form></details>}
    {previewPublic&&previewStatus&&<p role="status" className={styles.source}>{previewStatus}</p>}
    {local&&gpsPoint&&<details className={styles.compactDetails}><summary>現在地・地名の詳細</summary><p className={styles.source}>GPS座標は保存せず表示にだけ使用します。このモードを選ぶと、次回も新しい現在地を取得し直します。全国・MY地域に切り替えると自動取得は解除されます。地点登録・通知開始は行いません。地図表示のため地図提供元には表示範囲が伝わる場合があります。{previewPublic&&<>町名照合ではGPS座標を逆引きサービスに送らず、当サイトには候補自治体コードのみが伝わります。</>}{townState==="ready"&&<> 地名：{town?.source==="census"?<>総務省 令和2年国勢調査 小地域（町丁・字等）境界データ（<a href="https://www.e-stat.go.jp/">政府統計の総合窓口 e-Stat</a>）をさきどりで加工。調査区境界は現在の町名・行政区域と異なる場合があります。</>:<><a href="https://www.digital.go.jp/policies/base_registry_address">デジタル庁アドレス・ベース・レジストリ</a>の東京都街区代表点（原典2020年、2025-10公表）を加工。</>}</>}</p></details>}
    {previewPublic&&<details className={styles.compactDetails}><summary>検証版について</summary><p>本番MYの読み書きは行わず、公開APIから気象データを取得しています。現在地と仮登録を試せます。本番の地点は現行トップで管理できます。</p></details>}
    <section className={styles.panel} aria-labelledby="home-title">
      <h1 id="home-title">{topTitle}</h1>
      {local&&place&&!gpsPoint&&<><p>{place.id.startsWith("preview-display-")?"表示専用の仮登録地点（この画面内のみ）を表示しています。":"既存のMY登録地点を表示に使用しています。"}</p><p>見張り：{place.enabled?"ON":"OFF"}　地点の通知設定：{place.notifications_enabled?"ON":"OFF"}　{!place.id.startsWith("preview-display-")&&<Link href={existingHref("/my-amefuru")}>管理</Link>}</p>{!point&&<p role="status">登録地点の座標が未取得です（地図は全国表示）。</p>}</>}
      <h2>{local?"周辺の警報":"全国の警報"}</h2>
      <p role="status" className={styles.unknown}>最新警報は未確認{warningDisplay.readState==="previous"?"・前回取得分":warningDisplay.readState==="unavailable"?"・保存分も未取得":""}。安全・解除の確認ではありません。</p>
      {visibleWarnings===null?null:<>
        <p className={styles.source}>保存分 {timeLabel(visibleWarnings.generatedAt)} 読取</p>
        
        {!shown.length?<p role="status">{local?"周辺の保存警報：該当なし（地点の警報は未判定）。":"保存警報：該当なし。"}</p>:<>
        <div className={styles.summaryGrid} aria-label="種類別の保存警報">
          {groups.map(group=><span key={group.name} data-tier={group.tier}><strong>{group.name}</strong><small>{group.count} 区域</small></span>)}
        </div>
        <details className={styles.compactDetails}><summary>{shown.length} 発表区域の内訳を見る</summary><p>同じ発表区域の複数警報は1区域として集計します。</p><AreaList areas={showAll?shown:shown.slice(0,4)} />{shown.length>4&&<button type="button" className={styles.more} onClick={()=>setShowAll(x=>!x)}>{showAll?"一部を閉じる":"全"+shown.length+"区域を見る"}</button>}</details>
        </>}
      </>}
      <Link className={styles.detailLink} href={existingHref("/emergency")}>警報・解説・短時間大雪の詳細 →</Link>
      <small className={styles.source}>解説・短時間大雪の本文は未接続。</small>
      <details className={styles.compactDetails}><summary>警報データについて</summary>{visibleWarnings&&<p className={styles.source}>気象庁発表をもとにした保存情報 · {warningDisplay.readState==="previous"?"前回読取":"読取"} {timeLabel(visibleWarnings.generatedAt)} · 配信鮮度の独立確認は未接続</p>}{local&&<p>代表地点50km以内の参考表示です。区域の包含判定ではありません。位置未取得の警報は全国詳細で確認してください。</p>}<p>気象解説・短時間大雪はリンクから既存の発表情報を確認できます。</p><a href="https://www.jma.go.jp/bosai/warning/">気象庁の警報情報</a></details>
    </section>
    <section className={styles.panel}>
      <h2>{local?(gpsPoint?"現在地周辺の地図":"MY周辺の地図"):"全国の雨・警報地図"}</h2>
      {warningDisplay.readState==="previous"&&<p className={styles.unknown}>警報のマーカーは前回取得分です。最新状況は未確認。</p>}

      {local&&point&&<><button type="button" className={styles.more} disabled={visibleWarnings?.faceActive} onClick={()=>setFocusRevision(x=>x+1)}>地点を地図の中央へ</button><small className={styles.source}>青点＝選択地点、雨・警報は代表地点。</small></>}
      <NationalHeavyRainForecast view="map" home={mapContext}/>
      <details className={styles.compactDetails}><summary>地図・予報の見方</summary><p>雨の階級と警報は別表示です。マーカーは自治体等の代表地点で、地点そのものの予報や区域判定ではありません。</p></details>
    </section>
    <section className={styles.panel}>
      <h2>いいことのさきどり</h2>
      {local&&<p className={styles.source}>選択地点からの観賞条件は未計算。以下は全国の公式予定です。</p>}
      {priority&&<p className={styles.source}>警報情報を優先しています。</p>}
      {sky?<><div className={styles.goodCard}><div className={styles.moonIcon} aria-hidden="true">☾</div><div><strong>{sky.name}</strong><small>{sky.date} {sky.timeLabel??""}</small></div></div><details className={styles.compactDetails}><summary>空の予定の詳細</summary><p>{sky.note}</p><a href={sky.sourceUrl}>{sky.sourceLabel??"国立天文台"}</a>{sky.pagePath&&<Link href={existingHref(sky.pagePath)}>詳細</Link>}</details></>:<p>次の予定は未掲載。</p>}
      <p><Link href={existingHref("/sky")}>空の予定を見る</Link></p>
    </section>
    {local&&<details className={styles.panel}><summary>全国の広域情報</summary>{visibleWarnings===null?<p>取得できません。</p>:<AreaList areas={areas.slice(0,4)}/>}<button type="button" className={styles.more} onClick={()=>{clearGps();setNational(true);}}>全国画面に切り替える</button></details>}
    <nav className={styles.nav}><Link href={existingHref("/")}>現行トップ</Link><Link href={existingHref("/my-amefuru")}>MY管理</Link><Link href={existingHref("/emergency")}>警報</Link><Link href={existingHref("/sky")}>空</Link></nav>
  </main>;
}
