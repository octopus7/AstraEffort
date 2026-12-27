import * as T from 'three'
import {batch,canvas,group,obj} from './kit.js'
import {farm,mural,spring,screens} from './roofEast.js'

// Plant leaves and petals are folded around a central vein. All plants
// on one roof share a single geometry, material and vertex-colour buffer.
const pi=Math.PI,tau=pi*2
const plane=new T.PlaneGeometry()
function foliage(parent){
 const pos=[],col=[],idx=[]
 const color=new T.Color()
 function leaf(x,y,z,a,r,h,w,tint,drop=0){
  const i=pos.length/3,c=Math.cos(a),s=Math.sin(a)
  function vertex(u,v,b,k){
   pos.push(x+u*c-v*s,y+b,z+u*s+v*c)
   col.push(color.r*k,color.g*k,color.b*k)
  }
  color.setHex(tint)
  vertex(0,0,0,.38)
  vertex(r*.52,-w,h*.67+drop,.79)
  vertex(r*.52,w,h*.67+drop,.97)
  vertex(r*.48,0,h*.68+drop+w*.56,1.12)
  vertex(r,0,h,1)
  idx.push(i,i+3,i+1,i,i+2,i+3,i+3,i+4,i+1,i+3,i+2,i+4)
 }
 function flower(x,y,z,h,r,tint){
  leaf(x,y,z,0,.045,h,.011,0x6b9d46)
  for(let i=0;i<7;i++)leaf(x+.045,y+h,z,i*tau/7,r,r*.36,r*.31,tint)
  leaf(x+.045-r*.26,y+h+.01,z,0,r*.52,.012,r*.29,0xffc241)
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  parent.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
 }
 return {leaf,flower,finish}
}

// Original garden illustration with the yellow and green palette, three metal
// panels and HAPPY DAY theme of the 2025 Smile Farm refurbishment.
// https://newsroom.smilegate.com/bbs/board.php?bo_table=plus&page=3&wr_id=353
function paintGarden(c,w,h){
 function oval(t,x,y,a,b=a,angle=0){
  c.fillStyle=t;c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fill()
 }
 const stem='#154c3e',yellow='#ffd946'
 c.fillStyle='#fff0a7';c.fillRect(0,0,w,h)
 for(const x of [0,505,990,1460,1990]){
  oval('#c1dd68',x,386,390,194)
  oval('#80bf6a',x+189,388,330,153)
  oval('#419c62',x,414,270,158)
 }
 for(let i=0;i<15;i++){
  const x=38+i*147,y=268+i%3*32
  oval(stem,x-17,y,16,39,-.71)
  oval('#42844a',x+26,y-24,17,56,.86)
  for(let k=0;k<6;k++)oval(i%2?'#fffdf2':'#ff9972',x+17*Math.cos(k*pi/3),y-52+17*Math.sin(k*pi/3),13)
  oval(yellow,x,y-52,13)
 }
 function face(x,y,r,t){
  oval(t,x,y,r)
  for(const s of [-1,1]){
   oval(stem,x+s*r*.31,y-r*.08,r*.06,r*.108)
   oval('#fb9381',x+s*r*.63,y+r*.15,r*.131,.07*r)
  }
  c.strokeStyle=stem;c.lineWidth=r*.059;c.beginPath();c.arc(x,y+r*.083,r*.21,.23,pi-.23);c.stroke()
 }
 for(let k=0;k<14;k++){
  const a=k*tau/14
  oval('#ffac34',204+127*Math.cos(a),152+127*Math.sin(a),24,9,a)
 }
 face(204,152,103,yellow)
 face(1839,175,109,'#f66b53')
 for(let i=-1;i<=1;i++)oval('#368653',1839+i*39,72,18,52,-i*1.29)
 for(const x of [384,1618]){
  for(const s of [-1,1]){
   oval('#ef845f',x+s*42,93,36,61,s*.62)
   oval('#ed5d56',x+s*39,152,28,36,-s*.6)
   oval('#ffe5a4',x+s*45,85,12)
  }
  oval(stem,x,127,10,42)
 }
 c.lineJoin='round';c.lineWidth=18;c.strokeStyle='#fffdf2'
 c.textAlign='center';c.font='900 177px Arial,sans-serif'
 const colors=['#166550','#e95d3f','#f3a526','#408a60','#30557d','#d86483','#1a756a','#db602f']
 Array.from('HAPPYDAY').forEach((l,i)=>{
  c.save();c.translate(566+120*i+(i>4?55:0),183+8*Math.sin(i*3));c.rotate(Math.sin(i*4)*.1)
  c.strokeText(l,0,0);c.fillStyle=colors[i];c.fillText(l,0,0);c.restore()
 })
 c.font='bold 45px "Malgun Gothic",sans-serif'
 c.strokeText('스 마 일 팜',1024,263);c.fillStyle=stem;c.fillText('스 마 일 팜',1024,263)
}

