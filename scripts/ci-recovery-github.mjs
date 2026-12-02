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
