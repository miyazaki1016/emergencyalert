import { forecastTime, type NationalForecastSnapshot } from "../rain/nationalForecastSnapshot";
import { isNearbyHomePoint, validHomePoint, type HomePoint } from "./adaptiveHome";

type Representatives = Record<string, readonly number[] | undefined>;

// This is a view of recorded municipality forecast rows, not a new rainfall
// prediction. "Nearby" means representative points within 50 km, never
// precipitation at the actual registered point or official area coverage.
export function homeRainSummary(snapshot: NationalForecastSnapshot | null | undefined, now: number, point: HomePoint | null, representatives: Representatives) {
  if (!snapshot) return [];
  const byTime=new Map<number,NonNullable<NationalForecastSnapshot["frames"]>>();
  for(const frame of [...(snapshot.frames??[]),...(snapshot.extendedFrames??[])]){
    const time=forecastTime(frame.validTime);
    if(!(time>now))continue;
    const frames=byTime.get(time)??[];
    frames.push(frame);
    byTime.set(time,frames);
  }
  // The public snapshot can contain two spatial forecast bands at the same
  // valid time. Match the all-band map: one time, one municipality, maximum
  // recorded tier. Never sum the counts or let a missing frame imply clear.
  return [...byTime.entries()].sort(([a],[b])=>a-b).map(([time,frames])=>{
    const counts=new Map<string,number>();
    const available=frames.filter(frame=>!Array.isArray(frame.basetimes)||frame.basetimes.length>0);
    let unmapped=false;
    for(const frame of available)for(const area of frame.municipalities){
      if(point){
        const coords=representatives[area.code];
        const rep=coords?validHomePoint(coords[0],coords[1]):null;
        if(!rep){unmapped=true;continue;}
        if(!isNearbyHomePoint(rep,point))continue;
      }
      counts.set(area.code,Math.max(counts.get(area.code)??0,area.minimumMmPerHour));
    }
    const partial=available.length<frames.length||unmapped||frames.some(frame=>frame.incomplete||(snapshot.tileVersions&&frame.tileCoverage?.some(tile=>!tile.basetime)));
    return {time,count:counts.size,maximum:Math.max(0,...counts.values()),
      state:!available.length?"missing" as const:partial?"partial" as const:"stored" as const,
      updating:frames.some(frame=>frame.refreshPending===true)};
  });
}
