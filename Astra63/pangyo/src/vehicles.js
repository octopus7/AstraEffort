import * as T from 'three'
import {canvas,group,lettering} from './kit.js'
import {parked} from './streets.js'

const sides=[-1,1],pi=Math.PI
const rubber=0x11171d,seal=0x101820,steel=0x596670,chrome=0xb3bfc0
const blue=0x12669d,navy=0x163b57,ivory=0xd8e0df
const light=(hex,power)=>new T.Color(hex).multiplyScalar(power)
const headlamp=light(0xffefc7,9),running=light(0xffedd4,3.2)
const amber=light(0xff8b26,3.1),red=light(0xff3424,3.4)

// Water beads and road spray use their own fixed seed.
let rainTexture,paintTexture,contactMap,plates
function droplets(){
 let seed=751
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const n=256,data=new Uint8Array(n*n)
 for(let i=0;i<1200;i++){
  const x=next()*n,y=next()*n,r=.65+next()**3*1.6,stretch=1+next()**4*3
  for(let v=Math.floor(y-r);v<=y+r*stretch;v++){
   const f=(v-y)/r/(v>y?stretch:1)
   for(let u=Math.floor(x-r);u<=x+r;u++){
    const h=1-((u-x)/r)**2-f*f
    if(h>0)data[(v&255)*n+(u&255)]=Math.round(225*Math.sqrt(h))
   }
  }
 }
 const t=new T.DataTexture(data,n,n,T.RedFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true
 return t
}

// Vertical runoff, water marks and road grit are strongest below the sills.
function spray(){
 let seed=320
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const n=256,b=new Uint8Array(n*n*4)
 for(let x=0;x<n;x++){
  const trail=random()**5,edge=random()**2*.13
  for(let y=0;y<n;y++){
   const i=4*(x+y*n),soil=Math.max(0,1-y/149+edge)
   const water=trail*.061*(.6+.4*Math.cos(y*.08+x))
   const dirt=soil**2*(.44+random()*.36)+soil**3*random()**8*.49
   const factor=Math.max(.176,1-water-dirt-random()*.066)
   b[i]=Math.min(255,factor*256+dirt*21)
   b[i+1]=factor*255;b[i+2]=factor*250;b[i+3]=255
  }
 }
 const t=new T.DataTexture(b,n,n)
 t.wrapS=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=2
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}

function footprint(){
 return canvas(128,128,(c,w,h)=>{
  const pixels=c.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const d=Math.pow(((x-64)/64)**4+((y-64)/64)**4,.25)
   pixels.data[4*(x+y*w)+3]=Math.round(225*Math.min(1,Math.max(0,(1-d)*2.5))**2)
  }
  c.putImageData(pixels,0,0)
 })
}

