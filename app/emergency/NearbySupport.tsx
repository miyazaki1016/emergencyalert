"use client";

// Nearby support information (case #432, Emergency Mode Phase 2):
// designated emergency shelters filtered by the hazard kinds currently
// in effect, plus Tokyo water-supply points — both nearest-first from
// the reader's own position.
//
// Privacy by construction: shelter tiles are fetched by the browser
// directly from the Geospatial Information Authority of Japan, and all
// distance maths happens on the device. The reader's location is never
// sent to this site's servers. Shelter names/addresses/remarks and
// water-point data are the source data verbatim.

import { useCallback, useRef, useState } from "react";
import {
  ALL_SHELTER_LAYERS,
  DISASTER_LABELS,
  distanceKm,
  distanceToTileEdgeKm,
  mergeShelters,
  nearestShelters,
  parseShelterTile,
  shelterTileUrl,
  tileFor,
  tilesAround,
  type LatLon,
  type Shelter,
  type ShelterWithDistance,
} from "../../lib/emergency/shelters";
import waterDataset from "../../lib/emergency/waterPointsTokyo.json";

interface WaterPoint {
  name: string;
  type: string;
  address: string;
  lat: number;
  lon: number;
}

interface WaterWithDistance extends WaterPoint {
  distanceKm: number;
}

const WATER_COVERAGE_KM = 25;
const RESULT_LIMIT = 10;

const tileCache = new Map<string, Promise<Shelter[]>>();

function fetchTile(layer: number, x: number, y: number): Promise<Shelter[]> {
  const key = `${layer}/${x}/${y}`;
  const cached = tileCache.get(key);
  if (cached) return cached;
  const promise = (async () => {
    const res = await fetch(shelterTileUrl(layer, x, y));
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`shelter tile ${res.status}`);
    return parseShelterTile(await res.json());
  })();
  tileCache.set(key, promise);
  promise.catch(() => tileCache.delete(key));
  return promise;
}

async function fetchTiles(origin: LatLon, layers: number[], tiles: { x: number; y: number }[]): Promise<Shelter[]> {
  const lists = await Promise.all(
    tiles.flatMap(tile => layers.map(layer => fetchTile(layer, tile.x, tile.y))),
  );
  return mergeShelters(lists);
}

function formatDistance(km: number): string {
  if (km < 1) return `約${Math.max(10, Math.round(km * 100) * 10)}m`;
  return `約${km.toFixed(1)}km`;
}

function mapsUrl(lat: number, lon: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
}

type Phase =
  | { name: "idle" }
  | { name: "locating" }
  | { name: "loading" }
  | { name: "ready"; shelters: ShelterWithDistance[]; water: WaterWithDistance[]; waterCovered: boolean }
  | { name: "error"; message: string };

const cardStyle: React.CSSProperties = {
  padding: "12px 14px",
  marginBottom: 10,
  border: "1px solid rgba(255,255,255,0.22)",
  borderRadius: 10,
  background: "rgba(255,255,255,0.04)",
};

