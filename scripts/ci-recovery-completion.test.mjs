import {test} from 'vitest';
import assert from 'node:assert/strict';
import {reconcileReservedRecovery,launchReservedRecovery} from './ci-recovery-launch.mjs';
const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
const proof={...target,requestId:'one',verified:true,state:'completed',runId:'123',attempt:1};
function fixture(initial=[{sha:target.sha,id:'one',state:'pending'}]){
 let rows=structuredClone(initial),version=1,writes=0;
 const sha=()=>version.toString(16).padStart(40,'0');
 const request=async(method,path,body)=>{
  if(method==='GET')return {status:200,body:{encoding:'base64',sha:sha(),content:Buffer.from(JSON.stringify(rows)).toString('base64')}};
  assert.equal(body.branch,'ci-recovery-state');
  if(body.sha!==sha())return {status:409};
  rows=JSON.parse(Buffer.from(body.content,'base64').toString());version++;writes++;return {status:200};
 };
 return {opts:{target,requestId:'one',request,enabled:true,readVerifiedHistory:async t=>({...t,complete:true,records:[]}),readVerifiedCompletion:async()=>proof},rows:()=>rows,writes:()=>writes};
}
test('completion releases pending without deleting attempt and is idempotent',async()=>{
 const f=fixture();
 assert.equal(await reconcileReservedRecovery(f.opts),'COMPLETED');
 assert.deepEqual(f.rows(),[{sha:target.sha,id:'one',state:'completed',runId:'123',attempt:1}]);
 assert.equal(await reconcileReservedRecovery(f.opts),'ALREADY_COMPLETED');
 assert.equal(f.writes(),1);
 assert.equal(await launchReservedRecovery({...f.opts,target:{...target,sha:'b'.repeat(40)},requestId:'two',launch:async()=>{}}),'LAUNCH_REQUESTED');
});
for(const patch of [{verified:false},{state:'running'},{requestId:'wrong'},{sha:'b'.repeat(40)},{pr:422},{repository:'other/repo'},{runId:'0'},{attempt:0}]){
 test('rejects invalid completion '+JSON.stringify(patch),async()=>{
  const f=fixture();assert.equal(await reconcileReservedRecovery({...f.opts,readVerifiedCompletion:async()=>({...proof,...patch})}),'BLOCK_UNVERIFIED');assert.equal(f.writes(),0);
 });
}
test('missing proof and disabled path never release',async()=>{
 const f=fixture();assert.equal(await reconcileReservedRecovery({...f.opts,readVerifiedCompletion:async()=>null}),'BLOCK_UNVERIFIED');assert.equal(await reconcileReservedRecovery({...f.opts,enabled:false}),'BLOCK_UNVERIFIED');assert.equal(f.writes(),0);
});
test('one run attempt cannot complete two reservations',async()=>{
 const f=fixture([{sha:target.sha,id:'one',state:'pending'},{sha:'b'.repeat(40),id:'two',state:'completed',runId:'123',attempt:1}]);
 assert.equal(await reconcileReservedRecovery(f.opts),'BLOCK_UNVERIFIED');assert.equal(f.writes(),0);
});
test('CAS conflict cannot report completion',async()=>{
 const f=fixture();const results=await Promise.all([reconcileReservedRecovery(f.opts),reconcileReservedRecovery(f.opts)]);
 assert.equal(results.filter(x=>x==='COMPLETED').length,1);assert.equal(f.writes(),1);assert.ok(results.includes('BLOCK_UNVERIFIED'));
});
test('completed reservations still count toward limit',async()=>{
 const f=fixture([1,2,3].map(i=>({sha:target.sha,id:String(i),state:'completed',runId:String(i),attempt:1})));
 assert.equal(await launchReservedRecovery({...f.opts,launch:async()=>{throw Error('must not launch')}}),'STOP_LIMIT');
});

test('different attempt of same run cannot complete another reservation',async()=>{const f=fixture([{sha:target.sha,id:'one',state:'pending'},{sha:'b'.repeat(40),id:'two',state:'completed',runId:'123',attempt:2}]);assert.equal(await reconcileReservedRecovery(f.opts),'BLOCK_UNVERIFIED');assert.equal(f.writes(),0);});
test('request ID cannot be reused across HEADs',async()=>{const f=fixture([{sha:'b'.repeat(40),id:'one',state:'completed',runId:'123',attempt:1}]);assert.equal(await launchReservedRecovery({...f.opts,launch:async()=>{throw Error('must not launch')}}),'BLOCK_UNVERIFIED');assert.equal(f.writes(),0);});
test('duplicate request IDs in persisted state fail closed',async()=>{const f=fixture([{sha:target.sha,id:'one',state:'pending'},{sha:'b'.repeat(40),id:'one',state:'completed',runId:'123',attempt:1}]);assert.equal(await reconcileReservedRecovery(f.opts),'BLOCK_UNVERIFIED');assert.equal(f.writes(),0);});