// Local indexed strips keep the curved silhouettes smooth and panel edges hard.
// Cars share one mesh per finish. The bus uses its own moving group.
function skin(material,name){
 const pos=[],indices=[],color=[],uv=[]
 function vertex(c,p,u=0,v=0){
  const index=pos.length/3
  pos.push(...p);color.push(c.r,c.g,c.b);uv.push(u,v)
  return index
 }
 function quad(tint,a,b,c,d,rect=[0,0,1,1]){
  const col=tint?.isColor?tint:new T.Color(tint)
  const [u,v,w,h]=rect
  const i=vertex(col,a,u,v)
  vertex(col,b,u+w,v);vertex(col,c,u+w,v+h);vertex(col,d,u,v+h)
  indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 function shell(tint,rows){
  const different=(a,b)=>a[0]!==b[0]||a[1]!==b[1]||a[2]!==b[2]
  const col=tint?.isColor?tint:new T.Color(tint)
  const w=rows[0].length
  for(let j=0;j<rows.length;j++)for(let k=0;k<w;k++){
   const i=vertex(col,rows[j][k],k/(w-1),j/(rows.length-1))
   if(j&&k){
    if(different(rows[j-1][k-1],rows[j-1][k]))indices.push(i-w-1,i-w,i)
    if(different(rows[j][k-1],rows[j][k]))indices.push(i-w-1,i,i-1)
   }
  }
 }
 function box(c,x,y,z,w,h,d){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2
  quad(c,[l,b,f],[r,b,f],[r,t,f],[l,t,f])
  quad(c,[r,b,n],[l,b,n],[l,t,n],[r,t,n])
  quad(c,[r,b,f],[r,b,n],[r,t,n],[r,t,f])
  quad(c,[l,b,n],[l,b,f],[l,t,f],[l,t,n])
  quad(c,[l,t,f],[r,t,f],[r,t,n],[l,t,n])
  quad(c,[l,b,n],[r,b,n],[r,b,f],[l,b,f])
 }
 function side(c,x,y,z,w,h,rect){
  const a=Math.sign(z)*w/2,b=h/2
  quad(c,[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],rect)
 }
 function end(c,x,y,z,w,h,rect,face=Math.sign(x)){
  const a=face*w/2,b=h/2
  quad(c,[x,y-b,z+a],[x,y-b,z-a],[x,y+b,z-a],[x,y+b,z+a],rect)
 }
 function rod(c,a,b,r=.02,n=6){
  const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
  const u=dir.clone().cross(Math.abs(dir.y)>.97?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
  const v=dir.clone().cross(u)
  const rim=p=>Array.from({length:n+1},(_,j)=>{
   const t=j*pi*2/n
   return new T.Vector3().fromArray(p).addScaledVector(u,r*Math.cos(t)).addScaledVector(v,r*Math.sin(t)).toArray()
  })
  shell(c,[rim(a),rim(b)])
 }
 function geometry(){
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  if(paintTexture&&material.map===paintTexture){
   const normal=geo.attributes.normal
   for(let i=0;i<pos.length/3;i++){
    const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2]
    const vertical=Math.abs(normal.getY(i))>.8
    geo.attributes.uv.setXY(i,(x+.93*z)*.59,vertical?.76+.18*Math.sin(z*2):Math.min(.99,y*.55))
   }
  }
  return geo
 }
 function finish(parent){
  if(!indices.length)return
  const m=new T.Mesh(geometry(),material)
  m.name='Vehicle '+name
  m.castShadow=!!material.isMeshStandardMaterial&&!material.transparent
  m.receiveShadow=!!material.isMeshStandardMaterial
  parent.add(m);return m
 }
 return {quad,shell,box,side,end,rod,geometry,finish}
}

function finishes(bus){
 const std=(roughness,metalness,options={})=>new T.MeshStandardMaterial({
  vertexColors:true,roughness,metalness,side:T.DoubleSide,...options
 })
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 rainTexture??=droplets();paintTexture??=spray();contactMap??=footprint()
 const shade=new T.MeshBasicMaterial({map:contactMap,vertexColors:true,transparent:true,opacity:.87,depthWrite:false})
 const shell=skin(std(.155,.4,{map:paintTexture,bumpMap:rainTexture,bumpScale:.074}),'enamel')
 const steelwork=skin(std(.343,.32,{map:paintTexture}),'trim')
 const glass=skin(std(bus?.129:.116,bus?.56:.68,{
  bumpMap:rainTexture,bumpScale:bus?.273:.177,
  ...(bus?{side:T.FrontSide,transparent:true,opacity:.505,depthWrite:false}:{})
 }),'windows')
 const cabin=skin(std(.78,.02,{emissive:0x130b05}),'cabin')
 const lights=skin(lit,'lamps')
 const shadow=skin(shade,'contact')
 return {shell,steelwork,glass,cabin,lights,shadow,finish(parent){
  for(const part of [shell,steelwork,glass,cabin,lights,shadow])part.finish(parent)
 }}
}

function contact(s,x,z,w,d){
 s.quad(0x010406,[x-w/2,.028,z+d/2],[x+w/2,.028,z+d/2],[x+w/2,.028,z-d/2],[x-w/2,.028,z-d/2])
}

function ellipse(n,fn){
 return Array.from({length:n+1},(_,i)=>fn(Math.cos(i*2*pi/n),Math.sin(i*2*pi/n)))
}

// One emissive texture atlas serves every LED blind, destination and door plaque.
function livery(){
 const rects={}
 const map=canvas(1024,512,(c,w,h)=>{
  function area(key,x,y,s,t,fill,draw){
   rects[key]=[(x+.5)/w,1-(y+t-.5)/h,(s-1)/w,(t-1)/h]
   c.save();c.translate(x,y)
   c.fillStyle=fill;c.fillRect(0,0,s,t)
   draw(s,t);c.restore()
  }
  function label(text,x,y,size,color,maxWidth,font='"Malgun Gothic",sans-serif'){
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
   c.font='900 '+size+'px '+font;c.fillText(text,x,y,maxWidth)
  }
  area('led',0,0,1024,168,'#0c1115',(width,height)=>{
   label('751',158,90,153,'#ffed9b',296,'Arial,sans-serif')
   label('판교역',518,84,112,'#ffb546',351)
   label('·',732,84,103,'#ffac44',30)
   label('성남',875,84,110,'#ffb546',241)
   c.fillStyle='#090f1566'
   for(let x=0;x<width;x+=6)c.fillRect(x,0,1.6,height)
   for(let y=0;y<height;y+=6)c.fillRect(0,y,width,1.6)
  })
  area('route',0,176,720,130,'#103868',()=>{
   label('751',130,72,122,'#f5f8f8',222,'Arial,sans-serif')
   label('판교역',367,55,63,'#f3f8f6',203)
   label('성남시',587,55,63,'#f3f8f6',198)
   label('P A N G Y O',367,103,22,'#d1f9ff',187,'Arial')
   label('S E O N G N A M',587,103,22,'#d1f9ff',190,'Arial')
   c.fillStyle='#9edcee';c.fillRect(246,24,3,84);c.fillRect(475,53,11,11)
  })
  area('plate',0,312,375,104,'#eaba4f',()=>{
   c.strokeStyle='#53381a';c.lineWidth=4;c.strokeRect(7,7,361,90)
   label('성남  0751',187,55,72,'#1a2328',313)
  })
  for(const [i,key] of ['승차','하차'].entries()){
   area(key,384+i*312,312,306,104,i?'#296467':'#184b73',()=>{
    label(key,145,37,56,'#fff6d8',216)
    label(i?'E X I T':'E N T R A N C E',145,82,22,'#bbe7ec',222,'Arial')
   })
  }
  area('localBus',0,422,456,88,'#ffe6ab',()=>{
   label('판 교 역',228,46,68,'#20383e',395)
  })
  area('notice',464,422,552,88,'#162a39',()=>{
   label('P A N G Y O    •    7 5 1',276,48,42,'#f7ecce',480,'Arial')
  })
 })
 const surface=skin(new T.MeshBasicMaterial({map,vertexColors:true}),'destination')
 return {surface,rects}
}

function wheel(part,x,y,z,sign,r,big=false){
 // Cross section from the inside shoulder around the tire to the dished hub.
 const n=big?24:16
 const ring=(radius,depth)=>ellipse(n,(u,v)=>[x+r*radius*u,y+r*radius*v,z+sign*r*depth])
 const lathe=(c,...profile)=>part.shell(c,profile.map(pair=>ring(...pair)))
 lathe(rubber,[.88,-.46],[1,-.39],[1,-.135],[.94,-.04],[.72,0],[.64,-.032])
 lathe(chrome,[.64,-.032],[.6,0],[.53,-.02],[.48,-.07])
 lathe(0x334049,[.48,-.07],[.23,-.07])
 lathe(steel,[.23,-.07],[.2,.018],[0,.018])
 if(big){
  lathe(0x303339,[.82,-.012],[.835,0],[.85,-.018])
  for(let i=0;i<10;i++){
   const a=i*2*pi/10,b=a+.2
   const lug=(t,m,d)=>[x+Math.cos(t)*r*m,y+Math.sin(t)*r*m,z+sign*r*d]
   part.quad(0x090e12,lug(a,.36,-.06),lug(b,.36,-.06),lug(b,.47,-.06),lug(a,.47,-.06))
   part.quad(0xd7d4c9,lug(a,.25,-.046),lug(b,.25,-.046),lug(b,.31,-.046),lug(a,.31,-.046))
  }
 }else for(let i=0;i<6;i++){
  const a=i*pi/3
  const p=(u,t)=>[x+r*u*Math.cos(t),y+r*u*Math.sin(t),z-sign*.021*r]
  part.quad(chrome,p(.2,a),p(.2,a+.42),p(.54,a+.26),p(.54,a+.03))
 }
}

function axles(g){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.29,side:T.DoubleSide})
 const tread=skin(mat,'wheel')
 wheel(tread,0,0,0,1,.515,true)
 const wheels=new T.InstancedMesh(tread.geometry(),mat,4)
 wheels.name='Vehicle wheels';wheels.receiveShadow=true;wheels.castShadow=true
 const dummy=new T.Object3D()
 g.add(wheels)
 return position=>{
  let i=0
  for(const side of sides)for(const x of [-3.27,3.13]){
   dummy.position.set(x,.515,side*1.246)
   dummy.rotation.set(0,side>0?0:pi,-position/.515,'ZXY')
   dummy.updateMatrix();wheels.setMatrixAt(i++,dummy.matrix)
  }
  wheels.instanceMatrix.needsUpdate=true
 }
}

