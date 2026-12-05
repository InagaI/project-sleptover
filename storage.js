import {upgrade,validState} from './model.js';

// One atomic IndexedDB record. The original localStorage record is read only.
export async function openStore(path,storage=localStorage,idb=indexedDB) {
  const key='project-sleeper-v1:'+path;
  const db=await new Promise((resolve,reject)=>{
    const req=idb.open('project-sleeper-v2:'+path,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('records');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(Error('Close other Sleeper windows to open storage.'));
  });
  db.onversionchange=()=>db.close();
  const read=key=>new Promise((resolve,reject)=>{
    const tx=db.transaction('records','readonly');const req=tx.objectStore('records').get(key);
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
  let revision=0;
  async function write(state,backup=false) {
    if (!validState(state)) throw Error('Invalid data — save stopped. Export your current entries.');
    const next=structuredClone(state);
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('records','readwrite'); const table=tx.objectStore('records');
      const request=table.get('current'); let reason;
      request.onsuccess=()=>{
        if ((request.result?.revision??0)!==revision) {reason=Error('Another window saved newer data. Export these entries, then reload.');tx.abort();return;}
        if (backup&&request.result) table.put(request.result,'before-restore');
        table.put({revision:revision+1,state:next},'current');
      };
      tx.oncomplete=()=>{revision++;resolve();};
      tx.onabort=tx.onerror=()=>reject(reason??tx.error??Error('Save failed'));
    });
  }
  const saved=await read('current');let state;
  if (saved) {
    if (!validState(saved.state)) throw Error('Saved V2 data is invalid. It has been preserved; restore a valid backup.');
    state=saved.state;revision=saved.revision;
  } else {
    const original=storage.getItem(key);
    state=upgrade(original ? JSON.parse(original) : undefined);
    await write(state);
  }
  return {state,write,read,close:()=>db.close()};
}
