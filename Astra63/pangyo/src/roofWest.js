import {ncRoof} from './officePlan.js'

// The roof plans below use metres from the north-west corner of each
// footprint. Heights and the function of small fixtures are visual estimates.
const cream=0xd0cbbd,silver=0xbfc8ca,wood=0x976747,ink=0x35464f
const pi=Math.PI
function local({unit,box,cylinder,deck},{a,b,c,d},y){
 const part=(kind,x,z,w,l,h,base=0,yaw=0,color)=>
  unit(a+x,b+z,y+base,w,l,h,kind,yaw,color)
 const bar=(color,x,z,w,l,h,base=0,yaw=0)=>
  box(color,a+x,y+base+h/2,b+z,w,h,l,yaw)
 const solid=(color,x,z,w,l,h,base=0,yaw=0)=>{
  bar(color,x,z,w,l,h,base,yaw)
  deck(a+x,b+z,w,l,y+base,y+base+h,yaw)
 }
 const post=(color,x,z,r,h,base=0)=>cylinder(color,a+x,y+base+h/2,b+z,r,h,r)
 const beam=(color,x,z,u,v,w,h,base)=>
  bar(color,(x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),w,h,base,-Math.atan2(v-z,u-x))
 function edge(inset,depth){
  const w=c-a
  for(const side of [inset,w-inset])bar(silver,side,depth/2,.27,depth-2*inset,.26)
  for(const side of [inset,depth-inset])bar(silver,w/2,side,w-2*inset,.27,.26)
 }
 function bench(x,z,w){
  for(const k of [-1,1])bar(ink,x+k*(w/2-.32),z,.16,.56,.35)
  solid(wood,x,z,w,.64,.12,.35)
  bar(0xc5a07b,x,z,w,.04,.02,.47)
 }
 const fence=(x,z,w,yaw)=>deck(a+x,b+z,w,.06,y+.16,y+3.56,yaw)
 return {part,bar,post,solid,beam,edge,bench,fence}
}

// https://kko.to/zQlVq22Aoz — The white diagonal frame spans the western
// portion. Parallel dark arrays flank the larger pale structure to the east.
function nc({part,bar,solid,beam,edge,bench},{a,b,c,d}){
 // Close only the two uncovered corners above the offset glazed wings.
 solid(cream,102.75,14.75,16.5,29.5,.5,-.5)
 solid(cream,8.25,35,16.5,11,.5,-.5)
 edge(.18,40.5)
 for(const [l,t,r,s] of ncRoof(a+.65,b+.6,c-.65,d-.6)){
  bar(0x918d7c,(l+r)*.5-a,(t+s)*.5-b,r-l,s-t,.055)
 }
 part('plant',9.2,8.3,17.4,15.6,4.85,0,0,cream)
 part('plant',12.1,21.8,11.6,11.1,4.85,0,0,cream)
 part('vent',10.5,13.6,3.3,1.8,1.05,4.85)
 for(const x of [7.9,10.8,13.7])part('vent',x,25.5,2.3,3.4,.8,4.85)
 for(const z of [18.6,25.6,32.6])part('solar',4.1,z,4.2,6.1,1.1)
 for(const x of [24.8,32.2])part('solar',x,4.4,6.9,4.8,2.55)
 for(const z of [11.6,18.8,26])part('vent',22.4,z,4.3,6.3,2.4)
 // High beams are also traversable. Leave the passages below open.
 for(const [x,z] of [[18.7,1.6],[38.6,1.6],[18.7,26.8],[38.6,26.8],
   [17,38.9],[38.6,38.9],[28.4,14.1],[28.4,26.8]]){
  solid(silver,x,z,.37,.37,4.73)
 }
 for(const [x,z,u,v] of [
  [18.7,1.6,28.4,14.1],[38.6,1.6,28.4,14.1],[18.7,14.1,38.6,14.1],
  [28.4,14.1,28.4,26.8],[18.7,18.2,28.4,26.8],[18.7,26.8,38.6,26.8],
  [17,38.9,28.4,26.8],[38.6,38.9,28.4,26.8]
 ]){
  solid(0xe0e3da,(x+u)/2,(z+v)/2,Math.hypot(u-x,v-z)+.22,.52,.56,4.54,-Math.atan2(v-z,u-x))
 }
 // Central planted court, warm paving and the south-facing terrace.
 bar(0xb4a78a,54.3,7.9,25.3,11,.065,.055)
 // The sky garden is an open, sunken court inside the top-floor library.
 // The surrounding roof edges already stop the walker at the glass.
 solid(0x847566,48.8,20.2,27.9,20.9,.32,-5.32)
 for(const [x,z,w,l] of ncBeds){
  solid(0xb6afa2,x,z,w,l,.37,-5)
  bar(0x423e31,x,z,w-.18,l-.18,.041,-4.63)
 }
 for(const x of [41.85,55.75]){
  for(const z of [16.13,24.27])solid(wood,x,z,2.56,.54,.17,-4.71)
 }
 for(const side of [-1,1]){
  bar(silver,48.8+side*10.04,20.2,.18,13.26,.19,.055)
  bar(silver,48.8,20.2+side*6.54,19.9,.18,.19,.055)
  part('garden',54.3+side*13.6,8.2,1.67,11.1,.68)
 }
 for(let i=0;i<5;i++)bar(0x958d76,43.3+i*5.26,7.9,.05,10.9,.014,.12)
 for(const x of [46.3,53.7,62.8])part('sky',x,33.7,3.48,7.1,1.07,0,x===53.7?-.44:0)
 for(const z of [15.9,20.2,24.5])bench(62.2,z,2.4)
 beam(silver,40.8,28,66,28,.13,.07,.08)
 // The central east plant has two banks of panels, four to each side.
 bar(0x56666a,90.4,20.25,39.4,38.4,.13)
 part('plant',79.4,20.3,16.35,15.84,4.9,.13,0,0xb6b9ad)
 for(const z of [5,35.5])for(let i=0;i<4;i++)part('solar',78.2+i*9.14,z,7.84,5.23,1.88,.13)
 for(const x of [92.1,95.6,99.1,102.6]){
  part('vent',x,20.4,2.6,15.45,2.32,.13)
  for(let i=0;i<10;i++)bar(ink,x,13.6+1.49*i,2.21,.19,.1,2.45)
 }
 for(const z of [15.9,23.7])part('fan',107.2,z,3.3,3.3,1.9,.13)
}
export const ncBeds=[
 [48.8,15.14,16.45,1.24],[48.8,25.26,16.45,1.24],
 [42.9,20.2,2.64,5.17],[54.7,20.2,2.64,5.17]
]