function coachBody(f,sign){
 const {shell:paint,steelwork:trim,lights,glass,shadow,indicators}=f
 const {surface:label,rects}=sign
 const windshield=0x9db4c2
 // The body ends wrap into the side panels. The front glass slopes back to the roof.
 const corner=(s,x,y)=>s>0?x-.105*Math.max(0,y-1.32):-x
 function rim(s,y,h){
  const pts=[[5.475,h],[5.605,h-.012],[5.699,h-.047],[5.76,h-.116],[5.783,h-.213]]
  return [...pts,...pts.slice().reverse().map(([x,z])=>[x,-z])].map(([x,z])=>[corner(s,x,y),y,z*s])
 }
 const wraps=(part,s,c,rows)=>part.shell(c,rows.map(([y,z])=>rim(s,y,z)))
 // Solid chassis bridges the open wheel wells.
 trim.box(rubber,0,.485,0,11.11,.39,1.957)
 paint.box(navy,0,.964,0,11.19,.557,1.984)
 for(const s of sides){
  wraps(trim,s,rubber,[[.271,1.16],[.32,1.225],[.365,1.23]])
  wraps(paint,s,blue,[[.365,1.23],[.54,1.251],[.713,1.26],[.752,1.249],[1.18,1.251]])
  wraps(paint,s,ivory,[[1.18,1.251],[1.335,1.25]])
  wraps(trim,s,seal,[[1.335,1.25],[1.38,1.24]])
  wraps(trim,s,seal,[[2.58,1.238],[2.94,1.223]])
  wraps(paint,s,ivory,[[2.94,1.223],[3.035,1.181],[3.095,1.06],[3.11,1.001]])
  for(const k of [0,5]){
   const edge=y=>rim(s,y,1.24).slice(k,k+5)
   trim.shell(0x15212a,[edge(1.38),edge(2.58)])
  }
  // A continuous white belt and fine dark drip rail tie the two elevations together.
  paint.side(ivory,0,1.31,s*1.25,10.95,.26)
  trim.side(0x5a7891,0,1.154,s*1.256,10.954,.016)
  trim.side(0x254c62,0,1.115,s*1.256,10.954,.031)
  trim.side(0x77838a,0,1.441,1.257*s,10.953,.016)
  trim.side(seal,0,1.486,s*1.252,10.95,.092)
  trim.side(seal,0,2.812,s*1.237,10.96,.261)
  paint.shell(ivory,[[2.94,1.223],[3.035,1.181],[3.095,1.06],[3.11,1.001]].map(
   ([y,z])=>[[-5.475,y,z*s],[corner(1,5.475,y),y,z*s]]))
  trim.box(seal,-.08,2.934,s*1.242,10.86,.056,.057)
  // Shape the side skirts around the two wheel arches.
  const panels=s>0?[[-5.475,-.83,-3.27],[.69,3.81,3.13],[5.27,5.475,null]]:[[-5.475,5.475,-3.27,3.13]]
  for(const [left,right,...centres] of panels){
   const bottom=[[left,.31]]
   for(const cx of centres){
    if(cx===null)continue
    const arch=[[cx-.596,.311]]
    for(let i=0;i<=14;i++)arch.push([cx-.596*Math.cos(i*pi/14),.515+.596*Math.sin(i*pi/14)])
    arch.push([cx+.596,.311])
    bottom.push(...arch)
    const arc=(z,d)=>arch.map(([x,y])=>[cx+(x-cx)*d,.515+(y-.515)*d,z*s])
    trim.shell(0x181d21,[arc(1.022,1),arc(1.252,1),arc(1.267,1.041)])
    paint.shell(0x2c6a93,[arc(1.267,1.041),arc(1.25,1.075)])
   }
   bottom.push([right,.31])
   paint.shell(blue,[bottom.map(([x,y])=>[x,y,1.245*s]),
    bottom.map(([x,y])=>[x,.72*y+.28*1.18,1.252*s]),bottom.map(([x])=>[x,1.18,1.251*s])])
   for(let j=1;j<bottom.length;j++){
    const [x,y]=bottom[j],[a,b]=bottom[j-1]
    if(y===.31&&b===.31){
     trim.side(0x232d34,(a+x)/2,.353,s*1.258,x-a,.094)
     paint.side(0x5994af,(a+x)/2,.421,s*1.256,x-a,.02)
    }
   }
  }
  const panes=s>0?[-5.4,-4,-2.5,-.83,.69,2.08,3.81,5.27,5.365]:[-5.4,-4,-2.5,-1.1,.25,1.72,3.13,4.25,5.365]
  for(let i=1;i<panes.length;i++){
   if(s>0&&(i===4||i===7||i===8))continue
   const a=panes[i-1],b=panes[i],x=(a+b)*.5,w=b-a
   glass.side(windshield,x,2.109,s*1.237,w,1.19,[a,0,w*1.44,1.72])
   trim.box(seal,a,2.1,s*1.219,.074,1.24,.076)
   trim.side(0x45545e,x,2.391,s*1.248,w,.024)
   trim.side(0x151f26,x,2.411,s*1.247,w,.027)
   if(i%3===1)trim.side(0x1a2731,x,2.54,s*1.25,.022,.265)
  }
  trim.box(seal,-5.436,2.076,s*1.202,.136,1.4,.109)
  trim.box(seal,5.329,2.076,s*1.203,.176,1.4,.11)
  trim.quad(seal,[5.236,1.335,1.241*s],[5.477,1.335,1.241*s],
   [5.391,2.685,1.241*s],[5.236,2.685,1.241*s])
  // Paired rubber gaskets, recessed opening tabs and the rear service grilles.
  for(const x of [-4.16,-2.48,-1.02,1.1,2.32]){
   trim.side(navy,x,.804,1.257*s,.013,.756)
   trim.side(0x6f949e,x+.017,.805,1.257*s,.008,.735)
  }
  for(const x of [-1.77,1.79]){
   trim.side(0x15344a,x,.549,s*1.258,.233,.069)
   trim.side(chrome,x,.561,s*1.263,.121,.023)
  }
  trim.side(0x142533,-4.86,.827,s*1.257,1.078,.559)
  for(const x of [-5.316,-4.443,-2.529,-1.079,1.053,2.384]){
   trim.side(0xa0a6a6,x,.495,s*1.259,.026,.026)
   trim.side(steel,x,.492,s*1.26,.014,.016)
  }
  for(let j=0;j<7;j++)paint.side(0x426b81,-4.86,.596+.075*j,1.262*s,1.04,.033)
  for(const x of [-5.22,-2.58,2.54,5.382]){
   trim.side(seal,x,.63,s*1.266,.163,.075)
   indicators.side(amber,x,.632,s*1.272,.113,.038)
  }
  for(const x of [-5.296,-1.865,2.17,5.11])lights.side(amber,x,2.821,s*1.245,.128,.052)
  contact(shadow,-3.27,1.095*s,1.28,.782)
  contact(shadow,3.13,1.095*s,1.28,.782)
 }
 contact(shadow,0,0,15.9,3.645)
 // Indirect roof light, rounded canopy and service housings.
 paint.box(ivory,-.057,3.062,0,11.13,.087,2.018)
 paint.box(steel,-.58,3.165,0,4.76,.183,1.692)
 paint.box(0xbac9cc,-.58,3.283,0,4.56,.081,1.632)
 for(const s of sides){
  trim.side(0x243039,-.64,3.179,s*.851,4.452,.11)
  for(let i=0;i<27;i++)trim.side(0x929fa4,-2.848+i*.169,3.177,s*.857,.039,.11)
 }
 trim.box(0x94a6a7,3.47,3.143,0,1.11,.09,1.242)
 trim.box(steel,-4.35,3.133,0,1.21,.068,1.521)
 label.side(0xffffff,-1.786,.969,1.272,1.724,.316,rects.route)
 label.side(0xffffff,0,.876,-1.269,3.412,.616,rects.route)
 label.side(light(0xffe1a8,1.84),-1.802,2.51,1.262,1.07,.204,rects.led)
 label.side(0xcfe5ff,1.741,1.314,1.265,1.69,.23,rects.notice)
 for(const [cx,w,key] of [[-.07,1.55,'하차'],[4.54,1.49,'승차']]){
  // Full-height two-leaf entrance glazing.
  trim.box(seal,cx,.744,1.231,w,1.056,.087)
  trim.box(seal,cx,1.302,1.261,w,.304,.061)
  trim.box(seal,cx,2.731,1.217,w,.32,.105)
  for(const dx of [-w*.469,0,w*.469])trim.box(0x101820,cx+dx,1.452,1.259,.082,2.383,.096)
  for(const side of sides){
   const x=cx+side*w*.233
   glass.side(windshield,x,2.024,1.264,w*.414,1.162,[0,0,.935,1.743])
   paint.side(0x243b43,x,.856,1.284,w*.402,.875)
   trim.side(seal,x,.867,1.288,w*.31,.654)
   glass.side(windshield,x,.867,1.293,w*.296,.618,[0,0,.65,.92])
   for(const y of [.635,.822,1.009])lights.side(light(0xdfb57d,.29),x,y,1.289,w*.285,.024)
   trim.side(0xbec8c6,x,1.283,1.295,w*.374,.022)
   trim.rod(steel,[cx+side*.072,1,1.331],[cx+side*.072,1.483,1.331],.019)
   lights.side(amber,x,.341,1.279,w*.409,.029)
   for(let j=-3;j<=3;j++)trim.side(seal,x+j*.069,.341,1.283,.007,.032)
  }
  label.side(light(0xffffff,1.45),cx,2.756,1.28,.762,.25,rects[key])
  lights.side(light(0xb3ffd4,1.7),cx+w*.459,1.365,1.312,.043,.066)
 }
}

