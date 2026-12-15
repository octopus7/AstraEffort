import * as T from 'three'
import {avenueTrees} from './foliage.js'
import {barrier,bounds,map,stops} from './streets.js'
import {bankAt,crossing} from './waterway.js'
import {canvas,glowMap} from './kit.js'

// Mapped carriageways overlap at divided streets and junctions. Move the
// fixture out to the actual curb, keeping its arm pointed at the road.
const roads=map.roads.filter(([w])=>w>5).map(([w,p])=>{
 const [a,b,c,d]=bounds(p),r=w*.5+1
 return {p,a:a-r,b:b-r,c:c+r,d:d+r,r2:r*r}
})
function onRoad(x,z){
 for(const {p,a,b,c,d,r2} of roads){
  if(x<a||x>c||z<b||z>d)continue
  for(let i=2;i<p.length;i+=2){
   const ax=p[i-2],az=p[i-1],dx=p[i]-ax,dz=p[i+1]-az
   const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)))
   if((x-ax-t*dx)**2+(z-az-t*dz)**2<r2)return true
  }
 }
 return false
}

function reservedWalk(x,z){
 // Both landings, including the skewed link off the timber boardwalk.
 return (z< -554&&z> -585&&x> -35&&x< -15)
  ||(z< -148&&z> -181&&x> -35&&x< -20)
  ||(z< -762&&z> -781&&x> -210&&x<154)
}
function usable(x,z){
 if(reservedWalk(x,z))return false
 if(Math.abs(x)<167&&Math.abs(z)<150)return false
 if(bankAt(x,z)||crossing(x,z))return false
 const type=barrier(x,z)
 return type!=='water'&&type!=='building'
}

