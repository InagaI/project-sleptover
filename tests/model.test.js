import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../data.js';
import {upgrade,validState,decemberSchedule,available,nutritionTotals,swapItem,previousSets,progression} from '../model.js';

test('all 31 days, 13 M/W/F sessions, independent editable templates, no unconfirmed machines',()=>{
  const s=decemberSchedule();assert.equal(s.length,31);assert.equal(s.filter(x=>x.kind==='training').length,13);
  for(const day of s){assert.equal(day.kind==='training',[1,3,5].includes(new Date(day.date+'T12:00:00').getDay()));assert(day.items.every(i=>available.includes(i.exercise)));}
  s[1].items[0].sets=8;assert.notEqual(s[8].items[0].sets,8);
});
function legacyFixture(){const s=initialState();s.appearance={background:'upload',image:'data:image/png;base64,AAAA',accent:'#ff8899',blur:8,opacity:80};s.otherPlan={plan:structuredClone(s.plan),planId:'legacy',week:1,day:2};s.workouts=[{date:'2026-12-02',week:0,day:1,planId:'hypertrophy',effort:3,items:s.plan[0][1].map(i=>({...i,entries:Array.from({length:i.sets},()=>({reps:10,weight:15,done:true}))}))}];s.active={...structuredClone(s.workouts[0]),date:'2026-12-04'};s.timer=Date.now()+60000;return s;}
test('migration preserves Dec 2, unfinished session, theme, wallpaper, routine edits, alternate plan, timer',()=>{
  const raw=legacyFixture(),before=JSON.stringify(raw),v=upgrade(raw);assert.equal(JSON.stringify(raw),before);assert(validState(v));
  for(const k of ['workouts','active','appearance','plan','otherPlan','timer'])assert.deepEqual(v[k],raw[k]);
  assert.equal(v.nutrition.targets.calories,2100);assert.equal(v.nutrition.targets.protein,155);
});
test('new installs do not fabricate a December 2 workout or nutrition',()=>{const s=upgrade();assert.deepEqual(s.workouts,[]);assert.deepEqual(s.nutrition.days,{});assert.equal(s.photos.length,0);});
test('V2 backup JSON round trip preserves every field and does not alias the original',()=>{const s=upgrade(legacyFixture());const copy=upgrade(JSON.parse(JSON.stringify(s)));assert.deepEqual(s,copy);copy.appearance.accent='#ffffff';assert.notEqual(s.appearance.accent,copy.appearance.accent);});
test('nutrition totals use fractional servings, preserve missing values and do not double-count shakes',()=>{
  assert.deepEqual(nutritionTotals([{servings:1.5,calories:200,protein:10,carbs:20,fat:5},{servings:2,calories:null,protein:4,carbs:null,fat:1}]),{calories:300,protein:23,carbs:30,fat:9.5});
  assert.deepEqual(nutritionTotals([]),{calories:0,protein:0,carbs:0,fat:0});
});
test('temporary swap retains completed sets but leaves the scheduled exercise intact',()=>{
  const s=upgrade(),planned=s.schedule.find(x=>x.kind==='training'),item=structuredClone(planned.items[0]);
  item.entries=[{reps:10,weight:15,done:true},{reps:null,weight:null,done:false}];const active={scheduleId:planned.id,items:[item]};
  swapItem(active,0,'dbBench',false,s.schedule,{});assert.equal(planned.items[0].exercise,'dbIncline');assert.equal(active.items[0].swapHistory[0].entries[0].weight,15);assert.equal(active.items[0].entries[0].reps,null);
});
test('permanent swap changes planned session and completed original sets remain available for history',()=>{
  const s=upgrade(),p=s.schedule.find(x=>x.kind==='training'),item=structuredClone(p.items[0]);item.entries=[{reps:12,weight:10,done:true},{reps:12,weight:10,done:true}];const w={scheduleId:p.id,date:p.date,items:[item]};
  const replacements={};swapItem(w,0,'hammer',true,s.schedule,{hammer:5},replacements);assert.equal(p.items[0].exercise,'hammer');assert.equal(w.items[0].entries[0].weight,5);assert.equal(previousSets([w],'dbIncline').length,2);assert.equal(replacements.dbIncline,'hammer');assert(s.schedule.filter(s=>s.date>=w.date).every(s=>s.items.every(i=>i.exercise!=='dbIncline')));
});
test('previous performance orders by date; progression never forces a numerical increase',()=>{
  const w=d=>({date:d,items:[{exercise:'dbBench',entries:[{done:true,weight:d.endsWith('01')?10:15,reps:12}]}]});assert.equal(previousSets([w('2026-12-04'),w('2026-12-01')],'dbBench')[0].weight,15);assert.match(progression({sets:1,repsMax:12},[{reps:12,weight:15}]),/two comfortable sessions/);
});
test('invalid imports are rejected before migration',()=>{
  const raw=initialState();raw.workouts=[{date:'nonsense'}];assert.throws(()=>upgrade(raw));
  for(const change of [s=>s.schedule[0].date='2026-02-31',s=>s.schedule[0].items=[{exercise:'unknown'}],s=>s.nutrition.targets.calories=-1,s=>s.photos=[{id:'1',date:'2026-12-02',src:'javascript:alert(1)'}],s=>s.startingWeights.dbBench=Infinity,s=>s.schedule[0].id=s.schedule[1].id]){const s=upgrade();change(s);assert.equal(validState(s),false);}
});
test('new active session permits blank unlogged values and round trips',()=>{
  const s=upgrade(),p=s.schedule.find(x=>x.kind==='training');s.active={date:p.date,effort:3,items:p.items.map(i=>({...i,entries:Array.from({length:i.sets},()=>({reps:null,weight:null,done:false}))}))};assert(validState(s));assert(validState(JSON.parse(JSON.stringify(s))));s.active.items[0].entries[0].done=true;assert.equal(validState(s),false);
});
test('zero-rep completed legacy sets remain preserved without reinterpretation',()=>{const s=legacyFixture();s.workouts[0].items[0].entries[0].reps=0;const migrated=upgrade(s);assert.equal(migrated.workouts[0].items[0].entries[0].reps,0);assert.equal(previousSets(migrated.workouts,'dbIncline')[0].loadConvention,null);});
