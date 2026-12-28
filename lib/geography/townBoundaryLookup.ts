import { pointInRing, validRing, type TownGeometry } from "./townBoundaryGeometry";

/** An approved, version-pinned geographic index is generated offline from
 * all validated assets; do not let a downloaded manifest declare itself
 * complete. GPS coordinates are used only in this module, on the device.
 * Bboxes and coordinates are [longitude,latitude] in the verified source CRS
 * (normalized for use with GPS before publication). */
export type TownAsset = {
  municipalityCode: string; municipalityLabel: string | null;
  bbox: readonly [number, number, number, number];
  sha256: string; bytes: number; rawBytes: number; features: number;
};
export type ApprovedTownIndex = {
  version: string; expectedCodes: readonly string[]; assets: readonly TownAsset[];
};
export type TownFeature = { code: string; name: string; unknown: boolean; geometry: TownGeometry };
export type TownCandidate = { asset: TownAsset; features: TownFeature[] };
export type TownReference = { name: string; municipalityCode: string; basis: "2020年国勢調査の参考町名" };
type Point = readonly [number, number];
const metres = 111_195;
const borderMetres = 50;
function finitePoint(p: unknown): p is Point {
  return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90;
}
function validFix(p: Point, accuracy: number | null): accuracy is number {
  return finitePoint(p)&&accuracy!==null&&Number.isFinite(accuracy)&&accuracy>=0&&accuracy<=100;
}
function nearBox(p: Point, b: TownAsset["bbox"], radius: number): boolean {
  const dx=radius/(metres*Math.cos(p[1]*Math.PI/180)),dy=radius/metres;
  return p[0]>=b[0]-dx&&p[0]<=b[2]+dx&&p[1]>=b[1]-dy&&p[1]<=b[3]+dy;
}
/** Extend the old #59 offline manifest gate: require the independent
 * municipality inventory, explicit fixed digest and bounded file metadata. */
export function validateTownIndex(index: ApprovedTownIndex): boolean {
  if (!index||!/^v[0-9][0-9.-]{1,39}$/.test(index.version)||!Array.isArray(index.expectedCodes)||!Array.isArray(index.assets)||!index.assets.length) return false;
  const codes=new Set(index.expectedCodes);
  if(codes.size!==index.expectedCodes.length||codes.size!==index.assets.length)return false;
  const seen=new Set<string>();
  for(const a of index.assets){
    if(!a||!codes.has(a.municipalityCode)||seen.has(a.municipalityCode)||!/^\d{5}$/.test(a.municipalityCode)
      ||(a.municipalityLabel!==null&&(typeof a.municipalityLabel!=="string"||!a.municipalityLabel.trim()||a.municipalityLabel.length>100))
      ||!Array.isArray(a.bbox)||a.bbox.length!==4||!finitePoint([a.bbox[0],a.bbox[1]])||!finitePoint([a.bbox[2],a.bbox[3]])||a.bbox[0]>a.bbox[2]||a.bbox[1]>a.bbox[3]
      ||!/^([a-f0-9]{64})$/.test(a.sha256)||!Number.isSafeInteger(a.bytes)||a.bytes<=0||a.bytes>1_000_000
      ||!Number.isSafeInteger(a.rawBytes)||a.rawBytes<=0||a.rawBytes>5_000_000
      ||!Number.isSafeInteger(a.features)||a.features<=0||a.features>10_000)return false;
    seen.add(a.municipalityCode);
  }
  return true;
}
export function candidateTownAssets(p: Point, accuracy: number|null, index: ApprovedTownIndex): TownAsset[] | null {
  if(!validFix(p,accuracy)||!validateTownIndex(index))return null;
  const assets=index.assets.filter(a=>nearBox(p,a.bbox,accuracy+borderMetres));
  return assets.length&&assets.length<=16?assets:null;
}
/** Reuse the #59 TopoJSON proof's delta accumulate/reversed-arc/stitch algorithm.
 * Strictly require the quantized format of the reviewed asset; verify ring
 * connectivity before joining. Heavy self-intersection tests happen offline. */
