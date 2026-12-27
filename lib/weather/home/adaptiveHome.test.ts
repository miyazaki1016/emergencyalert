import { describe, expect, test } from "vitest";
import type { EmergencyViewItem } from "../jmaXml/jmaEmergency";
import { warningAreas, nearbyWarningAreas, validHomePoint, warningBadge } from "./adaptiveHome";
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
