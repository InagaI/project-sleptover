import {exercises, initialState, isExercise, validBackup, drawPose, trainingDays, conditionalLeg, switchPlan} from './data.js';

const key = 'project-sleeper-v1:' + new URL('./', location.href).pathname;
const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
let state = initialState();
let noticeTimeout;
try {
  const saved = localStorage.getItem(key);
  if (saved) {
    const restored = JSON.parse(saved);
    if (!validBackup(restored)) throw new Error('Invalid storage');
    state = restored;
  }
} catch {
  alert('Saved data could not be opened. Restore a backup if you have one.');
}

function announce(message) {
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => { notice.hidden = true; }, 4200);
}
function update(change, redraw = true) {
  const next = structuredClone(state);
  change(next);
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    announce('Could not save on this device. Storage may be full or unavailable.');
    if (!redraw) render();
    return false;
  }
  state = next;
  if (redraw) render();
  return true;
}
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10);
const intro = (title,copy) => '<div class="intro"><h1>' + title + '</h1><p class="muted">' + copy + '</p></div>';
const button = (name,label,attrs = '') => '<button type="button" data-action="' + name + '" ' + attrs + '>' + label + '</button>';
const numeric = (label,name,value,min,max,step = 1) =>
  '<label>' + label + '<input type="number" inputmode="' + (step === 1 ? 'numeric' : 'decimal') + '" name="' + name + '" value="' + (value ?? '') + '" min="' + min + '" max="' + max + '" step="' + step + '"></label>';
const options = (entries,selected) => entries.map(([v,label]) =>
  '<option value="' + v + '"' + (String(v) === String(selected) ? ' selected' : '') + '>' + label + '</option>').join('');
const exerciseOptions = Object.entries(exercises).map(([id,ex]) => [id,ex[0]]);
const effortOptions = [[1,'1 · Very easy'],[2,'2 · Easy'],[3,'3 · Moderate'],[4,'4 · Hard'],[5,'5 · Very hard']];
const recoveryOptions = [[0,'0 · None'],[1,'1 · Mild'],[2,'2 · Light'],[3,'3 · Moderate'],[4,'4 · High'],[5,'5 · Severe']];
const select = (label,name,entries,value) => '<label>' + label + '<select name="' + name + '">' + options(entries,value) + '</select></label>';
let editing = false;
const selectedDay = () => state.plan[state.week][state.day];
const target = item => item.reps + (item.repsMax > item.reps ? '–' + item.repsMax : '');
const planSwitch = () => state.active || (state.planId === 'hypertrophy' && !state.otherPlan) ? '' :
  '<section class="card"><h2>Training plan</h2><p>' + (state.planId === 'hypertrophy' ? 'Your previous routine is saved.' :
    'The four-week hypertrophy plan trains chest, back, shoulders, arms and core, with seated leg work when tolerated. Your current routine will be saved.') + '</p>' +
    button('switch-plan',state.planId === 'hypertrophy' ? 'Switch to previous routine' : 'Use four-week hypertrophy plan') + '</section>';

function lastSets(exercise) {
  for (let i = state.workouts.length - 1; i >= 0; i--) {
    const entries = state.workouts[i].items.filter(item => item.exercise === exercise && !item.skipped)
      .flatMap(item => item.entries.filter(entry => entry.done));
    if (entries.length) return entries;
  }
  return [];
}

