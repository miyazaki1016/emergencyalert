import {recoveryRunTrusted} from './ci-recovery-trust.mjs';
import {recoveryEvidence} from './ci-recovery-evidence.mjs';
// Read-only GitHub observation. Never treats a partial listing as proof of absence.
export async function observePullRequest({repository,pr,sha,request}={}) {
  if(typeof repository!=='string'||!/^[-\w.]+\/[-\w.]+$/.test(repository)||!Number.isSafeInteger(pr)||pr<1||typeof sha!=='string'||!/^[a-f0-9]{40}$/.test(sha)||typeof request!=='function') return {status:'UNOBSERVED'};
  try {
    const before=await request('/repos/'+repository+'/pulls/'+pr);
    if(before?.state!=='open'||before?.head?.sha!==sha||before?.head?.repo?.full_name!==repository) return {status:'TARGET_CHANGED'};
    const runs=[];
    for(let page=1;page<=100;page++){
      const data=await request('/repos/'+repository+'/actions/runs?head_sha='+sha+'&per_page=100&page='+page);
      if(!Array.isArray(data?.workflow_runs)) return {status:'UNOBSERVED'};
      runs.push(...data.workflow_runs);
      if(data.workflow_runs.length<100){
        const after=await request('/repos/'+repository+'/pulls/'+pr);
        if(after?.state!=='open'||after?.head?.sha!==sha||after?.head?.repo?.full_name!==repository) return {status:'TARGET_CHANGED'};
        if(!Number.isSafeInteger(data.total_count)||data.total_count!==runs.length||new Set(runs.map(x=>x.id)).size!==runs.length||runs.some(x=>x.head_sha!==sha)) return {status:'UNOBSERVED'};
        return {status:'OBSERVED',repository,pr,sha,runs};
      }
    }
    return {status:'UNOBSERVED'};
  } catch {return {status:'CONNECTION_FAILED'};}
}

// Recovery issue events may run on the default branch, not the target SHA.
// Enumerate by workflow and event; callers must authenticate each attempt's target log.
export async function observeRecoveryRuns({repository,workflowId,request}={}) {
  if(typeof repository!=='string'||!/^[-\w.]+\/[-\w.]+$/.test(repository)||!Number.isSafeInteger(workflowId)||workflowId<1||typeof request!=='function') return {status:'UNOBSERVED'};
  try {
    const runs=[];
    for(const event of ['issues','workflow_dispatch']){
      const found=[];
      let total;
      for(let page=1;page<=100;page++){
        const data=await request('/repos/'+repository+'/actions/workflows/'+workflowId+'/runs?event='+event+'&per_page=100&page='+page);
        if(!Array.isArray(data?.workflow_runs)||!Number.isSafeInteger(data.total_count)||data.total_count>1000||(total!==undefined&&total!==data.total_count)) return {status:'UNOBSERVED'};
        total=data.total_count;
        found.push(...data.workflow_runs);
        if(found.length===total) break;
        if(data.workflow_runs.length<100||found.length>total) return {status:'UNOBSERVED'};
      }
      if(found.length!==total||found.some(x=>x.event!==event||x.workflow_id!==workflowId||!Number.isSafeInteger(x.id))) return {status:'UNOBSERVED'};
      runs.push(...found);
    }
    if(new Set(runs.map(x=>x.id)).size!==runs.length) return {status:'UNOBSERVED'};
    return {status:'CANDIDATES_ONLY',runs};
  } catch {return {status:'CONNECTION_FAILED'};}
}

// Read every attempt's authenticated target job; never infer missing logs.
export async function readRecoveryAttempts({repository,candidate,request,readLog}={}) {
  if(typeof repository!=='string'||!/^[-\w.]+\/[-\w.]+$/.test(repository)||!Number.isSafeInteger(candidate?.id)||candidate.id<1||!Number.isSafeInteger(candidate.run_attempt)||candidate.run_attempt<1||candidate.run_attempt>100||typeof request!=='function'||typeof readLog!=='function') return null;
  try {
    const attempts=[];
    for(let attempt=1;attempt<=candidate.run_attempt;attempt++){
      const jobs=[];
      let total;
      for(let page=1;page<=100;page++){
        const data=await request('/repos/'+repository+'/actions/runs/'+candidate.id+'/attempts/'+attempt+'/jobs?per_page=100&page='+page);
        if(!Array.isArray(data?.jobs)||!Number.isSafeInteger(data.total_count)||(total!==undefined&&total!==data.total_count)) return null;
        total=data.total_count; jobs.push(...data.jobs);
        if(jobs.length===total) break;
        if(data.jobs.length<100||jobs.length>total) return null;
      }
      if(jobs.length!==total||new Set(jobs.map(j=>j.id)).size!==jobs.length||jobs.some(j=>j.run_id!==candidate.id||j.run_attempt!==attempt)) return null;
      const matches=jobs.filter(j=>j.name==='validate-target');
      if(matches.length!==1||matches[0].status!=='completed'||matches[0].conclusion!=='success'||!Number.isSafeInteger(matches[0].id)) return null;
      const log=await readLog(matches[0].id);
      if(typeof log!=='string') return null;
      const state=jobs.every(j=>j.status==='completed')?'completed':jobs.some(j=>j.status==='in_progress')?'running':'pending';
      attempts.push({attempt,state,log,jobVerified:true});
    }
    return attempts;
  } catch {return null;}
}

