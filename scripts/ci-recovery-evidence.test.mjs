import {test} from 'vitest';
import assert from 'node:assert/strict';
import {recoveryEvidence,collectRecoveryRecords} from './ci-recovery-evidence.mjs';
const x={schema:1,repository:'owner/repo',pr:421,sha:'a'.repeat(40),runId:'123',attempt:1,event:'issues'};
const line='2026-12-02T02:00:00Z CI_RECOVERY_TARGET '+JSON.stringify(x);
const base={...x,log:line,jobVerified:true};
test('verified evidence',()=>assert.deepEqual(recoveryEvidence(base),x));
for(const [name,patch] of [['wrong run',{runId:'124'}],['wrong attempt',{attempt:2}],['wrong SHA',{sha:'b'.repeat(40)}],['unverified job',{jobVerified:false}],['duplicate',{log:line+'\n'+line}],['missing',{log:''}]]) test(name,()=>assert.equal(recoveryEvidence({...base,...patch}),null));

const history={repository:x.repository,pr:x.pr,sha:x.sha,complete:true,runs:[{runId:x.runId,event:x.event,attemptCount:1,attempts:[{attempt:1,state:'completed',log:line,jobVerified:true}]}]};
test('collect verified attempt',()=>assert.equal(collectRecoveryRecords(history).records.length,1));
test('missing attempt blocks budget',()=>assert.equal(collectRecoveryRecords({...history,runs:[{...history.runs[0],attemptCount:2}]}).complete,false));
test('incomplete enumeration blocks budget',()=>assert.equal(collectRecoveryRecords({...history,complete:false}).complete,false));

import {verifyRecoveryCandidates} from './ci-recovery-evidence.mjs';
const candidate={id:123,event:'issues',run_attempt:1};
const verify=(runs,readAttempts)=>verifyRecoveryCandidates({...x,candidates:{status:'CANDIDATES_ONLY',runs},readAttempts});
const attempt=(patch={},verified=true)=>({attempt:patch.attempt??1,state:'completed',jobVerified:verified,log:'CI_RECOVERY_TARGET '+JSON.stringify({...x,...patch})});
test('candidate binds verified matching evidence',async()=>assert.equal((await verify([candidate],async()=>[attempt()])).records.length,1));
test('authenticated unrelated candidate excluded',async()=>{
 const result=await verify([candidate],async()=>[attempt({pr:422})]);
 assert.equal(result.complete,true);assert.equal(result.records.length,0);
});
test('unverified unrelated candidate blocks',async()=>assert.equal((await verify([candidate],async()=>[attempt({pr:422},false)])).complete,false));
test('missing attempt blocks',async()=>assert.equal((await verify([candidate],async()=>[])).complete,false));
test('mixed target attempts block',async()=>assert.equal((await verify([{...candidate,run_attempt:2}],async()=>[attempt(),attempt({attempt:2,pr:422})])).complete,false));
test('duplicate candidate blocks',async()=>assert.equal((await verify([candidate,candidate],async()=>[attempt()])).complete,false));
test('failed log retrieval blocks',async()=>assert.equal((await verify([candidate],async()=>{throw Error('offline')})).complete,false));
