"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { EmergencyView } from "@/lib/weather/jmaXml/jmaEmergency";
import type { SkyEvent } from "@/lib/weather/skyEvents";
import { homeWarningDisplay, homeSceneryAllowed } from "@/lib/weather/home/homeEmergencySnapshot";
import { warningAreas, nearbyWarningAreas, validHomePoint, homeGpsFix, homeGpsError, rememberHomeGpsMode, shouldRestoreHomeGpsMode, type HomeGpsFix, type WarningArea } from "@/lib/weather/home/adaptiveHome";
import { lookupHomeTown, lookupPreviewHomeTown, couldUseTokyoTown, type DisplayHomeTown } from "@/lib/weather/home/homeTown";
import NationalHeavyRainForecast from "@/app/components/NationalHeavyRainForecast";
import styles from "./adaptive-home.module.css";
import { previewRegisterDisplayOnly, previewRegisterSearchPlace, parseHomeSearchResults, type HomeSearchPlace, type HomeSavedPlace, type PreviewPlace } from "@/lib/weather/home/homeRegistration";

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

export default function AdaptiveHome({ warnings, warningsReadAt = null, sky, previewPublic = false }: { warnings: EmergencyView | null; warningsReadAt?: string | null; sky: SkyEvent | null; previewPublic?: boolean }) {
  const router = useRouter();
  const [placeState,setPlaceState] = useState<PlaceState>({status:"loading",places:[]});
  const [selectedId,setSelectedId] = useState<string | null>(null);
  const [previewPlaces,setPreviewPlaces]=useState<PreviewPlace[]>([]);
  const previewPlacesRef=useRef<PreviewPlace[]>([]);
  const [previewLabel,setPreviewLabel]=useState("");
  const [previewStatus,setPreviewStatus]=useState("");
  const [registerMode,setRegisterMode]=useState<"gps"|"search"|null>(null);
  const [query,setQuery]=useState("");
  const [searchState,setSearchState]=useState<"idle"|"loading"|"ready"|"error">("idle");
  const [searchResults,setSearchResults]=useState<HomeSearchPlace[]>([]);
  const [searchSelected,setSearchSelected]=useState<HomeSearchPlace|null>(null);
  const searchGeneration=useRef(0);
  const lastSearch=useRef(0);
  const [mapLayer,setMapLayer]=useState<"warning"|"rain"|"snow">("warning");
  const [scene,setScene]=useState<"live"|"day"|"dusk"|"night">("live");
  const [clipIndex,setClipIndex]=useState(0);
  const [playClip,setPlayClip]=useState(false);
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
  // A GPS lookup started inside the registration form is provisional.
  // Closing it or switching to search must not let stale callbacks restore location mode.
  const registerGpsPrevious=useRef<{fix:HomeGpsFix|null;state:typeof gpsState;error:string;town:DisplayHomeTown|null;townState:typeof townState;national:boolean;remembered:boolean}|null>(null);
  useEffect(()=>()=>{++gpsRequest.current;},[]);
  const clearGps=()=>{registerGpsPrevious.current=null;try{rememberHomeGpsMode(window.localStorage,false);}catch{}++gpsRequest.current;setGpsFix(null);setGpsState("idle");setGpsError("");setTown(null);setTownState("idle");};
  const [lastWarnings,setLastWarnings] = useState<EmergencyView | null>(warnings);
  const [lastWarningReadAt,setLastWarningReadAt]=useState(warningsReadAt);
  const [now,setNow] = useState(()=>Date.now());
  useEffect(()=>{if(warnings){setLastWarnings(warnings);setLastWarningReadAt(warningsReadAt);}},[warnings,warningsReadAt]);
  useEffect(()=>{
    const tick=()=>setNow(Date.now());
    tick();
    const timer=window.setInterval(tick,15_000);
    document.addEventListener("visibilitychange",tick);
    return ()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",tick);};
  },[]);
  const locate=useCallback(()=>{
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
          try{rememberHomeGpsMode(window.localStorage,true);}catch{}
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
    const places=[...(placeState.status==="ready"?placeState.places:[]),...previewPlacesRef.current];
    const id=`preview-display-${++previewPlaceCounter.current}` as const;
    const result=registerMode==="search"?previewRegisterSearchPlace(searchSelected,previewLabel,places,id):previewRegisterDisplayOnly(gpsFix,previewLabel,townState==="ready"?town?.name??null:null,places,id);
    if(result.status==="invalid"){setPreviewStatus(registerMode==="search"?"検索結果を選び、名前を30文字以内にしてください。":"登録できません。GPS精度100m以内で再取得し、名前は30文字以内にしてください。");return;}
    if(result.status==="created"){previewPlacesRef.current=[...previewPlacesRef.current,result.place];setPreviewPlaces(previewPlacesRef.current);}
    setSelectedId(result.place.id);setNational(false);clearGps();setPreviewLabel("");setRegisterMode(null);setSearchSelected(null);setSearchResults([]);++searchGeneration.current;
    setPreviewStatus(result.status==="created"?"表示専用の仮登録ができました。見張り・通知はOFFです。":"既存の地点を選択しました。見張り・通知設定は変えていません。");
  };
  const searchPlace=async()=>{
    const q=query.trim();
    if(q.length<2||q.length>100||searchState==="loading"||Date.now()-lastSearch.current<1000)return;
    lastSearch.current=Date.now();
    const request=++searchGeneration.current;
    setSearchState("loading");setSearchSelected(null);setSearchResults([]);
    try{
      const response=await fetch((previewPublic?"/dev/adaptive-home/data/places":"/api/places/search")+"?q="+encodeURIComponent(q),{cache:"no-store"});
      if(!response.ok)throw Error("search unavailable");
      const results=parseHomeSearchResults(await response.json());
      if(request!==searchGeneration.current)return;
      setSearchResults(results);setSearchState("ready");
    }catch{if(request===searchGeneration.current)setSearchState("error");}
  };
  const cancelRegistrationGps=()=>{
    const previous=registerGpsPrevious.current;
    if(!previous)return;
    registerGpsPrevious.current=null;
    ++gpsRequest.current;
    try{rememberHomeGpsMode(window.localStorage,previous.remembered);}catch{}
    setGpsFix(previous.fix);setNational(previous.national);setGpsError(previous.error);
    setGpsState(previous.state==="loading"?"idle":previous.state);
    setTown(previous.town);setTownState(previous.townState==="loading"?"unknown":previous.townState);
  };
  const openRegister=(mode:"gps"|"search")=>{
    setRegisterMode(mode);setPreviewLabel("");setPreviewStatus("");++searchGeneration.current;
    setSearchState("idle");setSearchResults([]);setSearchSelected(null);
    if(mode==="search"){cancelRegistrationGps();return;}
    if(!registerGpsPrevious.current){
      let remembered=false;try{remembered=shouldRestoreHomeGpsMode(window.localStorage);}catch{}
      registerGpsPrevious.current={fix:gpsFix,state:gpsState,error:gpsError,town,townState,national,remembered};
    }
    locate();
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
  const canShowScenery=!priority&&homeSceneryAllowed(warningDisplay);
  useEffect(()=>{if(!canShowScenery){setPlayClip(false);setScene("live");setMapLayer("warning");}},[canShowScenery]);
  useEffect(()=>{const stop=()=>{if(document.hidden)setPlayClip(false);};document.addEventListener("visibilitychange",stop);return()=>document.removeEventListener("visibilitychange",stop);},[]);
  const sceneMode=canShowScenery?scene:"live";
  const mapContextScene=canShowScenery&&mapLayer==="warning"?sceneMode:undefined;
  const mapContext=useMemo(()=>({point,warnings:visibleWarnings,previewPublic,gps:local?gpsFix:null,focusRevision,layer:mapLayer,scene:mapContextScene,focusLabel:local?(gpsPoint?"現在地":place?.label??"選択地点"):undefined}),[point,visibleWarnings,previewPublic,local,gpsFix,focusRevision,mapLayer,mapContextScene,gpsPoint,place?.label]);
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
  const both=shown.filter(a=>a.items.some(i=>i.kindName.includes("大雨"))&&a.items.some(i=>i.kindName.includes("大雪")));
  const emergencyItems=areas.flatMap(a=>a.items);
  const emergencyNames=Array.from(new Set(emergencyItems.filter(item=>item.tier===priority).map(item=>item.kindName)));
  const latestReport=emergencyItems.map(item=>item.reportDateTime).filter(value=>Number.isFinite(Date.parse(value))).sort((a,b)=>Date.parse(b)-Date.parse(a))[0];
  const clips=[
    {id:"fuji",title:"雪化粧の富士山・ダイヤモンド富士",note:"斜め上空の仮想視点。雪・太陽の重なりは演出。観賞日時・場所未計算",credit:"国土地理院 標高タイル（加工）"},
    {id:"sakura",title:"夕暮れの桜島",note:"斜め上空の仮想視点。夕暮れ・水面は演出。観賞日時・場所未計算",credit:"国土地理院 DEM5A＋10B（加工）"},
    {id:"skytree",title:"東京スカイツリーと月",note:"月・照明は演出。日時・場所未計算。格子・先端は簡略",credit:"PLATEAU 墨田区2025 LOD2（加工）"}
  ];
  const clip=clips[clipIndex%clips.length];
  const clipBase="https://sakidori-home-lab.miyazaki1016.chatgpt.site/movies/";
  return <main className={styles.shell} data-priority={priority??(canShowScenery?"normal":"unknown")}>
    <div className={styles.lab}>検証版 · 実データ読取／本番登録・通知なし</div>
    <header className={styles.header}><div><span className={styles.brand}><span aria-hidden="true" className={styles.sunmark}>◉</span> さきどり <span className={styles.liveTag}>LIVE JAPAN</span></span><small>暮らしを、少し先回りする。</small></div><Link href={existingHref("/")}>現行トップ</Link></header>
    <div className={styles.entryLinks}><Link href={existingHref("/?view=forecast")}>全国の大雨予測・事案記録</Link><Link href={existingHref("/my-amefuru")}>MYアメふる・通知設定</Link></div>
    <div className={styles.switcher} aria-label="表示地域">
      <button type="button" aria-pressed={!local} onClick={()=>{clearGps();setNational(true);}}>未登録　全国</button>
      <button type="button" aria-pressed={local} onClick={()=>{if(place){clearGps();setNational(false);}else if(!gpsPoint)document.getElementById("register-place")?.scrollIntoView({block:"center"});else setNational(false);}}>登録後　MY地域</button>
    </div>
    {priority&&<section className={styles.alert} data-tier={priority} aria-label="警報情報">
      <div className={styles.alertKicker}>❗ エマージェンシー情報 <small>最新配信未確認</small></div>
      <div className={styles.alertMain}><div><strong>{priority==="face"?"最優先":priority==="band"?"緊急":"警報"} · {emergencyNames.slice(0,2).join("・")||"防災情報"}{emergencyNames.length>2?" ほか":""}</strong><p>全国 {areas.length} 発表区域（重複除外）{local&&near.length>0?` · 周辺 ${near.length}区域（参考）`:""}</p></div><Link href={existingHref("/emergency")}>警報を確認</Link></div>
      <div className={styles.alertFoot}>気象庁 · 最新発表 {latestReport?timeLabel(latestReport):"時刻未取得"} · {warningDisplay.readState==="previous"?"前回取得分":"保存情報"}／安全・解除の確認ではありません。</div>
    </section>}
    {!priority&&!canShowScenery&&<p role="status" className={styles.unknown}>最新警報は未確認。安全・解除の確認ではありません。</p>}
    {local&&<section className={styles.panel} id="my-region"><h2>{topTitle}</h2>
      {gpsFix&&<div className={styles.locationCard}><div className={styles.locationIcon}>◎</div><div><small>現在地取得済み · 参考地名</small><strong>{townState==="ready"&&town?town.name:townState==="loading"?"地名を確認中…":"町名は判定不能"}</strong><small>精度 {gpsFix.accuracy===null?"不明":"約"+gpsFix.accuracy+"m"}</small></div></div>}
      {place&&!gpsPoint&&<p><strong>{place.label}</strong>　見張り {place.enabled?"ON":"OFF"}・通知 {place.notifications_enabled?"ON":"OFF"}</p>}
      {selectablePlaces.length>0&&<label>地点 <select className={styles.input} value={selectedId??""} onChange={e=>{clearGps();setSelectedId(e.target.value||null);setNational(false);}}><option value="" disabled>地点を選択</option>{selectablePlaces.map(p=><option key={p.id} value={p.id}>{p.label}{p.id.startsWith("preview-display-")?"（仮）":""}</option>)}</select></label>}
      {point&&<button className={styles.more} type="button" disabled={visibleWarnings?.faceActive} onClick={()=>setFocusRevision(x=>x+1)}>地点を地図の中央へ</button>}
      <details className={styles.compactDetails}><summary>地点と通知の詳細</summary><p>表示のための仮登録は画面内のみ。GPS座標は保存せず、参考地名は端末内で判定します。地図提供元には表示範囲が伝わる場合があります。既存MYの通知設定は変更しません。</p><p>総務省 令和2年国勢調査 小地域境界（<a href="https://www.e-stat.go.jp/">e-Stat</a>）加工。現在の町丁境界や住所とは異なる場合があります。</p><Link href={existingHref("/my-amefuru")}>既存MYアメふる</Link></details>
    </section>}
    <section className={styles.panel+" "+styles.mapPanel} id="national-map" aria-labelledby="home-title">
      <div className={styles.sectionHead}><h1 id="home-title">{local?"周辺のいま、このあと":"日本のいま、このあと"}</h1><span className={styles.pill}>{priority?"警報情報":canShowScenery?"保存警報なし":"未確認"}</span></div>
      <div className={styles.tabs} aria-label="地図レイヤー">{([["warning","警報"],["rain","雨"],["snow","雪"]] as const).map(([value,label])=><button key={value} type="button" aria-pressed={mapLayer===value} onClick={()=>setMapLayer(value)}>{label}</button>)}</div>
      {canShowScenery&&mapLayer==="warning"&&<div className={styles.scenes}><small>景色の表情（再現）</small>{([["live","いま"],["day","昼"],["dusk","夕暮れ"],["night","夜景"]] as const).map(([value,label])=><button key={value} type="button" aria-pressed={scene===value} onClick={()=>setScene(value)}>{label}</button>)}</div>}
      {warningDisplay.readState==="previous"&&<p className={styles.unknown}>警報のマーカーは前回取得分です。</p>}
      <NationalHeavyRainForecast view="map" home={mapContext}/>
      <div className={styles.mapLegend}><span className={styles.rainBadge}>雨</span> 大雨警報 <span className={styles.rainBadge}>雪</span> 大雪警報　<small>同じ区域は併記</small></div>
      <p role="status" className={styles.statusLine}>気象庁 · 最新警報は未確認{warningDisplay.readState==="previous"?"・前回取得分":warningDisplay.readState==="unavailable"?"・保存分も未取得":""}。安全・解除の確認ではありません。</p>
      {mapLayer==="snow"&&<p className={styles.statusLine}>降雪量予報は未接続。地図は取得済み警報の代表地点を表示。</p>}
      {mapContextScene&&<p className={styles.statusLine}>夜景はVIIRSの蓄積データをもとに再現。現在の映像ではありません。</p>}
      <div className={styles.sectionHead}><strong>{local?"周辺の重要な変化":"全国の重要な変化"}</strong><small>保存情報</small></div>
      {both.length>0&&<div className={styles.bothNotice}><strong>同じ発表区域に大雨・大雪</strong><p>{both.length} 区域 · 両方の警報を併記</p></div>}
      {shown.length>0?<div className={styles.warningRows}>{groups.map(group=><div key={group.name}><span className={styles.warnLabel} data-tier={group.tier}>{group.name}</span><strong>{group.count} 区域</strong></div>)}</div>:<p className={styles.statusLine}>{visibleWarnings?"取得した保存分に該当する警報はありません。":"保存警報を取得できません。"}</p>}
      <details className={styles.compactDetails}><summary>地域の内訳を見る</summary>{shown.length?<><AreaList areas={showAll?shown:shown.slice(0,4)}/>{shown.length>4&&<button type="button" className={styles.more} onClick={()=>setShowAll(x=>!x)}>{showAll?"一部を閉じる":"全"+shown.length+"区域を見る"}</button>}</>:<p>表示可能な区域なし。</p>}<p>発表区域は重複除外。MYは代表地点50km以内の参考表示で、正確な区域包含や地点予報ではありません。</p>{visibleWarnings&&<p>保存情報生成 {timeLabel(visibleWarnings.generatedAt)}。読取 {((warningDisplay.readState==="previous"?lastWarningReadAt:warningsReadAt) ? timeLabel((warningDisplay.readState==="previous"?lastWarningReadAt:warningsReadAt)!) : "時刻未取得")}。出典：気象庁。配信鮮度の独立確認は未接続。</p>}<Link href={existingHref("/emergency")}>警報・気象解説・短時間大雪の詳細</Link><p>解説本文・短時間大雪本文は未接続。<a href="https://www.jma.go.jp/bosai/warning/">気象庁</a></p></details>
    </section>
    <section className={styles.register} id="register-place">
      <div className={styles.registerHead}><div><strong>{local?"表示する地域を追加":"ここを、あなたの画面に。"}</strong><p>地域を登録すると、身近な天気・暮らしの変化・空の楽しみにフォーカス。</p></div></div>
      <div className={styles.registerActions}><button type="button" onClick={()=>openRegister("gps")}>{gpsState==="loading"?"現在地確認中…":"◎ 現在地で登録"}</button><button type="button" onClick={()=>openRegister("search")}>⌕ 住所・地名で検索</button></div>
      {registerMode==="gps"&&<div className={styles.registerForm} role="status">{gpsState==="loading"?<p>現在地を取得中…</p>:gpsState==="error"?<p>{gpsError}</p>:gpsFix?<><strong>{townState==="ready"&&town?town.name:townState==="loading"?"地名確認中…":"町名判定不能"}</strong><p>GPS精度 {gpsFix.accuracy===null?"不明":gpsFix.accuracy+"m"}</p></>:<p>現在地を取得してください。</p>}</div>}
      {registerMode==="search"&&<div className={styles.registerForm}>
        <form onSubmit={e=>{e.preventDefault();void searchPlace();}} className={styles.searchForm}><input className={styles.input} aria-label="住所・地名・施設名" maxLength={100} value={query} onChange={e=>{setQuery(e.target.value);++searchGeneration.current;setSearchState("idle");setSearchResults([]);setSearchSelected(null);}} placeholder="住所・駅・施設名など"/><button disabled={searchState==="loading"||query.trim().length<2} type="submit">検索</button></form>
        <small>検索した文字列のみ既存の検索サービスへ送信します。GPS座標は送信しません。検索結果：OpenStreetMap／Geolonia。</small>
        {searchState==="error"&&<p role="status">検索できませんでした。少し時間をおいてください。</p>}
        {searchState==="loading"&&<p role="status">検索中…</p>}
        {searchState==="ready"&&!searchResults.length&&<p>見つかりません。地名を詳しく入力してください。</p>}
        {searchResults.map(result=><button key={result.id} className={styles.searchResult} aria-pressed={searchSelected?.id===result.id} type="button" onClick={()=>{setSearchSelected(result);setPreviewLabel("");}}><strong>{result.displayName}</strong><small>{result.displayAddress}</small></button>)}
      </div>}
      {registerMode&&previewPublic&&((registerMode==="gps"&&gpsFix&&gpsState==="success")||(registerMode==="search"&&searchSelected))&&<form className={styles.registerForm} onSubmit={e=>{e.preventDefault();savePreviewPlace();}}><label>地点名<input className={styles.input} value={previewLabel} maxLength={30} onChange={e=>setPreviewLabel(e.target.value)} placeholder={registerMode==="gps"?town?.name??"現在地":searchSelected?.displayName??"検索地点"}/></label><button type="submit">この地点を表示用に仮登録</button><small>通知・見張りOFF。本番MYには保存されません（再読み込みで消えます）。</small></form>}
      {previewStatus&&<p role="status">{previewStatus}</p>}
      {registerMode&&<button className={styles.cancelRegister} type="button" onClick={()=>{cancelRegistrationGps();setRegisterMode(null);++searchGeneration.current;setSearchState("idle");setSearchResults([]);setSearchSelected(null);}}>閉じる</button>}
      <details className={styles.compactDetails}><summary>検証版について</summary><p>本番MYは未接続。GPS取得と検索は表示専用の仮登録です。登録済み地点の通知設定は変えません。</p><Link href={existingHref("/my-amefuru")}>既存MYを管理</Link></details>
    </section>
    <section className={styles.panel} id="life"><div className={styles.sectionHead}><h2>暮らしのさきどり</h2><span className={styles.pill}>未接続</span></div><p className={styles.source}>天気から波及する、移動・暮らしへの影響。</p><strong>{local?"周辺":"全国"}　<small>実際の情報は未取得</small></strong>
      <div className={styles.lifeRows}>{[["路","道路","予防的・突発的通行止め"],["鉄","鉄道","計画運休"],["電","停電","停電・復旧情報"],["便","宅配","遅延・集配停止"]].map(([icon,name,desc])=><div key={name}><span className={styles.lifeIcon}>{icon}</span><span><strong>{name}</strong><small>{desc}</small></span><small>未取得</small></div>)}</div>
      <details className={styles.compactDetails}><summary>情報の読み方・接続予定</summary>無料の公式発表を接続する予定です。未取得は異常なしを示しません。</details></section>
    {canShowScenery&&<section className={styles.scenic} aria-label="景色のさきどり"><div className={styles.scenicHead}><strong>景色のさきどり</strong><small>{local?"参考の景色（再現）":"全国の景色（再現）"}</small></div>
      {playClip?<video key={clip.id} src={clipBase+clip.id+".mp4?v=8"} muted playsInline autoPlay controls onEnded={()=>{setPlayClip(false);setClipIndex(i=>(i+1)%clips.length);}} onError={()=>setPlayClip(false)} preload="none" />:<div className={styles.scenicStill}><img src={clipBase+clip.id+".jpg?v=8"} alt={clip.title+"のCG再現"} loading="lazy"/></div>}
      <div className={styles.scenicBody}><small>実データからCG再現・演出</small><strong>{clip.title}</strong><p>{clip.note}</p><div className={styles.scenicActions}><button type="button" onClick={()=>setPlayClip(v=>!v)}>{playClip?"停止":"▶ 再生"}</button><button type="button" onClick={()=>{setPlayClip(false);setClipIndex(i=>(i+1)%clips.length);}}>次へ</button></div><small>{clip.credit}　実写・実況ではありません。</small></div>
      <details><summary>景色の形状データ・検証結果</summary><p>富士山・桜島は標高データ、スカイツリーは簡略LOD2外形。天体・天気は演出。観賞日時・地点は未計算。</p><a href="https://sakidori-home-lab.miyazaki1016.chatgpt.site">形状検証の試作</a></details></section>}
    <section className={styles.panel} id="sky"><div className={styles.sectionHead}><h2>いいことのさきどり</h2><small>空・季節</small></div><details className={styles.goodDetails}><summary><span className={styles.moonIcon}>☾</span><span><strong>次に空を見上げる日</strong><small>{sky?sky.name:"満月・ダイヤモンド富士・ISS"}</small></span><b>＋</b></summary>{local&&<p>選択地点からの観賞条件は未計算。全国の公式予定です。</p>}{sky?<><p>{sky.date} {sky.timeLabel??""} · {sky.note}</p><a href={sky.sourceUrl}>{sky.sourceLabel??"国立天文台"}</a>{sky.pagePath&&<Link href={existingHref(sky.pagePath)}>詳細</Link>}</>:<p>次の予定は未掲載。</p>}<p><Link href={existingHref("/sky")}>空の予定を見る</Link> · <a href="https://live-japan-landscape-lab.miyazaki1016.chatgpt.site">地球儀の試作</a></p></details></section>
    {local&&<details className={styles.panel}><summary>全国の広域情報</summary>{visibleWarnings===null?<p>取得できません。</p>:<AreaList areas={areas.slice(0,4)}/>}<button type="button" className={styles.more} onClick={()=>{clearGps();setNational(true);}}>全国画面に切り替える</button></details>}
    <nav className={styles.nav}><a href="#register-place">⌂<span>地点登録</span></a><a href="#national-map" onClick={()=>{clearGps();setNational(true);}}>◎<span>全国</span></a><a href="#life">⌁<span>暮らし</span></a><a href="#sky">☾<span>空の楽しみ</span></a></nav>
    <footer className={styles.footer}>検証用UI・本番登録なし。未取得を安全と表示しません。<br/>夜景：EOG VIIRS（蓄積データ）／地形：国土地理院 標高タイル、PLATEAU 墨田区2025（加工）</footer>
  </main>;
}
