import * as T from 'three'
import {avenueFurniture} from './avenue.js'
import {shopLights} from './station.js'
import {bridges} from './bridges.js'
import {promenade} from './promenade.js'
import {riverside} from './riverside.js'
import {map,bounds,inside} from './streets.js'
import {batch,rand,canvas,panel,group,shade} from './kit.js'
import {facadeMaterial} from './facade.js'
import {buildings,roofs,equipment} from './roofPlan.js'
import {landmark,officeStyles} from './offices.js'
import {rooftopGarden} from './roofGarden.js'
import {terraceCampus} from './terraceCampus.js'
import {terraceEast} from './terraceEast.js'
import {terraceRiver} from './terraceRiver.js'
import {terraceStation} from './terraceStation.js'
import {terraceWest} from './terraceWest.js'
import {kakaoShell} from './roofKakao.js'
import {terraceKakao} from './terraceKakao.js'
import {campusSite} from './roofCampus.js'
import {campusFronts} from './campusFronts.js'
import {frontWest} from './frontWest.js'
import {frontEast} from './frontEast.js'
import {sculptures} from './sculptures/index.js'
import {publicSpaces} from './publicSpaces.js'

const profiles={tech:1,kraft:2,kakao:3,alpha:4,hanwha:8,store:10}
const names={hanwha:'Hanwha Vision',tech:'PANGYO   TECH ONE',alpha:'ALPHADOM',kraft:'KRAFTON'}

// Local horizontal axis along a wall, local depth out towards the street.
// Relief is instanced with the other city pieces, not a draw per bay.
function structure(kit,id,a,b,x,z,h,entry){
 const span=Math.hypot(x-a,z-b)
 if(span<.45)return
 const dx=(x-a)/span,dz=(z-b)/span,yaw=Math.atan2(-dz,dx),middle=span*.5
 const beam=(mat,t,y,out,w,height,d)=>{
  kit.block(mat,a+dx*t-dz*out,y,b+dz*t+dx*out,w,height,d,yaw)
 }
 const office=id==='tech'
 const ribbons=id==='kakao'||id==='alpha'||id==='hanwha'
 const silver=id==='hanwha'
 const trim=silver?0xabb8bf:ribbons?0x897e71:0x6b7e89
 const shade=0x1e303b,stone=0x53636b
 beam(shade,middle,h-.66,.065,span+.06,1.07,.43)
 beam(trim,middle,h-.17,.15,span+.14,.17,.59)
 beam(stone,middle,h-1.07,.14,span+.08,.12,.47)
 // Ground-level framing on the shop side belongs to the plaza.
 const onSquare=['tech','kakao','kraft','alpha'].includes(id)
 const shop=onSquare&&Math.min(Math.abs(b),Math.abs(z))<29
 if(!shop){
  beam(shade,middle,5.49,.39,span+.04,.4,1.54)
  beam(trim,middle,5.56,1.16,span+.04,.085,.095)
 }
 if(ribbons){
  const floors=Math.max(1,Math.round((h-6.83)/3.92))
  for(let f=1;f<floors;f++){
   const y=5.52+f*(h-6.83)/floors
   beam(f%3===0?trim:stone,middle,y,.15,span+.2,.24,.48)
  }
 }
 if(span<3.95)return
 const pillars=Math.max(1,Math.round(span/4.3))
 for(let j=0;j<pillars;j++){
  const k=span*j/pillars
  if(onSquare&&Math.abs(b+dz*k)<29)continue
  if(entry&&Math.hypot(a+dx*k-entry.x,b+dz*k-entry.z)<4.35)continue
  beam(stone,k,2.68,.03,.37,5.36,.44)
  beam(trim,k,2.68,.26,.22,5.36,.049)
  beam(shade,k,.32,.06,.394,.64,.45)
 }
 if(office||id==='kraft'){
  const panes=Math.max(1,Math.round(span/(office?1.3:1.79)))
  const step=office?2:4
  for(let j=0;j<panes;j+=step){
   const t=j*span/panes
   const grouped=office&&j%(step*5)===0
   const w=grouped?.34:.126
   beam(grouped?stone:trim,t,(h+4.31)*.5,.23,w,h-7.04,.54)
   if(grouped)beam(trim,t+.105,(h+4.31)*.5,.52,.048,h-7.04,.056)
  }
 }
}

