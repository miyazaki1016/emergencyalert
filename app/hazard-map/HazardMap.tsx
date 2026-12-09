"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Map as LeafletMap } from "leaflet";
import {
  HAZARD_ATTRIBUTION, HAZARD_LAYERS, HAZARD_MAX_MAP_ZOOM,
  isSedimentLayer, toggleHazardLayer, toggleSedimentLayers, type HazardLayerId,
} from "../../lib/weather/hazard/hazardMapLayers";
import { HAZARD_LINK_ZOOM } from "../../lib/weather/hazard/hazardMapLink";
import styles from "./hazard-map.module.css";

// Dedicated hazard map (Issue #485): the reader checks the inundation
// zones around their own location. Geolocation follows the site's
// existing pattern (NearbySupport / MY): it runs only when the reader
// taps the 現在地 button, and the coordinates are used solely to centre
// this map in the browser — they are never sent to a server or stored.
//
// Layout (Issue #488, owner feedback on a real device): the map itself
// is fullscreen, and the source / coverage / caution texts lived in one
// fixed block below the map instead of floating over it — the floating
// panel covered much of the map, and the same notes were duplicated
// under the map. Only controls (現在地, layer toggles, zoom) stay on
// the map.
// Layout (Issue #496, owner instruction): the map view carries no
// heading block and no notes block at all — the notes moved to the
// bottom of the entrance page (page.tsx renders them there), because a
// reader who arrived from a warning link is here to read the map. The
// Leaflet attribution control stays on the map: it is part of the tile
// terms, not part of the moved notes.
// Entrance return (Issue #498, owner instruction): the way back to the
// entrance is a control on the map itself (next to 現在地）, because
// the text link below the fullscreen map sat a full viewport away and
// was effectively invisible. The link below the map was removed so the
// two do not duplicate each other.
// Sediment layers joined in Issue #490, once their 国土数値情報 terms
// were settled (see hazardMapLayers.ts). The toggle UI follows the
// NHK hazard map's shape: 土砂災害 is one group switch with the three
// kinds （土石流／急傾斜地の崩壊／地すべり） as sub-toggles.
//
// The screen can also be opened centred on a municipality with layers
// preselected (Issue #490): /emergency links here with the warned
// municipality's representative point in the query. Those coordinates
// are public reference data, not the reader's location.
const japan: [[number, number], [number, number]] = [[24.2, 122.7], [45.7, 146.0]];
const locateZoom = 14;

export interface HazardMapInitialView {
  center?: [number, number] | null;
  zoom?: number | null;
  layers?: HazardLayerId[];
}

