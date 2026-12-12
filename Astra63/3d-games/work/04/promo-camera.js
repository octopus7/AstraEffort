// Used exclusively by promo.mjs. No camera track, clock control or special audio routing ships.
import {makeView} from './renderer.js'
import {Ambience} from './audio.js'
import {walls} from './mesh.js'
const dt=1/60
function pose(n,u){
  const s=u*u*(3-2*u),q=.71*u+.29*s
  if(n===1)return {
    x:-.16-.35*q,y:.705+.883*s+.008*Math.sin(28*q),z:18.77-4.59*q,
    yaw:.021+.254*s,pitch:-.236+.599*s+.053*Math.sin(s*Math.PI)}
  if(n===2){
    const x=-1.37+2.52*q
    return {x,z:-.153-.572*q-.19*Math.sin(Math.PI*u),y:1.073+.174*s+.006*Math.sin(19*q),
      yaw:Math.atan2(x-(-2.54+5.44*u),3.033-.572*q)+.089,pitch:.026-.104*s}
  }
  return {x:-2.88+5.854*q,z:-28.04-.105*s,y:1.531+.071*s+.006*Math.sin(q*38),
    yaw:.705-1.315*q,pitch:.152+.062*s}
}
const post=async (url,body)=>{
  const r=await fetch(url,{method:'POST',body})
  if(!r.ok)throw Error(await r.text())
}
window.capture=async ({shot:n,frames,draft})=>{
  let seed=7139+n
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const canvas=document.querySelector('canvas'),view=await makeView(canvas)
  const gl=canvas.getContext('webgl2')
  const audio=new Ambience(),start=[0,0,5.05,7.2][n]
  // A real walk into the crossing, stepping the character and the rain at 60Hz before the cut.
  if(n===2){
    view.size(.091)
    for(let i=0;i<Math.round(start/dt);i++)view.draw(pose(n,0),i*dt,audio,dt)
  }
  view.size(Math.max(1,Math.sqrt(innerWidth*innerHeight/1950000))+1e-7)
  const {width:w,height:h}=canvas
  if(w!==innerWidth||h!==innerHeight)throw Error('WebGL size mismatch')
  const pixels=new Uint8Array(w*h*4),stages=[],steps=[],sounds=[]
  // Schedule the game's sound in a real offline Web Audio graph so capture speed never alters pitch.
  const rate=48000,ctx=new OfflineAudioContext(2,frames*rate/30,rate)
  const resume=ctx.resume.bind(ctx)
  ctx.resume=async()=>{}
  window.AudioContext=class{constructor(){return ctx}}
  audio.start()
  ctx.resume=resume
  for(const zone of audio.zones)if(zone.type==='music'||zone.type==='musicR')zone.pan.disconnect()
  const burst=audio.burst.bind(audio)
  audio.burst=(out,t,f,v,d,...more)=>{
    if(f===157&&d===1.51)sounds.push({t,amplitude:v})
    return burst(out,t,f,v,d,...more)
  }
  let prev=pose(n,0),counter=.35,render,travel=0,clearance=100
  for(let i=0;i<frames*2;i++){
    const clock=i*dt,time=start+clock,p=pose(n,i/(frames*2-1))
    const dist=Math.hypot(p.x-prev.x,p.z-prev.z)
    travel+=dist
    for(const [l,t,r,b] of walls)clearance=Math.min(clearance,Math.hypot(Math.max(0,l-p.x,p.x-r),Math.max(0,t-p.z,p.z-b)))
    const depth=Math.max(0,Math.min(1,(1.61-p.y)/.986))
    counter+=dist*(.98/(.98-.427*depth))
    if(counter>=.98){
      const side=audio.count%2?.093:-.093,x=p.x+side*Math.cos(p.yaw),z=p.z-side*Math.sin(p.yaw)
      audio.step(x,z,depth,time)
      view.footfall(x,z,time,audio,p.yaw,side,(p.x-prev.x)/dist,(p.z-prev.z)/dist)
      steps.push({t:clock,ground:audio.surface});counter-=.98
    }
    audio.update(p,time)
    view.draw(p,time,audio,dt)
    prev=p
    if(i%2===1){
      const k=(i-1)/2,key=[0,37,75,112,frames-1].includes(k)
      if(key){
        const fox=audio.zones.find(a=>a.type==='fox')
        stages.push({k,clock,time,p,fx:fox.x,fz:fox.z,boat:audio.railState?.boat,cat:[view.cat.x,view.cat.y]})
      }
      if(!draft||key){
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL capture failed')
        await post('/frame/'+k,pixels)
      }
    }
    const wait=i+1<frames*2?ctx.suspend((i+1)*dt):null
    if(!i)render=ctx.startRendering()
    else await resume()
    if(wait)await wait
  }
  const pcm=await render
  const pcmData=new Float32Array(pcm.length*2)
  for(let c=0;c<2;c++){
    const src=pcm.getChannelData(c)
    for(let i=0;i<src.length;i++)pcmData[2*i+c]=src[i]
  }
  if(!draft)await post('/sound',pcmData)
  return {stages,travel,steps,sounds,clearance,samples:view.samples,rate:pcm.sampleRate,audioFrames:pcm.length}
}