function instructions(id) {
  const [,equipment,alternatives,...rest] = exercises[id];
  const illustrated = [0,1].map(i => '<canvas width="150" height="145" role="img" aria-label="' + (i ? 'Movement pose' : 'Starting pose') + '" data-pose="' + rest[3] + '" data-step="' + i + '"></canvas>').join('');
  return '<p><strong>Equipment</strong> · ' + equipment + '</p>' + (rest[3] ? '<div class="poses">' + illustrated + '</div>' : '') + '<ol>' + rest.slice(0,3).map(t => '<li>' + t + '</li>').join('') +
    '</ol><p><strong>Substitutions</strong> · ' + (alternatives.length ? alternatives.map(key => '<a href="#exercise/' + key + '">' + exercises[key][0] + '</a>').join(', ') : 'Skip if you cannot do it comfortably.') + '</p>';
}
function train() {
  if (state.active) return workout();
  const {week,day} = state;
  const hypertrophy = state.planId === 'hypertrophy';
  const dayLabel = i => hypertrophy ? trainingDays[i] : 'Day ' + (i+1);
  const tabs = (type,n,selected) => Array.from({length:n},(_,i) => button(type,type === 'week' ? 'Week ' + (i+1) : dayLabel(i),'data-index="' + i + '" aria-pressed="' + (selected === i) + '"')).join('');
  const completed = new Set(state.workouts.filter(x => x.week === week && (x.planId ?? 'legacy') === (state.planId ?? 'legacy')).map(x => x.day)).size;
  const rows = selectedDay().map((item,i) => {
    const {exercise,sets,reps,rest} = item;
    if (editing) {
      const ids = [...new Set([exercise,...exercises[exercise][2],...Object.keys(exercises)])];
      return '<div class="exercise">' + select('Exercise ' + (i+1),i+'-exercise',ids.map(id => [id,exercises[id][0]]),exercise) +
        '<div class="grid field">' + numeric('Sets',i+'-sets',sets,1,8) + numeric(hypertrophy ? 'Min reps' : 'Reps',i+'-reps',reps,1,100) +
        (hypertrophy ? numeric('Max reps',i+'-max',item.repsMax ?? reps,1,100) : '') +
        numeric('Rest (sec)',i+'-rest',rest,5,600) + '</div></div>';
    }
    return '<article class="exercise"><div class="row"><h3>' + exercises[exercise][0] + '</h3><span>' + sets + ' × ' + target(item) + '</span></div><small>' + (conditionalLeg(exercise) ? 'Optional · ' : '') + rest + ' sec rest · ' + exercises[exercise][1] + '</small><details><summary>Form and substitutions</summary>' + instructions(exercise) + '</details></article>';
  }).join('');
  return intro('Training','Four weeks of full-body training. Leave a rest day between sessions.') +
    '<div class="tabs">' + tabs('week',4,week) + '</div><div class="tabs days">' + tabs('day',3,day) + '</div>' +
    '<section class="card hero"><div><h2>Week ' + (week+1) + ' · ' + dayLabel(day) + '</h2><p class="muted">' + completed + ' of 3 days completed this week</p></div>' +
    (editing ? '' : button('start','Start workout','class="primary"')) + '</section>' +
    (hypertrophy ? '<section class="card"><h2>Effort and progression</h2><p>Start light. In weeks 1–2, finish each set with about 3–4 good reps left. In weeks 3–4, keep about 3 reps left if recovery is going well. Skip max tests.</p><p>At the same load, add reps within the range as you can. When every set reaches the top of the range with the intended reps in reserve and no symptom flare, try the smallest available load increase next time and return to the low end. Hold or reduce the load if needed.</p><h3>Foot and PT</h3><p>Use setups that let you keep your feet relaxed. Skip painful movements and any setup that requires loaded foot bracing. Seated leg work starts skipped. Enable it only if the equipment fits and you can do it pain-free. Keep PT at your own pace. A brief low-resistance bike ride is optional if tolerated during and afterward.</p></section>' : !editing ? planSwitch() : '') +
    '<section class="card"><div class="row"><h2>Session plan</h2>' + button('edit',editing ? 'Cancel edit' : 'Edit routine') + '</div>' +
    (editing ? '<form id="edit-plan">' + rows + '<button class="primary">Save routine</button></form>' : rows) + '</section>';
}
function workout() {
  const {week,day,items,effort} = state.active;
  const hypertrophy = state.active.planId === 'hypertrophy';
  return intro('Workout','Week ' + (week+1) + ' · ' + (hypertrophy ? trainingDays[day] + ' · ' + (week < 2 ? '3–4' : 'About 3') + ' reps in reserve' : 'Day ' + (day+1)) + ' · Weights in lb') +
    items.map((item,i) => {
      const rows = item.entries.map((e,j) => {
        const prefix = 'set-' + i + '-' + j + '-';
        return '<div class="set"><span>' + (j+1) + '</span>' + numeric('Reps',prefix+'reps',e.reps,0,100) +
          numeric('Load (lb)',prefix+'weight',e.weight,0,2000,.1) +
          '<input type="checkbox" name="' + prefix + 'done" aria-label="Complete ' + exercises[item.exercise][0] + ' set ' + (j+1) + '"' + (e.done ? ' checked' : '') + '></div>';
      }).join('');
      const previous = hypertrophy ? lastSets(item.exercise) : [];
      return '<section class="card"><h2>' + exercises[item.exercise][0] + '</h2><p>' + item.sets + ' × ' + target(item) +
        (previous.length ? ' · Last logged ' + previous.map(e => e.reps + ' × ' + e.weight + ' lb').join(', ') : '') + '</p><details><summary>Form and substitutions</summary>' +
        instructions(item.exercise) + select('Swap exercise','swap-' + i,[[item.exercise,exercises[item.exercise][0]],...exercises[item.exercise][2].map(id => [id,exercises[id][0]])],item.exercise) +
        '</details>' + (conditionalLeg(item.exercise) ? '<p>Enable only if pain-free and the machine needs no foot bracing.</p>' : '') +
        (item.skipped ? '<p class="muted">Skipped</p>' : '<div class="sets">' + rows + '</div>') + '<div class="actions">' +
        (item.skipped ? '' : button('rest','Rest · ' + item.rest + 's','data-index="' + item.rest + '"')) +
        button('skip',item.skipped ? 'Enable exercise' : 'Skip exercise','data-index="' + i + '"') + '</div></section>';
    }).join('') + '<section class="card">' + select('Workout difficulty','effort',effortOptions,effort) +
    '<div class="actions">' + button('finish','Finish workout','class="primary"') + button('discard','Discard workout') + '</div></section>';
}
function library(id) {
  return intro('Exercise library','Equipment, form guides and swaps for your routine.') +
    '<section class="card library">' + (id ?
    '<p><a href="#library">All exercises</a></p><h2>' + exercises[id][0] + '</h2>' + instructions(id) :
    Object.entries(exercises).map(([key,ex]) => '<div class="exercise"><h2><a href="#exercise/' + key + '">' + ex[0] + '</a></h2><small>' + ex[1] + '</small></div>').join('')) + '</section>';
}
function progress() {
  const ordered = [...state.checkins].sort((a,b) => b.date.localeCompare(a.date));
  const metric = (name,value) => '<div><small>' + name + '</small><strong class="metric">' + value + '</strong></div>';
  const current = (field,unit) => {
    const values = ordered.map(x => x[field]).filter(x => x !== null);
    if (!values.length) return '—';
    const change = Number((values[0] - values.at(-1)).toFixed(1));
    return values[0] + ' ' + unit + (values.length > 1 ? '<small> (' + (change > 0 ? '+' : '') + change + ')</small>' : '');
  };
  const best = {};
  state.workouts.forEach(w => w.items.filter(item => !item.skipped).forEach(item => item.entries.filter(e => e.done).forEach(e => {
    const old = best[item.exercise];
    if (!old || e.weight > old.weight || (e.weight === old.weight && e.reps > old.reps)) best[item.exercise] = e;
  })));
  const sets = item => item.entries.filter(e => e.done).map(e => e.reps + ' reps × ' + e.weight + ' lb').join(', ');
  return intro('Progress','Review your training, measurements and recovery.') +
    '<section class="card grid metrics">' + metric('Workouts',state.workouts.length) + metric('Weight',current('weight','lb')) + metric('Waist',current('waist','in')) + '</section>' +
    '<section class="card"><h2>Recovery check-in</h2><form id="checkin"><label class="field">Date<input type="date" name="date" value="' + today() + '" required></label>' +
    '<div class="grid field">' + numeric('Body weight (lb)','weight',null,.1,2000,.1) + numeric('Waist (in)','waist',null,.1,500,.1) +
    select('Fatigue','fatigue',recoveryOptions,0) + select('Soreness','soreness',recoveryOptions,0) + select('Foot discomfort','foot',recoveryOptions,0) +
    '</div><div class="actions"><button class="primary">Save check-in</button></div></form>' +
    ordered.map(x => '<article class="exercise"><h3>' + x.date + '</h3><p>Fatigue ' + x.fatigue + '/5 · Soreness ' + x.soreness + '/5 · Foot discomfort ' + x.foot + '/5</p>' +
      '<small>' + (x.weight === null ? '' : x.weight + ' lb') + (x.waist === null ? '' : ' · Waist ' + x.waist + ' in') + '</small></article>').join('') + '</section>' +
    '<section class="card"><h2>Strength bests</h2>' + (Object.keys(best).length ? Object.entries(best).map(([id,e]) =>
      '<p>' + exercises[id][0] + ' · ' + e.weight + ' lb × ' + e.reps + '</p>').join('') : '<p class="muted">Complete a set to record a best.</p>') + '</section>' +
    '<section class="card"><h2>Workout history</h2>' + (state.workouts.length ? [...state.workouts].reverse().map(x =>
      '<details><summary>' + x.date + ' · W' + (x.week+1) + ' D' + (x.day+1) + ' · Difficulty ' + x.effort + '/5</summary>' +
      x.items.filter(item => !item.skipped && sets(item)).map(item => '<p>' + exercises[item.exercise][0] + ' · ' + sets(item) + '</p>').join('') + '</details>').join('') :
      '<p class="muted">Finished workouts will appear here.</p>') + '</section>';
}
function settings() {
  const a = state.appearance;
  return intro('Settings','Customize the app and back up your local data.') + planSwitch() +
    '<section class="card"><h2>Appearance</h2><form id="appearance"><div class="grid field">' +
    select('Background','background',[['default','Midnight'],['aurora','Animated aurora'],...(a.image ? [['upload','My wallpaper']] : [])],a.background) +
    '<label>Accent color<input type="color" name="accent" value="' + a.accent + '"></label>' +
    numeric('Panel blur (px)','blur',a.blur,0,20) + numeric('Panel opacity (%)','opacity',a.opacity,65,100) +
    '</div><div class="actions"><button class="primary">Apply appearance</button></div></form>' +
    '<label class="field">Upload wallpaper (PNG, JPEG, WebP or GIF, up to 2 MB)<input id="upload" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label>' +
    (a.image ? '<div class="actions">' + button('remove-wallpaper','Remove uploaded wallpaper') + '</div>' : '') + '</section>' +
    '<section class="card"><h2>Backup</h2><p>Export your plan, workouts, check-ins and wallpaper. Restoring replaces the data on this device.</p>' +
    '<div class="actions">' + button('backup','Download backup','class="primary"') + '</div>' +
    '<label class="field">Restore a Project Sleeper backup<input id="restore" type="file" accept=".json,application/json"></label></section>';
}

