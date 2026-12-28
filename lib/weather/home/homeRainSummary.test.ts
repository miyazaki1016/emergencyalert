import { describe,expect,test } from "vitest";
import { homeRainSummary } from "./homeRainSummary";
import type { NationalForecastSnapshot,NationalForecastFrame } from "../rain/nationalForecastSnapshot";

const now=Date.parse("2026-12-27T07:50:00Z");
const municipality=(code:string,minimumMmPerHour:30|50|80)=>({code,minimumMmPerHour,prefecture:"例",municipality:"例"});
const frame=(validTime:string,extras:Partial<NationalForecastFrame>={}):NationalForecastFrame=>({validTime,municipalities:[],...extras});
const snapshot:NationalForecastSnapshot={source:"JMA",n03Version:"20260101",basetime:"20261227074500",frames:[
 frame("20261227075000",{municipalities:[municipality("11111",80)]}),
 frame("20261227075500",{municipalities:[municipality("11111",30),municipality("11111",80),municipality("22222",50)]}),
 frame("20261227080000",{incomplete:true,municipalities:[municipality("33333",80)]}),
 frame("20261227080500",{basetimes:[],municipalities:[municipality("11111",80)]}),
 frame("20261227081000",{refreshPending:true})
]};
const reps={"11111":[35.66,139.8],"22222":[43,141]};
describe("home read-only rain summary",()=>{
 test("drop expired frames and count each municipality once",()=>{
  const rows=homeRainSummary(snapshot,now,null,reps);
  expect(rows).toHaveLength(4);
  expect(rows[0]).toMatchObject({count:2,maximum:80,state:"stored"});
  expect(rows[1]).toMatchObject({count:1,maximum:80,state:"partial"});
 });
 test("GPS/MY filters by representative distance, not the point forecast",()=>{
  const rows=homeRainSummary(snapshot,now,[35.66,139.8],reps);
  expect(rows[0]).toMatchObject({count:1,maximum:80,state:"stored"});
  expect(rows[1]).toMatchObject({count:0,maximum:0,state:"partial"});
 });
 test("missing frame is not counted even with inconsistent rows",()=>{
  expect(homeRainSummary(snapshot,now,null,reps)[2]).toMatchObject({count:0,maximum:0,state:"missing"});
 });
 test("pending update stays distinguishable from a completed empty read",()=>{
  expect(homeRainSummary(snapshot,now,null,reps)[3]).toMatchObject({count:0,maximum:0,state:"stored",updating:true});
  expect(homeRainSummary(null,now,null,reps)).toEqual([]);
 });
});

describe("overlapping detail / extended slots",()=>{
 test("same forecast time is one card, unique municipality counts and maximum tier match the all-band map",()=>{
  const same={...snapshot,extendedFrames:[
   frame("20261227075500",{municipalities:[municipality("11111",50),municipality("44444",50)]}),
   frame("20261227080000",{municipalities:[municipality("33333",50),municipality("22222",30)],refreshPending:true}),
   frame("20261227081500",{municipalities:[municipality("55555",30)]})
  ]};
  const rows=homeRainSummary(same,now,null,reps);
  expect(rows).toHaveLength(5);
  expect(new Set(rows.map(x=>x.time)).size).toBe(rows.length);
  expect(rows[0]).toMatchObject({count:3,maximum:80,state:"stored"});
  expect(rows[1]).toMatchObject({count:2,maximum:80,state:"partial",updating:true});
 });
 test("one missing overlapping band is partial and contributes no inconsistent municipalities",()=>{
  const same={...snapshot,extendedFrames:[frame("20261227075500",{basetimes:[],municipalities:[municipality("99999",80)]}),frame("20261227080500",{basetimes:[],municipalities:[municipality("99999",80)]})]};
  const rows=homeRainSummary(same,now,null,reps);
  expect(rows[0]).toMatchObject({count:2,maximum:80,state:"partial"});
  expect(rows[2]).toMatchObject({count:0,maximum:0,state:"missing"});
 });
});
