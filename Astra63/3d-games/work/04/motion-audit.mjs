// Sample the rendered image during a four-pixel pan at the optical centre.
// The camera moves in 1/8-pixel increments, with a small paired upward movement.
// Readback stalls the GPU. Only performance.mjs (without readback) is used to report frame time.
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const out='survey/'+process.argv[2]
await mkdir(out)
const {page,errors,close}=await openGame()
const stats={}
const advance=async(key,until)=>{
  await page.keyboard.down(key)
  await page.waitForFunction(until)
  await page.keyboard.up(key)
}
const views=[
  ['entry',[-.34,16.07,.053,.059],{bike:[230,446,275,220],cables:[585,0,192,256],tower:[638,162,78,185],shop:[1068,332,184,152],neon:[383,26,190,191]}],
  ['pier',[26.716,-4.212,-1.554,.381],{wheel:[390,66,500,434],rail:[204,532,849,133]}],
  ['market',[-29.14,-8.31,3.153,.292],{umbrellas:[269,2,660,372]}],
  ['water',[-1.12,-27.51,-.031,-.116],{harbour:[60,90,1160,324]}]
]
try{
  await page.click('#start')
  await page.waitForTimeout(660)
  stats.context=await page.evaluate(()=>{
    const gl=document.getElementById('view').getContext('webgl2')
    return {samples:gl.getParameter(gl.MAX_SAMPLES),supported:Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA8,gl.SAMPLES)),width:gl.drawingBufferWidth,height:gl.drawingBufferHeight}
  })
  stats.views={}
  for(const [name,pose,rects] of views){
    await page.evaluate(async ([x,z,yaw,pitch])=>{
      Object.assign(walkTest.p,{x,z,yaw,pitch})
      for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)
    },pose)
    await page.screenshot({path:out+'/'+name+'.png'})
    const result=await page.evaluate(async({pose,rects})=>{
      const gl=document.getElementById('view').getContext('webgl2')
      const focal=360/Math.tan(33*Math.PI/180)
      const boxes=Object.entries(rects).map(([label,[x,y,w,h]])=>({
        label,x,y:720-y-h,w,h,pixels:new Uint8Array(4*w*h),last:new Float32Array(w*h),prev:new Float32Array(w*h),sum:0,n:0,large:0,d1:0,d2:0,contrast:0
      }))
      for(let frame=0;frame<=32;frame++){
        walkTest.p.yaw=pose[2]+(frame-16)/8/focal
        walkTest.p.pitch=pose[3]+(frame-16)/19/focal
        await new Promise(requestAnimationFrame)
        for(const b of boxes){
          const {x,y,w,h,pixels:p,last,prev}=b
          gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p)
          for(let i=0;i<w*h;i++){
            const j=i*4,l=.2126*p[j]+.7152*p[j+1]+.0722*p[j+2]
            if(frame>1){
              b.sum+=l
              b.n++
              const diff=l-last[i]
              if(Math.abs(diff)>35)b.large++
              b.d1+=diff*diff
              b.d2+=(diff-last[i]+prev[i])**2
              if(i>=w&&i%w)b.contrast+=Math.abs(l-last[i-1])+Math.abs(l-last[i-w])
            }
            prev[i]=last[i];last[i]=l
          }
        }
      }
      const r={}
      for(const {label,n,sum,large,d1,d2,contrast} of boxes)
        r[label]={n,mean:sum/n,large,rms:Math.sqrt(d1/n),second:Math.sqrt(d2/n),gradient:contrast/n}
      return {rects,r,samples:walkTest.samples,error:gl.getError()}
    },{pose,rects})
    stats.views[name]=result
    console.log(name,Object.entries(result.r).map(([label,r])=>[label,r.large,r.rms.toFixed(2),r.second.toFixed(2),r.gradient.toFixed(2)]))
    assert.equal(result.error,0)
    assert(Object.values(result.r).every(r=>r.mean>5&&r.rms>0))
    if(name==='entry'){
      await advance('w',()=>walkTest.travel>=2.24)
      await advance('ArrowLeft',()=>walkTest.p.yaw>.533)
      await advance('ArrowDown',()=>walkTest.p.pitch<-.281)
      await page.waitForTimeout(550)
      stats.player=await page.evaluate(()=>({p:walkTest.p,travel:walkTest.travel,steps:walkTest.audio.count}))
      await page.screenshot({path:out+'/cafe.png'})
      assert(stats.player.steps>1)
    }
  }
  stats.errors=errors
  assert.deepEqual(errors,[])
  console.log(stats.context,stats.player)
  await writeFile(out+'/results.json',JSON.stringify(stats,null,2)+'\n')
}finally{await close()}

