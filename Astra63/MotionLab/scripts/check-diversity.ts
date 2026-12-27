/** Look for duplicated motion paths independently of duration, initial
 * placement, left/right presentation, labels or the mesh being worn. */
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {entries} from '../src/catalog'
import {createRig} from '../src/rig'
import type {Joint} from '../src/types'

const rig=createRig()
const samples=41
const points:Joint[]=['root','chest','head','forearmL','forearmR','gripL','gripR','shinL','shinR','footL','footR']
const mirror=(k:number)=>k<3?k:k%2?k+1:k-1
const v=new Vector3()
const traces=entries.filter(m=>m.theme==='modern').map(m=>{
  const data:number[]=[],reflected:number[]=[]
  rig.apply(m.sample(0))
  const origin=rig.bones.root.matrixWorld.clone().invert()
  for(let i=0;i<samples;i++){
    rig.apply(m.sample(i/(samples-1)))
    const positions=points.map(j=>v.setFromMatrixPosition(rig.bones[j].matrixWorld).applyMatrix4(origin).toArray())
    for(const [k,pos] of positions.entries()){
      data.push(...pos)
      const [x,y,z]=positions[mirror(k)]
      reflected.push(-x,y,z)
    }
  }
  // Subtract the rest pose, so changes of stance alone cannot evade this
  // comparison. A normalized retime or exact mirrored take has zero RMS.
  for(const values of [data,reflected]){
    for(let i=values.length-1;i>=0;i--) values[i]-=values[i%(points.length*3)]
  }
  return {code:m.code,data,reflected}
})

let best=Infinity,nearest='',comparisons=0
for(const [i,a] of traces.entries()){
  for(const b of traces.slice(i+1)){
    for(const [kind,sample] of [['normal',b.data],['mirrored',b.reflected]] as const){
      let sum=0
      for(let k=0;k<a.data.length;k++)sum+=(a.data[k]-sample[k])**2
      const rms=Math.sqrt(sum/(points.length*samples))
      comparisons++
      if(rms<best){best=rms;nearest=a.code+' / '+b.code+' '+kind}
    }
  }
}
console.log({motions:traces.length,samples,joints:points.length,comparisons,nearest,minimumRMSmm:best*1000})
assert.equal(traces.length,128)
assert.ok(best>.001,nearest+' has a duplicate or nearly identical path')
