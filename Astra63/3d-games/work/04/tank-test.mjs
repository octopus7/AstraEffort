// Sweep the actual generated fish meshes through multiple periods of the shader deformation.
import {Group,MeshBasicMaterial} from 'three'
import {nightMarket} from './market.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const parent=new Group(),update=nightMarket(parent,new MeshBasicMaterial())
const fish=parent.children.find(child=>child.children.length===11).children
const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
const pairs={}
let nearest=Infinity,overlap=0,frames=0,vertices=0
const fps=15,seconds=120
for(let frame=0;frame<=fps*seconds;frame++){
  const time=frame/fps
  update(time);frames++
  const boxes=[]
  for(let i=0;i<fish.length;i++){
    const m=fish[i]
    m.updateMatrix()
    const v=m.geometry.attributes.position,a=m.matrix.elements
    const phase=time*(4.4+.07*(16+i))+(16+i)*2.88
    const l=[Infinity,Infinity,Infinity],r=[-Infinity,-Infinity,-Infinity]
    for(let k=0;k<v.count;k++){
      const x=v.getX(k),s=Math.max(.211-x,0)
      const z=v.getZ(k)+.272*s*s*Math.sin(phase+6*x)
      const y=v.getY(k)+.28*Math.max(Math.abs(z)-.141,0)*Math.sin(phase)
      for(let axis=0;axis<3;axis++){
        const q=a[axis]*x+a[axis+4]*y+a[axis+8]*z+a[axis+12]
        l[axis]=Math.min(q,l[axis]);r[axis]=Math.max(q,r[axis])
      }
    }
    vertices+=v.count
    for(let axis=0;axis<3;axis++){
      min[axis]=Math.min(min[axis],l[axis]);max[axis]=Math.max(max[axis],r[axis])
    }
    for(const {low,high,center,index} of boxes){
      nearest=Math.min(nearest,center.distanceTo(m.position))
      if(l.every((n,j)=>n<high[j]&&r[j]>low[j])){overlap++;const key=index+"-"+i;pairs[key]=(pairs[key]||0)+1}
    }
    boxes.push({low:l,high:r,center:m.position,index:i})
  }
}
const result={fish:fish.length,seconds,fps,frames,vertices,min,max,nearest,overlap,pairs}
console.log(result)
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n',{flag:'wx'})
assert(min[0]>-3.14&&max[0]<3.14&&min[1]>.86&&max[1]<2.786&&min[2]>-.642&&max[2]<.662)
assert.equal(overlap,0)

