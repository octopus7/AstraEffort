// End-to-end local integration test. Use an isolated data root and an offline image fixture.
// Does not invoke the Codex service or touch a real conversion/ratings folder.
import {chromium} from 'playwright-core';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFileSync,writeFileSync,copyFileSync,mkdirSync,mkdtempSync,readdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
mkdirSync('.local',{recursive:true});
const id='97-castle',data=mkdtempSync(resolve('.local','queue-check-'));
const src=resolve('CodeOnly','Architecture',id),dest=join(data,'Architecture',id),mock=join(data,'fixture.js');
mkdirSync(dest,{recursive:true});
for(const file of ['render.json','model.js','preview.png'])copyFileSync(join(src,file),join(dest,file));
writeFileSync(mock,`import fs from 'node:fs';
import path from 'node:path';
const reply=process.argv[process.argv.indexOf('--output-last-message')+1];
const dir=path.join(process.env.CODEX_HOME,'generated_images');
fs.mkdirSync(dir,{recursive:true});
const result=path.join(dir,'test-only.png');
fs.writeFileSync(result,fs.readFileSync(path.join(process.env.CODEX_HOME,'Architecture/97-castle/preview.png')));
fs.writeFileSync(reply,result);`);
const env={...process.env,FW_DATA:data,FW_FIXTURE:data,PF_CODEX:mock,CODEX_HOME:data,PORT:'4197'};
const start=async()=>{const p=spawn(process.execPath,['server.mjs'],{env,windowsHide:true});p.stderr.pipe(process.stderr);await once(p.stdout,'data');return p};
const stop=async p=>{const closed=once(p,'close');p.kill();await closed};
const url='http://127.0.0.1:4197/';
let server=await start();
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage();
 page.on('pageerror',console.error);
 await page.goto(url);
 await page.fill('input[type=search]',id);
 await page.locator('.art').click();await page.waitForSelector('#canvas canvas');
 await page.locator('#actions .convert').click();
 await page.waitForSelector('#toggle:visible',{timeout:45000});
 await page.click('#toggle');await page.waitForSelector('#canvas canvas');
 const link=await page.locator('#download').getAttribute('href');
 const bytes=Buffer.from(await (await fetch(url+link.slice(1))).arrayBuffer());
 assert.equal(bytes.toString('ascii',0,4),'glTF');
 await page.close();await stop(server);server=await start();
 const cards=await (await fetch(url+'api/props')).json();
 assert.equal(cards.find(p=>p.id===id).job.stage,'done');
 assert.equal(readdirSync(join(dest,'GLB')).length,1);
 assert.deepEqual(readFileSync(join(src,'model.js')),readFileSync(join(dest,'model.js')));
 console.log('PASS isolated queue, conversion, viewer, download, restart, original integrity',bytes.length);
}finally{await browser.close();await stop(server)}

