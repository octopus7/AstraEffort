import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group,canvas} from './kit.js'
import {dist} from './tour.js'

const tau=2*Math.PI,ink=0x182027,strap=0x30393b,stone=0x959b92
const clamp=x=>Math.min(1,Math.max(0,x))
const pi=Math.PI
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

function coatMaterial(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,normalMap:wetFabric()})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 finish; varying vec2 surface;\n'+shader.vertexShader
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   surface=finish;
  `)
  shader.fragmentShader=`
   varying vec2 surface;
`+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec4 grain=texture2D(normalMap,vNormalMapUv);
   float weave=smoothstep(.19,.8,surface.x);
   diffuseColor.rgb*=1.+(grain.b-.5)*.81*weave;

`).replace('#include <roughnessmap_fragment>',`
   float roughnessFactor=mix(min(surface.x,.72),.125,grain.a*.77);
  `).replace('#include <metalnessmap_fragment>',`
   float metalnessFactor=(1.-smoothstep(.08,.47,surface.x))*.58;
  `).replace('#include <normal_fragment_maps>',`
   vec2 slope=(grain.rg*2.-1.)*(weave*.25+.68*grain.a);
   normal=normalize(tbn*vec3(slope,1.));
  `).replace('#include <opaque_fragment>',`
   float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   if(surface.x<.12){
    vec3 r=reflect(-normalize(vViewPosition),normal);
    float sky=smoothstep(.05,.75,r.y);
    outgoingLight+=vec3(.025,.074,.114)*(sky+.12)+vec3(.17,.09,.036)*smoothstep(.1,.9,r.x)*sky;
   }
   outgoingLight+=diffuseColor.rgb*(.08+surface.y)+vec3(.038,.052,.066)*rim;
   #include <opaque_fragment>
  `)
 }
 return mat
}

// Each section gives height, half width, half depth, then optional fore/aft
// and side offsets. The same profile describes hems, folded sleeves and shoes.
function section(rows,n=12,square=.8,warp){
 const points=[]
 const shape=x=>Math.sign(x)*Math.pow(Math.abs(x),square)
 for(const [y,w,d,z=0,x=0] of rows){
  for(let i=0;i<n;i++){
   const theta=tau*i/n,a=warp?theta-.55*Math.sin(theta):theta
   const px=x+w*shape(Math.sin(a)),pz=z+d*shape(Math.cos(a))
   points.push(px,y,warp?warp(px,y,pz):pz)
  }
 }
 function grid(dx,dy){
  const index=[]
  for(let row=0;row<rows.length-1;row+=dy)for(let i=0;i<n;i+=dx){
   const a=row*n+i,b=row*n+(i+dx)%n,r=n*Math.min(dy,rows.length-row-1)
   index.push(a,b,b+r,a,b+r,a+r)
  }
  return index
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setIndex(grid(1,1));geo.computeVertexNormals()
 geo.userData.coarse=grid(n>=12&&n%2===0?2:1,rows.length>=8?2:1)
 return geo
}

// Rigid parts in one joint share a single indexed draw. Reflective and metallic
// response live on the vertices rather than in dozens of tiny materials.
const distanceMeshes=new WeakMap()
function setDetail(root){
 const parts=[]
 root.traverse(o=>{
  const pair=distanceMeshes.get(o.geometry)
  if(pair)parts.push([o,pair])
 })
 let high=true
 return distance=>{
  const target=distance<(high?21:18)
  if(target===high)return
  high=target
  for(const [mesh,pair] of parts)mesh.geometry=high?pair.full:pair.coarse
 }
}
function tailor(material){
 const bins=new Map()
 function add(joint,geo,tint,rough=.57,light=0){
  const pos=geo.attributes.position,n=pos.count,color=new T.Color(tint)
  if(!geo.index)geo.setIndex(Array.from({length:n},(_,i)=>i))
  const rgb=new Float32Array(n*3),uv=new Float32Array(n*2),finish=new Float32Array(n*2)
  for(let i=0;i<n;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   color.toArray(rgb,i*3)
   uv[i*2]=(x+.64*z)/164;uv[i*2+1]=(y-.31*z)/164
   finish[i*2]=rough;finish[i*2+1]=light
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setAttribute('finish',new T.BufferAttribute(finish,2))
  if(!bins.has(joint))bins.set(joint,[])
  bins.get(joint).push(geo)
 }
 function slab(g,c,x,y,z,w,h,d,r=0,rough=.58,rx=0,ry=0,rz=0,light=0){
  const geo=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
  geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  add(g,geo,c,rough,light)
 }
 function oval(g,c,x,y,z,w,h,d,rough=.54,rx=0,ry=0,rz=0){
  const geo=new T.SphereGeometry(.5,10,6).scale(w,h,d)
  geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  add(g,geo,c,rough)
 }
 function line(g,c,r,p,rough=.59){
  const curve=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)))
  add(g,new T.TubeGeometry(curve,p.length*2,r,4,false),c,rough)
 }
 function form(g,c,rows,rough=.67,n=12,square=.8){add(g,section(rows,n,square),c,rough)}
 function sew(){
  for(const [joint,parts] of bins){
   const full=mergeGeometries(parts),index=[]
   let start=0
   for(const geo of parts){
    geo.computeBoundingSphere()
    if(geo.boundingSphere.radius>=38||geo.attributes.finish.getY(0)>0){
     for(const i of geo.userData.coarse??geo.index.array)index.push(start+i)
    }
    start+=geo.attributes.position.count
    geo.dispose()
   }
   // Distance variants share every vertex buffer and only change indices.
   if(index.length&&index.length<full.index.count*.93){
    const coarse=new T.BufferGeometry()
    for(const [key,attr] of Object.entries(full.attributes))coarse.setAttribute(key,attr)
    coarse.setIndex(index)
    distanceMeshes.set(full,{full,coarse})
   }
   joint.add(new T.Mesh(full,material))
  }
  bins.clear()
 }
 return {add,slab,oval,line,form,sew}
}

