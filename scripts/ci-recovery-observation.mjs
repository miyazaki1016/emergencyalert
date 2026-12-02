// Read-only heartbeat classification; absence of evidence is not a connection failure.
export function classifyHeartbeat({now,lastObservedAt,maxAgeMs,connectionFailed,complete}={}) {
  if(connectionFailed===true) return 'CONNECTION_FAILED';
  if(complete!==true || !Number.isSafeInteger(now) || !Number.isSafeInteger(maxAgeMs) || maxAgeMs<=0) return 'UNOBSERVED';
  if(!Number.isSafeInteger(lastObservedAt) || lastObservedAt<0 || lastObservedAt>now) return 'UNOBSERVED';
  return now-lastObservedAt>maxAgeMs?'STALE':'CURRENT';
}
