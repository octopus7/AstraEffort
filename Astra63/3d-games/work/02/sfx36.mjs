// Recreate only the game's own Web Audio voices at the submitted frame times.
// Each five-second cut has a one-second handle for the release tails.
import {open} from './browser.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const folder='.cache/promo/'
const source=readFileSync('src/menu.js','utf8')
const table=source.slice(source.indexOf('const sounds='),source.indexOf('function audio(type)'))
const voice=source.slice(source.indexOf('  if(!sounds[type])return'),source.indexOf('function setTool('))
  .replace('t=ctx.currentTime','t=when').replace('src.start()','src.start(t)')
assert(voice.includes('src.start(t)'))
const program=table+'\nwindow.schedule=(ctx,type,when)=>{'+voice.trim().slice(0,-1)+'\nreturn true\n}'
const samples=48000,span=6,shots=[]
for(const n of [1,2,3]){
  const info=JSON.parse(readFileSync(folder+'shot'+n+'.json','utf8'))
  assert.equal(info.count,150)
  assert.equal(info.fps,30)
  const offset=(n-1)*span
  shots.push({file:'shot'+n+'.mp4',offset,duration:info.count/info.fps,events:info.events.map(({f,type})=>({f,type,seconds:f/30,when:offset+f/30}))})
}
const {close,page,errors}=await open()
try{
  await page.addScriptTag({content:program})
  const events=shots.flatMap(row=>row.events)
  const result=await page.evaluate(async({events,samples,span})=>{
    const ctx=new OfflineAudioContext(1,span*3*samples,samples)
    const scheduled=events.filter(({type,when})=>window.schedule(ctx,type,when))
    const values=(await ctx.startRendering()).getChannelData(0)
    const pcm=new Int16Array(values.length)
    let peak=0
    for(let i=0;i<values.length;i++){
      peak=Math.max(peak,Math.abs(values[i]))
      pcm[i]=Math.round(values[i]*32767)
    }
    const bytes=new Uint8Array(pcm.buffer)
    let str=''
    for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192))
    return {data:btoa(str),peak,scheduled}
  },{events,samples,span})
  assert.deepEqual(errors,[])
  assert(result.peak>.02&&result.peak<1)
  const data=Buffer.from(result.data,'base64')
  assert.equal(data.length,span*3*samples*2)
  const header=Buffer.alloc(44)
  header.write('RIFF');header.writeUInt32LE(data.length+36,4)
  header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);header.writeUInt16LE(1,20)
  header.writeUInt16LE(1,22);header.writeUInt32LE(samples,24);header.writeUInt32LE(samples*2,28)
  header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(data.length,40)
  const file=Buffer.concat([header,data])
  const log={format:'mono PCM16',hz:samples,stride:span,seconds:span*3,peak:result.peak,sha256:createHash('sha256').update(file).digest('hex'),
    cuts:shots.map(({file,offset,duration})=>({file,offset,duration,events:result.scheduled.filter(e=>e.when>=offset&&e.when<offset+duration)}))}
  for(const s of log.cuts)console.log(s.file,s.offset,s.events.map(e=>e.type+'@'+e.seconds.toFixed(3)).join(' '))
  console.log(log.format,log.peak,log.seconds)
  writeFileSync(folder+'sfx.json',JSON.stringify(log,null,2)+'\n',{flag:'wx'})
  writeFileSync(folder+'sfx.wav',file,{flag:'wx'})
}finally{await close()}