const faces=new Map()
function complexion(type){
 if(faces.has(type))return faces.get(type)
 const map=canvas(512,512,c=>{
  c.translate(256,512);c.scale(2,-2)
  const female=type===1
  c.fillStyle=female?'#d39e81':'#bd8468';c.fillRect(-128,0,256,256)
  function spot(x,y,w,h,color){
   c.save();c.translate(x,y);c.scale(w,h)
   const paint=c.createRadialGradient(0,0,0,0,0,1)
   paint.addColorStop(0,color);paint.addColorStop(1,'#6f362400')
   c.fillStyle=paint;c.fillRect(-1,-1,2,2);c.restore()
  }
  function ellipse(x,y,rx,ry,color){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill()
  }
  function stroke(color,w,x,y,a,b,u,v){
   c.lineCap='round';c.strokeStyle=color;c.lineWidth=w
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v);c.stroke()
  }
  spot(0,119,84,120,'#ffd9ae95');spot(0,225,128,90,'#381920d8')
  spot(0,34,65,34,female?'#b356464c':'#513d34a3')
  spot(0,45,29,10,'#ad5148a1')
  stroke('#995044',6,-16,43,0,36,16,43)
  stroke('#5d302c',2.1,-20,44,0,42,20,44)
  stroke('#be7966',1,-7,39,0,37,7,39)
  spot(0,68,20,7,'#7c382b9b');spot(0,85,8,26,'#ffd1abbb')
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   spot(66,102,30,108,'#7f4737a1');spot(45,82,35,19,'#da705578')
   spot(13,86,9,19,'#753c3475');ellipse(8,69,3.5,1.5,'#703e31')
   spot(33,111,30,20,'#513327bf')
   spot(33,101,18,6,'#7a49366b')
   c.beginPath();c.moveTo(18,106);c.quadraticCurveTo(30,116,47,109)
   c.quadraticCurveTo(30,100,18,106);c.closePath()
   c.fillStyle='#dfcbb8';c.fill();c.save();c.clip()
   ellipse(31,108,5.9,6,'#34241f');ellipse(31,108,3.8,4.5,'#100e0d')
   ellipse(31-side*2,110,1.35,1.35,'#fcfcf4')
   c.restore()
   stroke('#38221e',1.9,18,106,30,116,48,109)
   stroke('#8b5744',.9,20,112,30,119,44,114)
   stroke('#3f2c23',female?4.4:6,16,124,33,132,49,129)
   stroke('#453027',2.6,46,129,51,129,56,125)
   c.restore()
  }
 })
 faces.set(type,map)
 return map
}
function hairline(head,b,female){
 const geo=section([[119,83,107,-12],[133,91,113,-11],[161,94,117,-10],[188,90,112,-8],
  [215,82,98,-10,-5],[234,61,79,-11,-8],[246,31,51,-13,-6],[251,1,1,0]],32,.96)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const front=clamp((z+15)/85)*clamp((193-y)/65)
  const part=female?10:37
  const lift=14+27*Math.exp(-((x-part)**2/612))+4*Math.sin(11*x)
  p.setY(i,y+front*lift-Math.max(0,-z)*clamp((170-y)/45)*.55)
 }
 geo.computeVertexNormals()
 b.add(head,geo,female?0x291e1d:0x211b1a,.51)
 for(let i=0;i<6;i++){
  const start=female?16:37
  b.line(head,i%2?0x302222:0x392d29,1.2,[[start-i*3,183+i*4,101-i*2],
   [-17-i*2,161+i*4,105-i*1.6],[-47-i,150+i*4,91-i],[-71,137+i*5,67]],.43)
 }
}
function portrait(head,type,b,hoodColor,blink){
 const {add,form,oval,slab,line}=b
 const skin=type===1?0xd29e81:0xb67c62
 const rings=[[0,10,10,47],[5,27,34,37],[12,42,51,28],[24,55,69,14],
  [39,63,82,4],[50,68,87,-1],[62,71,91,-7],[69,73,93,-10],[76,74,93,-11],[86,76,94,-13],
  [96,77,94,-14],[107,77,94,-14],[118,77,94,-13],[129,77,95,-11],[139,77,98,-11],
  [163,76,95,-10],[190,68,86,-10],[220,43,53,-8],[234,1,1,0]]
 const skull=section(rings,38,.8,(x,y,z)=>{
  if(z<15)return z
  const spot=(cx,cy,w,h)=>Math.exp(-(((Math.abs(x)-cx)/w)**2+((y-cy)/h)**2))
  return z+21*spot(0,76,10,12)+13*spot(0,92,7,22)+5*spot(9,72,6,7)
   -5*spot(31,108,19,11)+3*spot(32,126,28,8)+4*spot(47,88,22,19)+3*spot(0,44,25,7)
 })
 {
  const p=skull.attributes.position,uv=[]
  for(let i=0;i<p.count;i++)uv.push(p.getZ(i)<0?.12:.5+p.getX(i)/256,p.getY(i)/256)
  skull.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const skinMat=new T.MeshStandardMaterial({map:complexion(type),roughness:.69,emissive:0x1c0f0d})
  skinMat.onBeforeCompile=shader=>{
   shader.uniforms.blink=blink
   shader.fragmentShader='uniform float blink;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 p=vMapUv*256.-vec2(128.,106.);
    float x=abs(p.x)-32.;
    float lid=p.y-x*.083+x*x*.009;
    float eye=(1.-smoothstep(12.,17.,abs(x)))*(1.-smoothstep(5.,9.,abs(lid)));
    vec2 uv=vMapUv+vec2(0.,eye*blink*.034*sign(lid+.7));
    diffuseColor*=texture2D(map,uv);
    diffuseColor.rgb*=1.-.69*eye*blink*(1.-smoothstep(.3,1.4,abs(lid+.7)));
   `)
  }
  head.add(new T.Mesh(skull,skinMat))
 }
 for(const s of [-1,1])oval(head,skin,s*78,88,-8,24,62,32,.61)
 if(type===1){
  // Nested rings turn the hood around the shoulder and leave an open face.
  const hood=(c,rows)=>add(head,section(rows,20,.9).rotateX(Math.PI/2).translate(0,100,0),c,.61)
  hood(hoodColor,[[-144,2,2],[-123,81,108],[-90,107,143],[-22,118,166],[43,117,160],[103,105,154],[126,95,149],[129,91,143]])
  hood(0x502f24,[[130,91,143],[96,96,144],[38,106,147],[-24,109,150],[-84,95,138],[-112,73,99],[-132,1,1]])
  hood(0xf5b159,[[118,101,152],[123,100,152],[128,95,149]])
  hairline(head,b,true)
  for(const s of [-1,1]){
   form(head,0x2b211e,[[-52,13,33,15,s*83],[-15,20,52,17,s*79],[62,20,68,13,s*79],
    [117,19,64,15,s*77],[169,19,53,20,s*63]],.53)
   for(let i=0;i<3;i++)line(head,i===1?0x46312c:0x231b1d,1.5,[[s*(24+i*4),169,93],[s*(55+i*6),149,80-i*4],
    [s*(64+i*6),112,77],[s*(65+i*6),39,78-i*4],[s*(69+i*6),-27,63-i*8]])
  }
 }else{
  hairline(head,b,false)
  for(const s of [-1,1]){
   oval(head,0x281e19,s*74,131,19,29,90,74,.52,-.33)
   slab(head,0x191b1d,s*71,116,47,4,5,100,1,.22,0,-s*.19)
   line(head,0x242429,2.2,[[s*8,115,94],[s*16,121,95],[s*44,121,89],[s*58,115,83],
    [s*54,96,83],[s*38,91,88],[s*17,93,94],[s*8,105,94],[s*8,115,94]],.29)
  }
  line(head,0x19191b,2.2,[[-10,111,95],[0,114,96],[10,111,95]],.24)
 }
}

function jacket(body,type,cloth,b){
 const {slab,form,line}=b
 const weave=.65
 const shadow=new T.Color(cloth).multiplyScalar(.53).getHex()
 form(body,cloth,[[9,167,114],[15,190,132],[43,188,129],[59,179,117],[74,188,130],
  [94,190,128],[118,172,114],[154,166,112],[172,169,116],[193,164,106],[222,170,115],
  [259,181,123],[284,178,118],[335,192,130],[399,208,127],[460,222,120],
  [486,219,109],[506,194,102],[532,118,93],[541,83,78]],weave,18)
 form(body,0xac7859,[[500,68,68],[660,59,65]],.66)
 form(body,shadow,[[496,106,89],[538,112,99,2],[576,111,97,1],[582,84,89]],weave)
 form(body,shadow,[[11,185,125],[16,194,135],[45,191,134],[53,182,122]],weave,16)
 // Shoulder pack and webbing follow the jacket rather than intersecting arms.
 const bag=type===1?0x82432e:0x293441
 slab(body,bag,0,254,-172,321,451,215,47,.67)
 slab(body,ink,0,226,-261,309,334,53,21)
 slab(body,bag,0,221,-274,287,298,53,18)
 slab(body,strap,0,374,-287,265,11,13)
 for(const s of [-1,1]){
  const x=s*126
  slab(body,strap,x,393,-13,48,258,238,14)
  slab(body,ink,x,327,101,48,318,20,8,.67,0,0,s*-.1)
  slab(body,strap,x,222,104,37,149,13,6,.65,0,0,s*.12)
  slab(body,0x4d5958,x,393,118,41,187,13,6,.74)
  slab(body,stone,x,361,128,42,25,9,2,.33)
  slab(body,strap,x,361,133,28,12,8)
  slab(body,strap,s*157,151,-14,46,83,262,9,.65,0,0,s*-.18)
  slab(body,ink,s*148,181,103,41,91,23,8,.61,0,s*.35,s*.17)
  slab(body,stone,s*146,183,116,39,13,10,2,.39,0,s*.36,s*.17)
  slab(body,strap,s*128,261,-283,28,306,20,6)
  slab(body,0x687271,s*128,274,-298,34,27,16,2,.32)
  for(const z of [-1,1])slab(body,shadow,s*169,291,-168+z*31,29,148,47,7)
 }
 {
  for(const side of [-1,1]){
   line(body,shadow,7,[[side*55,72,123],[side*88,109,114],[side*111,162,90],[side*118,179,86]])
   line(body,0x737575,2,[[side*55,72,130],[side*88,109,121],[side*111,162,97],[side*118,179,93]])
   line(body,0x272c2a,3,[[side*44,532,96],[side*50,487,109],[side*41,441,128],[side*43,390,130]])
   slab(body,stone,side*42,397,132,7,31,7)
  }
  line(body,shadow,8,[[0,14,135],[0,54,125],[0,88,132],[0,161,116],[0,277,125],[0,390,130],[0,517,99]])
  slab(body,ink,0,454,123,14,25,11,3,.38)
  slab(body,stone,0,447,130,6,19,6)
  slab(body,0xd2d0ae,-69,360,125,64,10,4,0,.74,0,-.18,0,.21)
  const scarf=type===1?0xa75834:0x34435a
  form(body,scarf,[[477,114,102],[501,137,120],[529,138,126],[539,132,117],[566,134,126],
   [587,122,115],[609,117,106],[625,106,99],[626,81,76],[613,63,57]],.73,18)
  line(body,scarf,5,[[-114,521,83],[-52,516,122],[8,542,127],[54,559,121],[98,564,92]])
  if(type===2){
   slab(body,0x29394c,0,451,-79,331,176,218,56,.68)
   for(const side of [-1,1]){
    line(body,shadow,3.6,[[0,289,129],[side*77,295,112],[side*154,308,76]])
    line(body,shadow,3.6,[[0,177,110],[side*71,186,101],[side*151,199,58]])
   }
  }
 }
}

function limbs(body,hips,type,cloth,b){
 const {form,slab,oval,line}=b,arms=[],legs=[]
 const pants=type===1?0x32393e:0x273141
 const weave=.66
 form(hips,pants,[[-118,85,83],[-92,149,105],[-61,178,120],[-34,182,126],[27,180,123],[62,162,104]],weave,18,.74)
 for(const side of [-1,1]){
  const upper=group(hips,side*99,0,0),lower=group(upper,0,-434,0),boot=group(lower,0,-421,0)
  form(upper,pants,[[-474,23,31],[-451,65,79],[-416,77,82],[-373,74,79],[-345,81,87],
   [-327,74,81],[-309,84,93],[-293,81,85],[-274,86,96],[-221,91,104],[-166,93,110],
   [-99,98,119],[-48,97,116],[11,87,100],[26,73,77]],weave)
  form(lower,pants,[[-384,52,69],[-342,66,74],[-303,69,75],[-277,61,70],[-264,71,78],
   [-245,68,75],[-189,78,87,-6],[-126,79,90,-5],[-92,72,76,-4],[-45,76,81],[2,77,86],[32,58,67]],weave)
  const footwear=type===1?0x805339:0x313439
  form(boot,footwear,[[-88,55,119,43],[-64,69,148,52],[-47,66,145,53],[-23,67,127,35],
   [15,65,91],[76,66,80],[90,69,78],[102,59,73]],.55,14,.64)
  form(boot,0x9c927d,[[-97,1,1,46],[-97,52,116,46],[-94,69,152,53],[-65,70,154,54],[-60,65,152,55]],.56,12,.58)
  for(let i=0;i<4;i++)slab(boot,0x777567,0,22-i*16,91+i*21,76,7,9,0,.64,-.54)
  legs.push({upper,lower,boot,side})
  const shoulder=group(body,side*206,465,0),elbow=group(shoulder,0,-295,0)
  shoulder.scale.x=type===1?.84:.91
  form(shoulder,cloth,[[-329,49,61],[-300,65,69],[-271,68,76],[-251,63,77],[-237,72,83],
   [-224,65,77],[-201,77,85],[-185,76,82],[-150,82,86],[-135,79,85],[-67,85,91],
   [-9,82,86],[18,67,73,0,-8*side],[37,51,53,0,-18*side],[46,1,1,0,-38*side]],weave)
  line(shoulder,new T.Color(cloth).multiplyScalar(.68).getHex(),2.6,
   [[side*28,36,20],[side*68,9,32],[side*74,-80,52],[side*78,-133,36],[side*75,-198,33]])
  form(elbow,cloth,[[-255,48,52],[-221,64,65],[-193,56,63],[-170,62,69],[-148,60,69],
   [-109,71,78],[-62,72,79],[-38,76,74],[-8,71,73],[26,61,61],[44,38,34]],weave)
  form(elbow,ink,[[-281,40,44],[-262,56,62],[-222,57,61]],.71)
  const hand=type===1?0x704a37:0xb68164
  oval(elbow,hand,0,-300,4,83,129,100,.62)
  oval(elbow,hand,-side*29,-310,43,39,96,50,.62,-.29)
  for(let i=0;i<4;i++)oval(elbow,hand,side*5,-358+Math.abs(1-i)*4,35-i*23,41,92,26,.61,.08,0,-side*.21)
  arms.push({shoulder,elbow,side})
 }
 return {arms,legs}
}

function footShade(g){
 const left=new T.Vector2(),right=new T.Vector2()
 const mesh=new T.Mesh(new T.PlaneGeometry(1.5,2),new T.ShaderMaterial({
  uniforms:{left:{value:left},right:{value:right}},transparent:true,depthWrite:false,
  vertexShader:`varying vec2 p;
   void main(){p=position.xy*vec2(1.,-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;uniform vec2 left,right;
   float sole(float x,vec2 f){
    vec2 d=(p-vec2(x,f.x))*vec2(9.,5.6);
    return f.y*(1.-smoothstep(.42,1.82,length(d)));
   }
   void main(){
    float a=.67*max(sole(-.096,left),sole(.096,right))+.24*exp(-dot(p,p)*8.);
    gl_FragColor=vec4(.003,.007,.011,a);
    #include <colorspace_fragment>
   }`
 }))
 mesh.position.y=.016;mesh.rotation.x=-Math.PI/2;g.add(mesh)
 return [left,right]
}

function pedestrian(scene,type,cloth,material){
 const g=group(scene),hips=group(g),body=group(hips),head=group(body,0,607,18)
 const size=type===1?.928:.982
 hips.scale.setScalar(.001*size)
 const b=tailor(material),blink={value:0}
 portrait(head,type,b,cloth,blink)
 jacket(body,type,cloth,b)
 const {arms,legs}=limbs(body,hips,type,cloth,b)
 b.sew()
 const shadow=footShade(g)
 let phase=type*.32,pace=0,lastTime=0
 const detail=setDetail(g)
 return {g,pose(x,z,yaw,v,t,dt,distance){
  if(t<lastTime){phase=type*.32;pace=0}
  lastTime=t
  if(!g.visible)return
  detail(distance)
  g.position.set(x,0,z)
  g.rotation.y+=Math.atan2(Math.sin(yaw-g.rotation.y),Math.cos(yaw-g.rotation.y))*(v?1-Math.exp(-dt*18):1)
  const eased=1-Math.exp(-dt*13)
  pace+=(v-pace)*eased
  blink.value=clamp((Math.sin(t*2.18+type*2.38)-.973)/.022)
  const moving=clamp(pace/1.55),run=clamp((pace-2.5)/2.9),step=318+run*120,stance=.56-.225*run
  phase=(phase+dt*pace*1000*stance/(2*step))%1
  const swing=Math.sin(phase*tau),breathe=Math.sin(t*2.56+type)
  let pelvis=940-17*moving-34*run-25*moving*Math.cos(phase*2*tau)
  for(const leg of legs){
   const u=(phase+(leg.side>0?.5:0))%1,p=clamp((u-stance)/(1-stance))
   const lift=Math.sin(p*Math.PI)
   leg.z=leg.side*46*(1-moving)+moving*step*(u<stance?1-u*2/stance:2*p*p*(3-2*p)-1)
   leg.y=97+moving*lift*(122+185*run)*(1+.45*Math.cos(p*Math.PI))
   leg.roll=.65*moving*lift*Math.cos(p*Math.PI)
   pelvis=Math.min(pelvis,leg.y+Math.sqrt(850**2-leg.z**2))
  }
  hips.position.y=pelvis*size*.001
  body.position.y=3.5*breathe
  body.rotation.set(.035+run*.21,-.15*swing*moving,.016*swing*moving+.008*breathe)
  head.rotation.set(-run*.11+.023*breathe,Math.sin(t*1.07+type)*.12+swing*moving*.07,-.02*breathe)
  // Analytic thigh and shin rotations keep each planted sole at street height.
  for(const {upper,lower,boot,z,y,roll,side} of legs){
   const rise=pelvis-y,d=Math.hypot(rise,z)
   upper.rotation.x=-Math.atan2(z,rise)-Math.acos((434**2+d*d-421**2)/(868*d))
   lower.rotation.x=Math.PI-Math.acos((434**2+421**2-d*d)/(868*421))
   boot.rotation.x=roll-upper.rotation.x-lower.rotation.x
   boot.rotation.y=side*.08
   shadow[side<0?0:1].set(z*.001*size+.046,clamp(1-(y-97)/160))
  }
  for(const {shoulder,elbow,side} of arms){
   shoulder.rotation.z=side*(.105+.08*run)
   shoulder.rotation.x=.238+.05*side-Math.cos(phase*tau)*side*moving*(.54+.27*run)
   elbow.rotation.z=-.045*side
   elbow.rotation.x=-.49-.71*run-.075*breathe
  }
 }}
}

// Reuse two passers-by on the nearest stretch of pedestrian path.
export function pedestrians(scene){
 const material=coatMaterial()
 const walkers=[pedestrian(scene,1,0xb16c36,material),pedestrian(scene,2,0x516986,material)]
 const walks=[[7,2.3,1,0],[-28,-238,0,1],[-32,-423,0,1],[-32,-635,0,1],[-87,-772,1,0]]
 return (s,dt)=>{
  const path=walks.find(([x,z])=>dist(s,x,z)<79)
  walkers.forEach((w,i)=>{
   w.g.visible=!!path
   if(!path)return
   const [x,z,u,v]=path,t=s.time*.072+i*.55+.3
   const offset=20*Math.sin(t),pace=1.44*Math.cos(t)
   const px=x+offset*u+i*1.45*v,pz=z+offset*v+i*1.45*u
   const range=dist(s,px,pz)
   w.g.visible=range>.9&&range<64
   w.pose(px,pz,Math.atan2(u*pace,v*pace),Math.abs(pace),s.time,dt,range)
  })
 }
}
