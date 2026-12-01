// #420: pure recovery decision engine. No network or write permissions.
export function decideRecovery(s) {
  if (!s || !s.identityVerified || !s.observationComplete) return 'BLOCK_UNVERIFIED';
  if (s.running) return 'WAIT';
  if (s.reviewRequired || s.testFailure) return 'HUMAN_REVIEW';
  if (s.healthy && s.publicationCurrent) return 'NOOP';
  if (!Number.isSafeInteger(s.attempts) || s.attempts < 0 || s.attempts >= 3) return 'STOP_LIMIT';
  if (s.duplicatePending) return 'WAIT';
  if (s.requestChanged || s.headChanged || s.runMissing) return 'REQUEST_FRESH_RUN';
  if (s.transientFailure && s.failedJobVerified) return 'RERUN_FAILED_JOB';
  if (s.analysisSuccessful && s.artifactVerified && !s.publicationCurrent) return 'REPUBLISH';
  return 'BLOCK_UNVERIFIED';
}
