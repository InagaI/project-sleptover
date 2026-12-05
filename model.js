import {exercises, initialState, validBackup as validV1} from './data.js';

export const release = '2.0.0';
export const localDate = () => new Date(Date.now() - new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
export const uid = () => crypto.randomUUID();
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const metadata = {
  floor:['Chest · triceps','Per hand','Keep upper arms controlled as they touch the floor; avoid bouncing.'],
  dbBench:['Chest · triceps · front shoulders','Per hand','Keep wrists over elbows; avoid flaring elbows or bouncing.'],
  dbIncline:['Upper chest · triceps · front shoulders','Per hand','Use a low 15–30° incline; avoid shrugging and arching.'],
  supportedRow:['Lats · upper back · biceps','Per hand','Keep chest on the bench; avoid swinging or lifting your chest.'],
  lateral:['Side shoulders','Per hand','Lead with elbows, use light loads; avoid shrugging or swinging.'],
  rearDelt:['Rear shoulders · upper back','Per hand','Keep a soft elbow bend; avoid throwing the weights upward.'],
  seatedCurl:['Biceps','Per hand','Keep elbows still; avoid leaning back to finish a rep.'],
  hammer:['Biceps · forearms','Per hand','Keep palms facing inward; avoid rocking your torso.'],
  triceps:['Triceps','Combined weight','One dumbbell held with both hands. Keep ribs down; avoid forcing the shoulder range.'],
  core:['Abdominals · trunk control','Body weight','Move slowly; stop the reach before your lower back arches.'],
  reverseCrunch:['Abdominals','Body weight','Use a small controlled pelvic curl; avoid swinging the legs.'],
  bridge:['Glutes · hamstrings','Body weight','Optional: feet bear pressure. Skip if painful; do not arch the lower back.'],
  sideHip:['Outer hips · glutes','Body weight','Keep hips stacked, toes forward; avoid rolling backward.'],
  seatedKnee:['Quadriceps','Body weight','Extend gently with no ankle weight; avoid snapping the knee straight.'],
  heelSlide:['Hamstrings · knee movement','Body weight','Slide gently with minimal heel pressure; skip if foot discomfort occurs.'],
  pullover:['Lats · chest','Combined weight','One light dumbbell in both hands. Avoid rib flare; use a comfortable shoulder range.'],
  cableBenchRow:['Back · biceps','Machine stack','One stack for one arm. The marked load is not calibrated resistance; avoid foot bracing.']
};
Object.assign(exercises, {
  sideHip:['Side-lying hip raise','Mat',[], 'Lie on your side with your lower knee bent and hips stacked.', 'Lift the straight top leg a short distance without rolling your pelvis.', 'Lower slowly. Count repetitions on each side. Keep your foot relaxed.'],
  seatedKnee:['Seated knee extension — no machine','Bench',[], 'Sit securely on the bench with your thighs supported.', 'Slowly straighten one knee through a comfortable range with no added weight.', 'Lower slowly and repeat each side. Stop if it provokes symptoms.'],
  heelSlide:['Lying heel slide','Mat',[], 'Lie on your back with legs comfortably extended.', 'Gently slide one heel toward your hips without pushing hard through the foot.', 'Slide back slowly. If heel contact hurts, skip and follow your prescribed PT.'],
  pullover:['Light dumbbell pullover','Flat bench and one dumbbell',['supportedRow'], 'Lie securely on the bench and hold one light dumbbell over your chest with both hands.', 'Keep elbows softly bent and ribs down; lower behind your head only within a comfortable range.', 'Bring the weight back above your chest. Skip if setup or shoulder position is uncomfortable.'],
  cableBenchRow:['Bench-supported single-arm cable row','Cable station, handle and bench',['supportedRow'], 'Place a stable bench facing a low cable and support your torso. Use one handle at a very light load.', 'Only continue if the bench is stable without using your feet to brace. Pull your elbow toward your ribs.', 'Return slowly; do both sides. Use the dumbbell chest-supported row if the bench shifts.']
});
// Correct old generic equipment labels without changing historical exercise IDs.
exercises.supportedRow[1] = 'Incline bench and dumbbells';
exercises.supportedRow[2] = ['cableBenchRow','pullover'];
exercises.dbBench[2] = ['dbIncline','floor'];
exercises.dbIncline[2] = ['dbBench','floor'];
exercises.lateral[2] = ['rearDelt'];
exercises.triceps[2] = ['floor'];
export const available = Object.keys(metadata);
export const info = id => metadata[id] ?? [exercises[id]?.[1] ?? 'Exercise', /machine|cable|pulldown/i.test(exercises[id]?.[1]) ? 'Machine stack' : 'See form guide', 'Use controlled movement and a comfortable range.'];
const slot = (exercise,sets,reps,max,rest=75,optional=false) => ({id:uid(),exercise,sets,reps,repsMax:max,rest,optional});
export const templates = [
  {title:'Full body A · chest & lats',items:[slot('dbBench',2,8,12,120),slot('supportedRow',2,8,12,120),slot('lateral',2,12,15),slot('seatedCurl',1,10,15),slot('seatedKnee',1,10,15,60),slot('sideHip',1,10,15,60),slot('core',1,6,10,60)]},
  {title:'Full body B · shoulders & arms',items:[slot('dbIncline',2,8,12,120),slot('supportedRow',2,10,12,120),slot('rearDelt',2,12,15),slot('triceps',1,10,15),slot('heelSlide',1,10,15,60,true),slot('sideHip',1,10,15,60),slot('reverseCrunch',1,8,12,60)]},
  {title:'Full body C · back & chest',items:[slot('dbBench',2,10,12,120),slot('supportedRow',2,8,12,120),slot('lateral',1,12,15),slot('hammer',1,10,15),slot('triceps',1,10,15),slot('seatedKnee',1,10,15,60),slot('bridge',1,10,15,60,true),slot('core',1,6,10,60)]}
];
export function decemberSchedule() {
  return Array.from({length:31},(_,i) => {
    const date = `2026-12-${String(i+1).padStart(2,'0')}`;
    const day = new Date(date+'T12:00:00').getDay();
    const n = ({1:0,3:1,5:2})[day];
    return {id:'dec26-'+(i+1),date,kind:n === undefined ? 'recovery' : 'training',title:n === undefined ? 'Recovery day' : templates[n].title,items:n === undefined ? [] : structuredClone(templates[n].items)};
  });
}
export function upgrade(raw = initialState()) {
  if (raw.version === 2) { if (!validState(raw)) throw Error('Invalid V2 data'); return structuredClone(raw); }
  if (!validV1(raw)) throw Error('Invalid original data');
  const next = {...structuredClone(raw), version:2, schedule:decemberSchedule(), selectedDate:localDate(),
    nutrition:{targets:{calories:2100,protein:155},days:{},recipes:[]},cardio:[],photos:[],startingWeights:{},substitutions:{},drafts:{},savedAt:null};
  if (!validState(next)) throw Error('Migration validation failed');
  return next;
}
export const nutrients = ['calories','protein','carbs','fat'];
export function nutritionTotals(meals) {
  return Object.fromEntries(nutrients.map(k => [k, Math.round(meals.reduce((sum,m)=>sum+(m[k] ?? 0)*m.servings,0)*100)/100]));
}
export function previousSets(workouts,id) {
  return [...workouts].sort((a,b)=>b.date.localeCompare(a.date)).map(w=>w.items.flatMap(item=>[item,...(item.swapHistory ?? [])]).filter(i=>i.exercise===id).flatMap(i=>i.entries.filter(e=>e.done).map(e=>({...e,loadConvention:i.loadConvention??null})))).find(entries=>entries.length) ?? [];
}
export function progression(item,previous) {
  if (!previous.length) return 'Choose a light starting load. Finish with 3–4 good repetitions left (RIR).';
  if (previous.length>=item.sets && previous.every(e=>e.reps>=item.repsMax)) return 'Top of the range last time. Repeat this load first; only try the smallest increase after two comfortable sessions, with 3 good reps left and no foot flare.';
  return 'Repeat the previous load or go lighter. Add a repetition within the range only when form and recovery feel good.';
}
export function swapItem(session,index,id,permanent,schedule,startingWeights,substitutions={}) {
  if (!available.includes(id)) throw Error('Unavailable exercise');
  const item = session.items[index],original=item.exercise;
  const history = [...(item.swapHistory ?? []),{exercise:item.exercise,loadConvention:item.loadConvention??null,entries:structuredClone(item.entries)}];
  item.exercise=id; item.loadConvention=info(id)[1];item.swapHistory=history; item.skipped=false;
  item.entries=Array.from({length:item.sets},()=>({reps:null,weight:startingWeights[id] ?? null,done:false}));
  if (permanent) {
    for(const planned of schedule.filter(s=>s.date>=session.date))for(const slot of planned.items)if(slot.exercise===original)slot.exercise=id;
    for(const key of Object.keys(substitutions))if(substitutions[key]===original)substitutions[key]=id;
    substitutions[original]=id;
    for(const key of Object.keys(substitutions))if(substitutions[key]===key)delete substitutions[key];
  }
}
export function validState(v) {
  const num=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
  const nullable=(n,min,max)=>n===null||num(n,min,max);
  const int=(n,min,max)=>Number.isInteger(n)&&num(n,min,max);
  const str=(s,max=500)=>typeof s==='string'&&s.length<=max;
  const date=s=>str(s,10)&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
  const list=(a,f,max=50000)=>Array.isArray(a)&&a.length<=max&&a.every(f);
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
  const image=s=>str(s,15000000)&&/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/]+=*$/i.test(s);
  const item=x=>x&&Object.hasOwn(exercises,x.exercise)&&int(x.sets,1,8)&&int(x.reps,1,100)&&int(x.repsMax??x.reps,x.reps,100)&&int(x.rest,5,600);
  const entries=a=>list(a,e=>e&&nullable(e.reps,0,100)&&nullable(e.weight,0,2000)&&typeof e.done==='boolean'&&(!e.done||(int(e.reps,0,100)&&num(e.weight,0,2000))),8);
  const workout=w=>w&&date(w.date)&&list(w.items,i=>item(i)&&entries(i.entries)&&i.entries.length===i.sets&&(i.swapHistory===undefined||list(i.swapHistory,h=>Object.hasOwn(exercises,h.exercise)&&entries(h.entries),100)),20)&&int(w.effort,1,5)&&['footBefore','footAfter'].every(k=>w[k]===undefined||nullable(w[k],0,5));
  const meal=m=>m&&str(m.id,100)&&str(m.name,200)&&['breakfast','lunch','dinner','snack'].includes(m.category)&&num(m.servings,.01,100)&&nutrients.every(k=>nullable(m[k],0,100000));
  try {
    if (v?.version!==2||!validV1({...v,version:1,workouts:[],active:null,checkins:[]})) return false;
    return date(v.selectedDate)&&list(v.schedule,s=>s&&str(s.id,100)&&date(s.date)&&str(s.title,200)&&['training','recovery'].includes(s.kind)&&list(s.items,item,20))
      && new Set(v.schedule.map(s=>s.id)).size===v.schedule.length
      && list(v.workouts,workout)&&(v.active===null||workout(v.active))
      && list(v.checkins,c=>c&&date(c.date)&&['weight','waist','sleep','energy','soreness','foot','footAfter','chest','hips','arm','thigh'].every(k=>c[k]===undefined||nullable(c[k],0,k==='weight'?2000:k==='sleep'?24:['energy','soreness','foot','footAfter'].includes(k)?5:500)))
      && obj(v.nutrition)&&num(v.nutrition.targets.calories,500,10000)&&num(v.nutrition.targets.protein,0,500)
      && obj(v.nutrition.days)&&Object.entries(v.nutrition.days).every(([d,x])=>date(d)&&list(x.meals,meal,500)&&num(x.water,0,20000)&&num(x.creatine,0,50)&&int(x.shakes,0,20))
      && list(v.nutrition.recipes,m=>meal(m)&&str(m.instructions??'',5000),2000)
      && list(v.cardio,c=>c&&str(c.id,100)&&date(c.date)&&['bike','treadmill','elliptical'].includes(c.type)&&['warmup','finisher','other'].includes(c.phase)&&['duration','speed','incline','distance','resistance','heartRate','calories'].every(k=>nullable(c[k],0,k==='duration'?600:k==='heartRate'?250:100000)))
      && list(v.photos,p=>p&&str(p.id,100)&&date(p.date)&&image(p.src),1000)
      && obj(v.startingWeights)&&Object.entries(v.startingWeights).every(([k,w])=>Object.hasOwn(exercises,k)&&nullable(w,0,2000))
      && (v.substitutions===undefined||(obj(v.substitutions)&&Object.entries(v.substitutions).every(([from,to])=>available.includes(from)&&available.includes(to))))
      && obj(v.drafts)&&(v.drafts.incomplete===undefined||(obj(v.drafts.incomplete)&&Object.values(v.drafts.incomplete).every(d=>obj(d)&&str(d.field,300)&&str(d.value,5000))));
  } catch { return false; }
}
