import {test} from 'vitest';
import assert from 'node:assert/strict';
import {reserveRecovery,recoveryLockKey} from './ci-recovery-decision.mjs';
const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
function fixture(){
 const queues=new Map(),rows=new Map();
 const store={async transact(key,fn){
  const run=(queues.get(key)||Promise.resolve()).then(()=>fn({
   readVerifiedHistory:async t=>({...t,complete:true,records:[]}),
   readReservations:async sha=>rows.get(key+sha)||[],
   hasOtherPending:async sha=>[...rows].some(([k,v])=>k.startsWith(key)&&k!==key+sha&&v.some(x=>x.state==='pending')),
   insertReservation:async(sha,row)=>{const k=key+sha;rows.set(k,[...(rows.get(k)||[]),row]);}
  }));
  queues.set(key,run.catch(()=>{}));return run;
 }};
 return {store,complete(t){for(const x of rows.get(recoveryLockKey(t)+t.sha)||[])x.state='completed';}};
}
test('20 simultaneous requests reserve once',async()=>{
 const {store}=fixture();
 const results=await Promise.all(Array.from({length:20},(_,i)=>reserveRecovery(store,target,String(i))));
 assert.equal(results.filter(x=>x==='RESERVED').length,1);
 assert.equal(results.filter(x=>x==='WAIT').length,19);
});
test('two simultaneous requests at last slot cannot exceed three',async()=>{
 const f=fixture();
 for(let i=0;i<2;i++){assert.equal(await reserveRecovery(f.store,target,String(i)),'RESERVED');f.complete(target);}
 const results=await Promise.all([reserveRecovery(f.store,target,'2'),reserveRecovery(f.store,target,'3')]);
 assert.deepEqual(results,['RESERVED','STOP_LIMIT']);
 f.complete(target);
 assert.equal(await reserveRecovery(f.store,target,'4'),'STOP_LIMIT');
});
test('independent PRs and stable PR key across HEADs',async()=>{
 const {store}=fixture(),other={...target,pr:422};
 assert.equal(recoveryLockKey(target),recoveryLockKey({...target,sha:'b'.repeat(40)}));
 assert.deepEqual(await Promise.all([reserveRecovery(store,target,'1'),reserveRecovery(store,other,'1')]),['RESERVED','RESERVED']);
});
test('missing durable store fails closed',async()=>assert.equal(await reserveRecovery(null,target,'1'),'BLOCK_UNVERIFIED'));

test('missing cross-head exclusion fails closed',async()=>assert.equal(await reserveRecovery({transact:async(key,fn)=>fn({readVerifiedHistory:async t=>({...t,complete:true,records:[]})})},target,'1'),'BLOCK_UNVERIFIED'));
