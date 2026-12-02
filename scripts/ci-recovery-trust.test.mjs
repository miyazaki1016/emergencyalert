import {test} from 'vitest';
import assert from 'node:assert/strict';
import {prepareRecoveryDispatch,recoveryRunTrusted} from './ci-recovery-trust.mjs';
import {launchPinnedRecovery} from './ci-recovery-launch.mjs';
const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
const trust={workflowId:456,ref:'refs/tags/ci-recovery-v1',commit:'c'.repeat(40)};
test('reservation ID generated before dispatch and target distinct from workflow commit',()=>{
 const p=prepareRecoveryDispatch(target,trust);
 assert.match(p.requestId,/^[a-f0-9-]{36}$/);
 assert.equal(p.body.inputs.recovery_request_id,p.requestId);
 assert.equal(p.body.inputs.expected_sha,target.sha);
 assert.equal(p.body.ref,trust.ref);
});
test('reject mutable branch and wrong workflow commit',()=>{
 assert.throws(()=>prepareRecoveryDispatch(target,{...trust,ref:'refs/heads/main'}));
 assert.equal(recoveryRunTrusted({workflow_id:456,head_sha:target.sha,path:'.github/workflows/ci.yml',event:'workflow_dispatch'},trust),false);
});
function fixture(move=false){
 let rows=[],reads=0,calls=0;
 return {rows:()=>rows,calls:()=>calls,opts:{target,trust,enabled:true,resolveTrustedRef:async()=>++reads===2&&move?target.sha:trust.commit,readVerifiedHistory:async t=>({...t,complete:true,records:[]}),request:async(method,path,body)=>{
 if(method==='GET')return {status:200,body:{encoding:'base64',sha:'1'.repeat(40),content:Buffer.from(JSON.stringify(rows)).toString('base64')}};
 rows=JSON.parse(Buffer.from(body.content,'base64').toString());return {status:200};
 },dispatch:async(path,body)=>{calls++;assert.equal(rows[0].id,body.inputs.recovery_request_id);assert.equal(body.inputs.expected_sha,target.sha);return {status:204};}}};
}
test('persisted ID is exactly the transmitted ID',async()=>{
 const f=fixture();const result=await launchPinnedRecovery(f.opts);
 assert.equal(result.status,'LAUNCH_REQUESTED');assert.equal(result.requestId,f.rows()[0].id);assert.equal(f.calls(),1);
});
test('changed tag blocks dispatch and retains reservation',async()=>{
 const f=fixture(true);assert.equal((await launchPinnedRecovery(f.opts)).status,'LAUNCH_UNCERTAIN');assert.equal(f.calls(),0);assert.equal(f.rows()[0].state,'pending');
});