export default function HazardMap({ center = null, zoom = null, layers = [] }: HazardMapInitialView) {
  const element = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<LeafletMap>();
  const [activeHazards, setActiveHazards] = useState<HazardLayerId[]>(layers);
  const [status, setStatus] = useState<string>("");
  const locating = useRef(false);
  const initialView = useRef({ center, zoom });

  useEffect(() => {
    let disposed = false;
    let instance: LeafletMap | undefined;
    void import("leaflet").then(L => {
      if (disposed || !element.current) return;
      instance = L.map(element.current, {
        minZoom: 2, maxZoom: HAZARD_MAX_MAP_ZOOM, zoomSnap: 0.25, zoomControl: false,
      });
      const { center: initialCenter, zoom: initialZoom } = initialView.current;
      if (initialCenter) {
        instance.setView(initialCenter, initialZoom ?? HAZARD_LINK_ZOOM);
      } else {
        instance.fitBounds(japan, { padding: [18, 18], maxZoom: 5 });
      }
      L.control.zoom({ position: "bottomright" }).addTo(instance);
      L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png", {
        attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html">地理院タイル</a>',
      }).addTo(instance);
      setMap(instance);
    });
    return () => { disposed = true; instance?.remove(); };
  }, []);

  // Portal tiles are read directly at display time, in their own pane
  // under any markers. The tile layer's attribution joins the map's
  // attribution control only while a hazard layer is on.
  useEffect(() => {
    if (!map) return;
    let disposed = false;
    let group: { remove: () => void } | undefined;
    void import("leaflet").then(L => {
      if (disposed) return;
      const pane = map.getPane("hazardMap") ?? map.createPane("hazardMap");
      pane.style.zIndex = "400";
      pane.style.pointerEvents = "none";
      const layerGroup = L.layerGroup().addTo(map);
      group = layerGroup;
      for (const layer of HAZARD_LAYERS) {
        if (!activeHazards.includes(layer.id)) continue;
        L.tileLayer(layer.tileUrl, {
          pane: "hazardMap",
          minZoom: layer.minZoom,
          maxZoom: layer.maxZoom,
          attribution: HAZARD_ATTRIBUTION,
        }).addTo(layerGroup);
      }
    });
    return () => { disposed = true; group?.remove(); };
  }, [map, activeHazards]);

  const locate = () => {
    if (!map || locating.current) return;
    if (!("geolocation" in navigator)) {
      setStatus("このブラウザでは位置情報を取得できませんでした。");
      return;
    }
    locating.current = true;
    setStatus("現在地を確認しています…");
    navigator.geolocation.getCurrentPosition(
      position => {
        locating.current = false;
        const { latitude, longitude } = position.coords;
        setStatus("");
        void import("leaflet").then(L => {
          L.circleMarker([latitude, longitude], {
            radius: 8, color: "#2563eb", weight: 2, fillColor: "#3b82f6", fillOpacity: 0.85,
          }).addTo(map).bindTooltip("現在地", { direction: "top" });
          map.flyTo([latitude, longitude], Math.max(map.getZoom(), locateZoom), { duration: 0.8 });
        });
      },
      () => {
        locating.current = false;
        setStatus("位置情報を取得できませんでした。ブラウザの位置情報の許可をご確認ください。");
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  };

  const mainLayers = HAZARD_LAYERS.filter(layer => !isSedimentLayer(layer.id));
  const sedimentLayers = HAZARD_LAYERS.filter(layer => isSedimentLayer(layer.id));
  const sedimentActiveCount = sedimentLayers.filter(layer => activeHazards.includes(layer.id)).length;

  return (
    <div>
      <div className={styles.mapShell}>
        <div ref={element} className={styles.map} role="region" aria-label="ハザードマップ" />
        <div className={styles.topControls}>
          <button type="button" className={styles.locate} disabled={!map} onClick={locate}>現在地</button>
          <Link href="/hazard-map" className={styles.backLink}>← 場所を選び直す</Link>
        </div>
        <div className={styles.hazardPanel}>
          <div className={styles.hazardToggles} role="group" aria-label="ハザードマップの表示切替">
            <span className={styles.hazardTitle}>表示する災害</span>
            {mainLayers.map(layer => (
              <button key={layer.id} type="button" aria-pressed={activeHazards.includes(layer.id)}
                className={activeHazards.includes(layer.id) ? styles.hazardOn : undefined}
                onClick={() => setActiveHazards(current => toggleHazardLayer(current, layer.id))}>
                {layer.label}
              </button>
            ))}
            <button type="button" aria-pressed={sedimentActiveCount === sedimentLayers.length}
              className={sedimentActiveCount > 0 ? styles.hazardOn : undefined}
              onClick={() => setActiveHazards(current => toggleSedimentLayers(current))}>
              土砂災害
            </button>
            {sedimentActiveCount > 0 && (
              <div className={styles.hazardSubToggles} role="group" aria-label="土砂災害の種類">
                {sedimentLayers.map(layer => (
                  <button key={layer.id} type="button" aria-pressed={activeHazards.includes(layer.id)}
                    className={activeHazards.includes(layer.id) ? styles.hazardOn : undefined}
                    onClick={() => setActiveHazards(current => toggleHazardLayer(current, layer.id))}>
                    {layer.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {status && <p role="status" className={styles.status}>{status}</p>}
    </div>
  );
}
