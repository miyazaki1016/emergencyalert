import {createRecoveryStore} from './ci-recovery-store.mjs';
import {reserveRecovery,recoveryLockKey} from './ci-recovery-decision.mjs';
import {prepareRecoveryDispatch} from './ci-recovery-trust.mjs';
import {readVerifiedRecoveryCompletion} from './ci-recovery-github.mjs';
// Trusted configuration and separate credentials are deployment prerequisites.
// This adapter is not wired to any live workflow.
export function createIsolatedRecoveryBackend({targetRepository,stateRepository,stateRequest,readVerifiedHistory}={}){
 const valid=x=>typeof x==='string'&&/^[-\w.]+\/[-\w.]+$/.test(x)&&x.split('/').every(p=>p!=='.'&&p!=='..');
 if(!valid(targetRepository)||!valid(stateRepository)||targetRepository.toLowerCase()===stateRepository.toLowerCase()||typeof stateRequest!=='function'||typeof readVerifiedHistory!=='function')throw Error('separate state repository required');
 const prefix='ci-'+targetRepository.toLowerCase()+'-pr-';
 // Capture configuration once; caller mutation must not redirect a pending reservation.
 const statePath='/repos/'+stateRepository+'/contents/reservations/'+targetRepository.toLowerCase()+'/';
 const endpoint=key=>{
  if(typeof key!=='string'||!key.startsWith(prefix)||!/^[1-9][0-9]*$/.test(key.slice(prefix.length)))throw Error('invalid target key');
  return statePath+key.slice(prefix.length)+'.json';
 };
 return {
  readVerifiedHistory:async target=>{
   if(target.repository.toLowerCase()!==targetRepository.toLowerCase())throw Error('wrong target');
   return readVerifiedHistory(target);
  },
  async read(key){
   const x=await stateRequest('GET',endpoint(key)+'?ref=ci-recovery-state');
   if(x?.status!==200||x.body?.encoding!=='base64'||!/^[a-f0-9]{40}$/.test(x.body?.sha||''))throw Error('state unavailable');
   const rows=JSON.parse(Buffer.from(x.body.content,'base64').toString('utf8'));
   if(!Array.isArray(rows))throw Error('invalid state');
   return {version:x.body.sha,rows};
  },
  async compareAndSwap(key,version,rows){
   if(!/^[a-f0-9]{40}$/.test(version))return false;
   const x=await stateRequest('PUT',endpoint(key),{branch:'ci-recovery-state',sha:version,message:'Record CI recovery reservation',content:Buffer.from(JSON.stringify(rows)+'\n').toString('base64')});
   return x?.status===200;
  }
 };
}
export async function launchIsolatedRecovery({target,configuration,trust,requestId,stateRequest,readVerifiedHistory,resolveTrustedRef,dispatch,enabled=false}={}){
 if(enabled!==true||typeof dispatch!=='function'||typeof resolveTrustedRef!=='function'||new Set([stateRequest,readVerifiedHistory,resolveTrustedRef,dispatch]).size!==4)return {status:'BLOCK_UNVERIFIED'};
 try{
  if(target.repository!==configuration.targetRepository)return {status:'BLOCK_UNVERIFIED'};
  const store=createRecoveryStore(createIsolatedRecoveryBackend({...configuration,stateRequest,readVerifiedHistory}));
  target=Object.freeze({...target});trust=Object.freeze({...trust});
  const plan=prepareRecoveryDispatch(target,trust,requestId);
  if(await resolveTrustedRef(target.repository,trust.ref)!==trust.commit)return {status:'BLOCK_UNVERIFIED'};
  const status=await reserveRecovery(store,target,plan.requestId);
  if(status!=='RESERVED')return {status,requestId:plan.requestId};
  try{
   if(await resolveTrustedRef(target.repository,trust.ref)!==trust.commit)throw Error('ref changed');
   if((await dispatch(plan.endpoint,plan.body))?.status!==204)throw Error('dispatch uncertain');
   return {status:'LAUNCH_REQUESTED',requestId:plan.requestId};
  }catch{return {status:'LAUNCH_UNCERTAIN',requestId:plan.requestId};}
 }catch{return {status:'BLOCK_UNVERIFIED'};}
}
export async function reconcileIsolatedRecovery({target,configuration,trust,requestId,runId,workflowId,stateRequest,readVerifiedHistory,readApi,readLog,enabled=false}={}){
 if(enabled!==true||typeof readApi!=='function'||typeof readLog!=='function'||new Set([stateRequest,readVerifiedHistory,readApi,readLog]).size!==4)return 'BLOCK_UNVERIFIED';
 try{
  if(target.repository!==configuration.targetRepository)return 'BLOCK_UNVERIFIED';
  const store=createRecoveryStore(createIsolatedRecoveryBackend({...configuration,stateRequest,readVerifiedHistory}));
  target=Object.freeze({...target});trust=Object.freeze({...trust});
  return await store.transact(recoveryLockKey(target),async tx=>{
   const proof=await readVerifiedRecoveryCompletion({...target,trust,requestId,runId,workflowId,request:readApi,readLog});
   if(!proof||proof.repository!==target.repository||proof.pr!==target.pr)return 'BLOCK_UNVERIFIED';
   return tx.completeReservation(target.sha,requestId,proof);
  });
 }catch{return 'BLOCK_UNVERIFIED';}
}
