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
