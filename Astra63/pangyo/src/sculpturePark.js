import * as T from 'three'
import {group,batch,obj,shade} from './kit.js'
import {fountain,benches} from './officePlan.js'
import {members} from './bridges.js'

const pi=Math.PI,steel=0x99a8ae,wood=0xb67440,dark=0x36424a,blue=0x246099
const stone=0x8c8a82
function basin(scene,entries){
 const [x,z]=fountain,g=group(scene,x,0,z),kit=batch(g)
 const {post,strip}=kit
 shade(g,0,0,15,15)
 const steelMirror=new T.MeshStandardMaterial({color:0xe8eeee,metalness:.93,roughness:.073,envMapIntensity:1.7})
 const brass=new T.MeshStandardMaterial({color:0xe0ab58,metalness:.78,roughness:.23,envMapIntensity:1.82})
 const disc=new T.CylinderGeometry(1,1,1,80)
 obj(g,disc,0x494947,0,.082,0,4.64,.184,4.64)
 obj(g,disc,stone,0,.194,0,4.49,.183,4.49)
 obj(g,disc,0x4d5255,0,.304,0,4.16,.22,4.16)
 obj(g,disc,0x979292,0,.436,0,4.21,.14,4.21)
 const ripple=new T.MeshStandardMaterial({color:0x487783,metalness:.51,roughness:.146,envMapIntensity:1.31})
 const surface=new T.CircleGeometry(3.96,80,0,2*pi)
 obj(g,surface,ripple,0,.52,0,1,1,1).rotation.x=-pi/2
 const orb=new T.SphereGeometry(1,42,28)
 const orbs=[[0,1.94,0,1.52],[.74,3.95,.28,.71],[-.91,4.52,.27,.89],
  [.27,5.74,-.18,.62],[-.55,6.68,.21,.47],[.013,7.4,.03,.303]]
 for(const [a,b,c,r] of orbs)obj(g,orb,steelMirror,a,b,c,r,r,r)
 function curve(path,r,mat){
  const line=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)))
  const pipe=new T.TubeGeometry(line,36,r,10,false)
  g.add(new T.Mesh(pipe,mat))
 }
 for(let i=0;i<3;i++){
  const p=(radial,y,s)=>{
   const a=i*pi*2/3+.48+s
   return [radial*Math.cos(a),y,radial*Math.sin(a)]
  }
  curve([p(3.29,.393,0),p(2.93,1.08,.15),p(2.16,1.59,.23),p(.94,1.83,.41)],.227,brass)
  curve([p(3.14,.43,.12),p(2.68,.98,.27),p(1.76,1.28,.41),p(.86,1.42,.67)],.095,brass)
  curve([p(.97,2.45,0),p(1.48,3.36,.27),p(1.02,4.47,.67),p(.81,5.09,1.26),p(.26,5.79,1.53)],.057,steelMirror)
 }
 curve([[-.9,4.5,.23],[-1.26,5.66,.18],[-.62,6.71,0],[.04,7.37,0]],.061,steelMirror)
 curve([[.57,3.93,.33],[1.18,5.29,.077],[.74,6.46,.21],[.04,7.37,0]],.046,steelMirror)
 const pool=group(g)
 for(let i=0;i<36;i++){
  const t=pi*i/18,u=Math.cos(t),v=Math.sin(t)
  kit.block(0xb3aea8,4.045*u,.535,4.045*v,.32,.092,.699,-t)
  if(i%3)continue
  post(0x243539,3.52*u,.536,3.52*v,.121,.141,.121)
  strip(0x86dace,3.32*u,.536,3.32*v,.129,.025,.129)
 }
 // Short transparent water arcs break up the otherwise still mirrored surface.
 // Vary the height above the surface without lifting the nozzles.
 pool.position.y=.522
 const jets=batch(pool)
 for(let i=0;i<12;i++){
  const t=pi*i/6
  for(let j=0;j<23;j++){
   const k=j/22,d=3.52-1.44*k,a=t+.016*Math.sin(j*6.433+i)
   jets.post(0xb4e9f5,Math.cos(a)*d,(i%2?2.4:3.8)*k*(1-k),Math.sin(a)*d,.036+j*.0008,.085,.039)
  }
 }
 jets.finish()
 pool.children[0].material=new T.MeshBasicMaterial({transparent:true,opacity:.54,depthWrite:false})
 const rings=new T.InstancedMesh(new T.RingGeometry(.983,1,40),new T.MeshBasicMaterial({color:0x99ece5,opacity:.33,transparent:true,depthWrite:false}),24)
 g.add(rings)
 const m=new T.Matrix4(),scale=new T.Vector3()
 kit.finish()
 for(const i of [-1,1])entries.push([x+i*4,z])
 return t=>{
  if(!g.visible)return
  pool.scale.y=.82+.17*Math.sin(t*2.1)
  for(let i=0;i<24;i++){
   const a=i*pi/6,r=.028+.618*((t*.72+i*.571)%1)
   m.makeRotationX(-pi/2).scale(scale.set(r,r,1))
   m.setPosition(2.08*Math.cos(a),.539,2.08*Math.sin(a))
   rings.setMatrixAt(i,m)
  }
  rings.instanceMatrix.needsUpdate=true
 }
}

