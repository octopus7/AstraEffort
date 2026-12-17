// End-to-end WebGL / local file viewer checks using the actual delivery build.
import {chromium} from 'playwright-core';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
mkdirSync('.checks',{recursive:true});
const cases=JSON.parse(readFileSync('dist/cases.json','utf8'));
const quick=process.argv.includes('--quick');
const localized=process.argv.includes('--localized');
const output=quick||localized?'.checks/':'';
assert.equal(cases.length,18);
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const errors=[], network=[];
const result={started_at_utc:new Date().toISOString(),browser:browser.version(),cards:[]};
try{
 const p=await browser.newPage({viewport:{width:1440,height:640},reducedMotion:'reduce'});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
 p.setDefaultTimeout(60000);
 const requests=[];
 p.on('request',r=>{if(r.url().startsWith('file:'))requests.push(r.url())});
 await p.goto(pathToFileURL('index.html').href);
 assert.deepEqual(await p.locator('.card').evaluateAll(els=>els.map(el=>el.dataset.case)),['low','medium','high','xhigh','max','ultra']);
 assert.equal(await p.locator('html').getAttribute('lang'),'en');
 await p.waitForSelector('[data-case="high"][data-ready=true]');
 assert(!requests.some(url=>/extra\.js|\/local\/|\.glb$|\.png$/.test(url)));
 assert(!await p.locator('#filters').isVisible());
 await p.screenshot({path:'.checks/initial.png'});
 const extraBytes=cases.reduce((sum,c)=>sum+(c.localBytes||0),readFileSync('dist/extra.js').length);
 assert((await p.locator('#loadMore').textContent()).includes((extraBytes/1e6).toFixed(2)+' MB'));
 await p.locator('#loadMore').click();
 await p.waitForSelector('#filters:visible');
 assert.equal(await p.locator('.card').count(),18);
 assert.equal(requests.filter(url=>url.includes('/dist/local/')).length,12);
 assert.deepEqual(await p.locator('.card').evaluateAll(els=>els.map(el=>el.dataset.case)),cases.map(c=>c.id));
 result.optional_local_bytes=extraBytes;
 // Compare pixels of each live viewport, not the overlay and text.
 const sample=async start=>p.evaluate(start=>[...document.querySelectorAll('.card')].slice(start,start+3).map(card=>{
   const canvas=card.querySelector('canvas'),ctx=canvas.getContext('2d');
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
   const colors=new Set();let hash=2166136261;
   for(let i=0;i<pixels.length;i+=112){
     colors.add((pixels[i]<<16)+(pixels[i+1]<<8)+pixels[i+2]);
     hash=Math.imul(hash^pixels[i],16777619);
   }
   return {id:card.dataset.case,hash:hash>>>0,colors:colors.size};
 }),start);
 for(let start=0;start<18;start+=3){
   const card=p.locator('[data-index="'+start+'"]');
   if(start)await card.evaluate(el=>el.scrollIntoView({block:'center'}));
   await p.waitForFunction(i=>[0,1,2].every(n=>document.querySelector('[data-index="'+(i+n)+'"]').dataset.ready),start);
   const before=await sample(start);
   console.log(before);
   assert(!errors.length,errors.join('\n'));
   assert(before.every(v=>v.colors>120));
   if(!quick){
     assert.notEqual(before[0].hash,before[1].hash,'textured must differ visually');
     await p.locator('#spin').evaluate(b=>b.click());
     await p.waitForFunction(list=>list.every(({id,hash})=>{
       const canvas=document.querySelector('[data-case="'+id+'"] canvas');
       const a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
       let h=2166136261;
       for(let i=0;i<a.length;i+=112)h=Math.imul(h^a[i],16777619);
       return (h>>>0)!==hash;
     }),before);
     await p.evaluate(()=>{document.querySelector('#spin').click();document.querySelector('#reset').click()});
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
     for(let n=0;n<3;n++){
       const at=start+n;
       await p.locator('[data-index="'+at+'"]').click();
       await p.waitForFunction(()=>document.querySelector('#detail').open&&!document.querySelector('#progress').textContent&&document.querySelector('#big').width>310);
       assert.equal(await p.locator('#position').textContent(),String(at+1).padStart(2,'0')+' / 18');
       if(start===0&&n===1){
         await p.locator('#larger').click();
         await p.locator('#home').click();
         await p.locator('#facts .swatch').click();
         await p.waitForFunction(()=>document.querySelector('#image img').naturalWidth>500);
         await p.keyboard.press('Escape');
         await p.keyboard.press('ArrowRight');
         assert.equal(await p.locator('#position').textContent(),'03 / 18');
       }
       await p.keyboard.press('Escape');
       await p.waitForFunction(()=>!document.querySelector('#detail').open);
     }
   }
   result.cards.push(...before);
 }
 await p.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)});
 await p.screenshot({path:output+'Gallery.png',fullPage:true});
 for(const type of ['code','textured','glb','all']){
   await p.locator('nav [data-type="'+type+'"]').click();
   assert.equal(await p.locator('.card:visible').count(),type==='all'?18:6);
 }
 await p.locator('#reference').click();
 await p.waitForFunction(()=>document.querySelector('#image img').naturalWidth>500);
 await p.keyboard.press('Escape');
 await p.locator('#guide').click();
 assert.equal(await p.locator('#legend>div').count(),5);
 await p.keyboard.press('Escape');
 await p.setViewportSize({width:390,height:844});
 await p.waitForTimeout(250);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.locator('.card').first().click();
 await p.waitForFunction(()=>document.querySelector('#big').width>300&&!document.querySelector('#progress').textContent);
 assert(await p.evaluate(()=>document.querySelector('#detail').scrollWidth<=innerWidth));
 await p.keyboard.press('Escape');
 if(localized){
   await p.locator('#filters [data-type="textured"]').click();
   await p.evaluate(()=>{window.firstCanvas=document.querySelector('[data-case="textured/low"] canvas')});
   for(const [lang,heading,metric,guide] of [['ko','코드 + 텍스처','전체 토큰','측정 기준'],['ja','コード＋テクスチャ','合計トークン数','測定方法'],['en','Code + textures','Total tokens','Metrics']]){
     await p.locator('#languages a[lang="'+lang+'"]').click();
     await p.waitForSelector('html[lang="'+lang+'"]');
     assert.equal(await p.locator('#languages a[aria-current]').getAttribute('lang'),lang);
     assert.equal(await p.locator('.card:visible').count(),6);
     assert.equal(await p.locator('.card:visible .title').first().textContent(),heading);
     assert.equal(await p.locator('#help h2').textContent(),guide);
     assert(await p.evaluate(()=>window.firstCanvas===document.querySelector('[data-case="textured/low"] canvas')));
     await p.locator('.card:visible').first().click();
     const facts=await p.locator('#facts').textContent();
     assert(facts.includes(metric)&&!facts.includes('undefined'));
     await p.keyboard.press('Escape');
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
 }
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 result.finished_at_utc=new Date().toISOString();
 result.elapsed_seconds=(Date.parse(result.finished_at_utc)-Date.parse(result.started_at_utc))/1000;
 result.network_requests=network.length;result.errors=errors;
 result.checks=quick?['render','filters','mobile']:['render','per-card rotation','expand each model','zoom and reset','keyboard navigation','reference and atlas','filters','mobile','offline'];
 if(localized)result.checks.push('English default','한국어','日本語','language change preserves filter and canvas');
 result.checks.push('six code-only cards at launch','download size','12 optional files on demand');
 writeFileSync(output+'validation.json',JSON.stringify(result,null,2)+'\n');
 console.log('PASS',result.elapsed_seconds);
}finally{await browser.close()}
