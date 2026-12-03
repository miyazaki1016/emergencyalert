import {test} from 'vitest';
import assert from 'node:assert/strict';
import {decideRecovery,decideObservedRecovery} from './ci-recovery-decision.mjs';
const base={identityVerified:true,observationComplete:true,attempts:0};
const cases=[
 ['unverified',{identityVerified:false},'BLOCK_UNVERIFIED'],
 ['incomplete',{observationComplete:false},'BLOCK_UNVERIFIED'],
 ['running',{running:true,runMissing:true},'WAIT'],
 ['review',{reviewRequired:true,runMissing:true},'HUMAN_REVIEW'],
 ['test failure',{testFailure:true,transientFailure:true},'HUMAN_REVIEW'],
 ['healthy',{healthy:true,publicationCurrent:true},'NOOP'],
 ['limit',{attempts:3,runMissing:true},'STOP_LIMIT'],
 ['invalid attempts',{attempts:-1},'STOP_LIMIT'],
 ['duplicate',{duplicatePending:true,runMissing:true},'WAIT'],
 ['missing',{runMissing:true},'REQUEST_FRESH_RUN'],
 ['changed request',{requestChanged:true},'REQUEST_FRESH_RUN'],
 ['changed head',{headChanged:true},'REQUEST_FRESH_RUN'],
 ['transient',{transientFailure:true,failedJobVerified:true},'RERUN_FAILED_JOB'],
 ['unverified job',{transientFailure:true},'BLOCK_UNVERIFIED'],
 ['publication',{analysisSuccessful:true,artifactVerified:true},'REPUBLISH'],
 ['unverified artifact',{analysisSuccessful:true},'BLOCK_UNVERIFIED'],
 ['stale healthy head',{healthy:true,publicationCurrent:true,headChanged:true},'REQUEST_FRESH_RUN'],
 ['stale healthy request',{healthy:true,publicationCurrent:true,requestChanged:true},'REQUEST_FRESH_RUN'],
 ['missing healthy run',{healthy:true,publicationCurrent:true,runMissing:true},'REQUEST_FRESH_RUN'],
 ['string identity',{identityVerified:'true'},'BLOCK_UNVERIFIED'],
 ['string job proof',{transientFailure:true,failedJobVerified:'true'},'BLOCK_UNVERIFIED'],
 ['string artifact proof',{analysisSuccessful:true,artifactVerified:'true'},'BLOCK_UNVERIFIED'],
 ['unknown',{},'BLOCK_UNVERIFIED']
];
for(const [name,input,expected] of cases) test(name,()=>assert.equal(decideRecovery({...base,...input}),expected));

const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
const observation={...base,...target,runMissing:true};
const history={...target,complete:true,records:[]};
const record={...target,verified:true,runId:'1',attempt:1,state:'completed'};
test('observed recovery allows verified empty history',()=>assert.equal(decideObservedRecovery(observation,history),'REQUEST_FRESH_RUN'));
test('observed recovery ignores caller attempt count',()=>assert.equal(decideObservedRecovery({...observation,attempts:0},{...history,records:[record,{...record,attempt:2},{...record,runId:'2'}]}),'STOP_LIMIT'));
test('observed recovery waits for pending run',()=>assert.equal(decideObservedRecovery(observation,{...history,records:[{...record,state:'running'}]}),'WAIT'));
test('observed recovery blocks incomplete history',()=>assert.equal(decideObservedRecovery(observation,{...history,complete:false}),'BLOCK_UNVERIFIED'));
test('observed recovery blocks mismatched target',()=>assert.equal(decideObservedRecovery(observation,{...history,pr:422}),'BLOCK_UNVERIFIED'));