// One billboard batch, with the light centre tucked just below each diffuser.
function halos(scene,lamps){
 if(!lamps.length)return
 const material=new T.ShaderMaterial({
  uniforms:{radial:{value:glowMap}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   varying vec2 vUv;
   varying float energy;
   void main(){
    vUv=uv;
    vec4 p=modelViewMatrix*instanceMatrix[3];
    energy=(1.-smoothstep(44.,158.,-p.z))*smoothstep(.4,1.5,7.33-cameraPosition.y);
    p.xy+=position.xy;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform sampler2D radial;
   varying vec2 vUv;
   varying float energy;
   void main(){
    gl_FragColor=vec4(vec3(1.,.77,.53),texture2D(radial,vUv).a*.52*energy);
   }`
 })
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(4.6,4.6),material,lamps.length)
 mesh.name='Avenue lamp glow'
 const matrix=new T.Matrix4()
 lamps.forEach(([x,z],i)=>mesh.setMatrixAt(i,matrix.makeTranslation(x,7.25,z)))
 mesh.computeBoundingSphere()
 scene.add(mesh)
}

function grates(scene,positions){
 if(!positions.length)return
 const map=canvas(192,192,c=>{
  c.fillStyle='#454b4c';c.fillRect(0,0,192,192)
  c.translate(96,96)
  for(let j=0;j<4;j++){
   c.fillStyle='#7a8180';c.fillRect(-94,-94,188,2)
   c.fillRect(-85,-85,5,5)
   for(let i=-6;i<=6;i++){
    const x=i*12
    c.fillStyle='#171c1b';c.fillRect(x-3,-85,6,85-Math.max(37,Math.abs(x)+5))
   }
   c.fillStyle='#252c2b';c.fillRect(-96,-1,65,2)
   c.rotate(Math.PI*.5)
  }
  for(const [radius,color] of [[37,'#757a77'],[34,'#342b20'],[26,'#241f18']]){
   c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
 })
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1.41,1.41).rotateX(-Math.PI*.5),
  new T.MeshStandardMaterial({map,metalness:.42,roughness:.45}),positions.length)
 mesh.name='Avenue tree grates'
 const matrix=new T.Matrix4()
 positions.forEach(([x,z,yaw],i)=>mesh.setMatrixAt(i,matrix.makeRotationY(yaw).setPosition(x,.077,z)))
 mesh.computeBoundingSphere()
 scene.add(mesh)
}

export function avenueFurniture(scene,kit){
 const grove=new T.Group()
 scene.add(grove)
 const growing=avenueTrees(grove),lamps=[],trees=[],angles=new Map()
 const shaft=new T.CylinderGeometry(.067,.112,7.08,7,1,true)
 const skirt=new T.CylinderGeometry(.164,.298,.29,5,1,true)
 const key=(x,z)=>Math.fround(x)+','+Math.fround(z)
 const occupied=[]
 function verge(x,z,ux,uz,isLamp){
  for(let out=0;out<=20;out+=2)for(const shift of [0,4,-4,8,-8]){
   const a=x-ux*out-uz*shift,b=z-uz*out+ux*shift
   if(!usable(a,b)||onRoad(a,b))continue
   if(occupied.some(([u,v,lamp])=>(a-u)**2+(b-v)**2<(lamp&&isLamp?49:9)))continue
   occupied.push([a,b,isLamp])
   return [a,b]
  }
 }
 function add(x,z,h,yaw){
  if(yaw!==undefined&&reservedWalk(x,z))return
  if(bankAt(x,z)||crossing(x,z)||crossing(x-1.2,z)||crossing(x+1.2,z))return
  if(z< -465&&z> -576&&Math.abs(x+26)<12)return
  if(z< -142&&z> -178&&Math.abs(x+20)<19)return
  if(yaw!==undefined){
   // Leave all trees in protected sightlines to the foliage generator.
   // Keeping its accepted population stable also preserves its random stream.
   if(usable(x,z)&&!stops.some(([,a,b])=>(x-a)**2+(z-b)**2<60*60)){
    const place=verge(x,z,-Math.sin(yaw),Math.cos(yaw),false)
    if(place)[x,z]=place
   }else occupied.push([x,z,false])
   angles.set(key(x,z),yaw)
  }else occupied.push([x,z,false])
  growing.add(x,z,h)
 }
 function lamp(sx,sz,ux,uz){
  if(!usable(sx,sz))return
  const place=verge(sx,sz,ux,uz,true)
  if(!place)return
  const [x,z]=place
  // Local +X points from the pavement to the outer traffic lane.
  const yaw=-Math.atan2(uz,ux),span=2.15
  const lightX=x+ux*span,lightZ=z+uz*span
  lamps.push([lightX,lightZ,x,z])
  const b=(c,along,y,w,h,d,tilt=0)=>kit.block(c,x+ux*along,y,z+uz*along,w,h,d,yaw,0,tilt)
  b(0x767877,0,.065,.54,.17,.54)
  b(0x303b40,0,.19,.39,.095,.39)
  b(0x465359,0,.63,.27,.82,.27)
  b(0xb8bdb0,0,1.025,.288,.066,.288)
  kit.add(shaft,0x67777c,x,3.6,z,1,1,1,yaw)
  b(0x37444a,0,7.07,.21,.24,.21)
  b(0x526369,.96,7.285,1.98,.123,.142,.222)
  b(0x45545b,.48,6.83,1.307,.073,.078,.738)
  b(0x394950,span,7.51,1.17,.17,.51)
  b(0x98a09e,span,7.413,1.13,.064,.48)
  kit.strip(0xffe3bd,lightX,7.347,lightZ,.975,.084,.395,yaw)
 }
 function finish(){
  growing.finish()
  // Read back only accepted trunks so water, buildings and protected sightlines
  // use exactly the same exclusions as the foliage generator.
  const roadside=[],matrix=new T.Matrix4()
  for(const mesh of grove.children){
   if(!mesh.isInstancedMesh||!mesh.name.startsWith('Avenue trunks '))continue
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    const e=matrix.elements,x=e[12],z=e[14],width=Math.hypot(e[0],e[2])
    trees.push([x,z])
    if(Math.abs(x)<167&&Math.abs(z)<150)continue
    kit.add(skirt,0x453528,x,.132,z,width,1,width,Math.atan2(-e[2],e[0]))
    const yaw=angles.get(key(x,z))
    if(yaw===undefined)continue
    kit.block(0x454b4b,x,.029,z,1.49,.078,1.49,yaw)
    roadside.push([x,z,yaw])
   }
  }
  grates(scene,roadside)
  halos(scene,lamps)
  return {lamps,trees}
 }
 return {add,lamp,finish}
}