function coachEnds(f,sign){
 const {shell:paint,steelwork:trim,lights,glass,indicators}=f
 const {surface:label,rects}=sign
 const windshield=y=>[1.035,.907,.624,.312,0,-.312,-.624,-.907,-1.035].map(z=>
  [5.779-.104*(y-1.362)-.017*(z*z)**2,y,z])
 glass.shell(0x9cbccc,[windshield(1.362),windshield(2.59)])
 trim.rod(seal,[5.779,1.357,0],[5.65,2.61,0],.019,5)
 trim.box(0x10222f,5.667,2.578,0,.081,.057,2.014)
 trim.box(0x152333,5.784,1.34,0,.097,.056,2.075)
 label.end(light(0xfff9ef,2.25),5.671,2.763,0,2.057,.326,rects.led)
 trim.box(0x102633,5.651,2.554,0,.052,.063,2.1)
 trim.box(seal,5.783,.495,0,.073,.212,2.095)
 trim.end(seal,5.821,.469,0,1.976,.189)
 trim.end(steel,5.827,.468,0,1.958,.026)
 trim.box(seal,5.783,.929,0,.052,.321,1.091)
 for(let j=-10;j<=10;j++)trim.end(0x26333c,5.812,.93,j*.048,.013,.283)
 for(const y of [.802,.875,.948,1.021]){
  trim.box(0x37464f,5.806,y,0,.051,.028,1.024)
  paint.end(0x9aa7a6,5.832,y+.008,0,1.026,.01)
 }
 paint.box(0x225b7e,5.788,.729,0,.038,.028,1.937)
 trim.end(0x627988,5.808,.737,0,1.952,.007)
 trim.end(0x14202a,5.801,.652,0,.599,.175)
 label.end(0xffffff,5.813,.653,0,.534,.148,rects.plate)
 trim.end(chrome,5.793,1.153,0,1.948,.026)
 for(const s of sides){
  trim.end(0x18384a,5.79,1.269,s*.921,.129,.049)
  paint.end(steel,5.794,1.272,s*.921,.074,.016)
 }
 glass.end(0x9cb2c4,-5.781,1.98,0,2.106,1.224,[0,0,3.16,1.83])
 trim.end(0x142d34,-5.764,2.025,0,2.067,1.183)
 trim.end(chrome,-5.791,1.395,0,1.952,.036)
 for(let j=0;j<9;j++)trim.end(0x203139,-5.785,1.513+j*.114,0,2.007,.006)
 lights.end(red,-5.793,2.541,0,.902,.028)
 trim.end(0x081218,-5.788,.889,0,1.433,.489)
 for(let i=0;i<9;i++)paint.end(0x507895,-5.795,.662+i*.055,0,1.382,.027)
 label.end(light(0xffffff,2.45),-5.8,2.187,0,1.632,.276,rects.led)
 label.end(0xfce9d6,-5.814,.496,0,.542,.151,rects.plate)
 label.end(0xffffff,-5.799,1.847,0,.924,.176,rects.localBus)
 for(const side of sides){
  const z=side*.876
  const round=(x,y,z,radius,tint,intensity=1)=>{
   lights.shell(light(tint,intensity),[0,radius].map(r=>ellipse(12,(u,v)=>[x,y+r*u,z+r*v])))
  }
  // Projectors, bright LED rim and a separately masked side repeater.
  trim.box(seal,5.785,.959,z,.036,.359,.535)
  trim.end(steel,5.812,.943,z,.532,.288)
  trim.end(0x11202a,5.817,.94,z,.493,.244)
  for(const d of [-.098,.094]){
   round(5.821,.947,z+d,.093,0xb5bdb6,.54)
   round(5.824,.947,z+d,.079,0x6f7060,.44)
   round(5.826,.947,z+d,.063,0xffdb92,3.1)
   round(5.829,.947,z+d,.051,0xfff2c4,14.2)
  }
  lights.end(running,5.827,.834,z,.462,.019)
  indicators.end(amber,5.823,1.031,z+side*.223,.035,.125)
  trim.end(seal,5.831,.546,side*1.023,.173,.109)
  lights.end(0xffd895,5.834,.547,1.023*side,.114,.059)
  lights.end(amber,5.615,2.813,side*1.108,.082,.048)
  // Long stalk mirrors and a curved pillar seal.
  trim.rod(seal,[5.501,2.757,side*1.062],[5.652,2.771,side*1.469],.042)
  trim.rod(steel,[5.652,2.771,side*1.469],[5.749,2.583,side*1.482],.037)
  trim.box(seal,5.749,2.385,side*1.482,.171,.521,.245)
  paint.end(0x243845,5.839,2.385,side*1.482,.21,.458)
  trim.end(0xc7dae1,5.656,2.389,side*1.482,.201,.448)
  indicators.end(amber,5.844,2.482,side*1.482,.168,.023)
  // Long rear lenses placed inside the moulded corner recesses.
  trim.end(seal,-5.801,.898,z,.247,.602)
  trim.end(0x761a1d,-5.807,.898,z,.214,.569)
  for(const [y,tint] of [[.729,red],[.914,0xd9dfce],[1.019,red]])
   lights.end(tint,-5.811,y,z,.179,y===.729?.178:.071)
  indicators.end(amber,-5.811,1.111,z,.179,.071)
  lights.end(red,-5.801,2.826,z,.231,.061)
  lights.end(red,-5.801,.435,z,.216,.05)
 }
}

