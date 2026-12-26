import {spawn} from 'node:child_process';
import {mkdtempSync,mkdirSync,copyFileSync} from 'node:fs';
import {findAsset,relativeDir} from '../paths.mjs';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
mkdirSync('.local',{recursive:true});
const data=mkdtempSync(resolve('.local','rating-check-'));
// Isolate the test server's startup queue recovery as well as the ratings.
const {id,folder}=findAsset('F001');
const fixture=resolve(data,folder,id);
mkdirSync(fixture,{recursive:true});
for(const file of ['render.json','model.js'])copyFileSync(resolve(relativeDir(id),file),resolve(fixture,file));
const url='http://127.0.0.1:4196/';
const start=async()=>{
 const p=spawn(process.execPath,['server.mjs'],{windowsHide:true,env:{...process.env,FW_DATA:data,FW_FIXTURE:data,PORT:'4196'}});
 await once(p.stdout,'data');return p;
};
const stop=async p=>{const closed=once(p,'close');p.kill();await closed};
let server=await start();
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage();await page.goto(url);
 const press=()=>page.locator('article').first().locator('[data-rate="4"]').click();
 await press();await page.waitForFunction(()=>document.querySelector('#score').textContent.startsWith('1 /'));
 await stop(server);server=await start();await page.reload();
 await page.waitForSelector('article .lit');
 assert.equal(await page.locator('article .lit').count(),4);
 const out=await (await fetch(url+'api/ratings')).json();assert.equal(out.find(p=>p.id===id).rating,4);
 await page.locator('[data-filter=rated]').click();assert.equal(await page.locator('article').count(),1);
 await press();await page.waitForFunction(()=>document.querySelector('#score').textContent.startsWith('0 /'));
 const r=await fetch(url+'api/convert',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://untrusted.invalid'},body:JSON.stringify({id})});
 assert.equal(r.status,403);console.log('PASS rating, restart, export, filter, clear, cross-origin rejection');
}finally{await browser.close();await stop(server)}

