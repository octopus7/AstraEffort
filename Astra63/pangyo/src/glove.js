import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glow,group} from './kit.js'

const pi=Math.PI,tau=pi*2,V=T.Vector3
const rubber=[.54,.025,.46],cloth=[.78,0,1],leather=[.59,.02,.75],alloy=[.29,.64,.24],paint=[.36,.26,.36],resin=[.46,.16,.25]
const dark=0x172025,obsidian=0x101519,khaki=0x736d51,brass=0xc39156,edge=0x899397,alloyColor=0x687677

// One repeating 64 mm material sample. RG carries normal slopes, B carries the
// weave and A holds the water film. No per-frame noise or screen-space UVs.
let sample
export function wetFabric(){
 if(sample)return sample
 const size=256,texels=size*size
 const height=new Float32Array(texels),data=new Uint8Array(texels*4)
 let seed=3207
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const at=(x,y)=>(y&255)*size+(x&255)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=at(x,y)
  const warp=Math.sin(x*pi/2)*Math.cos(y*pi/4)
  const weft=Math.sin(y*pi/2)*Math.cos(x*pi/4)
  const h=.24*(warp-weft)+.21*Math.sin((x+y)*pi/4)+(random()-.5)*.57
  height[i]=h;data[4*i+2]=Math.round(127+125*h)
 }
 // Small beads and large asymmetric drops break up specular highlights.
 for(let j=0;j<330;j++){
  const x=Math.floor(random()*size),y=Math.floor(random()*size)
  const r=.85+Math.pow(random(),4)*4.6,aspect=.75+random()*.47
  const bound=Math.ceil(r*1.4)
  for(let u=-bound;u<=bound;u++)for(let v=-bound;v<=bound;v++){
   const d=(u*u+v*v*aspect)/(r*r)
   if(d>1)continue
   const i=at(x+u,y+v)
   data[4*i+3]=Math.max(data[4*i+3],Math.min(255,(1-d)*560))
   height[i]=Math.max(height[i],r*.77*Math.sqrt(1-d))
  }
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=at(x,y)
  const dx=height[at(x-1,y)]-height[at(x+1,y)],dy=height[at(x,y-1)]-height[at(x,y+1)]
  const f=121/Math.sqrt(1+dx*dx+dy*dy)
  data[4*i]=128+dx*f;data[4*i+1]=128+dy*f
 }
 const tex=new T.DataTexture(data,size,size)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 sample=tex
 return tex
}

function gloveMaterial(surge,grip){
 const mat=new T.MeshStandardMaterial({vertexColors:true,normalMap:wetFabric(),envMapIntensity:.85})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.surge=surge;shader.uniforms.grip=grip
  shader.vertexShader='uniform float grip; attribute vec3 finish; varying vec3 surface; varying vec3 localPos;\n'+shader.vertexShader
  shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   float curl=clamp((-position.z-85.)/90.,0.,1.);
   objectNormal.z+=.40*curl*grip*objectNormal.y;
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   transformed.y+=18.*curl*curl*grip;
   transformed.x+=.145*curl*grip*position.x;
   transformed.z-=3.*curl*grip;
   surface=finish;
   localPos=position;
  `)
  shader.fragmentShader='varying vec3 surface; varying vec3 localPos; uniform float surge;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec4 cloth=texture2D(normalMap,vNormalMapUv);
   float drop=cloth.a;
   float detail=surface.z;
   diffuseColor.rgb*=max(.1,1.+(cloth.b-.5)*1.12*detail-.18*drop);
  `).replace('#include <roughnessmap_fragment>',`
   float roughnessFactor=mix(surface.x+(cloth.b-.5)*.14,.09,drop);
  `).replace('#include <metalnessmap_fragment>',`
   float metalnessFactor=surface.y;
  `).replace('#include <normal_fragment_maps>',`
   vec2 slope=(cloth.rg*2.-1.)*mix(detail*.55,1.1,drop);
   normal=normalize(tbn*vec3(slope,1.));
  `).replace('#include <opaque_fragment>',`
   vec3 eye=normalize(vViewPosition);
   float rim=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
   float pulse=1.-smoothstep(0.,148.,length(localPos-vec3(-12.,6.,-164.)));
   vec3 lcd=abs(localPos-vec3(0.,52.,12.))-vec3(28.,0.,30.);
   float spill=1.-smoothstep(.5,11.,length(max(lcd,vec3(0.))));
   outgoingLight+=vec3(.008,.029,.035)*spill;
   outgoingLight+=vec3(.026,.047,.068)*rim+diffuseColor.rgb*.09;
   outgoingLight+=vec3(.065,.59,.75)*surge*pulse*(.18+.55*rim+.1*detail);
   #include <opaque_fragment>
  `)
 }
 return mat
}

