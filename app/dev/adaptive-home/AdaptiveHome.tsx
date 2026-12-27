"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { EmergencyView } from "@/lib/weather/jmaXml/jmaEmergency";
import type { SkyEvent } from "@/lib/weather/skyEvents";
import { warningAreas, nearbyWarningAreas, validHomePoint, type WarningArea } from "@/lib/weather/home/adaptiveHome";
import NationalHeavyRainForecast from "@/app/components/NationalHeavyRainForecast";
import styles from "./adaptive-home.module.css";

type SavedPlace = { id: string; label: string; enabled: boolean; notifications_enabled: boolean; latitude: number | string | null; longitude: number | string | null };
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
  const [national,setNational] = useState(false);
  const [showAll,setShowAll] = useState(false);
  // Read the existing signed-in user's own watch_targets. No implicit
  // sign-in, location lookup, registration, notification toggle, or mutation.
  useEffect(()=>{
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
  },[]);
  useEffect(()=>{
    const refresh=()=>{if(document.visibilityState==="visible")router.refresh();};
    const timer=window.setInterval(refresh,60_000);
    document.addEventListener("visibilitychange",refresh);
    return ()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",refresh);};
  },[router]);
  const place=placeState.status==="ready"?placeState.places.find(p=>p.id===selectedId):undefined;
  const local=Boolean(place&&!national);
  const point=useMemo(()=>local&&place?validHomePoint(place.latitude,place.longitude):null,[local,place]);
  const areas=useMemo(()=>warningAreas(warnings?.items??[]),[warnings]);
  const near=useMemo(()=>point?nearbyWarningAreas(areas,point):[],[areas,point]);
  const shown=local?near:areas;
  const priority=warnings?.faceActive?"face":warnings?.bandActive?"band":areas.length?"layer":null;
  const mapContext=useMemo(()=>({point,warnings,previewPublic}),[point,warnings,previewPublic]);
  const existingHref=(path:string)=>previewPublic?"https://emergencyalert.news"+path:path;
  const topTitle=local?place?.label+"のこれから":"日本のいま、このあと";
  return <main className={styles.shell}>
    <header className={styles.header}><div><span className={styles.brand}>さきどり</span><small>暮らしを、少し先回りする。</small></div><Link href={existingHref("/")}>現行トップ</Link></header>
    <div className={styles.lab}>検証用画面 · 既存の実データを読むだけ · 通知・登録は変更しません{previewPublic?"（本番公開APIから読取）":""}</div>
    <div className={styles.switcher}>
      <button type="button" aria-pressed={!local} onClick={()=>setNational(true)}>全国</button>
      <button type="button" aria-pressed={local} disabled={!place} onClick={()=>setNational(false)}>MY地域</button>
      {placeState.status==="loading"?<small role="status">登録地点を確認中</small>:placeState.status==="unavailable"?<small role="status">登録地点を取得できません</small>:!place?<Link href={existingHref("/my-amefuru")}>登録地点を管理</Link>:<label><span className={styles.sr}>表示する登録地点</span><select value={selectedId??""} onChange={e=>{setSelectedId(e.target.value);setNational(false);}}>{placeState.places.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>}
    </div>
    {previewPublic&&<p className={styles.source}>このプレビューのURLでは本番MYのブラウザ登録・ログイン状態は共有しません。本人登録の表示動作は別途確認します。</p>}
    {priority&&<section className={styles.alert} data-tier={priority} aria-label="警報情報">
      <strong>{priority==="face"?"最優先の緊急情報":priority==="band"?"緊急の気象・防災情報":"発表中の警報情報"}</strong>
      <span>{areas.length?Array.from(new Set(areas.flatMap(a=>a.items.map(i=>i.kindName)))).join("・"):"解除後の表示保持中（現行仕様）"}</span><Link href={existingHref("/emergency")}>公式発表の詳細を見る</Link>
    </section>}
    <section className={styles.panel} aria-labelledby="home-title">
      <h1 id="home-title">{topTitle}</h1>
      {local&&place&&<><p>既存のMY登録地点を表示に使用しています。</p><p>見張り：{place.enabled?"ON":"OFF"}　地点の通知設定：{place.notifications_enabled?"ON":"OFF"}　<Link href={existingHref("/my-amefuru")}>管理</Link></p>{!point&&<p role="status">登録地点の座標が未取得です（地図は全国表示）。</p>}</>}
      <h2>{local?"周辺の警報":"全国の警報"}</h2>
      {warnings===null?<p role="status" className={styles.unknown}>警報の保存情報を取得できません。安全を確認したものではありません。</p>:<>
        <p className={styles.source}>気象庁発表をもとにした保存情報 · 読取 {timeLabel(warnings.generatedAt)} · 配信鮮度の独立確認は未接続</p>
        {local&&<p className={styles.source}>登録地点から代表地点50km以内の参考表示。発表区域の包含判定ではなく、位置未取得の警報は全国詳細で確認。</p>}
        {!shown.length?<p role="status">{local?"近傍の代表地点に該当する保存警報がありません。地点の警報有無は未判定です。":"取得した保存情報に発表中の警報はありません。最新発表の未取得がないことは確認していません。"}</p>:<>
        <p>{shown.length} 発表区域（情報種別のコード体系別。同一の大雨・大雪は同じ区域に表示）</p>
        <AreaList areas={showAll?shown:shown.slice(0,4)} />
        {shown.length>4&&<button type="button" className={styles.more} onClick={()=>setShowAll(x=>!x)}>{showAll?"一部を閉じる":"全"+shown.length+"区域を見る"}</button>}
        </>}
      </>}
      <Link href={existingHref("/emergency")}>全国の警報・解説・短時間大雪の情報</Link>
      <a className={styles.official} href="https://www.jma.go.jp/bosai/warning/">気象庁の警報情報</a>
    </section>
    <section className={styles.panel}>
      <h2>{local?"MY周辺の地図":"全国の雨・警報地図"}</h2>
      <p className={styles.source}>既存の全国大雨予報を再利用。雨の階級と警報は別表示。全国に戻る操作も可能。</p>
      <NationalHeavyRainForecast view="map" home={mapContext}/>
    </section>
    <section className={styles.panel}>
      <h2>いいことのさきどり</h2>
      {local&&<p className={styles.source}>MY地点からの観賞条件は未計算。以下は全国の公式予定です。</p>}
      {priority&&<p className={styles.source}>警報情報を優先しています。</p>}
      {sky?<><strong>{sky.name}</strong><p>{sky.date} {sky.timeLabel??""}</p><p>{sky.note}</p><a href={sky.sourceUrl}>{sky.sourceLabel??"国立天文台"}</a>{sky.pagePath&&<Link href={existingHref(sky.pagePath)}>詳細</Link>}</>:<p>次の予定は未掲載。</p>}
      <p><Link href={existingHref("/sky")}>空の予定を見る</Link></p>
    </section>
    {local&&<details className={styles.panel}><summary>全国の広域情報</summary>{warnings===null?<p>取得できません。</p>:<AreaList areas={areas.slice(0,4)}/>}<button type="button" className={styles.more} onClick={()=>setNational(true)}>全国画面に切り替える</button></details>}
    <nav className={styles.nav}><Link href={existingHref("/")}>現行トップ</Link><Link href={existingHref("/my-amefuru")}>MY管理</Link><Link href={existingHref("/emergency")}>警報</Link><Link href={existingHref("/sky")}>空</Link></nav>
  </main>;
}
