import {test} from 'vitest';
import assert from 'node:assert/strict';
import {decideRecovery} from './ci-recovery-decision.mjs';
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
