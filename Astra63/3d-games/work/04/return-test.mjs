import {openGame} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const dir='survey/'+process.argv[2]
await mkdir(dir)
const records={}
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
async function read(name){
  const q=await page.evaluate(()=>{
    const {p,rest,playing,crouched,travel,audio}=walkTest
    return {p,playing,crouched,travel,seated:!!rest.seated,anchor:rest.anchor,muted:audio.muted,audio:audio.ctx?.state,heading:document.getElementById('place').textContent,resume:document.getElementById('start').textContent}
  })
  records[name]=q
  console.log(name,q.p,q.crouched,q.muted,q.resume)
  return q
}
async function reload(){
  await page.reload()
  await page.waitForFunction(()=>window.walkTest?.frame>3)
}
async function play(){
  await page.click('#start')
  await page.waitForFunction(()=>walkTest.playing&&walkTest.audio.ctx?.state==='running')
}
try{
  await play()
  await page.keyboard.down('w')
  await page.waitForFunction(()=>walkTest.travel>2.142)
  await page.keyboard.up('w')
  await page.keyboard.press('c')
  await page.keyboard.press('m')
  await page.waitForFunction(()=>walkTest.p.y<.626)
  const from=await read('low')
  await reload()
  const r=await read('restored')
  assert(Math.abs(r.p.z-from.p.z)<1e-4&&r.muted&&!r.playing&&r.crouched&&!r.audio)
  await play()
  await page.keyboard.press('c')
  await page.waitForTimeout(650)
  // Use a known clear approach point. The sit and exit transitions use the actual game inputs.
  await page.evaluate(()=>{const s=walkTest.seats[0];Object.assign(walkTest.p,{x:s.x+s.fx*1.57,z:s.z+s.fz*1.57,yaw:Math.atan2(s.fx,s.fz),pitch:-.223})})
  await page.waitForFunction(()=>!document.querySelector('#sit').hidden)
  await page.keyboard.press('e')
  await page.waitForFunction(()=>walkTest.rest.seated&&!walkTest.rest.motion)
  const seated=await read('seated')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(260)
  await reload()
  const back=await read('standing')
  assert(!back.seated&&!back.crouched&&back.p.x===seated.anchor.x&&back.p.z===seated.anchor.z)
  await page.screenshot({path:dir+'/anchor.png'})
  await page.focus('#home')
  await page.keyboard.press('Enter')
  await page.waitForFunction(()=>walkTest.playing)
  const home=await read('entrance')
  assert(home.p.x===-.34&&home.p.z===16.07&&home.muted)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(260)
  for(const [name,value] of [['badJson','['],['blocked','[-10.5,-14.5,0,0,false]'],['outside','[0,-400,5,0,true]']]){
    await page.evaluate(value=>localStorage.setItem('astra:neon-walk:1:spot',value),value)
    await reload()
    const q=await read(name)
    assert(q.p.z===16.07&&q.resume==='Start walking'&&q.muted)
  }
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('storage disabled','SecurityError')}}))
  await reload()
  await play()
  await page.keyboard.press('m')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>walkTest.travel>1.14)
  await page.keyboard.up('w')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(320)
  const stopped=await read('noStorage')
  assert(!stopped.playing&&stopped.travel>1&&stopped.muted)
  await play()
  const keep=await read('memory')
  assert(keep.p.z===stopped.p.z&&keep.playing)
  assert.deepEqual(errors,[])
}finally{await writeFile(dir+'/checks.json',JSON.stringify({records,errors},null,2));await close()}
