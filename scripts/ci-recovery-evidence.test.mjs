import {test} from 'vitest';
import assert from 'node:assert/strict';
import {recoveryEvidence} from './ci-recovery-evidence.mjs';
const x={schema:1,repository:'owner/repo',pr:421,sha:'a'.repeat(40),runId:'123',attempt:1,event:'issues'};
const line='2026-12-02T02:00:00Z CI_RECOVERY_TARGET '+JSON.stringify(x);
const base={...x,log:line,jobVerified:true};
test('verified evidence',()=>assert.deepEqual(recoveryEvidence(base),x));
for(const [name,patch] of [['wrong run',{runId:'124'}],['wrong attempt',{attempt:2}],['wrong SHA',{sha:'b'.repeat(40)}],['unverified job',{jobVerified:false}],['duplicate',{log:line+'\n'+line}],['missing',{log:''}]]) test(name,()=>assert.equal(recoveryEvidence({...base,...patch}),null));
