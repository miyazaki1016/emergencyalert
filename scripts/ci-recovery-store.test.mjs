import {test} from 'vitest';
import assert from 'node:assert/strict';
import {createRecoveryStore} from './ci-recovery-store.mjs';
import {reserveRecovery} from './ci-recovery-decision.mjs';
const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
test('independent adapter instances compete on the same persistent version',async()=>{
 let version=0,rows=[];
 const backend={read:async()=>({version:String(version),rows:structuredClone(rows)}),compareAndSwap:async(key,v,next)=>{if(v!==String(version))return false;rows=structuredClone(next);version++;return true;},readVerifiedHistory:async t=>({...t,complete:true,records:[]})};
 const results=await Promise.all(Array.from({length:20},(_,i)=>reserveRecovery(createRecoveryStore(backend),target,String(i))));
 assert.equal(results.filter(x=>x==='RESERVED').length,1);
 assert.equal(rows.length,1);
 assert.equal(await reserveRecovery(createRecoveryStore(backend),target,'later'),'WAIT');
});
test('backend errors never grant admission',async()=>{
 const store=createRecoveryStore({read:async()=>{throw Error('offline')},compareAndSwap:async()=>true,readVerifiedHistory:async()=>null});
 assert.equal(await reserveRecovery(store,target,'1'),'BLOCK_UNVERIFIED');
});