// The lit lettering is aligned to the actual south/north wall. Inset wings
// and recessed entries must not leave a placard floating over the plaza.
function nameplate(scene,kit,id,x,z,h,p){
 const south=['tech','hanwha'].includes(id)
 const signX=id==='hanwha'?-175:x
 const width=({tech:27,hanwha:10})[id]??17
 const mid=14.3
 let wx=signX,wz=z+15.75,dx=1,dz=0,best=Infinity
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  const sx=p[j],ex=p[i],sz=p[j+1],ez=p[i+1],vx=ex-sx,vz=ez-sz
  const len=Math.hypot(vx,vz)
  if(Math.abs(vx)<width*.82)continue
  const margin=Math.min(.5,width*.51/len)
  const u=Math.max(margin,Math.min(1.-margin,(signX-sx)/vx))
  const px=sx+u*vx,pz=sz+u*vz
  const error=Math.abs(px-signX)*2+(south?-pz:pz)
  if(error>=best)continue
  const flip=(south?1:-1)*Math.sign(vx)
  best=error;dx=vx*flip/len;dz=vz*flip/len;wx=px;wz=pz
 }
 const yaw=Math.atan2(-dz,dx)
 const set=(out,y,w,hh,depth,col)=>kit.block(col,wx-out*dz,y,wz+out*dx,w,hh,depth,yaw)
 const lobby=id==='hanwha'
 if(lobby){
  set(.99,4.14,14.5,.25,2.39,0x182833)
  set(2.15,4.16,14.6,.095,.12,0x96a8aa)
  kit.strip(0xffc481,wx-2.01*dz,3.991,wz+2.01*dx,13.95,.065,.086,yaw)
  for(const cx of [-4,-1.39,1.39,4]){
   const px=wx+dx*cx,pz=wz+dz*cx
   kit.block(0x7f9198,px-.18*dz,1.88,pz+.18*dx,.112,3.76,.19,yaw)
  }
  set(.146,3.62,8.08,.24,.24,0x24333c)
  set(.174,1.81,.068,3.62,.15,0x526573)
  for(const cx of [-.16,.16]){
   const px=wx+dx*cx,pz=wz+dz*cx
   kit.block(0xc2c9c5,px-.31*dz,1.34,pz+.31*dx,.052,.94,.051,yaw)
   for(const y of [.93,1.75])kit.block(0x697b84,px-.215*dz,y,pz+.215*dx,.052,.055,.19,yaw)
  }
 }
 if(id==='hanwha'){
  // The south end of the west wing has a light stone panel with a stacked
  // wordmark. https://www.hanwhavision.com/ko/news-center/1424045/
  set(.44,h/2+2.42,10.84,h-5.64,.36,0xdaddd8)
  for(let j=0;j<=10;j++)set(.632,5.75+j*1.89,10.8,.024,.035,0xa7adae)
  const badge=canvas(768,366,c=>{
   c.lineWidth=12;c.strokeStyle='#ed6a16'
   for(const [u,v,a] of [[115,128,1.04],[133,125,.13],[114,105,-.62]]){
    c.beginPath();c.ellipse(u,v,94,62,a,0,Math.PI*2);c.stroke()
   }
   c.fillStyle='#242731';c.font='bold 117px Arial'
   c.fillText('Hanwha',227,169,510);c.fillText('Vision',227,296)
  })
  const logo=panel(scene,badge,wx-.69*dz,h-4.23,wz+.69*dx,9.54,4.55,yaw)
  logo.material.transparent=true;logo.material.depthWrite=false;logo.material.side=T.FrontSide
  return {x:wx,z:wz}
 }
 const text=canvas(960,166,c=>{
  c.font='900 123px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.shadowColor='#7fc2ff';c.shadowBlur=9;c.fillStyle='#f0f8ff'
  c.fillText(names[id],480,88,922)
 })
 set(.41,mid,width+.22,2.57,.37,0x172934)
 set(.56,mid-1.31,width+.29,.095,.17,0x758896)
 const sign=panel(scene,text,wx-.642*dz,mid,wz+.642*dx,width,2.97,yaw)
 sign.material.side=T.FrontSide;sign.material.transparent=true;sign.material.depthWrite=false
 sign.material.color.setScalar(1.85)
 return lobby?{x:wx,z:wz}:null
}

