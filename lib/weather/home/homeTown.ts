import type { HomeGpsFix } from "./adaptiveHome";

type Index = { labels: string[]; points: number[]; count: number };
export type NearbyTown = { name: string; distanceMetres: number };
const TOKYO_BLOCK_DATA = "/home-places/tokyo-blocks-abr2020.json.gz.b64";
let cached: Promise<unknown> | undefined;

export function couldUseTokyoTown(fix: HomeGpsFix): boolean {
  const [lat,lon]=fix.point;
  // Loose envelope of the downloaded public street-block points, not
  // the prefectural boundary. No precise location leaves the browser.
  return lat>=34.35 && lat<=35.83 && lon>=139.23 && lon<=139.94;
}

export function nearestHomeTown(fix: HomeGpsFix, raw: unknown): NearbyTown | null {
  if(!couldUseTokyoTown(fix)||fix.accuracy===null||fix.accuracy>100||!raw||typeof raw!=="object")return null;
  const {labels,points,count}=raw as Index;
  if(!Array.isArray(labels)||!Array.isArray(points)||points.length!==count*3||!count||count>200_000)return null;
  const [lat,lon]=fix.point;
  const scaleLon=111_195*Math.cos(lat*Math.PI/180);
  const byName=new Map<number,number>();
  let a=0,b=0;
  for(let i=0;i<points.length;i+=3){
    const dy=points[i],dx=points[i+1],id=points[i+2];
    if(!Number.isSafeInteger(dy)||!Number.isSafeInteger(dx)||!Number.isSafeInteger(id)||id<0||id>=labels.length)return null;
    a+=dy;b+=dx;
    if(a<3435000||a>3583000||b<13923000||b>13994000)return null;
    const north=(a/100000-lat)*111_195,east=(b/100000-lon)*scaleLon;
    const d2=north*north+east*east;
    // Do not guess a distant location or claim municipal containment.
    if(d2>200*200)continue;
    if(d2<(byName.get(id)??Infinity))byName.set(id,d2);
  }
  const ordered=[...byName].sort((x,y)=>x[1]-y[1]);
  if(!ordered.length)return null;
  const [id,d2]=ordered[0],distance=Math.sqrt(d2),second=ordered[1];
  if(distance+fix.accuracy>150||second&&Math.sqrt(second[1])-distance<=fix.accuracy)return null;
  const name=labels[id];
  return typeof name==="string"&&name.startsWith("東京都")&&name.length<=100?{name,distanceMetres:Math.round(distance)}:null;
}

async function loadTokyoIndex(): Promise<unknown> {
  const response=await fetch(TOKYO_BLOCK_DATA,{cache:"force-cache"});
  if(!response.ok)throw new Error("town data unavailable");
  const encoded=(await response.text()).trim();
  if(encoded.length>1_000_000||typeof DecompressionStream==="undefined")throw new Error("town data unsupported");
  const raw=atob(encoded);const bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).json();
}

/** Only a constant same-origin static URL is loaded. Never send a
 * position, a search term, or an address to a reverse-geocoding API. */
export async function lookupHomeTown(fix: HomeGpsFix): Promise<NearbyTown | null> {
  if(!couldUseTokyoTown(fix)||fix.accuracy===null||fix.accuracy>100)return null;
  if(!cached)cached=loadTokyoIndex().catch(error=>{cached=undefined;throw error;});
  return nearestHomeTown(fix,await cached);
}
