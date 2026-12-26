import {chromium} from 'playwright-core';
import {unzipSync} from 'three/addons/libs/fflate.module.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const local=process.argv.includes('local'),archive=process.argv.includes('--release-1152');
assert(!(local&&archive),'Use local for the live catalog or --release-1152 for the fixed ZIP.');
const edition=local?'local':archive?'public-1152':'public';
const stem=archive?'Archive/PropFoundry-1152':'PropFoundry';
const files=local?{}:unzipSync(fs.readFileSync(stem+'-Cloudflare.zip'));
const catalog=JSON.parse(fs.readFileSync(archive?stem+'.json':'catalog.json'));
fs.mkdirSync('.local',{recursive:true});
assert(!Object.keys(files).some(k=>/\.(glb|png|jpe?g)$/.test(k)));
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1340,height:940}});
 const errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))});
 page.on('request',req=>requests.push(req.url()));
 if(!local)await page.route('**/*',route=>{
  const k=new URL(route.request().url()).pathname.slice(1)||'index.html';
  if(!files[k])return route.fulfill({status:404,body:'missing'});
  return route.fulfill({contentType:({'js':'text/javascript','css':'text/css','html':'text/html','svg':'image/svg+xml'})[k.split('.').pop()],body:Buffer.from(files[k])})
 });
 await page.goto(local?'http://127.0.0.1:4178/':'https://showcase.test/');
 await page.waitForSelector('article');
 assert.equal(await page.locator('article').count(),catalog.length);
 const waitForCards=min=>page.waitForFunction(n=>{
  const visible=[...document.querySelectorAll('article canvas')].filter(c=>c.getBoundingClientRect().top<innerHeight);
  return visible.length>=n&&visible.every(c=>c.dataset.drawn==='yes');
 },min,{timeout:90000});
 await waitForCards(10);
 await page.screenshot({path:'.local/'+edition+'.png'});
 console.log('Initially drawn:',await page.locator('[data-drawn=yes]').count(), 'requests',requests.length);
 assert(!requests.some(x=>x.includes('preview.png')));
 if(archive){
  const modelRequests=requests.filter(x=>x.includes('/assets/models-'));
  assert.equal(modelRequests.length,1);
  assert(modelRequests[0].includes('/models-0-'));
  console.log('First viewport model requests:',modelRequests.length);
 }
 if(!local)assert.equal(await page.locator('.stars,.convert,[data-convert]').count(),0);
 await page.locator('.art').first().click();
 await page.waitForSelector('#canvas canvas');await page.keyboard.press('ArrowRight');
 await page.waitForSelector('#canvas canvas');await page.keyboard.press('Escape');
 const query=page.locator('input[type=search]');
 await query.fill('여명의');assert.equal(await page.locator('article').count(),1);
 await query.fill('');
 for(const theme of ['Fantasy','Industrial',...(archive?[]:['Modern']),'Shared','All']){
  await page.locator('[data-theme='+theme+']').click();
  assert.equal(await page.locator('article').count(),catalog.filter(p=>theme==='All'||p.theme===theme||(theme!=='Modern'&&p.theme==='Shared')).length);
  if(['Fantasy','Industrial','Modern'].includes(theme)){
   await page.locator('#shared').uncheck();
   assert.equal(await page.locator('article').count(),catalog.filter(p=>p.theme===theme).length);
   await page.locator('#shared').check();
   assert.equal(await page.locator('article').count(),catalog.filter(p=>p.theme===theme||p.theme==='Shared').length);
  }
 }
 await page.locator('[data-group=Vegetation]').click();
 assert.equal(await page.locator('article').count(),catalog.filter(p=>p.folder==='Vegetation').length);
 await page.locator('#source').selectOption('Flora');
 assert.equal(await page.locator('article').count(),128);
 await page.locator('#source').selectOption('');
 await page.locator('[data-group=""]').click();
 await page.setViewportSize({width:390,height:840});
 await waitForCards(4);
 await page.screenshot({path:'.local/'+edition+'-mobile.png'});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(!local&&process.argv.includes('--all')){
   await page.setViewportSize({width:1600,height:1160});
   const n=await page.locator('article').count();
   for(let i=0;i<n;i+=12){
     await page.locator('article').nth(i).evaluate(el=>el.scrollIntoView({block:'start'}));
     await page.waitForFunction(([i,n])=>Array.from(document.querySelectorAll('article canvas')).slice(i,Math.min(i+12,n)).every(c=>c.dataset.drawn==='yes'),[i,n],{timeout:90000});
     if(i%96===84||i+12>=n)console.log(Math.min(i+12,n),'checked');
   }
 }
 console.log('Errors',errors.slice(0,8));assert.deepEqual(errors,[]);
}finally{await browser.close()}
