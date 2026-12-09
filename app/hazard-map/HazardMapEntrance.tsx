"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Map as LeafletMap } from "leaflet";
import {
  HAZARD_ENTRANCE_KINDS,
  hazardEntranceInitialLayers,
  hazardMapHref,
  matchHazardEntranceKind,
  type HazardEntranceKindId,
} from "../../lib/weather/hazard/hazardMapLink";
import type { HazardLayerId } from "../../lib/weather/hazard/hazardMapLayers";
import styles from "./hazard-map.module.css";

// Entrance to the hazard map (Issue #492, the owner's idea): like the
// portal's own front door and MYアメふる's place picker, the reader
// first chooses a place and a hazard kind here, then moves to the
// fullscreen map. Every route into the map — this entrance, the
// /emergency warning links, the map's own 現在地 button — opens the
// map through the same query parameters (hazardMapLink.ts).
//
// Place search reuses MY's existing route (/api/places/search, backed
// by lib/places/searchPlaces.ts): only the search text leaves the
// browser. The current-location and map-picker coordinates are never
// sent to any API; they only fill this site's own /hazard-map URL so
// the map view can open on the chosen point.

interface PlaceResult {
  id: string;
  displayName: string;
  displayAddress: string;
  latitude: number;
  longitude: number;
}

// MY's picker opens on Tokyo station; the same default keeps the two
// pickers feeling like one site.
const pickerDefault: [number, number] = [35.681236, 139.767125];

