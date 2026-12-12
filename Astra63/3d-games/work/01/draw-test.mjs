// Count actual GL draws from the production game over the same keyboard race.
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {road,drive,carState,format} from './src/physics.js'
import assert from 'node:assert/strict'
const dir='review/round-'+(process.argv[2]||'029')
mkdirSync(dir,{recursive:true})
const stage=process.argv[3]||'after'
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    const setup=window.setup={main:0,aux:0,steel:0,fittings:0,draws:0}
    let frame,t,pass='main',program,counters=setup
    const cache=new Map(),proto=WebGL2RenderingContext.prototype
    const intercept=(name,fn)=>{
      const original=proto[name]
      proto[name]=function(...args){fn(this,...args);return original.apply(this,args)}
    }
    intercept('bindFramebuffer',(gl,mode,obj)=>{if(mode!==gl.READ_FRAMEBUFFER)pass=obj?'aux':'main'})
    intercept('useProgram',(_,p)=>program=p)
    for(const method of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
      intercept(method,(gl,...args)=>{
        if(!cache.has(program))cache.set(program,gl.getAttribLocation(program,'coating')>=0)
        const n=args[method.includes('Elements')?1:2]/3*(method.includes('Instanced')?args.at(-1):1)
        if(args[0]===gl.TRIANGLES){
          counters[pass]+=n
          if(cache.get(program)){counters.steel+=n;counters.fittings++}
        }
        counters.draws++
      })
    }
    window.requestAnimationFrame=f=>{frame=f;return 1}
    window.steps=n=>{
      const frames=[]
      for(let i=0;i<n;i++){
        counters={main:0,aux:0,steel:0,fittings:0,draws:0}
        if(!t)t=performance.now()
        else t+=100
        frame(t);frames.push(counters)
      }
      return {frames,time:document.getElementById(document.body.dataset.mode==='finish'?'final':'elapsed').textContent,speed:document.getElementById('kph').textContent}
    }
  })
  await p.goto(server.url)
  const run=n=>p.evaluate(n=>steps(n),n)
  await run(2);await p.keyboard.press('Enter');await p.keyboard.down('ArrowUp')
  const start=await run(35),c=carState(),keys={up:1,down:0,left:0,right:0,hand:0},frames=[]
  const tick=n=>{for(let i=0;i<n&&c.s<3200;i++)drive(c,keys,1/120)}
  tick(Math.round(Number(start.time.slice(3))*120))
  let waiting=0
  const flush=async()=>{
    if(!waiting)return
    const r=await run(waiting)
    assert.equal(r.time,format(c.t))
    frames.push(...r.frames)
    waiting=0
  }
  while(c.s<3200){
    const d=(road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a)*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
    for(const [key,on] of [['left',d< -5],['right',d>5]]){
      if(!!keys[key]===on)continue
      await flush();keys[key]=+on
      await p.keyboard[on?'down':'up'](key==='left'?'ArrowLeft':'ArrowRight')
    }
    tick(12);waiting++
    if(waiting>=16)await flush()
  }
  await flush()
  const stats={}
  for(const name of Object.keys(frames[0])){
    const a=frames.map(v=>v[name]).sort((a,b)=>a-b)
    stats[name]={min:a[0],avg:+(a.reduce((x,y)=>x+y)/a.length).toFixed(2),p95:a[Math.floor(a.length*.95)],max:a.at(-1)}
  }
  const glError=await p.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getError())
  const data={utc:new Date().toISOString(),browser:browser.version(),time:format(c.t),setup:await p.evaluate(()=>window.setup),count:frames.length,stats,errors,glError}
  console.log(data)
  assert.deepEqual(errors,[]);assert.equal(glError,0);assert(stats.steel.avg>5000)
  writeFileSync(dir+'/draw-'+stage+'.json',JSON.stringify({...data,frames}))
}finally{await browser.close();server.close()}
