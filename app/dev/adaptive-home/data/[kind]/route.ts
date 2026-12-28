import { searchPlaces } from "@/lib/places/searchPlaces";
import { NextResponse } from "next/server";
export const dynamic="force-dynamic";
const paths = { forecast:"/api/rain/national-forecast", cases:"/api/rain/active-cases" } as const;
// Preview-only public read endpoints. The explicit places search calls the
// existing search helper; no coordinates, cookies, credentials or arbitrary URLs are relayed.
export async function GET(request: Request,{params}:{params:Promise<{kind:string}>}){
 if(process.env.VERCEL_ENV!=="preview") return NextResponse.json({error:"PREVIEW_ONLY"},{status:404});
 const {kind}=await params;
 if(kind==="places"){
   const query=new URL(request.url).searchParams.get("q")?.trim()??"";
   if(query.length<2||query.length>100)return NextResponse.json({error:"INVALID_QUERY"},{status:400});
   try{return NextResponse.json({results:await searchPlaces(query)},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({error:"PLACE_SEARCH_UNAVAILABLE"},{status:503});}
 }
 if(kind!=="forecast"&&kind!=="cases")return NextResponse.json({error:"UNKNOWN_DATASET"},{status:404});
 try{
   const upstream=await fetch("https://emergencyalert.news"+paths[kind],{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000)});
   if(!upstream.ok)throw new Error("upstream unavailable");
   return NextResponse.json(await upstream.json(),{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"HOME_PUBLIC_DATA_UNAVAILABLE"},{status:503,headers:{"Cache-Control":"no-store"}});}
}
