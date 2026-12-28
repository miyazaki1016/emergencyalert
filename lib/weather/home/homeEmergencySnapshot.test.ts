import { describe, expect, test } from "vitest";
import { parseHomeEmergency, homeWarningDisplay, homeSceneryAllowed } from "./homeEmergencySnapshot";
const now=Date.parse("2026-12-27T06:45:00Z"), generatedAt=new Date(now).toISOString();
describe("home public emergency snapshot",()=>{
 test("legacy fallback must not imply clear",()=>expect(parseHomeEmergency({active:false,items:[],generatedAt},now)).toBeNull());
 test("stale generated time is unavailable",()=>expect(parseHomeEmergency({active:false,faceActive:false,bandActive:false,items:[],generatedAt:new Date(now-181000).toISOString()},now)).toBeNull());
 test("coherent full response is accepted; freshness of source feed remains unknown",()=>expect(parseHomeEmergency({active:false,faceActive:false,bandActive:false,items:[],generatedAt},now)?.active).toBe(false));
 test("reject contradictions and malformed rows",()=>{expect(parseHomeEmergency({active:true,faceActive:false,bandActive:false,items:[],generatedAt},now)).toBeNull();expect(parseHomeEmergency({active:true,faceActive:false,bandActive:false,items:[{kindName:"大雪警報"}],generatedAt},now)).toBeNull()});
});

describe("home warning display",()=>{
 const empty={active:false,faceActive:false,bandActive:false,items:[],generatedAt};
 test("a fresh DB read with zero new messages cannot prove feed coverage",()=>{
  expect(homeWarningDisplay(empty,null,now)).toEqual({view:empty,readState:"read",feedState:"unverified"});
 });
 test("partial or stopped feed is not inferred from a fresh DB read",()=>{
  for (const scenario of ["stopped","partial","no-new-telegram"]) {
   // All three are indistinguishable with the existing public payload.
   expect(homeWarningDisplay(empty,null,now).feedState,scenario).toBe("unverified");
  }
 });
 test("failed read retains previous data but not current status",()=>{
  expect(homeWarningDisplay(null,empty,now)).toEqual({view:empty,readState:"previous",feedState:"unverified"});
 });
 test("old data cannot be described as a current read",()=>{
  expect(homeWarningDisplay(empty,null,now+181000).readState).toBe("previous");
 });
 test("no read and no previous data remain unavailable",()=>{
  expect(homeWarningDisplay(null,null,now).readState).toBe("unavailable");
 });
});

test("scenery is a reference for a coherent empty read only; stale, absent and warning views suppress it",()=>{
 const empty={active:false,faceActive:false,bandActive:false,items:[],generatedAt};
 const usable=homeWarningDisplay(empty,null,now);
 expect(homeSceneryAllowed(usable)).toBe(true);
 expect(usable.feedState).toBe("unverified");
 expect(homeSceneryAllowed(homeWarningDisplay(null,empty,now))).toBe(false);
 expect(homeSceneryAllowed(homeWarningDisplay(null,null,now))).toBe(false);
 expect(homeSceneryAllowed(homeWarningDisplay(empty,null,now+181000))).toBe(false);
 expect(homeSceneryAllowed({...usable,view:{...empty,active:true}})).toBe(false);
 expect(homeSceneryAllowed({...usable,view:{...empty,bandActive:true}})).toBe(false);
});
