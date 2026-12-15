import assert from 'node:assert/strict';
import {openBrowser,createPage,out} from './browser-shell.mjs';
import {CameraRig} from '../../src/game/camera.js';
import {createMap} from '../../src/game/maps.js';

const browser=await openBrowser();
try {
  const w=390,h=844;
  const {page,q,snap,check,load,playing}=await createPage(browser,w,h,
    {isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const tap=s=>q(s).first().tap();
  const wait=n=>page.waitForTimeout(n);
  await load();await snap('touch-title');
  await tap('[data-action="operations"]');await snap('touch-missions');await tap('#popup [data-action="back"]');
  await tap('[data-action="launch"]');await playing();await snap('touch-start');
  await tap('[data-action="quick-build"]');
  await q('[data-action="finish-placement"]').waitFor({state:'visible'});
  await snap('touch-choice');
  const map=createMap(1),rig=new CameraRig(map,w,h);
  const point=rig.project(map.suggested.x,map.suggested.z);
  await page.touchscreen.tap(point.x,point.y);
  await tap('[data-action="finish-placement"]');
  await snap('touch-build');
  await q('#selection:not([hidden])').waitFor();
  for(let i=0;i<3;i++)await tap('#rate');
  await q('.task.done').nth(1).waitFor({timeout:26000});await snap('touch-mine');
  await tap('#stepHint [data-action="select-team"]');
  await tap('#stepHint [data-action="goal"]');await wait(1300);
  await snap('touch-target');
  await page.touchscreen.tap(w/2,h/2);
  await wait(3500);await snap('touch-arrive');
  await q('.results').waitFor({timeout:40000});await snap('touch-win');
  await tap('.results [data-action="next"]');await playing();
  await page.setViewportSize({width:844,height:390});
  await wait(500);await snap('touch-wide');
  await tap('#hud [data-kind="barracks"]');
  await tap('[data-action="rotate"]');await snap('touch-wide-rotate');
  await tap('[data-action="finish-placement"]');await wait(500);await snap('touch-wide-building');
  await q('.task.done').first().waitFor({timeout:17000});
  await snap('touch-wide-training');
  assert.equal(await q('#hud .card[data-kind="scout"]').count(),1);
  await tap('#hud .card[data-kind="scout"]');
  await tap('#hud .card[data-kind="scout"]');
  await q('.task.done').nth(1).waitFor({timeout:17000});
  await snap('touch-wide-squad');
  await tap('#hud [data-action="pause"]');await tap('#popup [data-action="save"]');
  const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('warfare.save.v1.2')));
  const building=persisted.payload.sim.entities.find(e=>e.kind==='barracks'&&!e.team);
  assert.equal(building.yaw,Math.PI/2);assert.equal(building.w,5);
  check(); console.log('PASS touch, first operation, resize, second operation training');
  if(process.argv.includes('--all')){
    await tap('#popup [data-action="back"]');
    const speedUp=async()=>{for(let i=0;i<3;i++)await tap('#rate');};
    const toTarget=async()=>{
      if(await q('#stepHint [data-action="select-team"]').isVisible())
        await tap('#stepHint [data-action="select-team"]');
      await tap('#stepHint [data-action="goal"]');await wait(1250);
      await page.touchscreen.tap(422,195);
    };
    const next=async()=>{
      await q('.results').waitFor({timeout:50000});
      const button=await q('.results [data-action="next"]').boundingBox();
      assert(button&&button.y+button.height<=390,'next button is on screen');
      await tap('.results [data-action="next"]');await playing();
    };
    const build=async kind=>{
      await tap('#dock [data-kind="'+kind+'"]');
      await tap('[data-action="finish-placement"]');
      await q('.task.done').first().waitFor({timeout:22000});
    };
    await speedUp();await toTarget();await next();
    await speedUp();await build('factory');
    for(let i=0;i<2;i++)await tap('#dock [data-kind="tank"]');
    await q('.task.done').nth(1).waitFor({timeout:22000});await snap('touch-mesa');
    await toTarget();
    await q('.task em').filter({hasText:'1/2'}).first().waitFor({timeout:45000});
    await toTarget();await next();
    await speedUp();await build('radar');
    await tap('#dock [data-tab="train"]');
    for(let i=0;i<5;i++)await tap('#dock [data-kind="tank"]');
    const contact=q('#warning [data-state="active"]');
    // The last opponent can fall while Playwright prepares to tap.
    const duringWave=async selector=>{
      try{await q(selector).first().tap({timeout:2600});return true;}
      catch(e){
        if(await q('.results').isVisible()||!await contact.isVisible())return false;
        throw e;
      }
    };
    for(let wave=1;wave<=3;wave++) {
      await contact.filter({hasText:wave+'차 방어'}).waitFor({timeout:80000});
      for(let i=0;i<8;i++) {
        if(await q('.results').isVisible()||!await contact.isVisible())break;
        if(!await duringWave('#hud [data-action="armies"]'))break;
        if(!await duringWave('#warning [data-state="active"]'))break;
        await wait(850);
        if(await q('.results').isVisible())break;
        if(!await duringWave('#selection [data-mode="attackMove"]'))break;
        await page.touchscreen.tap(422,195);
        if(!i)await snap('touch-strait-'+wave);
        await wait(3600);
      }
    }
    await q('.results').waitFor({timeout:60000});
    await snap('touch-secured');
    const resume=await q('.results .footActions [data-action="back"]').boundingBox();
    assert(resume&&resume.y+resume.height<=390,'continue button is on screen');
    await tap('.results .footActions [data-action="back"]');
    await tap('#dock [data-action="research"]');
    await q('#dock [data-kind="silo"]').waitFor({state:'attached',timeout:25000});
    await tap('#hud [data-action="pause"]');await snap('touch-pause');
    const menu=await q('.pauseBox').boundingBox();
    assert(menu&&menu.y+menu.height<=390,'pause actions are on screen');
    await tap('#popup [data-action="photo"]');
    await q('#photoUI').waitFor();await snap('touch-photo');
    await tap('[data-action="photoEnd"]');
    await tap('#hud [data-action="pause"]');await tap('#popup [data-action="home"]');
    await tap('[data-action="operations"]');
    assert.equal(await q('.opDone').count(),4);
    check();console.log('PASS touch-only campaign, three waves, research, photo mode, four saves');
  }
}catch(e){
  const page=browser.contexts()[0]?.pages()[0];
  if(page)await page.screenshot({path:out+'/touch-failure.png'});
  throw e;
}finally{await browser.close();}
