// Parse only evidence from a separately authenticated validate-target job log.
export function recoveryEvidence({log,runId,attempt,event,repository,pr,sha,jobVerified}={}) {
  if(jobVerified!==true || typeof log!=='string' || !['issues','workflow_dispatch'].includes(event)) return null;
  const matches=log.split(/\r?\n/).map(line=>line.match(/^(?:\d{4}-\d\d-\d\dT\S+\s+)?CI_RECOVERY_TARGET (\{.*\})$/)).filter(Boolean);
  if(matches.length!==1) return null;
  try {
    const x=JSON.parse(matches[0][1]);
    if(x.schema!==1 || x.runId!==String(runId) || x.attempt!==attempt || x.event!==event || x.repository!==repository || x.pr!==pr || x.sha!==sha || !/^[a-f0-9]{40}$/.test(sha) || !Number.isSafeInteger(attempt) || attempt<1) return null;
    return x;
  } catch {return null;}
}

// A missing attempt log must never be interpreted as unused recovery budget.
export function collectRecoveryRecords({repository,pr,sha,complete,runs}={}) {
  const blocked={repository,pr,sha,complete:false,records:[]};
  if(complete!==true || !Array.isArray(runs)) return blocked;
  const records=[];
  for(const run of runs) {
    if(!run || !Number.isSafeInteger(run.attemptCount) || run.attemptCount<1 || run.attemptCount>100 || !Array.isArray(run.attempts) || run.attempts.length!==run.attemptCount) return blocked;
    for(let i=1;i<=run.attemptCount;i++){
      const a=run.attempts.find(x=>x?.attempt===i);
      if(!a || !['pending','running','completed'].includes(a.state)) return blocked;
      const evidence=recoveryEvidence({repository,pr,sha,runId:run.runId,event:run.event,attempt:i,log:a.log,jobVerified:a.jobVerified});
      if(!evidence) return blocked;
      records.push({repository,pr,sha,runId:evidence.runId,attempt:i,state:a.state,verified:true});
    }
  }
  return {repository,pr,sha,complete:true,records};
}

// Bind the candidate listing to attempt evidence before computing any budget.
// readAttempts must obtain authenticated validate-target job logs, not PR text.
export async function verifyRecoveryCandidates({repository,pr,sha,candidates,readAttempts}={}) {
  const blocked={repository,pr,sha,complete:false,records:[]};
  if(candidates?.status!=='CANDIDATES_ONLY'||!Array.isArray(candidates.runs)||typeof readAttempts!=='function') return blocked;
  try {
    const runs=[];
    const seen=new Set();
    for(const candidate of candidates.runs){
      if(!Number.isSafeInteger(candidate.id)||candidate.id<1||seen.has(candidate.id)||!Number.isSafeInteger(candidate.run_attempt)||candidate.run_attempt<1||candidate.run_attempt>100||!['issues','workflow_dispatch'].includes(candidate.event)) return blocked;
      seen.add(candidate.id);
      const attempts=await readAttempts(candidate);
      if(!Array.isArray(attempts)||attempts.length!==candidate.run_attempt) return blocked;
      const matching=[];
      for(let i=1;i<=candidate.run_attempt;i++){
        const a=attempts.find(x=>x?.attempt===i);
        if(!a||a.jobVerified!==true||typeof a.log!=='string'||!['pending','running','completed'].includes(a.state)) return blocked;
        const lines=a.log.split(/\r?\n/).map(line=>line.match(/^(?:\d{4}-\d\d-\d\dT\S+\s+)?CI_RECOVERY_TARGET (\{.*\})$/)).filter(Boolean);
        if(lines.length!==1) return blocked;
        const x=JSON.parse(lines[0][1]);
        if(x.repository!==repository||!Number.isSafeInteger(x.pr)||x.pr<1||typeof x.sha!=='string'||!/^[a-f0-9]{40}$/.test(x.sha)) return blocked;
        if(!recoveryEvidence({log:a.log,runId:candidate.id,attempt:i,event:candidate.event,repository,pr:x.pr,sha:x.sha,jobVerified:true})) return blocked;
        matching.push(x.pr===pr&&x.sha===sha);
      }
      if(matching.every(Boolean)) runs.push({runId:String(candidate.id),event:candidate.event,attemptCount:candidate.run_attempt,attempts});
      else if(matching.some(Boolean)) return blocked;
    }
    return collectRecoveryRecords({repository,pr,sha,complete:true,runs});
  } catch {return blocked;}
}
