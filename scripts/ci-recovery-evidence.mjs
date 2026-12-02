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
