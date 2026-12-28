"use client";

import { useEffect, useRef, useState } from "react";
import type { LatLng, Map as LeafletMap, Coords, DoneCallback } from "leaflet";
import { forecastTime, type NationalForecastFrame } from "../../lib/weather/rain/nationalForecastSnapshot";
import {
  FORECAST_COVERAGE_ZOOM, FORECAST_MARKER_SIZE, forecastMarkersOverlap, forecastMarkerZIndex, missingLandOverlay,
} from "../../lib/weather/rain/nationalForecastMapOverlay";
import { GLOW_CLUSTER_MAX_ZOOM, GLOW_INITIAL_ZOOM, initialGlowBounds, initialGlowCenter } from "../../lib/weather/rain/nationalForecastMap";
import { rainCaseHref, type ActiveRainCaseSlugs } from "../../lib/weather/rain/nationalRainCaseDisplay";
import { hazardHrefFromNationalMap } from "../../lib/weather/hazard/hazardMapHandoff";
import type { EmergencyView } from "../../lib/weather/jmaXml/jmaEmergency";
import { warningAreas, warningBadge, HOME_POINT_ZOOM, HOME_MAX_ZOOM, type HomePoint, type HomeGpsFix } from "../../lib/weather/home/adaptiveHome";
import municipalityPoints from "../../lib/weather/rain/nationalMapMunicipalityPoints.json";
import { solarRaster, solarAltitude, sunPosition } from "../../lib/weather/solarAmbience";
import styles from "./live-japan-forecast-map.module.css";

const colors = { 30: "#FF9900", 50: "#FF2800", 80: "#B40068" };
const japan: [[number, number], [number, number]] = [[24.2, 122.7], [45.7, 146.0]];
const regionalZoom = 7;
const municipalZoom = 9;
const labelTime = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit" });
const representatives: Record<string, number[] | undefined> = municipalityPoints;
type Area = NationalForecastFrame["municipalities"][number];
type MarkerGroup = { location: LatLng; areas: Area[] };

function overview(map: LeafletMap) {
  map.fitBounds(japan, { padding: [18, 18], maxZoom: 6, animate: true });
}

function popupDetails(areas: Area[], peaks: ReadonlyMap<string, { time: string }>, caseSlugs: ActiveRainCaseSlugs, casePreparing: boolean, previewPublic = false) {
  const content = document.createElement("div");
  content.className = styles.markerDetails;
  const showArea = (area: Area) => {
    const name = document.createElement("strong");
    name.textContent = `${area.prefecture} ${area.municipality}`;
    const detail = document.createElement("span");
    const time = peaks.get(area.code)?.time;
    const hours = time ? `${labelTime.format(forecastTime(time))}の予報・` : "";
    detail.textContent = `${hours}${area.minimumMmPerHour} mm/h以上`;
    content.replaceChildren(name, detail);
    if (casePreparing && !rainCaseHref(caseSlugs[area.code], area.code)) {
      const preparing = document.createElement("span");
      preparing.className = styles.casePreparing;
      preparing.textContent = "事案ページは準備中です";
      content.append(preparing);
    }
  };
  if (areas.length === 1) {
    showArea(areas[0]);
  } else {
    for (const area of areas) {
      const href = rainCaseHref(caseSlugs[area.code], area.code);
      if (href) {
        const link = document.createElement("a");
        link.href = previewPublic ? "https://emergencyalert.news" + href : href;
        link.textContent = `${area.prefecture} ${area.municipality}の事案を見る`;
        content.append(link);
        continue;
      }
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `${area.prefecture} ${area.municipality}・${area.minimumMmPerHour} mm/h以上`;
      button.onclick = () => {
        showArea(area);
        content.tabIndex = -1;
        content.focus();
      };
      content.append(button);
    }
  }
  return content;
}

export type AdaptiveMapContext = { point: HomePoint | null; warnings: EmergencyView | null; previewPublic?: boolean; gps?: HomeGpsFix | null; focusRevision?: number; focusLabel?: string; layer?: "warning"|"rain"|"snow"; scene?:"live"|"day"|"dusk"|"night" };

