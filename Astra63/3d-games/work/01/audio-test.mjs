import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
const dir='review/round-'+(process.argv[2]||'current')
const before=process.argv[3]==='before',name=dir+'/audio'+(before?'-before':'')
mkdirSync(dir,{recursive:true})
const server=await serve(),report={utc:new Date().toISOString(),errors:[]}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  p.on('pageerror',e=>report.errors.push(e.message))
  // Mirror the final browser mix into a silent test-only tap. Keep the normal
  // output connected. No microphone, OS recording, or changes to the game clock.
  await p.addInitScript(()=>{
    const original=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(...args){
      const dest=original.apply(this,args),ctx=this.context
      if(args[0]===ctx.destination&&!window.capture){
        const data=[],timeline=[]
        const url=URL.createObjectURL(new Blob([`
          registerProcessor('pcm',class extends AudioWorkletProcessor {
            constructor(){super();this.chunk=new Float32Array(2048);this.i=0}
            process(inputs){
              const input=inputs[0]?.[0]
              if(input){
                if(!this.i)this.start=currentFrame
                this.chunk.set(input,this.i)
                this.i+=input.length
                if(this.i===this.chunk.length){
                  this.port.postMessage([this.start,this.chunk])
                  this.i=0
                }
              }
              return true
            }
          })
        `],{type:'text/javascript'}))
        ctx.audioWorklet.addModule(url).then(()=>{
          URL.revokeObjectURL(url)
          const tap=new AudioWorkletNode(ctx,'pcm',{channelCount:1,channelCountMode:'explicit'})
          tap.port.onmessage=e=>data.push(e.data)
          original.call(this,tap)
          original.call(tap,ctx.destination)
        })
        const get=id=>document.getElementById(id)?.textContent
        let last=''
        function sample(){
          const state=[document.body.dataset.mode,get('gear'),get('driftState'),document.getElementById('sound').getAttribute('aria-label')].join('/')
          if(state!==last){
            timeline.push({at:+ctx.currentTime.toFixed(3),state,t:get('elapsed'),kph:get('kph'),leds:document.getElementById('rpm')?.getAttribute('width')})
            last=state
          }
          requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
        window.capture=()=>{
          const wave=new Int16Array(data.at(-1)[0]+2048)
          let peak=0,missing=0,end=data[0][0],gaps=[]
          for(const [offset,chunk] of data){
            if(offset!==end)gaps.push([end/ctx.sampleRate,offset-end])
            missing+=offset-end
            end=offset
            for(const x of chunk){peak=Math.max(peak,Math.abs(x));wave[end++]=Math.round(x*32767)}
          }
          let raw='',u=new Uint8Array(wave.buffer)
          for(let j=0;j<u.length;j+=8192)raw+=String.fromCharCode(...u.subarray(j,j+8192))
          return {wave:btoa(raw),rate:ctx.sampleRate,peak,timeline,missing,gaps,started:data[0][0]/ctx.sampleRate}
        }
      }
      return dest
    }
  })
  await p.goto(server.url)
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForSelector('#start')
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('Enter')
  await p.keyboard.down('ArrowUp')
  const until=seconds=>p.waitForFunction(t=>Number(document.getElementById('elapsed').textContent.slice(3))>=t,seconds,{timeout:15000})
  await until(3.52)
  await p.keyboard.down('ArrowRight')
  await p.keyboard.down('Space')
  await until(4.11)
  await p.keyboard.up('Space')
  await p.keyboard.up('ArrowRight')
  await until(4.87)
  await p.screenshot({path:name+'-boost.png'})
  await until(6.95)
  await p.keyboard.press('KeyM')
  await p.waitForTimeout(520)
  await p.keyboard.press('KeyM')
  await p.waitForTimeout(570)
  await p.keyboard.press('Escape')
  await p.keyboard.up('ArrowUp')
  await p.waitForTimeout(530)
  await p.locator('#menu').click()
  await p.waitForTimeout(300)
  const {wave,...info}=await p.evaluate(()=>capture())
  const pcm=Buffer.from(wave,'base64'),header=Buffer.alloc(44)
  header.write('RIFF');header.writeUInt32LE(36+pcm.length,4);header.write('WAVEfmt ',8)
  header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22)
  header.writeUInt32LE(info.rate,24);header.writeUInt32LE(2*info.rate,28)
  header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40)
  writeFileSync(name+'.wav',Buffer.concat([header,pcm]))
  const audio=new Int16Array(pcm.buffer,pcm.byteOffset,pcm.byteLength/2)
  const region=(a,b)=>{
    let e=0,h=0,n=0
    for(let i=Math.max(1,Math.floor(a*info.rate));i<Math.min(audio.length,b*info.rate);i++){
      e+=(audio[i]/32768)**2;h+=((audio[i]-audio[i-1])/32768)**2;n++
    }
    return {rms:+Math.sqrt(e/n).toFixed(6),diff:+Math.sqrt(h/n).toFixed(6)}
  }
  const first=pattern=>info.timeline.find(v=>pattern.test(v.state))?.at
  const drift=first(/\/Drift\//),boost=first(/\/Boost\//),mute=first(/Unmute/),pause=first(/^pause/),off=first(/Off track/)
  Object.assign(report,info,{duration:audio.length/info.rate,levels:{
    idle:region(.54,.94),run:region(drift-.48,drift-.06),slide:region(drift+.12,drift+.42),boost:region(boost+.17,boost+.54),loose:region(off+.08,off+.28),
    muted:region(mute+.26,mute+.46),restored:region(pause-.32,pause-.04),paused:region(pause+.27,pause+.49),home:region(pause+.69,pause+.81)
  }})
  writeFileSync(name+'.json',JSON.stringify(report,null,2))
  console.log(report)
  const {levels}=report
  assert.equal(info.missing,0)
  assert(info.peak>.02&&info.peak<.98)
  assert.deepEqual(report.errors,[])
  assert(drift&&boost&&off&&pause&&mute)
  assert(levels.run.rms>.01&&levels.restored.rms>.01)
  if(!before){
    assert(levels.muted.rms<.0001&&levels.paused.rms<.0001&&levels.home.rms<.0001)
    assert(info.timeline.some(t=>t.state.includes('Release')))
    assert(levels.slide.diff>levels.run.diff*1.3)
    assert(levels.boost.diff>levels.run.diff*1.2)
    assert.equal(new Set(info.timeline.map(t=>t.state.split('/')[1])).size,6)
  }
}finally{await browser.close();server.close()}
