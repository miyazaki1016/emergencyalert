// Durable compare-and-swap adapter. The backend must provide a linearizable,
// persistent read and conditional replacement, including create-if-absent.
// A conflict never grants admission; the caller must retry with fresh evidence.
export function createRecoveryStore({read,compareAndSwap,readVerifiedHistory}={}) {
 if ([read,compareAndSwap,readVerifiedHistory].some(x=>typeof x!=='function')) throw new TypeError('durable backend required');
 return {async transact(key,fn){
  const snapshot=await read(key);
  if (!snapshot || typeof snapshot.version!=='string' || !Array.isArray(snapshot.rows)) throw Error('unverified snapshot');
  const rows=snapshot.rows.map(x=>({...x}));
  if(rows.some(x=>!x||typeof x.id!=='string'||typeof x.sha!=='string'||!/^[a-f0-9]{40}$/.test(x.sha)||!['pending','completed'].includes(x.state))) throw Error('invalid rows');
  let changed=false;
  const result=await fn({
   readVerifiedHistory,
   readReservations:async sha=>rows.filter(x=>x.sha===sha),
   insertReservation:async(sha,row)=>{if(changed)throw Error('multiple writes');rows.push({...row,sha});changed=true;}
  });
  if(result!=='RESERVED')return result;
  if(!changed)throw Error('missing reservation');
  return await compareAndSwap(key,snapshot.version,rows)===true?'RESERVED':'BLOCK_UNVERIFIED';
 }};
}