function smileFarm(g,random){
 const {block,post,finish,add}=batch(g)
 const {leaf,flower,finish:grow}=foliage(g)
 const [mx,my,mz]=mural
 const art=canvas(2048,332,paintGarden)
 obj(g,plane,new T.MeshLambertMaterial({map:art,emissiveMap:art,emissive:0x949494}),mx,my,mz+.082,10,1.6,1)
 for(const k of [-1,1])block(0x72848a,mx+k*10/6,my,mz+.088,.018,1.61,.013)
 for(let k=-3;k<=3;k++)post(0x76898c,mx+1.57*k,my-.04,mz-.127,.082,1.97,.082)
 const tags=canvas(1024,512,c=>{
  const labels=['햇살농장','방울토마토','스마일팜','허브 정원','상추밭','푸른 잎','초록마을','우리 텃밭']
  c.textAlign='center';c.font='bold 42px "Malgun Gothic",sans-serif'
  for(let i=0;i<8;i++){
   const u=(i%2)*512,v=(i>>1)*128
   c.fillStyle=['#dd943a','#d5603c','#e17b2f','#43875d'][i%4];c.fillRect(u,v,512,128)
   c.fillStyle='#ffefc8';c.fillRect(u+7,v+7,498,114)
   c.fillStyle='#24453a';c.fillText(labels[i],u+295,v+81)
   c.fillStyle=i%2?'#db5938':'#fba728';c.beginPath();c.arc(u+69,v+73,33,0,tau);c.fill()
   c.fillStyle='#4e8f32';c.beginPath();c.ellipse(u+84,v+34,22,10,-.54,0,tau);c.fill()
  }
 })
 const p=[],uv=[],red=new T.IcosahedronGeometry(.5,1)
 for(const [i,[x,y,z]] of farm.entries()){
  const rim=0xc6ac81,soil=y+.48
  for(const s of [-1,1]){
   block(rim,x,soil,z+s*.749,2.09,.066,.074)
   block(rim,x+s*.992,soil,z,.079,.068,1.45)
   for(const k of [-.86,0,.86])block(0x596969,x+k,y+.224,z+s*.79,.059,.452,.039)
   block(0x253a36,x,soil+.009,z+s*.275,1.9,.016,.022)
  }
  const a=x-.39,b=soil+.47,q=z+.71
  block(0x836543,a,b-.22,q,.061,.59,.056)
  block(0x8a6d4e,a,b,q+.034,.78,.212,.039)
  const u=(i%2)*.5,v=.75-((i%8)>>1)*.25
  for(const k of [0,1,2,0,2,3]){
   const h=k===1||k===2?1:0,t=k>=2?1:0
   p.push(a+(h-.5)*.765,b+(t-.5)*.195,q+.056)
   uv.push(u+.49*h+.005,v+.24*t+.005)
  }
  for(let j=0;j<12;j++){
   const sx=x+(j%4-1.5)*.465,sz=z+((j>>2)-1)*.412
   const high=(i+j)%4===1
   const size=.154+random()*.077
   if(high){
    post(0x9a835e,sx,soil+.324,sz,.02,.648,.02)
    for(let k=0;k<3;k++)add(red,k?0xe94625:0xed8b26,sx+.059*Math.cos(2.1*k),soil+.37+k*.067,sz+.063*Math.sin(2.1*k),.09,.094,.09)
   }
   for(let k=0;k<8;k++){
    const tone=[0x699442,0x9ac744,0x3b8034,0x609b44,0x32703d][(j+i+k)%5]
    leaf(sx,soil+(high?.069*k:0),sz,k*2.4+i,size*(1.33-.085*k),size*(high?.62:.5+k*.15),size*(high?.29:.47),tone,.055)
   }
   if(!high&&i%3===2&&j%2)flower(sx,soil,sz,.31,.048,0xffbc42)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 g.add(new T.Mesh(geo,new T.MeshLambertMaterial({map:tags})))
 grow();finish()
}

// Mipmapped coverage lets the strands recede without turning them into
// isolated dots at oblique angles. All screens share a material and mesh.
function futsal(g,random){
 const {block,strip,finish}=batch(g)
 const net=canvas(128,128,c=>{
  c.fillStyle='#fff'
  for(let i=0;i<4;i++){
   c.fillRect(32*i,0,2,128);c.fillRect(0,32*i,128,2)
  }
 })
 net.wrapS=net.wrapT=T.RepeatWrapping
 const p=[],uv=[],colors=[]
 function web(center,right,up,nx,ny,tint){
  const t=new T.Color(tint)
  for(const k of [0,1,2,0,2,3]){
   const u=k===1||k===2?1:0,v=k>1?1:0
   for(let j=0;j<3;j++)p.push(center[j]+(u-.5)*right[j]+(v-.5)*up[j])
   uv.push(u*nx,v*ny);colors.push(t.r,t.g,t.b)
  }
 }
 for(const [x,z,len,yaw] of screens){
  web([x,45.23,z],[len*Math.cos(yaw),0,-len*Math.sin(yaw)],[0,3.15,0],len/.546,6,0x274047)
  if(yaw)continue
  for(const off of [-2.2,2.2]){
   const u=x+off,s=Math.sign(z+690)
   block(0x384646,u,46.89,z,.87,.33,.29,0,-s*.48)
   strip(0xffedc9,u,46.84,z-.164*s,.79,.235,.03,0,-s*.48)
  }
 }
 for(const side of [-1,1]){
  const end=53+side*12.1
  web([end+side*.26,44.25,-690],[0,0,3.03],[-side*.52,1.78,0],7,5,0xe5e9db)
  for(const s of [-1,1])block(0xb5c3c2,end+side*.26,44.25,-690+s*1.51,.038,1.86,.038,0,0,side*.284)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.MeshBasicMaterial({map:net,transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide})
 mesh.forceSinglePass=true
 g.add(new T.Mesh(geo,mesh))
 // Blend tiny blade and crumb detail into alternating strips of turf.
 const turf=canvas(1024,700,(c,w,h)=>{
  for(let k=0;k<10;k++){
   c.fillStyle=k%2?'#41825d':'#377657'
   c.fillRect(Math.floor(k*w/10),0,Math.ceil(w/10)+1,h)
  }
  const data=c.getImageData(0,0,w,h)
  for(let i=0;i<data.data.length;i+=4){
   const f=.71+random()*.54
   for(let k=0;k<3;k++)data.data[i+k]*=f
  }
  c.putImageData(data,0,0)
  for(let k=0;k<14000;k++){
   c.fillStyle=k%2?'#c2ed784d':'#1c533b69'
   c.fillRect(random()*w,random()*h,1,2)
  }
 })
 const grass=obj(g,plane,new T.MeshLambertMaterial({map:turf}),53,43.294,-690,25,17,1)
 grass.rotation.x=-pi/2
 finish()
}

// A shallow water garden inspired by the 2012 account of Hancom's Hansam.
// The recorded indoor waterfall is a separate feature, not on this roof.
function hancom(g,random,clock){
 const {block,post,add,finish}=batch(g)
 const {leaf,flower,finish:grow}=foliage(g)
 const [x,y,z]=spring
 const rock=new T.IcosahedronGeometry(.5,1)
 const tones=[0x82786a,0x98948b,0x847865,0x686e6e,0xb3a88e]
 const path=canvas(512,512,c=>{
  c.fillStyle='#aa8067';c.fillRect(0,0,512,512)
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
   const v=Math.floor(8*random())
   c.fillStyle='rgb('+(182+v*2)+','+(124+v*2)+','+(94+v*2)+')'
   c.fillRect(i*64+(j%2)*32,32*j,63,31)
  }
 })
 path.wrapS=path.wrapT=T.RepeatWrapping
 path.repeat.set(5,3.5)
 obj(g,plane,new T.MeshLambertMaterial({map:path}),52.9,y+.004,-657.5,25.62,17.83,1).rotation.x=-pi/2
 const petals=[0xffc337,0xffefe7,0xd1acfd,0xee7583,0xfff7df]
 for(const a of [42.3,62.45]){
  for(let i=0;i<195;i++){
   const u=a+random()*2.04,v=-663.45+random()*11.93,h=43.68
   const height=.22+.35*random()
   for(let k=0;k<7;k++)leaf(u,h,v,k*2.4+i,.15+.11*random(),height*(.55+random()*.46),.041,k%2?0x61833d:0x3c7645,.042)
   if(i%3)flower(u,h,v,height+.15,.062+.051*random(),petals[Math.floor((v+664)*.91+random()*.95)%5])
  }
  for(const s of [-1,1])block(0xe0d1bf,a+s*1.217,43.663,-657.5,.15,.088,13)
 }
 const liquid=new T.ShaderMaterial({
  uniforms:{clock},
  vertexShader:`varying vec2 v;
  void main(){
   v=position.xy;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 v;
  uniform float clock;
  void main(){
   vec2 p=v*vec2(2.21,1.58);
   float d=length(p-vec2(-.76,.44));
   float r=sin(d*33.-clock*4.+sin(p.y*10.+clock)*.4);
   float w=sin(p.x*16.+p.y*43.+sin(p.x*10.+clock))*sin(p.y*36.-clock);
   float rim=smoothstep(.7,1.,length(v));
   vec3 col=mix(vec3(.021,.117,.114),vec3(.049,.21,.178),.48+.29*w+.15*r);
   col+=vec3(.16,.29,.31)*pow(max(0.,r),13.)*exp(-1.05*d);
   col+=vec3(.07,.091,.09)*smoothstep(.53,.92,w);
   gl_FragColor=vec4(col*(1.-rim*.68),1.);
  }`
 })
 const water=obj(g,new T.CircleGeometry(1,48),liquid,x,y+.302,z,2.22,1.58,1)
 water.rotation.x=-pi/2
 for(let i=0;i<35;i++){
  const a=i*tau/35,u=x+2.19*Math.cos(a),v=z+1.57*Math.sin(a)
  add(rock,tones[i%5],u,y+.306,v,.47+.18*random(),.24+.17*random(),.43+.21*random(),a,.1*i,.15*i)
  if(i%6<2){
   for(let k=0;k<14;k++)leaf(u,y+.33,v,k*2.4,.19+random()*.24,.27+random()*.47,.022,0x71973e,.11)
   if(i%2)flower(u,y+.33,v,.57,.108,0xab89d2)
  }
 }
 for(let i=0;i<22;i++){
  const a=i*2.41,r=.47+random()*.37,u=x+2.05*r*Math.cos(a),v=z+1.29*r*Math.sin(a)
  if(i%8===0)flower(u,y+.309,v,.067,.118,0xffc4da)
  post(i%2?0x4f8339:0x7c9e49,u,y+.317+i*.00062,v,.24+random()*.14,.015,.208+random()*.061,a)
 }
 const sign=canvas(512,128,c=>{
  c.fillStyle='#73523a';c.fillRect(0,0,512,128)
  c.font='bold 68px "Malgun Gothic",sans-serif';c.textAlign='center'
  c.fillStyle='#ffeab2';c.fillText('한  샘',256,88)
 })
 block(0x705139,x+1.61,y+.54,z+.92,.09,.72,.09)
 block(0x705139,x+1.61,y+.88,z+.92,.84,.22,.06,.56)
 obj(g,plane,new T.MeshLambertMaterial({map:sign}),x+1.63,y+.88,z+.953,.82,.205,1).rotation.y=.56
 grow();finish()
}

export function terraceEast(parent,buildings){
 const clock={value:0}
 let seed=7291
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(const [site,draw] of [['smile',smileFarm],['wemix',futsal],['hancom',hancom]]){
  if(!buildings.some(b=>b.site===site))continue
  const g=group(parent)
  g.name=site+' rooftop';g.userData.range=210
  draw(g,random,clock)
 }
 return t=>{clock.value=t}
}