// The large shared glass mesh remains continuous into the fog. Avoid submitting
// isolated relief, the park, and small shop lettering to every reflection pass
// once they are past the useful viewing distance.
function detailRanges(root,fog){
 const ranges=[]
 const fogRange=Math.sqrt(-Math.log(.021))/fog.density
 for(const g of root.children){
  const sphere=new T.Box3().setFromObject(g).getBoundingSphere(new T.Sphere())
  ranges.push([g,sphere.center,(Math.min(fogRange,g.userData.range??Infinity)+sphere.radius)**2])
  g.traverse(o=>{
   if(o.isInstancedMesh||o.geometry?.type!=='PlaneGeometry'||!o.material.map||o.scale.x>7.5)return
   ranges.push([o,o.getWorldPosition(new T.Vector3()),(170+o.scale.x*17)**2])
  })
 }
 return eye=>{
  for(const [o,center,range] of ranges)o.visible=center.distanceToSquared(eye)<range
 }
}

// Close the original street-only shells in a single draw. The seams line up
// in world space so an irregular footprint needs no per-building UV atlas.
function capRoofs(scene,kit){
 const verts=[],uv=[]
 for(const {p,h,a,b,c,d} of roofs){
  const ring=[]
  for(let i=0;i<p.length;i+=2)ring.push(new T.Vector2(p[i],p[i+1]))
  for(const face of T.ShapeUtils.triangulateShape(ring,[])){
   for(const i of face.reverse()){
    const {x,y:z}=ring[i]
    verts.push(x,h,z);uv.push(x/8,z/8)
   }
  }
  if(a>220||c< -820||b>170||d< -1170)continue
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const dx=p[i]-p[j],dz=p[i+1]-p[j+1],len=Math.hypot(dx,dz)
   if(len<.1)continue
   kit.block(0x849096,p[j]+dx*.5,h+.081,p[j+1]+dz*.5,len+.12,.2,.3,-Math.atan2(dz,dx))
  }
 }
 // Keep a distant rooftop's hundreds of details out of nearby street
 // views. Each sector still shares the same two instanced geometries.
 const regions=new Map()
 for(const [round,args] of equipment){
  const key=Math.floor(args[1]/220)*64+Math.floor(args[3]/220)
  if(!regions.has(key))regions.set(key,batch(scene))
  const pool=regions.get(key)
  if(round)pool.post(...args)
  else pool.block(...args)
 }
 for(const pool of regions.values())pool.finish()
 const surface=canvas(512,512,c=>{
  c.fillStyle='#65777b';c.fillRect(0,0,512,512)
  c.strokeStyle='#4d6066';c.lineWidth=2
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)c.strokeRect(i*128,j*128,128,128)
  c.fillStyle='#ffffff26';c.fillRect(0,0,512,3);c.fillRect(0,0,3,512)
 })
 surface.wrapS=surface.wrapT=T.RepeatWrapping
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.computeVertexNormals()
 scene.add(new T.Mesh(geometry,new T.MeshStandardMaterial({map:surface,roughness:.74})))
}

