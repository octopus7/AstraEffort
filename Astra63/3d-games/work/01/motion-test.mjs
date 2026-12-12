// Translation equivariance check. Re-render one live pose at the same
// timestamp after shifting only the test camera projection by one pixel.
// Compare the same rays after undoing that shift. The public game and
// archived PNG files are never modified by this diagnostic.
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {road,drive,carState} from './src/physics.js'
import assert from 'node:assert/strict'

const folder='review/round-'+(process.argv[2]||'current')
mkdirSync(folder,{recursive:true})
const file=folder+'/motion-'+(process.argv[3]||'after')+'.json'
const errors=[],shots=[]
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    let callback,t
    window.requestAnimationFrame=f=>{callback=f;return 1}
    window.step=n=>{
      if(!t){t=performance.now();callback(t)}
      for(let i=0;i<n;i++){t+=100;callback(t)}
      return document.getElementById('elapsed').textContent
    }
    window.metric=areas=>{
      const gl=document.querySelector('canvas').getContext('webgl2')
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      let dx=0,dy=0,draws=0
      const previous={}
      for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
        previous[k]=gl[k]
        gl[k]=function(...args){
          if(!gl.getParameter(gl.FRAMEBUFFER_BINDING)){
            const prog=gl.getParameter(gl.CURRENT_PROGRAM)
            const loc=gl.getUniformLocation(prog,'projectionMatrix')
            const m=loc&&gl.getUniform(prog,loc)
            if(m&&m[11]===-1){
              draws++
              const q=m.slice()
              q[8]-=2*dx/w;q[9]+=2*dy/h
              gl.uniformMatrix4fv(loc,false,q)
              previous[k].apply(gl,args)
              gl.uniformMatrix4fv(loc,false,m)
              return
            }
          }
          previous[k].apply(gl,args)
        }
      }
      const read=(x,y)=>{
        dx=x;dy=y;callback(t)
        const pixels=new Uint8Array(w*h*4)
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return pixels
      }
      const base=read(0,0),right=read(1,0),down=read(0,1),repeat=read(0,0)
      Object.assign(gl,previous)
      const parts={}
      for(const [name,x,y,width,height] of areas){
        const values=[]
        let sum=0,high=0,noise=0
        function delta(p,i,q,j){
          return (Math.abs(p[i]-q[j])+Math.abs(p[i+1]-q[j+1])+Math.abs(p[i+2]-q[j+2]))/3
        }
        for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){
          const k=4*((h-1-j)*w+i)
          noise+=delta(base,k,repeat,k)
          for(const v of [delta(base,k,right,k+4),delta(base,k,down,k-w*4)]){
            values.push(v);sum+=v
            if(v>=4)high++
          }
        }
        values.sort((a,b)=>a-b)
        parts[name]={rect:[x,y,width,height],pairs:values.length,mean:sum/values.length,p95:values[Math.floor(.95*values.length)],high,repeat:2*noise/values.length}
      }
      return {parts,draws,glError:gl.getError(),t:step(0),speed:document.getElementById('kph').textContent}
    }
  })
  const step=n=>page.evaluate(n=>step(n),n)
  await page.goto(server.url)
  await step(1)
  await page.keyboard.press('Enter')
  await page.keyboard.down('ArrowUp')
  const start=await step(35)
  const c=carState(),keys={left:0,right:0,up:1,down:0,hand:0}
  const tick=n=>{for(let i=0;i<n;i++)drive(c,keys,1/120)}
  tick(Math.round(Number(start.slice(3))*120))
  const regions={
    45:[['archLeft',40,94,213,184],['archRight',1025,97,205,165],['range',670,297,160,36],['sky',451,122,270,114]],
    95:[['sky',307,85,640,78],['range',475,209,186,43],['rock',359,221,58,38],['dirt',282,434,140,88]],
    200:[['crystal',873,218,200,112],['planet',975,119,186,105]],
    539:[['range',26,228,142,58],['rock',1003,163,138,79],['sky',288,54,280,84],['dirt',824,445,144,79]]
  }
  let pending=0
  for(let frame=1;frame<=539;frame++){
    const a=road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a
    const desired=a*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
    for(const [side,on] of [['left',desired< -5],['right',desired>5]]){
      if(!!keys[side]===on)continue
      if(pending){await step(pending);pending=0}
      keys[side]=+on
      await page.keyboard[on?'down':'up'](side==='left'?'ArrowLeft':'ArrowRight')
    }
    tick(12);pending++
    if(regions[frame]){
      await step(pending);pending=0
      const s=await page.evaluate(a=>metric(a),regions[frame])
      shots.push(s)
      console.log(s.t,s.speed,s.draws,JSON.stringify(s.parts))
      assert(s.draws>100&&s.glError===0)
      assert.equal(+s.speed,Math.round(c.v*3.6))
      for(const v of Object.values(s.parts))assert(v.repeat<.01)
    }
  }
  assert.deepEqual(errors,[])
  writeFileSync(file,JSON.stringify({utc:new Date().toISOString(),browser:browser.version(),shots,errors},null,2))
}finally{await browser.close();server.close()}
