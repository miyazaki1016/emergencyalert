import {test} from 'vitest';
import assert from 'node:assert/strict';
import {createRecoveryStore,createGitHubRecoveryBackend} from './ci-recovery-store.mjs';
import {reserveRecovery} from './ci-recovery-decision.mjs';
const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
test('GitHub conditional writes admit one competing request',async()=>{
 let sha='b'.repeat(40),rows=[];
 const request=async(method,path,body)=>{
  assert.ok(path.startsWith('/repos/owner/repo/contents/reservations/421.json'));
  if(method==='GET'){assert.ok(path.endsWith('?ref=ci-recovery-state'));return {status:200,body:{sha,encoding:'base64',content:Buffer.from(JSON.stringify(rows)).toString('base64')}};}
  assert.equal(body.branch,'ci-recovery-state');
  if(body.sha!==sha)return {status:409};
  rows=JSON.parse(Buffer.from(body.content,'base64').toString());sha='c'.repeat(40);return {status:200};
 };
 const make=()=>createRecoveryStore(createGitHubRecoveryBackend({repository:target.repository,stateBranch:'ci-recovery-state',request,readVerifiedHistory:async t=>({...t,complete:true,records:[]})}));
 const results=await Promise.all(Array.from({length:20},(_,i)=>reserveRecovery(make(),target,String(i))));
 assert.equal(results.filter(x=>x==='RESERVED').length,1);
 assert.equal(rows.length,1);
 assert.equal(await reserveRecovery(make(),target,'new'),'WAIT');
});
test('missing state never initializes an empty budget',async()=>{
 const store=createRecoveryStore(createGitHubRecoveryBackend({repository:target.repository,stateBranch:'ci-recovery-state',request:async()=>({status:404}),readVerifiedHistory:async()=>null}));
 assert.equal(await reserveRecovery(store,target,'1'),'BLOCK_UNVERIFIED');
});
test('main cannot be selected as state branch',()=>assert.throws(()=>createGitHubRecoveryBackend({repository:target.repository,stateBranch:'main',request:async()=>{},readVerifiedHistory:async()=>{}})));
