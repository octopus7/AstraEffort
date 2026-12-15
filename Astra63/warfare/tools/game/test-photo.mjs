import {openBrowser,createPage,out} from './browser-shell.mjs';
import {CameraRig} from '../../src/game/camera.js';
import {createMap} from '../../src/game/maps.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const browser=await openBrowser();
const {page,q,action,load,snap,playing,click,check}=await createPage(browser,1280,720);
const key=code=>page.keyboard.press(code);
const drag=async(x,y,u,v,button='left')=>{
  await page.mouse.move(x,y);
  await page.mouse.down({button});
  await page.mouse.move(u,v,{steps:10});
  await page.mouse.up({button});
};
async function photo(name){
  await page.waitForTimeout(240);
  const downloaded=page.waitForEvent('download',{timeout:36000});
  await action('photoSave');
  const image=await downloaded;
  const path=out+'/photo-'+name+'.png';
  await image.saveAs(path);
  const bytes=readFileSync(path);
  assert.equal(bytes.toString('ascii',1,4),'PNG');
  assert.equal(bytes.readUInt32BE(16),2560);
  assert.equal(bytes.readUInt32BE(20),1440);
  assert(bytes.length>200000);
  console.log(name,bytes.length,'bytes');
}
try {
  await load();await action('settings');
  await q('[data-option="quality"]').selectOption('high');
  await action('back','#popup');await action('launch');await playing();
  const map=createMap(1),cam=new CameraRig(map,1280,720);
  const {x,y}=cam.project(map.home.x,map.home.z,1.5);
  await page.mouse.click(x,y);
  await q('#selection:not([hidden])').waitFor();
  await key('KeyV');await q('#photoUI').waitFor();
  const elapsed=await q('#elapsed').textContent();
  await snap('photo-controls');
  await drag(674,412,552,360);
  await photo('hq');
  await drag(500,352,639,323,'right');await action('photoPlus');
  await snap('photo-turn');await action('photoReset');await snap('photo-reset');
  assert.equal(await q('#elapsed').textContent(),elapsed);
  await key('Escape');await q('#photoUI').waitFor({state:'hidden'});
  await snap('photo-back');
  await key('Space');await action('home','#popup');
  await action('operations');await action('archive');
  await q('#archivePicker').setInputFiles('.work/game/expanded-base.json');
  await action('confirmImport');await click('.op-4 [data-action="open"]');await playing();
  await key('Space');await action('photo');
  await q('#photoUI').waitFor();
  await photo('island');
  await drag(616,456,786,421);await photo('strait');
  await action('photoEnd');
  await key('KeyI');await click('[data-kind="orb"].planTile');await action('planLocate');
  await key('KeyV');await drag(870,366,803,357);await photo('orb');
  await action('photoEnd');await q('#selection:not([hidden])').waitFor();
  check();console.log('PASS photo mode on both keyboard and pause menu, orbit, zoom, restore, PNG exports');
}catch(e){await snap('photo-failure');throw e;}
finally{await browser.close();}
