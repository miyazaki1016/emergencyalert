import {createRecoveryStore,createGitHubRecoveryBackend} from './ci-recovery-store.mjs';
import {reserveRecovery} from './ci-recovery-decision.mjs';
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
