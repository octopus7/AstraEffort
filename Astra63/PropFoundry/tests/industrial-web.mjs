// Verify both collections in the ZIP without using the local server or any third-party resources.
import {chromium} from 'playwright-core';
import {unzipSync} from 'three/addons/libs/fflate.module.js';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const local=process.argv.includes('local');
const zip=local?null:unzipSync(readFileSync(process.env.PF_ARCHIVE||'PropFoundry-Cloudflare.zip'));
const base=local?'http://127.0.0.1:4178/':'https://assets.test/';
const catalog=JSON.parse(readFileSync('catalog.json'));
const range=(a,b)=>catalog.filter(p=>p.source==='Industrial'&&+p.code.slice(1)>=a&&+p.code.slice(1)<=b);
const mandatory=[641,644,649,652,653,657,658,659,660,666,667,671,672,674,675,676];
const dest='.local/industrial/'+(local?'local':'public');
mkdirSync('.local/industrial',{recursive:true});
if(zip){
 assert(Object.keys(zip).length<=1000);
 assert(Object.values(zip).every(x=>x.byteLength<=25*1024*1024));
 assert(!Object.keys(zip).some(k=>/\.(glb|png|jpe?g|mjs|webp)$/.test(k)));
}
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
const errors=[],seen=new Set(),requests=[],states=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:1120}});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
 page.on('request',r=>requests.push(r.url()));
 if(!local)await page.route('**/*',route=>{
  const u=new URL(route.request().url()),k=u.pathname.slice(1)||'index.html';
  if(u.origin!=='https://assets.test'||!zip[k]){errors.push(u.href);return route.fulfill({status:404,body:'missing'})}
  return route.fulfill({contentType:({js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml'})[k.split('.').pop()],body:Buffer.from(zip[k])})
 });
 const waitVisible=()=>page.waitForFunction(()=>[...document.querySelectorAll('article canvas')].every(c=>{
  const b=c.getBoundingClientRect();return b.top>=innerHeight||b.bottom<=0||!b.width||c.dataset.drawn==='yes';
 }),null,{timeout:90000});
 await page.goto(base+'?source=Buildings');
 await page.waitForSelector('article canvas');
 const source=page.locator('#source');
 const search=page.locator('input[type=search]');
 assert.equal(await source.inputValue(),'Buildings');
 if(!local)assert.equal(await page.locator('.stars,.convert,#toggle,#download').count(),0);
 else assert.equal(await page.locator('.stars').count(),128);
 for(const [name,a,b] of [['Buildings',513,640],['OpenWorld',641,768]]){
  await source.selectOption(name);await page.evaluate(()=>window.scrollTo(0,0));
  await page.waitForFunction(()=>document.querySelectorAll('article canvas').length===128);
  await waitVisible();
  const ids=await page.locator('article canvas').evaluateAll(cs=>cs.map(c=>c.dataset.prop));
  assert.deepEqual(new Set(ids),new Set(range(a,b).map(p=>p.id)));
  assert.equal(await page.locator('article').count(),128);
  assert(await page.locator('[data-drawn=yes]').count()<50);
  await page.screenshot({path:dest+'-'+name+'.png'});
  if(!local)for(let i=0;i<128;i+=10){
   await page.locator('article').nth(i).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await page.waitForFunction(i=>Array.from(document.querySelectorAll('article canvas')).slice(i,i+10).every(c=>c.dataset.drawn),i,{timeout:90000});
   const data=await page.evaluate(i=>Array.from(document.querySelectorAll('article canvas')).slice(i,i+10).map(c=>{
    let solid=0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    for(let j=3;j<d.length;j+=4)if(d[j]>80)solid++;
    return [c.dataset.prop,c.dataset.drawn,solid]
   }),i);
   for(const [id,status,px] of data){assert(status==='yes'&&px>60,id+' empty');seen.add(id)}
   if(i%40===0)console.log('Checked',seen.size);
  }
 }
 if(!local)assert.equal(seen.size,256);
 await page.evaluate(()=>window.scrollTo(0,0));
 for(const n of local?[652,676]:mandatory){
  await search.fill('I'+n);
  assert.equal(await page.locator('article').count(),1);
  await page.locator('article .art').click();
  const btn=page.locator('#prop-state');
  await btn.waitFor();
  assert.equal(await page.locator('#num').textContent(),'I'+n);
  const snap=async()=>{
   const c=page.locator('#canvas canvas');
   await c.waitFor();
   return c.screenshot({animations:'disabled',style:'.dock {visibility:hidden!important}'});
  };
  const before=await snap();
  await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true');
  const after=await snap();
  if(!local&&[652,674,676].includes(n)){
   writeFileSync(dest+'-I'+n+'-default.png',before);
   writeFileSync(dest+'-I'+n+'-active.png',after);
  }
  assert(!before.equals(after),'No visible state change I'+n);
  await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'false');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#canvas canvas',{state:'detached'});
  states.push(n);
 }
 await search.fill('');await source.selectOption('Expansion');assert.equal(await page.locator('article').count(),256);
 await source.selectOption('Industrial');assert.equal(await page.locator('article').count(),catalog.filter(p=>p.source==='Industrial').length);
 await source.selectOption('');assert.equal(await page.locator('article').count(),catalog.length);
 await source.selectOption('OpenWorld');await page.setViewportSize({width:390,height:844});
 await page.waitForSelector('article canvas[data-drawn=yes]');await waitVisible();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:dest+'-mobile.png'});
 assert(!requests.some(x=>x.includes('preview.png')));
 assert.deepEqual(errors,[]);console.log('Passed',seen.size,'states',states.length);
}finally{
 writeFileSync(dest+'-verify.json',JSON.stringify({total:catalog.length,seen:[...seen],states,errors,requests:requests.length},null,2));
 await browser.close()
}