function playground(kit){
 const beam=members(kit),{block,post}=kit
 // Sand bed, a pair of swings and connected timber towers.
 block(0xb79e74,-23,.018,-818,24,.062,36)
 for(const sign of [-1,1]){
  block(stone,-23+12*sign,.084,-818,.28,.211,36.14)
  block(stone,-23,.084,-818+18*sign,24.16,.21,.28)
  for(let i=0;i<15;i++)post(steel,-23+12*sign,.489,-835+i*2.4,.064,.98,.064)
  block(steel,-23+12*sign,.959,-818,.072,.076,35.18)
  const x=-24+sign*3.18
  for(const d of [-1,1])beam(blue,[x,3.18,-806],[x,.118,-806+d*1.54],.131)
  for(const d of [-1,1])beam(steel,[x-sign*1.69+d*.41,3.16,-806],[x-sign*1.69+d*.38,.591,-806],.035)
  block(0x4c3426,x-sign*1.69,.561,-806,.921,.094,.38)
 }
 block(blue,-24,3.18,-806,6.89,.178,.175)
 for(const [x,z] of [[-30,-819],[-23,-821]]){
  for(const i of [-1,1])for(const j of [-1,1]){
   post(blue,x+i*1.58,1.94,z+j*1.57,.183,3.86,.183)
   post(0xeab455,x+i*1.58,3.91,z+j*1.57,.237,.1,.237)
  }
  block(wood,x,1.79,z,3.37,.19,3.37)
  for(const s of [-1,1]){
   block(blue,x+1.01*s,4.43,z,2.37,.148,4.05,0,0,-s*.566)
   block(steel,x,2.82,z+s*1.53,3.23,.092,.095)
   for(let i=-5;i<=5;i++)post(wood,x+.26*i,2.33,z+s*1.53,.093,.96,.093)
  }
 }
 for(let i=0;i<17;i++){
  const x=-28.36+i*.234,z=-819-i*.127
  for(let j=0;j<10;j++){
   const a=j*pi/9
   block(wood,x,2.21+Math.sin(a)*1.36,z+Math.cos(a)*1.1,.171,.51,.118,0,-a)
  }
  block(wood,x,1.81,z,.245,.138,2.24)
 }
 beam(steel,[-23,1.83,-822.5],[-23,.291,-827.76],1.37,.14)
 for(const s of [-1,1])beam(blue,[-23+s*.69,2,-822.5],[-23+s*.69,.46,-827.76],.16,.47)
 for(let i=0;i<10;i++)block(wood,-23,.171+i*.184,-815+i*-.46,1.69,.183,.49)
 // Pergola with open slats and facing benches.
 for(const s of [-1,1])for(const t of [-1,0,1])block(dark,-6+s*2.28,1.53,-819+t*5,.19,3.08,.2)
 for(const s of [-1,1])block(dark,-6+s*2.28,3.15,-819,.213,.34,11.16)
 for(let i=0;i<31;i++)block(steel,-6,3.39,-824.4+i*.36,5.23,.17,.187)
 for(const s of [-1,1])bench(kit,-6+s*1.83,-819,s)
}
function bench({block},x,z,dir=1){
 for(const t of [-1,1])block(dark,x,.284,z+t*1.47,.56,.523,.124)
 for(let i=0;i<5;i++)block(wood,x+(i-2)*.14,.545,z,.126,.071,3.82)
 for(let i=0;i<3;i++)block(wood,x+dir*.33,.707+i*.14,z,.078,.125,3.82)
}
export function sculpturePark(scene,avenue,entries){
 const kit=batch(group(scene))
 playground(kit)
 for(const [x,z] of benches)bench(kit,x,z,x< -20?-1:1)
 for(let j=0;j<13;j++)for(const x of [-42,-2,7]){
  const z=-845+j*11.64
  if(Math.abs(z+774)<12||x===-2&&z< -797)continue
  avenue.add(x+1.5*Math.cos(j*3),z,6.85+1.2*Math.sin(j))
 }
 for(const z of [-845,-839,-788,-757,-747,-709])for(const x of [-41,-23,-14])avenue.add(x,z,5.3+.97*Math.cos(x))
 for(const z of [-732,-707]){
  kit.block(stone,42,.289,z,3.37,.58,2.71)
  for(let i=-1;i<=1;i++)kit.post(0x37562c,42+i,1.19,z,1.43,1.59,1.67)
 }
 for(const z of [-764,-782]){
  for(let i=0;i<6;i++){
   const x=-34+i*6.84
   if(Math.abs(x+28)<5)continue
   kit.post(dark,x,2.15,z,.109,4.31,.109)
   kit.post(steel,x,4.36,z,.674,.171,.674)
   kit.strip(0xffdbab,x,4.189,z,.459,.263,.46)
   entries.push([x,z])
  }
 }
 kit.finish()
 return basin(scene,entries)
}
