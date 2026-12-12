import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {build} from 'esbuild'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
// A test driver integrates a separate copy of the vehicle equations using
// only the on-screen timer and its own last key presses. The game runs in
// real time with native rAF, without any overrides of its clock or state.
const driver=await build({bundle:true,write:false,format:'iife',stdin:{resolveDir:process.cwd(),contents:`
import {drive,road,carState} from './src/physics.js'
let c=carState(),n=0,decision=0
const keys={up:1,left:0,right:0,down:0,hand:0}
const runs=[],count=[],changes=[],status=new Set()
function turn(side,enabled){
  if(+enabled===keys[side])return
  const code=side==='left'?'KeyA':'KeyD'
  window.dispatchEvent(new KeyboardEvent(enabled?'keydown':'keyup',{key:code.slice(-1).toLowerCase(),code,bubbles:true,cancelable:true}))
  keys[side]=+enabled
  changes.push(n)
}
function frame(t){
  const mode=document.body.dataset.mode
  if(mode==='run'){
    const s=parseFloat(document.getElementById('dist').textContent)
    const [min,sec]=document.getElementById('elapsed').textContent.split(':').map(Number)
    const now=Math.round(120*(60*min+sec))
    runs.push([t,s])
    status.add(Math.floor((3.2-s)*10))
    while(n<now){drive(c,keys,1/120);n++}
    if(n>=decision){
      const k=(road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a)/6
      const wish=.39*k*c.v*c.v-1.8*c.x-.23*c.vx
      turn('left',wish< -5)
      turn('right',wish>5)
      decision=n+12
    }
  }else if(mode==='count')count.push([t,3.2])
  if(mode==='finish'){
    window.completed={runs,count,events:changes.length,segments:status.size,final:document.getElementById('final').textContent}
    return
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`}})
const server=await serve()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto(server.url)
 await p.waitForFunction(()=>document.getElementById('loading').hidden)
 await p.addScriptTag({content:driver.outputFiles[0].text})
 await p.keyboard.press('Enter');await p.keyboard.down('KeyW')
 await p.waitForFunction(()=>!!window.completed,null,{timeout:180000,polling:200})
 const {runs,count,events,segments,final}=await p.evaluate(()=>window.completed)
 const summarize=rows=>{
   const times=rows.slice(1).map(([at],i)=>at-rows[i][0]).sort((a,b)=>a-b)
   const pct=p=>+times[Math.floor(p*(times.length-1))].toFixed(1)
   return {frames:rows.length,seconds:+((rows.at(-1)[0]-rows[0][0])/1000).toFixed(3),medianMs:pct(.5),p95Ms:pct(.95),p99Ms:pct(.99),maxMs:pct(1),over34Ms:times.filter(t=>t>34).length}
 }
 const result={utc:new Date().toISOString(),browser:browser.version(),events,segments,final,errors,countdown:summarize(count),race:summarize(runs),legs:[0,1,2,3].map(i=>summarize(runs.filter(([t,km])=>Math.min(3,Math.floor((3.2-km)/.8))===i)))}
 console.log(result)
 writeFileSync(dir+'/realtime.json',JSON.stringify(result,null,2))
 assert.deepEqual(errors,[]);assert(segments>=32)
}finally{await browser.close();server.close()}