// https://kko.to/bhP2HIMWut — open, paved centre and a narrower equipment
// strip on the east edge, with three groups of three circular fans.
function neowiz({part,bar,edge,bench,solid}){
 edge(.79,46.5)
 bar(0x87908d,32.25,23.25,62.5,44.5,.056)
 bar(0xbdb9aa,22.4,28,25.4,21.8,.05,.056)
 for(let i=0;i<9;i++)bar(0x95978f,22.4,18+i*2.5,25.3,.035,.019,.106)
 for(let i=0;i<8;i++)bar(0x95978f,11.9+3*i,28,.035,21.7,.015,.106)
 for(const z of [4.55,41.36])bar(0x9f825e,18.7,z,31.9,4.91,.11,.056)
 for(let i=0;i<3;i++)part('garden',20.05+5.2*i,11.26,5.2,6.38,.8+.09*i,.106,0,i===1?0x617d4a:0x547044)
 for(const x of [6.8,33.8]){
  for(const z of [25,31.3,37.6]){
   part('garden',x,z,5,1.5,.65,.12)
   bench(x,z-1.17,4.77)
  }
 }
 for(const x of [12.4,21.2,30])part('garden',x,1.94,8.73,1.34,.54)
 part('plant',7.2,14.7,7.6,10,4.48,0,0,cream)
 part('plant',48.1,15.7,9.6,9.3,4.48,0,0,cream)
 for(const [x,z] of [[7.8,12.98],[46.1,13.85]])part('vent',x,z,2.6,2,.91,4.48)
 part('solar',2.21,15,1.98,10.5,1.46)
 part('solar',13.3,13.5,3.5,11.5,1.46)
 part('solar',47.6,6.05,10.5,9.2,1.48)
 part('solar',50.2,37.95,4.53,10.7,1.48)
 part('sky',44.36,26.98,16.86,11.4,3.42,0,0,0x688d94)
 bar(0xaf8e64,42.1,38.04,11.34,10.32,.09,.056)
 bar(ink,58.1,23.25,9.8,43.9,.18)
 for(const x of [56.22,60.27])part('vent',x,7.5,3.45,8.51,2.3,.18)
 for(let i=0;i<3;i++){
  const z=15.37+i*9.82
  solid(0xafbbbe,58.5,z+2.7,5.86,9.4,.36,.18)
  for(let j=0;j<3;j++)part('fan',58.5,z+j*2.86,3.08,2.77,2.16,.54)
 }
}

