import {test} from 'vitest';
import assert from 'node:assert/strict';
import {createIsolatedRecoveryBackend,launchIsolatedRecovery,reconcileIsolatedRecovery} from './ci-recovery-isolated.mjs';
const target={repository:'owner/app',pr:421,sha:'a'.repeat(40)};
const configuration={targetRepository:'owner/app',stateRepository:'owner/state'};
const trust={workflowId:456,ref:'refs/tags/ci-recovery-v1',commit:'c'.repeat(40)};
function fixture(){
 let rows=[],version=0,launches=0;const calls=[];
 const stateRequest=async(method,path,body)=>{
  calls.push([method,path]);assert.ok(path.startsWith('/repos/owner/state/contents/reservations/owner/app/421.json'));
  const sha=String(version).padStart(40,'0');
  if(method==='GET')return {status:200,body:{encoding:'base64',sha,content:Buffer.from(JSON.stringify(rows)).toString('base64')}};
  assert.equal(body.branch,'ci-recovery-state');if(body.sha!==sha)return {status:409};
  rows=JSON.parse(Buffer.from(body.content,'base64').toString());version++;return {status:200};
 };
 const opts={target,configuration,trust,stateRequest,enabled:true,readVerifiedHistory:async t=>({...t,complete:true,records:[]}),resolveTrustedRef:async()=>trust.commit,dispatch:async(path,body)=>{assert.equal(path,'/repos/owner/app/actions/workflows/456/dispatches');assert.equal(rows[0].id,body.inputs.recovery_request_id);launches++;return {status:204};}};
 return {opts,calls,rows:()=>rows,launches:()=>launches};
}
test('state writes and dispatch use different repositories',async()=>{const f=fixture();assert.equal((await launchIsolatedRecovery(f.opts)).status,'LAUNCH_REQUESTED');assert.equal(f.launches(),1);assert.equal(f.calls.filter(x=>x[0]==='PUT').length,1);});
test('same repository case insensitive is rejected',async()=>{const f=fixture();assert.equal((await launchIsolatedRecovery({...f.opts,configuration:{...configuration,stateRepository:'OWNER/APP'}})).status,'BLOCK_UNVERIFIED');assert.equal(f.calls.length,0);});
test('wrong target and disabled adapter never access state',async()=>{const f=fixture();assert.equal((await launchIsolatedRecovery({...f.opts,target:{...target,repository:'owner/other'}})).status,'BLOCK_UNVERIFIED');assert.equal((await launchIsolatedRecovery({...f.opts,enabled:false})).status,'BLOCK_UNVERIFIED');assert.equal(f.calls.length,0);});
test('concurrent admission launches at most once',async()=>{const f=fixture();await Promise.all([launchIsolatedRecovery(f.opts),launchIsolatedRecovery(f.opts)]);assert.equal(f.launches(),1);});
test('missing state fails closed',async()=>{const f=fixture();assert.equal((await launchIsolatedRecovery({...f.opts,stateRequest:async()=>({status:404})})).status,'BLOCK_UNVERIFIED');assert.equal(f.launches(),0);});
test('wrong key cannot escape state namespace',async()=>{const f=fixture();const backend=createIsolatedRecoveryBackend({...configuration,stateRequest:f.opts.stateRequest,readVerifiedHistory:f.opts.readVerifiedHistory});await assert.rejects(()=>backend.read('ci-owner/other-pr-421'));assert.equal(f.calls.length,0);});
test('unverified completion cannot release reservation',async()=>{const f=fixture();const x=await launchIsolatedRecovery(f.opts);assert.equal(await reconcileIsolatedRecovery({...f.opts,requestId:x.requestId,runId:1,workflowId:456,readApi:async()=>null,readLog:async()=>''}),'BLOCK_UNVERIFIED');assert.equal(f.rows()[0].state,'pending');});

test('shared state and history transport is rejected before access',async()=>{const f=fixture();assert.equal((await launchIsolatedRecovery({...f.opts,readVerifiedHistory:f.opts.stateRequest})).status,'BLOCK_UNVERIFIED');assert.equal(f.calls.length,0);});
test('shared state and ref resolver is rejected before access',async()=>{const f=fixture();assert.equal((await launchIsolatedRecovery({...f.opts,resolveTrustedRef:f.opts.stateRequest})).status,'BLOCK_UNVERIFIED');assert.equal(f.calls.length,0);});
test('shared state and log transport is rejected before access',async()=>{const f=fixture();assert.equal(await reconcileIsolatedRecovery({...f.opts,readApi:async()=>null,readLog:f.opts.stateRequest}),'BLOCK_UNVERIFIED');assert.equal(f.calls.length,0);});
test('tag movement after reservation retains pending and never dispatches',async()=>{const f=fixture();let n=0;const x=await launchIsolatedRecovery({...f.opts,resolveTrustedRef:async()=>++n===1?trust.commit:'d'.repeat(40)});assert.equal(x.status,'LAUNCH_UNCERTAIN');assert.equal(f.rows()[0].state,'pending');assert.equal(f.launches(),0);});
test('uncertain dispatch retains pending and blocks second launch',async()=>{const f=fixture();const x=await launchIsolatedRecovery({...f.opts,dispatch:async()=>{throw Error('network')}});assert.equal(x.status,'LAUNCH_UNCERTAIN');assert.equal(f.rows()[0].state,'pending');assert.notEqual((await launchIsolatedRecovery(f.opts)).status,'LAUNCH_REQUESTED');assert.equal(f.launches(),0);});

test('caller mutation during ref lookup cannot redirect reservation',async()=>{const f=fixture();const mutable={...target};const pin={...trust};let n=0;const x=await launchIsolatedRecovery({...f.opts,target:mutable,trust:pin,resolveTrustedRef:async(repo,ref)=>{assert.equal(repo,target.repository);assert.equal(ref,trust.ref);if(++n===1){mutable.repository='owner/other';mutable.sha='d'.repeat(40);pin.ref='refs/tags/ci-recovery-other';pin.commit='e'.repeat(40);}return trust.commit;}});assert.equal(x.status,'LAUNCH_REQUESTED');assert.equal(f.rows()[0].sha,target.sha);assert.equal(f.launches(),1);});
test('403 state read never dispatches',async()=>{const f=fixture();assert.equal((await launchIsolatedRecovery({...f.opts,stateRequest:async()=>({status:403})})).status,'BLOCK_UNVERIFIED');assert.equal(f.launches(),0);});
test('ambiguous state write never dispatches',async()=>{const f=fixture();const request=async(method,path,body)=>{const x=await f.opts.stateRequest(method,path,body);if(method==='PUT')throw Error('response lost');return x;};assert.equal((await launchIsolatedRecovery({...f.opts,stateRequest:request})).status,'BLOCK_UNVERIFIED');assert.equal(f.rows()[0].state,'pending');assert.equal(f.launches(),0);});
