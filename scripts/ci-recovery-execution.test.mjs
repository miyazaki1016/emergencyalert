import {test} from 'vitest';
import assert from 'node:assert/strict';
import {decideObservedRecovery} from './ci-recovery-decision.mjs';

// Isolated contract: no GitHub credentials, network or production operations.
const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
const base={...target,identityVerified:true,observationComplete:true,transientFailure:true,failedJobVerified:true};
const history={...target,complete:true,records:[]};
async function simulate(observation,ledger,read,operation){
  const decision=decideObservedRecovery(observation,ledger);
  if(decision!=='RERUN_FAILED_JOB') return decision;
  const current=await read();
  if(current.repository!==observation.repository || current.pr!==observation.pr || current.sha!==observation.sha) return 'TARGET_CHANGED';
  await operation();
  await read();
  return 'RECHECK_REQUIRED';
}
for(const [name,patch,expected] of [
  ['healthy',{healthy:true,publicationCurrent:true},'NOOP'],
  ['test failure',{testFailure:true},'HUMAN_REVIEW'],
  ['running',{running:true},'WAIT'],
  ['unverified',{failedJobVerified:false},'BLOCK_UNVERIFIED']
]) test(name+' never invokes operation',async()=>{
  assert.equal(await simulate({...base,...patch},history,()=>{throw Error('unexpected read')},()=>{throw Error('unexpected operation')}),expected);
});
test('changed HEAD prevents operation',async()=>{
  assert.equal(await simulate(base,history,async()=>({...target,sha:'b'.repeat(40)}),()=>{throw Error('unexpected operation')}),'TARGET_CHANGED');
});
test('verified retry invokes once and reobserves without claiming success',async()=>{
  const calls=[];
  assert.equal(await simulate(base,history,async()=>{calls.push('read');return target},async()=>{calls.push('operation')}),'RECHECK_REQUIRED');
  assert.deepEqual(calls,['read','operation','read']);
});
test('three verified attempts prevent operation',async()=>{
  const records=[1,2,3].map(attempt=>({...target,verified:true,runId:'1',attempt,state:'completed'}));
  assert.equal(await simulate(base,{...history,records},()=>{throw Error('unexpected read')},()=>{throw Error('unexpected operation')}),'STOP_LIMIT');
});

import {createRecoveryExecutor} from './ci-recovery-execution.mjs';
const executeRecovery=args=>createRecoveryExecutor()(args);
const job={...base,runId:'1',attempt:1,jobId:'2'};
const ledger={...history,records:[{...target,runId:'1',attempt:1,state:'completed',verified:true}]};
const forbidden=()=>{throw Error('unexpected call')};
test('executor defaults to no approval',async()=>assert.equal(await executeRecovery({observation:job,history:ledger,read:forbidden,rerun:forbidden}),'APPROVAL_REQUIRED'));
test('executor revalidates exact job',async()=>assert.equal(await executeRecovery({observation:job,history:ledger,approved:true,read:async()=>({observation:{...job,jobId:'3'},history:ledger}),rerun:forbidden}),'TARGET_CHANGED'));
test('executor calls once and reobserves',async()=>{
 const calls=[];
 const result=await executeRecovery({observation:job,history:ledger,approved:true,read:async()=>{calls.push('read');return {observation:job,history:ledger}},rerun:async t=>{assert.equal(t.jobId,'2');calls.push('rerun')}});
 assert.equal(result,'RECHECK_REQUIRED');assert.deepEqual(calls,['read','rerun','read']);
});
test('executor blocks missing completed evidence',async()=>assert.equal(await executeRecovery({observation:job,history,approved:true,read:async()=>({observation:job,history}),rerun:forbidden}),'BLOCK_UNVERIFIED'));
test('executor never repeats ambiguous write',async()=>{
 let count=0;
 assert.equal(await executeRecovery({observation:job,history:ledger,approved:true,read:async()=>({observation:job,history:ledger}),rerun:async()=>{count++;throw Error('timeout')}}),'RECHECK_REQUIRED');
 assert.equal(count,1);
});

test('same executor excludes concurrent and repeated writes for one attempt',async()=>{
 const execute=createRecoveryExecutor();
 let release,entered;
 const ready=new Promise(resolve=>{entered=resolve});
 const hold=new Promise(resolve=>{release=resolve});
 let count=0;
 const args={observation:job,history:ledger,approved:true,read:async()=>({observation:job,history:ledger}),rerun:async()=>{count++;entered();await hold;throw Error('ambiguous')}};
 const first=execute(args);
 await ready;
 try { assert.equal(await execute(args),'RECHECK_REQUIRED'); } finally { release(); }
 assert.equal(await first,'RECHECK_REQUIRED');
 assert.equal(await execute(args),'RECHECK_REQUIRED');
 assert.equal(count,1);
});
