import { describe, expect, test } from "vitest";
import { parseHomeEmergency } from "./homeEmergencySnapshot";
const now=Date.parse("2026-12-27T06:45:00Z"), generatedAt=new Date(now).toISOString();
describe("home public emergency snapshot",()=>{
 test("legacy fallback must not imply clear",()=>expect(parseHomeEmergency({active:false,items:[],generatedAt},now)).toBeNull());
 test("stale generated time is unavailable",()=>expect(parseHomeEmergency({active:false,faceActive:false,bandActive:false,items:[],generatedAt:new Date(now-181000).toISOString()},now)).toBeNull());
 test("coherent full response is accepted; freshness of source feed remains unknown",()=>expect(parseHomeEmergency({active:false,faceActive:false,bandActive:false,items:[],generatedAt},now)?.active).toBe(false));
 test("reject contradictions and malformed rows",()=>{expect(parseHomeEmergency({active:true,faceActive:false,bandActive:false,items:[],generatedAt},now)).toBeNull();expect(parseHomeEmergency({active:true,faceActive:false,bandActive:false,items:[{kindName:"大雪警報"}],generatedAt},now)).toBeNull()});
});
