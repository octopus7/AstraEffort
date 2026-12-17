import * as THREE from 'three'
import {hash,clamp,brick,timber,lime,clay} from './form.js'

// Chart values describe positions within a quadrant of the painted sheet.
// Crops are fitted per part and never wrapped, so no knot repeats on a beam
// and no tile has a reflected centre seam. Stone needs all three axes.
export function layOutPigments(geometry){
  const {params,position,grain,normal}=geometry.attributes
  const n=position.count,coords=new Float32Array(n*3),parts=new Map()
  for(let i=0;i<n;i++){
    const kind=params.getX(i)
    if(kind>clay)continue
    const seed=params.getY(i)
    const u=grain.getX(i),v=grain.getY(i)
    if(kind===lime){
      const x=position.getX(i),z=position.getZ(i)
      // Match the two halves of the gable. The opposite faces have their
      // own orientation and offsets so damaged spots don't line up.
      if(Math.abs(normal.getX(i))>.7){
        coords[i*3]=x>0?.50+u/653:.50-u/709
        coords[i*3+1]=x>0?.957-(v-124)/571:.11+(v-81)/600
      }else{
        coords[i*3]=z>0?.50+u/719:.5-u/740
        coords[i*3+1]=z>0?.965-(v-105)/738:.934-(v-77)/656
      }
      continue
    }
    let part=parts.get(seed)
    if(!part){
      part={kind,seed,lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]}
      parts.set(seed,part)
    }
    for(let j=0;j<3;j++){
      const t=kind===brick?position.array[i*3+j]:(j===0?u:j===1?v:0)
      coords[i*3+j]=t
      if(t<part.lo[j])part.lo[j]=t
      if(t>part.hi[j])part.hi[j]=t
    }
  }
  for(const part of parts.values()){
    const {lo,hi,kind,seed}=part
    const size=hi.map((t,j)=>t-lo[j])
    const field=kind===brick?295+hash(seed+1)*94:kind===clay?342+hash(seed+4)*148:306+hash(seed+4)*122
    const across=kind===timber?Math.max(field*.68,size[1]):Math.max(field,...size)
    const scales=[kind===timber?Math.max(field*1.24,size[0]):across,across,across]
    for(let j=0;j<3;j++){
      const s=1/scales[j]
      const flip=hash(seed+j*3+13)<.5
      // Use the non-overlapping margin between the swatch and the piece as
      // a deterministic random offset. All faces of each part remain coherent.
      const crop=hash(seed+10.7*j)*(1-size[j]*s)
      hi[j]=flip?-s:s
      lo[j]=flip?1-crop+lo[j]*s:crop-lo[j]*s
    }
  }
  const packed=new Uint16Array(coords.length)
  for(let i=0;i<n;i++){
    const kind=params.getX(i)
    if(kind>clay)continue
    const part=parts.get(params.getY(i))
    for(let j=0;j<3;j++){
      const k=i*3+j
      const t=kind===lime?coords[k]:coords[k]*part.hi[j]+part.lo[j]
      packed[k]=Math.round(65535*clamp(t))
    }
  }
  geometry.setAttribute('chart',new THREE.BufferAttribute(packed,3,true))
}
