import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
test('service-worker install includes every shipped runtime asset and bypasses stale HTTP caches',async()=>{
  const events={},added=[];let activated=false;const cache={addAll:async urls=>added.push(...urls),match:async url=>String(url).endsWith('index.html')?'offline HTML':'offline asset'};
  const ctx={self:{registration:{scope:'https://example.test/gym/'},addEventListener:(n,f)=>events[n]=f,clients:{claim:async()=>{}},skipWaiting:()=>activated=true},registration:{scope:'https://example.test/gym/'},location:{origin:'https://example.test'},URL,Request:class{constructor(url,o){this.url=url;this.cache=o.cache;}},caches:{open:async()=>cache,keys:async()=>[],delete:async()=>{}},fetch:()=>{throw Error('offline');}};
  vm.runInNewContext(fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8'),ctx);
  let promise;events.install({waitUntil:p=>promise=p});await promise;assert(added.every(x=>x.cache==='reload'));
  for(const r of added){const file=r.url==='./'?'./index.html':r.url;assert(fs.existsSync(new URL('../'+file,import.meta.url)),file+' exists');}
  events.fetch({request:{url:'https://example.test/gym/',method:'GET',mode:'navigate'},respondWith:p=>promise=p});assert.equal(await promise,'offline HTML');
  assert.equal(activated,false);events.message({data:{type:'SKIP_WAITING'}});assert.equal(activated,true);
});
