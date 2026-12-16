import * as T from 'three'
import {batch,canvas,glow,group,panel} from './kit.js'
import {vending} from './streets.js'

export function dispenser(scene){
 const g=group(scene,vending.x,0,vending.z)
 g.rotation.y=Math.PI*.5
 const {block,strip,post,finish}=batch(g)
 const ink=0x142536,aqua=0x66fff2
 block(ink,0,1.14,0,1.53,2.18,.94)
 block(0x178d96,0,1.19,.45,1.52,2.02,.09)
 block(0x102532,-.15,1.36,.5,1.11,1.03,.065)
 block(0x051121,-.15,.45,.51,.88,.29,.12)
 block(0x354558,-.15,.45,.58,.79,.22,.032)
 strip(aqua,-.15,.589,.608,.83,.021,.021)
 for(const side of [-1,1]){
  block(0x405664,side*.632,.055,0,.14,.11,.74)
  strip(aqua,side*.73,1.23,.499,.022,1.92,.012)
 }
 for(let j=0;j<3;j++){
  const y=1.03+.321*j
  for(let i=0;i<6;i++){
   const x=-.59+.177*i
   post([0x63daca,0xf6d466,0x76beb9][(i+2*j)%3],x,y,.582,.116,.199,.116)
   post(0xd4e3dc,x,y+.099,.582,.118,.012,.118)
   strip(i===2?0xffc877:aqua,x,y-.138,.62,.059,.02,.023)
  }
  block(ink,-.15,y-.114,.575,1.057,.029,.13)
  strip(0xb1f4ff,-.15,y+.121,.56,1.026,.016,.093)
 }
 block(ink,.567,1.196,.521,.226,.53,.079)
 strip(aqua,.567,1.331,.568,.184,.084,.01)
 block(0x939eaf,.567,1.205,.575,.17,.022,.013)
 const sign=canvas(640,144,c=>{
  c.fillStyle='#102d3b';c.fillRect(0,0,640,144)
  c.fillStyle='#82ffed';c.font='900 98px "Malgun Gothic",sans-serif';c.fillText('거미음료',167,106,429)
  c.strokeStyle='#82ffed';c.lineWidth=5
  c.translate(88,72)
  for(let i=0;i<8;i++){
   c.rotate(Math.PI/4)
   c.beginPath();c.moveTo(0,0);c.lineTo(56,0);c.stroke()
   for(const k of [22,42]){
    c.beginPath();c.moveTo(k,0);c.lineTo(k*.707,k*.707);c.stroke()
   }
  }
 })
 panel(g,sign,0,2.031,.521,1.39,.31)
 glow(g,0,2.043,.56,0x36fbe5,1.85,.23)
 finish()
}

// One camera-facing ribbon with a braided edge. Render it only in the main
// pass so it doesn't follow the camera into water or the environment probe.
export function tether(scene){
 const segments=42,positions=new T.BufferAttribute(new Float32Array((segments+1)*6),3)
 const geometry=new T.BufferGeometry(),indices=[]
 for(let i=0;i<segments;i++){
  const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2)
 }
 geometry.setIndex(indices)
 geometry.setAttribute('position',positions.setUsage(T.DynamicDrawUsage))
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color:new T.Color(1.43,2.5,2.7),side:T.DoubleSide}))
 mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh)
 const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),side=new T.Vector3()
 return (s,cam)=>{
  const anchor=s?.line
  mesh.visible=!!anchor
  if(!anchor)return
  const k=Math.tan(cam.fov*Math.PI/360)
  a.set(.44*k*cam.aspect,-.59*k,-.56).applyQuaternion(cam.quaternion).add(cam.position)
  b.set(anchor.x,anchor.y,anchor.z)
  side.subVectors(b,cam.position).cross(v.subVectors(a,cam.position)).normalize()
  const fade=Math.min(1,anchor.age*8)
  for(let i=0;i<=segments;i++){
   const t=i/segments,u=fade*t*t
   v.lerpVectors(a,b,u)
   v.y-=Math.sin(Math.PI*u)*(.35+1.6*(1-fade))
   const w=.004+.12*u
   v.addScaledVector(side,Math.sin(36*t-anchor.age*15)*w*(1-t))
   for(let j=0;j<2;j++){
    const n=j?w:-w
    positions.setXYZ(i*2+j,v.x+side.x*n,v.y+side.y*n,v.z+side.z*n)
   }
  }
  positions.needsUpdate=true
 }
}
