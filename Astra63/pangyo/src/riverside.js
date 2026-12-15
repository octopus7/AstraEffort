import * as T from 'three'
import {batch,group,lettering} from './kit.js'
import {riverGroves} from './foliage.js'
import {section,bankAt,crossing,spans,spanX,widthAt} from './waterway.js'
import {inside,map,bounds} from './streets.js'

// Clumps of narrow tapered reeds, not the fuller branches on the upper bank.
function reedBeds(root,r){
 const placements=[],positions=[],colors=[]
 const v=(x,y,z,k)=>{positions.push(x,y,z);colors.push(.29*k,.45*k,.072*k)}
 for(let j=0;j<27;j++){
  const angle=j*2.4,x=Math.cos(angle)*r(),z=Math.sin(angle)*r()
  const h=.4+r()*.72,t=.13+r()*.37,dx=Math.sin(angle)*.053,dz=Math.cos(angle)*.053
  v(x-dx,0,z+dz,.27);v(x+dx,0,z-dz,.25);v(x*(1+t)+.137,h,z*(1+t),.96)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 function plant(x,y,z,w,h){
  placements.push(new T.Matrix4().makeRotationY(r()*6.28).scale(new T.Vector3(w,h,w)).setPosition(x,y-.13,z))
 }
 function finish(){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const mesh=new T.InstancedMesh(geo,mat,placements.length)
  placements.forEach((m,i)=>mesh.setMatrixAt(i,m))
  mesh.name='Reed beds';mesh.computeBoundingSphere();root.add(mesh)
 }
 return {plant,finish}
}

export function riverside(scene){
 const root=group(scene),kit=batch(root)
 root.name='Unjungcheon • riparian vegetation'
 const stone=new T.DodecahedronGeometry(.5,0)
 let seed=891
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const grove=riverGroves(root),reeds=reedBeds(root,r)
 const lamps=[]
 const lamp=(x,y,z,sign)=>{
  const col=0x425052
  kit.post(col,x,y+1.81,z,.104,3.62,.104)
  kit.post(0x677674,x,y+.25,z,.201,.497,.201)
  kit.block(col,x,y+3.49,z+.41*sign,.091,.075,.89)
  kit.post(col,x,y+3.42,z+.84*sign,.462,.115,.462)
  kit.strip(0xffdf9c,x,y+3.336,z+.84*sign,.336,.064,.328)
  lamps.push([x,z+.84*sign,x,z,y+3.31])
 }
 const nearBridge=(x,z,pad)=>spans.some(s=>s.min-2<=z&&s.max+2>=z&&Math.abs(x-spanX(s,z))<widthAt(s,z)+pad)
 for(let x=-242;x<233;x+=.71+r()*.49){
  const a=section(x)
  for(const d of [-1,1]){
   const shore=a.z[d<0?6:7],land=a.z[d<0?0:10]
   const z=shore+d*(.37+r()*.56),y=bankAt(x,z).level
   const size=.36+r()*.82
   kit.add(stone,r()<.5?0x727368:0x474e48,x,y-.14,z,size,.37+r()*.56,size*.88,r()*6.28,r()*.47)
   if(r()<.78)reeds.plant(x,y+.07,z,.4+r()*.46,.43+r()*.94)
   for(let i=0;i<3;i++){
    const u=x+r()-.5,v=shore+d*(1.26+r()*3.36)
    const h=bankAt(u,v)?.level
    if(h===undefined||crossing(u,v))continue
    if(r()<.29)grove.plant(u,h,v,.64+r()*1.26,.76+r()*1.27,2)
    else reeds.plant(u,h,v,.57+r()*.82,.58+r()*1.04)
   }
   const near=d<0?a.z[1]-1.45:shore+6
   for(let i=0;i<3;i++){
    const u=x+r()-.5,v=land+(near-land)*r()
    if(nearBridge(u,v,1.3))continue
    const h=bankAt(u,v)?.level??0
    if(r()<.155)grove.plant(u,h,v,1.65+r()*2.12,3+r()*5.36,1)
    else grove.plant(u,h,v,1.23+r()*1.72,.88+r()*2.03)
   }
   if(x< -190||nearBridge(x,land,4))continue
   if(r()<.35)grove.plant(x,0,land+d*(1+r()*3),2.18+r()*2.04,3.6+r()*4.77,1)
  }
 }
 for(let x=-231;x<235;x+=21){
  const row=section(x),z=row.z[1]-.52
  if(!nearBridge(x,z,1))lamp(x,bankAt(x,z).level,z,1)
 }
 // The separate basin north of the bridge is a reed-filled wetland. Leave
 // a few open pools and keep the whole elevated boardwalk clear.
 const wetland=map.water.find(p=>bounds(p)[0]===-139&&bounds(p)[1]===-555.5)
 const island=new T.DodecahedronGeometry(.5,1)
 for(let i=0;i<500;i++){
  const x=-139+r()*224,z=-555+r()*81
  if(!inside(x,z,wetland)||nearBridge(x,z,3.4))continue
  const mass=Math.sin(x*.17+z*.045)+Math.sin(z*.23)
  if(mass<-.56&&Math.abs(x+23)>15)continue
  const size=3.5+r()*6.1
  kit.add(island,0x445834,x,-.326,z,size,.87,size*.73,r()*6.28)
  for(let j=0;j<8;j++)reeds.plant(x+4*r()-2,.03,z+4*r()-2,.87+r(),.67+r()*1.17)
  if(r()<.57)grove.plant(x,.035,z,1.1+r()*2.15,1.52+r()*1.92)
  if(r()<.14)grove.plant(x,.04,z,2.2+r()*1.91,4+r()*4.92,1)
 }
 for(const d of [-1,1]){
  for(let j=0;j<40;j++){
   const z=-472-r()*17,x=-32+(Math.abs(z)-472)*.51+d*(7.2+r()*12)
   grove.plant(x,-.11,z,1.56+r()*1.68,.98+r()*1.1)
  }
  for(let j=0;j<28;j++){
   const z=-372-r()*12,x=-28.5+d*(9.63+r()*12)
   grove.plant(x,-.09,z,1.37+r()*1.21,.45+r()*1.17)
  }
  for(let i=0;i<3;i++){
   const x=-29+d*(7.3+i*3.2)
   kit.block(0x50595a,x,.232,-370.24,1.58,.464,.62)
  }
 }
 // The lower cycling path runs west towards Geumto and east towards Tancheon.
 kit.post(0x584833,-32.6,1.37,-481.2,.142,2.74,.142)
 for(const [x,y,label,sub] of [[-33.47,2.44,'←  금토천','GEUMTOCHEON'],[-31.73,2.05,'탄천  →','TANCHEON']]){
  kit.block(0x5b4939,x,y,-481.2,1.81,.382,.124)
  lettering(root,x,y,-481.136,1.76,.35,0,label,'#4a3629','#ffdf9b',sub)
 }
 lamp(-24.64,0,-476.52,-1)
 lamp(-26.98,0,-488.39,1)
 grove.finish();reeds.finish();kit.finish()
 return {root,lamps}
}
