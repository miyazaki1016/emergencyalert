import {recoveryBudget} from './ci-recovery-ledger.mjs';
// #420: pure recovery decision engine. No network or write permissions.
export function decideRecovery(s) {
  if (!s || s.identityVerified !== true || s.observationComplete !== true) return 'BLOCK_UNVERIFIED';
  if (s.running) return 'WAIT';
  if (s.reviewRequired || s.testFailure) return 'HUMAN_REVIEW';
  if (s.healthy === true && s.publicationCurrent === true && !s.requestChanged && !s.headChanged && !s.runMissing) return 'NOOP';
  if (!Number.isSafeInteger(s.attempts) || s.attempts < 0 || s.attempts >= 3) return 'STOP_LIMIT';
  if (s.duplicatePending) return 'WAIT';
  if (s.requestChanged || s.headChanged || s.runMissing) return 'REQUEST_FRESH_RUN';
  if (s.transientFailure === true && s.failedJobVerified === true) return 'RERUN_FAILED_JOB';
  if (s.analysisSuccessful === true && s.artifactVerified === true && !s.publicationCurrent) return 'REPUBLISH';
  return 'BLOCK_UNVERIFIED';
}

// Only use verified history for cross-run recovery decisions.
export function decideObservedRecovery(observation, history) {
  if (!observation || !history || observation.repository!==history.repository || observation.pr!==history.pr || observation.sha!==history.sha) return 'BLOCK_UNVERIFIED';
  const budget=recoveryBudget(history);
  if (!budget.verified) return 'BLOCK_UNVERIFIED';
  return decideRecovery({...observation,attempts:budget.attempts,duplicatePending:budget.duplicatePending});
}


// Admission contract: caller must supply a durable linearizable per-PR transaction.
// No production fallback to process-local locks is permitted.
export function recoveryLockKey(target) {
  return 'ci-' + target.repository.toLowerCase() + '-pr-' + target.pr;
}
export async function reserveRecovery(store, target, requestId) {
  if (!store || typeof store.transact !== 'function' || !target ||
      typeof target.repository !== 'string' || !/^[\w.-]+\/[\w.-]+$/.test(target.repository) ||
      !Number.isSafeInteger(target.pr) || target.pr < 1 ||
      typeof target.sha !== 'string' || !/^[a-f0-9]{40}$/.test(target.sha) ||
      typeof requestId !== 'string' || !requestId) return 'BLOCK_UNVERIFIED';
  try {
    return await store.transact(recoveryLockKey(target), async tx => {
      const history = await tx.readVerifiedHistory(target);
      if (!history || history.repository !== target.repository || history.pr !== target.pr || history.sha !== target.sha) return 'BLOCK_UNVERIFIED';
      const budget = recoveryBudget(history);
      if (!budget.verified) return 'BLOCK_UNVERIFIED';
      if (typeof tx.hasOtherPending !== 'function') return 'BLOCK_UNVERIFIED';
      if (await tx.hasOtherPending(target.sha)) return 'WAIT';
      const rows = await tx.readReservations(target.sha);
      if (!Array.isArray(rows) || rows.some(x => !x || typeof x.id !== 'string' || !['pending','completed'].includes(x.state)) || new Set(rows.map(x=>x.id)).size !== rows.length) return 'BLOCK_UNVERIFIED';
      if (rows.some(x=>x.id===requestId)) return 'WAIT';
      // Conservative accounting: overlapping history and reservations may stop early.
      if (budget.attempts + rows.length >= 3) return 'STOP_LIMIT';
      if (budget.duplicatePending || rows.some(x=>x.state==='pending')) return 'WAIT';
      await tx.insertReservation(target.sha,{id:requestId,state:'pending'});
      return 'RESERVED';
    });
  } catch { return 'BLOCK_UNVERIFIED'; }
}
