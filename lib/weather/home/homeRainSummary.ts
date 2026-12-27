import { forecastTime, type NationalForecastSnapshot } from "../rain/nationalForecastSnapshot";
import { isNearbyHomePoint, validHomePoint, type HomePoint } from "./adaptiveHome";

type Representatives = Record<string, readonly number[] | undefined>;

// This is a view of recorded municipality forecast rows, not a new rainfall
// prediction. "Nearby" means representative points within 50 km, never
// precipitation at the actual registered point or official area coverage.
export function homeRainSummary(snapshot: NationalForecastSnapshot | null | undefined, now: number, point: HomePoint | null, representatives: Representatives) {
  if (!snapshot) return [];
  const frames=[...(snapshot.frames??[]),...(snapshot.extendedFrames??[])];
  return frames.filter(f=>forecastTime(f.validTime)>now)
    .sort((a,b)=>forecastTime(a.validTime)-forecastTime(b.validTime))
    .map(frame=>{
      const counts=new Map<string,number>();
      const unavailable=Array.isArray(frame.basetimes)&&frame.basetimes.length===0;
      let unmapped=false;
      if(!unavailable) for (const area of frame.municipalities) {
        if(point){
          const coords=representatives[area.code];
          const rep=coords?validHomePoint(coords[0],coords[1]):null;
          if(!rep){unmapped=true;continue;}
          if(!isNearbyHomePoint(rep,point))continue;
        }
        counts.set(area.code,Math.max(counts.get(area.code)??0,area.minimumMmPerHour));
      }
      return {
        time:forecastTime(frame.validTime), count:counts.size,
        maximum:Math.max(0,...counts.values()),
        state:unavailable?"missing" as const:frame.incomplete||unmapped?"partial" as const:"stored" as const,
        updating:frame.refreshPending===true,
      };
    });
}
