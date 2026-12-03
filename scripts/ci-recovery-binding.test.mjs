import {test} from 'vitest';
import assert from 'node:assert/strict';
import {readVerifiedRecoveryCompletion} from './ci-recovery-github.mjs';
const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40),requestId:'reservation-1',runId:123,workflowId:456,trust:{workflowId:456,ref:'refs/tags/ci-recovery-v1',commit:'c'.repeat(40)}};
function fixture({runPatch={},logPatch={},jobPatch={},afterPatch={}}={}){
 const run={id:123,workflow_id:456,head_sha:target.trust.commit,path:'.github/workflows/ci.yml',repository:{full_name:target.repository},head_repository:{full_name:target.repository},event:'workflow_dispatch',status:'completed',conclusion:'failure',run_attempt:1,...runPatch};
 let reads=0;
 return {...target,request:async path=>path.includes('/jobs?')?{total_count:1,jobs:[{id:9,name:'validate-target',run_id:123,run_attempt:1,status:'completed',conclusion:'success',...jobPatch}]}:{...run,...(++reads===2?afterPatch:{})},readLog:async()=> 'CI_RECOVERY_TARGET '+JSON.stringify({schema:1,repository:target.repository,pr:421,sha:target.sha,requestId:target.requestId,runId:'123',attempt:1,event:'workflow_dispatch',...logPatch})};
}
test('authenticated terminal failure releases reservation with exact evidence',async()=>{
 assert.deepEqual(await readVerifiedRecoveryCompletion(fixture()),{repository:target.repository,pr:421,sha:target.sha,requestId:target.requestId,runId:'123',attempt:1,state:'completed',verified:true});
});
for(const patch of [{runPatch:{head_sha:'d'.repeat(40)}},{runPatch:{path:'.github/workflows/other.yml'}},{runPatch:{status:'in_progress'}},{runPatch:{workflow_id:99}},{runPatch:{head_repository:{full_name:'other/repo'}}},{logPatch:{requestId:'other'}},{logPatch:{requestId:undefined}},{logPatch:{sha:'b'.repeat(40)}},{logPatch:{attempt:2}},{jobPatch:{run_id:999}},{afterPatch:{run_attempt:2}},{afterPatch:{status:'queued'}}]){
 test('blocks unverified binding '+JSON.stringify(patch),async()=>assert.equal(await readVerifiedRecoveryCompletion(fixture(patch)),null));
}