function theme() {
  const a = state.appearance;
  const wallpaper = document.querySelector('#wallpaper');
  document.documentElement.style.setProperty('--accent',a.accent);
  document.documentElement.style.setProperty('--panel',a.opacity + '%');
  document.documentElement.style.setProperty('--blur',a.blur + 'px');
  wallpaper.className = a.background;
  const current = wallpaper.querySelector('img');
  if (a.background === 'upload' && current?.getAttribute('src') !== a.image) {
    const img = document.createElement('img');
    img.alt = '';
    img.src = a.image;
    wallpaper.replaceChildren(img);
  } else if (a.background !== 'upload' && current) {
    wallpaper.replaceChildren();
  }
}
function render() {
  const route = location.hash.slice(1);
  const id = route.startsWith('exercise/') ? route.slice(9) : '';
  const page = route === 'library' || isExercise(id) ? 'library' : ['settings','progress'].includes(route) ? route : 'train';
  app.innerHTML = {train,library:() => library(isExercise(id) ? id : ''),progress,settings}[page]();
  app.querySelectorAll('canvas').forEach(drawPose);
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === '#' + page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  theme();
  tick();
}

function startSession() {
  update(next => {
    next.active = {
      week:state.week, day:state.day, planId:state.planId, date:today(), effort:3,
      items:selectedDay().map(item => ({
        ...item, skipped:conditionalLeg(item.exercise), entries:Array.from({length:item.sets},() => ({reps:item.reps,weight:0,done:false}))
      }))
    };
  });
}
const timer = document.querySelector('#timer');
const clock = document.querySelector('#clock');
let lastRinging = null;
function tick() {
  timer.hidden = state.timer === null;
  if (timer.hidden) return;
  const left = Math.max(0,Math.ceil((state.timer - Date.now()) / 1000));
  clock.textContent = left ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2,'0') + ' rest' : 'Rest complete';
  if (!left && lastRinging !== state.timer) {
    lastRinging = state.timer;
    announce('Rest complete');
    navigator.vibrate?.(180);
  }
}
function startRest(seconds,next) { next.timer = Date.now() + seconds * 1000; }
document.querySelector('#stop-timer').addEventListener('click',() => { update(next => { next.timer = null; },false); tick(); });
setInterval(tick,250);
document.addEventListener('visibilitychange',tick);

