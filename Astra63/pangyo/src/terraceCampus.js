import * as T from 'three'
import {group,batch,canvas,panel} from './kit.js'
import {riverGroves} from './foliage.js'
import {campusSite,brook,trees,benches,crops} from './roofCampus.js'

// Close views from the company's photo story, not embedded photographs.
// https://www.nhn.com/ko_/pr/2021/20211007161516.jpg
function garden(g,{block,add,post},grove,r){
 const rock=new T.DodecahedronGeometry(.5,0)
 const earth=canvas(1024,768,c=>{
  c.scale(21.333,21.333);c.translate(24,16)
  c.fillStyle='#768948';c.fillRect(-24,-16,48,36)
  function patch(x,z,s){
   const grad=c.createRadialGradient(x,z,0,x,z,s)
   grad.addColorStop(0,'#19291be0');grad.addColorStop(1,'#233b1500')
   c.fillStyle=grad;c.fillRect(x-s,z-s,2*s,2*s)
  }
  for(let i=0;i<18000;i++){
   c.fillStyle=i%2?'#afbd6560':'#38573563'
   c.fillRect(r()*48-24,r()*36-16,.07+r()*.35,.08+r()*.17)
  }
  for(const [u,v] of trees)patch(u,v,2.6)
  for(const [u,v] of benches)patch(u,v,1.8)
  c.beginPath()
  for(let z=-11;z<=16;z+=.1)c.lineTo(brook(z),z)
  c.lineCap='round'
  for(const [width,color] of [[2.18,'#43522f'],[1.85,'#867251'],[1.13,'#c5ad83']]){
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  for(let i=0;i<1900;i++){
   const z=r()*27-11
   c.fillStyle=['#784e3d85','#dcd2ab68','#6c614d89'][i%3]
   c.beginPath();c.ellipse(brook(z)+(r()-.5)*1.54,z,.06,.08,r()*3,0,6.29);c.fill()
  }
  for(let i=0;i<35;i++){
   const z=-12+i*.89
   c.fillStyle=i%2?'#cbc8b7':'#d7d2c2'
   c.beginPath();c.ellipse(brook(z)-2.35,z,.56,.37,r()*.43,0,6.29);c.fill()
  }
 })
 const lawn=new T.Mesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:earth}))
 lawn.scale.set(48,36,1)
 lawn.rotation.x=-Math.PI/2;lawn.position.set(0,.062,2);g.add(lawn)
 const verts=[]
 for(let i=0;i<108;i++){
  const z=-11+i*.25
  const pair=t=>[brook(t)-.73,.089,t,brook(t)+.73,.089,t]
  const p=pair(z),q=pair(z+.25)
  verts.push(...p.slice(0,3),...q.slice(0,3),...p.slice(3),...q,...p.slice(3))
  for(const s of [-1,1]){
   const size=.24+r()*.28
   add(rock,[0xbba387,0xd7c7ac,0xa29989,0xcdbaa0][i%4],brook(z)+s*(.77+r()*.09),
    .084,z,size,size*(.44+r()*.52),size*1.26,r()*3)
  }
 }
 for(const z of [-11,16]){
  for(let i=0;i<8;i++){
   const t=i*Math.PI/7
   add(rock,0xb3a182,brook(z)+Math.cos(t)*.94,.17,z+Math.sign(z)*Math.sin(t)*.84,
    .57,.47,.68,t)
  }
  for(const dx of [-.8,.5,1.1])grove.plant(brook(z)+dx,.09,z+Math.sign(z)*1.45,.84,.81)
 }
 const bed=new T.BufferGeometry()
 bed.setAttribute('position',new T.Float32BufferAttribute(verts,3));bed.computeVertexNormals()
 g.add(new T.Mesh(bed,new T.MeshPhysicalMaterial({color:0x98c9c4,roughness:.14,
  transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false})))
 for(const [x,z] of trees)grove.plant(x,.09,z,1.45+r()*.8,3.3+r()*1.18,1)
 for(let i=0;i<75;i++){
  const s=i%2?1:-1
  grove.plant(s*(i<33?7.8+r()*1.6:20+r()*2.6),.1,-11+r()*29,.8+r()*.57,.68+r()*.67)
 }
 for(const [x,z] of [[2.7,3.7],[-4.8,8.4],[3.1,11.8],[3.8,-4.2],[-5.8,-5.6],[2.6,15]]){
  for(let i=0;i<10;i++){
   const u=x+r()*1.7-.85,v=z+r()*1.25-.62
   grove.plant(u,.1,v,.49,.52,2)
   for(let j=0;j<4;j++){
    const y=.56+r()*.31,a=u+r()*.44-.22,b=v+r()*.4-.2
    post(0x647232,a,y/2,b,.016,y,.016)
    add(rock,j%2?0xffbf19:0xf6970b,a,y,b,.13,.105,.13,r()*3)
   }
  }
 }
 for(const [x,z,yaw] of benches){
  const slat=(u,y,v,w,h,d,color)=>block(color,x+u*Math.cos(yaw)+v*Math.sin(yaw),
   y,z+v*Math.cos(yaw)-u*Math.sin(yaw),w,h,d,yaw)
  for(const s of [-1,1]){
   slat(s*.89,.3,0,.12,.47,.57,0x423d35)
   slat(s*.89,.74,-.24,.07,.71,.08,0x423d35)
  }
  for(let i=-2;i<=2;i++)slat(0,.49,i*.122,2.34,.09,.108,0xa37148)
  for(let i=0;i<3;i++)slat(0,.69+i*.153,-.26,2.34,.126,.06,0x825435)
 }
 for(let i=-12;i<=12;i++){
  block(0xad774c,i*.36,.29,-.5,.348,.034,2.3)
  for(const s of [-1,1])if(i%2===0&&Math.abs(i)<=8)block(0x674531,i*.36,.65,-.5+s*1.11,.087,.79,.093)
 }
 for(const s of [-1,1]){
  block(0x77482e,0,1.04,-.5+s*1.11,6.15,.112,.15)
  for(let j=0;j<87;j++)block(j%3?0xa57b56:0xaa835d,s*18,.124,-9.37+.24*j,9,.037,.22)
 }
}