export default function HazardMapEntrance({ initialLayers = [] }: { initialLayers?: HazardLayerId[] }) {
  const router = useRouter();
  // null means the reader has not chosen a kind: a place chosen on its
  // own then opens the map with every layer on (owner decision,
  // 2026-12-09 — see hazardEntranceInitialLayers). A layers-only
  // arrival whose set is exactly one kind's bundle counts as that
  // kind chosen.
  const [kindId, setKindId] = useState<HazardEntranceKindId | null>(
    () => matchHazardEntranceKind(initialLayers)?.id ?? null,
  );

  const openAt = (latitude: number, longitude: number) => {
    router.push(hazardMapHref([latitude, longitude], hazardEntranceInitialLayers(kindId)));
  };

  // --- Address search (MY's existing search route) ---
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchStatus, setSearchStatus] = useState("");

  const search = async () => {
    const q = query.trim();
    if (q.length < 2) {
      setSearchStatus("住所や施設名を2文字以上入れてください。");
      return;
    }
    setSearching(true);
    setSearchStatus("場所を探しています…");
    setResults([]);
    try {
      const res = await fetch(`/api/places/search?q=${encodeURIComponent(q)}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      const json = (await res.json()) as { results: PlaceResult[] };
      setResults(json.results);
      setSearchStatus(json.results.length ? "見たい場所を選んでください。" : "見つかりませんでした。住所を少し詳しくしてみてください。");
    } catch {
      setSearchStatus("いま場所を検索できません。少しあとでもう一度試してください。");
    } finally {
      setSearching(false);
    }
  };

  // --- Current location ---
  const [locating, setLocating] = useState(false);
  const [locateStatus, setLocateStatus] = useState("");

  const openAtCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocateStatus("このブラウザでは位置情報を取得できませんでした。");
      return;
    }
    setLocating(true);
    setLocateStatus("現在地を確認しています…");
    navigator.geolocation.getCurrentPosition(
      position => {
        setLocating(false);
        openAt(position.coords.latitude, position.coords.longitude);
      },
      () => {
        setLocating(false);
        setLocateStatus("位置情報を取得できませんでした。ブラウザの位置情報の許可をご確認ください。");
      },
      // Same options as the map screen's own 現在地 button.
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  };

  // --- Map picker (MY's centre-pin pattern) ---
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerLat, setPickerLat] = useState(pickerDefault[0].toFixed(6));
  const [pickerLng, setPickerLng] = useState(pickerDefault[1].toFixed(6));
  const pickerElement = useRef<HTMLDivElement>(null);
  const pickerMap = useRef<LeafletMap | null>(null);

  useEffect(() => {
    if (!pickerOpen || pickerMap.current) return;
    let disposed = false;
    void import("leaflet").then(L => {
      if (disposed || !pickerElement.current || pickerMap.current) return;
      const instance = L.map(pickerElement.current, { center: pickerDefault, zoom: 14 });
      L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png", {
        attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html">地理院タイル</a>',
      }).addTo(instance);
      const syncCenter = () => {
        const center = instance.getCenter();
        setPickerLat(center.lat.toFixed(6));
        setPickerLng(center.lng.toFixed(6));
      };
      instance.on("moveend", syncCenter);
      syncCenter();
      pickerMap.current = instance;
    });
    return () => {
      disposed = true;
      pickerMap.current?.remove();
      pickerMap.current = null;
    };
  }, [pickerOpen]);

  const openAtPickerPoint = () => {
    const latitude = Number(pickerLat);
    const longitude = Number(pickerLng);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    openAt(latitude, longitude);
  };

  return (
    <div>
      <section className={styles.entranceCard} aria-label="最初に表示する災害">
        <h2 className={styles.entranceTitle}>災害の種類から選ぶ</h2>
        <p className={styles.entranceLead}>選んだ種類だけを、地図を開いたときに最初から表示します。選ばない場合は全部の災害を表示します。あとから地図の上でも切り替えられます。</p>
        <div className={styles.kindRow} role="group" aria-label="最初に表示する災害の種類">
          {HAZARD_ENTRANCE_KINDS.map(candidate => (
            <button
              key={candidate.id}
              type="button"
              aria-pressed={kindId === candidate.id}
              className={kindId === candidate.id ? styles.kindChipOn : styles.kindChip}
              onClick={() => setKindId(current => (current === candidate.id ? null : candidate.id))}
            >
              {candidate.label}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.entranceCard} aria-label="住所から探す">
        <h2 className={styles.entranceTitle}>住所から探す</h2>
        <p className={styles.entranceLead}>住所を入力することで、その地点の災害リスクを調べることができます。</p>
        <div className={styles.searchRow}>
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => { if (event.key === "Enter") void search(); }}
            placeholder="例：茨城県つくば市北郷1／国土地理院"
            aria-label="ハザードマップで見たい場所を検索"
            className={styles.searchInput}
          />
          <button type="button" onClick={() => void search()} disabled={searching} className={styles.actionButton}>
            検索
          </button>
        </div>
        {searchStatus && <p role="status" className={styles.entranceStatus}>{searchStatus}</p>}
        {results.map(place => (
          <button
            key={place.id}
            type="button"
            className={styles.resultItem}
            onClick={() => openAt(place.latitude, place.longitude)}
          >
            <span className={styles.resultName}>{place.displayName}</span>
            <span className={styles.resultAddress}>{place.displayAddress}</span>
            <span className={styles.resultGo}>この場所のハザードマップを見る →</span>
          </button>
        ))}
      </section>

      <section className={styles.entranceCard} aria-label="現在地から探す">
        <h2 className={styles.entranceTitle}>現在地から探す</h2>
        <p className={styles.entranceLead}>座標は、このサイトの中で地図を開くためだけに使います。外部へ送ったり、保存したりはしません。</p>
        <button type="button" onClick={openAtCurrentLocation} disabled={locating} className={styles.primaryButton}>
          {locating ? "現在地を確認しています…" : "現在地から探す"}
        </button>
        {locateStatus && <p role="status" className={styles.entranceStatus}>{locateStatus}</p>}
      </section>

      <section className={styles.entranceCard} aria-label="地図から選ぶ">
        <h2 className={styles.entranceTitle}>地図から選ぶ</h2>
        <p className={styles.entranceLead}>地図を動かして、中央のピンを調べたい場所に合わせてください。</p>
        <button
          type="button"
          aria-expanded={pickerOpen}
          onClick={() => setPickerOpen(open => !open)}
          className={styles.actionButton}
        >
          {pickerOpen ? "地図を閉じる" : "地図から選ぶ"}
        </button>
        {pickerOpen && (
          <div className={styles.pickerBlock}>
            <div className={styles.pickerShell}>
              <div ref={pickerElement} className={styles.pickerMap} role="region" aria-label="地点を選ぶ地図" />
              <div aria-hidden="true" className={styles.pickerPin}>📍</div>
            </div>
            <div className={styles.pickerFooter}>
              <span className={styles.pickerCoords}>緯度 {pickerLat} / 経度 {pickerLng}</span>
              <button type="button" onClick={openAtPickerPoint} className={styles.primaryButton}>
                この地点で見る
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
