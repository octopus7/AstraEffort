import assert from 'node:assert/strict';
import {openBrowser,createPage} from './browser-shell.mjs';

const browser=await openBrowser();
const {page,q,snap,action,check,load,playing}=await createPage(browser);
const press=k=>page.keyboard.press(k);
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('warfare.save.v1.1')).payload);
const party=state=>state.sim.entities.filter(u=>state.selected.includes(u.id));
try{
  await load();await action('launch');await playing();
  await press('KeyQ');await press('Control+2');
  await page.mouse.click(940,315,{button:'right'});
  await page.keyboard.down('Shift');
  await page.mouse.click(920,610,{button:'right'});
  await page.mouse.click(510,620,{button:'right'});
  await page.keyboard.up('Shift');
  await q('#state').getByText('명령 예약 +2').waitFor();
  await snap('route');
  await press('KeyC');await press('KeyC');
  await q('#notifications').getByText(/선택 부대 따라가기/).waitFor();
  await page.waitForTimeout(520);await snap('follow');
  await press('Space');await action('save','#popup');
  const checkpoint=await read(),units=party(checkpoint);
  assert.equal(units.length,2);
  for(const unit of units) {
    assert.ok(unit.waypoints.length>=1);
    assert.equal(unit.order.mode,'move');
  }
  assert.deepEqual(checkpoint.groups[0][1],checkpoint.selected);
  const cx=units.reduce((sum,u)=>sum+u.x,0)/units.length;
  const cz=units.reduce((sum,u)=>sum+u.z,0)/units.length;
  assert.ok(Math.hypot(cx-checkpoint.camera.x,cz-checkpoint.camera.z)<3.3,'camera follows selected units');
  await action('home','#popup');await page.reload();
  await action('launch');await playing();
  await q('#state').getByText(/명령 예약/).waitFor();
  await press('Digit2');await press('KeyZ');await press('Escape');
  await action('save','#popup');
  const stopped=await read();
  assert.deepEqual(stopped.selected,checkpoint.selected);
  for(const u of party(stopped)){
    assert.equal(u.waypoints.length,0);
    assert.equal(u.order,null);
  }
  check();
  console.log('PASS field orders, route preview, camera tracking, group, save, reload, stop');
}catch(e){await snap('field-failure');throw e;}
finally{await browser.close();}

