import { validHomePoint, type HomeGpsFix } from "./adaptiveHome";

export type HomeSavedPlace = { id:string; label:string; enabled:boolean; notifications_enabled:boolean; latitude:number|string|null; longitude:number|string|null };
export type PreviewPlace = HomeSavedPlace & { id:`preview-display-${string}`; enabled:false; notifications_enabled:false };

export function displayRegistrationInput(fix:HomeGpsFix|null,label:string,referenceName:string|null) {
  if(!fix||fix.accuracy===null||!Number.isFinite(fix.accuracy)||fix.accuracy<0||fix.accuracy>100)return null;
  const p=validHomePoint(...fix.point);
  const name=label.trim()||referenceName?.trim()||"現在地";
  if(!p||Array.from(name).length>30)return null;
  return {p_label:name,p_latitude:p[0],p_longitude:p[1],p_display_name:referenceName,
    p_display_address:null,p_location_source:"CURRENT_LOCATION",p_purpose:"DISPLAY_ONLY"} as const;
}

/** Preview rehearsal only, no client/network/storage. The 50m rule is the
 * existing MY registration rule. A match is selected, never overwritten. */
export function previewRegisterDisplayOnly(fix:HomeGpsFix|null,label:string,referenceName:string|null,places:readonly HomeSavedPlace[],newId:PreviewPlace["id"]) {
  const input=displayRegistrationInput(fix,label,referenceName);
  if(!input)return {status:"invalid"} as const;
  return registerPreviewPoint(input,places,newId);
}

export type HomeSearchPlace = {id:string;displayName:string;displayAddress:string;latitude:number;longitude:number};
export function parseHomeSearchResults(value:unknown):HomeSearchPlace[] {
  if(!value||typeof value!=="object"||!Array.isArray((value as {results?:unknown}).results))throw new Error("invalid search response");
  return (value as {results:unknown[]}).results.flatMap(x=>{
    if(!x||typeof x!=="object")return [];
    const p=x as Partial<HomeSearchPlace>;
    if(typeof p.id!=="string"||typeof p.displayName!=="string"||typeof p.displayAddress!=="string"||typeof p.latitude!=="number"||typeof p.longitude!=="number"||!validHomePoint(p.latitude,p.longitude))return [];
    return [p as HomeSearchPlace];
  });
}
/** Search coordinates are a selected provider result, not a GPS fix. */
export function previewRegisterSearchPlace(result:HomeSearchPlace|null,label:string,places:readonly HomeSavedPlace[],newId:PreviewPlace["id"]) {
  if(!result)return {status:"invalid"} as const;
  const p=validHomePoint(result.latitude,result.longitude);
  const name=label.trim()||Array.from(result.displayName.trim()||result.displayAddress.trim()||"検索地点").slice(0,30).join("");
  if(!p||Array.from(name).length>30)return {status:"invalid"} as const;
  return registerPreviewPoint({p_label:name,p_latitude:p[0],p_longitude:p[1]},places,newId);
}
function registerPreviewPoint(input:{p_label:string;p_latitude:number;p_longitude:number},places:readonly HomeSavedPlace[],newId:PreviewPlace["id"]){
  const duplicate=places.map(place=>{
    const p=validHomePoint(place.latitude,place.longitude);
    if(!p)return null;
    const distance=Math.hypot((p[0]-input.p_latitude)*111320,(p[1]-input.p_longitude)*111320*Math.cos(input.p_latitude*Math.PI/180));
    return {place,distance};
  }).filter((x):x is {place:HomeSavedPlace;distance:number}=>x!==null&&x.distance<=50)
    .sort((a,b)=>a.distance-b.distance||a.place.id.localeCompare(b.place.id))[0];
  if(duplicate)return {status:"existing",place:duplicate.place} as const;
  if(places.some(p=>p.id===newId))return {status:"invalid"} as const;
  const place:PreviewPlace={id:newId,label:input.p_label,latitude:input.p_latitude,longitude:input.p_longitude,enabled:false,notifications_enabled:false};
  return {status:"created",place} as const;
}
