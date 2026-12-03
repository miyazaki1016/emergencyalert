import {randomUUID} from 'node:crypto';
// A trusted operator supplies the immutable, reviewed workflow commit and ref.
// No default branch or caller target SHA is implicitly trusted.
export function validRecoveryTrust(t){
 return !!t&&Number.isSafeInteger(t.workflowId)&&t.workflowId>0&&typeof t.ref==='string'&&/^refs\/tags\/ci-recovery-[A-Za-z0-9._-]+$/.test(t.ref)&&typeof t.commit==='string'&&/^[a-f0-9]{40}$/.test(t.commit);
}
export function recoveryRunTrusted(run,trust){
 return validRecoveryTrust(trust)&&run?.workflow_id===trust.workflowId&&run.head_sha===trust.commit&&run.path==='.github/workflows/ci.yml'&&run.event==='workflow_dispatch';
}
export function prepareRecoveryDispatch(target,trust,requestId=randomUUID()){
 if(!validRecoveryTrust(trust)||!target||typeof target.repository!=='string'||!/^[-\w.]+\/[-\w.]+$/.test(target.repository)||!Number.isSafeInteger(target.pr)||target.pr<1||!/^[a-f0-9]{40}$/.test(target.sha||'')||typeof requestId!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(requestId))throw Error('unverified dispatch');
 return {requestId,endpoint:'/repos/'+target.repository+'/actions/workflows/'+trust.workflowId+'/dispatches',body:{ref:trust.ref,inputs:{pull_request_number:String(target.pr),expected_sha:target.sha,recovery_request_id:requestId}}};
}