// Repository-wide fallback: split inclusive UTC second ranges without gaps.
export async function observeRecoveryRunsByPeriod({repository,workflowId,from,to,request}={}) {
  const start=Date.parse(from),end=Date.parse(to);
  if(typeof repository!=='string'||!/^[-\w.]+\/[-\w.]+$/.test(repository)||!Number.isSafeInteger(workflowId)||workflowId<1||!Number.isFinite(start)||!Number.isFinite(end)||start>end||start%1000||end%1000||typeof request!=='function') return {status:'UNOBSERVED'};
  try {
    const seen=new Set(),runs=[];
    let calls=0;
    for(const event of ['issues','workflow_dispatch']){
      const pending=[[start,end]];
      while(pending.length){
        const [lo,hi]=pending.pop();
        const found=[];
        let total;
        for(let page=1;page<=10;page++){
          if(++calls>500) return {status:'UNOBSERVED'};
          const range=new Date(lo).toISOString()+'..'+new Date(hi).toISOString();
          const data=await request('/repos/'+repository+'/actions/runs?event='+event+'&created='+encodeURIComponent(range)+'&per_page=100&page='+page);
          if(!Array.isArray(data?.workflow_runs)||!Number.isSafeInteger(data.total_count)||data.total_count<0||(total!==undefined&&total!==data.total_count)) return {status:'UNOBSERVED'};
          total=data.total_count;
          if(total>1000){
            if(lo===hi) return {status:'UNOBSERVED'};
            const mid=lo+Math.floor((hi-lo)/2000)*1000;
            pending.push([mid+1000,hi],[lo,mid]); break;
          }
          found.push(...data.workflow_runs);
          if(found.length===total) break;
          if(data.workflow_runs.length<100||found.length>total) return {status:'UNOBSERVED'};
        }
        if(total>1000) continue;
        if(found.length!==total) return {status:'UNOBSERVED'};
        for(const x of found){
          const t=Date.parse(x.created_at);
          if(!Number.isSafeInteger(x.id)||seen.has(x.id)||x.event!==event||!Number.isFinite(t)||t<lo||t>hi||!Number.isSafeInteger(x.workflow_id)) return {status:'UNOBSERVED'};
          seen.add(x.id);
          if(x.workflow_id===workflowId) runs.push(x);
        }
      }
    }
    return {status:'PERIOD_CANDIDATES_ONLY',from,to,runs};
  } catch {return {status:'CONNECTION_FAILED'};}
}

 // Read a specific authenticated workflow run; never infer completion from jobs alone.
 export async function readVerifiedRecoveryCompletion({repository,pr,sha,requestId,runId,workflowId,trust,request,readLog}={}){
  if(typeof repository!=='string'||!/^[-\w.]+\/[-\w.]+$/.test(repository)||!Number.isSafeInteger(pr)||pr<1||!/^[a-f0-9]{40}$/.test(sha||'')||typeof requestId!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(requestId)||!Number.isSafeInteger(runId)||runId<1||!Number.isSafeInteger(workflowId)||workflowId<1||typeof request!=='function'||typeof readLog!=='function')return null;
  try{
   const endpoint='/repos/'+repository+'/actions/runs/'+runId;
   const valid=x=>recoveryRunTrusted(x,trust)&&x?.id===runId&&x.workflow_id===workflowId&&x.repository?.full_name===repository&&x.head_repository?.full_name===repository&&['issues','workflow_dispatch'].includes(x.event)&&x.status==='completed'&&typeof x.conclusion==='string'&&!!x.conclusion&&Number.isSafeInteger(x.run_attempt)&&x.run_attempt>=1&&x.run_attempt<=3;
   const before=await request(endpoint);
   if(!valid(before))return null;
   const attempts=await readRecoveryAttempts({repository,candidate:before,request,readLog});
   if(!attempts||attempts.some(a=>a.state!=='completed'))return null;
   for(const a of attempts){
    const evidence=recoveryEvidence({log:a.log,runId,attempt:a.attempt,event:before.event,repository,pr,sha,jobVerified:a.jobVerified});
    if(!evidence||evidence.requestId!==requestId)return null;
   }
   const after=await request(endpoint);
   if(!valid(after)||after.run_attempt!==before.run_attempt||after.event!==before.event||after.conclusion!==before.conclusion)return null;
   return {repository,pr,sha,requestId,runId:String(runId),attempt:before.run_attempt,state:'completed',verified:true};
  }catch{return null;}
 }
