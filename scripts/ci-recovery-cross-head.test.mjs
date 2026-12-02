import {test} from 'vitest';
import assert from 'node:assert/strict';
import {createRecoveryStore,createGitHubRecoveryBackend} from './ci-recovery-store.mjs';
import {reserveRecovery} from './ci-recovery-decision.mjs';
test('pending prior HEAD blocks admission through another route',async()=>{
 const t={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
 let rows=[{id:'previous',sha:'b'.repeat(40),state:'pending'}];
 const store=createRecoveryStore({read:async()=>({version:'1',rows}),compareAndSwap:async()=>{throw Error('must not write')},readVerifiedHistory:async t=>({...t,complete:true,records:[]})});
 assert.equal(await reserveRecovery(store,t,'new'),'WAIT');
});
test('read-only token cannot grant reservation',async()=>{
 const t={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
 const store=createRecoveryStore(createGitHubRecoveryBackend({repository:t.repository,stateBranch:'ci-recovery-state',readVerifiedHistory:async t=>({...t,complete:true,records:[]}),request:async method=>method==='GET'?{status:200,body:{sha:'b'.repeat(40),encoding:'base64',content:'W10='}}:{status:403}}));
 assert.equal(await reserveRecovery(store,t,'new'),'BLOCK_UNVERIFIED');
});
