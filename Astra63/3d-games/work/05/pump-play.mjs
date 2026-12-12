// Production game only. Listen to the output bus with a silent worklet and
// observe the slider's WebGL model matrix without altering the game clock.
import {browserTest} from './browser.mjs'
import {makeTrain} from './src/train.js'
import {strict as assert} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const tag=process.argv[2]
assert(/^[a-zA-Z0-9-]+$/.test(tag)&&tag)
const count=makeTrain().express.pump.slider.geometry.index.count
const report={start:new Date(),count}
await browserTest(async(page,{errors})=>{
  const press=k=>page.keyboard.press(k)
  const act=s=>page.waitForFunction(p=>document.querySelector('#action').textContent.startsWith(p),s)
  const rate=n=>page.locator('[data-rate="'+n+'"]').click()
  const wait=n=>page.waitForTimeout(n)
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  await page.addInitScript(count=>{
    const gl=WebGL2RenderingContext.prototype,get=gl.getUniformLocation,set=gl.uniformMatrix4fv,draw=gl.drawElements
    const names=new WeakMap(),seen=window.trace={poses:[],voices:[]}
    let y
    gl.getUniformLocation=function(program,name){
      const loc=get.call(this,program,name)
      if(loc)names.set(loc,name)
      return loc
    }
    gl.uniformMatrix4fv=function(loc,transpose,m,...rest){
      if(names.get(loc)==='modelMatrix')y=m[13]
      return set.call(this,loc,transpose,m,...rest)
    }
    gl.drawElements=function(mode,n,...rest){
      if(n===count&&y>2.392&&y<2.5)seen.poses.push([performance.now(),y])
      return draw.call(this,mode,n,...rest)
    }
    const connect=AudioNode.prototype.connect,frequency=AudioParam.prototype.setValueAtTime
    AudioParam.prototype.setValueAtTime=function(value,time){
      if(value===164||value===212)seen.voices.push({value,time,pose:seen.poses.at(-1)?.[1],stamp:performance.now()})
      return frequency.call(this,value,time)
    }
    AudioNode.prototype.connect=function(dest,...rest){
      if(dest===this.context.destination&&!window.master)window.master=this
      return connect.call(this,dest,...rest)
    }
  },count)
  await page.reload()
  await page.waitForSelector('#loading',{state:'detached'})
  await act('Load grain')
  await rate(4)
  await press('Space');await act('Depart')
  await press('Space');await act('Unload &')
  await press('Space');await act('Load ')
  await rate(1)
  const paid=await state()
  assert.equal(paid.cash,352)
  assert.equal(paid.upgrades,0)
  assert.deepEqual(await page.evaluate(()=>[trace.poses.length,trace.voices.length]),[0,0])
  await press('o')
  await page.locator('[data-buy="express"]').click()
  const bought=await state()
  assert.equal(bought.upgrades,1)
  assert.equal(bought.cash,32)
  report.purchase={paid:paid.cash,cost:paid.cash-bought.cash,cash:bought.cash,upgrades:bought.upgrades}
  // Hold the office open until the cash bell has died away.
  await wait(1550)
  assert.equal(await page.evaluate(()=>trace.voices.length),0)
  const audio=await page.evaluate(async()=>{
    const ctx=master.context
    const code='class Tap extends AudioWorkletProcessor{constructor(){super();this.frames=new Float32Array(sampleRate*6);this.n=0}process(input){let a=input[0][0];if(!a)return true;let b=a.subarray(0,this.frames.length-this.n);this.frames.set(b,this.n);this.n+=b.length;if(this.n===this.frames.length){this.port.postMessage(this.frames,[this.frames.buffer]);return false}return true}} registerProcessor("tap",Tap)'
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
    await ctx.audioWorklet.addModule(url)
    URL.revokeObjectURL(url)
    const node=window.tap=new AudioWorkletNode(ctx,'tap')
    node.port.onmessage=e=>window.recording=e.data
    master.connect(node).connect(ctx.destination)
    return {rate:ctx.sampleRate,start:ctx.currentTime,state:ctx.state}
  })
  await press('o')
  await page.waitForFunction(()=>!!window.recording,null,{timeout:14000})
  const capture=await page.evaluate(()=>{
    const bytes=new Uint8Array(recording.length*2),view=new DataView(bytes.buffer)
    for(let i=0;i<recording.length;i++)view.setInt16(i*2,Math.round(Math.max(-1,Math.min(1,recording[i]))*32767),true)
    let s=''
    for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
    const ys=trace.poses.map(x=>x[1])
    return {pcm:btoa(s),frames:ys.length,low:Math.min(...ys),high:Math.max(...ys),rest:new Set(ys.slice(-40)).size,voices:trace.voices}
  })
  const {pcm,...startup}=capture
  console.log('startup',startup)
  assert(startup.frames>100)
  assert(startup.high-startup.low>.104&&startup.high-startup.low<.1061)
  assert.equal(startup.rest,1)
  assert.equal(startup.voices.length,10)
  for(const [i,v] of startup.voices.entries()){
    assert.equal(v.value,i%2?164:212)
    assert(Math.abs(v.pose-(i%2?2.393:2.499))<.004)
  }
  report.startup=startup
  await rate(4)
  await press('Space');await act('Depart')
  await press('Space');await act('Unload &')
  await page.waitForFunction(()=>trace.voices.length>10)
  await press('p');await act('Resume')
  const held=await page.evaluate(()=>[trace.voices.length,trace.poses.at(-1)[1]])
  await wait(950)
  assert.deepEqual(await page.evaluate(()=>[trace.voices.length,trace.poses.at(-1)[1]]),held)
  await press('p');await act('Unload &')
  await wait(6100)
  report.braking=await page.evaluate(()=>({heldMs:950,voices:trace.voices.slice(10),rest:new Set(trace.poses.slice(-40).map(x=>x[1])).size}))
  assert(report.braking.voices.length>=8&&report.braking.voices.length%2===0)
  assert.equal(report.braking.rest,1)
  await press('Space');await act('Load ')
  const settled=await state()
  assert.equal(settled.jobs,2)
  report.second={jobs:settled.jobs,cash:settled.cash}
  const data=Buffer.from(pcm,'base64'),h=Buffer.alloc(44)
  assert.equal(data.length,2*6*audio.rate)
  h.write('RIFF');h.writeUInt32LE(data.length+36,4);h.write('WAVEfmt ',8)
  h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22)
  h.writeUInt32LE(audio.rate,24);h.writeUInt32LE(audio.rate*2,28)
  h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(data.length,40)
  const wav=Buffer.concat([h,data])
  let peak=0,sum=0
  for(let i=0;i<data.length;i+=2){const s=data.readInt16LE(i)/32767;peak=Math.max(peak,Math.abs(s));sum+=s*s}
  assert(peak>.005&&peak<1)
  report.audio={...audio,seconds:6,peak,rms:Math.sqrt(sum/(data.length/2)),bytes:wav.length,sha256:createHash('sha256').update(wav).digest('hex')}
  report.end=new Date()
  report.errors=errors
  assert.deepEqual(errors,[])
  console.log('brake hits',report.braking.voices.length,report.second,report.audio)
  await writeFile('evidence/'+tag+'-pump.wav',wav,{flag:'wx'})
  await writeFile('checks/'+tag+'-pump.json',JSON.stringify(report,null,2),{flag:'wx'})
})
