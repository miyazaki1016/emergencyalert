import { NextResponse } from "next/server";
export const dynamic="force-dynamic";
const paths = { forecast:"/api/rain/national-forecast", cases:"/api/rain/active-cases" } as const;
// Only this isolated Preview route can request these two known public read
// endpoints. Do not relay cookies, credentials, URL parameters or arbitrary URLs.
export async function GET(_request: Request,{params}:{params:Promise<{kind:string}>}){
 if(process.env.VERCEL_ENV!=="preview") return NextResponse.json({error:"PREVIEW_ONLY"},{status:404});
 const {kind}=await params;
 if(kind!=="forecast"&&kind!=="cases")return NextResponse.json({error:"UNKNOWN_DATASET"},{status:404});
 try{
   const upstream=await fetch("https://emergencyalert.news"+paths[kind],{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000)});
   if(!upstream.ok)throw new Error("upstream unavailable");
   return NextResponse.json(await upstream.json(),{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"HOME_PUBLIC_DATA_UNAVAILABLE"},{status:503,headers:{"Cache-Control":"no-store"}});}
}
