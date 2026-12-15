import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group,canvas,shade,glow} from './kit.js'
import {wetFabric,glove} from './glove.js'
import {dist} from './game.js'

const tau=2*Math.PI,ink=0x182027,strap=0x30393b,olive=0x555a43,brass=0xc28a4d,stone=0x959b92
const clamp=x=>Math.min(1,Math.max(0,x))
function gearMaterial(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,normalMap:wetFabric()})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 finish; varying vec2 surface;\n'+shader.vertexShader
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   surface=finish;
  `)
  shader.fragmentShader=`
   varying vec2 surface;
   float clothPatch(vec2 cell){
    vec3 h=fract(vec3(cell.xyx)*vec3(.249,.153,.278));h+=dot(h,h.yzx+23.73);
    return fract((h.x+h.y)*h.z);
   }
  `+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec4 grain=texture2D(normalMap,vNormalMapUv);
   float weave=smoothstep(.19,.8,surface.x);
   diffuseColor.rgb*=1.+(grain.b-.5)*.81*weave;
   if(surface.x>.86){
    vec2 tile=floor(vNormalMapUv*12.);
    float mask=clothPatch(tile)*.16+clothPatch(floor(tile*.30))*.43+clothPatch(floor(tile*.14))*.41;
    vec3 tone=mix(vec3(.48,.49,.51),vec3(1.,.94,.86),smoothstep(.23,.42,mask));
    tone=mix(tone,vec3(1.51,1.22,.89),smoothstep(.59,.73,mask));
    diffuseColor.rgb*=mix(tone,vec3(1.),smoothstep(3.,11.,vViewPosition.z));
   }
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

// Rigid parts in one joint share a single indexed draw. Flash and metallic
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
 if(type===0)add(head,skull,0x262f2a,.76)
 else{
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
 if(type!==0)for(const s of [-1,1])oval(head,skin,s*78,88,-8,24,62,32,.61)
 if(type===0){
  // Continuous rain hood tucked under the collar and the headset cushions.
  form(head,0x303c35,[[-66,74,77,-11],[-42,91,91,-12],[-31,87,89,-10],[-21,82,85,-9],
   [-14,85,90,-9],[-6,79,85,-8],[6,82,92,-6],[18,80,92,-4],[34,84,99,-3],
   [50,82,103,-4],[70,83,110,-3],[91,82,114,-2],[119,83,115,-2],[149,86,117,-3]],.77,22)
  form(head,0x20282a,[[-10,74,81,8],[1,77,87,8],[15,78,90,7],[31,78,91,9],
   [50,78,93,9],[72,78,97,13],[84,77,96,16],[93,76,98,12]],.74,22)
  for(const s of [-1,1])line(head,0x293336,2,[[s*9,78,111],[s*40,63,101],[s*69,43,67],[s*78,23,46]])
  // Profiled nape band wraps from ear to ear beneath the extended rear rim.
  const nape=section([[66,82,112,-6],[71,85,116,-6],[96,87,119,-6],[101,83,116,-6],
   [111,96,124,-6],[123,104,128,-6],[148,109,131,-6]],24,.86)
  const pos=nape.attributes.position
  for(let i=0;i<pos.count;i++){
   const z=pos.getZ(i),y=pos.getY(i)
   pos.setY(i,y+(150-y)*clamp((z+95)/122))
  }
  nape.computeVertexNormals()
  add(head,nape,0x354137,.89)
  line(head,ink,4,[[-102,136,-46],[-76,120,-96],[-40,111,-123],[0,111,-131],[40,111,-123],[76,120,-96],[102,136,-46]])
  for(const s of [-1,1]){
   line(head,0x434d42,2,[[s*72,61,-74],[s*51,51,-90],[s*37,25,-92],[s*40,-1,-89],[s*47,-24,-86]])
   slab(head,ink,s*46,103,-116,22,63,11,2,.64,0,-s*.39,s*.25)
   slab(head,olive,s*46,105,-121,14,53,6,1,.77,0,-s*.39,s*.25)
   slab(head,0x626954,s*43,122,-127,24,10,8,1,.41,0,-s*.37,s*.25)
  }
  slab(head,ink,0,82,-126,68,26,12,4,.59)
  slab(head,0x465046,0,82,-133,54,17,7,2,.64)
  for(const x of [-16,-8,0,8,16])slab(head,0x28322d,x,82,-137,3,11,3)
  form(head,ink,[[133,105,130,-4],[146,111,135,-6],[153,105,130,-8]],.35,20)
  form(head,0x4c5647,[[146,107,131,-6],[160,108,132,-7],[182,107,125,-8],[213,93,109,-8],
   [234,72,88,-7],[248,45,55,-8],[255,1,1,-8]],.89,20)
  form(head,0x303933,[[157,110,134,-7],[170,110,134,-7]],.48,20)
  for(const side of [-1,1]){
   slab(head,0x686f5b,side*19,164,-141,27,8,3,0,.44,0,-side*.08)
  }
  // A slack lead disappears under the collar as the head turns.
  line(head,ink,3.5,[[-110,60,-37],[-118,47,-43],[-120,4,-48],[-104,-24,-55],[-76,-52,-48]],.38)
  slab(head,ink,0,171,123,58,32,17,3,.46,-.2)
  for(const x of [-12,0,12])slab(head,0x99855c,x,172,133,6,16,3,0,.41,-.19,0,-.21)
  // Curved glass follows the nose bridge and the temple line.
  for(const rim of [true,false]){
   const p=[],index=[]
   for(let j=0;j<5;j++)for(let i=0;i<=22;i++){
    const t=i/11-1,x=t*(rim?107:100),y=(rim?77:82)+17*Math.exp(-x*x/502)+16*t**4
    const top=(rim?146:140)-6*t*t
    const z=(rim?116:122)-52*t*t+6*Math.sin(j*Math.PI/4)
    p.push(x,y+(top-y)*j*.25,z)
    const a=j*23+i
    if(i<22&&j<4)index.push(a,a+1,a+23,a+1,a+24,a+23)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(index);geo.computeVertexNormals()
   add(head,geo,rim?ink:0x283949,rim?.36:.088)
  }
  line(head,ink,4,[[-104,101,64],[-70,80,97],[-35,79,113],[0,94,117],[35,79,113],[70,80,97],[104,101,64]])
  for(const side of [-1,1]){
   slab(head,ink,side*99,114,59,27,48,49,6,.37,0,side*.12)
   slab(head,stone,side*110,113,66,8,17,20,3,.31,0,side*.11)
   slab(head,0x191e21,side*103,93,-5,48,108,96,13,.58)
   slab(head,olive,side*122,93,-5,35,89,79,11,.46)
   slab(head,ink,side*139,91,-3,9,46,48,4,.29)
   line(head,strap,5,[[side*134,96,-35],[side*134,136,-64],[side*104,168,-52]])
   slab(head,0x2d3936,side*92,178,17,37,48,109,5,.47,0,0,side*.23)
   for(let i=0;i<4;i++)slab(head,ink,side*(106-i*1.3),176,45-i*17,9,8,7)
  }
  line(head,ink,4,[[-122,76,4],[-112,57,70],[-84,42,99],[-37,36,119]],.31)
  oval(head,strap,-30,36,120,40,20,20)
 }else if(type===1){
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
 const marine=type===0,vest=0x485344,armor=0x2f3935,weave=marine?.91:.65
 const shadow=new T.Color(cloth).multiplyScalar(.53).getHex()
 form(body,cloth,[[9,167,114],[15,190,132],[43,188,129],[59,179,117],[74,188,130],
  [94,190,128],[118,172,114],[154,166,112],[172,169,116],[193,164,106],[222,170,115],
  [259,181,123],[284,178,118],[335,192,130],[399,208,127],[460,222,120],
  [486,219,109],[506,194,102],[532,118,93],[541,83,78]],weave,18)
 form(body,marine?0x2e3934:0xac7859,[[500,68,68],[660,59,65]],.66)
 form(body,shadow,[[496,106,89],[538,112,99,2],[576,111,97,1],[582,84,89]],weave)
 form(body,shadow,[[11,185,125],[16,194,135],[45,191,134],[53,182,122]],weave,16)
 // Shoulder pack and webbing follow the jacket rather than intersecting arms.
 const bag=marine?armor:type===1?0x82432e:0x293441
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
 if(marine){
  // Uneven fabric folds bridge the jacket and the hood below the jaw.
  const cowl=section([[553,89,87,4],[576,99,92,6],[582,107,102,5],[590,106,105,3],
   [598,93,97,6],[604,90,98,7],[611,97,105,7],[618,95,105,6],[626,86,99,8],
   [634,91,103,10],[640,89,103,11],[644,80,91,12]],24,.95)
  const pos=cowl.attributes.position
  for(let i=0;i<pos.count;i++){
   const a=i*tau/24,fold=(pos.getY(i)-553)/91
   pos.setY(i,pos.getY(i)+fold*(11*Math.sin(a+.2)+4*Math.cos(2*a+fold*7)-12*Math.cos(a)))
  }
  cowl.computeVertexNormals()
  b.add(body,cowl,0x414c40,.8)
  slab(body,armor,0,253,113,364,340,88,20,.68)
  slab(body,vest,0,271,141,347,340,58,17,.72)
  for(let i=0;i<6;i++)slab(body,armor,0,117+i*41,172,319,24,8,2,.73)
  for(const s of [-1,1]){
   slab(body,strap,s*132,412,149,58,133,51,12,.61,0,0,s*-.12)
   slab(body,olive,s*131,411,177,61,64,16,3,.75)
   for(let i=0;i<4;i++)slab(body,armor,s*132,390+i*13,186,61,5,7)
   slab(body,strap,s*155,104,138,64,114,87,8)
   slab(body,0x637057,s*153,123,181,60,52,12,3)
   for(let i=0;i<4;i++)slab(body,olive,s*85,162+i*43,185,21,14,6)
  }
  // Utility pouches and a reflective crew tab.
  for(const x of [-95,0,95]){
   slab(body,armor,x,206,194,91,153,67,9,.76)
   slab(body,vest,x,195,207,88,123,58,7,.76)
   slab(body,0x515c4c,x,242,231,88,55,21,6,.65)
   slab(body,ink,x,229,242,18,43,11,3)
   slab(body,0x727665,x,224,248,22,18,6,1,.39)
  }
  slab(body,strap,0,385,173,187,48,14,3)
  for(const x of [-76,-56,-36])slab(body,0xf3ad58,x,385,183,11,25,4,0,.47,0,0,-.29,.58)
  const name=canvas(256,75,c=>{
   c.fillStyle='#202a2a';c.fillRect(0,0,256,75)
   c.fillStyle='#e6d6ad';c.font='bold 51px "Malgun Gothic", sans-serif';c.textAlign='center'
   c.fillText('윤 하사',128,56)
  })
  const tag=new T.Mesh(new T.PlaneGeometry(113,34),new T.MeshBasicMaterial({map:name,color:0xc5c8bc}))
  tag.position.set(29,385,182);body.add(tag)
  form(body,0x323d39,[[15,186,127],[23,193,133],[78,190,132],[81,177,122]],.68,16,.71)
  slab(body,ink,0,51,136,79,61,18,5,.39)
  slab(body,0x7f8068,0,51,142,61,39,13,3,.32)
  for(const s of [-1,1])slab(body,0x525b47,s*138,48,93,69,66,53,6,.72,0,s*.56)
 }else{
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
 const marine=type===0,pants=marine?0x464f42:type===1?0x32393e:0x273141
 const weave=marine?.9:.66
 form(hips,pants,[[-118,85,83],[-92,149,105],[-61,178,120],[-34,182,126],[27,180,123],[62,162,104]],weave,18,.74)
 for(const side of [-1,1]){
  const upper=group(hips,side*99,0,0),lower=group(upper,0,-434,0),boot=group(lower,0,-421,0)
  form(upper,pants,[[-474,23,31],[-451,65,79],[-416,77,82],[-373,74,79],[-345,81,87],
   [-327,74,81],[-309,84,93],[-293,81,85],[-274,86,96],[-221,91,104],[-166,93,110],
   [-99,98,119],[-48,97,116],[11,87,100],[26,73,77]],weave)
  form(lower,pants,[[-384,52,69],[-342,66,74],[-303,69,75],[-277,61,70],[-264,71,78],
   [-245,68,75],[-189,78,87,-6],[-126,79,90,-5],[-92,72,76,-4],[-45,76,81],[2,77,86],[32,58,67]],weave)
  const footwear=marine?0x292e2d:type===1?0x805339:0x313439
  form(boot,footwear,[[-88,55,119,43],[-64,69,148,52],[-47,66,145,53],[-23,67,127,35],
   [15,65,91],[76,66,80],[90,69,78],[102,59,73]],.55,14,.64)
  form(boot,marine?0x151a19:0x9c927d,[[-97,1,1,46],[-97,52,116,46],[-94,69,152,53],[-65,70,154,54],[-60,65,152,55]],.56,12,.58)
  for(let i=0;i<4;i++)slab(boot,0x777567,0,22-i*16,91+i*21,76,7,9,0,.64,-.54)
  if(marine){
   slab(upper,olive,side*88,-194,3,49,159,134,12,.72)
   slab(upper,strap,side*106,-148,3,28,58,133,7)
   slab(upper,0x5e6a54,side*118,-159,3,15,47,42,3)
   form(lower,strap,[[-95,77,87],[-61,79,86]],.59)
   slab(lower,0x222b29,0,-10,76,127,159,57,22,.57)
   slab(lower,0x434a42,0,-9,97,112,125,37,18,.46)
   for(const k of [-1,0,1])slab(lower,strap,0,-10+k*24,116,74,7,7)
  }
  legs.push({upper,lower,boot,side})
  const shoulder=group(body,side*(marine?225:206),465,0),elbow=group(shoulder,0,-295,0)
  shoulder.scale.x=marine?1:type===1?.84:.91
  form(shoulder,cloth,[[-329,49,61],[-300,65,69],[-271,68,76],[-251,63,77],[-237,72,83],
   [-224,65,77],[-201,77,85],[-185,76,82],[-150,82,86],[-135,79,85],[-67,85,91],
   [-9,82,86],[18,67,73,0,-8*side],[37,51,53,0,-18*side],[46,1,1,0,-38*side]],weave)
  line(shoulder,new T.Color(cloth).multiplyScalar(.68).getHex(),2.6,
   [[side*28,36,20],[side*68,9,32],[side*74,-80,52],[side*78,-133,36],[side*75,-198,33]])
  form(elbow,cloth,[[-255,48,52],[-221,64,65],[-193,56,63],[-170,62,69],[-148,60,69],
   [-109,71,78],[-62,72,79],[-38,76,74],[-8,71,73],[26,61,61],[44,38,34]],weave)
  form(elbow,ink,[[-281,40,44],[-262,56,62],[-222,57,61]],.71)
  const hand=marine?0x252f30:type===1?0x704a37:0xb68164
  oval(elbow,hand,0,-300,4,83,129,100,.62)
  oval(elbow,hand,-side*29,-310,43,39,96,50,.62,-.29)
  for(let i=0;i<4;i++)oval(elbow,hand,side*5,-358+Math.abs(1-i)*4,35-i*23,41,92,26,.61,.08,0,-side*.21)
  if(marine){
   slab(shoulder,olive,side*72,-128,0,49,150,132,12,.7)
   slab(shoulder,ink,side*94,-116,0,15,96,104,7,.58)
   for(let j=0;j<3;j++)slab(shoulder,brass,side*104,-105+j*13,0,7,7,65,0,.49,-.2)
   form(shoulder,0x4a5547,[[-231,76,86],[-218,78,88],[-200,78,88]],.58)
   slab(elbow,strap,0,-60,-68,98,128,43,17)
  }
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
 const size=type===1?.928:type===2?.982:1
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
   if(type===0&&side===1){
    shoulder.rotation.x=-1.28+.025*breathe
    elbow.rotation.set(-2.54,0,-.355)
   }
  }
 }}
}

// The six flying relays share the geometry of the airframe and each fan.
function relays(scene,material){
 const template=new T.Group(),b=tailor(material)
 const {slab,form,add,line}=b
 const shell=0x4b5662,upper=0x78868b,seal=0x161d23,trim=0xd09748,red=0xff3019
 form(template,shell,[[-227,12,25],[-211,266,297],[-145,383,406],[-47,446,461],
  [81,456,474],[171,413,402],[230,287,275],[239,24,28]],.35,18,.68)
 form(template,ink,[[-165,365,399],[-137,396,423],[-104,412,447]],.49,18,.68)
 form(template,upper,[[153,438,438],[188,391,396],[237,276,283],[251,36,44]],.27,18,.67)
 form(template,seal,[[-268,187,170],[-248,229,195],[-190,238,209]],.41,16)
 form(template,red,[[-262,195,182],[-253,222,194]],.4,16)
 slab(template,seal,0,37,440,759,328,187,73,.34)
 slab(template,0x2c3845,0,46,524,671,233,66,26,.11)
 slab(template,red,0,51,563,481,85,17,8,.22,0,0,0,3.7)
 slab(template,0xffa265,0,50,574,262,32,7,2,.22,0,0,0,5.3)
 for(const side of [-1,1]){
  const x=side*899
  // Reinforced beam, cooling slats, landing skids and a ducted rotor.
  slab(template,shell,side*474,54,-20,355,119,334,29,.34,0,0,.25*side)
  slab(template,seal,side*436,7,-18,208,64,258,11,.43)
  slab(template,upper,side*448,119,-19,235,37,287,9,.35,0,0,.24*side)
  for(let i=0;i<3;i++){
   slab(template,seal,side*476,140,77-i*56,119,19,25,3,.42,0,0,.24*side)
   slab(template,0xf74720,side*(265+i*21),48,560,8,68,10,0,.28,0,0,-.26*side,1.5)
  }
  line(template,strap,29,[[side*279,-133,182],[side*333,-207,160],[side*393,-318,91],[side*420,-356,0],[side*383,-312,-101],[side*311,-146,-163]],.34)
  slab(template,seal,side*423,-350,0,95,56,289,18,.49)
  slab(template,trim,side*410,-324,23,74,19,135,5,.4)
  const ring=(color,rough,rows,emission=0)=>{
   const geo=section(rows.map(([y,r])=>[y,r,r]),22,1).translate(x,0,-45)
   add(template,geo,color,rough,emission)
  }
  ring(shell,.31,[[101,314],[104,374],[121,403],[186,399],[227,389],[242,356],[235,322],[209,311],[122,314],[101,314]])
  ring(seal,.46,[[124,403],[139,407],[157,405],[161,401]])
  ring(upper,.27,[[206,396],[218,399],[227,390]])
  ring(red,.24,[[130,406],[138,408]],.85)
  slab(template,seal,x,173,348,190,86,46,12,.39)
  slab(template,red,x,173,373,152,42,17,7,.24,0,0,0,1.86)
  for(const s of [-1,1]){
   slab(template,strap,x+s*169,129,-45,336,33,38,5,.38)
   slab(template,strap,x,129,-45+s*161,38,33,326,5,.38)
  }
  add(template,new T.CylinderGeometry(87,77,161,12).translate(x,163,-45),ink,.37)
  add(template,new T.CylinderGeometry(83,78,14,12).translate(x,77,-45),upper,.29)
  add(template,new T.CylinderGeometry(59,60,12,12).translate(x,68,-45),seal,.38)
  const fan=group(template,x,193,-45)
  for(let i=0;i<5;i++){
   const a=tau*i/5
   slab(fan,0x48515d,Math.cos(a)*177,0,-Math.sin(a)*177,233,12,84,0,.32,-.22,a)
  }
 }
 b.sew()
 return Array.from({length:6},()=>{
  const g=group(scene),frame=template.clone()
  frame.scale.setScalar(.001);g.add(frame)
  const [left,right]=frame.children.filter(o=>o.isGroup),detail=setDetail(frame)
  const eye=glow(g,0,.052,.607,0xff260f,1.85,.83)
  const shadow=shade(scene,0,0,4.6,4.6)
  return (d,s)=>{
   g.visible=shadow.visible=!!d
   if(!d)return
   const wave=s.time*3.6+d.id
   const charged=1-clamp(d.cycle/.81),hit=d.blink?clamp(d.blink/.13):0
   shadow.position.set(d.x,.026,d.z)
   shadow.material.opacity=clamp(1.7/(d.y+1))
   g.position.set(d.x,d.y,d.z)
   const r=Math.hypot(s.x-d.x,s.z-d.z)
   detail(r)
   const angle=Math.atan2(d.y-1.68,Math.max(2,r))
   g.rotation.set(angle*.64+Math.sin(wave)*.044-hit*.15,Math.atan2(s.x-d.x,s.z-d.z),
    .091*Math.sin(wave*.74)+hit*Math.cos(wave)*.19,'YXZ')
   const flare=1.6+charged*1.44+hit*2.35
   eye.scale.set(flare*1.2,flare*.79,1)
   eye.material.opacity=.69+.15*Math.cos(wave*2)+charged*.6+hit*.83
   left.rotation.y=s.time*68;right.rotation.y=-s.time*68
  }
 })
}

function pulseEffects(scene,cam){
 const start=new T.Vector3(),end=new T.Vector3(),dir=new T.Vector3()
 const arc=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
  uniforms:{start:{value:start},end:{value:end},age:{value:1},reverse:{value:0}},
  vertexShader:`
   uniform vec3 start,end;
   uniform float age;
   varying vec2 ribbon;
   void main(){
    vec4 a=viewMatrix*vec4(start,1.);
    vec4 b=viewMatrix*vec4(end,1.);
    float t=uv.x;
    vec4 p=mix(a,b,t);
    vec2 path=b.xy*(-a.z)+a.xy*b.z;
    vec2 side=vec2(-path.y,path.x)/max(length(path),.00001);
    float x=clamp(t*(-b.z)/max(.001,-p.z),0.,1.);
    float y=uv.y*2.-1.;
    float ripple=.14*sin(x*27.+age*11.)*sin(x*3.14159);
    p.xy+=side*clamp(-p.z*.013,.002,.21)*(y+ripple);
    gl_Position=projectionMatrix*p;ribbon=vec2(x,y);
   }`,
  fragmentShader:`
   varying vec2 ribbon;
   uniform float age,reverse;
   void main(){
    float width=abs(ribbon.y),t=mix(ribbon.x,1.-ribbon.x,reverse);
    float core=exp(-width*width*162.);
    float trail=exp(-width*width*7.);
    float wave=exp(-abs(t-age*1.3)*7.);
    float a=(1.-age)*(core+.18*trail+wave*trail*.68);
    vec3 tint=mix(vec3(.078,1.24,1.59),vec3(1.84,.185,.042),reverse);
    gl_FragColor=vec4(tint+vec3(core*.78),a);
    #include <colorspace_fragment>
   }`
 })
 arc.forceSinglePass=true
 const beam=new T.Mesh(new T.PlaneGeometry(1,1,40,1),arc)
 beam.visible=false;beam.frustumCulled=false;scene.add(beam)
 const spark=glow(scene,0,0,0,0xff9a4b,2,0)
 const limit=196,pool=[],geo=new T.BufferGeometry()
 const position=new T.BufferAttribute(new Float32Array(limit*3),3).setUsage(T.DynamicDrawUsage)
 const motion=new T.BufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',position);geo.setAttribute('motion',motion)
 const dust=new T.Points(geo,new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   attribute vec4 motion;
   varying vec2 axis;
   varying float life;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    vec3 v=mat3(modelViewMatrix)*motion.xyz;
    vec2 velocity=v.xy+p.xy*v.z/max(.01,-p.z);
    axis=velocity/max(.0001,length(velocity));life=motion.w;
    gl_PointSize=clamp((110.+12.*length(v))/max(.01,-p.z),2.,39.);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 axis;
   varying float life;
   void main(){
    vec2 q=(gl_PointCoord-.5)*vec2(1.,-1.);
    float x=dot(q,axis),y=dot(q,vec2(axis.y,-axis.x));
    float glow=exp(-12.*x*x-154.*y*y);
    vec3 hue=life<0.?vec3(.35,2.43,3.28):vec3(3.9,1.68,.38);
    gl_FragColor=vec4(hue+vec3(glow*.42),glow*smoothstep(0.,.67,abs(life)));
    #include <colorspace_fragment>
   }`
 }))
 dust.frustumCulled=false;scene.add(dust)
 let flare=0,previous
 return (s,source,dt,fx)=>{
  if(previous!==s){
   pool.length=0;flare=0;arc.uniforms.age.value=1;previous=s
  }
  arc.uniforms.age.value+=dt/.104
  flare=Math.max(0,flare-dt/.17)
  for(const e of fx){
   if(e.kind!=='arc'&&e.kind!=='shock'&&e.kind!=='miss')continue
   if(e.kind==='miss')end.set(0,0,-48).applyMatrix4(cam.matrixWorld)
   else{
    end.set(e.x,e.y,e.z)
    end.addScaledVector(dir.subVectors(cam.position,end).normalize(),.61)
   }
   arc.uniforms.age.value=0
   arc.uniforms.reverse.value=+(e.kind==='shock')
   if(e.kind==='arc'){
    flare=e.down?1:.68
    spark.position.copy(end);spark.material.color.setHex(e.down?0xffa354:0x52cdff)
    for(let i=0;i<(e.down?84:19);i++){
     const v=new T.Vector3().randomDirection().multiplyScalar(1.5+Math.random()*(e.down?7.5:4))
     v.y+=1.5
     const duration=.33+Math.random()*.48
     pool.push({p:end.clone(),v,duration,left:duration,hot:e.down||i%3===1})
    }
   }
  }
  start.copy(source);beam.visible=arc.uniforms.age.value<1
  spark.visible=flare>0;spark.scale.setScalar(.76+flare*3.7);spark.material.opacity=1.79*flare*flare
  if(pool.length>limit)pool.splice(0,pool.length-limit)
  for(let i=pool.length-1;i>=0;i--){
   const q=pool[i]
   q.left-=dt
   if(q.left<=0){pool.splice(i,1);continue}
   q.v.y-=dt*14
   q.p.addScaledVector(q.v,dt)
   if(q.p.y<.05){q.p.y=.05;q.v.y=Math.abs(q.v.y)*.26}
  }
  for(let i=0;i<pool.length;i++){
   const {p,v,left,duration,hot}=pool[i]
   position.setXYZ(i,p.x,p.y,p.z)
   motion.setXYZW(i,v.x,v.y,v.z,(hot?1:-1)*left/duration)
  }
  dust.visible=pool.length>0
  if(dust.visible){
   geo.setDrawRange(0,pool.length)
   position.needsUpdate=true;motion.needsUpdate=true
  }
 }
}

