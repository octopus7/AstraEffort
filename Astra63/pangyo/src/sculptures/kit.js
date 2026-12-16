import * as T from 'three'

// Bake the small parts into indexed local meshes. One draw per finish, with
// each sculpture culled independently, even if it contains thousands of tiles.
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,16,10)
const finishes={}
for(const [key,roughness,metalness] of [['metal',.22,.69],['paint',.32,.12],['stone',.74,.014]]){
 finishes[key]=new T.MeshStandardMaterial({roughness,metalness,side:T.DoubleSide,vertexColors:true})
}
const up=new T.Vector3(0,1,0)
export function assemble(build){
 const parts=new Map(),color=new T.Color()
 const m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler()
 const a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3()
 function part(tint){
  const [rgb,key]=Array.isArray(tint)?tint:[tint,'paint']
  color.setHex(rgb)
  if(!parts.has(key))parts.set(key,{pos:[],norm:[],col:[],idx:[]})
  return parts.get(key)
 }
 function vertex({pos,norm,col},x,y,z){
  pos.push(x,y,z);norm.push(n.x,n.y,n.z);col.push(color.r,color.g,color.b)
 }
 function facet(tint,p1,p2,p3){
  const g=part(tint),base=g.pos.length/3
  n.fromArray(p1)
  a.fromArray(p2).sub(n);b.fromArray(p3).sub(n)
  n.crossVectors(a,b).normalize()
  vertex(g,...p1);vertex(g,...p2);vertex(g,...p3)
  g.idx.push(base,base+1,base+2)
 }
 function bake(tint,geo){
  const g=part(tint),base=g.pos.length/3
  const {position,normal}=geo.attributes
  nm.getNormalMatrix(m)
  for(let i=0;i<position.count;i++){
   a.fromBufferAttribute(position,i).applyMatrix4(m)
   n.fromBufferAttribute(normal,i).applyNormalMatrix(nm)
   vertex(g,a.x,a.y,a.z)
  }
  for(const j of geo.index.array)g.idx.push(base+j)
 }
 function shape(geo,tint,x,y,z,w,h,d,yaw=0,rx=0,rz=0){
  q.setFromEuler(e.set(rx,yaw,rz,'YXZ'))
  m.compose(a.set(x,y,z),q,b.set(w,h,d))
  bake(tint,geo)
 }
 function rod(tint,start,end,diameter,tip=diameter){
  a.fromArray(start);b.fromArray(end).sub(a)
  const length=b.length()
  if(length<1e-6)return
  a.addScaledVector(b,.5)
  q.setFromUnitVectors(up,b.normalize())
  m.makeRotationFromQuaternion(q).setPosition(a)
  bake(tint,new T.CylinderGeometry(tip/2,diameter/2,length,diameter>.55?32:9))
 }
 function ring(tint,center,rx,ry,d,...rot){
  const points=Array.from({length:32},(_,i)=>{
   const t=i*Math.PI/16
   return new T.Vector3(rx*Math.cos(t),ry*Math.sin(t),0)
  })
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(points,true),48,d*.5,7,true)
  shape(tube,tint,...center,1,1,1,...rot)
 }
 build({facet,rod,ring,box:(...p)=>shape(cube,...p),ellipsoid:(...p)=>shape(sphere,...p)})
 const root=new T.Group()
 for(const [key,{pos,norm,col,idx}] of parts){
  const geo=new T.BufferGeometry()
  for(const [name,data] of [['position',pos],['normal',norm],['color',col]]){
   geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
  }
  geo.setIndex(idx)
  root.add(new T.Mesh(geo,finishes[key]))
 }
 return root
}
