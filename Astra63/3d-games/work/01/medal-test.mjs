import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {medals,rank,target} from './src/medals.js'
import {serve} from './server.mjs'

import {drive,carState,road,length,format} from './src/physics.js'
function trial(period,lead,accuracy,threshold,slide,commands=[]){
  const c=carState(),keys={up:1,down:0,hand:0,left:0,right:0}
  let rayFrame,impacts=0,changes=0,off=0,uses=0,dir=0
  for(let i=0;i<25000&&c.s<length;i++){
    if(i>=5&&(i-5)%period===0){
      const r=road(c.s+3+c.v*lead).a-road(c.s-3+c.v*lead).a
      const desired=accuracy*r*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
      const opening=slide&&i<497
      keys.left=+(!opening&&desired< -threshold)
      keys.right=+(opening?i>=425:desired>threshold)
      keys.hand=+(opening&&i>=425)
      if(keys.right-keys.left!==dir){commands.push([(i-5)/12,keys.right-keys.left]);changes++}
      dir=keys.right-keys.left
    }
    const hit=c.hit,boost=c.boost
    drive(c,keys,1/120)
    if(!rayFrame&&c.s>=1128)rayFrame=Math.ceil((i-4)/12)
    if(c.hit>hit)impacts++
    if(c.boost>boost)uses++
    if(c.off>.33)off++
  }
  return {rayFrame,frames:Math.ceil((Math.round(c.t*120)-5)/12)+1,period,lead,accuracy,threshold,slide,time:format(c.t),ms:Math.round(c.t*1000),impacts,changes,off:+(off/120).toFixed(2),uses}
}
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
const report={utc:new Date().toISOString(),boundaries:[],profiles:[],runs:[],errors:[]}
assert.equal(rank(null),0)
assert.equal(target(null,0),medals[0])
for(const [index,entry] of medals.entries()){
  for(const delta of [-1,0,.4,1]){
    const value=(entry.ms+delta)/1000
    const expected=index+Number(delta<.5)
    assert.equal(rank(value),expected)
    assert.equal(target(60,value),medals[expected-1])
    report.boundaries.push({ms:entry.ms,delta,rank:expected})
  }
}
for(const params of [[0,0,100],[0,0,8],[0,0,6],[0,.5,6],[0,1,6],[.13,1,5]]){
  for(const period of [12,24,36,48,60,72])report.profiles.push(trial(period,...params,false))
}
report.profiles.push(trial(12,.13,1,5,true))
const server=await serve()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:640,height:360}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(()=>{
    let cb,now
    window.requestAnimationFrame=f=>{cb=f;return 1}
    window.advance=n=>{
      if(!now){now=performance.now();cb(now)}
      if(!n)cb(now)
      for(let i=0;i<n;i++){now+=100;cb(now)}
    }
  })
  const tick=n=>p.evaluate(n=>window.advance(n),n)
  const shot=n=>p.screenshot({path:dir+'/medal-'+n+'.png'})
  const text=id=>p.textContent('#'+id)
  const turn=x=>x<0?'ArrowLeft':'ArrowRight'
  for(const [level,params] of [[0,[12,0,0,100]],[1,[36,0,0,8]],[2,[36,0,.5,6]]]){
    const input=[],expected=trial(...params,false,input)
    await p.setViewportSize({width:640,height:360})
    await p.goto(server.url)
    await p.evaluate(()=>document.fonts.ready);await tick(1)
    await p.keyboard.press('Enter')
    await p.keyboard.down('ArrowUp')
    await tick(35)
    const firstGoal=await text('goalTime')
    assert(firstGoal.startsWith(level===2?'Silver':'Bronze'))
    let prev=0,held=0
    const cross=async frame=>{
      if(prev<expected.rayFrame&&expected.rayFrame<=frame){
        await tick(expected.rayFrame-prev)
        prev=expected.rayFrame
        await shot('rays-'+level)
      }
      await tick(frame-prev);prev=frame
    }
    if(level===0){
      await cross(1051)
      assert(!await p.isVisible('#goal'))
    }
    for(const [frame,dir] of input){
      await cross(frame)
      if(held)await p.keyboard.up(turn(held))
      if(dir)await p.keyboard.down(turn(dir))
      held=dir;prev=frame
    }
    await tick(expected.frames-prev)
    await p.keyboard.up('ArrowUp')
    if(held)await p.keyboard.up(turn(held))
    assert.equal(await p.getAttribute('body','data-mode'),'finish')
    const time=await text('final'),award=await text('modalTitle'),next=await text('nextMedal')
    assert.equal(time,expected.time)
    assert.equal(award,level?medals[level-1].name+' medal':'Finish!')
    assert.equal(await p.isVisible('#award'),level>0)
    assert(next.includes(((expected.ms-medals[level].ms)/1000).toFixed(3)+'s to '+medals[level].name))
    const run={firstGoal,time,award,next}
    await p.setViewportSize({width:1280,height:720});await tick(0)
    await shot(level)
    await p.keyboard.press('Enter');await tick(1)
    run.retry=await text('goalTime')
    assert(run.retry.startsWith(medals[level].name))
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('#limits span').allTextContents().then(a=>a.filter(Boolean).length),level)
    assert(!await p.isVisible('#award'))
    report.runs.push(run)
    console.log(run)
  }
  assert.deepEqual(report.errors,[])
  writeFileSync(dir+'/medals.json',JSON.stringify(report,null,2))
}finally{await browser.close();server.close()}
