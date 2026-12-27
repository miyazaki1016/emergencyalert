import { describe, expect, test } from "vitest";
import { nearestHomeTown, couldUseTokyoTown } from "./homeTown";
import type { HomeGpsFix } from "./adaptiveHome";

const fix:HomeGpsFix={point:[35.68,139.76],accuracy:8,capturedAt:1798358400000};
// Synthetic test points; real data is validated separately by source digest.
const index={labels:["東京都甲区甲町","東京都乙区乙町"],points:[3568000,13976000,0,0,100,1],count:2};
describe("private approximate town name lookup",()=>{
  test("nearest public representative name with a small reported accuracy",()=>{
    expect(nearestHomeTown(fix,index)).toEqual({name:"東京都甲区甲町",distanceMetres:0});
  });
  test("outside dataset or coarse accuracy cannot label a town",()=>{
    expect(couldUseTokyoTown({...fix,point:[43,141]})).toBe(false);
    expect(nearestHomeTown({...fix,accuracy:200},index)).toBeNull();
    expect(nearestHomeTown({...fix,point:[35.4,139.8]},index)).toBeNull();
  });
  test("ambiguous labels within GPS uncertainty remain unknown",()=>{
    expect(nearestHomeTown({...fix,point:[35.68,139.7605]},index)).toBeNull();
  });
  test("corrupt dataset does not return a place name",()=>{
    expect(nearestHomeTown(fix,{...index,count:4})).toBeNull();
    expect(nearestHomeTown(fix,{...index,points:[3568000,13976000,9,0,100,1]})).toBeNull();
  });
});