function wipers(g){
 const arms=[]
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.29})
 for(const z of [-.992,.036]){
  const pivot=group(g,5.801,1.396,z)
  pivot.rotation.z=.104
  const blade=skin(mat,'wiper')
  blade.box(0x1c252a,.009,.006,.314,.022,.022,.627)
  blade.box(steel,.009,.023,.558,.022,.012,.154)
  blade.box(seal,-.013,.021,.652,.018,.029,.591)
  arms.push(blade.finish(pivot))
 }
 return t=>{
  const u=Math.min(1,(t%4.8)*.63),a=.061+.683*(1-Math.cos(u*2*pi))
  for(const part of arms)part.rotation.x=-a
 }
}

function passengers(part,x,z,shirt,driver=false){
 // Seated silhouettes use the cabin lighting behind the tinted glass.
 const oval=(y,rx,rz,dx=0)=>ellipse(8,(u,v)=>[x+dx+u*rx,y,z+v*rz])
 part.shell(shirt,[oval(1.28,.19,.22),oval(1.639,.158,.235,.021),oval(1.742,.124,.196,.044),oval(1.796,.078,.084,.035)])
 part.shell(0x9b7559,[oval(1.75,.061,.065,.065),oval(1.842,.075,.078,.068),oval(1.882,.12,.1,.075),oval(2.038,.099,.097,.073)])
 part.shell(0x2b2424,[oval(1.832,.074,.091,-.015),oval(1.994,.15,.126,.042),oval(2.076,.113,.109,.029),oval(2.134,0,0,.031)])
 if(driver){
  part.box(0x262f32,x+.15,2.065,z,.238,.021,.234)
  part.box(0x654e3e,x+.196,1.938,z,.022,.044,.028)
  part.box(0x292e30,x+.179,1.978,z,.037,.044,.192)
  part.box(0x182632,x+.049,1.749,z,.199,.046,.221)
  for(const s of sides){
   part.rod(shirt,[x+.02,1.663,z+s*.191],[x+.184,1.46,z+s*.176],.064,6)
   part.rod(0x9b7559,[x+.184,1.46,z+s*.176],[x+.391,1.595,z+s*.166],.043,6)
  }
 }
}

