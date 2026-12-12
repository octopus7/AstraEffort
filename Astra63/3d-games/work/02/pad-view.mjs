// Inspect the actual position buffers for the lit marine during WebGL draws.
// Only observe the uniforms, vertex arrays, visible controls and HUD.
import {open} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const [label,devices='480x320,568x320,640x360,844x390,640x480,1024x768',list='4,1,3']=process.argv.slice(2)
const dir='evidence/'+label
mkdirSync(dir)
const {page,browser,errors,close}=await open({touch:true,width:480,height:320})
const log={browser:browser.version(),errors,cases:[]}
function instrument(){
  const g=WebGL2RenderingContext.prototype
  const modes=new WeakMap(),programs=new WeakMap(),locs=new WeakMap(),buffers=new WeakMap(),arrays=new WeakMap()
  const wrap=(name,observe)=>{
    const real=g[name]
    g[name]=function(...args){const r=real.apply(this,args);observe(r,...args);return r}
  }
  let buffer,vao,program,render=[]
  wrap('bindBuffer',(_,type,b)=>{if(type===34962)buffer=b})
  wrap('bufferData',(_,type,src)=>{if(type===34962&&buffer&&src instanceof Float32Array)buffers.set(buffer,src)})
  wrap('bindVertexArray',(_,v)=>vao=v)
  wrap('vertexAttribPointer',(_,i,size)=>{
    if(size===3&&vao&&buffers.has(buffer)){
      if(!arrays.has(vao))arrays.set(vao,{})
      arrays.get(vao)[i]=buffers.get(buffer)
    }
  })
  wrap('getUniformLocation',(loc,p,key)=>{
    if(!loc)return
    if(key==='uDischarge'||key==='cue'&&modes.get(p)!==false)modes.set(p,true)
    if(key==='body')modes.set(p,false) // chitin also exposes cue
    if(key==='modelViewMatrix'||key==='projectionMatrix'){
      if(!programs.has(p))programs.set(p,{})
      locs.set(loc,{state:programs.get(p),key})
    }
  })
  wrap('getAttribLocation',(i,p,name)=>{
    if(i>=0&&name==='position'){
      if(!programs.has(p))programs.set(p,{})
      programs.get(p).position=i
    }
  })
  wrap('useProgram',(_,p)=>program=p)
  wrap('uniformMatrix4fv',(_,loc,transpose,data)=>{
    const a=locs.get(loc)
    if(a&&modes.get(program))a.state[a.key]=Array.from(data)
  })
  wrap('drawElements',(_,type,count)=>{
    if(!modes.get(program))return
    const {modelViewMatrix:m,projectionMatrix:p,position:i}=programs.get(program)
    const vertices=arrays.get(vao)?.[i]
    if(!vertices||!m||!p||p[11]!==-1)throw Error('Missing marine buffer '+count+'/'+i)
    render.push({m,p,vertices,count})
  })
  const ctx=document.querySelector('#overlay').getContext('2d'),{clearRect,fillText,arc}=ctx
  let tags,reticle,batches
  ctx.clearRect=function(...args){batches=render;render=[];tags=[];reticle=null;return clearRect.apply(this,args)}
  ctx.fillText=function(...args){tags.push(String(args[0]));return fillText.apply(this,args)}
  ctx.arc=function(x,y,r,...args){
    if(Math.abs(r-15*Math.max(.64,Math.min(innerWidth/1280,innerHeight/720)))<.0001)reticle=[x,y,r]
    return arc.call(this,x,y,r,...args)
  }
  window.reportPose=()=>{
    const buttons=['stick','fire','dodge','nova'].map(id=>{
      const b=document.getElementById(id).getBoundingClientRect()
      return {id,x:b.x+b.width/2,y:b.y+b.height/2,r:b.width/2}
    })
    const [stick]=buttons
    let min=1e9,max=0,minSight=1e9,inside=0,rim=1e9,off=0
    for(const {vertices:v,m,p} of batches){
      const fx=-innerWidth*.5*p[0],fy=innerHeight*.5*p[5]
      for(let i=0;i<v.length;i+=3){
        const a=v[i],b=v[i+1],c=v[i+2],z=a*m[2]+b*m[6]+c*m[10]+m[14]
        const x=innerWidth*.5+fx*(a*m[0]+b*m[4]+c*m[8]+m[12])/z
        const y=innerHeight*.5+fy*(a*m[1]+b*m[5]+c*m[9]+m[13])/z
        if(x<0||x>innerWidth||y<0||y>innerHeight){off++;continue}
        min=Math.min(x,min);max=Math.max(max,x)
        const d=(x-stick.x)**2+(y-stick.y)**2
        if(d<stick.r**2)inside++
        if(d<rim)rim=d
        if(reticle)minSight=Math.min(minSight,(x-reticle[0])**2+(y-reticle[1])**2)
      }
    }
    const at=(word,i)=>Number(tags[tags.indexOf(word)+i])
    const r=v=>Math.round(v*10)/10
    return {parts:batches.length,left:r(min),right:r(max),gap:r(Math.sqrt(rim)-stick.r),inside,off,
      aimGap:reticle?r(Math.sqrt(minSight)-reticle[2]):null,
      padAim:reticle?r(Math.min(...buttons.map(b=>Math.hypot(b.x-reticle[0],b.y-reticle[1])-b.r-reticle[2]))):null,
      hp:at('/ 100',-1),ammo:at('PULSE RIFLE',1),kills:tags.find(s=>/^\d+ \/ \d+$/.test(s)),buttons}
  }
}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const time=new Date('2026-12-12T14:10:00Z')
  await page.clock.install({time});await page.clock.pauseAt(new Date(+time+1000))
  await page.evaluate(instrument)
  const session=await page.context().newCDPSession(page)
  const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const advance=dt=>page.clock.fastForward(dt)
  for(const device of devices.split(',')){
    const [width,height]=device.split('x').map(Number)
    await page.setViewportSize({width,height})
    await advance(65)
    for(const map of list.split(',').map(Number)){
      await page.locator('#missions').tap()
      await page.locator('.mission').nth(map-1).tap()
      await advance(17);await advance(17)
      assert.equal(await page.locator('.playing').count(),1)
      const {buttons}=await page.evaluate(()=>reportPose())
      const [stick,fire,dash,pulse]=buttons
      const pt=(b,dx=0,dz=0)=>({x:b.x+dx*b.r*.8,y:b.y+dz*b.r*.8,id:b===stick?1:2})
      const rec={device,map,buttons,frames:[]}
      log.cases.push(rec)
      for(let f=0;f<=70;f++){
        if(f===5){await touch('touchStart',pt(stick,-1));await touch('touchStart',pt(stick,-1),pt(fire))}
        if(f===30)await touch('touchMove',pt(stick,1),pt(fire))
        if(f===35)await touch('touchMove',pt(stick,1),pt(dash))
        if(f===39)await touch('touchMove',pt(stick,1),pt(fire))
        if(f===59)await touch('touchMove',pt(stick,0,-1),pt(fire))
        if(f===65)await touch('touchMove',pt(stick,0,-1),pt(pulse))
        if(f===68)await touch('touchEnd')
        await advance(65)
        const {buttons,...row}=await page.evaluate(()=>reportPose())
        assert(row.parts>=13,'Missing parts '+JSON.stringify(row))
        rec.frames.push(row)
        if(!process.argv.includes('--lean')&&([0,24,37,57].includes(f)&&map===4||map!==4&&f===24&&width<600))
          await page.screenshot({path:dir+'/'+device+'-'+map+'-'+f+'.png'})
      }
      console.log(device,map,'min gap',Math.min(...rec.frames.map(f=>f.gap)),'inside',rec.frames.filter(f=>f.inside).length,'aim armor',rec.frames.filter(f=>f.aimGap<0).length,'ammo',rec.frames.at(-1).ammo)
      await page.locator('#pausegame').tap()
      await page.locator('[data-go=home]').tap()
    }
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify(log,null,2)+'\n')
  await close()
}
