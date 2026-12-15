import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {mkdirSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {catalog,buildings,units} from '../src/catalog.js';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome',args:['--use-angle=swiftshader']});
const output=process.env.TEST_OUTPUT||'.work';
mkdirSync(output,{recursive:true});
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text())}});
  page.on('requestfailed',r=>errors.push(r.url()));
  const get=s=>page.locator(s);
  const click=s=>get(s).click({timeout:4500});
  const raf=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  const snap=async(name)=>{await raf();await page.screenshot({path:output+'/'+name+'.png'})};
  await page.goto(pathToFileURL(process.cwd()+'/viewer.html').href);
  await get('#loading').waitFor({state:'hidden',timeout:5000});
  await snap('viewer');
  assert.equal(await get('h1').textContent(),'건설 본부');
  await click('#art');await snap('compare');await click('#close');
  const seek=async val=>{await get('#scrub').evaluate((elem,value)=>{elem.value=value;elem.dispatchEvent(new Event('input',{bubbles:true}))},val);await raf()};
  await seek(565);
  await snap('deployment');
  await click('[data-hex="#e63c49"]');await seek(1000);await snap('team');
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:6000}),click('#glb')]);
  assert.equal(download.suggestedFilename(),'hq-e63c49.glb');
  const data=readFileSync(await download.path());
  const gltf=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  let painted=0;
  gltf.scene.traverse(o=>{if(o.material?.name==='team'){assert.equal(o.material.color.getHexString(),'e63c49');painted++}});
  assert(painted>0&&gltf.animations.some(a=>a.name==='Build')&&gltf.animations.some(a=>a.name==='Active'));
  console.log('PASS custom red team GLB download, material and clips.');
  await click('[data-hex="#2354de"]');
  await click('#base');await snap('base');
  await click('#expansion');await snap('expansion');
  await click('#outpost');await snap('outpost');
  await click('#units');await click('[data-id=engineer]');await snap('engineer-view');
  await page.setViewportSize({width:390,height:844});await snap('mobile');
  await page.setViewportSize({width:1366,height:768});await click('#buildings');await click('[data-id=power]');await snap('power-view');
  if(!process.env.PARTIAL) {
    for(const [tab,ids] of [['buildings',buildings],['units',units]]){
      await click('#'+tab);
      assert.equal(await get('.card').count(),ids.length);
      for(const id of ids) {
        await click('[data-id='+id+']');
        await raf();
        assert.equal(await get('h1').textContent(),catalog.find(m=>m.id===id).ko);
        assert.equal(await get('#glb').getAttribute('href'),'public/models/'+id+'.glb');
        assert(existsSync('public/models/'+id+'.glb'));
        assert(await get('[data-id='+id+'] img').evaluate(i=>i.complete&&i.naturalWidth>0));
        if(tab==='buildings')await seek(410);
      }
    }
    await click('#buildings');await click('[data-id=hq]');
    await click('#replay');
    await page.waitForFunction(()=>Number(document.getElementById('scrub').value)>20&&Number(document.getElementById('scrub').value)<850);
    await click('#play');await seek(460);
    await click('#reverse');
    await page.waitForFunction(()=>Number(document.getElementById('scrub').value)<400);
    await click('#play');
    await click('#wire');await click('#overhead');await click('#fit');
    await click('#wire');await click('#grid');await click('#rotate');await click('#rotate');
    await click('#units');await click('[data-id=vtol]');await click('#motion');
    assert.equal(await get('#motion').textContent(),'대기');
    await click('#motion');
    await click('#play');
    console.log('PASS '+catalog.length+' model selections and downloads, all construction sliders, playback, reverse, modes.');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS offline WebGL, UI and captures');
}finally { await browser.close() }

