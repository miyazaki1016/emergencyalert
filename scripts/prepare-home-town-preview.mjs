// #517: freeze one audited source artifact into this isolated preview build.
// The service never fetches e-Stat or GitHub at page-view/lookup time.
import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
import {Readable,Transform} from "node:stream";
import {pipeline} from "node:stream/promises";

const VERSION="v2020-2026-12-27.3";
const SHA="3a33dd320d524fb5f7bcebb6873657de1cdddd86";
const ZIP_SHA="17c6a698ba4f70057e7002220463b34638320b4ed1938eaaa98dca9c38822ecc";
const MANIFEST_SHA="cf985453111ccd44122e747ac1ee028bbb6e7a1b3fb41b282ac20f2422c78f3c";
const UNKNOWN_SHA="5de4156cd9d1ae855bb4d5a524fadcf4c8cfee2edfa1b59d6bc86988db7ada33";
const INVENTORY_SHA="5b79c2216c3b734a017c816eb5dc487760521d80905469760990f21713c32ece";
const ZIP_PATH="research/town-boundaries/town-boundaries-"+VERSION+".zip";
const ZIP_BYTES=26318276;
const sha=b=>createHash("sha256").update(b).digest("hex");
const requireEqual=(actual,expected,why)=>{if(actual!==expected)throw Error(why+": mismatch");};
const local=process.argv[2]==="--local-archive"&&process.argv[3];
if(process.env.VERCEL_ENV==="production")process.exit(0);
if(!local&&(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feat/adaptive-home-512"))process.exit(0);
const dest=path.resolve("public/home-places/town-boundaries",VERSION);
if(fs.existsSync(dest))throw Error("Refuse to replace a town asset version");
const tmp=fs.mkdtempSync(path.resolve(".town-preview-"));
try{
 const inner=path.join(tmp,"towns.zip");
 if(local)fs.copyFileSync(local,inner);
 else{
  const download=async(url,file,limit,timeout)=>{
   const res=await fetch(url,{signal:AbortSignal.timeout(timeout)});
   if(!res.ok||!res.body)throw Error("Town source download HTTP "+res.status);
   let count=0;
   await pipeline(Readable.fromWeb(res.body),new Transform({transform(chunk,_enc,cb){count+=chunk.length;if(count>limit)cb(Error("Archive exceeds byte ceiling"));else cb(null,chunk);}}),fs.createWriteStream(file));
  };
  try {await download("https://raw.githubusercontent.com/miyazaki1016/emergencyalert/"+SHA+"/"+ZIP_PATH,inner,ZIP_BYTES,45_000);}
  catch{
   const outer=path.join(tmp,"source.zip");
   await download("https://codeload.github.com/miyazaki1016/emergencyalert/zip/"+SHA,outer,150_000_000,120_000);
   const data=execFileSync("unzip",["-p",outer,"emergencyalert-"+SHA+"/"+ZIP_PATH],{maxBuffer:ZIP_BYTES+1000});
   fs.writeFileSync(inner,data);
  }
 }
 const zip=fs.readFileSync(inner);
 requireEqual(zip.length,ZIP_BYTES,"Zip size");requireEqual(sha(zip),ZIP_SHA,"Zip SHA256");
 const entries=execFileSync("unzip",["-Z1",inner],{encoding:"utf8",maxBuffer:1_000_000}).trim().split("\n").filter(n=>n!==VERSION+"/");
 const safe=new RegExp("^"+VERSION.replaceAll(".","\\.")+"/(?:[0-9]{5}\\.topojson\\.gz|manifest\\.json|unknown\\.json)$");
 if(entries.length!==1899||entries.some(n=>!safe.test(n))||new Set(entries).size!==entries.length)throw Error("Unexpected town archive entries");
 execFileSync("unzip",["-q",inner,"-d",tmp]);
 const source=path.join(tmp,VERSION),manifestBytes=fs.readFileSync(path.join(source,"manifest.json")),unknownBytes=fs.readFileSync(path.join(source,"unknown.json"));
 requireEqual(sha(manifestBytes),MANIFEST_SHA,"Manifest SHA");requireEqual(sha(unknownBytes),UNKNOWN_SHA,"UNKNOWN SHA");
 const manifest=JSON.parse(manifestBytes),keys=Object.keys(manifest.index).sort();
 requireEqual(manifest.version,VERSION,"Version");requireEqual(keys.length,1897,"Municipality count");
 requireEqual(sha(keys.join("\n")),INVENTORY_SHA,"Independent inventory digest");
 const assets=[];
 let shapes=0,totalBytes=0;
 for(const municipalityCode of keys){
  const e=manifest.index[municipalityCode],file=municipalityCode+".topojson.gz";
  requireEqual(e.file,file,"Asset file");const bytes=fs.readFileSync(path.join(source,file));
  requireEqual(bytes.length,e.bytes_gz,"Asset size");requireEqual(sha(bytes),e.sha256,"Asset SHA");
  const raw=gunzipSync(bytes);requireEqual(raw.length,e.bytes_raw,"Asset decoded size");
  const t=JSON.parse(raw);requireEqual(t.objects.towns.geometries.length,e.shapes,"Feature count");
  const [sx,sy]=t.transform.scale,[tx,ty]=t.transform.translate;
  let west=Infinity,south=Infinity,east=-Infinity,north=-Infinity;
  for(const arc of t.arcs){let x=0,y=0;for(const [dx,dy] of arc){x+=dx;y+=dy;const lon=x*sx+tx,lat=y*sy+ty;if(!Number.isFinite(lon)||!Number.isFinite(lat))throw Error("Invalid arc coordinate");west=Math.min(west,lon);south=Math.min(south,lat);east=Math.max(east,lon);north=Math.max(north,lat);}}
  const floor=v=>Math.floor(v*1e6)/1e6,ceil=v=>Math.ceil(v*1e6)/1e6;
  // Historical Hamamatsu wards are not current ward IDs; show city only.
  const municipalityLabel=/^2213[1-7]$/.test(municipalityCode)?"静岡県浜松市":e.municipality?e.prefecture+e.municipality:null;
  assets.push({municipalityCode,municipalityLabel,bbox:[floor(west),floor(south),ceil(east),ceil(north)],sha256:e.sha256,bytes:e.bytes_gz,rawBytes:e.bytes_raw,features:e.shapes});
  shapes+=e.shapes;totalBytes+=bytes.length;
 }
 requireEqual(shapes,231668,"Total shapes");requireEqual(totalBytes,25886065,"Compressed bytes");
 const index=JSON.stringify({version:VERSION,expectedCodes:keys,assets});
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 // Same immutable bytes validated above. No generated/user coordinates stored.
 fs.writeFileSync(path.join(source,"index.json"),index);
 fs.renameSync(source,dest);
 console.log("Town preview asset ready",VERSION,"index sha",sha(index),"index bytes",Buffer.byteLength(index),"municipalities",keys.length,"shapes",shapes);
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
