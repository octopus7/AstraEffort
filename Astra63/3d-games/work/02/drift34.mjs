// Track the same positions on the hive or forest floor during a stepped camera move.
// There is no HUD or capture file in this measurement. Bilinear sampling
// uses the projection and ground transform delivered to the GPU each frame.
import {open,pub} from './browser.mjs'
import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [mode='draft',size='1280x720']=process.argv.slice(2)
const [width,height]=size.split('x').map(Number)
const forest=process.argv.includes('--forest')
const draft=mode==='draft',out=forest?'evidence/round35/':'evidence/round34/'
const data=draft?(await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,format:'iife',target:'es2020',charset:'utf8',plugins:[gameShaders]})).outputFiles[0].contents:readFileSync(pub+'/game.js')
const {browser,page,close,errors}=await open({width,height})
const log={mode,width,height,version:browser.version(),sha256:createHash('sha256').update(data).digest('hex'),errors,runs:[]}
function instrument(forest){
  const gl=WebGL2RenderingContext.prototype,programs=new WeakMap(),locs=new WeakMap()
  const {getUniformLocation,uniformMatrix4fv,drawElements}=gl
  let floor,view
  gl.getUniformLocation=function(program,k){
    const l=getUniformLocation.apply(this,arguments)
    if(l){
      if(!programs.has(program))programs.set(program,{})
      const state=programs.get(program)
      locs.set(l,{k,state})
      if(k==='power'||k==='pulse'||k==='zone')state[k]=true
    }
    return l
  }
  gl.uniformMatrix4fv=function(l,tr,m){
    const u=locs.get(l)
    if(u){
      if(u.k==='projectionMatrix')u.state.projection=Array.from(m)
      if(u.k==='modelViewMatrix')view=u.state.power&&(forest?u.state.zone:u.state.pulse)?{m:Array.from(m),p:u.state.projection}:null
    }
    return uniformMatrix4fv.apply(this,arguments)
  }
  gl.drawElements=function(type,n){
    if(n===6&&view?.p?.[11]===-1&&!this.isEnabled(this.BLEND))floor=view
    return drawElements.apply(this,arguments)
  }
  const game=document.getElementById('world')
  const canvas=document.createElement('canvas')
  canvas.width=innerWidth;canvas.height=innerHeight
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const ctx=document.getElementById('overlay').getContext('2d'),clear=ctx.clearRect
  let series=[]
  window.startTrace=()=>{series=[]}
  window.endTrace=()=>{
    const n=series.length,acc=[],variation=[],details=[]
    let valid=0
    for(let i=0;i<series[0].length;i++){
      if(series.some(f=>!Number.isFinite(f[i])))continue
      valid++
      for(let j=1;j<n-1;j++){
        const a=series[j-1][i],b=series[j][i],d=series[j+1][i]
        acc.push(Math.abs(b-.5*(a+d)))
        variation.push(Math.abs(b-a))
        if(i%96&&Number.isFinite(series[j][i-1]))details.push(Math.abs(b-series[j][i-1]))
      }
    }
    const mean=a=>+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(4)
    acc.sort((a,b)=>a-b)
    return {frames:n,points:valid,samples:acc.length,secondDelta:mean(acc),p95:+acc[Math.floor(.95*acc.length)]?.toFixed(4),
      above8:acc.filter(v=>v>8).length,firstDelta:mean(variation),spatial:mean(details)}
  }
  ctx.clearRect=function(...args){
    if(floor){
      const {m,p}=floor
      c.drawImage(game,0,0,innerWidth,innerHeight)
      const b=c.getImageData(0,0,innerWidth,innerHeight).data
      const at=(x,y)=>{const i=4*(x+y*innerWidth);return .2126*b[i]+.7152*b[i+1]+.0722*b[i+2]}
      const row=[]
      for(let j=0;j<38;j++)for(let i=0;i<96;i++){
        const a=4.91+i*.035,d=-(17-3.8+j*.085)
        const z=m[14]+m[2]*a+m[6]*d
        const x=innerWidth*.5*(1-p[0]*(m[12]+m[0]*a+m[4]*d)/z)-.5
        const y=innerHeight*.5*(1+p[5]*(m[13]+m[1]*a+m[5]*d)/z)-.5
        if(x<2||x>=innerWidth-2||y<2||y>=innerHeight-2){row.push(NaN);continue}
        const l=Math.floor(x),t=Math.floor(y),u=x-l,v=y-t
        row.push((1-v)*((1-u)*at(l,t)+u*at(l+1,t))+v*((1-u)*at(l,t+1)+u*at(l+1,t+1)))
      }
      series.push(row)
    }
    return clear.apply(this,args)
  }
}
try{
  if(draft){
    await page.route('**/game.js',r=>r.fulfill({body:Buffer.from(data),contentType:'text/javascript'}))
    await page.reload()
  }
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const t=new Date('2026-12-13T00:00:00Z')
  await page.clock.install({time:t});await page.clock.pauseAt(new Date(+t+1000))
  await page.evaluate(instrument,forest)
  log.map=forest?'viridia':'hiveworld'
  for(const move of ['idle','strafe']){
    await page.locator('#missions').click()
    await page.locator('.mission').nth(forest?2:3).click()
    await page.clock.fastForward(17);await page.clock.fastForward(17)
    await page.evaluate(()=>startTrace())
    if(move==='strafe')await page.keyboard.down('d')
    for(let i=0;i<40;i++)await page.clock.fastForward(20)
    await page.keyboard.up('d')
    const row={move,...await page.evaluate(()=>endTrace())}
    assert(row.points>500&&row.frames===40)
    log.runs.push(row)
    console.log(width,move,JSON.stringify(row))
    await page.keyboard.press('p')
    await page.locator('[data-go=home]').click()
  }
  assert.deepEqual(errors,[])
  if(!draft)writeFileSync(out+mode+'-'+width+'-motion.json',JSON.stringify(log,null,2)+'\n',{flag:'wx'})
}finally{await close()}
