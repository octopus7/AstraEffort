// Real Chrome frame timing. Observe the displayed clock and send only
// steering keys. The public bundle, physics clock and storage are untouched.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='review/round-'+(process.argv[2]||'032')
mkdirSync(dir,{recursive:true})
function steer(){
  const c=carState(),keys={left:0,right:0,up:1,hand:0,down:0}
  const stats=window.steering={frames:0,ticks:0,events:0,longest:0,peakOffset:0,start:0}
  function input(key,on){
    if(keys[key]===+on)return
    keys[key]=+on
    window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:key==='left'?'ArrowLeft':'ArrowRight',bubbles:true}))
    stats.events++
  }
  let previous=0
  function frame(t){
    const mode=document.body.dataset.mode
    if(mode==='finish'){
      stats.durationMs=t-stats.start
      input('left',false);input('right',false)
      return
    }
    if(mode==='run'){
      if(!stats.start)stats.start=t
      if(previous)stats.longest=Math.max(stats.longest,t-previous)
      previous=t;stats.frames++
      const [minutes,sec]=document.getElementById('elapsed').textContent.split(':').map(Number)
      const target=Math.round((minutes*60+sec)*120)
      while(stats.ticks<target){drive(c,keys,1/120);stats.ticks++}
      stats.peakOffset=Math.max(stats.peakOffset,Math.abs(c.x))
      const d=(road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a)*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
      input('left',d< -5);input('right',d>5)
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
const {outputFiles}=await build({stdin:{contents:`import {road,drive,carState} from './src/physics.js';(${steer.toString()})()`,resolveDir:process.cwd()},bundle:true,write:false})
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
const report={utc:new Date().toISOString(),browser:browser.version(),errors:[]}
try{
  const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  p.on('pageerror',e=>report.errors.push(e.message))
  const shot=name=>p.screenshot({path:dir+'/live-'+name+'.png'})
  const mode=state=>p.waitForFunction(state=>document.body.dataset.mode===state,state,{timeout:106000})
  const text=id=>p.textContent('#'+id)
  await p.goto(server.url)
  await p.tap('#paints button:nth-of-type(2)')
  await p.tap('#start');await p.keyboard.down('ArrowUp')
  await p.addScriptTag({content:outputFiles[0].text})
  await mode('run')
  await p.waitForFunction(()=>Number(document.getElementById('kph').textContent)>120)
  await shot('drive')
  await mode('finish')
  await p.keyboard.up('ArrowUp')
  report.steering=await p.evaluate(()=>window.steering)
  report.time=await text('final')
  report.snapshot=await p.evaluate(()=>{
    const key='orbit-rally.ember-pass.1'
    const data=JSON.parse(localStorage.getItem(key+'.pace')),[ms,keys]=JSON.parse(localStorage.getItem(key+'.ghost1'))
    return {record:Number(localStorage.getItem(key)),ms,events:keys.length,crossings:data.length,last:data.at(-1)}
  })
  await shot('finish')
  console.log(report.time,report.steering,report.snapshot)
  assert.equal(report.snapshot.ms,Math.round(report.snapshot.record*1000))
  assert.equal(report.snapshot.last,report.snapshot.ms);assert.equal(report.snapshot.crossings,1601)
  await p.tap('#accept');await mode('count')
  assert(await p.isVisible('#ghost'));assert.equal(await text('elapsed'),'00:00.000')
  await p.tap('#ghost')
  assert.equal(await p.getAttribute('#ghost','aria-pressed'),'false')
  await p.reload();await mode('home')
  report.restore={time:await text('best'),paint:await text('paintName')}
  assert.equal(report.restore.time,report.time);assert.equal(report.restore.paint,'24 Ion')
  await p.tap('#start');await mode('count')
  assert.equal(await p.getAttribute('#ghost','aria-pressed'),'false')
  await p.tap('#ghost');assert.equal(await p.getAttribute('#ghost','aria-pressed'),'true')
  await mode('run');await p.waitForTimeout(430);await p.keyboard.down('ArrowUp')
  await p.waitForFunction(()=>Number(document.getElementById('kph').textContent)>110)
  report.restore.gap=await text('gap');report.restore.relation=await text('relation')
  await shot('restored')
  assert.equal(report.restore.relation,'behind')
  await p.keyboard.up('ArrowUp');await p.tap('#stop');await mode('pause')
  await p.tap('#restart');await mode('count')
  assert.equal(await text('kph'),'000');assert.equal(await text('elapsed'),'00:00.000')
  assert.deepEqual(report.errors,[])
  report.pass=true
}finally{
  console.log(report)
  writeFileSync(dir+'/live.json',JSON.stringify(report,null,2))
  await browser.close();server.close()
}
