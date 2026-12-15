import {openBrowser,createPage} from './browser-shell.mjs';
import {Simulation} from '../../src/game/sim.js';
import {rules,dist} from '../../src/game/rules.js';
import {Profile} from '../../src/game/profile.js';
import {encodeArchive} from '../../src/game/archive.js';
import assert from 'node:assert/strict';

function demo(){
  const s=new Simulation(4),p=s.map.suggested,home=s.map.home;
  assert(s.place('radar',p.x,p.z).ok);
  for(let n=0;n<4;n++)assert(s.train('tank').ok);
  for(let i=0;i<3400&&!s.won;++i){
    if(i%40===0){
      const target=s.entities.filter(e=>e.team&&e.visible&&dist(e,home)<=27).sort((a,b)=>dist(a,home)-dist(b,home))[0];
      const ready=s.mine().filter(e=>!e.building&&rules[e.kind].damage&&e.status!=='attack');
      if(target&&ready.length)s.order(ready.map(e=>e.id),'attackMove',target.x,target.z,target.id);
    }
    s.tick();
  }
  assert(s.won);
  const profile=new Profile(null);
  for(let i=1;i<=4;i++)profile.complete(i);
  profile.save(4,{sim:s.snapshot(),camera:{...s.map.camera,height:32},speed:3});
  return encodeArchive(profile);
}

const browser=await openBrowser(),{page,q,click,action,check,snap,load,playing}=await createPage(browser,1440,900);
const card=kind=>click('.planTile[data-kind="'+kind+'"]');
try{
  await load();await action('launch');await playing();
  await page.keyboard.press('KeyI');
  await q('.plansBox').waitFor();
  assert.equal(await q('.planTile').count(),4);
  assert.match(await q('#planDetail h3').innerText(),/정제소/);await snap('plans-1');
  await card('factory');assert.equal(await q('[data-action="planBuild"]').count(),0);
  await snap('plans-preview');
  await page.setViewportSize({width:390,height:844});await snap('plans-mobile');
  await card('refinery');await action('planBuild');
  await q('#guide [data-action="rotate"]').waitFor();await page.keyboard.press('KeyR');
  await page.keyboard.press('Escape');await page.keyboard.press('Space');
  await action('home','#popup');await action('operations');
  await action('archive');
  await q('#archivePicker').setInputFiles({name:'four.json',mimeType:'application/json',buffer:Buffer.from(demo())});
  await action('confirmImport');await page.setViewportSize({width:1440,height:900});
  await click('.op-4 [data-action="open"]');await playing();
  await q('#objLabel').getByText('거점 확보').waitFor();
  await click('#planBook');await q('.plansBox.extended').waitFor();
  assert.equal(await q('.planTile').count(),14);
  await snap('plans-4');
  await card('helipad');await snap('plans-flight');
  assert.equal(await q('[data-action="planStudy"]').count(),0);
  await page.setViewportSize({width:390,height:844});await card('airfield');await snap('plans-mobile4');
  await page.setViewportSize({width:844,height:390});await card('silo');await snap('plans-landscape4');
  await page.setViewportSize({width:1440,height:900});
  await action('planStudy');
  await q('#dock [data-kind="silo"]').waitFor({timeout:50000});
  await snap('plans-unlocked');
  await page.keyboard.press('KeyI');await card('silo');
  await action('planBuild');
  await q('#guide [data-action="rotate"]').waitFor();
  await snap('plans-placing');check();console.log('PASS mission plans and post-defense research in mobile + desktop layouts');
} catch(e){await snap('plans-failure');throw e;}
finally{await browser.close();}