export function decodeTownTopology(raw: unknown, asset: TownAsset): TownFeature[] {
  const t=raw as {type?:string; transform?:{scale?:unknown;translate?:unknown};arcs?:unknown;objects?:{towns?:{type?:string;geometries?:unknown}}};
  const scale=t?.transform?.scale,tran=t?.transform?.translate;
  if(t?.type!=="Topology"||!Array.isArray(scale)||scale.length!==2||!scale.every(v=>Number.isFinite(v)&&v>0)||!finitePoint(tran)||!Array.isArray(t.arcs)||t.objects?.towns?.type!=="GeometryCollection"||!Array.isArray(t.objects.towns.geometries)||t.objects.towns.geometries.length!==asset.features)throw Error("Town topology contract");
  const arcs=t.arcs.map(a=>{
    if(!Array.isArray(a)||a.length<2)throw Error("Town arc");
    let x=0,y=0;
    return a.map((d:unknown)=>{
      if(!Array.isArray(d)||d.length!==2||!d.every(Number.isSafeInteger))throw Error("Town delta");
      x+=d[0];y+=d[1];if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y))throw Error("Town delta");
      const p=[x*scale[0]+tran[0],y*scale[1]+tran[1]];
      if(!finitePoint(p)||p[0]<asset.bbox[0]-1e-8||p[1]<asset.bbox[1]-1e-8||p[0]>asset.bbox[2]+1e-8||p[1]>asset.bbox[3]+1e-8)throw Error("Town extent");
      return p;
    });
  });
  const ring=(refs:unknown):number[][]=>{
    if(!Array.isArray(refs)||!refs.length)throw Error("Town ring");
    const r:number[][]=[];
    for(const ref of refs){
      if(!Number.isSafeInteger(ref))throw Error("Town arc reference");
      const arc=arcs[ref>=0?ref:~ref];
      if(!arc)throw Error("Town arc reference");
      const seg=ref>=0?arc:[...arc].reverse();
      if(r.length&&(r[r.length-1][0]!==seg[0][0]||r[r.length-1][1]!==seg[0][1]))throw Error("Town arc gap");
      for(let i=r.length?1:0;i<seg.length;i++)r.push(seg[i]);
    }
    if(!validRing(r))throw Error("Town ring invalid");
    return r;
  };
  const polygon=(refs:unknown):number[][][]=>{
    if(!Array.isArray(refs)||!refs.length)throw Error("Town polygon");
    return refs.map(ring);
  };
  return t.objects.towns.geometries.map((g:unknown)=>{
    const o=g as {type?:string;arcs?:unknown;properties?:{code?:unknown;name?:unknown;unknown?:unknown}};
    const code=o?.properties?.code,name=o?.properties?.name;
    if(typeof code!=="string"||typeof name!=="string"||name.length>150)throw Error("Town properties");
    const unknown=o.properties?.unknown===true||!name.trim()||!/^\d{9}(?:\d{2})?$/.test(code)||!code.startsWith(asset.municipalityCode)||asset.municipalityLabel===null;
    let geometry:TownGeometry;
    if(o.type==="Polygon")geometry={type:"Polygon",coordinates:polygon(o.arcs)};
    else if(o.type==="MultiPolygon"&&Array.isArray(o.arcs)&&o.arcs.length)geometry={type:"MultiPolygon",coordinates:o.arcs.map(polygon)};
    else throw Error("Town polygon type");
    return {code,name,unknown,geometry};
  });
}
function distToRing(p:Point, ring:number[][]):number{
  const mx=metres*Math.cos(p[1]*Math.PI/180);let best=Infinity;
  for(let i=0;i<ring.length-1;i++){
    const a=ring[i],b=ring[i+1],ax=(a[0]-p[0])*mx,ay=(a[1]-p[1])*metres,bx=(b[0]-p[0])*mx,by=(b[1]-p[1])*metres;
    const dx=bx-ax,dy=by-ay,d2=dx*dx+dy*dy,u=d2?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/d2)):0;
    best=Math.min(best,Math.hypot(ax+u*dx,ay+u*dy));
  }
  return best;
}
const roundChome=(name:string)=>{
  const base=name.match(/^(.+?)[一二三四五六七八九十百0-9０-９]+丁目$/u)?.[1];
  // A name consisting only of a number + 丁目 is already a town name.
  return base&&/[^一二三四五六七八九十百0-9０-９\s]/u.test(base)?base:name;
};
/** No nearest-neighbour substitution. If an uncertainty circle intersects
 * another town, merge only the same chome family within one municipality,
 * never different towns or missing/unknown coverage. */
