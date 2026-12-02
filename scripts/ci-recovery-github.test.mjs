import {test} from 'vitest';
import assert from 'node:assert/strict';
import {observePullRequest} from './ci-recovery-github.mjs';
const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
const pull={state:'open',head:{sha:target.sha,repo:{full_name:target.repository}}};
const run={id:1,head_sha:target.sha};
const observe=(data,after=pull)=>{let n=0;return observePullRequest({...target,request:async p=>p.includes('/pulls/')?(n++?after:pull):data});};
test('observes matching runs',async()=>assert.equal((await observe({total_count:1,workflow_runs:[run]})).status,'OBSERVED'));
test('rejects incomplete listing',async()=>assert.equal((await observe({total_count:2,workflow_runs:[run]})).status,'UNOBSERVED'));
test('rejects duplicate IDs',async()=>assert.equal((await observe({total_count:2,workflow_runs:[run,run]})).status,'UNOBSERVED'));
test('rejects changed target',async()=>assert.equal((await observe({total_count:0,workflow_runs:[]},{...pull,state:'closed'})).status,'TARGET_CHANGED'));
test('distinguishes request failure',async()=>assert.equal((await observePullRequest({...target,request:async()=>{throw Error('offline')}})).status,'CONNECTION_FAILED'));

import {observeRecoveryRuns} from './ci-recovery-github.mjs';
const workflowId=42;
const issueRun={id:10,event:'issues',workflow_id:42,head_sha:'b'.repeat(40)};
const dispatchRun={id:11,event:'workflow_dispatch',workflow_id:42,head_sha:target.sha};
const observeEvents=(issue,dispatch)=>observeRecoveryRuns({repository:target.repository,workflowId,request:async p=>p.includes('event=issues')?issue:dispatch});
const empty={total_count:0,workflow_runs:[]};
test('includes default branch issue recovery as candidate only',async()=>{
 const result=await observeEvents({total_count:1,workflow_runs:[issueRun]},{total_count:1,workflow_runs:[dispatchRun]});
 assert.equal(result.status,'CANDIDATES_ONLY');assert.deepEqual(result.runs,[issueRun,dispatchRun]);
});
test('rejects incomplete recovery listing',async()=>assert.equal((await observeEvents({total_count:2,workflow_runs:[issueRun]},empty)).status,'UNOBSERVED'));
test('rejects capped recovery listing',async()=>assert.equal((await observeEvents({total_count:1001,workflow_runs:[]},empty)).status,'UNOBSERVED'));
test('rejects duplicate recovery IDs',async()=>assert.equal((await observeEvents({total_count:2,workflow_runs:[issueRun,issueRun]},empty)).status,'UNOBSERVED'));
test('rejects unrelated workflow',async()=>assert.equal((await observeEvents({total_count:1,workflow_runs:[{...issueRun,workflow_id:43}]},empty)).status,'UNOBSERVED'));
test('empty recovery listing remains candidates only',async()=>assert.equal((await observeEvents(empty,empty)).status,'CANDIDATES_ONLY'));
