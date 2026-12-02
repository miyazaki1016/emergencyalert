import {decideObservedRecovery} from './ci-recovery-decision.mjs';

// Injected adapter only. No credentials, network or automatic retries here.
export async function executeRecovery({observation,history,read,rerun,approved=false}) {
  const decision=decideObservedRecovery(observation,history);
  if(decision!=='RERUN_FAILED_JOB') return decision;
  if(approved!==true) return 'APPROVAL_REQUIRED';
  const keys=['repository','pr','sha','runId','attempt','jobId'];
  if(!/^[0-9]+$/.test(observation.runId??'') || !/^[0-9]+$/.test(observation.jobId??'') || !Number.isSafeInteger(observation.attempt) || observation.attempt<1) return 'BLOCK_UNVERIFIED';
  try {
    const fresh=await read();
    if(!fresh?.observation || keys.some(k=>fresh.observation[k]!==observation[k])) return 'TARGET_CHANGED';
    if(decideObservedRecovery(fresh.observation,fresh.history)!=='RERUN_FAILED_JOB') return 'RECHECK_REQUIRED';
    if(!fresh.history.records.some(r=>r.runId===observation.runId && r.attempt===observation.attempt && r.state==='completed' && r.verified===true)) return 'BLOCK_UNVERIFIED';
    await rerun(Object.fromEntries(keys.map(k=>[k,observation[k]])));
    await read();
    return 'RECHECK_REQUIRED';
  } catch {
    // An ambiguous write outcome must never trigger a second write.
    return 'RECHECK_REQUIRED';
  }
}