function coachCabin(f,sign){
 const {steelwork:trim,lights,cabin}=f
 // Lit ceiling and warm handrails visible through the dark front and side glazing.
 lights.box(0x7c684d,-.06,2.747,0,10.96,.075,2.441)
 lights.box(0x4f4233,-.06,2.695,0,10.922,.053,.743)
 for(let i=0;i<7;i++)trim.box(0x353537,-4.65+i*1.521,2.638,0,.036,.046,2.298)
 trim.box(0x342c2a,-5.469,1.998,0,.24,1.363,2.392)
 const warmWhite=light(0xffd290,2.95)
 for(const s of sides){
  lights.box(warmWhite,-.043,2.695,s*.762,10.764,.034,.095)
  lights.box(0xc9a574,0,2.629,s*1.151,10.642,.138,.125)
  lights.side(warmWhite,0,2.615,s*1.216,10.607,.038)
  lights.box(0x88683f,.04,2.512,s*.553,9.832,.034,.036)
  for(let j=0;j<8;j++){
   const x=-4.46+j*1.19
   if(!(s>0&&Math.abs(x)<.79))lights.box(0x9f844c,x,1.951,s*.578,.035,1.235,.035)
   lights.side(0xd4c9a4,x+.238,2.43,s*.553,.028,.147)
   lights.side(0xc8bb91,x+.238,2.337,s*.553,.125,.063)
  }
  for(let i=0;i<9;i++){
   const x=-4.9+i*1.003
   if(s>0&&Math.abs(x)<.8)continue
   const z=s*.834
   trim.box(0x273846,x,1.476,z,.151,.528,.562)
   lights.box(0x54636a,x,1.742,z,.155,.082,.561)
   lights.side(0x7b7059,x,1.693,z+s*.285,.156,.067)
  }
 }
 for(const [x,z,c] of [[-4.696,.85,0x36484b],[-3.712,-.82,0x4f4b46],[1.313,-.879,0x383e49]])passengers(cabin,x,z,c)
 for(const x of [-.752,.612,3.862,5.185])lights.box(0xd9903d,x,1.822,.993,.052,1.457,.048)
 trim.box(0x26343c,5.352,1.423,0,.645,.167,2.21)
 trim.box(0x16252b,5.231,1.539,-.633,.211,.103,.613)
 lights.box(0xf7d19d,5.231,1.594,-.632,.194,.012,.486)
 trim.box(0x1f2b33,4.286,1.63,-.62,.138,.806,.567)
 passengers(cabin,4.55,-.611,0x36434c,true)
 trim.shell(seal,[.226,.255].map(r=>ellipse(16,(u,v)=>[4.95+r*u*.694,1.553+r*u*.71,-.61+r*v])))
 trim.box(seal,5.39,1.69,.693,.045,.241,.811)
 sign.surface.end(light(0xe6e3d2,1.05),5.419,1.695,.694,.775,.141,sign.rects.localBus)
 trim.box(seal,5.034,2.366,-.081,.112,.146,.339)
 trim.box(seal,5.034,2.51,-.081,.038,.26,.042)
 lights.end(0x6b6651,5.097,2.364,-.081,.306,.117)
}

