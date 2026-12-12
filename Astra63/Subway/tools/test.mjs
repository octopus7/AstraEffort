import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile, mkdir, readdir, stat} from 'node:fs/promises'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {serve} from './serve.mjs'
import {move,spawn} from '../src/walk.js'
import {station} from '../src/station.js'
import {random} from '../src/geometry.js'

const source=await readFile('Reference/Station_Panorama_NanoBanana3.png')
assert.equal(createHash('sha256').update(source).digest('hex'),'e946044b89b25492c63c5eff3e0447cd32734ce29c98dc4a0db52a5524cf4a1a')
const files=await readdir('dist')
assert.deepEqual(files.sort(),['drinks.webp','index.html','shops.webp','station.js','surfaces.webp'])
let bytes=0,max=0
for(const f of files){
  const {size}=await stat('dist/'+f)
  assert(size>0&&size<=25*1024*1024)
  bytes+=size;max=Math.max(size,max)
}
console.log('PASS original reference SHA-256, static directory',files.length,'files, bytes',bytes,'max',max)
const geo=station({})
for (const mesh of Object.values(geo)){
  for(const a of Object.values(mesh.attributes))assert(a.array.every(Number.isFinite))
  assert(mesh.index.array.every(index=>index<mesh.attributes.position.count))
}
console.log('PASS finite scene buffers, triangles',Object.values(geo).reduce((n,m)=>n+m.index.count/3,0))
for(const sign of [-1,1]){
  const v=spawn()
  move(v,3.01*sign,0)
  move(v,0,-10.4)
  assert.equal(v.level,'stairs')
  const y=v.y
  move(v,4,0);assert.equal(v.level,'stairs');assert.equal(y,v.y)
  move(v,0,-6.64);assert.equal(v.level,'hall')
  move(v,-3.01*sign-v.x,0);move(v,0,14.2)
  assert.equal(v.level,'deck')
  assert(Math.abs(v.y-1.635)<.00001)
  move(v,50*sign,0)
  assert(Math.abs(v.x)<=6.21)
  const crossing=spawn()
  move(crossing,5.1*sign,0);move(crossing,0,-15)
  move(crossing,-2*sign,0)
  assert(Math.abs(crossing.x)>4.41)
  assert.equal(crossing.level,'deck')
}
const rand=random(730)
for(let k=0;k<5;k++){
  const v=spawn(k)
  for(let j=0;j<1300;j++){
    const y=v.y
    move(v,rand()-.5,rand()-.5)
    assert(Math.abs(v.y-y)<.26)
    assert(v.x<6.22&&v.x> -6.22&&v.z<45&&v.z> -51)
  }
}
console.log('PASS stair traversal both ways, track boundary, collision checks')
await mkdir('.checks',{recursive:true})
const server=serve(0)
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
const errors=[]
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
function checkPage(page){
  page.setDefaultTimeout(9000)
  page.on('pageerror',err=>errors.push(String(err)))
  page.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url().slice(0,180))})
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))errors.push('nonlocal '+r.url())})
}
async function snap(p,key) {
  const png=await p.screenshot({path:'.checks/'+key+'.png',scale:'css'})
  // Read a small colour sample from the actual compositor, including WebGL.
  return p.evaluate(async b64=>{
    const im=new Image()
    im.src='data:image/png;base64,'+b64
    await im.decode()
    const g=document.createElement('canvas').getContext('2d')
    g.drawImage(im,0,0,72,42)
    const buf=g.getImageData(0,0,72,42).data
    return Array.from(buf).filter((_,i)=>i%4!==3)
  },png.toString('base64'))
}
function diff(a,b){return a.reduce((d,x,i)=>d+Math.abs(x-b[i]),0)/a.length}
function visible(a){
  const range=Math.max(...a)-Math.min(...a)
  assert(range>120,'no contrast '+range)
}
async function loaded(p,src) {
  checkPage(p)
  await p.goto(src)
  await p.locator('#controls').waitFor({state:'visible'})
  await p.waitForTimeout(350)
  assert.deepEqual(errors,[])
}
try{
  const p=await browser.newPage({viewport:{width:1440,height:860}})
  await loaded(p,url)
  await p.keyboard.press('h')
  const begin=await snap(p,'overview')
  visible(begin)
  await p.keyboard.down('w');await p.waitForTimeout(750);await p.keyboard.up('w')
  const walk=await snap(p,'walk')
  assert(diff(walk,begin)>5,'WASD movement')
  await p.mouse.move(760,461);await p.mouse.down();await p.mouse.move(469,442,{steps:8});await p.mouse.up()
  const pan=await snap(p,'pan')
  assert(diff(pan,walk)>8,'mouse drag')
  await p.mouse.wheel(0,-440);await p.waitForTimeout(412)
  assert(diff(pan,await snap(p,'zoom'))>3,'wheel zoom')
  await p.keyboard.press('h')
  await p.click('#guide')
  assert(await p.isVisible('#help'))
  await p.keyboard.press('Escape')
  assert(await p.isHidden('#help'))
  await p.click('#sound')
  await p.waitForSelector('#sound[aria-pressed="true"]')
  await p.waitForTimeout(395)
  await p.click('#sound')
  await p.waitForSelector('#sound[aria-pressed="false"]')
  if(await p.isVisible('#fullscreen')){
    await p.click('#fullscreen')
    await p.waitForFunction(()=>!!document.fullscreenElement)
    await p.click('#fullscreen')
    await p.waitForFunction(()=>!document.fullscreenElement)
  }
  console.log('PASS HTTP load, walking, drag, wheel, help, audio toggle, supported fullscreen')
  for(const [i,name] of ['centre','west','east','stairs','hall'].entries()){
    await p.click('#views')
    await p.locator('#places button').nth(i).click()
    await p.waitForTimeout(500)
    await p.keyboard.press('h')
    const pic=await snap(p,name)
    await p.keyboard.press('h')
    visible(pic)
    if(i>0)assert(diff(pic,begin)>7,'duplicate preset '+i)
    else assert(diff(pic,begin)<3,'return to origin')
  }
  console.log('PASS 5 camera positions')
  await p.close()
  const m=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true})
  await loaded(m,url)
  const mobile=await snap(m,'phone')
  visible(mobile)
  const session=await m.context().newCDPSession(m)
  const finger=async(type,pts)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
  const pad=await m.locator('#stick').boundingBox()
  const x=pad.x+pad.width/2,y=pad.y+pad.height/2
  await finger('touchStart',[[x,y]])
  await finger('touchMove',[[x,y-38]])
  await m.waitForTimeout(510)
  await finger('touchEnd',[])
  await m.waitForTimeout(290)
  const stepped=await snap(m,'touchWalk')
  assert(diff(mobile,stepped)>3,'joystick')
  await finger('touchStart',[[200,410]])
  await finger('touchMove',[[69,410]])
  await finger('touchEnd',[])
  await m.waitForTimeout(125)
  const turned=await snap(m,'touchTurn')
  assert(diff(stepped,turned)>8,'touch look')
  await finger('touchStart',[[153,408],[235,408]])
  await finger('touchMove',[[75,408],[314,408]])
  await finger('touchEnd',[])
  await m.waitForTimeout(415)
  assert(diff(turned,await snap(m,'pinch'))>5,'pinch')
  await m.setViewportSize({width:844,height:390})
  await m.tap('#views')
  await m.locator('#places button').nth(2).tap()
  await m.waitForTimeout(600)
  visible(await snap(m,'horizontal'))
  console.log('PASS emulated mobile portrait, joystick, drag, pinch, landscape, preset')
  await m.close()
  const standalone=await browser.newPage({viewport:{width:1280,height:768},reducedMotion:'reduce'})
  await loaded(standalone,pathToFileURL('Subway.html').href)
  await standalone.keyboard.press('h')
  visible(await snap(standalone,'standalone'))
  assert.deepEqual(errors,[])
  console.log('PASS file URL, reduced motion, no external requests or WebGL errors')
} finally {
  await browser.close()
  server.close()
}
