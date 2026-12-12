// Isolate the local GGX term on the actual public draw, with no flare,
// particle, GUI or input changes. No screenshot from this test is published.
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from './server.mjs'
const dir='review/round-'+(process.argv[2]||'031')
mkdirSync(dir,{recursive:true})
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype,make=gl.shaderSource,draw=gl.drawArrays
    const hook=gl.attachShader,use=gl.useProgram
    const fragments=new WeakSet(),alloy=new WeakSet()
    const result=window.proof={samples:[],errors:[],count:0}
    let active=null,frame=0,f,t
    window.requestAnimationFrame=fn=>{f=fn;return 1}
    window.step=n=>{
      if(!t){t=performance.now();f(t)}
      while(n--){t+=100;frame++;f(t)}
      return document.getElementById('elapsed').textContent
    }
    gl.shaderSource=function(shader,text){
      if(text.includes('#define NOZZLE')&&text.includes('BRDF_GGX(')&&text.includes('directLight.color=jetColor*')){
        text=text.replace('varying vec3 toPort;', 'varying vec3 toPort; uniform float localOff;')
          .replace('directLight.color=jetColor*','directLight.color=(1.-localOff)*jetColor*')
        fragments.add(shader)
      }
      return make.call(this,shader,text)
    }
    gl.attachShader=function(program,shader){
      if(fragments.has(shader))alloy.add(program)
      return hook.call(this,program,shader)
    }
    gl.useProgram=function(program){
      active=alloy.has(program)?program:null
      return use.call(this,program)
    }
    gl.drawArrays=function(mode,first,count){
      if(active)result.count++
      if(!active||![36,71,73,76,78,82,83].includes(frame))return draw.call(this,mode,first,count)
      if(this.getParameter(this.DEPTH_FUNC)!==this.LEQUAL||this.isEnabled(this.BLEND))throw Error('Unexpected depth or blend state')
      const off=this.getUniformLocation(active,'localOff')
      const motor=Array.from(this.getUniform(active,this.getUniformLocation(active,'motor')))
      const snap=setting=>{
        this.uniform1f(off,setting)
        draw.call(this,mode,first,count)
        const a=new Uint8Array(640*230*4)
        this.readPixels(320,0,640,230,this.RGBA,this.UNSIGNED_BYTE,a)
        return a
      }
      // Same opaque triangles, depth, transform, sun and environment.
      // Restore the normal pass before the transparent layers render.
      const a=snap(1),b=snap(0),repeat=snap(0)
      let pixels=0,peak=0,repeated=0
      const rgb=[0,0,0],columns=[]
      for(let i=0;i<a.length;i+=4){
        let max=0
        for(let j=0;j<3;j++){
          const delta=b[i+j]-a[i+j]
          rgb[j]+=delta
          max=Math.max(max,Math.abs(delta))
          repeated+=+(repeat[i+j]!==b[i+j])
        }
        if(max>=3){pixels++;columns.push((i/4)%640+320)}
        peak=Math.max(peak,max)
      }
      result.samples.push({frame,motor,triangles:count/3,pixels,peak,rgb,repeated,columns:[Math.min(...columns),Math.max(...columns)]})
      const e=this.getError()
      if(e)result.errors.push(e)
    }
  })
  await p.goto(server.url)
  await p.evaluate(()=>document.fonts.ready)
  const step=n=>p.evaluate(n=>step(n),n)
  await step(1)
  await p.keyboard.press('Enter');await p.keyboard.down('ArrowUp')
  await step(70)
  await p.keyboard.down('ArrowRight');await p.keyboard.down('Space')
  await step(6)
  await p.keyboard.up('ArrowRight');await p.keyboard.up('Space');await p.keyboard.up('ArrowUp')
  await step(1);await p.keyboard.down('ArrowUp')
  await step(4);await p.keyboard.up('ArrowUp');await p.keyboard.down('ArrowDown')
  const time=await step(1)
  const r=await p.evaluate(()=>window.proof)
  r.errors.push(...errors);r.browser=browser.version();r.utc=new Date().toISOString();r.time=time
  console.log(JSON.stringify(r))
  writeFileSync(dir+'/nozzle.json',JSON.stringify(r,null,2))
  assert.deepEqual(r.errors,[]);assert.equal(time,'00:04.742')
  assert.equal(r.samples.length,7)
  assert(r.samples.every(s=>s.repeated===0&&s.pixels>20&&s.peak>10))
  const [idle,,charging,ready,,boost,brake]=r.samples
  assert(idle.rgb[2]>idle.rgb[0]&&brake.rgb[2]>brake.rgb[0])
  assert(charging.motor[2]>0&&charging.motor[2]<1&&charging.rgb[0]>charging.rgb[2])
  assert(ready.motor[2]===1&&ready.rgb[1]>ready.rgb[2])
  assert(boost.motor[1]>.9&&boost.rgb[2]>boost.rgb[0]&&brake.motor[1]===0)
}finally{await browser.close();server.close()}