export default function NearbySupport({
  activeLayers,
  activeKindNames,
}: {
  activeLayers: number[] | null;
  activeKindNames: string[];
}) {
  const [phase, setPhase] = useState<Phase>({ name: "idle" });
  const runRef = useRef(0);

  const search = useCallback(async () => {
    const run = ++runRef.current;
    if (!("geolocation" in navigator)) {
      setPhase({ name: "error", message: "このブラウザでは位置情報を取得できませんでした。" });
      return;
    }
    setPhase({ name: "locating" });
    const position = await new Promise<GeolocationPosition | null>(resolve => {
      navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 300000,
      });
    });
    if (run !== runRef.current) return;
    if (!position) {
      setPhase({ name: "error", message: "位置情報を取得できませんでした。ブラウザの位置情報の許可をご確認ください。" });
      return;
    }
    const origin: LatLon = { lat: position.coords.latitude, lon: position.coords.longitude };
    setPhase({ name: "loading" });
    try {
      const layers = activeLayers ?? [...ALL_SHELTER_LAYERS];
      const centre = tileFor(origin.lat, origin.lon);
      let shelters = await fetchTiles(origin, layers, [centre]);
      let nearest = nearestShelters(shelters, origin, { layers: activeLayers, limit: RESULT_LIMIT });
      const needsNeighbours =
        nearest.length < RESULT_LIMIT ||
        (nearest.length > 0 && nearest[nearest.length - 1].distanceKm > distanceToTileEdgeKm(origin, centre.x, centre.y));
      if (needsNeighbours) {
        shelters = await fetchTiles(origin, layers, tilesAround(origin.lat, origin.lon));
        nearest = nearestShelters(shelters, origin, { layers: activeLayers, limit: RESULT_LIMIT });
      }
      if (run !== runRef.current) return;
      const water = (waterDataset.points as WaterPoint[])
        .map(point => ({ ...point, distanceKm: distanceKm(origin, point) }))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 5);
      setPhase({
        name: "ready",
        shelters: nearest,
        water,
        waterCovered: water.length > 0 && water[0].distanceKm <= WATER_COVERAGE_KM,
      });
    } catch {
      if (run !== runRef.current) return;
      setPhase({ name: "error", message: "避難場所のデータを取得できませんでした。通信状態をご確認のうえ、もう一度お試しください。" });
    }
  }, [activeLayers]);

  const busy = phase.name === "locating" || phase.name === "loading";

  return (
    <section style={{ marginTop: 36 }}>
      <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>近くの避難場所・給水拠点</h2>
      <p style={{ fontSize: 14, opacity: 0.85, margin: "0 0 14px" }}>
        {activeLayers
          ? `発令中の${activeKindNames.join("・")}に対応する指定緊急避難場所を、現在地から近い順に表示します。`
          : "現在地から近い指定緊急避難場所と、給水拠点（東京都分）を表示します。"}
        位置情報はあなたの端末の中だけで使われ、このサイトのサーバーには送られません。
      </p>

      <button
        type="button"
        onClick={search}
        disabled={busy}
        style={{
          padding: "10px 18px",
          fontSize: 15,
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,0.4)",
          background: busy ? "rgba(255,255,255,0.12)" : "#c81e1e",
          color: "#fff",
          cursor: busy ? "wait" : "pointer",
        }}
      >
        {phase.name === "locating" ? "位置情報を取得しています…" : phase.name === "loading" ? "避難場所を調べています…" : "現在地から探す"}
      </button>

      {phase.name === "error" && (
        <p style={{ fontSize: 14, marginTop: 14, padding: "12px 14px", border: "1px solid rgba(255,200,80,0.5)", borderRadius: 10 }}>
          {phase.message}
        </p>
      )}

      {phase.name === "ready" && (
        <>
          <h3 style={{ fontSize: 15, margin: "22px 0 10px" }}>指定緊急避難場所（近い順）</h3>
          {phase.shelters.length === 0 ? (
            <p style={{ fontSize: 14 }}>周辺のタイル範囲に、条件に合う指定緊急避難場所が見つかりませんでした。</p>
          ) : (
            phase.shelters.map(shelter => (
              <article key={`${shelter.name}|${shelter.lon},${shelter.lat}`} style={cardStyle}>
                <p style={{ margin: "0 0 4px", fontSize: 15 }}>
                  <strong>{shelter.name}</strong>
                  <span style={{ marginLeft: 10, fontSize: 13, opacity: 0.85 }}>{formatDistance(shelter.distanceKm)}</span>
                </p>
                <p style={{ margin: "0 0 4px", fontSize: 13, opacity: 0.9 }}>
                  {shelter.address}
                  {shelter.disasters.length > 0 && (
                    <span> ・ 対応：{shelter.disasters.map(kind => DISASTER_LABELS[kind]).join("、")}</span>
                  )}
                </p>
                {shelter.remarks && (
                  <p style={{ margin: "0 0 4px", fontSize: 13, opacity: 0.9 }}>{shelter.remarks}</p>
                )}
                <p style={{ margin: 0, fontSize: 13 }}>
                  <a href={mapsUrl(shelter.lat, shelter.lon)} target="_blank" rel="noreferrer" style={{ color: "#fda4a4" }}>
                    Googleマップで開く
                  </a>
                </p>
              </article>
            ))
          )}
          <p style={{ fontSize: 12, opacity: 0.7, margin: "4px 0 0" }}>
            指定緊急避難場所は災害の危険から命を守るために緊急的に避難する場所です。指定されていることは、開設されていることを意味しません。
            実際の避難は自治体の指示と現地の状況に従ってください。データは市町村の登録に基づくため、最新でない場合や未掲載の場合があります。
          </p>

          <h3 style={{ fontSize: 15, margin: "24px 0 10px" }}>給水拠点（災害時給水ステーション・東京都分）</h3>
          {phase.waterCovered ? (
            phase.water.map(point => (
              <article key={`${point.name}|${point.lon},${point.lat}`} style={cardStyle}>
                <p style={{ margin: "0 0 4px", fontSize: 15 }}>
                  <strong>{point.name}</strong>
                  <span style={{ marginLeft: 10, fontSize: 13, opacity: 0.85 }}>{formatDistance(point.distanceKm)}</span>
                </p>
                <p style={{ margin: "0 0 4px", fontSize: 13, opacity: 0.9 }}>
                  {point.address}
                  {point.type && <span> ・ {point.type}</span>}
                </p>
                <p style={{ margin: 0, fontSize: 13 }}>
                  <a href={mapsUrl(point.lat, point.lon)} target="_blank" rel="noreferrer" style={{ color: "#fda4a4" }}>
                    Googleマップで開く
                  </a>
                </p>
              </article>
            ))
          ) : (
            <p style={{ fontSize: 14 }}>給水拠点のデータは、現在は東京都分のみ掲載しています。</p>
          )}
          <p style={{ fontSize: 12, opacity: 0.7, margin: "4px 0 0" }}>
            給水拠点は断水の際に水を受け取る場所です。開設状況は東京都水道局アプリなどでご確認ください。
          </p>
        </>
      )}

      <p style={{ fontSize: 12, opacity: 0.6, marginTop: 20 }}>
        出典：国土地理院「指定緊急避難場所・指定避難所データ」（地理院タイル）、東京都水道局「給水拠点一覧データ」（東京都オープンデータカタログ、{waterDataset.retrievedAt}取得）。
      </p>
    </section>
  );
}
