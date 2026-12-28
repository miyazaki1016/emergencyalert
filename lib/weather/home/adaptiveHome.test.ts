import { describe, expect, test } from "vitest";
import type { EmergencyViewItem } from "../jmaXml/jmaEmergency";
import { warningAreas, nearbyWarningAreas, validHomePoint, warningBadge, homeGpsFix, homeGpsError, rememberHomeGpsMode, shouldRestoreHomeGpsMode, HOME_POINT_ZOOM, HOME_MAX_ZOOM } from "./adaptiveHome";
const make = (kindName: string, overrides: Partial<EmergencyViewItem> = {}): EmergencyViewItem => ({
  category:"weather",kindName,tier:"layer",areaCode:"1520100",areaName:"新潟市",
  headline:"fixture",publishingOffice:"fixture",reportDateTime:"2026-12-27T00:00:00+09:00",
  firstReportDateTime:"2026-12-27T00:00:00+09:00",cancelled:false,point:[37.9,139.0],...overrides
});
describe("adaptive home (display only)",()=>{
  test("same official region preserves rain and snow, and counts one group",()=>{
    const groups=warningAreas([make("大雨警報"),make("大雪警報")]);
    expect(groups).toHaveLength(1);
    expect(groups[0].items.map(warningBadge).sort()).toEqual(["雨","雪"].sort());
  });
  test("independent cancellation retains the other category",()=>{
    const groups=warningAreas([make("大雨警報",{cancelled:true}),make("大雪警報")]);
    expect(groups[0].items.map(i=>i.kindName)).toEqual(["大雪警報"]);
  });
  test("higher priority does not erase lower priority kinds",()=>{
    const groups=warningAreas([make("大雨特別警報",{tier:"face"}),make("大雪警報")]);
    expect(groups[0].tier).toBe("face");
    expect(groups[0].items).toHaveLength(2);
  });
  test("different official code spaces and missing points remain separate",()=>{
    const groups=warningAreas([make("大雨警報"),make("洪水警報",{category:"river_flood",point:null})]);
    expect(groups).toHaveLength(2);
    expect(nearbyWarningAreas(groups,[37.9,139])).toHaveLength(1);
  });
  test("unknown coordinates do not become 0,0",()=>{
    expect(validHomePoint(null,null)).toBeNull();
    expect(validHomePoint("","")).toBeNull();
    expect(validHomePoint("37.9","139")).toEqual([37.9,139]);
    expect(validHomePoint(91,139)).toBeNull();
  });
});

describe("home GPS display",()=>{
  const position=(latitude:number,longitude:number,accuracy:number,timestamp=1798358400000)=>({coords:{latitude,longitude,accuracy,altitude:null,altitudeAccuracy:null,heading:null,speed:null},timestamp});
  test("preserves actual coordinates and reported accuracy",()=>{
    expect(homeGpsFix(position(35.7,139.8,5.1))).toEqual({point:[35.7,139.8],accuracy:6,capturedAt:1798358400000});
  });
  test("invalid position never becomes a success; missing metadata remains unknown",()=>{
    expect(homeGpsFix(position(NaN,139.8,5))).toBeNull();
    expect(homeGpsFix(position(35.7,139.8,NaN,0))).toEqual({point:[35.7,139.8],accuracy:null,capturedAt:null});
  });
  test("permission, unavailable and timeout are distinct",()=>{
    expect(new Set([1,2,3,undefined].map(homeGpsError)).size).toBe(4);
  });
});

test("GPS mode restoration stores no geographic data and clears on national selection",()=>{
 const data=new Map<string,string>();const storage={setItem:(k:string,v:string)=>{data.set(k,v);},removeItem:(k:string)=>{data.delete(k);},getItem:(k:string)=>data.get(k)??null};
 expect(shouldRestoreHomeGpsMode(storage)).toBe(false);rememberHomeGpsMode(storage,true);expect(shouldRestoreHomeGpsMode(storage)).toBe(true);expect([...data.values()]).toEqual(["current"]);rememberHomeGpsMode(storage,false);expect(shouldRestoreHomeGpsMode(storage)).toBe(false);
 expect(shouldRestoreHomeGpsMode({getItem:()=>{throw Error("blocked");}})).toBe(false);
 expect(HOME_POINT_ZOOM).toBe(13);expect(HOME_MAX_ZOOM).toBe(16);
});