export function actors(scene,cam){
 const shared=gearMaterial(),walker=(type,cloth)=>pedestrian(scene,type,cloth,shared)
 const marine=walker(0,0x495f50),people=[walker(1,0xcd7830),walker(2,0x637da1)]
 const distant=[walker(1,0x457e86),walker(2,0x957f63)]
 const drones=relays(scene,shared),hand=glove(cam),effects=pulseEffects(scene,cam)
 return (s,dt,fx)=>{
  const range=dist(s,53,12)
  marine.g.visible=range<95
  marine.pose(53,12,Math.atan2(s.x-53,s.z-12),0,s.time,dt,range)
  people.forEach((o,i)=>{
   const p=s.convoy[i]
   const x=p?.x??(-121-i*1.2),z=p?.z??(-15+i)
   const distance=dist(s,x,z)
   o.g.visible=s.stage<4&&distance<110
   o.pose(x,z,p?.angle??Math.atan2(s.x-x,s.z-z),p?.speed||0,s.time,dt,distance)
  })
  distant.forEach((o,i)=>{
   const x=-42+Math.sin(s.time*.117+i*.12)*22,z=14+i
   const distance=dist(s,x,z)
   o.g.visible=distance<80&&s.stage<4
   o.pose(x,z,Math.cos(s.time*.117+i*.12)>0?1.57:-1.57,2,s.time,dt,distance)
  })
  drones.forEach((update,i)=>update(s.foes[i],s))
  const source=hand(s,Math.min(s.speed/5,1),dt)
  effects(s,source,dt,fx)
 }
}
