import test from 'node:test';import assert from 'node:assert/strict';import {fakeIDB,flush} from './fake-idb.js';
test('actual UI handlers log sets, start rest, retain substitutions, finish, calculate diary, and reload saved state',async()=>{
  const nodes=new Map(),handlers={};
  const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',hidden:false,classList:{toggle(){}},querySelector:()=>null,querySelectorAll:()=>[],addEventListener(type,fn){(handlers[id+':'+type]??=[]).push(fn);},replaceChildren(){},style:{setProperty(){}}});return nodes.get(id);};
  const location={href:'https://example.test/gym/',hash:'#train',reload(){}};
  globalThis.location=location;globalThis.document={querySelector:s=>s.startsWith('nav a')?null:node(s),querySelectorAll:()=>[],documentElement:node('html'),addEventListener(){}};
  globalThis.window={addEventListener(){},scrollTo(){}};Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true,vibrate(){},storage:{estimate:async()=>({usage:0})}}});
  globalThis.localStorage={getItem:()=>null};globalThis.indexedDB=fakeIDB();globalThis.confirm=()=>true;
  const realInterval=globalThis.setInterval,realTimeout=globalThis.setTimeout;globalThis.setInterval=()=>0;globalThis.setTimeout=()=>0;
  try{
    await import('../v2-app.js?test');await flush();const app=node('#app');assert.match(app.innerHTML,/Training calendar/);
    const fire=async(type,target)=>{for(const h of handlers['#app:'+type]??[])await h({target});await flush();};
    const click=async(action,data={})=>fire('click',{closest:()=>({dataset:{action,...data}})});
    const field=async(bind,value,type='number')=>fire(type==='checkbox'?'change':'input',{dataset:{bind},value:String(value),type,checked:value,tagName:'INPUT',checkValidity:()=>true,setCustomValidity(){}});
    await click('date',{id:'dec26-4'});await click('start');assert.match(app.innerHTML,/Workout in progress/);
    await field('active.items.0.entries.0.reps',10);await field('active.items.0.entries.0.weight',15);await field('active.items.0.entries.0.done',true,'checkbox');
    const db=indexedDB.databases.get('project-sleeper-v2:/gym/');assert.equal(db.data.get('current').state.active.items[0].entries[0].done,true);assert(db.data.get('current').state.timer>Date.now());
    await field('drafts.swap0','dbIncline','text');await click('swap',{index:'0'});assert.equal(db.data.get('current').state.active.items[0].swapHistory[0].entries[0].weight,15);
    await click('finish');assert.equal(db.data.get('current').state.active,null);assert.equal(db.data.get('current').state.workouts.length,1);
    location.hash='#nutrition';await click('date',{id:'dec26-4'});await click('add-food',{category:'lunch'});
    const today=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),base='nutrition.days.'+today+'.meals.0';
    await field(base+'.name','Test meal','text');await field(base+'.servings',1.5);await field(base+'.calories',200);await field(base+'.protein',20);
    await field(base+'.servings',1000);assert.equal(Object.values(db.data.get('current').state.drafts.incomplete)[0].value,'1000');assert.equal(db.data.get('current').state.nutrition.days[today].meals[0].servings,1.5);
    await field(base+'.servings',1.5);assert.equal(Object.keys(db.data.get('current').state.drafts.incomplete).length,0);
    await click('save-recipe',{index:'0'});await click('use-recipe',{index:'0'});assert.equal(db.data.get('current').state.nutrition.days[today].meals.length,2);
    // Simulated reopen verifies store restoration; actual layout/offline browser QA is separate.
    const {openStore}=await import('../storage.js');const restored=await openStore('/gym/');assert.equal(restored.state.workouts.length,1);assert.equal(restored.state.nutrition.recipes.length,1);
  }finally{globalThis.setInterval=realInterval;globalThis.setTimeout=realTimeout;}
});