app.addEventListener('click',event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const {action,index} = control.dataset;
  if (action === 'week' || action === 'day') {
    if (editing && !confirm('Leave without saving your routine edits?')) return;
    editing = false;
    update(next => { next[action] = Number(index); });
  }
  if (action === 'edit') { editing = !editing; render(); }
  if (action === 'start') startSession();
  if (action === 'switch-plan' && !state.active && !editing) {
    if (update(switchPlan)) announce('Training plan switched. Your saved data is available.');
  }
  if (action === 'skip') update(next => {
    const item = next.active.items[Number(index)];
    item.skipped = !item.skipped;
  });
  if (action === 'rest') { update(next => startRest(Number(index),next),false); tick(); }
  if (action === 'finish') {
    if ([...app.querySelectorAll('input')].some(input => !input.reportValidity())) return;
    if (!state.active.items.some(item => !item.skipped && item.entries.some(e => e.done))) return announce('Mark at least one set complete.');
    if (update(next => { next.workouts.push(next.active); next.active = null; next.timer = null; })) announce('Workout saved');
  }
  if (action === 'discard' && confirm('Discard this in-progress workout?')) update(next => { next.active = null; next.timer = null; });
  if (action === 'remove-wallpaper') update(next => {
    next.appearance.image = '';
    if (next.appearance.background === 'upload') next.appearance.background = 'default';
  });
  if (action === 'backup') {
    const blob = new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = 'project-sleeper-' + today() + '.json';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href),60000);
  }
});
app.addEventListener('submit',event => {
  event.preventDefault();
  const data = new FormData(event.target);
  const num = name => Number(data.get(name));
  if (event.target.id === 'edit-plan') {
    const updated = selectedDay().map((old,i) => ({
      exercise:data.get(i+'-exercise'),sets:num(i+'-sets') || old.sets,reps:num(i+'-reps') || old.reps,rest:num(i+'-rest') || old.rest
    }));
    if (state.planId === 'hypertrophy') {
      updated.forEach((item,i) => { item.repsMax = num(i+'-max') || item.reps; });
      if (updated.some(item => item.repsMax < item.reps)) return announce('Max reps must be at least min reps.');
    }
    if (update(next => { next.plan[next.week][next.day] = updated; },false)) { editing = false; render(); announce('Routine saved'); }
  }
  if (event.target.id === 'checkin') {
    const date = data.get('date');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return announce('Enter a four-digit year.');
    const entry = {date,weight:num('weight') || null,waist:num('waist') || null,
      fatigue:num('fatigue'),soreness:num('soreness'),foot:num('foot')};
    if (update(next => {
      const existing = next.checkins.findIndex(x => x.date === entry.date);
      if (existing < 0) next.checkins.push(entry);
      else next.checkins[existing] = entry;
    })) announce('Check-in saved');
  }
  if (event.target.id === 'appearance') {
    if (update(next => {
      Object.assign(next.appearance,{background:data.get('background'),accent:data.get('accent'),
        blur:data.get('blur') === '' ? state.appearance.blur : num('blur'),
        opacity:data.get('opacity') === '' ? state.appearance.opacity : num('opacity')});
    })) announce('Appearance saved');
  }
});
app.addEventListener('change',async event => {
  const input = event.target;
  const name = input.name;
  if (name?.startsWith('set-')) {
    const [,i,j,field] = name.split('-');
    if (!input.reportValidity()) return;
    update(next => {
      const item = next.active.items[Number(i)];
      item.entries[Number(j)][field] = field === 'done' ? input.checked : Number(input.value);
      if (field === 'done' && input.checked) startRest(item.rest,next);
    },false);
    tick();
  }
  if (name?.startsWith('swap-')) {
    const index = Number(name.slice(5));
    if (state.active.items[index].entries.some(e => e.done) && !confirm('Swap this exercise and clear its logged sets?')) {
      input.value = state.active.items[index].exercise;
      return;
    }
    update(next => {
      const item = next.active.items[index];
      item.exercise = input.value;
      item.skipped = conditionalLeg(item.exercise);
      item.entries = item.entries.map(() => ({reps:item.reps,weight:0,done:false}));
    },false);
    render();
  }
  if (name === 'effort') update(next => { next.active.effort = Number(input.value); },false);
  const file = input.files?.[0];
  if (!file) return;
  if (input.id === 'upload') {
    if (!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      input.value = '';
      return announce('Choose a supported image up to 2 MB.');
    }
    const reader = new FileReader();
    reader.onerror = () => announce('Could not read that image.');
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => announce('Could not open that image.');
      img.onload = () => update(next => Object.assign(next.appearance,{background:'upload',image:reader.result}));
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  if (input.id === 'restore') {
    input.value = '';
    try {
      if (file.size > 25 * 1024 * 1024) throw new Error('File too large');
      const restored = JSON.parse(await file.text());
      if (!validBackup(restored)) throw new Error('Invalid backup');
      if (!confirm('Replace all Project Sleeper data on this device with this backup?')) return;
      if (update(next => {
        delete next.planId;
        delete next.otherPlan;
        Object.assign(next,restored);
      })) announce('Backup restored');
    } catch {
      announce('Could not restore this file. Choose a valid Project Sleeper backup.');
    }
  }
});
window.addEventListener('hashchange',() => { editing = false; render(); window.scrollTo(0,0); });
window.addEventListener('storage',event => {
  if (event.key !== key || !event.newValue) return;
  try {
    const next = JSON.parse(event.newValue);
    if (validBackup(next)) { state = next; render(); }
  } catch {}
});
function connection() {
  document.querySelector('#offline').textContent = navigator.onLine ? '' : 'Offline';
}
window.addEventListener('online',connection);
window.addEventListener('offline',connection);
connection();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => announce('Offline setup could not complete.'));
