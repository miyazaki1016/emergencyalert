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
