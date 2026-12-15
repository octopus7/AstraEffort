import {openGame,status} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const folder=process.argv[2]||'.cache'
const evidence=[]
for(const [route,point] of [['bridge','mill'],['ford','morning']]){
 const {s:snapshot}=JSON.parse(fs.readFileSync('evidence/01/'+route+'-run.json')).events.find(e=>e.name===point)
 // First delivery persisted these three transient fields as stopped at checkpoints.
 const save={...snapshot,speed:0,turn:0,call:false}
 const {page:p,errors,close}=await openGame({save})
 try{
   const after=await status(p)
   for(const field of ['ink','law','proof','phase','ending','tracks','cloth','mounted','route'])assert.equal(after.s[field],save[field],field)
   assert.ok(Math.hypot(after.s.x-save.x,after.s.z-save.z)<.03)
   if(point==='mill'){
    await p.keyboard.press('e')
    await p.waitForTimeout(1490)
    assert.equal((await status(p)).ui.talk,'proof')
    await p.screenshot({path:folder+'/toby.jpg',quality:90})
    await p.keyboard.press('Escape')
   }else{
    await p.keyboard.press('Escape')
    await p.locator('#volume').fill('0.36')
    await p.locator('#sens').fill('1.5')
    await p.locator('#reset').click();await p.locator('#reset').click()
    await p.waitForFunction(()=>mercy.state.phase==='search'&&!mercy.state.ending)
    await p.mouse.move(463,341);await p.mouse.down();await p.mouse.move(655,341);await p.mouse.up()
    await p.mouse.wheel(0,180)
    await p.waitForTimeout(420)
    const view=await status(p);assert.ok(view.zoom>1&&view.yaw>1.5)
    await p.screenshot({path:folder+'/horse.jpg',quality:90})
    await p.keyboard.press('f');await p.waitForFunction(()=>!mercy.ui.climb)
    await p.keyboard.down('w');await p.waitForFunction(()=>mercy.state.travel>=4.5)
    await p.keyboard.up('w');await p.keyboard.press('h')
    await p.waitForFunction(()=>Math.hypot(mercy.state.horseX-mercy.state.x,mercy.state.horseZ-mercy.state.z)<2.8)
    await p.keyboard.press('f')
    await p.waitForFunction(()=>mercy.state.mounted&&!mercy.ui.climb)
    await p.keyboard.down('c');await p.keyboard.down('w')
    await p.waitForTimeout(1300)
    const slow=(await status(p)).s.speed
    await p.keyboard.up('c');await p.keyboard.down('x');await p.waitForTimeout(1200)
    const trot=(await status(p)).s.speed
    await p.keyboard.up('x');await p.keyboard.down('Shift');await p.waitForTimeout(1800)
    const fast=(await status(p)).s.speed
    await p.keyboard.up('Shift');await p.keyboard.up('w')
    console.log({slow,trot,fast})
    assert.ok(slow>0&&fast>trot&&trot>slow)
    evidence.push({slow,trot,fast})
   }
   assert.deepEqual(errors,[])
   evidence.push({route,point,save,after,errors})
   console.log(route,point,'OK')
 }finally{await close()}
}
fs.writeFileSync(folder+'/compatibility.json',JSON.stringify(evidence,null,2))
