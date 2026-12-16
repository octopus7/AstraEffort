import * as T from 'three'
import {art} from './sculptures/plan.js'
import {trees,stops,barrier} from './streets.js'
import {canvas,glowMap} from './kit.js'

const tau=Math.PI*2,up=new T.Vector3(0,1,0)
const v=(x,y,z)=>new T.Vector3(x,y,z)
const radial=(a,r,y)=>v(Math.cos(a)*r,y,Math.sin(a)*r)
function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}

// Tileable bark. Fine fissures follow the larger ridges in the direction of growth.
function bark(){
 const r=random(479)
 const map=canvas(256,512,(c,w,h)=>{
  c.fillStyle='#786655';c.fillRect(0,0,w,h)
  for(let i=0;i<1800;i++){
   const x=r()*w,y=r()*h,len=4+r()*r()*84
   const thickness=.35+r()*(i<260?7:2),k=1+r()*3
   c.strokeStyle=r()<.49?'rgba(29,23,20,.45)':'rgba(209,196,157,.21)'
   c.lineWidth=thickness;c.lineCap='round'
   for(const top of [y,y-h]){
    c.beginPath()
    for(let j=0;j<=8;j++){
     const z=top+len*j/8
     c.lineTo(x+2.7*Math.sin(z*tau/h*3+x*.037)+k*Math.sin(z*tau/h*14+x),z)
    }
    c.stroke()
   }
  }
  for(let i=0;i<9000;i++){
   c.fillStyle=r()<.5?'#231b17a0':'#ede7c448'
   c.fillRect(r()*w,r()*h,1+r(),1+r()*3)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}

// Four small sprays of foliage. Each blade gets a central fold, a fine vein and a waxy edge.
function sprays(){
 const r=random(8741)
 return canvas(1024,1024,c=>{
  function leaf(x,y,a,len){
   const w=len*(.19+r()*.165),light=.51+r()*.59
   const yellow=r()<.105
   c.save();c.translate(x,y);c.rotate(a)
   const rgb=yellow?[177,165,82]:[108+r()*23,137+r()*24,76+r()*21]
   for(const side of [-1,1]){
    const k=light*(side<0?.81:1)
    c.fillStyle='rgb('+rgb.map(q=>Math.round(k*q)).join(',')+')'
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(.31*len,w*1.34*side,.69*len,w*side,len,0)
    c.closePath();c.fill()
   }
   c.lineWidth=.85;c.strokeStyle='#ffeeaa80'
   c.beginPath();c.moveTo(0,0);c.lineTo(len*.82,0);c.stroke()
   c.beginPath();c.moveTo(.17*len,.39*w);c.quadraticCurveTo(.4*len,w,.62*len,w*.69);c.stroke()
   c.restore()
  }
  for(let n=0;n<4;n++){
   c.save();c.translate(n%2*512,512+512*(n>>1));c.scale(1,-1)
   c.beginPath();c.rect(5,5,502,502);c.clip()
   const stem=y=>256+23*Math.sin(y*.014+n)*y/440
   c.lineCap='round';c.lineWidth=6;c.strokeStyle='#544332'
   c.beginPath()
   for(let y=6;y<=435;y+=9)c.lineTo(stem(y),y)
   c.stroke()
   for(let i=0;i<16;i++){
    const dy=21+i*25+r()*10,dx=stem(dy),side=i%2?1:-1
    const reach=(.67+r()*.35)*(179-98*(i/15)**2),rise=41+r()*86
    const tip=Math.min(rise,442-dy)
    const point=t=>[dx+reach*side*t,dy+tip*t*(.55+.45*t)]
    c.strokeStyle='#665337';c.lineWidth=3
    c.beginPath()
    for(let j=0;j<=8;j++)c.lineTo(...point(j/8))
    c.stroke()
    for(let j=0;j<14;j++){
     const t=(j+r())/14,[x,y]=point(t),pitch=(j%2?-1:1)*(.37+r()*.9)+.43
     leaf(x,y,side>0?pitch:Math.PI-pitch,29+r()*29)
    }
   }
   leaf(stem(427),427,Math.PI*.5,53)
   c.restore()
  }
 })
}

// Keep one procedurally painted texture set for every part of the city.
let branchMap,barkMap
const branchTexture=()=>branchMap??=sprays()
const barkTexture=()=>barkMap??=bark()

// Lower-cost crowns for the avenues use the same sprays resolved into four silhouettes.
let crownMap
function crowns(){
 if(crownMap)return crownMap
 const r=random(641),atlas=branchTexture().image
 return crownMap=canvas(1024,1024,c=>{
  for(let n=0;n<4;n++){
   c.save();c.translate(n%2*512,512*(n>>1))
   c.beginPath();c.rect(5,5,502,502);c.clip()
   for(let j=0;j<11;j++){
    const a=j*2.4,dist=60+r()*76,x=256+Math.sin(a)*dist,y=247-Math.cos(a)*dist
    c.lineWidth=2+r()*4;c.strokeStyle='#45372b';c.beginPath()
    c.moveTo(256,469);c.quadraticCurveTo(256,315,x,y);c.stroke()
    for(let i=0;i<5;i++){
     const size=82+78*r(),k=Math.floor(r()*4)
     c.save();c.translate(x,y);c.rotate(a+i*.91)
     c.drawImage(atlas,k%2*512,512*(k>>1),512,512,-size*.51,-size*.72,size,size)
     c.restore()
    }
   }
   c.restore()
  }
 })
}

// The color and depth passes must move the same leaves, including their shadows.
function sway(shader,wind){
 shader.uniforms.treeWind=wind
 shader.vertexShader='uniform float treeWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float tip=fract(uv.y*2.);
    float breeze=treeWind*1.6+position.x*.43+position.z*.33;
    float ripple=sin(treeWind*3.2+dot(position,vec3(2.,4.,3.)));
    float strength=smoothstep(.3,4.8,position.y);
    transformed.xz+=vec2(1.,.45)*sin(breeze)*strength*.046;
    transformed.xy+=vec2(.012,.017)*tip*(.3+.7*strength)*ripple;
 `)
}

function leafMaterial(map,wind){
 const mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.34,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>wind?'station-leaf':'avenue-leaf'
 mat.onBeforeCompile=shader=>{
  if(wind)sway(shader,wind)
  // Use the curved crown normals on both sides of a thin spray. Add diffuse transmission
  // for low sun through the outer leaves, with a small glint along wet leaf surfaces.
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <alphatest_fragment>',`
    vec3 sheetNormal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
    float facing=abs(dot(sheetNormal,normalize(vViewPosition)));
    diffuseColor.a*=smoothstep(.02,.26,facing);
    #include <alphatest_fragment>
   `)
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
   .replace('#include <opaque_fragment>',`
    #if NUM_DIR_LIGHTS > 0
     vec3 sunDir=directionalLights[0].direction;
     float transmission=pow(max(0.,-dot(sunDir,geometryViewDir)),4.);
     float gloss=pow(max(0.,dot(normal,normalize(sunDir+geometryViewDir))),32.);
     outgoingLight+=directionalLights[0].color*(diffuseColor.rgb*transmission*.23+gloss*.017);
    #endif
    #include <opaque_fragment>
   `)
 }
 return mat
}

// Each tree variant uses a single indexed mesh per material. Vertices sharing a branch
// cross-section use the tangent at that joint to keep the bark continuous through forks.
function geometry(){
 const pos=[],norm=[],uv=[],color=[],idx=[],detail=[]
 function point(p,n,x,y,tint){
  pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);uv.push(x,y)
  color.push(tint.r,tint.g,tint.b)
 }
 function quad(a,b,c,d,indices=idx){indices.push(a,b,c,c,b,d)}
 function branch(path,radii,sides,tint){
  let length=0
  const rot=new T.Quaternion()
  for(let j=0;j<path.length;j++){
   if(j)length+=path[j].distanceTo(path[j-1])
   const tangent=path[Math.min(path.length-1,j+1)].clone().sub(path[Math.max(0,j-1)]).normalize()
   rot.setFromUnitVectors(up,tangent)
   const base=pos.length/3
   for(let i=0;i<=sides;i++){
    const a=tau*i/sides,n=radial(a,1,0).applyQuaternion(rot)
    const p=path[j].clone().addScaledVector(n,radii[j]*(1+.055*Math.cos(a*3+j*.4)))
    point(p,n,i/sides,length/1.65,tint)
    if(j&&i<sides)quad(base+i-sides-1,base+i,base+i-sides,base+i+1)
   }
  }
 }
 function spray(p,axis,roll,width,center,tint,cell,fine=false){
  const rot=new T.Quaternion().setFromUnitVectors(up,axis.clone().normalize())
  const across=radial(roll,width*.5,0).applyQuaternion(rot)
  const fold=radial(roll+Math.PI*.5,width*.16,0).applyQuaternion(rot)
  const base=pos.length/3
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){
   const pt=p.clone().addScaledVector(axis,j).addScaledVector(across,i).addScaledVector(fold,Math.abs(i))
   const n=pt.clone().sub(center).normalize().addScaledVector(up,.42).normalize()
   point(pt,n,(cell%2+.5+i*.485)*.5,((cell>>1)+.015+.97*j)*.5,tint)
  }
  const indices=fine?detail:idx
  quad(base,base+3,base+1,base+4,indices);quad(base+1,base+4,base+2,base+5,indices)
 }
 function contact(x,z,width){
  const base=pos.length/3,tint=new T.Color()
  for(const a of [-1,1])for(const b of [-1,1]){
   point(v(x+a*width,.026,z+b*width),up,a*.5+.5,b*.5+.5,tint)
  }
  quad(base,base+1,base+2,base+3)
 }
 function finish(scene,material,name,shadow=false,placements){
  const g=new T.BufferGeometry()
  for(const [key,values,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',color,3]]){
   g.setAttribute(key,new T.Float32BufferAttribute(values,size))
  }
  g.setIndex(detail.length?idx.concat(detail):idx);g.computeBoundingSphere()
  const o=placements?new T.InstancedMesh(g,material,placements.length):new T.Mesh(g,material)
  if(placements){
   for(let i=0;i<placements.length;i++){
    const [matrix,tint]=placements[i]
    o.setMatrixAt(i,matrix)
    if(tint)o.setColorAt(i,tint)
   }
   o.computeBoundingSphere()
  }
  o.name=name;o.castShadow=shadow;o.receiveShadow=shadow
  scene.add(o)
  return o
 }
 return {branch,spray,contact,finish,point,quad,get count(){return pos.length/3},get baseIndices(){return idx.length}}
}

function baseShade(){
 return new T.MeshBasicMaterial({map:glowMap,color:0x050b0d,transparent:true,opacity:.86,depthWrite:false})
}

function granite(){
 const r=random(508)
 const map=canvas(256,256,(c,w,h)=>{
  c.fillStyle='#d8d8d8';c.fillRect(0,0,w,h)
  for(let i=0;i<13600;i++){
   const s=.45+r()*(i<900?4:1.6)
   c.fillStyle=r()<.52?'#6e665d54':'#ffffff86'
   c.fillRect(r()*w,r()*h,s,s*.68)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.003,roughness:.44,
  metalness:.04,vertexColors:true,side:T.FrontSide})
}

function planter(stone,x,z){
 // Section through the inset base, bevel, cap and the inside lip.
 const outline=[[1,-.94],[1,.94],[.94,1],[-.94,1],[-1,.94],[-1,-.94],[-.94,-1],[.94,-1],[1,-.94]]
 const profile=[[.66,0],[.66,.053],[.717,.06],[.717,.326],[.754,.339],[.754,.423],[.738,.441],[.641,.441],[.627,.425],[.627,.34]]
 const shades=[0x2e3535,0x22272a,0x616868,0x32393b,0x829094,0x98a6ac,0x95a2a5,0x879194,0x64686b]
 for(let i=0;i<8;i++){
  const [a,b]=outline[i],[c,d]=outline[i+1]
  for(let j=0;j<profile.length-1;j++){
   const [r,y]=profile[j],[s,h]=profile[j+1],base=stone.count
   const n=v((a+c)*(s-r)*.5,h-y,(b+d)*(s-r)*.5).cross(v(c-a,0,d-b)).normalize()
   const tint=new T.Color(shades[j])
   for(const [u,w] of [outline[i],outline[i+1]]){
    for(const [width,level] of [profile[j],profile[j+1]]){
     const p=v(x+u*width,level,z+w*width)
     stone.point(p,n,p.x+p.z,level+u*width-w*width,tint)
    }
   }
   stone.quad(base,base+1,base+2,base+3)
  }
 }
}

function fallenLeaf(stone,x,z,y,a,size,tint){
 const axis=radial(a,1,0),side=radial(a-Math.PI*.5,1,0)
 const origin=v(x,y,z),base=stone.count
 for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
  const p=origin.clone().addScaledVector(axis,(j-1)*size*.5).addScaledVector(side,k*size*(j===1?.225:.006))
  p.y+=j===1?Math.abs(k)*.007:.01
  const n=up.clone().addScaledVector(side,-k*.43).addScaledVector(axis,(1-j)*.28).normalize()
  stone.point(p,n,p.x,p.z,tint)
 }
 for(const i of [0,1,3,4])stone.quad(base+i,base+i+3,base+i+1,base+i+4)
}

export function stationTrees(scene,kit){
 const r=random(2378),ground=random(6265),wood=geometry(),leaves=geometry(),stone=geometry()
 const wind={value:0}
 for(const [x,z] of trees){
  const lean=r()*.36-.18,angle=r()*tau,scale=.85+r()*.23
  const center=v(x,5.68,z),trunk=y=>v(x+lean*y*.23+Math.sin(y*1.8+angle)*.042,y,z+lean*y*.12)
  const barkTone=new T.Color().setScalar(.63+.41*r())
  const bronze=r()<.19
  const leafTone=()=>{
   const warm=bronze?.5:.07+r()*.21
   return new T.Color(1+warm,.95-warm*.28,.96-warm*.45).multiplyScalar(.57+r()*.52)
  }
  // Concrete planter, recessed mulch and low ground cover.
  planter(stone,x,z)
  kit.block(0x241d16,x,.36,z,1.3,.04,1.3)
  for(let i=0;i<29;i++){
   const a=ground()*tau,soil=i<8,l=soil?.46+ground()*.1:.92+ground()**2*1.12
   const tint=new T.Color(ground()<.46?0xb47029:0x947542).multiplyScalar(.45+ground()*.73)
   fallenLeaf(stone,x+l*Math.cos(a),z+l*Math.sin(a),soil?.382:.009,ground()*tau,.066+ground()*.11,tint)
  }
  for(let i=0;i<65;i++){
   const a=ground()*tau,dx=ground()*1.12-.56,dz=ground()*1.12-.56
   if(dx*dx+dz*dz<.048)continue
   const p=v(x+dx,.351,z+dz)
   leaves.spray(p,radial(a,.08+ground()*.17,.14+ground()*.2),ground()*tau,.31,v(x,.24,z),
    new T.Color(.57,.64,.67).multiplyScalar(.62+ground()*.5),i%4)
  }
  wood.branch([.34,.56,1.04,2.22,3.35,4.42,5.33,6.38].map(trunk),
   [.234,.17,.143,.128,.106,.079,.055,.021],10,barkTone)
  for(let i=0;i<6;i++){
   const a=i*tau/6+angle
   wood.branch([trunk(.78),trunk(.48).add(radial(a,.18,0)),trunk(.35).add(radial(a,.41,0))],
    [.087,.058,.022],5,barkTone)
  }
  // Leaders grow on alternating sides of the trunk. Outer shoots fan out from each fork.
  for(let i=0;i<10;i++){
   const a=i*2.4+angle+r()*.36,h=2.29+i*.305+r()*.12
   const reach=scale*(1.24+r()*.46+.19*Math.sin(i*.33)-.73*(i/9)**3)
   const tip=4.18+i*.212+r()*.29
   const stem=trunk(h),mid=trunk(h+.64).add(radial(a-.14,reach*.47,0))
   const end=trunk(tip).add(radial(a,reach,0))
   const joint=mid.clone().lerp(end,.56).add(radial(a+.8,.16,-.064))
   wood.branch([stem,mid,joint,end],[.066,.054,.039,.019],6,barkTone)
   for(let j=0;j<4;j++){
    const heading=a+(j-1.5)*.65+r()*.19
    const start=j===3?end:j===0?mid:joint
    const bud=start.clone().add(radial(heading,.31+r()*.56,.26+r()*.5))
    const elbow=start.clone().lerp(bud,.52).add(radial(heading+1.3,.097,.043))
    wood.branch([start,elbow,bud],[.032,.017,.005],4,barkTone)
    for(let k=0;k<6;k++){
     const b=heading+(k-2)*1.01+r()*.61
     const axis=radial(b,.36+r()*.64,.05+r()*.92)
     if(k===0||k===4)axis.y-=.45
     if(k===2)axis.y+=.42
     axis.setLength(.61+r()*.44)
     axis.y=Math.min(axis.y,7.74-bud.y)
     const p=k<4?bud:elbow
     leaves.spray(p,axis,r()*tau,.88+r()*.45,center,leafTone(),Math.floor(r()*4),k>=4)
    }
   }
  }
 }
 const texture=barkTexture()
 const barkMat=new T.MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.043,
  vertexColors:true,roughness:.68})
 wood.finish(scene,barkMat,'Plane tree trunks',true)
 const mat=leafMaterial(branchTexture(),wind)
 const canopy=leaves.finish(scene,mat,'Station leaves',true)
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,
  map:mat.map,alphaTest:mat.alphaTest,side:T.DoubleSide})
 depth.onBeforeCompile=shader=>sway(shader,wind)
 canopy.customDepthMaterial=depth
 stone.finish(scene,granite(),'Station planters',true)
 const coarseCount=leaves.baseIndices
 return (time,low=false)=>{
  wind.value=time
  // The two finer sprays of each fork live at the end of the same index buffer.
  canopy.geometry.setDrawRange(0,low?coarseCount:Infinity)
 }
}

// Separate instances for willows and shrubs. Their roots follow the slope
// instead of sharing the zero-height pavement and its tree grates.
export function riverGroves(parent){
 const r=random(430),forms=[[],[],[]]
 function plant(x,y,z,radius,height,form=0){
  const tint=form===2?new T.Color(1.35,1.08,.65):
   r()<.17?new T.Color(1.15,.78,.56):new T.Color(.76,.78,.89)
  tint.multiplyScalar(.55+r()*.65)
  const matrix=new T.Matrix4().makeRotationY(tau*r())
   .scale(v(radius,height,radius*(.74+r()*.42))).setPosition(x,y-.082,z)
  forms[form].push([matrix,tint])
 }
 function finish(){
  const canopy=leafMaterial(crowns())
  const stems=new T.MeshLambertMaterial({vertexColors:true,map:barkTexture()})
  for(const [form,instances] of forms.entries()){
   if(!instances.length)continue
   const wood=geometry(),leaves=geometry(),tall=form===1
   const root=v(0,0,0),fork=v(.06,.29,0),crown=v(0,tall?.67:.32,0)
   if(tall)wood.branch([root,fork,crown],[.074,.051,.028],6,new T.Color(1,1,1))
   const n=tall?12:form===2?4:6
   for(let j=0;j<n;j++){
    const a=j*2.4+form*.2
    const high=j%3===1
    const radius=(high?.38:.86)*(.69+r()*.31)
    const bud=radial(a,radius*.61,(tall?.52:.2)+.12*r())
    if(tall&&j%2)wood.branch([fork,bud],[.036,.009],4,new T.Color())
    const offset=radial(a,radius*.24,tall?.26:-.05)
    const axis=radial(a,radius*(form===2?.44:.83),.63+r()*.28+(high?.17:0))
    leaves.spray(offset,axis,a+1.52,(form===2?1.3:1.65)+r()*.2,crown,new T.Color(),j%4)
   }
   if(tall)wood.finish(parent,stems,'Riverside trunks',true,instances.map(([m])=>[m]))
   leaves.finish(parent,canopy,'Riverside crowns '+form,true,instances)
  }
 }
 return {plant,finish}
}

export function avenueTrees(scene){
 const r=random(9503),groups=[[],[],[]],shade=geometry()
 function add(x,z,h){
  // Keep the public viewpoints clear, including nearby trees that could hide the sign.
  for(const [,sx,sz,yaw] of stops){
   const dx=x-sx,dz=z-sz,along=-dx*Math.sin(yaw)-dz*Math.cos(yaw)
   const across=Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))
   if(dx*dx+dz*dz<49||along>0&&along<34&&across<3.6+along*.26)return
  }
  for(const {x:u,z:v,view:[a,b],w,roof} of art){
   if(roof)continue
   const t=Math.max(0,Math.min(1,((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2)))
   if((x-a-(u-a)*t)**2+(z-b-(v-b)*t)**2<(3.4+w*t*.45)**2)return
  }
  const type=barrier(x,z)
  if(type==='water'||type==='building')return
  const width=h/6*(.87+r()*.33)
  const matrix=new T.Matrix4().makeRotationY(r()*tau).scale(v(width,h/6,width)).setPosition(x,0,z)
  const tint=r()<.27?new T.Color(1.35,.54,.27):new T.Color(.84,.72,.83)
  tint.multiplyScalar(.64+r()*.55)
  groups[Math.floor(r()*groups.length)].push([matrix,tint])
  shade.contact(x,z,h*.46)
 }
 function finish(){
  const stems=new T.MeshLambertMaterial({vertexColors:true,map:barkTexture()})
  const canopy=leafMaterial(crowns())
  for(const [index,instances] of groups.entries()){
   if(!instances.length)continue
   const wood=geometry(),leaves=geometry()
   const root=v(0,-.025,0),joint=v(.08,2.06+.21*index,-.053),crown=v(.19,4.12,.08)
   const barkTone=new T.Color().setScalar(.68)
   wood.branch([root,joint,crown],[.16,.115,.043],5,barkTone)
   for(let i=0;i<5;i++){
    const a=i*2.4+index*.38
    const bud=joint.clone().add(radial(a,.97,1.22))
    if(i%2===0)wood.branch([joint,bud],[.079,.03],3,barkTone)
    const axis=radial(a,.92,3.8+r()*.61)
    leaves.spray(joint,axis,a+1.6,4.17+r()*.68,crown,new T.Color(),Math.floor(r()*4))
   }
   wood.finish(scene,stems,'Avenue trunks '+index,false,instances.map(([matrix])=>[matrix]))
   leaves.finish(scene,canopy,'Avenue leaves '+index,false,instances)
  }
  shade.finish(scene,baseShade(),'Avenue shade')
 }
 return {add,finish}
}
