import {prepareRecoveryDispatch} from './ci-recovery-trust.mjs';
import {readVerifiedRecoveryCompletion} from './ci-recovery-github.mjs';
import {createRecoveryStore,createGitHubRecoveryBackend} from './ci-recovery-store.mjs';
import {reserveRecovery,recoveryLockKey} from './ci-recovery-decision.mjs';
// Trusted caller only. Not enabled in the read-only CI workflow.
// Never retry an ambiguous launch; retain the pending reservation for reconciliation.
export async function launchReservedRecovery({target,requestId,request,readVerifiedHistory,launch,enabled=false}={}){
 if(enabled!==true||typeof launch!=='function')return 'BLOCK_UNVERIFIED';
 try{
  const store=createRecoveryStore(createGitHubRecoveryBackend({repository:target.repository,stateBranch:'ci-recovery-state',request,readVerifiedHistory}));
  const admission=await reserveRecovery(store,target,requestId);
  if(admission!=='RESERVED')return admission;
  try{await launch(target,requestId);return 'LAUNCH_REQUESTED';}catch{return 'LAUNCH_UNCERTAIN';}
 }catch{return 'BLOCK_UNVERIFIED';}
}

 // Trusted completion reader must authenticate the reservation-to-run binding.
 // A generic successful CI run is not sufficient evidence.
 export async function reconcileReservedRecovery({target,requestId,request,readVerifiedHistory,readVerifiedCompletion,enabled=false}={}){
  if(enabled!==true||typeof readVerifiedCompletion!=='function'||typeof requestId!=='string'||!requestId||!target||!Number.isSafeInteger(target.pr)||target.pr<1||!/^[a-f0-9]{40}$/.test(target.sha||''))return 'BLOCK_UNVERIFIED';
  try{
   const store=createRecoveryStore(createGitHubRecoveryBackend({repository:target.repository,stateBranch:'ci-recovery-state',request,readVerifiedHistory}));
   return await store.transact(recoveryLockKey(target),async tx=>{
    const proof=await readVerifiedCompletion(target,requestId);
    if(!proof||proof.repository!==target.repository||proof.pr!==target.pr)return 'BLOCK_UNVERIFIED';
    return tx.completeReservation(target.sha,requestId,proof);
   });
  }catch{return 'BLOCK_UNVERIFIED';}
 }

 // Authenticated read-only evidence adapter, separate from the state write transport.
 export async function reconcileGitHubRecovery({target,requestId,runId,workflowId,trust,request,readVerifiedHistory,readApi,readLog,enabled=false}={}){
  return reconcileReservedRecovery({target,requestId,request,readVerifiedHistory,enabled,readVerifiedCompletion:(t,id)=>readVerifiedRecoveryCompletion({...t,requestId:id,runId,workflowId,trust,request:readApi,readLog})});
 }

 // Resolve the reviewed tag before reservation and again immediately before dispatch.
 // Ambiguous dispatch retains the reservation; no automatic retry.
 export async function launchPinnedRecovery({target,trust,requestId,request,readVerifiedHistory,resolveTrustedRef,dispatch,enabled=false}={}){
  if(enabled!==true||typeof resolveTrustedRef!=='function'||typeof dispatch!=='function')return {status:'BLOCK_UNVERIFIED'};
  try{
   const plan=prepareRecoveryDispatch(target,trust,requestId);
   if(await resolveTrustedRef(target.repository,trust.ref)!==trust.commit)return {status:'BLOCK_UNVERIFIED'};
   const status=await launchReservedRecovery({target,requestId:plan.requestId,request,readVerifiedHistory,enabled,launch:async(t,id)=>{
    if(id!==plan.requestId||await resolveTrustedRef(t.repository,trust.ref)!==trust.commit)throw Error('trusted ref changed');
    const response=await dispatch(plan.endpoint,plan.body);
    if(response?.status!==204)throw Error('dispatch unconfirmed');
   }});
   return {status,requestId:plan.requestId};
  }catch{return {status:'BLOCK_UNVERIFIED'};}
 }
