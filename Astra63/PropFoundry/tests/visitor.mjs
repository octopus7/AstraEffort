import {chromium} from 'playwright-core';
import {unzipSync} from 'three/addons/libs/fflate.module.js';
import {readFileSync,mkdirSync} from 'node:fs';
import {build} from 'esbuild';
import assert from 'node:assert/strict';

const local=process.argv.includes('local');
const files=local?null:unzipSync(readFileSync('PropFoundry-Cloudflare.zip'));
const root=local?'http://127.0.0.1:4178/':'https://showcase.test/';
const loader=await build({stdin:{contents:"import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';window.verify=async bytes=>{const {scene}=await new GLTFLoader().parseAsync(bytes,'');let n=0;scene.traverse(o=>{if(!o.isMesh)return;if(!o.material.map?.image?.width||!o.geometry.attributes.uv)throw Error('Missing map or UV');n+=o.geometry.index.count/3});return n}",resolveDir:process.cwd()},bundle:true,write:false});
mkdirSync('.local/visitor',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
 for(const [locale,lang] of [['ja-JP','ja'],['ko-KR','ko'],['fr-FR','en'],['en-US','en']]){
  const page=await browser.newPage({locale,viewport:{width:locale==='en-US'?1280:390,height:880}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
  if(!local)await page.route('**/*',r=>{
   const url=new URL(r.request().url()),file=url.pathname.slice(1)||'index.html';
   if(url.origin+'/'!==root||!files[file])return r.abort();
   return r.fulfill({contentType:({js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml'})[file.split('.').pop()],body:Buffer.from(files[file])});
  });
  await page.goto(root+'?q=F001');
  await page.waitForSelector('article canvas[data-drawn=yes]');
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
  assert.equal(await page.locator('h3').first().innerText(),({en:'Greatsword of Dawn',ja:'暁の大剣',ko:'여명의 대검'})[lang]);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const q=page.locator('input[type=search]');
  for(const s of ['여명의 대검','暁の大剣','Greatsword of Dawn']){
   await q.fill(s);assert.equal(await page.locator('article').count(),1);
  }
  await q.fill('');
  assert.equal(await page.locator('article').count(),1408);
  assert.equal(await page.locator('#export-glb').count(),local?0:1);
  if(lang!=='ko')assert(!/[가-힣]/.test(await page.locator('body').innerText().then(s=>s.replaceAll('한국어',''))));
  console.log(locale,lang,'OK');
  if(locale==='fr-FR'){
   await page.selectOption('#language','ja');await page.waitForSelector('html[lang=ja] article');
   await page.selectOption('#language','');await page.waitForSelector('html[lang=en] article');
  }
  if(!local&&['ja-JP','en-US'].includes(locale)){
   await page.addScriptTag({content:loader.outputFiles[0].text});
   for(const code of locale==='en-US'?['F513','I001','F019','F034','I652','F006','F017','F394']:['F001']){
    await q.fill(code);await page.locator('.art').first().click();
    await page.waitForSelector('#uv-preview:enabled');
    if(code==='I652')await page.click('#prop-state');
    if(code==='I652'){
     const first=page.waitForEvent('download');
     await page.click('#export-glb');
     const original=readFileSync(await (await first).path());
     assert.equal(original.toString('ascii',0,4),'glTF');
     await page.click('#prop-state');
     await page.click('#prop-state');
    }
    await page.click('#uv-preview');
    await page.waitForSelector('#uv-panel:not([hidden])',{timeout:30000});
    const triangles=Number((await page.locator('.uv-bar output').innerText()).split('·')[1].replace(/\D/g,''));
    await page.screenshot({path:'.local/visitor/'+code+'.png'});
    assert(await page.locator('.dock').isHidden());
    assert(await page.locator('.uv-bar').evaluate(el=>el.scrollWidth<=el.clientWidth));
    await page.click('.uv-bar button:last-child');await page.uncheck('.uv-bar input');
    const event=page.waitForEvent('download');
    await page.click('#export-glb');const download=await event;
    assert.equal(download.suggestedFilename(),code+'.glb');
    const bytes=readFileSync(await download.path());
    assert.equal(bytes.toString('ascii',0,4),'glTF');assert.equal(bytes.readUInt32LE(8),bytes.length);
    const json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
    assert(json.images?.length&&json.images.every(x=>x.bufferView!=null&&!x.uri));
    if(code==='F006')assert(json.images.length>=2);
    assert(json.materials.every(m=>m.pbrMetallicRoughness.baseColorTexture));
    const prim=json.meshes[0].primitives;
    assert(prim.every(p=>p.attributes.TEXCOORD_0!=null));
    if(code==='F513')assert(prim.every(p=>p.attributes._WINDWEIGHT!=null));
    const uv=json.accessors[prim[0].attributes.TEXCOORD_0];
    assert(uv.min.every(x=>x>=0)&&uv.max.every(x=>x<=1));
    assert.equal(await page.evaluate(async data=>window.verify(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer),bytes.toString('base64')),triangles);
    console.log(code,triangles,'triangles,',bytes.length,'bytes, reloaded');
    await page.click('#uv-preview');await page.keyboard.press('Escape');
   }
  }
  assert.deepEqual(errors,[]);await page.close();
 }
}finally{await browser.close()}
