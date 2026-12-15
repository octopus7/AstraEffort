// First create the earned outpost using test-freeplay.mjs --showcase.
import {openBrowser,createPage} from './browser-shell.mjs';
import assert from 'node:assert/strict';
const browser=await openBrowser();
const {page,q,snap,action,click,check,load,playing}=await createPage(browser,1800,1100);
try{
  await load();
  await action('settings');await q('[data-option="quality"]').selectOption('high');
  await action('back','#popup');
  await action('operations');await action('archive');
  await q('#archivePicker').setInputFiles('.work/game/expanded-base.json');
  await action('confirmImport');
  await click('.op-4 [data-action="open"]');await playing();
  await page.waitForTimeout(800);
  assert.equal(await q('#shelf .card').count(),20);
  await snap('full-base');
  await click('[data-tab="train"]');assert.equal(await q('#shelf .card').count(),21);
  await snap('full-units');
  await page.keyboard.press('KeyQ');await page.waitForTimeout(300);
  await snap('full-army');
  await page.keyboard.press('KeyI');await snap('full-plan');
  assert.equal(await q('.planTile.known').count(),14);
  await click('[data-kind="airfield"].planTile');await action('planLocate');
  await page.waitForTimeout(1300);
  await snap('airfield');
  await page.keyboard.press('KeyI');
  await click('[data-kind="orb"].planTile');await action('planLocate');
  await page.waitForTimeout(1100);
  await q('#selection:not([hidden])').waitFor();
  assert.match(await q('#state').innerText(),/보호막 12m/);
  await snap('full-coverage');
  await click('[data-tab="build"]');await action('raid','#dock');
  await q('#warning [data-state="active"]').filter({hasText:/방어 훈련/}).waitFor();
  await page.keyboard.press('Space');await action('save','#popup');
  const persisted=await page.evaluate(()=>['warfare.defense.v1','warfare.save.v1.4'].map(key=>JSON.parse(localStorage.getItem(key)).payload.sim));
  assert.equal(persisted[0].drillActive,false);
  assert.equal(persisted[1].drillActive,true);
  assert(persisted.every(s=>s.tech===14&&s.won));
  check();console.log('PASS all 42 kinds in one active WebGL base');
} catch (e){await snap('full-failure');throw e;}
finally{await browser.close();}
