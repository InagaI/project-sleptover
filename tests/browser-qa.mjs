import {fileURLToPath} from 'node:url';
import path from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE_URL || 'playwright-core');
const qaOutput=process.env.QA_OUTPUT_DIR || path.join(fileURLToPath(new URL('../',import.meta.url)),'qa-results');
await (await import('node:fs/promises')).mkdir(qaOutput,{recursive:true});
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {initialState} from '../data.js';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[],errors=[];
const context=await browser.newContext({viewport:{width:390,height:844}});
const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
const base='http://127.0.0.1:8000/';
async function saved(){await page.waitForFunction(()=>document.querySelector('#save-status')?.textContent.startsWith('Saved on this device'));}
async function readState(){return page.evaluate(()=>new Promise((resolve,reject)=>{const req=indexedDB.open('project-sleeper-v2:/',1);req.onsuccess=()=>{const db=req.result,r=db.transaction('records').objectStore('records').get('current');r.onsuccess=()=>{db.close();resolve(r.result.state);};r.onerror=reject;};req.onerror=reject;}));}
async function fill(bind,value){await page.locator(`[data-bind="${bind}"]`).fill(String(value));await saved();}
async function click(action,extra=''){await page.locator(`[data-action="${action}"]${extra}`).click();await saved();}
async function route(hash){await page.goto(base+'#'+hash);await saved();}
async function run(name,fn){await fn();results.push({name,status:'passed'});console.log('PASS '+name);}
try{
 await page.goto(base);await saved();await page.waitForFunction(async()=>!!navigator.serviceWorker.controller);await page.waitForLoadState('networkidle');await saved();
 await run('Mobile 320/375/390/430 and desktop 1280: every screen has no horizontal overflow',async()=>{
  for(const width of [320,375,390,430,1280]){await page.setViewportSize({width,height:844});for(const name of ['train','nutrition','cardio','progress','settings','library']){await route(name);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,width+' '+name);}}
  await page.setViewportSize({width:390,height:844});
 });
 await run('Workout: per-set autosave, automatic timer and unfinished-session reload',async()=>{
  await route('train');await click('date','[data-id="dec26-4"]');await click('start');await fill('active.items.0.entries.0.reps',10);await fill('active.items.0.entries.0.weight',15);
  await page.locator('[data-bind="active.items.0.entries.0.done"]').check();await saved();let s=await readState();assert.equal(s.active.items[0].entries[0].done,true);assert(s.timer>Date.now());
  await page.reload();await saved();s=await readState();assert.equal(s.active.items[0].entries[0].weight,15);assert(await page.locator('#timer').isVisible());
  for(const width of [320,375,390,430,1280]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}await page.setViewportSize({width:390,height:844});
 });
 await run('Temporary substitution retains completed original sets; permanent substitution updates future plan',async()=>{
  await page.locator('details').filter({has:page.locator('[data-bind="drafts.swap0"]')}).locator('summary').click();await page.locator('[data-bind="drafts.swap0"]').selectOption('dbIncline');await saved();
  await page.locator('details').filter({has:page.locator('[data-bind="drafts.swap0"]')}).locator('summary').click();await click('swap','[data-index="0"]');
  let s=await readState();assert.equal(s.active.items[0].swapHistory[0].entries[0].weight,15);assert.equal(s.schedule.find(x=>x.id==='dec26-4').items[0].exercise,'dbBench');
  await page.locator('details').filter({has:page.locator('[data-bind="drafts.swap0"]')}).locator('summary').click();await page.locator('[data-bind="drafts.swap0"]').selectOption('hammer');await saved();
  await page.locator('details').filter({has:page.locator('[data-bind="drafts.swap0"]')}).locator('summary').click();await page.locator('[data-bind="drafts.scope0"]').selectOption('permanent');await saved();
  await page.locator('details').filter({has:page.locator('[data-bind="drafts.swap0"]')}).locator('summary').click();await click('swap','[data-index="0"]');s=await readState();assert.equal(s.substitutions.dbIncline,'hammer');assert(s.schedule.filter(x=>x.date>='2026-12-04').every(x=>x.items.every(i=>i.exercise!=='dbIncline')));
  await click('finish');s=await readState();assert.equal(s.active,null);assert.equal(s.workouts.length,1);assert.equal(s.workouts[0].items[0].swapHistory[0].entries[0].done,true);
 });
 await run('Nutrition fractional serving totals, missing nutrition, reusable recipe and reload',async()=>{
  await route('nutrition');await click('add-food','[data-category="lunch"]');const s=await readState(),date=Object.keys(s.nutrition.days).at(-1),b=`nutrition.days.${date}.meals.0`;
  await fill(b+'.name','QA label meal');await fill(b+'.servings',1.5);await fill(b+'.calories',200);await fill(b+'.protein',20);await fill(b+'.carbs',10);await fill(b+'.fat',5);
  assert.equal(await page.locator('.metrics .stat strong').first().textContent(),'300');await click('save-recipe','[data-index="0"]');
  await page.locator('details').filter({hasText:'QA label meal'}).locator('summary').click();await click('use-recipe','[data-index="0"]');await page.reload();await saved();
  const after=await readState();assert.equal(after.nutrition.days[date].meals.length,2);assert.equal(after.nutrition.days[date].meals[0].servings,1.5);assert.equal(after.nutrition.recipes.length,1);
 });
 await run('Manual cardio and recovery values persist; heart rate/calories stay unknown',async()=>{
  await route('cardio');await click('add-cardio');await fill('cardio.0.duration',25);await fill('cardio.0.resistance',4);assert.equal((await readState()).cardio[0].calories,null);
  await route('progress');const s=await readState(),i=s.checkins.length-1;await fill(`checkins.${i}.sleep`,7.5);await fill(`checkins.${i}.foot`,2);await fill(`checkins.${i}.weight`,215);await page.reload();await saved();assert.equal((await readState()).checkins[i].sleep,7.5);
 });
 const image=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jQ1kAAAAASUVORK5CYII=','base64');
 await run('Private photo, wallpaper, complete backup download/restore and recovery snapshot',async()=>{
  await page.locator('#photo-upload').setInputFiles({name:'qa.png',mimeType:'image/png',buffer:image});await page.waitForFunction(()=>document.querySelector('.photos img')?.complete);await saved();assert.equal((await readState()).photos.length,1);
  await route('settings');await page.locator('#upload').setInputFiles({name:'qa.png',mimeType:'image/png',buffer:image});await page.waitForFunction(()=>!!document.querySelector('#wallpaper img'));await saved();
  const downloadEvent=page.waitForEvent('download');await click('backup');const download=await downloadEvent;const backup=JSON.parse(await fs.readFile(await download.path(),'utf8'));assert.equal(backup.photos.length,1);assert(backup.appearance.image);
  await fill('appearance.blur',7);await page.locator('#restore').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await page.waitForFunction(()=>document.querySelector('#notice')?.textContent.includes('Backup restored'));await saved();assert.equal((await readState()).appearance.blur,backup.appearance.blur);
  await click('undo-restore');await page.waitForFunction(()=>document.querySelector('#notice')?.textContent.includes('Backup restored'));await saved();assert.equal((await readState()).appearance.blur,7);
 });
 await run('Actual service-worker offline reload, exercise library and diary writes',async()=>{
  await context.setOffline(true);await page.goto(base+'#library');await page.getByRole('heading',{name:'Exercise library',exact:true}).waitFor();await route('nutrition');const s=await readState(),date=Object.keys(s.nutrition.days).at(-1);await fill(`nutrition.days.${date}.water`,750);await page.reload();await saved();assert.equal((await readState()).nutrition.days[date].water,750);await context.setOffline(false);
 });
 await run('Actual V1-to-V2 IndexedDB migration retains December 2, active session, wallpaper and original localStorage',async()=>{
  const raw=initialState();raw.appearance.image='data:image/png;base64,'+image.toString('base64');raw.appearance.background='upload';raw.workouts=[{date:'2026-12-02',week:0,day:1,planId:'hypertrophy',effort:3,items:raw.plan[0][1].map(i=>({...i,entries:Array.from({length:i.sets},()=>({reps:10,weight:15,done:true}))}))}];raw.active={...structuredClone(raw.workouts[0]),date:'2026-12-04'};const json=JSON.stringify(raw);
  const c=await browser.newContext();await c.addInitScript(value=>{if(!localStorage.getItem('project-sleeper-v1:/'))localStorage.setItem('project-sleeper-v1:/',value);},json);const p=await c.newPage();await p.goto(base);await p.getByRole('heading',{name:'Workout in progress'}).waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem('project-sleeper-v1:/')),json);assert(await p.locator('#wallpaper img').count());await p.getByRole('link',{name:'Progress',exact:true}).click();await p.getByRole('heading',{name:'Workout history'}).waitFor();assert(await p.locator('summary').filter({hasText:'2026-12-02'}).count());await c.close();
 });
 assert.deepEqual(errors,[]);results.push({name:'No uncaught browser errors',status:'passed'});
}catch(e){results.push({name:'Browser QA failure',status:'failed',error:e.stack});console.error(e);process.exitCode=1;}finally{await fs.writeFile(path.join(qaOutput,'browser-qa-results.json'),JSON.stringify({browser:'Chrome headless',results,errors},null,2));await browser.close();}
