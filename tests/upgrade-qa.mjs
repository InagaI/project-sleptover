import {fileURLToPath} from 'node:url';
import path from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE_URL || 'playwright-core');
const qaOutput=process.env.QA_OUTPUT_DIR || path.join(fileURLToPath(new URL('../',import.meta.url)),'qa-results');
await (await import('node:fs/promises')).mkdir(qaOutput,{recursive:true});
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const names=['index.html','app.js','data.js','sw.js','style.css','manifest.webmanifest','icon-192.png','icon-512.png'];
const original=Object.fromEntries(names.map(name=>[name,execFileSync('git',['show','origin/main:'+name],{cwd:root})]));
let current=false;
const server=createServer(async(req,res)=>{try{let name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';const bytes=current?await fs.readFile(root+'/'+name):original[name];if(!bytes){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':name.endsWith('.html')?'text/html':'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(8002,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const c=await browser.newContext();const p=await c.newPage();await p.goto('http://127.0.0.1:8002/');await p.getByRole('heading',{name:'Training',exact:true}).waitFor();await p.waitForFunction(async()=>!!navigator.serviceWorker.controller);
 const before=await p.evaluate(()=>caches.keys());assert(before.some(k=>k.endsWith('-2')));
 current=true;const newWorkerEvent=c.waitForEvent('serviceworker');await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});const worker=await newWorkerEvent;await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);await p.close();
 let activated=false;for(let i=0;i<50;i++){const keys=await worker.evaluate(()=>caches.keys());if(keys.some(k=>k.endsWith('v2.0.0'))&&!keys.some(k=>k.endsWith('-2'))){activated=true;break;}await new Promise(r=>setTimeout(r,100));}assert(activated,'new worker activates after closing V1 app');
 const v2=await c.newPage();await v2.goto('http://127.0.0.1:8002/');await v2.getByRole('heading',{name:'Your training, clearer.'}).waitFor();
 await c.setOffline(true);await v2.reload();await v2.getByRole('heading',{name:'Your training, clearer.'}).waitFor();console.log('PASS Real V1 service worker updates to V2 after closing old app; old cache removed; V2 opens offline.');
 await fs.writeFile(path.join(qaOutput,'upgrade-qa-results.json'),JSON.stringify({status:'passed',browser:'Chrome headless',test:'V1 worker upgrade, scoped cache cleanup, offline reload'},null,2));
}finally{await browser.close();await new Promise(r=>server.close(r));}
