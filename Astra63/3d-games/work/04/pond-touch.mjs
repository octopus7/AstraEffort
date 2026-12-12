import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

// Observe real mesh orientations sent to the GPU on a touch journey from west to east.
function observe(){
  if(!sessionStorage.getItem('first')){
    localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([-12.818,24.538,Math.PI,-.293,false]))
    sessionStorage.setItem('first','1')
  }
  const gl=WebGL2RenderingContext.prototype,get=gl.getUniformLocation,set=gl.uniformMatrix4fv,names=new WeakSet()
  window.angles={pole:[],frog:[]}
  gl.getUniformLocation=function(prog,k){
    const u=get.call(this,prog,k)
    if(u&&k==='modelMatrix')names.add(u)
    return u
  }
  gl.uniformMatrix4fv=function(...args){
    if(names.has(args[0])&&window.walkTest?.playing){
      const m=args[2]
      const cane=Math.abs(m[12]+7.602)<.001&&Math.abs(m[13]-1.042)<.001
      const frog=Math.abs(m[12]+9.237)<.001&&Math.abs(m[13]-.763)<.001
      if(cane||frog){
        const {p,audio,frame}=walkTest,s=audio.zones.find(a=>a.type==='clack')
        const data=cane?angles.pole:angles.frog
        if(data.at(-1)?.frame!==frame)data.push({frame,x:p.x,z:p.z,n:s.serial,age:audio.ctx.currentTime-s.struck,
          a:cane?Math.atan2(m[1],-m[0]):Math.atan2(-m[8],-m[10]),scale:Math.hypot(m[4],m[5],m[6])})
      }
    }
    return set.apply(this,args)
  }
}
const {page,errors,close}=await openGame(true,{preview:process.argv.includes('--preview'),setup:p=>p.addInitScript(observe)})
const steps=[]
async function point(label){
  const v=await page.evaluate(()=>{
    const {playing,p,audio,travel}=walkTest
    return {p,travel,playing,muted:audio.muted,context:audio.ctx?.state||'none',steps:audio.count,
      pond:audio.zones.filter(z=>z.type==='clack'||z.type==='frog').map(a=>[a.serial,a.node.gain.value])}
  })
  steps.push({label,...v})
  return v
}
try{
  const cdp=await page.context().newCDPSession(page)
  const send=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
  async function drag(x,y,f){
    await send('touchStart',{x:118,y:689,id:1})
    await send('touchMove',{x:118+x,y:689+y,id:1})
    await page.waitForFunction(f,null,{timeout:9400})
    await send('touchEnd')
  }
  await page.locator('#start').tap()
  await point('walk east')
  await drag(-93,0,()=>walkTest.p.x> -8.468)
  const front=await point('pool')
  await page.waitForFunction(()=>{
    const a=walkTest.audio,k=a.zones.find(v=>v.type==='clack')
    return k.serial>=2&&a.ctx.currentTime-k.struck>.594
  },null,{timeout:12800})
  if(process.argv.includes('--view'))console.log((await page.screenshot({type:'jpeg',quality:88})).toString('base64'))
  await page.waitForTimeout(2413)
  const traces=await page.evaluate(()=>window.angles)
  function range(data,k){
    const a=data.map(m=>m[k])
    return {min:Math.min(...a),max:Math.max(...a),n:a.length}
  }
  const view=traces.pole.filter(m=>m.n===2)
  const motion={pole:range(view,'a'),frog:range(traces.frog,'a'),nod:range(traces.frog,'scale'),
    empty:view.find(m=>m.age>.565),hit:view.find(m=>m.age>=1.42),rebound:view.find(m=>m.age>=1.61)}
  console.log(motion)
  assert(motion.pole.min<-.48&&motion.pole.max>.303&&motion.hit.a>.258&&motion.rebound.a>.296)
  assert(motion.frog.max>.09&&motion.frog.min<-.19&&motion.nod.min<.965&&motion.nod.max>1.02)
  await drag(0,-84,()=>walkTest.p.z>26.095)
  await page.waitForTimeout(104)
  const rim=await point('rim')
  assert(rim.p.z>26.09&&rim.p.z<=26.12101)
  await drag(0,86,()=>walkTest.p.z<24.814)
  await drag(-91,0,()=>walkTest.p.x> -4.098)
  const clear=await point('gone east')
  assert(clear.steps>=11)
  await page.locator('#sound').tap()
  await page.locator('#pause').tap()
  await page.reload()
  await page.waitForFunction(()=>window.walkTest&&walkTest.frame>4)
  const prev=await point('reload')
  assert(prev.muted&&!prev.playing&&prev.context==='none'&&Math.hypot(prev.p.x-clear.p.x,prev.p.z-clear.p.z)<.002)
  await page.locator('#start').tap()
  await page.locator('#sound').tap()
  await page.waitForTimeout(599)
  const on=await point('resume')
  assert(on.playing&&!on.muted&&on.context==='running')
  assert.deepEqual(errors,[])
  console.log(JSON.stringify(steps))
  if(process.argv.includes('--save')){
    const dir='survey/'+process.argv[2]
    await mkdir(dir)
    await writeFile(dir+'/checks.json',JSON.stringify({viewport:[390,844],steps,motion,errors},null,2),{flag:'wx'})
  }
}finally{await close()}
