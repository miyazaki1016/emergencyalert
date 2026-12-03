// Durable compare-and-swap adapter. The backend must provide a linearizable,
// persistent read and conditional replacement, including create-if-absent.
// A conflict never grants admission; the caller must retry with fresh evidence.
export function createRecoveryStore({read,compareAndSwap,readVerifiedHistory}={}) {
 if ([read,compareAndSwap,readVerifiedHistory].some(x=>typeof x!=='function')) throw new TypeError('durable backend required');
 return {async transact(key,fn){
  const snapshot=await read(key);
  if (!snapshot || typeof snapshot.version!=='string' || !Array.isArray(snapshot.rows)) throw Error('unverified snapshot');
  const rows=snapshot.rows.map(x=>({...x}));
  if(rows.some(x=>!x||typeof x.id!=='string'||typeof x.sha!=='string'||!/^[a-f0-9]{40}$/.test(x.sha)||!['pending','completed'].includes(x.state))) throw Error('invalid rows');
  let changed=false;
  if(new Set(rows.map(x=>x.id)).size!==rows.length) throw Error('duplicate reservation');
  const result=await fn({
   readVerifiedHistory,
   readReservations:async sha=>rows.filter(x=>x.sha===sha),
   hasOtherPending:async sha=>rows.some(x=>x.sha!==sha&&x.state==='pending'),
   completeReservation:async(sha,id,proof)=>{
    const row=rows.find(x=>x.sha===sha&&x.id===id);
    if(!row||!proof||proof.verified!==true||proof.state!=='completed'||proof.sha!==sha||proof.requestId!==id||typeof proof.runId!=='string'||!/^[1-9][0-9]*$/.test(proof.runId)||!Number.isSafeInteger(proof.attempt)||proof.attempt<1) return 'BLOCK_UNVERIFIED';
    if(rows.some(x=>x!==row&&x.runId===proof.runId)) return 'BLOCK_UNVERIFIED';
    if(row.state==='completed') return row.runId===proof.runId&&row.attempt===proof.attempt?'ALREADY_COMPLETED':'BLOCK_UNVERIFIED';
    if(changed)throw Error('multiple writes');
    Object.assign(row,{state:'completed',runId:proof.runId,attempt:proof.attempt});changed=true;
    return 'COMPLETED';
   },
   insertReservation:async(sha,row)=>{if(changed||rows.some(x=>x.id===row.id))throw Error('duplicate reservation or multiple writes');rows.push({...row,sha});changed=true;}
  });
  if(!['RESERVED','COMPLETED'].includes(result)){if(changed)throw Error('unexpected mutation');return result;}
  if(!changed)throw Error('missing reservation');
  return await compareAndSwap(key,snapshot.version,rows)===true?result:'BLOCK_UNVERIFIED';
 }};
}

// GitHub Contents API backend. Use only an explicitly provisioned, isolated
// state branch; never write to main or the application development branch.
// request must return {status,body} and must not retry conditional writes.
export function createGitHubRecoveryBackend({repository,stateBranch,request,readVerifiedHistory}={}) {
 if(typeof repository!=='string'||!/^[-\w.]+\/[-\w.]+$/.test(repository)||stateBranch!=='ci-recovery-state'||typeof request!=='function'||typeof readVerifiedHistory!=='function') throw Error('isolated state backend required');
 const endpoint=key=>{
  if(typeof key!=='string'||!/^ci-[-\w.]+\/[-\w.]+-pr-[1-9][0-9]*$/.test(key)||!key.startsWith('ci-'+repository.toLowerCase()+'-pr-'))throw Error('invalid key');
  return '/repos/'+repository+'/contents/reservations/'+encodeURIComponent(key.split('-pr-').at(-1))+'.json';
 };
 return {
  readVerifiedHistory,
  async read(key){
   const response=await request('GET',endpoint(key)+'?ref='+encodeURIComponent(stateBranch));
   // Missing state is not evidence of an empty ledger. Explicit provisioning required.
   if(response?.status!==200||response.body?.encoding!=='base64'||!/^[a-f0-9]{40}$/.test(response.body?.sha||''))throw Error('state unavailable');
   const rows=JSON.parse(Buffer.from(response.body.content,'base64').toString('utf8'));
   if(!Array.isArray(rows))throw Error('invalid state');
   return {version:response.body.sha,rows};
  },
  async compareAndSwap(key,version,rows){
   if(!/^[a-f0-9]{40}$/.test(version))return false;
   const response=await request('PUT',endpoint(key),{branch:stateBranch,sha:version,message:'Record CI recovery reservation',content:Buffer.from(JSON.stringify(rows)+'\n').toString('base64')});
   return response?.status===200;
  }
 };
}
