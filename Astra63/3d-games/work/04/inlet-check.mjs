import {openGame} from './browser.mjs'
import {drains,surfaceAt} from './street.js'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='survey/'+process.argv[2]
await mkdir(folder)
let max=0,edgeChecks=0
// Any overlap of two or more distinct equal-radius disks contains a boundary intersection.
for(const [x,z] of drains){
  assert.equal(surfaceAt(x,z),'iron')
  for(let k=0;k<48;k++){
    const a=Math.PI*k/24,u=Math.cos(a),v=Math.sin(a)
    assert.equal(surfaceAt(x+u*.469,z+v*.469),'iron')
    assert.notEqual(surfaceAt(x+u*.471,z+v*.471),'iron')
    edgeChecks+=2
  }
  for(const [a,b] of drains){
    const h=Math.hypot(x-a,z-b)
    if(!h||h>17)continue
    const t=Math.sqrt(8.5**2-.25*h*h)/h
    const i=(x+a)/2-t*(b-z),j=(z+b)/2+t*(a-x)
    max=Math.max(max,drains.filter(([u,v])=>Math.hypot(i-u,j-v)<8.500001).length)
  }
}
assert(max<=3)
const {page,errors,close}=await openGame(true,{preview:process.argv.includes('--preview')})
try{
  await page.locator('#start').tap()
  const session=await page.context().newCDPSession(page)
  const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
  const info=await page.evaluate(()=>{
    const {audio:a,walls:w}=walkTest
    const f=a.step.bind(a)
    window.hits=[]
    a.step=(x,z,d)=>{f(x,z,d);hits.push({x,z,surface:a.surface,step:a.count})}
    return a.zones.filter(z=>z.type==='runoff').map(k=>[k.x,k.z,k.id,Math.min(...w.map(([x,z,r,b])=>Math.hypot(k.x-Math.max(x,Math.min(r,k.x)),k.z-Math.max(z,Math.min(b,k.z)))))])
  })
  assert.deepEqual(info.map(s=>s.slice(0,3)),drains)
  const minClear=Math.min(...info.map(s=>s[3]))
  console.log({max,edgeChecks,minClear})
  assert(minClear>.75)
  const go=async d=>{
    await touch('Start',[{x:105,y:723,id:1}])
    await touch('Move',[{x:105,y:631,id:1}])
    await page.waitForFunction(d=>walkTest.travel>d,d,{timeout:6000})
    await touch('End',[])
  }
  await go(2.52)
  await touch('Start',[{x:268,y:383,id:2}])
  await touch('Move',[{x:268,y:572,id:2}])
  await touch('End',[])
  await page.waitForTimeout(193)
  await page.screenshot({path:folder+'/touch.png'})
  await go(3.665)
  await page.waitForTimeout(258)
  const get=()=>page.evaluate(()=>{const {p,audio,travel}=walkTest,d=audio.zones.find(z=>z.type==='runoff');return {p,travel,level:d.node.gain.value,pan:d.pan.pan.value,ctx:audio.ctx.state,hits}})
  const step=await get()
  assert(step.hits.some(h=>h.surface==='iron')&&step.level>.1)
  const sides=[]
  for(const [a,b] of [[110,186],[186,110]]){
    await touch('Start',[{x:a,y:669,id:1}])
    await touch('Move',[{x:b,y:669,id:1}])
    await page.waitForFunction(right=>right?walkTest.p.x>.56:walkTest.p.x< -1.734,b>a)
    await touch('End',[])
    await page.waitForTimeout(440)
    sides.push(await get())
  }
  assert(sides[0].pan<-.59&&sides[1].pan>.59)
  assert.deepEqual(errors,[])
  await writeFile(folder+'/proof.json',JSON.stringify({info,max,edgeChecks,minClear,step,sides,errors},null,2))
  console.log(step,sides.map(k=>[k.p.x,k.pan]))
}finally{await close()}
