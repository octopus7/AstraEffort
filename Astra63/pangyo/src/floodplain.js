import * as T from 'three'
import {sections,bands,spans,spanX} from './waterway.js'

// All city surfaces share the same wet material. Only the river strip is
// tessellated. Leaving the street plane out here exposes the lower promenade.
export function cityGround(){
 const position=[],zone=[],index=[]
 const kinds={slope:1,grass:1,path:2,verge:3,stone:4,water:5}
 function quad(a,b,c,d,kind=0){
  const i=zone.length
  position.push(...a,...b,...c,...d)
  zone.push(kind,kind,kind,kind)
  index.push(i,i+1,i+2,i+2,i+1,i+3)
 }
 const west=sections[0].x,east=sections.at(-1).x
 for(const [a,b] of [[-1056,west],[east,480]]){
  quad([a,0,-1280],[a,0,256],[b,0,-1280],[b,0,256])
 }
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i]
  const point=(row,k)=>[row.x,row.y.at(k),row.z.at(k)]
  quad([a.x,0,-1280],point(a,0),[b.x,0,-1280],point(b,0))
  for(let k=0;k<bands.length;k++){
   quad(point(a,k),point(a,k+1),point(b,k),point(b,k+1),kinds[bands[k]])
  }
  quad(point(a,-1),[a.x,0,256],point(b,-1),[b.x,0,256])
 }
 // Roadway markings and sidewalks carry over the elevated spans.
 for(const span of spans)if(span.id==='avenue'){
  const p=(z,d)=>[spanX(span,z)+d*span.half,.047,z]
  quad(p(span.min,-1),p(span.max,-1),p(span.min,1),p(span.max,1))
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geom.setAttribute('zone',new T.Float32BufferAttribute(zone,1))
 geom.setIndex(index)
 return geom
}