export function resolveTownReference(p:Point,accuracy:number|null,index:ApprovedTownIndex,candidates:TownCandidate[]):TownReference|null{
  const selected=candidateTownAssets(p,accuracy,index);
  if(!selected||accuracy===null||candidates.length!==selected.length)return null;
  const byCode=new Map(candidates.map(c=>[c.asset.municipalityCode,c]));
  if(byCode.size!==selected.length)return null;
  const hits=new Map<string,{a:TownAsset;f:TownFeature;inside:boolean}>();let inside=false;
  for(const a of selected){
    const c=byCode.get(a.municipalityCode);
    if(!c||JSON.stringify(c.asset)!==JSON.stringify(a)||c.features.length!==a.features)return null;
    for(const f of c.features){
      let hit=false,contains=false;
      const polygons=f.geometry.type==="Polygon"?[f.geometry.coordinates]:f.geometry.coordinates;
      for(const rings of polygons){
        const distance=Math.min(...rings.map(r=>distToRing(p,r)));
        const within=pointInRing([...p],rings[0])&&!rings.slice(1).some(r=>pointInRing([...p],r));
        if(within||distance<=accuracy+borderMetres){hit=true;contains=contains||within||distance<=1e-5;}
      }
      if(hit){
        if(f.unknown||!a.municipalityLabel)return null;
        inside=inside||contains;
        const key=a.municipalityCode+"|"+f.code+"|"+f.name;
        hits.set(key,{a,f,inside:contains||Boolean(hits.get(key)?.inside)});
      }
    }
  }
  if(!inside||!hits.size)return null;
  const rows=[...hits.values()],first=rows[0],city=first.a.municipalityCode;
  if(rows.some(r=>r.a.municipalityCode!==city))return null;
  const names=[...new Set(rows.map(r=>r.f.name))];
  let name=names[0];
  if(names.length>1){
    name=roundChome(name);
    if(!name||names.some(n=>n===name||roundChome(n)!==name))return null;
    const features=byCode.get(city)?.features??[];
    if(features.some(f=>f.name===name))return null;
  }
  // Every match is explicitly a reference name, even when far from boundary.
  // The 2020 Hamamatsu wards were reorganized in 2024. The pinned index
  // deliberately identifies the city only; do not publish an old ward/town
  // suffix as if it were a current address. Keep all ambiguity checks above.
  const displayName=/^2213[1-7]$/.test(city)&&first.a.municipalityLabel==="静岡県浜松市"
    ? first.a.municipalityLabel
    : first.a.municipalityLabel+name+"付近";
  return {name:displayName,municipalityCode:city,basis:"2020年国勢調査の参考町名"};
}
/** Only same-origin, version + municipal code URLs; no GPS parameters.
 * Read bounded compressed bytes and verify the approved digest before decode.
 * Fetching one municipal file does reveal that coarse region to the host. */
export async function readVerifiedTownAsset(index:ApprovedTownIndex,asset:TownAsset,request:typeof fetch=fetch):Promise<TownCandidate>{
  if(!validateTownIndex(index)||!index.assets.some(a=>JSON.stringify(a)===JSON.stringify(asset)))throw Error("Town asset not approved");
  const res=await request("/home-places/town-boundaries/"+index.version+"/"+asset.municipalityCode+".topojson.gz",{cache:"force-cache"});
  if(!res.ok||!res.body)throw Error("Town asset unavailable");
  const readBounded=async(stream:ReadableStream<Uint8Array>,limit:number)=>{
    const rd=stream.getReader();let n=0;const chunks:Uint8Array[]=[];
    try{while(true){const {done,value}=await rd.read();if(done)break;n+=value.length;if(n>limit)throw Error("Town asset too large");chunks.push(value);}}finally{await rd.cancel().catch(()=>{});}
    if(n!==limit)throw Error("Town asset length mismatch");
    const bytes=new Uint8Array(n);let at=0;for(const c of chunks){bytes.set(c,at);at+=c.length;}return bytes;
  };
  const bytes=await readBounded(res.body,asset.bytes);
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
  if(hash!==asset.sha256)throw Error("Town asset digest");
  const raw=await readBounded(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),asset.rawBytes);
  return{asset,features:decodeTownTopology(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),asset)};
}
export async function lookupTownReference(p:Point,accuracy:number|null,index:ApprovedTownIndex,request:typeof fetch=fetch):Promise<TownReference|null>{
  try{const assets=candidateTownAssets(p,accuracy,index);if(!assets)return null;const loaded=await Promise.all(assets.map(a=>readVerifiedTownAsset(index,a,request)));return resolveTownReference(p,accuracy,index,loaded);}catch{return null;}
}