// https://www.nhn.com/ko_/pr/2021/20211007161658.jpg
function fitness(g,{block,post,strip}){
 const glass=new T.MeshStandardMaterial({color:0x89c3c8,roughness:.19,metalness:.36,
  transparent:true,opacity:.25,side:T.DoubleSide,depthWrite:false})
 const yellow=0xfcb523,black=0x22282b
 for(const s of [-1,1]){
  const pane=new T.Mesh(new T.PlaneGeometry(10.8,3.9),glass)
  pane.position.set(6.6*s,2.08,-13.25);g.add(pane)
  for(let n=0;n<=5;n++)block(0x9daaa9,s*(1.2+n*2.14),2.08,-13.22,.081,3.82,.13)
  for(let i=0;i<5;i++){
   const x=s*(3+i*1.69)
   block(black,x,.25,-15.04,.9,.23,2.15)
   block(0x465155,x,.374,-15,.62,.025,1.98)
   for(const a of [-1,1]){
    block(yellow,x+a*.38,.87,-14.5,.09,1.18,.105,0,.21)
    block(black,x+a*.38,1.19,-14.81,.087,.085,.79)
    block(yellow,x+a*.43,1.22,-19.2,.095,2.19,.116)
    for(let j=0;j<5;j++)post(black,x+a*.44,.54+j*.3,-19.07,.32,.21,.32,0,1.57)
   }
   block(black,x,1.45,-14.45,.89,.38,.16,0,-.34)
   block(yellow,x,2.28,-19.2,.96,.106,.12)
   block(black,x,.64,-18.42,.41,.16,1.19)
   block(yellow,x,.37,-18.42,.26,.49,.8)
  }
 }
 for(let j=-2;j<=2;j++){
  block(black,j*4.64,3.81,-17.5,.26,.33,8.91)
  for(const z of [-15.8,-19.7]){
   post(black,j*4.64,3.28,z,.52,.32,.52)
   strip(0xffedc9,j*4.64,3.106,z,.37,.02,.34)
  }
 }
 const sign=canvas(512,192,c=>{
  c.fillStyle='#152925';c.fillRect(0,0,512,192)
  c.font='98px Arial';c.fillStyle='#74ffb6';c.textAlign='center'
  c.shadowBlur=24;c.shadowColor='#26ff91';c.fillText('TRACK',256,113)
  c.font='26px Arial';c.fillText('F I T N E S S',256,157)
 })
 panel(g,sign,0,2.06,-21.79,4.6,1.73)
}

