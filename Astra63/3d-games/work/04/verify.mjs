import { openGame } from './browser.mjs'
import { mkdir, writeFile, readdir, stat } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

const round = Number(process.argv[2] || 0)
const suffix=round?String(round).padStart(3,'0'):(process.argv[3]||'test')
const results={at:new Date().toISOString(),viewport:[1280,720]}
const {page,errors,close}=await openGame()
let scene
async function observe(){
  return page.evaluate(()=>{
    const {p,audio,travel,frame,playing}=walkTest
    let gain=0,zone='',pan=0
    for(let a of audio.zones)if(a.level>gain){gain=a.level;zone=a.type;pan=a.pan.pan.value}
    let rms=0
    if(window.meter){
      const a=new Float32Array(meter.fftSize)
      meter.getFloatTimeDomainData(a)
      rms=Math.sqrt(a.reduce((v,x)=>v+x*x,0)/a.length)
    }
    return {p:{...p},travel,frame,playing,steps:audio.count,ctx:audio.ctx?.state||'none',muted:audio.muted,rms,zone,gain,pan,locked:!!document.pointerLockElement}
  })
}
try{
  results.initial=await observe()
  assert.equal(results.initial.ctx,'none')
  const menu=await page.screenshot()
  if(!round)await writeFile('menu.png',menu)
  if(round)results.menuHash=createHash('sha256').update(menu).digest('hex')
  const saveMenu=round&&process.argv.includes('--menu')
  if(saveMenu)await mkdir('menus',{recursive:true})
  if(saveMenu&&!await stat('menus/'+suffix+'.png').catch(()=>null))await writeFile('menus/'+suffix+'.png',menu,{flag:'wx'})
  await page.click('#start')
  await page.evaluate(()=>{
    window.meter=walkTest.audio.ctx.createAnalyser()
    meter.fftSize=4096
    walkTest.audio.master.connect(meter)
  })
  await page.waitForTimeout(540)
  results.start=await observe()
  results.zones=await page.evaluate(()=>walkTest.audio.zones.reduce((v,a)=>{v[a.type]=(v[a.type]||0)+1;return v},{}))
  assert(results.start.playing&&results.start.rms>.0001&&results.start.ctx=='running')
  scene=await page.screenshot()
  if(!round)await writeFile('play.png',scene)
  await page.keyboard.down('w')
  await page.waitForFunction(()=>walkTest.travel>5.35)
  await page.keyboard.up('w')
  results.walk=await observe()
  assert(results.walk.steps>=5&&results.walk.p.z<results.start.p.z-5&&results.walk.gain>.01)
  await page.keyboard.press('m')
  await page.waitForTimeout(640)
  results.mute=await observe()
  assert(results.mute.muted&&results.mute.rms<.00001)
  await page.keyboard.press('m')
  await page.waitForTimeout(350)
  results.unmute=await observe()
  assert(!results.unmute.muted&&results.unmute.rms>.0001)
  await page.keyboard.down('d')
  await page.waitForTimeout(1930)
  await page.keyboard.up('d')
  results.wall=await observe()
  assert(results.wall.p.x>1.3&&results.wall.p.x<=3.25)
  const hit=await page.evaluate(()=>walkTest.walls.some(([a,b,c,d])=>{
    const {x,z}=walkTest.p
    return Math.hypot(x-Math.min(c,Math.max(a,x)),z-Math.min(d,Math.max(b,z)))<.259
  }))
  if(hit)console.error('overlap',results.wall,await page.evaluate(()=>walkTest.walls.filter(([a,b,c,d])=>{
    const {x,z}=walkTest.p
    return Math.hypot(x-Math.min(c,Math.max(a,x)),z-Math.min(d,Math.max(b,z)))<.32
  })))
  assert(!hit)
  await page.mouse.move(610,310)
  await page.mouse.move(715,360,{steps:4})
  results.look=await observe()
  assert(Math.abs(results.look.p.yaw-results.wall.p.yaw)>.01)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)
  results.pause=await observe()
  assert(!results.pause.playing)
  await page.click('#start')
  await page.waitForTimeout(240)
  assert((await observe()).playing)
  assert.deepEqual(errors,[])
  results.errors=errors
}finally{await close()}

const touch=await openGame(true)
try{
  const p=touch.page
  await p.locator('#start').tap()
  await p.waitForTimeout(350)
  const session=await p.context().newCDPSession(p)
  const dispatch=(type,pts)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
  results.bottomTarget=await p.evaluate(()=>document.elementFromPoint(145,776)?.id)
  assert.equal(results.bottomTarget,'view')
  await dispatch('touchStart',[{x:145,y:776,id:1}])
  await dispatch('touchMove',[{x:145,y:712,id:1}])
  await p.waitForTimeout(735)
  await dispatch('touchEnd',[])
  await dispatch('touchStart',[{x:295,y:409,id:2}])
  await dispatch('touchMove',[{x:250,y:419,id:2}])
  await dispatch('touchEnd',[])
  await p.locator('#sound').tap()
  await p.waitForTimeout(180)
  results.touch=await p.evaluate(()=>({moved:walkTest.travel,yaw:walkTest.p.yaw,muted:walkTest.audio.muted,steps:walkTest.audio.count}))
  assert(results.touch.moved>.45&&Math.abs(results.touch.yaw-results.start.p.yaw)>.1&&results.touch.muted)
  await p.locator('#pause').tap()
  assert(!await p.evaluate(()=>walkTest.playing))
  assert.deepEqual(touch.errors,[])
}finally{await touch.close()}
const root='../../public/games/04/'
results.sizes={}
for(const f of await readdir(root))results.sizes[f]=(await stat(root+f)).size
results.bytes=Object.values(results.sizes).reduce((a,b)=>a+b,0)
results.sha256=createHash('sha256').update(scene).digest('hex')
console.log(JSON.stringify(results,null,2))
if(round){
  await mkdir('progress',{recursive:true})
  await writeFile('progress/'+suffix+'.png',scene,{flag:'wx'})
}
await writeFile('validation-'+suffix+'.json',JSON.stringify(results,null,2)+'\n',{flag:round?'wx':'w'})