// Local +X points forward. Keep the moving parent at the existing collision centre.
export function bus(scene){
 const g=group(scene),f=finishes(true),sign=livery()
 g.name='Pangyo bus'
 const signal=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 f.indicators=skin(signal,'hazards')
 coachBody(f,sign)
 coachEnds(f,sign)
 coachCabin(f,sign)
 f.finish(g)
 sign.surface.finish(g);f.indicators.finish(g)
 const rotate=axles(g),sweep=wipers(g)
 let last=NaN
 g.userData.animate=(position,time=0)=>{
  if(position!==last){rotate(position);last=position}
  sweep(time)
  signal.color.setScalar(.13+.87*T.MathUtils.smoothstep(Math.sin(5.8*time),-.35,.12))
 }
 g.userData.animate(0,0)
 return g
}

// The two roof lines use the same underbody, tyre envelope and light footprint.
function streetCar(f,x,z,tall,tone,index){
 const {shell:paint,steelwork:trim,lights,glass,shadow}=f
 const lift=tall?.085:0,r=tall?.366:.342
 const p=(u,v,w)=>[x+u,v,z+w]
 const width=u=>.923-.023*(u/2.28)**2-.158*(Math.max(0,Math.abs(u)-1.942)/.338)**2
 const sill=u=>.904+lift-.024*u-.081*(Math.max(0,Math.abs(u)-1.898)/.382)**2
 const joints=[[-2.28,.234],[-2.19,.209],[-2.06,.175]]
 for(const cx of [-1.452,1.427]){
  const cut=[[cx-r-.048,.174]]
  for(let i=0;i<=10;i++)cut.push([cx-(r+.048)*Math.cos(pi*i/10),r+(r+.055)*Math.sin(pi*i/10)])
  cut.push([cx+r+.048,.174])
  joints.push(...cut)
  for(const s of sides){
   const edge=(d,o)=>cut.map(([a,b])=>p(cx+(a-cx)*d,r+(b-r)*d,(width(a)+o)*s))
   trim.shell(tall?0x293138:0x141a20,[edge(1,-.167),edge(1,.015),edge(tall?1.12:1.05,.008)])
   wheel(trim,x+cx,r,z+s*.92,s,r)
   contact(shadow,x+cx,z+s*.81,1.036,.722)
  }
 }
 joints.push([2.06,.175],[2.19,.184],[2.28,.226])
 trim.box(rubber,x,.254,z,4.37,.152,1.462)
 trim.box(0x1f2931,x,.529,z,4.409,.58,1.39)
 contact(shadow,x,z,6.42,2.66)
 const top=tall?1.623:1.441
 const back=tall?-1.993:-1.715,backRoof=tall?-1.637:-.869
 const nose=1.246,frontRoof=tall?.42:.32
 const profile=[[back,sill(back)+.035,.793],[backRoof,top-.084,.671],[backRoof+.2,top-.032,.679],
  [frontRoof-.257,top-.024,.684],[frontRoof,top-.071,.669],[nose,sill(nose)+.035,.794]]
 const transverse=([u,v,w])=>[p(u,v,-w),p(u,v+.038,-w*.47),p(u,v+.042,0),p(u,v+.038,w*.47),p(u,v,w)]
 const screen=(a,b,forward)=>{
  const m=a.map((item,i)=>(item+b[i])*.5)
  m[0]+=forward*.021;m[1]+=.016
  glass.shell(0x627986,[a,m,b].map(transverse))
 }
 paint.shell(tone,profile.slice(1,5).map(transverse))
 screen(profile[0],profile[1],-1)
 screen(profile[4],profile[5],1)
 const cap=u=>transverse([u,sill(u)+.035,width(u)-.105])
 paint.shell(tone,[cap(-2.28),cap(-2.19),cap(-2.06),transverse(profile[0])])
 paint.shell(tone,[transverse(profile[5]),cap(1.875),cap(2.06),cap(2.19),cap(2.28)])
 trim.shell(seal,[.01,.029].map(t=>transverse([nose-t,sill(nose)+.034+t*.77,.785])))
 for(const s of sides){
  // Rolled shoulder, lower rocker and wheel wells follow the same profile.
  const boundary=joints.map(([a,b])=>p(a,b,s*(width(a)-.016)))
  const contour=(d,h)=>joints.map(([a])=>p(a,sill(a)+h,s*(width(a)+d)))
  paint.shell(tone,[boundary,contour(.007,-.126),contour(.008,-.042),contour(-.019,.001),contour(-.105,.035)])
  trim.side(0x263138,x,.213,z+s*.919,1.997,.076)
  trim.side(tall?0x909fa3:steel,x,.261,z+s*.923,1.961,.024)
  const window=profile.map(([u,v,w])=>p(u,v,s*w))
  const base=profile.map(([u])=>p(u,sill(u)+.026,s*(width(u)-.084)))
  glass.shell(0x536873,[base,window])
  paint.shell(tone,[window,profile.map(([u,v,w])=>p(u,v-.013,s*(w+.055)))])
  const waist=[back,backRoof,frontRoof,nose]
  trim.shell(0xb1c0c3,[-.003,.02].map(d=>waist.map(u=>p(u,sill(u)+d,s*(width(u)-.016)))))
  for(const [i,j,shift] of [[0,1,.143],[5,4,-.086]]){
   const off=k=>{
    const [a,b,c]=profile[k]
    return p(a+shift,b-.012,(c+.062)*s)
   }
   paint.quad(tone,base[i],window[j],off(j),off(i))
  }
  const strap=(u,h)=>p(u,h,s*(width(u)-.068-(h-sill(u))*.223))
  for(const [u,w,to] of [[-.213,.083,-.347],[backRoof+.031,.047,backRoof+.124]]){
   trim.quad(seal,strap(u,sill(u)),strap(u+w,sill(u)),strap(to+w,top-.035),strap(to,top-.035))
  }
  for(const u of [-.931,-.216,.967]){
   const bottom=u<-.8?u+.138:u-.061
   trim.quad(0x213039,p(bottom,.244,.928*s),p(bottom+.01,.244,.928*s),
    p(u+.01,sill(u),.938*s),p(u,sill(u),.938*s))
  }
  for(const u of [-.757,.001])trim.box(chrome,x+u,sill(u)-.092,z+s*.943,.194,.038,.033)
  trim.box(rubber,x+.927,sill(.927)+.09,z+s*.883,.118,.067,.144)
  const pod=(d,w,h)=>[p(.81+d,sill(.927)+.16-h,s*(.984-w)),p(.81+d,sill(.927)+.16-h,s*(.984+w)),
   p(.81+d,sill(.927)+.16+h,s*(.984+w)),p(.81+d,sill(.927)+.16+h,s*(.984-w)),
   p(.81+d,sill(.927)+.16-h,s*(.984-w))]
  paint.shell(tone,[pod(0,.098,.058),pod(.072,.102,.059),pod(.157,.067,.042),pod(.179,0,0)])
  trim.end(chrome,x+.809,sill(.927)+.16,z+s*.984,.195,.109)
  const seam=(u,h)=>p(u,sill(u)+.054,s*(.637-.057*(u-nose)+h))
  trim.quad(navy,seam(nose+.008,0),seam(2.19,0),seam(2.19,.007),seam(nose+.008,.007))
  if(tall)trim.rod(steel,p(-1.509,top+.043,.545*s),p(.245,top+.055,.545*s),.031,5)
 }
 for(const dir of sides){
  const a=dir*2.28,y=sill(a),w=width(a)
  const row=(d,b,f,curve=0)=>[
   p(a,b,-f),p(a+d*dir,b+curve*.9,-f*.47),p(a+d*dir,b+curve,0),p(a+d*dir,b+curve*.9,f*.47),p(a,b,f)
  ]
  paint.shell(tone,[row(-.019,.227,w-.016),row(.024,.38,w),row(.033,y-.126,w+.007),row(.029,y-.042,w+.008),
   row(.016,y+.001,w-.019,.019),row(0,y+.035,w-.105,.042)])
  const grille=(offset,h,w)=>[p(a+dir*offset,h,-w),p(a+dir*offset,h,w)]
  trim.shell(rubber,[grille(.019,.242,.673),grille(.032,.338,.607),grille(.035,.407,.518)])
  trim.end(0x6c7376,x+a+dir*.041,.276,z,1.208,.016)
  const plateHeight=dir>0?.482:.578+lift
  trim.end(seal,x+a+dir*.036,plateHeight,z,.467,.129)
  f.plates.end(light(0xfffbee,.59),x+a+dir*.041,plateHeight,z,.437,.104,[0,1-(index+1)/parked.length,1,1/parked.length],dir)
  if(dir>0){
   const w=tall?.404:.346
   trim.shell(seal,[grille(.04,y-.264,w-.073),grille(.04,y-.072,w)])
   for(let i=0;i<3;i++)trim.end(steel,x+a+.046,y-.222+i*.055,z,2*w-.134+i*.041,.013)
  }else if(tall)lights.end(red,x+a-.038,y-.184,z,.906,.02)
  for(const side of sides){
   const edge=(d,h,b)=>p(a+dir*d,y+h,side*b)
   const wrap=h=>[edge(.048,h,.39),edge(.029,h+.019,.719),
    edge(.007,h+.024,.752),edge(-.089,h+.038,.842),edge(-.188,h+.066,.895),edge(-.272,h+.067,.917)]
   const contour=(h,o)=>wrap(h).map(([u,v,w])=>[u+o*dir,v,w+o*side])
   trim.shell(seal,[contour(-.248,0),contour(-.086,0)])
   lights.shell(dir>0?running:red,[contour(-.128,.005),contour(-.103,.005)])
   lights.end(dir>0?headlamp:red,x+a+dir*.052,y-.168,z+side*.601,.164,.051)
   lights.end(dir>0?running:red,x+a+dir*.052,y-.168,z+side*.456,.064,.049)
   lights.shell(dir>0?amber:red,[contour(-.198,.005).slice(-2),contour(-.167,.005).slice(-2)])
   if(dir>0){
    trim.end(rubber,x+a+dir*.018,.395,z+side*.615,.195,.154)
    lights.end(0xc6d3ca,x+a+dir*.031,.391,z+side*.627,.123,.029)
   }
  }
 }
}