// Photo references for the reddish individual planters, pebbled wall,
// narrow yellow tags, louvres and watering can:
// https://www.skchemicals.com/imgup/news/20160630_143350_0630-1.jpg
// https://www.skchemicals.com/imgup/news/20160630_143439_0630-2.jpg
function ecoGarden(g,{block,post,add},grove,r){
 const detail=canvas(512,256,c=>{
  c.fillStyle='#68645e';c.fillRect(0,0,512,256)
  for(let i=0;i<32;i++)for(let j=0;j<17;j++){
   const x=i*16+7+(j%2)*6,y=j*15+5
   c.fillStyle=['#a39986','#b2a795','#c2b7a4','#938878'][Math.floor(r()*4)]
   c.beginPath();c.ellipse(x,y,6+r()*2,6+r()*1.4,r()*3,0,6.29);c.fill()
   c.fillStyle='#f6f1d858';c.fillRect(x-4,y-5,6,2)
  }
 })
 detail.wrapS=T.RepeatWrapping;detail.repeat.x=18
 const gravel=new T.Mesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:detail}))
 gravel.scale.set(34,1.04,1)
 gravel.position.set(0,.617,.153);g.add(gravel)
 for(let j=-8;j<=8;j++)block(0x827b6d,j*2,.61,.156,.043,1.04,.027)
 const pavers=canvas(512,512,c=>{
  c.fillStyle='#6e695e';c.fillRect(0,0,512,512)
  for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
   c.fillStyle=['#99948b','#948879','#a69e8f','#9b8377','#a29385'][Math.floor(r()*5)]
   const v=(i%2)*32+64*j
   c.fillRect(i*32+1,v,30,62);c.fillStyle='#ffffff47';c.fillRect(i*32+2,v+1,28,2)
  }
 })
 pavers.wrapS=pavers.wrapT=T.RepeatWrapping;pavers.repeat.set(14,2.6)
 const floor=new T.Mesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:pavers}))
 floor.scale.set(47,8.7,1)
 floor.rotation.x=-Math.PI/2;floor.position.set(0,.099,4.4);g.add(floor)
 const leaf=new T.OctahedronGeometry(.5,0)
 for(let i=-4;i<=4;i++){
  const x=i*4.18
  block(0xbac3c2,x,1.87,-.36,.22,3.74,.23)
  block(0x879499,x,3.7,-4.57,.26,.37,8.7)
  block(0xc3cccb,x,3.86,-4.57,.38,.062,8.7)
 }
 for(const z of [-8.9,-.27])block(0xa9b2b4,0,3.63,z,33.97,.36,.26)
 const names=['상추','치커리','고추','파프리카','토마토','가지']
 const tags=canvas(1536,64,c=>{
  c.textAlign='center';c.font='bold 36px "Malgun Gothic", sans-serif'
  for(let i=0;i<10;i++){
   const x=(i+.5)*153.6
   c.fillStyle='#e4c360';c.fillRect(x-69,5,138,54)
   c.fillStyle='#403620';c.fillText(names[i%6],x,45,134)
  }
 })
 for(const u of crops){
  const label=panel(g,tags,u,.484,1.016,8.4,.124)
  label.material.alphaTest=.4
  for(let k=0;k<10;k++){
   const x=u+(k-4.5)*.84
   block(k%3===0?0xa85941:0x964438,x,.306,.61,.794,.416,.738)
   block(0x864438,x,.53,.61,.827,.08,.798)
   block(0x4d3629,x,.568,.61,.735,.049,.71)
   for(let i=0;i<3;i++){
    const a=x+(i-1)*.215,b=.58+r()*.12
    const t=.62+r()*.21+(k%6>1?.19:0)
    post(0x63782c,a,(t+.56)*.5,b,.016,t-.56,.016)
    for(let j=0;j<7;j++){
     const angle=j*2.4+r()*.24
     add(leaf,[0x8caa48,0x629338,0x336635,0x759736][(j+k)%4],
      a+Math.cos(angle)*.07,t-j*.016,b-Math.sin(angle)*.07,
      .225,.075,.123,angle,0,.35+r()*.42)
    }
    if(i===1&&[3,4].includes(k%6))add(leaf,0xd14e29,a+.05,t-.13,b+.064,.084,.109,.084)
   }
  }
  for(let i=-5;i<=5;i++)grove.plant(u+.62*i,.46,7,.68,.52+r()*.35)
  for(let i=-1;i<=1;i++)grove.plant(u+2.7*i,.47,7,1.3,2.52+r(),1)
 }
 // A low folding handgrip on the can and its long spout.
 post(0x2469af,5.16,.273,.62,.45,.34,.45)
 post(0x1c4165,5.16,.443,.62,.32,.023,.32)
 for(const d of [-1,1])block(0x296baa,5.16,.49,.62+.17*d,.065,.21,.055)
 block(0x2a71b2,5.16,.599,.62,.065,.05,.39)
 post(0x2066a4,5.48,.354,.62,.078,.48,.078,0,0,-.93)
 post(0x9eb0b9,5.69,.51,.62,.15,.087,.15,0,0,-.93)
}

export function terraceCampus(parent,buildings){
 for(const b of buildings){
  const s=campusSite(b)
  if(!s)continue
  const g=group(parent,s.x,s.h,s.z),kit=batch(g),grove=riverGroves(g)
  g.name=s.nhn?'Play Museum • TRACK':'Eco Lab • Eco Garden'
  g.userData.range=230
  let seed=41317
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  if(s.nhn){
   garden(g,kit,grove,r)
   fitness(g,kit)
  }else ecoGarden(g,kit,grove,r)
  kit.finish();grove.finish()
 }
}
