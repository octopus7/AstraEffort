// Browser lifecycle regressions that cannot be covered by a pure profile test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openBrowser,createPage} from './browser-shell.mjs';
import {readArchive} from '../../src/game/archive.js';

const browser=await openBrowser();
const {page,q,snap,action,check,load,playing}=await createPage(browser,1152,720);
try{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Disabled by test','SecurityError');}});
  });
  await load();await action('launch');await playing();
  await q('#toast').filter({hasText:/브라우저 저장/}).waitFor();
  await action('quick-build');await page.keyboard.press('KeyR');await page.keyboard.press('Enter');
  await q('#selection:not([hidden])').waitFor();
  await q('#state').getByText(/건설/).waitFor();

  // The WebGL extension is supplied by Chromium. A real context reset should
  // resume the in-memory save with the same building, without persistent storage.
  const support=await page.evaluate(()=>{
    const canvas=document.getElementById('playfield'),gl=canvas.getContext('webgl2');
    const ext=gl.getExtension('WEBGL_lose_context');
    if(!ext)return false;
    canvas.addEventListener('webglcontextlost',()=>setTimeout(()=>ext.restoreContext(),650),{once:true});
    ext.loseContext();return true;
  });
  assert(support);
  await q('.pauseBox').waitFor();
  await q('#popup').waitFor({state:'hidden',timeout:25000});await playing();
  await q('.task.done').first().waitFor({timeout:30000});
  await snap('context-resume');
  await page.keyboard.press('Space');await action('home','#popup');
  await action('operations');await action('archive');
  const request=page.waitForEvent('download');await action('exportSave');
  const archive=readFileSync(await (await request).path(),'utf8');
  const data=readArchive(archive);
  assert.equal(data.slots.length,1);
  const site=data.slots[0].sim.entities.find(e=>e.kind==='refinery');
  assert.equal(site.build,1);assert.equal(site.yaw,Math.PI/2);
  await page.reload();await action('operations');await action('archive');
  assert.equal(await q('[data-action="exportSave"]').count(),0);
  await q('#archivePicker').setInputFiles({name:'outpost.json',mimeType:'application/json',buffer:Buffer.from(archive)});
  await action('confirmImport');await action('open','.op-1');await playing();
  await q('.task.done').first().waitFor();
  check();console.log('PASS disabled localStorage, GPU context loss, in-memory resume, file transfer');
}catch(e){await snap('runtime-failure');throw e;}
finally{await browser.close();}

