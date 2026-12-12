import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {turns,routeNote} from './src/navigation.js'
import {road} from './src/physics.js'
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
const report={utc:new Date().toISOString(),errors:[],attempts:[]}
for(const [i,turn] of turns.entries()){
  assert.equal(routeNote(turn.entry-.01).meters,5)
  assert.equal(routeNote(turn.entry).meters,0)
  assert.equal(routeNote(turn.apex-.01).turn,turn)
  assert.equal(routeNote(turn.apex).turn.index,i+1)
  assert.equal(turn.right,road(turn.end).a>road(turn.start).a)
}
report.checked=turns.length
const server=await serve()
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(()=>{
    let frame,now
    window.requestAnimationFrame=f=>{frame=f;return 1}
    window.advance=n=>{
      if(!now){now=performance.now();frame(now)}
      for(let i=0;i<n;i++){now+=100;frame(now)}
      const t=id=>document.getElementById(id).textContent
      return {at:t('elapsed'),name:t('turnName'),advice:t('turnDistance'),speed:Number(t('kph')),state:t('driftState')}
    }
  })
  const tick=n=>p.evaluate(n=>window.advance(n),n)
  const shot=name=>p.screenshot({path:dir+'/turn-'+name+'.png'})
  await p.goto(server.url)
  await p.evaluate(()=>document.fonts.ready)
  await tick(1)
  for(const delay of [0,3,15]){
    await p.keyboard.press(delay?'KeyR':'Enter')
    await p.keyboard.down('KeyW')
    const start=await tick(35)
    assert.deepEqual([start.name,start.advice],['Right','55 m'])
    let cue=start
    for(let i=0;i<44&&cue.advice!=='Now';i++)cue=await tick(1)
    assert.equal(cue.advice,'Now')
    if(!delay)await shot('now')
    const steer=await tick(delay)
    await p.keyboard.down('KeyD');await p.keyboard.down('Space')
    const exit=await tick(5)
    await p.keyboard.up('Space');await p.keyboard.up('KeyD')
    const boost=await tick(1)
    const result=await tick(17-delay)
    await shot('exit-'+delay)
    await p.keyboard.up('KeyW')
    const trial={delayMs:delay*100,start,cue,steer,exit,boost,result}
    console.log(delay,exit.state,boost.state,result)
    report.attempts.push(trial)
    if(delay<10){
      assert.equal(exit.state,'Release')
      assert.equal(boost.state,'Boost')
      assert.equal(result.name,'Tight Left')
    }else assert.notEqual(boost.state,'Boost')
  }
  const [now,later,late]=report.attempts
  assert.equal(now.result.at,late.result.at)
  assert.equal(later.result.at,late.result.at)
  assert(now.result.speed>late.result.speed)
  assert.deepEqual(report.errors,[])
  writeFileSync(dir+'/turns.json',JSON.stringify(report,null,2))
}finally{await b.close();server.close()}