// Build in millimetres, then combine the surface parameters into one PBR draw.
function shell(parent,material){
 const parts=[]
 function part(geo,color,profile,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(geo.index)geo=geo.toNonIndexed()
  geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))).translate(x,y,z)
  const pos=geo.attributes.position,n=pos.count,col=new T.Color(color)
  const rgb=new Float32Array(n*3),finish=new Float32Array(n*3),uv=new Float32Array(n*2)
  for(let i=0;i<n;i++){
   col.toArray(rgb,i*3);finish.set(profile,i*3)
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   uv[2*i]=(x+.37*y)/64;uv[2*i+1]=(z-.57*y)/64
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  geo.setAttribute('finish',new T.BufferAttribute(finish,3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  parts.push(geo)
 }
 function pad(c,m,x,y,z,w,h,d,r=1,rx=0,ry=0,rz=0){
  const geo=r?new RoundedBoxGeometry(w,h,d,r>4&&w>20&&d>20?2:1,r):new T.BoxGeometry(w,h,d)
  part(geo,c,m,x,y,z,rx,ry,rz)
 }
 function hub(c,m,x,y,z,r,h,n=12){
  part(new T.CylinderGeometry(r*.95,r,h,n),c,m,x,y,z)
 }
 function cord(c,m,r,points){
  const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
  part(new T.TubeGeometry(curve,points.length*2,r,5,false),c,m)
 }
 // Cross sections follow the dorsal contour from fingertips to forearm.
 function contour(c,m,rings,sides=16,square=.87){
  const vertices=[],indices=[]
  const shape=t=>Math.sign(t)*Math.pow(Math.abs(t),square)
  for(const [z,x,y,w,h] of rings){
   for(let i=0;i<sides;i++){
    const a=tau*i/sides
    vertices.push(x+w*shape(Math.cos(a)),y+h*shape(Math.sin(a)),z)
   }
  }
  for(let row=0;row<rings.length-1;row++)for(let i=0;i<sides;i++){
   const a=row*sides+i,b=row*sides+(i+1)%sides
   indices.push(a,b,b+sides,a,b+sides,a+sides)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  part(geo,c,m)
 }
 function finish(){
  const mesh=new T.Mesh(mergeGeometries(parts),material)
  mesh.name='Rain glove';parent.add(mesh)
  for(const geo of parts)geo.dispose()
 }
 return {pad,hub,cord,contour,finish}
}

function fingers({contour,pad,cord}){
 const canvas=0x414943,guards=0x323c3c,thread=0x9e9a7b
 // The first knuckle starts below the others. Slight abduction and a relaxed
 // curl keep the pads of the fingers distinct even at a grazing angle.
 for(const [x,z,y,r,length,spread,curl] of [
  [-33,-84,1.2,12,84,-8,9],[-10,-87,2.4,11.8,89,-2,13],
  [12,-84,.4,11.3,84,3,20],[32,-78,-3.6,10,70,6,27]
 ]){
  const px=t=>x+t*spread,py=t=>y-Math.pow(Math.max(t,0),2)*curl,pz=t=>z-length*t
  const finger=[[1.04,.02],[1,.56],[.94,.84],[.82,.87],[.75,.84],[.72,.81],
   [.68,.89],[.53,.94],[.47,.93],[.45,.85],[.41,.93],[.36,.96],[.19,.98],[.08,1.02],[-.2,1.09]]
  contour(0x272d2d,leather,finger.map(([t,s])=>[pz(t),px(t),py(t),r*s,r*s*1.03]),12)
  pad(canvas,cloth,px(.24),py(.24)+9,pz(.24),r*1.7,8,length*.32,3,-.1,-spread/length,-x*.005)
  pad(guards,rubber,px(.57),py(.57)+8.1,pz(.57),r*1.61,6,length*.22,2.8,-.24,-spread/length)
  for(const t of [.375,.43,.72]){
   pad(dark,rubber,px(t),py(t)+10,pz(t),r*1.59,3,3,1,0,-spread/length)
  }
  // Moulded knuckle, bevel and retaining ribs.
  const roll=-x*.005
  pad(canvas,cloth,x,y+12,z+1,r*2.11,13,33,5,-.13,0,roll)
  pad(obsidian,rubber,x,y+15,z,r*1.97,15,29,6,-.14,0,roll)
  pad(guards,resin,x,y+18,z-1,r*1.74,13,24,5.5,-.14,0,roll)
  for(const t of [-1,1])pad(0x59615c,resin,x,y+24,z+t*3.5,r*1.18,1.4,1,0,-.14,0,roll)
 }
 contour(0x383e39,leather,[[-99,0,1,36,8],[-90,0,0,44,15],[-76,-1,-1,46,18],
  [-64,-2,-1,46,20],[-52,-2,-2,45,22],[-28,-2,-2,41,24],[-16,0,-2,38,25],[11,0,-2,37,28]],24,.72)
 // Thenar pad and thumb curl to the left of the index finger.
 contour(0x242b2a,leather,[[-123,-60,-15,1,1],[-121,-60,-14,8,8],[-115,-60,-12,12,11],
  [-99,-58,-11,13,13],[-94,-57,-10,13,13],[-90,-56,-10,14,15],
  [-75,-53,-10,15,16],[-60,-45,-9,18,17],[-40,-34,-8,20,18],[-23,-21,-7,15,17]],14)
 pad(canvas,cloth,-54,1,-79,22,9,35,4,.04,.36,.28)
 pad(guards,rubber,-54,4,-79,19,6,26,3,.04,.36,.28)
 for(let i=0;i<4;i++)pad(0x18201e,rubber,-57-i*.7,3,-88-i*4,18,2.5,2.5,.8,0,.18,.25)
 cord(thread,cloth,.56,[[-62,-2,-99],[-65,-2,-87],[-61,1,-75],[-56,2,-63],[-49,4,-53]])
 // Cordura dorsal inset, contrasting edge welt and fine double stitching.
 pad(0x1c2525,leather,0,15,-50,79,14,48,5,.04)
 pad(0x4a5349,cloth,0,18,-48,72,12,44,5,.04)
 for(const side of [-1,1]){
  cord(0x101819,rubber,2,[[side*40,11,-78],[side*40,15,-63],[side*38,15,-52],[side*33,18,-36],[side*32,19,-23]])
  cord(0x757b68,cloth,.72,[[side*35,16,-72],[side*35,20,-61],[side*34,21,-50],[side*30,22,-33]])
  for(let j=0;j<9;j++)pad(thread,cloth,side*(30-j*.36),23.7,-61+j*3.4,1,.7,1.8,0,0,-side*.08)
 }
 pad(0x323a37,rubber,0,23.7,-50,49,4,23,2)
 for(let j=0;j<5;j++)pad(0x66716b,resin,0,26,-57+j*3.5,38-j*3,1.45,1.4,.54)
 for(let i=0;i<3;i++)pad(0xb89b62,cloth,-35,17,-57+i*4,5,1.5,2,0,.12,0,.77)
}

function sleeve({contour,pad,cord}){
 const sleeve=0x525a46
 contour(sleeve,cloth,[[-6,0,-3,37,26],[22,1,-5,43,34],[49,1,-5,47,37],[72,2,-6,51,40],
  [80,1,-7,52,43],[84,1,-6,49,41],[89,1,-8,55,46],[99,2,-7,56,48],[106,3,-6,54,45],
  [112,3,-8,58,46],[126,2,-9,65,53],[134,2,-10,61,50],[151,2,-13,68,58],[230,8,-21,74,70]],24)
 contour(0x252c2e,rubber,[[-32,0,-1,36,21],[-26,0,-1,41,26],[-18,0,-2,43,29],
  [-6,1,-3,44,31],[20,0,-4,46,34],[41,0,-5,50,37],[63,0,-5,53,39],[66,0,-5,49,36]],24,.78)
 for(const [z,w,h] of [[-17,45,31],[41,53,40]]){
  contour(0x343c36,cloth,[[z-9,0,-3,w-3,h-4],[z-8,0,-3,w,h],[z+8,0,-3,w,h],[z+9,0,-3,w-3,h-4]],24,.78)
  for(const dz of [-6,6])contour(0x66634c,cloth,[[z+dz-1,0,-3,w-.3,h],[z+dz,0,-3,w+1,h+1],[z+dz+1,0,-3,w-.3,h]],24,.78)
  pad(0x242b2e,rubber,-w+4,10,z,8,24,20,2,0,0,.29)
  pad(alloyColor,alloy,-w+2,10,z,8,19,15,1,0,0,.29)
  pad(dark,rubber,-w-1,11,z,5,14,11,1,0,0,.29)
 }
 contour(khaki,cloth,[[58,1,-5,52,39],[61,1,-5,55,41],[77,1,-5,55,42],[79,1,-5,52,40]],24,.8)
 cord(0xb5aa80,cloth,.77,[[-51,10,65],[-41,24,65],[-27,32,65],[0,36,65],[36,27,65]])
 pad(0x30362c,cloth,-32,29,101,39,6,42,2,0,0,.47)
 pad(0x928960,cloth,-33,32,101,35,5,36,1,0,0,.47)
 for(const z of [94,104])pad(0x2d3631,cloth,-35,34,z,32,2,4,0,0,0,.47)
}

function bracer({pad,hub}){
 pad(dark,rubber,0,28,12,85,18,93,5,-.05)
 pad(0x536058,paint,0,35,12,84,17,88,4,-.05)
 pad(0x1c262d,paint,0,42,12,79,14,84,4)
 pad(edge,alloy,0,48,12,74,4,77,2)
 pad(obsidian,rubber,0,49,12,72,4,75,2)
 pad(0x29383d,paint,0,50,12,68,4,71,2)
 pad(0x070d11,resin,0,52,12,61,2,66,1)
 // Recessed side keys and captured screws.
 for(const side of [-1,1]){
  for(const z of [-22,46]){
   const x=side*35
   hub(0x1c2325,rubber,x,49.8,z,3.6,2.7)
   hub(0x747873,alloy,x,51.1,z,2.7,1.23)
   hub(0x121719,rubber,x,51.83,z,1.55,.2,6)
  }
  pad(alloyColor,alloy,side*40,42,11,5,12,43,2)
  pad(dark,rubber,side*42.3,42,11,4,10,41,1)
  for(const z of [0,22])pad(z===0?brass:0x7f8d8a,paint,side*44.2,42,z,3,7,13,1)
  for(let i=0;i<4;i++)pad(0x202528,rubber,side*45.6,42,18+i*2.5,1,7.3,.95,0)
  for(const z of [-10,10,30])pad(0x6b777b,alloy,side*33.5,51,z,1.2,2.2,15,.3)
  for(let i=0;i<6;i++)pad(0x1c2828,rubber,side*42,36,-30+i*2.7,3,6,1.1,.4,.38)
 }
 pad(0x92815f,paint,0,43,-29,35,9,5,1.5)
 pad(dark,rubber,0,44,-31,29,5,3,1)
}

function display(parent,wet){
 const screen=document.createElement('canvas')
 screen.width=screen.height=256
 const ctx=screen.getContext('2d'),texture=new T.CanvasTexture(screen)
 texture.anisotropy=4;texture.colorSpace=T.SRGBColorSpace
 const material=new T.MeshStandardMaterial({color:0x050c11,roughness:.25,metalness:.09,
  emissive:0xffffff,emissiveMap:texture,envMapIntensity:.42,normalMap:wet})
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   vec4 glass=texture2D(normalMap,vNormalMapUv);
   normal=normalize(tbn*vec3((glass.rg*2.-1.)*glass.a*.7,1.));
  `)
 }
 const glass=new T.Mesh(new T.PlaneGeometry(57,61),material)
 glass.rotation.x=-pi/2;glass.position.set(0,53.16,12)
 parent.add(glass)
 let previous
 function arc(x,y,r,start,end,width,stroke){
  ctx.beginPath();ctx.arc(x,y,r,start,end)
  ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()
 }
 return (s,flash)=>{
  const power=Math.round((1-s.heat)*100),key=power+(s.overheat?101:0)
  material.emissiveIntensity=1.23+flash*.52
  if(previous===key)return
  previous=key
  const bright=s.overheat?'#ff6532':'#83e5e8'
  const dim=s.overheat?'#532314':'#254852'
  ctx.fillStyle='#071015';ctx.fillRect(0,0,256,256)
  ctx.fillStyle='#10232c';ctx.fillRect(0,0,256,40)
  ctx.fillStyle=bright;ctx.font='900 24px Arial';ctx.textAlign='center'
  ctx.fillText(s.overheat?'COOL':'PULSE',124,29)
  for(let i=0;i<3;i++)ctx.fillRect(16+i*10,24-4*i,6,6+i*4)
  ctx.fillStyle='#f7b156';ctx.fillRect(214,15,22,8)
  arc(128,148,96,.78*pi,2.22*pi,1.6,dim)
  for(let i=0;i<25;i++){
   const a=(.78+i*.0576)*pi
   arc(128,148,83,a,a+.047*pi,13,i*4<power?bright:dim)
  }
  ctx.fillStyle=s.overheat?bright:'#defffa';ctx.font='bold 76px Arial'
  ctx.fillText(String(power),128,170)
  ctx.font='bold 21px Arial';ctx.fillStyle=bright;ctx.fillText('%',128,195)
  for(let i=0;i<4;i++){
   ctx.fillStyle=i<2?'#fac065':dim
   ctx.fillRect(84+i*23,227,18,8)
  }
  const coating=ctx.createLinearGradient(0,0,166,255)
  coating.addColorStop(0,'rgba(158,213,247,.19)');coating.addColorStop(.38,'rgba(159,219,248,.035)')
  coating.addColorStop(.39,'rgba(203,235,255,.015)');coating.addColorStop(1,'rgba(14,42,62,.08)')
  ctx.fillStyle=coating;ctx.fillRect(0,0,256,256)
  texture.needsUpdate=true
 }
}

export function glove(cam){
 const g=group(cam),surge={value:0},grip={value:0}
 g.name='Pulse glove'
 // Fit a near-field view model inside the collision radius. Uniform scaling
 // leaves the projected proportions unchanged when the player nears a wall.
 const scale=.55
 g.scale.setScalar(scale*.001)
 const material=gloveMaterial(surge,grip),part=shell(g,material)
 sleeve(part);fingers(part);bracer(part);part.finish()
 const screen=display(g,material.normalMap)
 const pulse=glow(g,-12,12,-165,0x52ecff,174,0)
 const origin=new V()
 let walk=0,lean=0,tilt=0,yaw,pitch,previous
 return (s,k,dt)=>{
  if(previous!==s){
   previous=s;walk=lean=tilt=0;yaw=s.yaw;pitch=s.pitch
  }
  g.visible=s.stage!==5
  const t=s.time,flash=Math.min(1,s.flash/.11)
  const ease=1-Math.exp(-dt*13)
  walk+=(k-walk)*ease
  if(dt>0&&Math.abs(s.yaw-yaw)<1){
   lean=T.MathUtils.clamp((lean+s.yaw-yaw)*(1-ease),-.26,.26)
   tilt=T.MathUtils.clamp((tilt+s.pitch-pitch)*(1-ease),-.23,.23)
  }
  if(dt===0||Math.abs(s.yaw-yaw)>1)walk=lean=tilt=0
  yaw=s.yaw;pitch=s.pitch
  const swing=walk*Math.cos(s.stride*.5),bob=walk*Math.sin(s.stride)
  const breath=Math.sin(t*2.05)
  g.position.set(.236+swing*.012+lean*.026-flash*.008,
   -.235+bob*.009+breath*.0013-tilt*.02-walk*.009+flash*.013,
   -.394+swing*.006-flash*.015).multiplyScalar(scale)
  g.rotation.set(.158+flash*.092+bob*.034+tilt*.24+breath*.01,
   .61+lean*.19+swing*.025+flash*.033,.255+bob*.023-lean*.27+flash*.076,'YXZ')
  surge.value=flash*flash;grip.value=flash*.9-walk*.82
  screen(s,flash)
  pulse.material.opacity=surge.value*1.55;pulse.visible=flash>0
  pulse.scale.setScalar(128+flash*87)
  return pulse.getWorldPosition(origin)
 }
}