export function blocks(scene,lights){
 const details=group(scene)
 const kit=batch(scene),{block}=kit
 const geo=new T.BufferGeometry(),verts=[],uv=[],norm=[],front=[]
 const entries=[]
 let profile=0,entry=null
 function wall(x,z,u,w,h,style,base=0,relief){
  const len=Math.hypot(x-u,z-w)
  if(len<.05)return
  const dx=(u-x)/len,dz=(w-z)/len
  let vestibule=-10
  if(entry&&Math.abs((entry.x-x)*dz-(entry.z-z)*dx)<.1){
   const t=(entry.x-x)*dx+(entry.z-z)*dz
   if(t>4&&t<len-4)vestibule=t
  }
  // Mill the river elevation in short strips without resetting the window UVs.
  const emit=(tx,y,out,ny,k)=>{
   verts.push(x+dx*tx-dz*out,y,z+dz*tx+dx*out)
   uv.push(tx,y,style,h);norm.push(-dz*k,ny,dx*k)
   front.push(profile,len,vestibule)
  }
  const cuts=relief?Math.ceil((h-base)/1.48):1
  let y=base,out=relief?.(base)??0
  for(let i=1;i<=cuts;i++){
   const to=base+(h-base)*i/cuts,tip=relief?.(to)??0
   const slope=(out-tip)/(to-y),k=1/Math.hypot(1,slope),ny=slope*k
   emit(0,y,out,ny,k);emit(len,y,out,ny,k);emit(len,to,tip,ny,k)
   emit(0,y,out,ny,k);emit(len,to,tip,ny,k);emit(0,to,tip,ny,k)
   y=to;out=tip
  }
 }

 capRoofs(scene,kit)
 for(const {id,apt,p,a,b,c,d,x,z,h,style,site} of buildings){
  const campus=campusSite({a,b,h})
  profile=officeStyles[site]??profiles[id]??(campus?campus.nhn?12:13:apt?11:0)
  entry=null
  if(site==='kakao'){
   kakaoShell({p,h,style},null,wall,(...face)=>structure(kit,id,...face,h,entry))
   continue
  }
  if(officeStyles[site]){
   landmark(details,wall,entries,site,a,b,c,d,h,p)
   continue
  }
  if(names[id])entry=nameplate(scene,kit,id,x,z,h,p)
  if(entry)entries.push([entry.x,entry.z])
  // OSM polygon winding is mixed. Orient the outside towards the street.
  let area=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)area+=p[j]*p[i+1]-p[i]*p[j+1]
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const ax=p[j],az=p[j+1],bx=p[i],bz=p[i+1]
   const face=area>0?[bx,bz,ax,az]:[ax,az,bx,bz]
   wall(...face,h,style)
   if(id)structure(kit,id,...face,h,entry)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('wall',new T.Float32BufferAttribute(uv,4))
 geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 geo.setAttribute('front',new T.Float32BufferAttribute(front,3))
 scene.add(new T.Mesh(geo,facadeMaterial(scene.fog,lights)))
 for(const p of map.closed){
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const ax=p[j],az=p[j+1],bx=p[i],bz=p[i+1],len=Math.hypot(bx-ax,bz-az)
   block(0x354e45,(ax+bx)/2,1.04,(az+bz)/2,len,2.08,1,-Math.atan2(bz-az,bx-ax))
  }
 }
 const avenue=avenueFurniture(scene,kit),tree=avenue.add
 for(const p of map.parks){
  const [a,b,c,d]=bounds(p)
  for(let i=0;i<Math.min(750,(c-a)*(d-b)/100);i++){
   const x=a+(c-a)*rand(),z=b+(d-b)*rand()
   if(inside(x,z,p)){
    const height=rand()*5+4
    if(a!==-45||b!==-849.5)tree(x,z,height)
   }
  }
 }
 for(const [width,p] of map.roads){
  if(width<13)continue
  for(let i=2;i<p.length;i+=2){
   let x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,len=Math.hypot(dx,dz)
   for(let u=8;u<len-3;u+=18){
    const sx=x+(dx*u+dz*(width*.5+2))/len,sz=z+(dz*u-dx*(width*.5+2))/len
    if(Math.abs(sx)<167&&Math.abs(sz)<150||Math.abs(sx)>930||sz< -1220||sz>215)continue
    if(rand()<.62)tree(sx,sz,5+rand()*3,-Math.atan2(dz,dx))
    else avenue.lamp(sx,sz,-dz/len,dx/len)
   }
  }
 }
 // A planted walk beyond the northern play limit closes the blank strip
 // between the office district and the hills, without adding collision.
 for(let i=0;i<10;i++){
  const x=-419+i*33
  block(0x435155,x,.31,-1178,30,.62,4.6)
  block(0x88949a,x,.659,-1178,30.1,.104,4.69)
  block(0x283c32,x,.733,-1178,29.44,.125,3.86)
  avenue.lamp(x-15.9,-1168.82,0,1)
  avenue.lamp(x-1.8,-1150.81,0,-1)
  for(let j=0;j<5;j++)tree(x-12+j*6,-1178+.64*Math.sin(i+2*j),6.9+1.75*Math.sin(i*17+j))
 }
 for(let j=0;j<132;j++){
  const x=-439+((j*137.3)%338)
  tree(x,-1196-(j*57.7)%47,8.3+3.91*Math.sin(j*83.37))
 }
 bridges(scene)
 const water=publicSpaces(details,avenue,entries)
 sculptures(details,shade)
 const gardenLights=rooftopGarden(details,buildings.find(b=>b.site==='hanwha'))
 gardenLights.push(...terraceStation(details,buildings))
 terraceCampus(details,buildings)
 campusFronts(details,buildings)
 frontWest(details,buildings)
 frontEast(details,buildings)
 gardenLights.push(...terraceRiver(details,buildings))
 terraceWest(details,buildings)
 terraceKakao(details,buildings)
 entries.push([-59.97,-79.4],[-122.25,141.9],[39.08,127.3])
 const animateEast=terraceEast(details,buildings)
 const ranges=detailRanges(details,scene.fog)
 function update(t,eye){ranges(eye);water(t);animateEast(t)}
 const {lamps,trees}=avenue.finish()
 promenade(scene,kit,lamps)
 kit.finish()
 for(const [x,z] of shopLights)if(z< -70)entries.push([x,z])
 const banks=riverside(scene)
 lamps.push(...banks.lamps)
 return {lamps,trees,entries,gardenLights,banks:banks.root,update}
}
