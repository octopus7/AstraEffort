// Original, isolated game voices. No scene mix, music or external samples.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage()
  const source=await readFile('src/sound.js','utf8')
  await page.addScriptTag({content:source.replace('export class RailwayAudio','window.RailwayAudio=class RailwayAudio')})
  const rate=48000,seconds=12
  const data=await page.evaluate(async ({rate,seconds})=>{
    let seed=157
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const context=new OfflineAudioContext(1,rate*seconds,rate),voices=new RailwayAudio()
    voices.init(context)
    voices.master.gain.value=.78
    voices.whistle(.1)
    for(let j=0;j<32;j++){
      const t=j/31
      voices.stroke(3.1+6.1*t-1.5*t*t,.44+.45*t)
    }
    voices.bell(9.1,482,.87)
    const channel=(await context.startRendering()).getChannelData(0)
    const b=new Uint8Array(channel.length*2),view=new DataView(b.buffer)
    for(let i=0;i<channel.length;i++)view.setInt16(i*2,Math.round(Math.max(-1,Math.min(1,channel[i]))*32767),true)
    let out=''
    for(let i=0;i<b.length;i+=8192)out+=String.fromCharCode(...b.subarray(i,i+8192))
    return btoa(out)
  },{rate,seconds})
  const pcm=Buffer.from(data,'base64'),header=Buffer.alloc(44)
  assert.equal(pcm.length,seconds*rate*2)
  header.write('RIFF');header.writeUInt32LE(pcm.length+36,4);header.write('WAVEfmt ',8)
  header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22)
  header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*2,28)
  header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40)
  const clip=Buffer.concat([header,pcm]),segments=[]
  for(const [name,start,end] of [['whistle',0,3],['chuffs',3,9],['bell',9,12]]){
    let peak=0,rms=0
    for(let j=start*rate;j<end*rate;j++){
      const s=pcm.readInt16LE(j*2)/32768
      peak=Math.max(peak,Math.abs(s));rms+=s*s
    }
    rms=Math.sqrt(rms/(rate*(end-start)))
    assert(rms>.0001&&peak<.99)
    segments.push({name,start,end,rms,peak})
  }
  const report={seconds,rate,channels:1,format:'PCM signed 16 LE',segments,bytes:clip.length,sha256:createHash('sha256').update(clip).digest('hex')}
  await mkdir('.cache/promo',{recursive:true})
  await writeFile('.cache/promo/sfx.wav',clip,{flag:'wx'})
  await writeFile('checks/32-sfx.json',JSON.stringify(report,null,2),{flag:'wx'})
  console.log(report)
}finally{await browser.close()}
