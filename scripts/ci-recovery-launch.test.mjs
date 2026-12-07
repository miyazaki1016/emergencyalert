import {test} from 'vitest';
import assert from 'node:assert/strict';
import {launchReservedRecovery} from './ci-recovery-launch.mjs';
test('disabled launch never invokes API',async()=>assert.equal(await launchReservedRecovery({request:()=>{throw Error('unexpected')},launch:()=>{throw Error('unexpected')}}),'BLOCK_UNVERIFIED'));
test('only reserved caller launches; ambiguous launch retains reservation',async()=>{
 const target={repository:'owner/repo',pr:421,sha:'a'.repeat(40)};
 let sha='b'.repeat(40),rows=[],calls=0;
 const request=async(method,path,body)=>{
  if(method==='GET')return {status:200,body:{sha,encoding:'base64',content:Buffer.from(JSON.stringify(rows)).toString('base64')}};
  if(body.sha!==sha)return {status:409};
  rows=JSON.parse(Buffer.from(body.content,'base64').toString());sha='c'.repeat(40);return {status:200};
 };
 const opts={target,enabled:true,request,readVerifiedHistory:async t=>({...t,complete:true,records:[]}),launch:async()=>{calls++;throw Error('uncertain')}};
 const results=await Promise.all([1,2].map(n=>launchReservedRecovery({...opts,requestId:String(n)})));
 assert.equal(calls,1);assert.ok(results.includes('LAUNCH_UNCERTAIN'));
 assert.equal(await launchReservedRecovery({...opts,requestId:'3'}),'WAIT');
});
