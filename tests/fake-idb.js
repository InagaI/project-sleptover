// Minimal transactional IndexedDB stand-in for storage logic tests, not a browser substitute.
export function fakeIDB(){
  const databases=new Map();
  return {databases,open(name){const req={};setImmediate(()=>{let db=databases.get(name),fresh=!db;if(!db){db={data:new Map(),createObjectStore(){},close(){},transaction(_name,mode){const tx={};const staged=new Map(db.data);let aborted=false;let jobs=0,scheduled=false;
    const finish=()=>{if(scheduled)return;scheduled=true;setImmediate(()=>{scheduled=false;if(jobs)return;if(aborted)return;if(mode==='readwrite')db.data=staged;tx.oncomplete?.();});};
    tx.abort=()=>{aborted=true;setImmediate(()=>tx.onabort?.());};
    tx.objectStore=()=>({get(key){const r={};jobs++;setImmediate(()=>{r.result=structuredClone(staged.get(key));r.onsuccess?.();jobs--;finish();});return r;},put(value,key){if(db.failWrites){tx.error=Error('Quota exceeded');tx.abort();return;}staged.set(key,structuredClone(value));finish();}});return tx;}};databases.set(name,db);}req.result=db;if(fresh)req.onupgradeneeded?.();req.onsuccess?.();});return req;}};
}
export const flush=async()=>{for(let i=0;i<30;i++)await new Promise(resolve=>setImmediate(resolve));};
