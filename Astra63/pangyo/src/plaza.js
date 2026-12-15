import * as T from 'three'
import {batch,rand,pick,canvas,group,glow,lettering,panel,signMap,shade} from './kit.js'
import {trees,pillars,parked,shelters} from './streets.js'
const pi=Math.PI, steel=0x303d49,silver=0x9daeb0,cyan=0x92e5f3,warm=0xffc77c,glass=0x172d3a
function stationSign(exit){
 return canvas(1024,224,(c,w,h)=>{
  c.fillStyle='#10202b';c.fillRect(0,0,w,h)
  c.fillStyle='#ef394b';c.beginPath();c.arc(115,108,77,0,pi*2);c.fill()
  c.fillStyle='#fff';c.fillRect(73,60,84,80);c.fillRect(80,137,14,13);c.fillRect(136,137,14,13)
  c.fillStyle='#df3042';c.fillRect(81,73,68,36);c.fillRect(85,120,12,10);c.fillRect(133,120,12,10)
  c.fillStyle='#f1f7eb';c.font='900 114px "Noto Sans KR",sans-serif';c.fillText('판교역',230,130)
  c.font='bold 44px Arial';c.fillText('Pangyo Station',233,188)
  c.fillStyle='#aec3d3';c.font='bold 36px "Malgun Gothic"';c.fillText('신분당선',621,107);c.fillText('경강선',621,158)
  c.fillStyle='#ffca5e';c.fillRect(844,27,151,161);c.fillStyle='#172437';c.font='bold 124px Arial';c.fillText(exit,886,150)
  c.fillStyle='#df3249';c.fillRect(0,212,1024,12)
 })
}
// Recessed passage and backlit stairs, seen behind the metal entrance frame.
function concourse(){
 return canvas(512,512,(c,w,h)=>{
  const poly=(fill,...p)=>{
   c.beginPath()
   for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.fillStyle=fill;c.fill()
  }
  const grad=c.createLinearGradient(0,0,0,512)
  grad.addColorStop(0,'#263541');grad.addColorStop(.73,'#dae5d5');grad.addColorStop(1,'#353f4b')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let j=0;j<6;j++){
   const k=Math.pow(.77,j),y=242-223*k
   c.fillStyle='#ffefd4';c.fillRect(256-204*k,y,408*k,13*k)
  }
  c.fillStyle='#455061';c.fillRect(136,196,240,196)
  c.fillStyle='#141f29';c.fillRect(154,215,204,51)
  c.fillStyle='#ffcd60';c.font='bold 29px sans-serif';c.fillText('↘',167,251)
  c.fillStyle='#edf6f8';c.font='bold 21px sans-serif';c.fillText('타는 곳',213,248)
  c.font='bold 13px Arial';c.fillText('Tracks',296,247)
  for(let j=0;j<10;j++){
   const y=353+j*11+j*j*.68
   c.fillStyle='#2c3942';c.fillRect(0,y,512,26)
   c.fillStyle=j>7?'#ffc759':'#b7c4bd';c.fillRect(0,y,512,4+j*.3)
  }
  for(let j=0;j<2;j++){
   c.save();if(j){c.translate(512,0);c.scale(-1,1)}
   poly('#aab5b1',0,0,153,195,153,356,0,510)
   poly('#bcc8c3',0,156,152,248,152,320,0,347)
   poly('#b52f3d',0,154,153,242,153,253,0,186)
   for(let i=1;i<6;i++){
    const x=180*(1-.73**i)
    c.fillStyle='#5f6b70';c.fillRect(x,x*1.27,2,512-x*2.31)
   }
   poly('#172d36',0,285,166,325,166,358,29,506,0,512)
   poly('#e2e4d7',0,288,172,326,170,333,0,306)
   poly('#6e8691',0,320,163,339,163,348,0,439)
   poly('#ffc463',0,481,157,352,156,356,0,501)
   c.restore()
  }
 })
}
function shopWindow(theme){
 return canvas(1024,384,(c,w,h)=>{
  const rect=(color,...p)=>{c.fillStyle=color;c.fillRect(...p)}
  const warm=theme!==1
  const ceiling=c.createLinearGradient(0,0,0,h)
  ceiling.addColorStop(0,'#202d36');ceiling.addColorStop(.38,warm?'#daa875':'#b3dfd7')
  ceiling.addColorStop(.86,'#37414b');ceiling.addColorStop(1,'#9b9286')
  rect(ceiling,0,0,w,h)
  for(const [y,a] of [[42,1],[74,.68],[94,.37]]){
   for(let i=0;i<8;i++)rect(warm?'#ffdf96':'#e2fcf4',30+i*128,y,85*a,5*a)
  }
  for(let i=0;i<8;i++){
   const x=8+i*127
   if(i===3||i===4)continue
   rect('#293339',x,120,121,200)
   for(let y=152;y<318;y+=32){
    for(let j=x+3;j<x+115;j+=10){
     const h=rand()*12+12
     rect(pick(['#867071','#dbb595','#98a4a4','#d99a53','#487078','#b95e41']),j,y-h,8,h)
     rect('#fff4dc88',j,y-8,8,3)
    }
    rect('#e6c792',x,y,121,3)
   }
  }
  if(theme===2)for(let i=0;i<3;i++){
   const x=188+218*i
   rect('#1b2528',x,93,196,114)
   for(let j=0;j<7;j++)rect('#b1ada6',x+18,109+12*j,156*(.72+rand()*.27),3)
  }
  for(const x of [32,166,745,879]){
   rect('#111f2a',x,255,126,100);rect('#c48e5f',x,247,126,8)
   rect('#344850',x+15,199,72,47);rect('#9ba8a3',x+22,204,58,34)
  }
  for(const x of [409,510,615])rect('#192c32',x,94,9,290)
  for(const x of [498,529])rect('#c4ccc3',x,205,5,77)
  rect('#12253260',0,0,w,h)
  rect('#97c2cf44',0,195,w,10)
  for(let x=0;x<w;x+=46)rect('#d9e4e255',x,195,14,10)
  for(let x=22;x<w;x+=190){
   c.fillStyle='#bbe2fa13';c.beginPath();c.moveTo(x,0);c.lineTo(x+115,0);c.lineTo(x+16,h);c.lineTo(x-99,h);c.fill()
  }
 })
}
function shops(scene,kit){
 const windows=[0,1,2].map(shopWindow)
 const vendors=['한빛약국','아침제과','COFFEE  27','봄날서점','STUDIO 03','마음분식','24  편의점','오후식당','FRAME','서울안경','한길문구','우리은행']
 const colors=['#00755f','#c36338','#332b27','#253841','#1b2838','#a33329','#16767d','#54413c']
 for(const [start,end,z,side] of [[-136,-69,-26.3,1],[17,101,-25.9,1],[-137,-79,27.5,-1],[25,94,25.4,-1]]){
  for(let i=0,x=start+5;x<end-2;i++,x+=10){
   const bg=pick(colors)
   const rot=side>0?0:pi
   kit.block(steel,x,2.4,z,9.92,4.8,1.15)
   panel(scene,windows[i%3],x,1.96,z+side*.67,9.67,3.81,rot)
   for(let k=-4;k<=4;k+=2)kit.block(steel,x+k,1.96,z+side*.86,.13,3.9,.12)
   kit.block(steel,x,4.05,z+side,9.95,.23,1.72)
   kit.strip(0xffddaa,x,3.9,z+side*1.8,9.35,.044,.08)
   const name=vendors[(i+Math.round(Math.abs(start)))%vendors.length]
   lettering(scene,x,4.78,z+side*.67,8.2,1.27,rot,name,bg,'#fff3dd')
  }
 }
}
function bus(scene){
 const g=group(scene),b=batch(g),{block,strip,post}=b
 block(0x133741,0,1.56,0,11.36,2.52,2.45)
 block(0x19629b,0,.94,0,11.56,1.12,2.52)
 block(0xe5e9dd,0,1.52,0,11.55,.53,2.5)
 block(silver,0,2.95,0,11.6,.32,2.59)
 block(steel,0,3.22,0,5.6,.32,1.9)
 block(0x141f29,0,.45,0,11.7,.22,2.54)
 for(const side of [-1,1]){
  const z=side*1.265
  for(let i=0;i<8;i++){
   const x=-4.9+i*1.38
   strip(0x385164,x,2.23,z,1.26,1.02,.04)
   strip(0xffca84,x,2.66,z+side*.03,1.19,.055,.035)
   block(0x20292f,x,1.98,z+side*.04,.83,.63,.06)
  }
  for(const x of [-3.6,3.58]){
   const wheel=(c,r,o)=>post(c,x,.55,z+side*o,r,.18,r,0,pi/2)
   wheel(0x111619,1.15,0);wheel(steel,.68,.06);wheel(silver,.46,.09);wheel(steel,.29,.108)
  }
  for(const x of [4.4,0]){
   block(0x16232c,x,1.57,z+side*.07,1.37,2.48,.09)
   for(const off of [-.31,.31])strip(0x314654,x+off,1.65,z+side*.12,.53,1.94,.022)
  }
  strip(0xff742f,4.96,.87,z+side*.09,.4,.09,.1)
  block(steel,5.65,2.7,side*1.43,.16,.12,.66)
  block(steel,5.9,2.33,side*1.65,.29,.58,.13)
  strip(0xfff1be,5.81,.95,.88*side,.09,.19,.52)
  strip(0xe63c25,-5.8,1.1,.96*side,.085,.52,.22)
  glow(g,6,.93,.89*side,0xffb454,4.1,1.25)
  glow(g,-5.9,1,.9*side,0xef3512,2.1,.75)
 }
 strip(0x213946,5.72,2.03,0,.07,1.36,2.43)
 block(steel,5.78,2,0,.05,1.3,.051)
 block(0xe7b245,5.83,.66,0,.055,.19,.48)
 lettering(g,5.82,2.75,0,2.39,.45,pi/2,'751   판교역   •   성남','#171a18','#ffbb46')
 lettering(g,-2.03,1.32,1.31,2.25,.62,0,'성남시  751','#125387','#f6eedc')
 lettering(g,-5.84,2.39,0,1.7,.56,-pi/2,'751  판교역','#101d23','#ffb342')
 shade(g,0,4.4,19,6).position.z=0
 b.finish()
 return g
}
export function plaza(scene){
 const kit=batch(scene),{block,strip,post}=kit
 shops(scene,kit)
 const stairs=concourse()
 for(const [i,[x,z]] of shelters.entries()){
  const s=Math.sign(z)
  const sign=stationSign(i+1)
  for(let a=-4.4;a<4.6;a+=1.8){
   block(silver,x+a,1.76,z+2.05*s,.13,3.52,.14)
   block(silver,x+a,1.76,z-2.05*s,.13,3.52,.14)
   block(steel,x+a,3.4,z,.12,.16,4.5)
   if(a<4)block(0x344d58,x+a+.9,1.27,z-2.04*s,1.76,1.38,.09)
  }
  block(0x1a2a34,x,1.44,z,8.9,2.9,3.9)
  block(0x36526a,x,3.52,z,9.53,.29,4.7)
  strip(0xffe8b9,x,3.35,z,9.6,.075,4.68)
  for(const a of [-1,1]){
   strip(0xdeb778,x+a*4.52,1.6,z,.15,2.8,3.66)
   block(0x1e3039,x+a*4.64,1.48,z,.12,2.95,2.7)
   panel(scene,stairs,x+a*4.712,1.5,z,2.73,2.99,a*pi/2)
   panel(scene,sign,x+a*4.82,3.93,z,5.16,1.13,a*pi/2)
   strip(0xf0bd58,x+a*5,.018,z,.51,.022,3.23)
   for(const t of [-1,1])strip(warm,x+a*4.75,1.78,z+t*1.51,.13,3.03,.1)
  }
  panel(scene,sign,x,3.88,z-s*2.38,5.05,1.13,s>0?pi:0)
  glow(scene,x+4.92,3.42,z,0xffb45a,5,.42)
 }
 // Ring above the station square. Radial ribs and separate amber lighting bands.
 for(let i=0;i<96;i++){
  const a=pi*2*(i+.5)/96,cs=Math.cos(a),sn=Math.sin(a),x=-32+40*cs,z=36*sn,yaw=Math.atan2(-36*cs,-40*sn)
  const len=Math.hypot(36*cs,40*sn)*pi*2/96+.16
  block(steel,x,8.7,z,len,1.45,5.6,yaw)
  block(0x48616e,x,9.47,z,len,.31,5.68,yaw)
  block(0x3c5867,x,10.65,z,len,2.02,5.52,yaw)
  block(0x182836,x,12.13,z,len,.58,5.96,yaw)
  strip(0xe29b53,x,11.77,z,len,.11,5.99,yaw)
  strip(0xffbe65,x,8.24,z,len,.11,5.68,yaw)
  block(steel,x,10.66,z,.1,2.64,5.8,yaw)
  block(0x75868c,x,10.66,z,len,.085,5.72,yaw)
  if(i%2===0)strip(0xffd995,x,7.94,z,.28,.09,3.5,yaw)
 }
 for(const [x,z] of pillars){
  post(0x748189,x,4,z,.94,8,1.04)
  for(const sign of [-1,1])block(silver,x+sign*.87,6.08,z,.52,4.52,.65,0,0,sign*-.49)
  strip(0xffac57,x,1,z,.92,.095,1.08)
 }
 const rock=new T.DodecahedronGeometry(.5,0)
 for(const [x,z] of trees){
  block(0x566269,x,.24,z,1.55,.48,1.55)
  post(0x372921,x,2.44,z,.33,4.68,.32)
  for(let i=0;i<12;i++){
   const a=rand()*pi*2,l=rand()*1.6,cs=Math.cos(a),sn=Math.sin(a)
   block(0x453329,x+.5*l*cs,3.6,z+.5*l*sn,.11,2.12,.11,-a,0,-.65)
   kit.add(rock,pick([0x386555,0x425e3f,0x596c3f,0x47623a,0x8a6633]),x+l*cs,4.1+rand()*2.05,z+l*sn,1.5+rand(),1.7+rand(),1.9,rand(),rand())
  }
  shade(scene,x,z,6,4.7)
 }
 for(const side of [-1,1])for(let x=-142;x<=115;x+=22){
  if(Math.abs(x+32)<9)continue
  const z=side*8.45
  post(0x354757,x,3.45,z,.145,6.9,.145)
  block(steel,x,6.95,z-side*.7,.15,.13,1.65)
  strip(0xffd596,x,6.85,z-side*1.52,.68,.15,1)
  glow(scene,x,6.6,z-side*1.52,0xffb870,4.85,.79)
  if(x%4===0)continue
  for(let n=2;n<21;n+=2.9){
   post(steel,x+n,.42,z,.14,.84,.14)
   strip(0xd5c774,x+n,.7,z,.161,.078,.161)
  }
 }
 for(const [x,z] of parked){
  const col=pick([0x22688b,0x434b53,0x8e9298,0xb2bac4,0x934422])
  block(col,x,.66,z,4.58,.78,1.91)
  block(0x1c303b,x,1.16,z,2.83,.66,1.68)
  block(col,x,1.5,z,2.9,.097,1.7)
  for(const s of [-1,1]){
   for(const dx of [-1.48,1.48]){
    post(0x10191d,x+dx,.39,z+.91*s,.78,.15,.78,0,pi/2)
    post(0x69727b,x+dx,.39,z+1.01*s,.43,.065,.43,0,pi/2)
   }
   strip(0xff4e27,x-2.31,.79,z+.73*s,.09,.21,.34);strip(0xffdb9f,x+2.31,.77,z+.71*s,.07,.12,.42)
  }
  shade(scene,x,z,8,4)
 }
 // Street furniture deliberately stays off the escort line.
 for(const x of [-112,-101,-62,-15,12,77,86,101]){
  for(const z of [-21,21]){
   block(steel,x,.26,z,3.47,.51,.73)
   block(0x996946,x,.58,z,3.5,.18,.8)
   block(0x906342,x,.965,z+Math.sign(z)*.34,3.4,.57,.12)
  }
 }
 for(const [x,z] of [[39,8.3],[-14,-8.3],[-50,8.35],[85,-8.3]]){
  post(steel,x,2.71,z,.18,5.42,.18)
  block(steel,x,4.9,z,.32,1.48,.6)
  strip(0xff3b22,x,5.39,z,.34,.32,.31)
  glow(scene,x+.24,5.39,z,0xff4528,1.2,.6)
 }
 block(steel,3,1.4,-17,1.58,2.8,.84)
 const dark=signMap('운행 중단','#151a22','#ff682d','OFFLINE')
 const on=signMap('대피 승차','#062e32','#53ffcb','751   PANGYO')
 const screen=panel(scene,dark,3,1.98,-16.55,1.48,.85)
 strip(0x8adbe0,3,1.1,-16.53,.62,.07,.03)
 lettering(scene,3,2.66,-16.54,1.4,.27,0,'판교역  |  성남시','#1c456c','#ffffee')
 post(steel,30,1.95,8.41,.12,3.9,.12)
 lettering(scene,30.09,3.55,8.41,1.64,.95,pi/2,'751','#14548f','#ffffff','PANGYO')
 lettering(scene,29.91,3.55,8.41,1.64,.95,-pi/2,'751','#14548f','#ffffff','PANGYO')
 for(const x of [-93,16,82]){
  for(const z of [-11.2,11.2]){
   block(steel,x,1.05,z,.62,2.06,.45)
   strip(cyan,x,1.75,z,.64,.15,.47)
  }
 }
 kit.finish()
 const coach=bus(scene)
 return s=>{coach.position.set(s.bus,0,4.4);screen.material.map=s.stage>=2?on:dark}
}
