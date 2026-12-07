import {test} from 'vitest';
import assert from 'node:assert/strict';
import {recoveryLockKey,reserveRecovery} from './ci-recovery-decision.mjs';
const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
test('all validated entry routes use the same PR key',()=>{
 const issue={...target,event:'issues'},manual={...target,event:'workflow_dispatch'},normal={...target,event:'pull_request'};
 assert.equal(recoveryLockKey(issue),recoveryLockKey(manual));
 assert.equal(recoveryLockKey(manual),recoveryLockKey(normal));
});
test('transaction failure blocks recovery',async()=>{
 assert.equal(await reserveRecovery({transact:async()=>{throw Error('store unavailable')}},target,'1'),'BLOCK_UNVERIFIED');
});