// Half court on the north-west side of the Nexon garden. The lines follow
// the court rotation and the hoop is a small segmented ring above the paint.
export const courtAngle=.105
export function courtPoint(u,v){
 const s=Math.sin(courtAngle),c=Math.cos(courtAngle)
 return [11.71+c*u+s*v,11.41+c*v-s*u]
}
function court({bar,solid,beam,post,fence}){
 const a=courtAngle,at=courtPoint
 function line(x,z,u,v){
  beam(0xe1e6d4,...at(x,z),...at(u,v),.094,.024,.184)
 }
 bar(0x276856,...at(0,0),15.18,14.3,.18,0,a)
 bar(0x397c65,...at(-3.75,0),5.35,4.7,.02,.161,a)
 for(const k of [-1,1]){
  line(-6.55,k*6.46,6.55,k*6.46)
  line(k*6.55,-6.46,k*6.55,6.46)
  line(-6.55,k*2.36,-1.18,k*2.36)
 }
 line(-1.18,-2.36,-1.18,2.36)
 for(const [cx,r] of [[-5.03,6.24],[-1.18,1.69]]){
  for(let i=-8;i<8;i++){
   const arc=k=>[cx+r*Math.cos(pi*k/16),r*Math.sin(pi*k/16)]
   line(...arc(i),...arc(i+1))
  }
 }
 solid(ink,...at(-7,0),.27,.27,3.62,.18,a)
 bar(silver,...at(-6.29,0),1.47,.115,.13,3.5,a)
 bar(cream,...at(-5.52,0),.09,1.84,1.12,3.07,a)
 bar(0x984b36,...at(-5.454,0),.05,.66,.42,3.27,a)
 for(let i=0;i<12;i++){
  const t=pi*i/6
  bar(0xdd6d39,...at(-5.195+.243*Math.cos(t),.243*Math.sin(t)),.043,.139,.052,3.23,a-t)
 }
 // The east sideline stays open. The top rails of the other three sides
 // carry collision all the way to the court so a runner can vault them.
 for(const [u,v,w,yaw] of courtSides){
  bar(silver,...at(u,v),w,.062,.065,3.495,yaw)
  fence(...at(u,v),w,yaw)
  bar(silver,...at(u,v),w,.058,.061,1.68,yaw)
  for(let i=-2;i<=2;i++)post(ink,...at(u+(v?i*w/4:0),v+(v?0:i*w/4)),.082,3.4,.18)
 }
}
export const courtSides=[[0,-7.05,14.83,courtAngle],[-7.41,0,14.1,courtAngle+pi/2],[0,7.05,14.83,courtAngle]]

// https://kko.to/AwxNFoK5S_ and Nexon's 2022 report, p.41. The pale
// cores and three paired coolers sit between two differently used terraces.
function nexon(roof){
 const {part,bar,edge,bench,beam,solid}=roof
 edge(.23,41.87)
 // A continuous perimeter track around both terraces.
 bar(0x484f53,53.5,20.94,106.2,41,.06)
 bar(0x74775c,53.5,20.94,101.64,36.48,.035,.06)
 court(roof)
 bar(0x916548,15.5,25.71,18.42,12.34,.028,.095,.131)
 for(let i=0;i<10;i++)bar(0xaa805e,14.84+i*.143,20.72+1.086*i,18.3,.059,.02,.123,.131)
 for(const x of [12.4,19.6,26.8])part('garden',x,35.7,7,3.12,.79)
 for(const x of [23.9,30.3,76.7])part('garden',x,6.12,5.1,5.16,.82)
 // Broad, angular red-brown deck at the east end.
 bar(0x975338,90.2,18.58,19.32,22.7,.04,.095,-.34)
 bar(0x935137,87.16,28.66,12.3,15.8,.037,.13,-.72)
 beam(0xb37557,84.91,7.22,98.48,12.19,.14,.028,.145)
 beam(0xb37557,98.48,12.19,99.75,22.87,.14,.028,.145)
 beam(0xb37557,99.75,22.87,85.2,36,.14,.028,.171)
 for(const x of [85.8,92.7])bench(x,14.55,4.28)
 bar(0x445453,53.5,15.86,46.7,19.88,.22)
 for(const x of [35.29,53.5,71.71]){
  part('plant',x,19.14,x===53.5?12.68:8.92,8.31,4.39,.22,0,0xd0cec1)
  part('vent',x-1.9,17.75,2.17,1.5,.84,4.61)
 }
 for(const x of [42.6,53.5,64.4]){
  solid(0xa3aaa5,x,9.57,9.41,6.22,.29,.22)
  for(const k of [-1,1])part('fan',x+k*2.05,9.57,4,4.49,3.99,.51)
 }
 part('sky',44.6,32.4,10.51,10.77,3,0,0,0x8d9fa2)
 for(let i=0;i<9;i++){
  const x=53.85+i*2.13
  solid(wood,x,35.81,1.26,4.7,.4,.095,.325)
  bar(0x46372c,x,35.81,1.13,4.57,.015,.495,.325)
 }
}

export function westRoofs(kit){
 for(const building of kit.buildings){
  switch(building.site){
  case 'nc':nc(local(kit,building,51.15),building);break
  case 'neowiz':neowiz(local(kit,building,42));break
  case 'nexon':nexon(local(kit,building,42.6));break
  }
 }
}
