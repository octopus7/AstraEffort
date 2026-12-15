import {openBrowser,createPage} from './browser-shell.mjs';
import {CameraRig} from '../../src/game/camera.js';
import {createMap} from '../../src/game/maps.js';
import {missions} from '../../src/game/rules.js';
import assert from 'node:assert/strict';

// Browser tests interact with the shipped game using its normal UI only.
const width=1280,height=720;
const browser=await openBrowser();
const {page,q,click,action,snap,check,load,playing}=await createPage(browser,width,height);
const press=k=>page.keyboard.press(k);
const wait=ms=>page.waitForTimeout(ms);
const waitDone=n=>q('.task.done').nth(n-1).waitFor({timeout:50000});
const target=async()=>{
  await press('KeyQ');await press('KeyF');await wait(1700);
  await page.mouse.click(width/2,height/2,{button:'right'});
};
const train=kind=>click('#dock [data-kind="'+kind+'"]');
try {
  await load();await action('launch');
  for(const id of [1,2,3,4]){
    const m=missions[id],map=createMap(id),rig=new CameraRig(map,width,height);
    const site=rig.project(map.suggested.x,map.suggested.z);
    console.log('starting',m.name);
    await playing();await wait(400);await snap('campaign-'+id);
    assert.match(await q('.opText').innerText(),new RegExp(m.name));
    assert(await q('#dock [data-kind="'+m.facility+'"]').isVisible());
    if(id<4)assert(await q('#dock [data-kind="'+missions[id+1].facility+'"]').count()===0);
    for(let i=0;i<3;i++) await action('speed','#hud');
    await click('#dock [data-kind="'+m.facility+'"]');
    await page.mouse.click(site.x,site.y);
    await waitDone(1);
    await snap('complete-'+id);
    if(id>1){
      await click('[data-tab="train"]');
      const kind=id===2?'scout':'tank';
      for(let n=0;n<(id===4?5:2);n++)await train(kind);
      await snap('training-'+id);
    }
    if(id<4) {
      await waitDone(2);
      await target();
      await wait(4300);
      await snap('capture-'+id);
      if(id===3) {
        await q('.task em').filter({hasText:'1/2'}).first().waitFor({timeout:40000});
        await target();await wait(7300);await snap('capture-3b');
      }
    } else {
      for(let wave=1;wave<=3;wave++) {
        await q('#warning [data-state="active"]').filter({hasText:wave+'차 방어'}).waitFor({timeout:65000});
        await press('KeyQ');
        await press('KeyF');
        await wait(900);
        await press('KeyX');
        await page.mouse.click(width/2,height/2);
        await wait(4500);await snap('defend-4'+wave);
        // Rejoin the remaining contacts if the wave splits at the strait.
        for(let i=0;i<7;i++) {
          if(await q('.results').isVisible() || !(await q('#warning [data-state="active"]').isVisible()))break;
          await press('KeyQ');await press('KeyF');await wait(800);
          if(await q('.results').isVisible())break;
          await press('KeyX');await page.mouse.click(width/2,height/2);await wait(4000);
        }
      }
    }
    await q('.results').waitFor({timeout:100000});
    await snap('won-'+id);check();
    if(id<4){await action('next','#popup');continue;}
    await action('back','#popup');await click('[data-tab="build"]');
    await action('research','#dock');
    await q('#dock [data-kind="silo"]').waitFor({state:'attached',timeout:26000});
    await snap('freeplay');
    await press('Space');await action('home','#popup');
    await action('operations','#titleScreen');await snap('opened-all');
    assert.equal(await q('.opCard.locked').count(),0);
    assert.equal(await q('.opDone').count(),4);
    assert.equal(await q('.opControls [data-action="fresh"]').count(),4);
  }
  check();console.log('PASS file:// 4 campaign missions + research + four playable saved outposts');
} catch(e){
  await snap('campaign-failure');
  console.log(await q('#hud').innerText().catch(()=>''));throw e;
} finally {await browser.close();}
