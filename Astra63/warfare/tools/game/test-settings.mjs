import {openBrowser,createPage} from './browser-shell.mjs';
import assert from 'node:assert/strict';
import {CameraRig} from '../../src/game/camera.js';
import {createMap} from '../../src/game/maps.js';
const browser=await openBrowser(),{page,q,click,action,snap,load,playing,check}=await createPage(browser);
const pick=(side,hex)=>click('[data-paint="'+side+'"][data-color="'+hex+'"]');
const color=hex=>pick('teamColor',hex);
async function painted(count=1){
  await page.waitForFunction(n=>{
    const images=[...document.querySelectorAll('img[data-model]')].filter(i=>i.getClientRects().length);
    return images.length>=n&&images.every(i=>i.complete&&i.naturalWidth&&i.src.startsWith('data:image'));
  },count);
}
try {
  await load();
  await action('settings');
  await color('#e63c49');
  await pick('enemyColor','#118875');
  await q('[data-option="quality"]').selectOption('high');
  await action('back','#popup');
  await action('operations');await painted(4);await snap('ops-red');
  await action('back','#popup');
  await click('[data-viewer]');await painted(21);
  assert.equal(await q('#color').inputValue(),'#e63c49');
  await click('[data-hex="#08a889"]');await painted(21);
  await click('#units');await painted(21);
  await snap('viewer-teal');
  await click('a.identity');await action('launch');
  await playing();await painted(2);await snap('teal-start');
  await page.keyboard.press('Space');await action('settings','#popup');
  assert.equal(await q('[data-paint="teamColor"][aria-pressed="true"]').count(),0);
  assert.equal(await q('[data-option="teamColor"]').inputValue(),'#08a889');
  for (const level of ['low','medium','auto','high'])await q('[data-option="quality"]').selectOption(level);
  await color('#9843e2');await pick('enemyColor','auto');
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  await page.waitForTimeout(450);await painted(2);await snap('purple-start');
  const map=createMap(1),rig=new CameraRig(map,1440,900);
  const worker=map.spawns.find(s=>s.kind==='harvester');
  const point=rig.project(worker.x,worker.z,1);
  await page.mouse.click(point.x,point.y);
  await page.keyboard.press('KeyG');
  await q('#state').getByText(/사수/).waitFor();
  await click('#dock [data-kind="refinery"]');
  const p=rig.project(map.suggested.x,map.suggested.z);
  await page.mouse.click(p.x,p.y);
  for(let n=0;n<3;n++)await action('speed','#hud');
  await q('[data-action="resume-ore"]:visible').first().waitFor({timeout:40000});
  await snap('paused-ore');await click('[data-action="resume-ore"]:visible');
  await q('.task.done').nth(1).waitFor({timeout:45000});
  await snap('resumed-ore');
  await page.keyboard.press('Escape');await action('settings','#popup');
  await color('#2354de');
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#hud img[data-model]')).every(el=>el.src.includes('public/thumbs/')));
  check();console.log('PASS viewer/game faction paints, quality changes, automatic mining recovery');
} catch(e){await snap('settings-failure');throw e;}
finally{await browser.close();}

