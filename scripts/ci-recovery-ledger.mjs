// Pure accounting for a complete, externally verified recovery history.
export function recoveryBudget({repository,pr,sha,complete,records}={}) {
  const blocked={verified:false,attempts:null,duplicatePending:null};
  if(complete!==true || typeof repository!=='string' || !/^[\w.-]+\/[\w.-]+$/.test(repository) || !Number.isSafeInteger(pr) || pr<1 || typeof sha!=='string' || !/^[0-9a-f]{40}$/.test(sha) || !Array.isArray(records)) return blocked;
  const seen=new Map();
  for(const row of records) {
    if(!row || row.repository!==repository || row.pr!==pr || row.sha!==sha || row.verified!==true || typeof row.runId!=='string' || !/^[1-9][0-9]*$/.test(row.runId) || !Number.isSafeInteger(row.attempt) || row.attempt<1 || !['pending','running','completed'].includes(row.state)) return blocked;
    const key=row.runId+':'+row.attempt;
    if(seen.has(key) && seen.get(key)!==row.state) return blocked;
    seen.set(key,row.state);
  }
  return {verified:true,attempts:seen.size,duplicatePending:[...seen.values()].some(s=>s!=='completed')};
}
