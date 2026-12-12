import {strict as assert} from 'node:assert'
import {shot} from './browser.mjs'
export async function live(prior,url,touch,errors) {
  // A new page, same real save. No clock replacement or game internals.
  const p=await prior.context().newPage()
  await prior.close()
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.setDefaultTimeout(19000)
  await p.addInitScript(()=>{
    // Meter the real audio graph at the output, without altering its audio path.
    const raw=AudioNode.prototype.connect
    const levels=window.meter={peak:0,read:0,frames:0}
    AudioNode.prototype.connect=function(...args){
      if(args[0]===this.context.destination){
        const meter=this.context.createAnalyser()
        raw.call(this,meter)
        const samples=new Float32Array(meter.fftSize)
        function measure(){
          meter.getFloatTimeDomainData(samples)
          let max=0
          for(const f of samples)max=Math.max(max,Math.abs(f))
          levels.read=max;levels.peak=Math.max(max,levels.peak)
          levels.frames++
          requestAnimationFrame(measure)
        }
        measure()
      }
      return raw.apply(this,args)
    }
  })
  await p.goto(url)
  const tap=selector=>touch?p.tap(selector):p.click(selector)
  const prefix=touch?'touch-live-':'live-'
  const snap=name=>shot(p,prefix+name)
  await p.waitForFunction(()=>!document.getElementById('start').disabled)
  assert.match(await p.locator('#start').textContent(),/Replay finale/)
  await tap('#start')
  const since=Date.now()
  assert.equal(await p.locator('#levelTitle').innerText(),'Second Hand')
  const key=()=>touch?tap('#record'):p.keyboard.press('r')
  const visit=async (n,hold=true)=>{
    const s='[data-target="'+n+'"]'
    await tap(s)
    if(hold)await p.locator(s+'.holding').waitFor()
  }
  const elapsed=()=>((Date.now()-since)/1000).toFixed(2)
  for(const [i,id] of [17,67,4].entries()){
    await key()
    if(!i)await visit(65)
    await visit(id)
    await p.waitForTimeout(155)
    await key()
    assert.equal(await p.locator('#echoes .on').count(),i+1)
    console.log('Recorded echo',i+1,'at',elapsed())
  }
  await visit(64,false)
  await p.locator('[data-target="64"]').waitFor({state:'hidden'})
  await visit(70,false)
  await p.waitForFunction(()=>parseFloat(document.querySelector('#seconds').textContent)<2.94)
  await snap('play')
  await p.locator('[data-target="70"]').waitFor({state:'hidden'})
  assert.equal(await p.locator('#gears').textContent(),'2 / 2')
  console.log('Both gears',elapsed())
  await visit(22,false)
  await p.locator('#hud').waitFor({state:'hidden'})
  console.log('Seated',elapsed())
  await p.waitForTimeout(680)
  await snap('install')
  await p.waitForTimeout(3570)
  await snap('bell')
  await p.locator('#ending').waitFor()
  await p.waitForTimeout(1050)
  await snap('end')
  const audio=await p.evaluate(()=>window.meter)
  assert(audio.peak>.02&&audio.peak<=1)
  console.log('Reached city ending at',elapsed(),'s, analyser',audio)
  await tap('#audio')
  await p.waitForTimeout(490)
  const muted=await p.evaluate(()=>window.meter.read)
  assert(muted<.001,'mute')
  await tap('#audio')
  await p.waitForTimeout(640)
  assert(await p.evaluate(()=>window.meter.read)>.001,'unmute')
  await tap('#home')
  assert(await p.locator('#start').isVisible())
  assert.deepEqual(errors,[])
  console.log('Native rAF finale, analyser, mute, unmute and return passed.')
}
