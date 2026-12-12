import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from './server.mjs'
const folder='review/round-'+(process.argv[2]||'current')
mkdirSync(folder,{recursive:true})
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype
    const found=window.proof={layers:false,material:{},frames:[],glErrors:[],glass:{draws:0,invalid:0,passes:[]},lenses:{draws:0,invalid:0,samples:[]}}
    let callback,time,frame=0
    window.requestAnimationFrame=fn=>{callback=fn;return 1}
    window.tick=n=>{
      if(!time){time=performance.now();callback(time)}
      while(n--){frame++;time+=100;callback(time)}
      return document.getElementById('elapsed').textContent
    }
    const make=gl.shaderSource,lookup=gl.getUniformLocation,put=gl.uniform1f
    const names=new WeakMap()
    // Observe only the linked glass programs. The body and all four panes
    // are drawn by the original public build. No colour output is altered.
    const panes=new WeakSet(),glass=new WeakSet(),filters=new WeakSet(),optics=new WeakSet()
    const attach=gl.attachShader,use=gl.useProgram,draw=gl.drawArrays
    let glassActive=false,opticActive=false
    gl.attachShader=function(program,shader){
      if(panes.has(shader))glass.add(program)
      if(filters.has(shader))optics.add(program)
      return attach.call(this,program,shader)
    }
    gl.useProgram=function(program){
      glassActive=glass.has(program);opticActive=optics.has(program)
      return use.call(this,program)
    }
    gl.drawArrays=function(mode,first,count){
      if(glassActive){
        const g=found.glass
        g.draws++
        const face=this.getParameter(this.FRONT_FACE)===this.CW?'back':'front'
        if(!g.passes.includes(face))g.passes.push(face)
        if(!this.isEnabled(this.BLEND)||this.getParameter(this.BLEND_SRC_RGB)!==this.ONE||
          this.getParameter(this.BLEND_DST_RGB)!==this.ONE_MINUS_SRC_ALPHA||count!==2400)g.invalid++
      }
      if(opticActive){
        const r=found.lenses
        r.draws++
        if(!this.isEnabled(this.BLEND)||!this.isEnabled(this.CULL_FACE)||this.getParameter(this.BLEND_SRC_RGB)!==this.ONE||
          this.getParameter(this.BLEND_DST_RGB)!==this.ONE_MINUS_SRC_ALPHA||count!==1296)r.invalid++
        // Read the same pixels around the actual lens pass. No lighting
        // or transforms are changed in this test of the public build.
        if([36,56,72,76,80,90,100].includes(frame)){
          const snap=()=>{
            const buf=new Uint8Array(1280*320*4)
            this.readPixels(0,0,1280,320,this.RGBA,this.UNSIGNED_BYTE,buf)
            return buf
          }
          const a=snap(),out=draw.call(this,mode,first,count),b=snap()
          let changed=0,red=0,sum=0
          for(let i=0;i<a.length;i+=4){
            const d=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3
            if(d<2)continue
            changed++;sum+=d;red+=b[i]-a[i]
          }
          r.samples.push({frame,changed,mean:sum/changed,red: red/changed})
          return out
        }
      }
      return draw.call(this,mode,first,count)
    }
    gl.shaderSource=function(shader,text){
      if(text.includes('#define OPTIC')&&text.includes('pass*pass')&&text.includes('F_Schlick'))filters.add(shader)
      if(text.includes('#define LAMINATE')&&text.includes('pass*pass')&&text.includes('F_Schlick'))panes.add(shader)
      if(text.includes('BRDF_GGX_Clearcoat')&&text.includes('localSky')&&text.includes('F_Schlick'))found.layers=true
      return make.call(this,shader,text)
    }
    gl.getUniformLocation=function(p,n){
      const u=lookup.call(this,p,n)
      if(u&&['roughness','metalness','clearcoat','clearcoatRoughness','ior'].includes(n))names.set(u,n)
      return u
    }
    gl.uniform1f=function(loc,value){
      const key=names.get(loc)
      if(key){
        const list=found.material[key]??=[]
        if(!list.includes(value))list.push(value)
      }
      return put.call(this,loc,value)
    }
    // Sample the actual completed cube faces as the browser switches
    // targets. These synchronous readbacks never run in the timing test.
    const bind=gl.bindFramebuffer,samples=new Uint8Array(128*128*4)
    gl.bindFramebuffer=function(target,next){
      if(!next&&target===this.FRAMEBUFFER&&this.getParameter(this.FRAMEBUFFER_BINDING)){
        const vp=this.getParameter(this.VIEWPORT)
        if(vp[2]===128&&vp[3]===128){
          const face=this.getFramebufferAttachmentParameter(target,this.COLOR_ATTACHMENT0,this.FRAMEBUFFER_ATTACHMENT_TEXTURE_CUBE_MAP_FACE)-this.TEXTURE_CUBE_MAP_POSITIVE_X
          if(face>=0&&face<6){
            this.readPixels(0,0,128,128,this.RGBA,this.UNSIGNED_BYTE,samples)
            const e=this.getError()
            if(e)found.glErrors.push(e)
            let hash=2166136261,extended=0,peak=1
            for(const v of samples)hash=Math.imul(hash^v,16777619)
            for(let i=3;i<samples.length;i+=4)if(samples[i]<255){
              extended++
              peak=Math.max(peak,6-5*samples[i]/255)
            }
            found.frames.push({frame,face,hash:hash>>>0,extended,peak})
          }
        }
      }
      return bind.call(this,target,next)
    }
  })
  await page.goto(server.url)
  const step=n=>page.evaluate(n=>tick(n),n)
  await step(1)
  await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter')
  await page.keyboard.down('ArrowUp');await step(70)
  await page.keyboard.down('ArrowRight');await page.keyboard.down('Space')
  await step(9)
  // Continue through the arch to sample its shadow and the high sky
  // as the car moves past the near ridge and the arch crosses the probe.
  await page.keyboard.up('Space');await page.keyboard.up('ArrowRight')
  const t=await step(24)
  const result=await page.evaluate(()=>window.proof)
  result.edge=128
  result.brightFrames=result.frames.filter(f=>f.extended>0).length
  result.maxScale=Math.max(...result.frames.map(f=>f.peak))
  result.uniqueInMotion=Array.from({length:6},(_,i)=>new Set(result.frames.filter(v=>v.frame>36&&v.face===i).map(v=>v.hash)).size)
  result.errors=errors;result.time=t;result.utc=new Date().toISOString()
  console.log({...result,frames:result.frames.length})
  writeFileSync(folder+'/probe.json',JSON.stringify(result,null,2))
  assert.deepEqual(errors,[]);assert.deepEqual(result.glErrors,[])
  assert(result.layers&&result.material.clearcoat.includes(1)&&result.material.clearcoatRoughness.includes(.115))
  assert([.078,.315,.255,.84,.89].every(v=>result.material.roughness.includes(v)))
  assert(result.uniqueInMotion.every(n=>n>=2))
  assert(result.brightFrames>0&&result.maxScale>1&&result.maxScale<6)
  assert(result.material.ior.includes(1.585)&&result.material.clearcoat.includes(.78))
  const l=result.lenses
  assert(l.draws>0&&l.invalid===0&&l.samples.length===7&&l.samples.every(x=>x.changed>250))
  assert(result.glass.draws>0&&result.glass.invalid===0&&result.glass.passes.length===2)
}finally{await browser.close();server.close()}
