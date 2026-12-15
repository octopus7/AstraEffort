import {openBrowser,createPage} from './browser-shell.mjs';
import assert from 'node:assert/strict';
import {pauseMenu,successPanel,defeatPanel} from '../../src/game/menu.js';
import {Simulation} from '../../src/game/sim.js';
const browser=await openBrowser();
try {
  const {page,q,action,snap,check,load}=await createPage(browser);
  await load();
  await snap('title');
  await action('operations');await snap('ops');
  assert.equal(await q('.opCard').count(),4);
  assert.equal(await q('.opCard.locked').count(),3);
  await action('back','#popup');await action('settings');
  await snap('settings');
  for(const [w,h] of [[1280,720],[390,844],[844,390],[1024,768]]){
    await page.setViewportSize({width:w,height:h});
    await action('back','#popup');await snap('title-'+w);
    await action('operations');await snap('ops-'+w);
  }
  await action('back','#popup');
  await action('help');
  await snap('help');
  // Check natural layout for all result types, without scrolling or changing
  // progress. The campaign and touch suites separately earn these screens.
  const missions=[1,2,3,4].map(id=>new Simulation(id));
  const panels=[...missions.map(successPanel),pauseMenu(missions[3],{persistent:true}),defeatPanel(missions[3])];
  for(const [width,height] of [[568,320],[640,360],[740,360],[844,390],[915,412],[1366,768],[390,844]]){
    await page.setViewportSize({width,height});
    const visible=await page.evaluate(panels=>{
      const popup=document.getElementById('popup');
      return panels.map(html=>{
        popup.innerHTML=html;popup.scrollTop=0;
        const buttons=[...popup.querySelectorAll('button')];
        return buttons.length>0&&buttons.every(button=>{
          const r=button.getBoundingClientRect();
          return r.width>0&&r.height>0&&r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth;
        });
      });
    },panels);
    assert(visible.every(Boolean),'offscreen result or pause action at '+width+'x'+height);
  }
  console.log('PASS all pause, result and retry actions in seven viewport sizes');
  if(!process.argv.includes('--loose'))check();
} finally { await browser.close(); }
