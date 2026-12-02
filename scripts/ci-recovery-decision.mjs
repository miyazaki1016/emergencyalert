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
