// Test every column, directional reach and shared E/touch control without walking all 144 paths.
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {town} from './town.js'
import {sounds} from './mesh.js'
import {pickDrink} from './soda.js'
import {Scene,MeshBasicMaterial} from 'three'
import assert from 'node:assert/strict'
const folder='survey/'+process.argv[2]
await mkdir(folder)
const scene=new Scene()
town(scene,new MeshBasicMaterial())
let extent=0
scene.traverse(o=>{
  if(o.geometry?.attributes.position)for(const v of o.geometry.attributes.position.array){
    assert(Number.isFinite(v)&&Math.abs(v)<250)
    extent=Math.max(extent,Math.abs(v))
  }
})
const machines=sounds.filter(a=>a[0]==='vending')
let probes=0
for(const [,x,y,z,r,yaw,red] of machines){
  const sx=Math.sin(yaw),cz=Math.cos(yaw)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const u=.153*(i-2.5),d=1.153
    const p={x:x+sx*d+cz*u,y:1.61,z:z+cz*d-sx*u,pitch:Math.atan2(1.233+.283*j-1.61,d-.023),yaw}
    const k=pickDrink(p)
    assert(k&&k.i===i&&k.j===j&&k.kind===(i+2*j+(red?0:1))%6)
    assert(!pickDrink({...p,yaw:yaw+Math.PI}))
    probes++
  }
}
const logs=[]
for(let touch of [false,true]){
  const {page:p,errors,close}=await openGame(touch,{preview:process.argv.includes('--preview')})
  try{
    if(touch)await p.locator('#start').tap()
    else await p.click('#start')
    const aim=async(x,z,yaw,pitch)=>p.evaluate(([x,z,yaw,pitch])=>Object.assign(walkTest.p,{x,z,yaw,pitch}),[x,z,yaw,pitch])
    const phase=t=>p.waitForFunction(t=>walkTest.soda.age>=t&&walkTest.soda.age<5,t,{timeout:6000})
    const act=async()=>touch?p.locator('#sit').tap():p.keyboard.press('e')
    const name=touch?'touch':'keys'
    const capture=async id=>{
      logs.push(await p.evaluate(id=>{let k=walkTest.soda;return {id,age:k.age,count:k.count,visible:k.show,drink:k.order?.kind,seat:!!walkTest.rest.seated,label:document.querySelector('#sit span').textContent,hidden:document.querySelector('#sit').hidden}},name+id))
      await p.screenshot({path:folder+'/'+name+id+'.png'})
    }
    await aim(1.238,12.61,-Math.PI/2,.132)
    await p.locator('#sit').waitFor({state:'visible'})
    await p.waitForTimeout(391)
    await capture('near')
    await act()
    await phase(.18)
    await capture('choose')
    if(!touch)await act()
    await aim(1.238,12.61,-Math.PI/2,-.734)
    await phase(.692)
    await capture('tray')
    await aim(1.238,12.61,-Math.PI/2,-.158)
    await phase(2.123)
    await capture('open')
    await phase(3.936)
    await capture('back')
    await aim(1.238,12.61,Math.PI/2,-.114)
    await p.locator('#sit').waitFor({state:'hidden'})
    assert(await p.evaluate(()=>walkTest.soda.count===1&&walkTest.soda.order.kind===0&&!walkTest.soda.show&&!walkTest.rest.seated))
    assert.deepEqual(errors,[])
  }finally{await close()}
}
await writeFile(folder+'/proof.json',JSON.stringify({machines:machines.length,probes,extent,logs},null,2))
console.log({machines:machines.length,probes,logs})
