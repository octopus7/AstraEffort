import * as T from 'three'
import {floorY,seeded,clamp,onBridge} from './land.js'

function feathered(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const g=canvas.getContext('2d'),rad=g.createRadialGradient(48,48,1,48,48,48)
 for(const [t,a] of [[0,.93],[.3,.7],[.63,.23],[1,0]])rad.addColorStop(t,'rgba(255,255,255,'+a+')')
 g.fillStyle=rad;g.fillRect(0,0,96,96)
 return new T.CanvasTexture(canvas)
}
function trailSign(scene,x,z,name,orientation,side){
 const group=new T.Group()
 group.position.set(x,floorY(x,z),z)
 group.rotation.y=orientation
 const post=new T.Mesh(new T.BoxGeometry(.14,2.45,.16),new T.MeshStandardMaterial({color:0x563629}))
 post.position.y=1.12;post.castShadow=true;group.add(post)
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=128
 const g=canvas.getContext('2d'),r=seeded(981)
 g.fillStyle='#753322';g.fillRect(0,0,640,128);g.strokeStyle='#fff3d3';g.lineWidth=3;g.strokeRect(9,10,622,108)
 g.fillStyle='#f6e5b8';g.font='bold 64px Georgia';g.textAlign='center'
 g.fillText(name,320+side*36,86,490)
 g.save();g.translate(side>0?70:570,64);g.scale(side,1)
 g.beginPath();g.moveTo(-36,0);g.lineTo(5,-31);g.lineTo(5,-10);g.lineTo(43,-10);g.lineTo(43,10);g.lineTo(5,10);g.lineTo(5,31);g.fill();g.restore()
 for(let i=0;i<900;i++){g.fillStyle=r()>.4?'#120c072d':'#fffac721';g.fillRect(r()*640,r()*128,r()*49,r()*3)}
 const grain=new T.CanvasTexture(canvas);grain.colorSpace=T.SRGBColorSpace;grain.anisotropy=4
 const panel=new T.Mesh(new T.BoxGeometry(2.34,.47,.085),new T.MeshStandardMaterial({map:grain,roughness:.92}))
 panel.position.set(-.1*side,side===1?2.09:1.53,.13)
 panel.rotation.z=-.025*side;panel.castShadow=true;group.add(panel);scene.add(group)
}
export function traces(scene,horse){
 trailSign(scene,-24,-65,'SAW MILL',.7,-1)
 trailSign(scene,9,-100,'RAIL BRIDGE',Math.PI,1)
 trailSign(scene,1,-100,'WILLOW FORD',Math.PI,-1)
 const rand=seeded(1894), map=feathered()
 const stamp=new T.Object3D(),feet=['FL3','FR3','HL3','HR3'].map(n=>horse.root.getObjectByName(n))
 const dark=new T.MeshBasicMaterial({color:0x140f0d,map,transparent:true,depthWrite:false,opacity:.65,polygonOffset:true,polygonOffsetFactor:-2})
 const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),dark,28)
 shadows.frustumCulled=false;scene.add(shadows)
 function contact(x,z,width,depth,a=0,h=floorY(x,z)+.034){
   if(h<0)return
   const dx=(floorY(x-.27,z)-floorY(x+.27,z))/.54
   const dz=(floorY(x,z+.27)-floorY(x,z-.27))/.54
   stamp.position.set(x,h,z);stamp.rotation.set(Math.atan(dz),-a,Math.atan(dx),'ZXY')
   stamp.scale.set(width,1,depth);stamp.updateMatrix();shadows.setMatrixAt(shadows.count++,stamp.matrix)
 }
 const N=115,v=new T.Vector3(),pos=new Float32Array(N*3),colour=new Float32Array(N*3),sizes=new Float32Array(N)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 geo.setAttribute('shade',new T.BufferAttribute(colour,3))
 geo.setAttribute('size',new T.BufferAttribute(sizes,1))
 const fx=new T.Points(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{map:{value:map}},
  vertexShader:`attribute float size;attribute vec3 shade;varying vec3 tone;
   void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(840.*size/max(1.,-q.z),0.,150.);tone=shade;}`,
  fragmentShader:`varying vec3 tone;uniform sampler2D map;void main(){gl_FragColor=vec4(tone,texture2D(map,gl_PointCoord).a*.4);}`
 }))
 fx.frustumCulled=false;scene.add(fx)
 const motes=Array.from({length:N},()=>({life:0})),prior=[false,false,false,false]
 let next=0
 return (dt,s,people,pack,nell)=>{
  shadows.count=0
  if(!horse.root.visible){fx.visible=false;return}
  fx.visible=true
  const {horseX:x,horseZ:z,horseYaw:a}=s
  contact(x,z,1.58,3.18,a)
  if(!s.mounted)contact(s.x,s.z,.96,.68)
  for(const {person} of people)if(person.root.visible){
   const p=person.root.position;contact(p.x,p.z,.87,.82,0,p.y+.025)
  }
  for(const {mare,person} of pack)if(mare.root.visible){
   const p=mare.root.position;contact(p.x,p.z,1.58,3.18,-mare.root.rotation.y)
   if(person.root.parent===scene)contact(person.root.position.x,person.root.position.z,.82,.72)
  }
  for(const [i,bone] of feet.entries()){
   bone.localToWorld(v.set(0,-.178,-.08))
   const y=floorY(v.x,v.z),hit=v.y-y<.057
   if(hit)contact(v.x,v.z,.39,.47,a)
   if(hit&&!prior[i]&&s.mounted&&Math.abs(s.speed)>.8&&!onBridge(x,z)){
    const wet=y<.035||s.wet>.4
    const mud=wet&&y>.035
    for(let n=0;n<(wet?9:3);n++){
     const j=next++%N
     motes[j]={life:wet?.42:.68,wet,x:(rand()-.5)*2.4,y:wet?rand()*3.35:.28+rand()*.4,z:(rand()-.5)*2}
     pos.set([v.x,Math.max(.04,y+.07),v.z],j*3)
     colour.set(wet?(mud?[.47,.39,.31]:[.87,.87,.81]):[.79,.64,.44],j*3)
    }
   }
   prior[i]=hit
  }
  for(let i=0;i<N;i++){
   const t=motes[i]
   if(t.life<=0){sizes[i]=0;pos[i*3+1]=-100;continue}
   t.life-=dt;pos[i*3]+=t.x*dt;pos[i*3+1]+=t.y*dt;pos[i*3+2]+=t.z*dt
   if(t.wet)t.y-=dt*9.81
   sizes[i]=t.wet?.055+t.life*.12:.6*Math.sin(Math.PI*clamp(t.life/.68))
  }
  shadows.instanceMatrix.needsUpdate=true
  for(const attribute of Object.values(geo.attributes))attribute.needsUpdate=true
 }
}
