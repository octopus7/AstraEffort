// Reproject the same road points into consecutive frames of the browser.
// All readbacks stay in memory. Only the control disables subpixel fading.
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {carState,road,drive} from './src/physics.js'
import {onGround} from './src/surface.js'
import {serve} from './server.mjs'
const dir='review/round-'+(process.argv[2]||'035/texture')+'/'
mkdirSync(dir,{recursive:true})
const tag=process.argv[3],frames=tag?91:25
const isolate=process.argv[4]==='isolate',events=new Map()
const compact=process.env.SOIL_COMPACT==='1',scale=compact?.6:1
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
const viewport={width:1280*scale,height:720*scale}
const report={utc:new Date().toISOString(),browser:browser.version(),viewport,compact,errors:[]}
async function run(control,pass='game'){
  const p=await browser.newPage({viewport,isMobile:compact,hasTouch:compact,deviceScaleFactor:1})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(({control,pass,scale})=>{
    let fn,t=100000,watch=false,mv,pr
    window.requestAnimationFrame=f=>{fn=f;return 1}
    const proto=WebGL2RenderingContext.prototype,set=proto.shaderSource
    window.edits=0
    const marker='1.-smoothstep(.71,3.04,pixel/r)'
    if(control)proto.shaderSource=function(s,src){
      if(src.includes(marker))edits++
      set.call(this,s,src.replace(marker,'1.'))
    }
    // Diagnostic passes keep the same camera, car, shadow maps and simulation.
    // Omit non-road draws only from the default framebuffer, then compare
    // with a pigment-only shader on the very same time and ground point.
    if(pass==='pigment')proto.shaderSource=function(s,src){
      const line=/floorColor=mineral\(floorColor[^;]+;/
      if(line.test(src)){
        edits++
        src=src.replace(line,'vec3 raw=floorColor;$&floorColor=mix(raw,floorColor,.00001);')
      }
      set.call(this,s,src)
    }
    const bind=proto.bindFramebuffer,use=proto.useProgram,road=new WeakMap()
    let dest=null,prog
    proto.bindFramebuffer=function(t,f){
      if(t!==this.READ_FRAMEBUFFER)dest=f
      return bind.call(this,t,f)
    }
    proto.useProgram=function(p){prog=p;return use.call(this,p)}
    for(const method of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
      const draw=proto[method]
      proto[method]=function(...a){
        if(watch&&!dest&&(!mv||pass!=='game')){
          const loc=name=>this.getUniformLocation(prog,name)
          if(!road.has(prog))road.set(prog,!!(loc('shadows')&&loc('tile')))
          if(!road.get(prog)){
            if(pass!=='game')return
          }else if(!mv){
            mv=this.getUniform(prog,loc('modelViewMatrix'))
            pr=this.getUniform(prog,loc('projectionMatrix'))
          }
        }
        return draw.apply(this,a)
      }
    }
    window.step=n=>{
      while(n--){t+=100;fn(t)}
      return document.querySelector('#elapsed').textContent
    }
    const width=1280*scale,height=420*scale,stride=4*width
    const img=new Uint8Array(stride*height)
    const dot=(m,j,x,y,z,w=1)=>x*m[j]+y*m[j+4]+z*m[j+8]+w*m[j+12]
    const l=i=>img[i]*.2126+img[i+1]*.7152+img[i+2]*.0722
    window.measure=()=>{
      watch=true;mv=null;t+=1000/60;fn(t);watch=false
      const gl=document.querySelector('canvas').getContext('webgl2')
      if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==720*scale)throw Error('Unexpected drawing buffer')
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,img)
      const values=spots.map(([x,y,z])=>{
        const a=dot(mv,0,x,y,z),b=dot(mv,1,x,y,z),c=dot(mv,2,x,y,z)
        if(c>=0)return -1
        const u=640*scale-.5+640*scale*dot(pr,0,a,b,c)/-c,v=360*scale-.5+360*scale*dot(pr,1,a,b,c)/-c
        if(u<50*scale||u>1229*scale||v<15*scale||v>406*scale||(v<333*scale&&u>480*scale&&u<813*scale))return -1
        const j=Math.floor(u),k=Math.floor(v),i=4*(width*k+j),f=u-j,g=v-k
        return (l(i)*(1-f)+l(i+4)*f)*(1-g)+(l(i+stride)*(1-f)+l(i+stride+4)*f)*g
      })
      return {values,speed:+document.querySelector('#kph').textContent,
        time:document.querySelector('#elapsed').textContent,err:gl.getError(),edits}
    }
  },{control,pass,scale})
  await p.goto(server.url)
  const step=n=>p.evaluate(n=>step(n),n)
  await step(2);await p.keyboard.press('Enter');await p.keyboard.down('ArrowUp')
  const c=carState(),keys={left:0,right:0,up:1,down:0,hand:0}
  const advance=n=>{for(let j=0;j<n;j++)drive(c,keys,1/120)}
  advance(Math.round(120*Number((await step(35)).slice(3))))
  async function steer(){
    const delta=(road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a)*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
    for(const [k,d] of [['left',delta< -5],['right',delta>5]]){
      if(keys[k]!==+d)await p.keyboard[d?'down':'up'](k==='left'?'ArrowLeft':'ArrowRight')
      keys[k]=+d
    }
  }
  for(let i=0;i<330;i++){await steer();advance(12);await step(1)}
  const begin=c.s,stations=[],points=[]
  for(let s=begin;s<begin+(tag?111:55);s+=.19)for(const side of [-1,1])for(let j=0;j<10;j++){
    points.push(onGround(s,side*(1.85+.245*j)));stations.push(s)
  }
  await p.evaluate(a=>window.spots=a,points)
  let prev
  const bins={near:[],mid:[],far:[]},speeds=[],times=[],spikes={}
  for(let f=0;f<frames;f++){
    if(f%6===0)await steer()
    advance(2)
    const row=await p.evaluate(()=>measure())
    if(pass==='game'&&tag&&f===Number(process.env.SOIL_STILL))
      await p.screenshot({path:dir+'gate-'+(compact?'small-':'')+tag+'.png'})
    assert.equal(row.err,0);assert.equal(row.edits>0,control||pass==='pigment')
    speeds.push(row.speed);times.push(row.time)
    if(prev)for(let j=0;j<stations.length;j++){
      const distance=stations[j]-c.s
      if(distance<.5||distance>27||row.values[j]<0||prev[j]<0)continue
      const region=distance<6?'near':distance<14?'mid':'far',delta=Math.abs(row.values[j]-prev[j])
      bins[region].push(delta)
      if(delta>10){
        const m=Math.floor(stations[j])
        spikes[m]=(spikes[m]||0)+1
      }
      if(isolate){
        const key=f*stations.length+j
        if(pass==='game'&&delta>10)events.set(key,{f,region,s:stations[j],d:(j%20<10?-1:1)*(1.85+.245*(j%10)),distance,game:delta})
        if(pass!=='game'&&events.has(key))events.get(key)[pass]=delta
      }
    }
    prev=row.values
  }
  const result={begin,end:c.s,speeds,times,points:points.length,spikes}
  for(const [name,samples] of Object.entries(bins)){
    samples.sort((a,b)=>a-b)
    const q=f=>samples[Math.floor(f*samples.length)]
    result[name]={n:samples.length,mean:samples.reduce((a,b)=>a+b,0)/samples.length,
      p95:q(.95),p99:q(.99),over10:samples.filter(v=>v>10).length}
    assert(samples.length>1000)
  }
  await p.close()
  return result
}
try{
  report.public=await run(false)
  if(isolate){
    assert(tag)
    for(const pass of ['ground','pigment']){
      report[pass]=await run(false,pass)
      assert.deepEqual(report.public.times,report[pass].times)
      assert.deepEqual(report.public.speeds,report[pass].speeds)
    }
    const byRegion={}
    for(const region of ['near','mid','far']){
      const rows=[...events.values()].filter(r=>r.region===region)
      assert(rows.every(r=>isFinite(r.ground)&&isFinite(r.pigment)))
      byRegion[region]={n:rows.length,
        under10Ground:rows.filter(r=>r.ground<=10).length,
        under10PigmentOnly:rows.filter(r=>r.ground>10&&r.pigment<=10).length,
        stillOver10:rows.filter(r=>r.ground>10&&r.pigment>10).length,
        timingLine:rows.filter(r=>Math.abs(r.s-1600)<.5).length,
        worst:rows.sort((a,b)=>b.game-a.game).slice(0,5)}
    }
    report.events=byRegion
  }
  if(!tag){
    report.unfiltered=await run(true)
    assert.deepEqual(report.public.times,report.unfiltered.times)
    assert.deepEqual(report.public.speeds,report.unfiltered.speeds)
  }
  assert.deepEqual(report.errors,[])
  console.log(JSON.stringify(report))
  writeFileSync(dir+'road-motion'+(compact?'-compact':'')+(tag?'-'+tag:'')+'.json',JSON.stringify(report,null,2),{flag:'wx'})
}finally{await browser.close();server.close()}
