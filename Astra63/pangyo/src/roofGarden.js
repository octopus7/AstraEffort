import * as T from 'three'
import {group,batch,canvas,noiseTexture,shade} from './kit.js'
import {riverGroves} from './foliage.js'
import {groves,terraces,bollards,canopy,tracePaths,entrance,posts} from './gardenPlan.js'

const tau=Math.PI*2
function landscapeTexture(p,track,plants,r){
 const map=canvas(1536,1536,(c,w)=>{
  c.scale(w/72,w/72);c.translate(171,1125)
  c.beginPath()
  for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
  c.closePath();c.clip()
  c.fillStyle='#58773c';c.fillRect(-169,-1125,69,71)
  function patch(x,z,r,a,b){
   const g=c.createRadialGradient(x,z,0,x,z,r)
   g.addColorStop(0,a);g.addColorStop(1,b)
   c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
  }
  for(let i=0;i<710;i++)patch(-169+69*r(),-1124+r()*70,1+r()*3,
   i%3?'#b6c75d3a':'#1a593960','#28412800')
  // A finer mown centre, a pale edging band, and weathered red pavement.
  for(const [x,z,rad] of [[-154,-1095,9],[-145,-1094,6],[-115,-1087,9],[-114.5,-1068,7]])
   patch(x,z,rad,'#78aa57','#66a75600')
  c.lineCap='round';c.lineJoin='round'
  for(const [width,color] of [[2.45,'#585439'],[2.32,'#d6c7a4'],[2.02,'#944e39'],[1.91,'#bb684d']]){
   c.lineWidth=width;c.strokeStyle=color;c.stroke(track)
  }
  for(const [x,z,s] of plants)patch(x,z,s*1.23,'#151c13bf','#17221300')
  for(const [x,z] of bollards)patch(x,z,1.24,'#ffb65b74','#ffb65b00')
  for(let i=0;i<6;i++){
   c.fillStyle=i%2?'#bdb6a0':'#c6c1ab'
   c.fillRect(-115.6,-1072.51+i*.712,1.14,.58)
  }
  for(let i=0;i<7;i++){
   c.fillStyle='#bbbbac';c.fillRect(-144.9+i*.73,-1095.2,.62,1.09)
  }
 })
 map.anisotropy=8
 return map
}
function lawn(root,h,map){
 const material=new T.MeshStandardMaterial({map,roughness:.94,alphaTest:.65})
 const noise=noiseTexture()
 material.onBeforeCompile=shader=>{
  shader.uniforms.grain={value:noise}
  shader.fragmentShader='uniform sampler2D grain;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float grit=texture2D(grain,vMapUv*18.).r-.5;
   float fleck=texture2D(grain,vMapUv*vec2(7.,4.)).r-.5;
   diffuseColor.rgb*=1.+.49*grit+.28*fleck;
  `)
 }
 const mesh=new T.Mesh(new T.PlaneGeometry(72,72),material)
 mesh.rotation.x=-Math.PI/2
 mesh.position.set(-135,h+.048,-1089)
 root.add(mesh)
}

// Clusters of five-petalled blossoms. One small mask and one instanced draw
// cover the flower beds and the lighter tree crowns.
function blooms(root,groups,r){
 const map=canvas(256,256,c=>{
  for(let j=0;j<54;j++){
   const a=tau*r(),d=Math.sqrt(r())*103
   c.save()
   c.translate(128+d*Math.cos(a),128+d*Math.sin(a)*.85)
   c.rotate(r()*tau)
   const k=.56+r()*.64
   c.scale(k,k*.74)
   for(let i=0;i<5;i++){
    c.rotate(tau/5);c.fillStyle=i%2?'#f5eadf':'#ffffff'
    c.beginPath();c.ellipse(0,6,4.6,7,0,0,tau);c.fill()
   }
   c.fillStyle='#efbf47';c.beginPath();c.arc(0,0,3.6,0,tau);c.fill()
   c.restore()
  }
 })
 const m=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.33})
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(),m,groups.length*3)
 const o=new T.Object3D()
 let i=0
 for(const [x,y,z,s,color] of groups){
  for(let j=0;j<3;j++){
   o.position.set(x,y,z);o.scale.set(s,s*.78,1)
   o.rotation.set(-.14-r()*1.04,j*tau/3+r()*.48,r()*.6-.3,'YXZ');o.updateMatrix()
   mesh.setMatrixAt(i,o.matrix)
   mesh.setColorAt(i++,new T.Color(color).multiplyScalar(.74+r()*.42))
  }
 }
 root.add(mesh)
}

function courtyard(g,grove,kit){
 const {x,z,r,h,islandZ}=entrance
 const disc=new T.CylinderGeometry(.5,.5,1,48)
 const roof=(y,d,height,tint)=>kit.add(disc,tint,x,y,z,d,height,d)
 roof(h-.39,r*2,.47,0xc8cbcb)
 roof(h-.17,r*2-.09,.09,0x53636a)
 roof(h-.078,r*2,.143,0xd3d9d6)
 roof(h-.003,11.26,.008,0x6b929c)
 for(let j=0;j<24;j++){
  const t=j*tau/24
  kit.block(0xadb7b8,x+2.85*Math.cos(t),h+.011,z+2.85*Math.sin(t),5.7,.04,.077,-t)
  kit.strip(0xffddae,x+7.1*Math.cos(t),h-.63,z+7.1*Math.sin(t),.24,.035,.14,-t)
 }
 for(const [u,v] of posts){
  kit.post(0x9ea8aa,u,2.62,v,.44,5.24,.44)
  kit.post(0x3e525b,u,.24,v,.53,.48,.53)
 }
 shade(g,x,z,29,28)
 shade(g,x,islandZ,14,14)
 for(const [d,y,thickness,tint] of [[6.94,.235,.47,0x64655f],[7.04,.52,.13,0xb4aea4],[6.37,.576,.1,0x414d33]]){
  kit.add(disc,tint,x,y,islandZ,d,thickness,d)
 }
 grove.plant(x,.63,islandZ,3.23,5.8,1)
 for(let j=0;j<26;j++)grove.plant(x+2.51*Math.cos(j*2.4),.64,islandZ+2.51*Math.sin(j*2.4),.71,.51+.18*Math.sin(j))
}

export function rooftopGarden(parent,{h,p}){
 const g=group(parent)
 g.name='한화 옥상정원'
 g.userData.range=255
 const kit=batch(g),{block,strip,post,finish}=kit,grove=riverGroves(g)
 courtyard(g,grove,kit)
 let seed=690381
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const track=tracePaths(new Path2D()),test=document.createElement('canvas').getContext('2d')
 test.lineWidth=2.92
 const plants=[],flowers=[]
 const y=h+.115
 function cluster(x,z,radius,height,color,count){
  for(let j=0;j<count;j++){
   const a=j*2.39,rad=(.58+r()*.33)*radius
   const size=(.45+.28*r())*radius
   flowers.push([x+Math.sin(a)*rad,y+height*(.51+r()*.35),z+Math.cos(a)*rad,size,color])
  }
 }
 for(const [i,[x,z,s,k]] of groves.entries()){
  grove.plant(x,y,z,s*(1+(i%3)*.18),k*(1-.078*(i%4)),1)
  plants.push([x,z,s])
  if(i%4===1||i===14||i===17||i===16||i===4)cluster(x,z,s,k,i%3?0xffe8de:0xffbfd1,17)
 }
 function bed(x,z,scale=1,flower=false){
  if(test.isPointInStroke(track,x,z)||x< -168.5||z>=-1055.9)return
  if(Math.abs(x+126.42)<2.22&&Math.abs(z+1090.2)<2.93)return
  if(terraces.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.1&&Math.abs(z-v)<d/2+.1))return
  const s=scale*(.62+r()*.55),k=s*(.56+r()*.6)
  grove.plant(x,y,z,s,k)
  plants.push([x,z,s])
  if(flower)cluster(x,z,s*.83,k,r()<.6?0xff7a9d:0xffdac5,7)
 }
 function border(a,b,u,v,scale=1){
  const n=Math.ceil(Math.hypot(u-a,v-b)/(.87*scale))
  for(let i=0;i<=n;i++)bed(a+(u-a)*i/n+r()*.48,b+(v-b)*i/n+r()*.48,scale,i%11<4)
 }
 for(const [a,b,u,v,s] of [
  [-167.5,-1106.7,-150.9,-1106.9,1.29],[-168.1,-1092,-168,-1087.5],[-166.3,-1087.3,-132,-1087.3,.78],
  [-150.5,-1110.5,-142,-1109.7,1.38],[-138.5,-1100.3,-133.2,-1102,1.11],[-132,-1102,-132,-1110],
  [-117.7,-1101.3,-104,-1100.6,1.16],[-102.2,-1101,-102.2,-1058,1.29],[-104,-1057.1,-128,-1057,1.35],
  [-128.7,-1058,-128.7,-1083.5,1.25],[-125,-1085,-125,-1082,.8],[-125,-1079.8,-125,-1077.5,.7],
  [-128.7,-1086.5,-124.8,-1086.3,1.05],[-128.4,-1094.3,-124.6,-1094.28,1.22],[-123.65,-1093.3,-123.68,-1087.3,.92],
  [-119,-1091,-119,-1083,.77],[-111,-1093,-109.95,-1082,.74],[-117.78,-1094,-111.63,-1094.53,.95],
  [-119,-1066,-117.9,-1064,.71],[-110.2,-1068.6,-110,-1065,.71],[-158.6,-1097.7,-156,-1094,.93],
  [-152.2,-1092.65,-149,-1093.63,.86],[-145.2,-1097.5,-142,-1097.35,.69],[-164,-1105,-153,-1105,.72]
 ])border(a,b,u,v,s)
 for(const [x,z,s] of groves)for(let j=0;j<8;j++)bed(x+s*.64*Math.sin(j*.82),z+s*.64*Math.cos(j*.82),.63,j%3===0)
 for(const [x,z,w] of plants)if(r()>.48)grove.plant(x+.34,y,z-.35,.45*w,.74*w,2)
 grove.finish()
 blooms(g,flowers,r)
 lawn(g,h,landscapeTexture(p,track,plants,r))
 for(const [x,z] of bollards){
  post(0x374343,x,h+.396,z,.136,.71,.136)
  post(0x202829,x,h+.79,z,.173,.075,.173)
  strip(0xffd390,x,h+.691,z,.13,.115,.13)
 }
 // Slender guardrails leave the skyline visible from the deck.
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  const dx=p[i]-p[j],dz=p[i+1]-p[j+1],len=Math.hypot(dx,dz)
  const x=p[j]+dx*.5,z=p[j+1]+dz*.5,angle=-Math.atan2(dz,dx)
  if(x< -169.5)continue
  block(0xb8b9ae,x,h+.18,z,len,.27,.32,angle)
  block(0xb3c0bd,x,h+1.12,z,len,.064,.1,angle)
  for(const b of [.48,.71,.93])block(0x586366,x,h+b,z,len,.029,.03,angle)
  const n=Math.ceil(len/1.94)
  for(let k=0;k<n;k++)post(0x889a9a,p[j]+dx*k/n,h+.73,p[j+1]+dz*k/n,.063,.82,.063)
 }
 for(const s of [-1,1])strip(0xffdb9d,canopy.x+s*1.62,h+2.726,canopy.z,.061,.044,10.26)
 finish()
 const lights=bollards.map(([x,z])=>[x,h+.73,z,3.6,3.6])
 for(const dz of [-3,0,3])lights.push([canopy.x,h+2.32,canopy.z+dz,8.5,5.4])
 return lights
}
