import type { EmergencyViewItem } from "../jmaXml/jmaEmergency";
export type HomePoint = readonly [number, number];
export type WarningArea = {
  key: string;
  areaName: string;
  point: HomePoint | null;
  items: EmergencyViewItem[];
  tier: EmergencyViewItem["tier"];
};
const rank = { face: 0, band: 1, layer: 2 } as const;
export function validHomePoint(lat: unknown, lon: unknown): HomePoint | null {
  if ((typeof lat !== "number" && typeof lat !== "string") || (typeof lon !== "number" && typeof lon !== "string") || String(lat).trim() === "" || String(lon).trim() === "") return null;
  const a = Number(lat), b = Number(lon);
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180 ? [a,b] : null;
}
export function warningAreas(items: readonly EmergencyViewItem[]): WarningArea[] {
  const areas = new Map<string, WarningArea>();
  for (const item of items) {
    if (item.cancelled) continue;
    // Preserve the official area code, not a display-name match. Other
    // products may use different code spaces (river reaches, tsunami zones).
    const key = item.category + ":" + item.areaCode;
    const existing = areas.get(key);
    if (!existing) {
      areas.set(key, { key, areaName: item.areaName, point: item.point ? validHomePoint(...item.point) : null, items: [item], tier: item.tier });
      continue;
    }
    const same = existing.items.findIndex(x => x.kindName === item.kindName);
    if (same === -1) existing.items.push(item);
    else if (Date.parse(item.reportDateTime) >= Date.parse(existing.items[same].reportDateTime)) existing.items[same] = item;
    if (!existing.point && item.point) existing.point = validHomePoint(...item.point);
  }
  for (const area of areas.values()) {
    area.items.sort((a,b) => rank[a.tier] - rank[b.tier] || a.kindName.localeCompare(b.kindName,"ja"));
    area.tier = area.items[0].tier;
  }
  return [...areas.values()].sort((a,b) => rank[a.tier] - rank[b.tier] || a.areaName.localeCompare(b.areaName,"ja"));
}
export function isNearbyHomePoint(a: HomePoint, b: HomePoint, maxKm=50): boolean {
  const r=Math.PI/180;
  const sinLat=Math.sin((a[0]-b[0])*r/2), sinLon=Math.sin((a[1]-b[1])*r/2);
  const h=Math.min(1,sinLat*sinLat+Math.cos(a[0]*r)*Math.cos(b[0]*r)*sinLon*sinLon);
  return 6371*2*Math.asin(Math.sqrt(h))<=maxKm;
}
export function nearbyWarningAreas(areas: readonly WarningArea[], place: HomePoint, maxKm=50): WarningArea[] {
  return areas.filter(area=>area.point!==null && isNearbyHomePoint(area.point,place,maxKm));
}
export function warningBadge(item: EmergencyViewItem): string {
  if (item.kindName.includes("大雪") || item.category === "snow_flash") return "雪";
  if (item.kindName.includes("大雨") || item.category === "senjo_forecast") return "雨";
  if (item.kindName.includes("暴風雪")) return "風雪";
  if (item.kindName.includes("暴風")) return "風";
  if (item.category === "tsunami") return "津波";
  if (item.category === "sediment") return "土砂";
  if (item.category === "river_flood" || item.kindName.includes("洪水")) return "洪水";
  return item.kindName;
}

/** Browser position only: no reverse geocoding, registration or persistence. */
export type HomeGpsFix = { point: HomePoint; accuracy: number | null; capturedAt: number | null };
export function homeGpsFix(position: Pick<GeolocationPosition,"coords"|"timestamp">): HomeGpsFix | null {
  const point=validHomePoint(position.coords.latitude,position.coords.longitude);
  if(!point)return null;
  const accuracy=position.coords.accuracy;
  const capturedAt=position.timestamp;
  return {point,accuracy:Number.isFinite(accuracy)&&accuracy>=0?Math.ceil(accuracy):null,capturedAt:Number.isFinite(capturedAt)&&capturedAt>0&&capturedAt<=8.64e15?capturedAt:null};
}
export function homeGpsError(code?: number): string {
  if(code===1)return "位置情報の許可が必要です。iPhoneの設定とブラウザの位置情報許可を確認して、もう一度押してください。";
  if(code===2)return "端末から位置情報を取得できませんでした。電波や位置情報設定を確認してください。";
  if(code===3)return "位置情報の取得に時間がかかり、終了しました。もう一度押してください。";
  return "この環境では現在地を取得できません。ブラウザで開くか、全国・MY地域をご利用ください。";
}

// Remember the viewing mode, never the GPS coordinates or time. Storage can
// be denied/ephemeral (including iOS in-app browsers); fail harmlessly.
const GPS_VIEW_KEY="sakidori-home-gps-view-v1";
export function rememberHomeGpsMode(storage:Pick<Storage,"setItem"|"removeItem">,enabled:boolean){
  try{if(enabled)storage.setItem(GPS_VIEW_KEY,"current");else storage.removeItem(GPS_VIEW_KEY);}catch{/* storage unavailable */}
}
export function shouldRestoreHomeGpsMode(storage:Pick<Storage,"getItem">):boolean{
  try{return storage.getItem(GPS_VIEW_KEY)==="current";}catch{return false;}
}
// Point-level centering is new-home-only; the warning geometry remains regional.
export const HOME_POINT_ZOOM=13;
export const HOME_MAX_ZOOM=16;
