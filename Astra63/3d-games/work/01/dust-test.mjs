// Diagnostic only. Read the real framebuffer immediately before and after
// the dust draw, leaving scene state, camera, depth and colours untouched.
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder='review/round-'+(process.argv[2]||'current')
const step=process.argv[3]||'after'
mkdirSync(folder,{recursive:true})
const errors=[],shots=[]
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    let callback,t,probe,stats
    window.requestAnimationFrame=f=>{callback=f;return 1}
    const proto=WebGL2RenderingContext.prototype,draw=proto.drawElementsInstanced
    proto.drawElementsInstanced=function(...args){
      if(!probe||this.getParameter(this.FRAMEBUFFER_BINDING))return draw.apply(this,args)
      const prog=this.getParameter(this.CURRENT_PROGRAM)
      if(this.getAttribLocation(prog,'centre')<0||this.getAttribLocation(prog,'style')<0)return draw.apply(this,args)
      const w=1280,h=360,read=()=>{
        const b=new Uint8Array(4*w*h)
        this.readPixels(0,0,w,h,this.RGBA,this.UNSIGNED_BYTE,b)
        return b
      }
      const a=read()
      draw.apply(this,args)
      const b=read()
      let total=0,strong=0,sum=0,peak=0,top=720,body=0
      const mean=[0,0,0]
      for(let i=0;i<w*h;i++){
        const x=i%w,y=719-Math.floor(i/w)
        let diff=0
        for(let j=0;j<3;j++)diff+=Math.abs(b[i*4+j]-a[i*4+j])/3
        if(diff>=4){
          total++
          if(y<514&&x>526&&x<740)body++
          top=Math.min(top,y)
          sum+=diff
          peak=Math.max(peak,diff)
          if(diff>=18)strong++
          for(let j=0;j<3;j++)mean[j]+=b[i*4+j]/255
        }
      }
      stats={total,strong,body,peak:+peak.toFixed(1),top,mean:mean.map(v=>+(255*v/Math.max(1,total)).toFixed(2)),
        meanChange:+(sum/Math.max(1,total)).toFixed(2),instances:args[4],triangles:args[4]*args[1]/3,
        sampledShadow:['sunDepth','bodyDepth','sunFilter','ores'].filter(k=>this.getUniformLocation(prog,k)!==null),gl:this.getError()}
    }
    window.step=(n,name)=>{
      if(!t){t=performance.now();callback(t)}
      stats=null
      for(let i=0;i<n;i++){probe=name&&i===n-1;t+=100;callback(t)}
      return {name,t:document.getElementById('elapsed').textContent,kph:document.getElementById('kph').textContent,stats}
    }
  })
  await p.goto(server.url)
  await p.evaluate(()=>document.fonts.ready)
  const adv=async(n,name)=>{
    const v=await p.evaluate(([n,name])=>step(n,name),[n,name])
    if(name)shots.push(v)
  }
  await adv(1)
  await p.keyboard.press('Enter')
  await p.keyboard.down('ArrowUp')
  await adv(67,'approach')
  await adv(3)
  await p.keyboard.down('ArrowRight')
  await p.keyboard.down('Space')
  await adv(3,'drift')
  await adv(2,'release')
  await adv(1,'locked')
  await p.keyboard.up('ArrowRight')
  await p.keyboard.up('Space')
  await adv(4,'burst')
  await adv(2,'shade')
  await adv(2,'exit')
  await adv(2,'sun')
  await p.keyboard.up('ArrowUp')
  await p.keyboard.down('ArrowDown')
  await adv(3,'brake')
  await adv(27,'stopped')
  await p.keyboard.up('ArrowDown')
  await p.keyboard.press('KeyR')
  await adv(1,'reset')
  const report={utc:new Date().toISOString(),browser:browser.version(),shots,errors}
  console.log(JSON.stringify(report))
  writeFileSync(folder+'/dust-'+step+'.json',JSON.stringify(report,null,2))
  assert.deepEqual(errors,[])
  for(const s of shots.slice(0,-2)){
    assert(s.stats&&s.stats.total>0&&s.stats.gl===0)
    if(step==='after')assert.equal(s.stats.sampledShadow.length,4)
  }
  for(const s of shots.slice(-2))assert.equal(s.stats,null)
  if(step==='after'){
    const prev=JSON.parse(readFileSync(folder+'/dust-before.json','utf8'))
    assert.deepEqual(shots.map(s=>[s.t,s.kph]),prev.shots.map(s=>[s.t,s.kph]))
  }
}finally{await browser.close();server.close()}
