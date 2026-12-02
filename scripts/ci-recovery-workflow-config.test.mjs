import {test} from 'vitest';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const workflow=readFileSync(new URL('../.github/workflows/ci.yml',import.meta.url),'utf8');
test('all existing execution check names retain validated PR concurrency keys',()=>{
 for(const name of ['verify','phase1-feedback-rls','phase1-feedback-http','rain-delivery-concurrency','edge-deno-check','verify-current-head']){
  assert.ok(workflow.includes('  '+name+':\n    concurrency:\n      group: ci-pr-${{ needs.validate-target.outputs.pr || github.ref }}-'+name+'\n      cancel-in-progress: false'));
 }
 assert.ok(!workflow.includes('group: ci-${{ github.event.issue.title'));
});
