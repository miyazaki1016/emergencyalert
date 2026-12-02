import {test} from 'vitest';
import assert from 'node:assert/strict';
import {classifyHeartbeat} from './ci-recovery-observation.mjs';
const base={now:1000,lastObservedAt:900,maxAgeMs:100,complete:true};
for(const [name,patch,expected] of [
 ['current',{},'CURRENT'],['stale',{lastObservedAt:899},'STALE'],
 ['missing',{lastObservedAt:null},'UNOBSERVED'],['future',{lastObservedAt:1001},'UNOBSERVED'],
 ['incomplete',{complete:false},'UNOBSERVED'],['failure',{connectionFailed:true},'CONNECTION_FAILED']
]) test(name,()=>assert.equal(classifyHeartbeat({...base,...patch}),expected));
