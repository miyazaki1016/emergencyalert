import { describe, it, expect } from "vitest";
import { displayRegistrationInput, previewRegisterDisplayOnly, previewRegisterSearchPlace, parseHomeSearchResults, type HomeSavedPlace } from "./homeRegistration";
import type { HomeGpsFix } from "./adaptiveHome";
const gps:HomeGpsFix={point:[35,139],accuracy:10,capturedAt:1};
const id="preview-display-1";
const row:HomeSavedPlace={id:"existing",label:"既存",latitude:35,longitude:139,enabled:true,notifications_enabled:true};
describe("#518 display-only registration rehearsal",()=>{
 it("creates a place with both flags false and never mutates input",()=>{
   const old={...row,latitude:36};
   const result=previewRegisterDisplayOnly(gps,"自宅","参考地名",[old],id);
   expect(result).toEqual({status:"created",place:{id,label:"自宅",latitude:35,longitude:139,enabled:false,notifications_enabled:false}});
   expect(old).toEqual({...row,latitude:36});
   expect(displayRegistrationInput(gps,"自宅","参考地名")?.p_purpose).toBe("DISPLAY_ONLY");
 });
 it("reuses 50m matches unchanged for all pre-existing flag combinations",()=>{
   for(const enabled of [true,false])for(const notifications_enabled of [true,false]){
     const old={...row,latitude:35.0002,enabled,notifications_enabled};
     expect(previewRegisterDisplayOnly(gps,"変更しない",null,[old],id)).toEqual({status:"existing",place:old});
     expect(old).toEqual({...row,latitude:35.0002,enabled,notifications_enabled});
   }
 });
 it("rejects absent and inaccurate GPS, invalid coordinates and oversized labels",()=>{
   for(const fix of [null,{...gps,accuracy:101},{...gps,accuracy:NaN},{...gps,point:[91,139] as const}]){
    expect(previewRegisterDisplayOnly(fix,"自宅",null,[],id)).toEqual({status:"invalid"});
   }
   expect(previewRegisterDisplayOnly(gps,"あ".repeat(31),null,[],id).status).toBe("invalid");
 });
 it("duplicate submission keeps the first preview row and its off flags",()=>{
   const first=previewRegisterDisplayOnly(gps,"初回",null,[],id);
   if(first.status!=="created")throw Error("expected created");
   expect(previewRegisterDisplayOnly(gps,"再送",null,[first.place],"preview-display-2")).toEqual({status:"existing",place:first.place});
   expect(displayRegistrationInput(gps,"",null)?.p_label).toBe("現在地");
 });
});

describe("search registration",()=>{
 const result={id:"fixture",displayName:"駅",displayAddress:"東京都・試験駅",latitude:35,longitude:139};
 it("uses the chosen search result, creates both flags OFF and reuses existing unchanged",()=>{
   expect(previewRegisterSearchPlace(result,"",[],id)).toEqual({status:"created",place:{id,label:"駅",latitude:35,longitude:139,enabled:false,notifications_enabled:false}});
   expect(previewRegisterSearchPlace(result,"別名",[row],id)).toEqual({status:"existing",place:row});
   expect(previewRegisterSearchPlace(null,"",[],id).status).toBe("invalid");
   expect(previewRegisterSearchPlace({...result,latitude:91},"",[],id).status).toBe("invalid");
 });
 it("rejects malformed search payload and filters invalid coordinates",()=>{
  expect(()=>parseHomeSearchResults({error:"unavailable"})).toThrow();
  expect(parseHomeSearchResults({results:[result,{...result,longitude:NaN},null]})).toEqual([result]);
 });
});
