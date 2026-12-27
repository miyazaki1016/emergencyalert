import {describe,it,expect} from "vitest";
import {createHash} from "node:crypto";
import {gzipSync} from "node:zlib";
import {candidateTownAssets,decodeTownTopology,lookupTownReference,resolveTownReference,validateTownIndex,type ApprovedTownIndex,type TownAsset} from "./townBoundaryLookup";
const raw={type:"Topology",bbox:[139,35,139.02,35.01],transform:{scale:[0.001,0.001],translate:[139,35]},arcs:[[[0,0],[10,0],[0,10],[-10,0],[0,-10]],[[10,0],[10,0],[0,10],[-10,0],[0,-10]]],objects:{towns:{type:"GeometryCollection",geometries:[{type:"Polygon",arcs:[[0]],properties:{code:"13108019001",name:"塩浜一丁目"}},{type:"Polygon",arcs:[[1]],properties:{code:"13108019002",name:"塩浜二丁目"}}]}}};
const payload=Buffer.from(JSON.stringify(raw)),gz=gzipSync(payload);
const asset:TownAsset={municipalityCode:"13108",municipalityLabel:"東京都江東区",bbox:[139,35,139.02,35.01],sha256:createHash("sha256").update(gz).digest("hex"),bytes:gz.length,rawBytes:payload.length,features:2};
const index:ApprovedTownIndex={version:"v2020-2026-12-27.2",expectedCodes:["13108"],assets:[asset]};
const decoded=decodeTownTopology(raw,asset);
describe("shared town reference (#517)",()=>{
 it("verifies complete independent inventory and refuses wrong accuracy",()=>{
  expect(validateTownIndex(index)).toBe(true);
  expect(validateTownIndex({...index,expectedCodes:["13108","13109"]})).toBe(false);
  expect(candidateTownAssets([139.005,35.005],101,index)).toBeNull();
  expect(candidateTownAssets([140,35],10,index)).toBeNull();
 });
 it("uses polygon containment, merges adjacent chome, and never guesses outside",()=>{
  const data=[{asset,features:decoded}];
  expect(resolveTownReference([139.005,35.005],10,index,data)?.name).toBe("東京都江東区塩浜一丁目付近");
  expect(resolveTownReference([139.01,35.005],10,index,data)?.name).toBe("東京都江東区塩浜付近");
  expect(resolveTownReference([139.0202,35.005],10,index,data)).toBeNull();
  expect(resolveTownReference([139.005,35.005],10,index,[])).toBeNull();
 });
 it("labels all seven historical Hamamatsu wards by city only, without bypassing uncertainty",()=>{
  for(const code of ["22131","22132","22133","22134","22135","22136","22137"]){
   const a={...asset,municipalityCode:code,municipalityLabel:"静岡県浜松市"};
   const i={...index,expectedCodes:[code],assets:[a]};
   const data=[{asset:a,features:decoded}];
   expect(resolveTownReference([139.005,35.005],10,i,data)?.name).toBe("静岡県浜松市");
   expect(resolveTownReference([139.01,35.005],10,i,data)?.name).toBe("静岡県浜松市");
   expect(resolveTownReference([139.005,35.005],101,i,data)).toBeNull();
   expect(resolveTownReference([139.005,35.005],10,i,[{asset:a,features:[{...decoded[0],unknown:true},decoded[1]]}])).toBeNull();
   expect(resolveTownReference([139.005,35.005],10,i,[])).toBeNull();
  }
 });
 it("fails closed on unknown, different names and real-name rounding collision",()=>{
  expect(resolveTownReference([139.01,35.005],10,index,[{asset,features:[decoded[0],{...decoded[1],unknown:true}]}])).toBeNull();
  expect(resolveTownReference([139.01,35.005],10,index,[{asset,features:[decoded[0],{...decoded[1],name:"木場"}]}])).toBeNull();
  expect(resolveTownReference([139.01,35.005],10,index,[{asset,features:[{...decoded[0],name:"十一丁目"},{...decoded[1],name:"十二丁目"}]}])).toBeNull();
  const a={...asset,features:3},i={...index,assets:[a]};
  expect(resolveTownReference([139.01,35.005],10,i,[{asset:a,features:[...decoded,{...decoded[0],name:"塩浜"}]}])).toBeNull();
 });
 it("checks every adjacent municipality and never merges across administrative codes",()=>{
  const b={...asset,municipalityCode:"13109",municipalityLabel:"東京都品川区"};
  const i={...index,expectedCodes:["13108","13109"],assets:[asset,b]};
  expect(resolveTownReference([139.005,35.005],10,i,[{asset,features:decoded}])).toBeNull();
  expect(resolveTownReference([139.005,35.005],10,i,[{asset,features:decoded},{asset:b,features:decoded}])).toBeNull();
 });
 it("rejects bad ring references, unsupported geometry and extent; preserves unknown source geometry",()=>{
  const r=structuredClone(raw);r.objects.towns.geometries[0].arcs=[[9]];
  expect(()=>decodeTownTopology(r,asset)).toThrow();
  const missing=structuredClone(raw);missing.objects.towns.geometries[0].properties.code="13";missing.objects.towns.geometries[0].properties.name="";
  expect(decodeTownTopology(missing,asset)[0].unknown).toBe(true);
  expect(()=>decodeTownTopology(raw,{...asset,bbox:[139,35,139.001,35.001]})).toThrow();
 });
 it("honors polygon holes and reversed arc refs",()=>{
  const r=structuredClone(raw);r.arcs.push([[2,2],[6,0],[0,6],[-6,0],[0,-6]]);r.objects.towns.geometries[0].arcs=[[~0],[2]];
  const f=decodeTownTopology(r,asset);expect(resolveTownReference([139.005,35.005],10,index,[{asset,features:f}])).toBeNull();
  expect(resolveTownReference([139.001,35.001],10,index,[{asset,features:f}])?.name).toBe("東京都江東区塩浜一丁目付近");
 });
 it("downloads only the pinned same-origin city file, checks bytes/hash/decompression and rejects failures",async()=>{
  const calls:string[]=[];
  const req:typeof fetch=async(input)=>{calls.push(String(input));return new Response(new Uint8Array(gz));};
  expect((await lookupTownReference([139.005,35.005],10,index,req))?.name).toBe("東京都江東区塩浜一丁目付近");
  expect(calls).toEqual(["/home-places/town-boundaries/v2020-2026-12-27.2/13108.topojson.gz"]);
  expect(await lookupTownReference([139.005,35.005],10,{...index,assets:[{...asset,sha256:"0".repeat(64)}]},req)).toBeNull();
  expect(await lookupTownReference([139.005,35.005],10,index,async()=>new Response("missing",{status:404}))).toBeNull();
 });
});