export function parkedCars(scene,kit){
 const f=finishes(false)
 plates??=canvas(384,parked.length*96,(c,w,h)=>{
  c.fillStyle='#edf0e5';c.fillRect(0,0,w,h)
  c.fillStyle='#1e272f';c.font='bold 78px "Malgun Gothic",sans-serif';c.textAlign='center';c.textBaseline='middle'
  for(let i=0;i<parked.length;i++)c.fillText((15+i*13)+'판 '+(9714-i*1301),192,48+i*96,352)
 })
 f.plates=skin(new T.MeshBasicMaterial({map:plates,vertexColors:true}),'plates')
 const colors=[0x355665,0xb8b6b0,0xd2d9df,0x813d35,0xbeaa91,0x364451]
 for(const [i,[x,z,tall]] of parked.entries())streetCar(f,x,z,!!tall,colors[i%colors.length],i)
 for(const [x,z] of parked.slice(0,2)){
  kit.block(0x212732,x-.19,1.484,z,.53,.075,.31)
  kit.strip(0xffc54c,x-.19,1.591,z,.45,.166,.247)
  for(const d of sides)lettering(scene,x-.19,1.591,z+.127*d,.42,.153,d===1?0:pi,'TAXI','#ffd740','#222822')
 }
 f.finish(scene);f.plates.finish(scene)
}
