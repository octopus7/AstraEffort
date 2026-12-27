// Kakao Skyview, north up. The broad patterns and groups of equipment are
// visible from above. Heights and the individual units are approximations.
// https://kko.to/jOGL-xw6LK   https://kko.to/K9qOmQKaFw   https://kko.to/RgiSG0o1qt
// Published 21 beds and a 10 m mural, inferred layout on the north wing's grid.
export const farm=Array.from({length:21},(_,i)=>[49.14+3.39*(i%7),44.974,-902.25+3.54*Math.floor(i/7)])
export const mural=[59.3,45.84,-908.91]
export const spring=[46.75,43.292,-657.42]
// Leave walk-through gaps on both sidelines. The roof pitch spans 25 x 17 m.
export const screens=[
 [40.18,-690,17.8,Math.PI/2],[65.82,-690,17.8,Math.PI/2],
 ...[-698.9,-681.1].flatMap(z=>[[45.93,z,11.5,0],[60.07,z,11.5,0]])
]
export function eastRoofs({buildings,box,cylinder,unit,deck}){
 const edge=0xb9bdbb,stone=0xb3a585,clay=0xc58a66,slate=0x65675f
 const silver=0x9aabad,paint=0xe9ecdc
 function strip(color,x,z,u,v,y,w,h){
  const dx=u-x,dz=v-z
  box(color,(x+u)/2,y,(z+v)/2,Math.hypot(dx,dz)+.035,h,w,-Math.atan2(dz,dx))
 }
 function arc(color,x,z,y,r,angle,span,w,n){
  const step=span/n
  for(let i=0;i<n;i++){
   const a=angle+i*step,b=a+step
   strip(color,x+r*Math.cos(a),z+r*Math.sin(a),x+r*Math.cos(b),z+r*Math.sin(b),y,w,.025)
  }
 }
 function border(a,b,c,d,y){
  for(const x of [a+.22,c-.22])box(edge,x,y+.125,(b+d)/2,.44,.25,d-b)
  for(const z of [b+.22,d-.22])box(edge,(a+c)/2,y+.125,z,c-a-.88,.25,.44)
 }
 // The west half of WEMIX has a marked green court, with goals running east-west.
 function pitch(x,z,y){
  const w=25,d=17
  for(let i=0;i<10;i++)box(i%2?0x346b4d:0x2d6048,x+(i-4.5)*w/10,y+.044,z,w/10,.088,d)
  const line=y+.116
  box(paint,x,line,z,.093,.024,d-.76)
  cylinder(paint,x,line+.018,z,.26,.022,.26)
  arc(paint,x,z,line,2.18,0,Math.PI*2,.105,24)
  for(const s of [-1,1]){
   const end=x+s*(w*.5-.4)
   box(paint,x,line,z+s*(d*.5-.4),w-.7,.024,.107)
   box(paint,end,line,z,.11,.024,d-.8)
   arc(paint,end,z,line,5.25,s>0?Math.PI/2:-Math.PI/2,Math.PI,.115,20)
   cylinder(paint,end-s*4.18,line,z,.23,.024,.23)
   for(const j of [-1,1]){
    cylinder(paint,end,y+1.02,z+j*1.51,.112,1.88,.112)
    strip(0x9cadad,end,z+j*1.51,end+.52*s,z+j*1.51,y+.163,.084,.09)
   }
   box(paint,end,y+1.94,z,.105,.105,3.11)
   box(edge,end+s*.52,y+.16,z,.06,.09,3.06)
   deck(end+s*.26,z,.61,3.11,y,y+2)
  }
  for(const [u,v,len,yaw] of screens){
   const n=Math.round(len/3.8)
   for(let k=0;k<=n;k++){
    if(yaw&&(k===0||k===n))continue
    const offset=len*(k/n-.5)
    cylinder(0x3b5154,u+Math.cos(yaw)*offset,y+1.87,v-Math.sin(yaw)*offset,.092,3.74,.092)
   }
   for(const high of [.41,3.6])box(0x495e62,u,y+high,v,len,.073,.076,yaw)
   box(0x245859,u,y+.24,v,len,.47,.126,yaw)
   deck(u,v,len,.13,y,y+3.64,yaw)
  }
 }
 function tower({site,a,b,c,d}){
  // Each pair shares a courtyard. v is measured from the outside end towards it.
  const north=site==='wemade'||site==='hancom',sign=north?1:-1
  const at=v=>north?b+v:d-v
  const length={wemade:21,wemix:22,hancom:19,dtc:20}[site]
  const mid=at(length/2),front=43.2,rear=43
  border(a,mid-length/2,66.5,mid+length/2,front)
  border(66.5,b,c,d,rear)
  box(stone,77.7,rear+.046,at(6.4),21,.092,11.7)
  box(0x7f9196,77.9,rear+.05,at((d-b+12.6)*.5),21.25,.1,d-b-13)
  // Narrow transverse glazed strip separating terraces and services.
  unit(67.73,mid,rear,1.76,length-1.1,.29,'sky',0,0x445d62)
  unit(73.95,at(18.63),rear,10.24,10.6,2.69,'plant',0,0x9da9a9)
  unit(73.95,at(18.63),45.69,9.43,9.72,.29,'sky',0,site==='hancom'?0x65919f:0x253c41)
  for(let i=0;i<4;i++){
   const q=at(d-b-4.02-i*5.02)
   unit(84.6,q,rear,5.01,4.42,1.78,'fan',0,0x869496)
  }
  box(silver,81.04,rear+.203,at(d-b-12.2),.67,.404,20.84)
  unit(73.94,at(d-b-5.12),rear,11.43,7.74,1.38,'vent',0,0xb7bec0)
  if(site==='wemix'){
   pitch(53,mid,front)
   strip(slate,68.8,at(11),85.1,at(1.91),rear+.125,2.56,.05)
  }else{
   const han=site==='hancom'
   box(han?clay:stone,52.9,front+.046,mid,25.68,.092,length-1.13)
   if(han){
    for(let i=0;i<4;i++)strip(0xd6ad81,40.93+5*i,at(2),50.3+5*i,at(16),front+.113,.135,.034)
    // The outdoor spring and wildflowers were documented in 2012.
    // Their exact present-day footprint is not independently confirmed.
    for(const x of [42.3,62.45]){
     box(0xaba590,x,front+.27,mid,2.61,.36,13)
     box(0x443622,x,front+.457,mid,2.31,.036,12.7)
     deck(x,mid,2.61,13,front,front+.47)
    }
    const [x,y,z]=spring
    cylinder(0x68675f,x,y+.145,z,4.76,.29,3.52)
    for(let i=-1;i<=1;i++)deck(x,z+i*1.14,i?3.62:4.76,1.14,front,y+.38)
    unit(70.65,at(6.07),rear+.092,3.21,10.8,.24,'solar')
    unit(83.72,at(4.19),rear+.092,7.57,5.7,.79,'garden')
   }else{
    box(0x837963,47.79,front+.111,mid,13.67,.038,length-2.12)
    box(clay,57.12,front+.111,mid,4.83,.038,length-2.12)
    strip(slate,54.49,at(1.46),64.94,at(11.78),front+.149,2.88,.036)
    for(let i=0;i<3;i++)unit(64.47,at(3.69+5.82*i),front+.092,2.23,4.97,.74,'garden',0,0x556a44)
    if(site==='dtc'){
     cylinder(0xd1be9d,73.21,rear+.129,at(6.74),8.96,.077,8.96)
     arc(slate,73.21,at(6.74),rear+.185,3.67,Math.PI,Math.PI*1.49,.53,15)
     unit(83.64,at(4.65),rear+.092,10.25,7.18,.24,'sky',0,0xc1c4ae)
    }else{
     strip(slate,69.51,at(10.8),86.36,at(2.26),rear+.125,2.92,.05)
     unit(47.8,at(16.66),front+.13,13.3,3.16,.67,'garden',0,0x788350)
    }
   }
  }
 }
 // The north and south Smilegate wings are linked by a lower central roof.
 function campus({site,a,b,c,d}){
  const north=site==='smile',y=44.79,t=north?b:-853.5
  border(a,t,c,d,y)
  box(stone,a+10.89,y+.046,(t+d)/2,19,.092,22.15)
  box(0x786956,a+10.89,y+.128,north?t+11:d-8.32,18.64,.074,north?7.62:12)
  const garden=north?d-5.27:t+6.1
  for(let i=0;i<(north?3:2);i++)unit(a+6.2+i*(north?4.6:7.12),garden,y+.092,2.73,2.85,1.33,'garden',0,0x4c673f)
  if(north){
   unit(37.92,t+5.34,y,16.16,4.8,.69,'sky',0,0x2e5551)
   // Pale paving in a grid, with the planted squares clustered by the north edge.
   box(0x737e76,59.38,y+.055,-896.98,24.64,.11,21.72)
   for(let i=0;i<7;i++)for(let j=0;j<6;j++){
    const x=49.14+3.39*i,z=-905.79+j*3.54
    box(0xc3bca8,x,y+.147,z,2.58,.074,2.94)
   }
   for(const [x,h,z] of farm){
    box(0x83969c,x,h+.234,z,2.06,.468,1.56)
    box(0x382c22,x,h+.463,z,1.98,.03,1.48)
    deck(x,z,2.06,1.56,h,h+.5)
   }
   const [mx,my,mz]=mural
   box(0x536369,mx,my,mz,10.09,1.68,.159)
   deck(mx,mz,10.09,.18,y,my+.84)
   unit(77.93,-901.59,y,10.07,12.47,.39,'sky',0,0x826c4d)
   unit(69.31,-890.15,y,7.24,6.31,1.12,'vent')
   for(const x of [75.66,80.22])unit(x,-890.15,y,3.95,5.31,1.14,'fan')
  }else{
   box(0xa3aca9,68.51,y+.063,-839.98,30.81,.126,20.53)
   for(let i=0;i<3;i++){
    const x=60.45+8.54*i
    for(let j=0;j<3;j++)unit(x,-843.89+5.64*j,y+.126,6.16,5.11,1.97,'fan',0,0x778d8b)
    box(silver,x,45.12,-848.56,7.45,.4,.37)
    box(silver,x+3.63,45.12,-840.15,.38,.4,17.12)
   }
   for(let i=0;i<3;i++)unit(54.82,-837.78+2.27*i,y+.126,1.57,1.57,1.31,'tank')
   unit(69.28,-868.7,40.11,11.42,28.77,4.66,'plant',0,0x9ba3a1)
   unit(69.29,-869.98,44.77,7.63,3.94,.51,'sky')
   unit(69.29,-864.23,44.77,4.68,1.69,.71,'vent')
   for(let i=0;i<10;i++)box(0x71898d,61.67,40.24,-882.15+2.97*i,2.87,.26,2.26)
  }
 }
 function idis({a,b,c,d,h,x,z}){
  border(a,b,c,d,h)
  box(stone,x,h+.051,z,c-a-2.46,.102,d-b-2.46)
  unit(65.02,-801.74,h,17.91,8.93,2.68,'plant',0,0xabb7b6)
  unit(65.28,-793.43,h+.102,15.91,5.63,.43,'sky',0,0x253c42)
  for(let i=0;i<3;i++)unit(46.17+i*6.27,-808.63,h+.102,5.68,4.81,1.77,'fan')
  unit(49.08,-803.85,h+.102,11.73,2.87,1.26,'vent')
  // Rust-red curved paths radiate outwards around the central light well.
  const rust=0xa3523d
  strip(rust,44.72,-802.27,48.77,-782.31,h+.155,3.63,.09)
  strip(rust,48.12,-782.32,60.31,-787.86,h+.159,2.08,.09)
  arc(rust,64.99,-771.87,h+.184,16.57,-1.88,1.22,2.09,14)
  for(const u of [63.01,67.05])unit(u,-783.59,h+.102,2.79,3.91,.78,'garden',0,0x6e7a45)
  // A white open frame on the northeast terrace.
  for(let i=0;i<7;i++){
   const u=74.6+i*2.34
   box(edge,u,h+2.88,-806.44,.14,.18,11.15)
   if(i%3===0)for(const v of [-811.71,-801.16]){
    box(edge,u,h+1.44,v,.16,2.88,.16)
    deck(u,v,.16,.16,h,h+2.88)
   }
  }
  for(const v of [-811.71,-804.96,-801.16])box(edge,81.62,h+2.76,v,14.22,.15,.15)
 }
 for(const b of buildings){
  if(['wemade','wemix','hancom','dtc'].includes(b.site))tower(b)
  if(b.site==='smile'||b.site==='smileSouth')campus(b)
  if(b.site==='idis')idis(b)
 }
}