export default function LiveJapanForecastMap({ frame, peaks, caseSlugs, casePreparing = false, glow = false, home }: {
  glow?: boolean;
  home?: AdaptiveMapContext;
  frame?: NationalForecastFrame;
  peaks: ReadonlyMap<string, { time: string }>;
  caseSlugs: ActiveRainCaseSlugs;
  casePreparing?: boolean;
}) {
  const element = useRef<HTMLDivElement>(null);
  const initialViewApplied = useRef(false);
  const [map, setMap] = useState<LeafletMap>();
  const [polledEmergency, setEmergency] = useState<EmergencyView | null>(null);
  const homeMode = home !== undefined;
  const homeScene=home?.scene;
  const ambiance=glow||homeScene!==undefined;
  const visualDate=()=>{const date=new Date();if(!homeScene||homeScene==="live")return date;const jst=new Date(date.getTime()+9*3600_000);jst.setUTCHours(homeScene==="day"?12:homeScene==="dusk"?17:22,0,0,0);return new Date(jst.getTime()-9*3600_000);};
  const previewPublic = home?.previewPublic === true;
  const emergency = homeMode ? home.warnings : polledEmergency;
  const focusLat = home?.point?.[0], focusLon = home?.point?.[1];
  const emergencyFramed = useRef(false);
  const gps = home?.gps;
  const gpsRevision = gps?.capturedAt;
  const focusRevision=home?.focusRevision;
  const focusLabel=home?.focusLabel;

  // Emergency Mode (case #407): poll the current warning state so the
  // flat map switches together with the globe.
  useEffect(() => {
    if (homeMode) return;
    let alive = true;
    const load = async () => {
      try {
        const response = await fetch("/api/emergency/current", { cache: "no-store" });
        if (!response.ok) return;
        const view = (await response.json()) as EmergencyView;
        if (alive) setEmergency(view);
      } catch {
        // Keep the previous state; the next refresh retries.
      }
    };
    void load();
    const id = setInterval(load, 60_000);
    return () => { alive = false; clearInterval(id); };
  }, [homeMode]);

  // Emergency markers follow the same tiers as the globe (owner
  // decision 2026-12-18): only the face tier (alert level 5) gets
  // markers and framing here. Level 4 shows the band below; level 3
  // (plain 警報) stays on the /emergency list only, so the flat map
  // never shouts louder than the globe for the same warning.
  useEffect(() => {
    if (!map) return;
    let disposed = false;
    let layer: { remove: () => void } | undefined;
    void import("leaflet").then(L => {
      if (disposed) return;
      const facePoints = (emergency?.items ?? [])
        .filter(item => item.point && !item.cancelled && item.tier === "face");
      if (!emergency?.faceActive || !facePoints.length) {
        emergencyFramed.current = false;
        return;
      }
      const group = L.layerGroup().addTo(map);
      layer = group;
      for (const item of facePoints) {
        L.circleMarker([item.point![0], item.point![1]], {
          radius: 11, color: "#FF2D20", weight: 2, fillColor: "#FF2D20", fillOpacity: 0.75,
        }).addTo(group).bindTooltip(`${item.kindName}：${item.areaName}`, { direction: "top" });
      }
      if (!emergency.faceActive) emergencyFramed.current = false;
      if (emergency.faceActive && facePoints.length && !emergencyFramed.current) {
        emergencyFramed.current = true;
        map.fitBounds(L.latLngBounds(facePoints.map(item => [item.point![0], item.point![1]] as [number, number])),
          { padding: [36, 36], maxZoom: 9 });
      }
    });
    return () => { disposed = true; layer?.remove(); };
  }, [map, emergency]);

  // Only the isolated new home opts into grouped markers for every
  // warning kind. The existing theater / map face tiers are unchanged.
  useEffect(() => {
    if (!map || !homeMode || !emergency) return;
    let disposed = false;
    let layer: { remove: () => void } | undefined;
    void import("leaflet").then(L => {
      if (disposed) return;
      const group = L.layerGroup().addTo(map);
      layer = group;
      for (const area of warningAreas(emergency.items)) {
        if (!area.point) continue;
        const badges = document.createElement("span");
        // The transparent group is one >=44px target; keep the visible badges 20px tall.
        badges.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:inline-flex;align-items:center;justify-content:center;gap:2px;white-space:nowrap;width:max-content;min-width:44px;min-height:44px";
        for (const item of area.items) {
          const badge = document.createElement("span");
          const color = item.tier === "face" ? "#392040" : item.tier === "band" ? "#71286d" : "#b83239";
          Object.assign(badge.style,{display:"inline-block",fontSize:"11px",lineHeight:"20px",height:"20px",padding:"0 4px",background:color,color:"white",fontWeight:"700",border:"1px solid white",borderRadius:"5px"});
          badge.textContent = warningBadge(item);
          badges.append(badge);
        }
        const content = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = area.areaName + "（代表地点）";
        content.append(title);
        for (const item of area.items) {
          const line = document.createElement("p");
          line.textContent = item.kindName + " ／ " + item.reportDateTime;
          content.append(line);
        }
        const link = document.createElement("a");
        link.href = previewPublic ? "https://emergencyalert.news/emergency" : "/emergency";
        link.textContent = "警報の詳細";
        content.append(link);
        const marker = L.marker([area.point[0],area.point[1]],{
          icon:L.divIcon({className:"adaptive-warning-pin",html:badges,iconSize:[44,44],iconAnchor:[22,22]}),
          title:area.areaName + " " + area.items.map(i=>i.kindName).join("・"),
          zIndexOffset:500
        }).addTo(group);
        marker.getElement()?.setAttribute("aria-label",area.areaName+" "+area.items.map(i=>i.kindName).join("・"));
        marker.bindPopup(content);
      }
    });
    return () => { disposed = true; layer?.remove(); };
  }, [map, homeMode, emergency,previewPublic]);

  // Follow the user's selected registered place; never override the
  // existing level-5 emergency framing while that mode is active.
  useEffect(() => {
    if (!map || !homeMode || emergency?.faceActive) return;
    if (focusLat !== undefined && focusLon !== undefined) map.setView([focusLat,focusLon],HOME_POINT_ZOOM,{animate:false});
    else overview(map);
  }, [map,homeMode,focusLat,focusLon,emergency?.faceActive,gpsRevision,focusRevision]);

  // The verified browser fix is a separate blue point, not a rainfall or
  // warning marker. Never change emergency framing to show the point.
  useEffect(() => {
    if (!map || !homeMode || focusLat===undefined || focusLon===undefined) return;
    let disposed=false;
    let layer:{remove:()=>void}|undefined;
    void import("leaflet").then(L=>{
      if(disposed)return;
      const group=L.layerGroup().addTo(map);
      layer=group;
      const dot=document.createElement("span");
      dot.style.cssText="display:block;width:18px;height:18px;background:#1678d8;border:3px solid white;border-radius:50%;box-shadow:0 0 0 1px #1257a1";
      const caption=gps?"現在地（端末取得）":(focusLabel??"選択地点");
      L.marker([focusLat,focusLon],{
        icon:L.divIcon({className:"adaptive-gps-point",html:dot,iconSize:[18,18],iconAnchor:[9,9]}),
        title:caption,alt:caption,zIndexOffset:-100
      }).addTo(group).bindTooltip(caption,{direction:"top"});
    });
    return()=>{disposed=true;layer?.remove();};
  },[map,homeMode,focusLat,focusLon,gps,focusLabel]);

  useEffect(() => {
    let disposed = false;
    let instance: LeafletMap | undefined;
    void import("leaflet").then(L => {
      if (disposed || !element.current) return;
      const homeTouch=homeMode && window.matchMedia("(pointer: coarse)").matches;
      instance = L.map(element.current, {
        minZoom: 2, maxZoom: homeMode?HOME_MAX_ZOOM:municipalZoom, zoomSnap: 0.25, zoomControl: false, scrollWheelZoom: false,
        ...(homeMode ? { dragging: !homeTouch, doubleClickZoom: !homeTouch, touchZoom: true } : {}),
      });
      overview(instance);
      L.control.zoom({ position: "bottomright" }).addTo(instance);
      L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png", {
        attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html">地理院タイル</a>',
      }).addTo(instance);
      instance.attributionControl.addAttribution('<a href="https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html">行政区域データ（加工）</a>');
      setMap(instance);
    });
    return () => { disposed = true; instance?.remove(); };
  }, []);

  // Case #361: frame the glow map once, when the first frame arrives —
  // Nagano at zoom 6.5 when quiet, otherwise the densest cluster of the
  // strongest tier. Never re-frame after that; the 全体表示 button and the
  // user's own pan/zoom keep control.
  // Case #363: the zoom follows the cluster's spread — fit the winning
  // cluster's bounds, clamped to [6.5, 8], so a tight cluster opens
  // closer and a wide one keeps every glowing point in frame.
  useEffect(() => {
    if (!map || !glow || homeMode || !frame || initialViewApplied.current) return;
    initialViewApplied.current = true;
    const center = initialGlowCenter(frame.municipalities, representatives);
    let zoom = GLOW_INITIAL_ZOOM;
    const bounds = initialGlowBounds(frame.municipalities, representatives);
    if (bounds) {
      const fitted = map.getBoundsZoom(bounds, false);
      zoom = Math.min(GLOW_CLUSTER_MAX_ZOOM, Math.max(GLOW_INITIAL_ZOOM, fitted));
    }
    map.setView(center, zoom, { animate: false });
  }, [map, frame, glow, homeMode]);

  useEffect(() => {
    if (!map || !ambiance) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("leaflet").then(L => {
      if (disposed) return;
      const pane = map.getPane("solarAmbience") ?? map.createPane("solarAmbience");
      pane.style.zIndex = "250";
      pane.style.pointerEvents = "none";
      const layer = L.layerGroup().addTo(map);
      const render = () => {
        const url = solarRaster(visualDate());
        if (!url) return;
        layer.clearLayers();
        L.imageOverlay(url, [[-85.05112878, -180], [85.05112878, 180]], { pane: "solarAmbience", interactive: false }).addTo(layer);
      };
      render();
      const timer = window.setInterval(render, 120_000);
      cleanup = () => { window.clearInterval(timer); layer.remove(); };
    });
    return () => { disposed = true; cleanup?.(); };
  }, [map, ambiance, homeScene]);

  useEffect(() => {
    if (!map || !ambiance) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const controller = new AbortController();
    void (async () => {
      const response = await fetch("/viirs/manifest.json", { signal: controller.signal });
      if (!response.ok) return;
      const manifest = await response.json();
      if (!manifest.credit || !manifest.sha256 || !manifest.sourceUrl) return;
      const L = await import("leaflet");
      if (disposed) return;
      const pane = map.getPane("viirsLights") ?? map.createPane("viirsLights");
      pane.style.zIndex = "260";
      pane.style.pointerEvents = "none";
      const options = { pane: "viirsLights", minZoom: 2, maxNativeZoom: 7, bounds: L.latLngBounds([[23,122],[47,155]]), attribution: String(manifest.credit).replace(/[&<>"']/g, "") };
      const tiles = new Map<HTMLCanvasElement, { image: HTMLImageElement; coords: {x:number;y:number;z:number} }>();
      function paint(canvas: HTMLCanvasElement, image: HTMLImageElement, coords: {x:number;y:number;z:number}) {
        const ctx = canvas.getContext("2d");
        if (!ctx || !image.complete || !image.naturalWidth) return;
        ctx.clearRect(0,0,256,256);
        ctx.drawImage(image,0,0,256,256);
        const pixels = ctx.getImageData(0,0,256,256);
        const sun = sunPosition(visualDate());
        const n = 2 ** coords.z;
        for (let y=0;y<256;y++) {
          const lat = Math.atan(Math.sinh(Math.PI*(1-2*(coords.y+(y+.5)/256)/n)))*180/Math.PI;
          for (let x=0;x<256;x++) {
            const lon = (coords.x+(x+.5)/256)/n*360-180;
            const t = Math.max(0,Math.min(1,(-solarAltitude(lat,lon,sun)-1)/12));
            pixels.data[(y*256+x)*4+3] *= t*t*(3-2*t);
          }
        }
        ctx.putImageData(pixels,0,0);
      }
      class ViirsGridLayer extends L.GridLayer {
      protected createTile(coords: Coords, done: DoneCallback): HTMLElement {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 256;
        const image = new Image();
        tiles.set(canvas,{image,coords});
        image.onload = () => { if (!disposed && tiles.has(canvas)) paint(canvas,image,coords); done(undefined,canvas); };
        image.onerror = () => { done?.(new Error("VIIRS tile unavailable"),canvas); };
        image.src = `/viirs/${coords.z}/${coords.x}/${coords.y}.png`;
        return canvas;
      }
      }
      const layer = new ViirsGridLayer(options);
      layer.on("tileunload", event => {
        if (event.tile instanceof HTMLCanvasElement) tiles.delete(event.tile);
      });
      layer.addTo(map);
      const timer = window.setInterval(() => { for (const [canvas,{image,coords}] of tiles) paint(canvas,image,coords); },120_000);
      cleanup = () => { window.clearInterval(timer); layer.remove(); tiles.clear(); };
    })().catch(() => { /* No observed night-light data: do not fabricate lights. */ });
    return () => { disposed = true; controller.abort(); cleanup?.(); };
  }, [map, ambiance, homeScene]);

  useEffect(() => {
    if (!map || !frame) return;
    let disposed = false;
    let removeLayers: (() => void) | undefined;
    void import("leaflet").then(L => {
      if (disposed) return;
      const masks = L.layerGroup().addTo(map);
      const markers = L.layerGroup().addTo(map);
      for (const tile of frame.tileCoverage ?? []) {
        if (tile.basetime) continue;
        const { url, southwest, northeast } = missingLandOverlay(tile.x, tile.y);
        const bounds = L.latLngBounds(
          map.unproject(southwest, FORECAST_COVERAGE_ZOOM),
          map.unproject(northeast, FORECAST_COVERAGE_ZOOM),
        );
        L.imageOverlay(url, bounds, { opacity: 0.65, interactive: false }).addTo(masks);
      }

      function renderMarkers() {
        if (!map) return;
        markers.clearLayers();
        const zoom = map.getZoom();
        const groups = new Map<string, MarkerGroup>();
        for (const area of frame?.municipalities ?? []) {
          const representative = representatives[area.code];
          const tile = area.radarTile;
          const individual = representative && (zoom >= regionalZoom || !tile);
          if (!individual && !tile) continue;
          const key = individual ? area.code : `${tile!.x}/${tile!.y}`;
          const group = groups.get(key);
          if (group) group.areas.push(area);
          else {
            const location = individual ? L.latLng(representative[0], representative[1])
              : map.unproject([(tile!.x + 0.5) * 256, (tile!.y + 0.5) * 256], 10);
            groups.set(key, { location, areas: [area] });
          }
        }
        const points = [...groups.values()];
        for (const { areas, location } of points) {
          const tier = areas.reduce((largest, area) =>
            area.minimumMmPerHour > largest ? area.minimumMmPerHour : largest, areas[0].minimumMmPerHour);
          const marker = document.createElement("span");
          marker.className = styles.areaMarker;
          marker.dataset.tier = String(tier);
          marker.dataset.municipalities = String(areas.length);
          marker.style.backgroundColor = colors[tier];
          marker.textContent = glow ? "" : String(tier);
          if (glow) {
            marker.style.backgroundColor = colors[tier];
            marker.style.boxShadow = tier === 80 ? `0 0 8px 4px ${colors[tier]}, 0 0 22px 8px ${colors[tier]}88` : tier === 50 ? `0 0 8px 3px ${colors[tier]}` : `0 0 6px 2px ${colors[tier]}99`;
            marker.style.width = marker.style.height = tier === 80 ? "12px" : tier === 50 ? "9px" : "7px";
            marker.style.margin = "auto";
            marker.style.border = "0";
            marker.style.transform = `translateY(${(FORECAST_MARKER_SIZE - (tier === 80 ? 12 : tier === 50 ? 9 : 7)) / 2}px)`;
          }
          const title = areas.map(area => area.municipality).join("、");
          const point = L.marker(location, {
            icon: L.divIcon({ className: "", html: marker, iconSize: [FORECAST_MARKER_SIZE, FORECAST_MARKER_SIZE] }),
            title,
            zIndexOffset: forecastMarkerZIndex(tier),
          }).addTo(markers);
          point.getElement()?.setAttribute("aria-label", title);
          point.on("click", () => {
            if (zoom < municipalZoom) {
              map.closePopup();
              map.flyTo(location, zoom < regionalZoom ? regionalZoom : municipalZoom, { duration: 0.65 });
              return;
            }
            const origin = map.latLngToLayerPoint(location);
            const nearby = points.filter(candidate => forecastMarkersOverlap(origin, map.latLngToLayerPoint(candidate.location)))
              .flatMap(candidate => candidate.areas)
              .sort((a, b) => b.minimumMmPerHour - a.minimumMmPerHour);
            const caseHref = nearby.length === 1 ? rainCaseHref(caseSlugs[nearby[0].code], nearby[0].code) : undefined;
            if (caseHref) {
              window.location.assign(previewPublic ? "https://emergencyalert.news"+caseHref : caseHref);
              return;
            }
            L.popup({ className: styles.markerPopup }).setLatLng(location)
              .setContent(popupDetails(nearby, peaks, caseSlugs, casePreparing,previewPublic)).openOn(map);
          });
        }
      }

      renderMarkers();
      map.on("zoomend", renderMarkers);
      removeLayers = () => {
        map.off("zoomend", renderMarkers);
        map.closePopup();
        markers.remove();
        masks.remove();
      };
    });
    return () => { disposed = true; removeLayers?.(); };
  }, [map, frame, peaks, caseSlugs, casePreparing, glow,previewPublic]);

  // Emergency band (levels 5 and 4), same rule as the globe: level 3
  // never raises the band, and a face-tier item speaks alone.
  const bandItems = (emergency?.items ?? []).filter(item => item.tier !== "layer");
  const bandShown = bandItems.some(item => item.tier === "face")
    ? bandItems.filter(item => item.tier === "face")
    : bandItems;

  return <div className={`${styles.mapShell} ${glow ? styles.glowShell : ""} ${homeMode ? styles.homeShell : ""}`}>
    <div ref={element} className={styles.map} role="region" aria-label="日本地図・全国の大雨予報" />
    {homeMode&&<span className={styles.touchHint}>2本指で移動・拡大</span>}
    {!homeMode && emergency?.bandActive && (
      <a href={previewPublic?"https://emergencyalert.news/emergency":"/emergency"} className={styles.emergencyBand}>
        <strong>緊急 {[...new Set(bandShown.map(item => item.kindName))].join("・")}</strong>
        <span>{bandShown.find(item => !item.cancelled)?.headline ?? bandShown[0]?.headline}</span>
      </a>
    )}
    <button type="button" className={styles.overview} disabled={!map} onClick={() => {
      if (!map) return;
      map.closePopup();
      overview(map);
    }}>全体表示</button>
    {!glow && (
      <button type="button" className={styles.hazardHandoff} disabled={!map} onClick={() => {
        if (!map) return;
        // Issue #493: hand the viewed centre (never the reader's own
        // location) to the hazard map, at a zoom where inundation
        // areas stay readable.
        const center = map.getCenter();
        const href=hazardHrefFromNationalMap([center.lat, center.lng], map.getZoom());
        window.location.assign(previewPublic ? "https://emergencyalert.news"+href : href);
      }}>ハザードマップで見る</button>
    )}
  </div>;
}
