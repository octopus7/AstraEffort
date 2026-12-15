import assert from 'node:assert/strict';
import {openBrowser,createPage} from './browser-shell.mjs';
import {Simulation} from '../../src/game/sim.js';
import {Profile} from '../../src/game/profile.js';
import {encodeArchive} from '../../src/game/archive.js';

// Use normal simulation rules to reach a loss. Save shortly before the HQ falls,
// together with the most recent dispatch checkpoint from the same playthrough.
function beforeLoss() {
  const s=new Simulation(4),p=new Profile(null),site=s.map.suggested;
  for(let i=1;i<=3;i++)p.complete(i);
  assert(s.place('radar',site.x,site.z).ok);
  const snapshot=()=>({sim:s.snapshot(),camera:{...s.map.home,height:34},speed:1});
  const last=[];
  for(let i=0;i<9000&&!s.lost&&!s.won;i++){
    s.tick();
    if(s.events.some(e=>e.type==='checkpoint'))assert(p.checkpoint(snapshot()));
    if(!s.lost&&s.wave===3&&s.steps%20===0){
      last.push(snapshot());if(last.length>4)last.shift();
    }
    s.events.length=0;
  }
  assert(s.lost);assert.equal(last.length,4);
  assert(p.save(4,last[0]));
  const previous=p.recover().sim;
  assert.equal(previous.cleared,2);assert(previous.waveAt>previous.time);
  return {archive:encodeArchive(p),previous};
}

const {archive,previous}=beforeLoss();
const browser=await openBrowser();
const {page,q,click,action,snap,check,load,playing}=await createPage(browser,1280,720);
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('warfare.save.v1.4')).payload.sim);
try{
  await load();await action('operations');await action('archive');
  await q('#archivePicker').setInputFiles({name:'defense.json',mimeType:'application/json',buffer:Buffer.from(archive)});
  await action('confirmImport');await click('.op-4 [data-action="open"]');await playing();
  await q('[data-action="retrySave"]').waitFor({timeout:35000});await snap('loss');
  assert.equal((await state()).lost,false);
  await action('retrySave');await playing();
  await q('#warning [data-state="approach"]').waitFor();
  await snap('recovered');
  const saved=await state();
  assert.equal(saved.wave,2);assert.equal(saved.cleared,2);
  assert.equal(saved.waveAt,previous.waveAt);
  assert(saved.time<previous.waveAt);
  assert.equal(saved.entities.find(e=>e.kind==='hq').hp,previous.entities.find(e=>e.kind==='hq').hp);
  await page.keyboard.press('Space');await action('save','#popup');await action('home','#popup');
  await page.reload();await action('launch');await playing();
  await q('#warning [data-state="approach"]').waitFor();
  assert.equal((await state()).wave,2);
  check();console.log('PASS actual loss, preserved save, pre-wave checkpoint, recovery and relaunch');
}catch(e){await snap('recovery-failure');throw e;}
finally{await browser.close();}

