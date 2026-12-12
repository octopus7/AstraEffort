import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const get=async name=>{
  const folder='survey/'+name+'011/'
  const {stages,errors,measures:{walk,rest}}=JSON.parse(await readFile(folder+'summary.json','utf8'))
  assert.deepEqual(errors,[])
  const context=createCanvas(1280,720).getContext('2d')
  let clipped={}
  for(let file of ['tank','close','still']){
    context.drawImage(await loadImage(folder+file+'.png'),0,0)
    const {data}=context.getImageData(124,196,1032,304)
    let n=0
    for(let j=0;j<data.length;j+=4)if(data[j]>=250&&data[j+1]>=250&&data[j+2]>=250)n++
    clipped[file]=n
  }
  return {clipped,steps:stages.at(-1).steps,travel:stages.at(-1).travel,
    foot:walk.foot.p95,high:walk.upperFoot.p95,kitchen:walk.kitchen.p95,roof:walk.canopy.p95,
    masterPeak:walk.peak.max,restFoot:rest.foot.max,bubbles:rest.bubbles.p95}
}
const before=await get('before'),after=await get('after')
let changeDB={}
for(const key of ['foot','high','kitchen','roof','masterPeak'])changeDB[key]=20*Math.log10(after[key]/before[key])
const result={before,after,changeDB}
console.log(result)
assert.equal(before.steps,after.steps)
assert(Math.abs(before.travel-after.travel)<.18)
assert.equal(after.restFoot,0)
assert(changeDB.high< -6)
assert(after.foot>after.roof&&after.bubbles>after.roof)
assert(Object.keys(after.clipped).every(k=>after.clipped[k]<before.clipped[k]))
await writeFile('market-011.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'})

