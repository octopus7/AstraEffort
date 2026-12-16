// Each reusable fixture is a unit-sized arrangement of shared box/cylinder
// geometry. Instance colors vary without creating textures or materials.
const trim=0xbfc8c9,ink=0x263842,steel=0x778890,white=0xf7f1d9
const colors={plant:0xa1a9ab,vent:0x8a9da1,fan:0xb5bdbf,sky:0x497885,
 solar:0x274561,garden:0x54774b,tank:0xa3b2b3,pad:0x506e66}
const templates={}
for(const kind of Object.keys(colors)){
 const parts=templates[kind]=[]
 const add=(tint,x,y,z,w,h,d,round=false)=>parts.push({tint,x,y,z,w,h,d,round})
 const center=(t,y,w,h,d,cyl=false)=>add(t,0,y,0,w,h,d,cyl)
 // null denotes the tintable body. The remaining accents stay consistent.
 if(kind==='plant'||kind==='vent'||kind==='fan'){
  center(ink,.055,1,.11,1)
  center(null,.48,.968,.82,.968)
  center(kind==='fan'?null:trim,.91,1,.055,1)
  for(const side of [-1,1]){
   const z=side*.487
   add(ink,-.142,.52,z,.51,.46,.012)
   for(let k=0;k<5;k++)add(steel,-.142,.331+k*.092,z*1.015,.48,.029,.022)
   if(kind==='plant'){
    add(steel,.286,.414,z,.202,.625,.017)
    add(ink,.286,.4,z*1.02,.179,.603,.015)
    add(trim,.25,.4,z*1.042,.023,.027,.013)
   }
  }
  if(kind==='fan'){
   center(steel,.944,.78,.081,.78,true)
   center(ink,.984,.705,.024,.705,true)
   center(trim,.995,.17,.02,.17,true)
   for(let k=-2;k<=2;k++)add(steel,0,.999,.117*k,.64-Math.abs(k)*.085,.01,.016)
  }else{
   center(steel,.947,.958,.045,.945)
   center(null,.971,.925,.034,.916)
  }
 }else if(kind==='sky'||kind==='solar'){
  center(steel,.4,.975,.8,.97)
  center(null,.883,1,.176,1)
  for(let k=0;k<5;k++)add(trim,k*.248-.496,.976,0,.01,.047,1)
  for(const side of [-.493,0,.493])add(trim,0,.976,side,1,.047,.013)
 }else if(kind==='garden'){
  center(0xa8a493,.205,1,.41,1)
  center(0x334635,.425,.956,.09,.926)
  center(null,.723,.915,.523,.9)
  for(const k of [-1,0,1])add(null,.288*k,.857,.06*k,.34,.291,.71,true)
 }else if(kind==='tank'){
  center(null,.51,.96,.93,.96,true)
  for(const k of [.081,.5,.939])center(steel,k,1,.065,1,true)
  center(ink,.98,.29,.04,.29,true)
 }else if(kind==='pad'){
  center(ink,.24,1,.48,1,true)
  center(white,.57,.97,.18,.97,true)
  center(null,.731,.89,.196,.89,true)
  for(const k of [-1,1])add(white,.138*k,.9,0,.069,.18,.421)
  center(white,.9,.231,.18,.065)
 }
}

export function roofKit(buildings,register){
 const pieces=[]
 const box=(...args)=>pieces.push([false,args])
 const cylinder=(...args)=>pieces.push([true,args])
 function deck(x,z,w,d,base,top,yaw=0){
  const a=Math.cos(yaw),b=Math.sin(yaw)
  const p=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([i,j])=>
   [x+(a*w*i+b*d*j)*.5,z+(a*d*j-b*w*i)*.5])
  register(p,top,base)
 }
 function unit(x,z,base,w,d,h,kind='plant',yaw=0,tint=colors[kind]){
  const a=Math.cos(yaw),b=Math.sin(yaw)
  for(const q of templates[kind]){
   const u=q.x*w,v=q.z*d
   const push=q.round?cylinder:box
   push(q.tint??tint,x+a*u+b*v,base+h*q.y,z+a*v-b*u,q.w*w,q.h*h,q.d*d,yaw)
  }
  if(h>.3)deck(x,z,w,d,base,base+h,yaw)
 }
 return {buildings,box,cylinder,detail:box,deck,unit,pieces}
}
