// North is -Z. Proportions follow the public aerial views. Raised surfaces are
// fitted to the simplified facades; the equipment heights are visual estimates.
import {gardenFixtures} from './gardenPlan.js'

// The hotel has a separate dining terrace, well below its roof. The mapped
// facade curves north toward the stream here. Dimensions are estimates.
export const momo={level:28.4,left:-90.8,right:-52,edge:-327.75,wall:-324.16,
 tables:Array.from({length:8},(_,i)=>-58.9-i*3.55),row:-326.53}
export const chapel={x:1.46,front:-643.18,porch:-640.43,west:-5.34,east:8.26,
 back:-666.93,end:-662.9,path:-11.84,hedge:-19.42}

export function riverRoofs({buildings,box,unit,deck}){
 const edge=0xb6bdba,stone=0x959b96,silver=0xb4bebd
 function trim(x,z,y,w,d,color=edge){
  for(const sign of [-1,1]){
   box(color,x,y+.125,z+sign*d*.5,w+.15,.25,.16)
   box(color,x+sign*w*.5,y+.125,z,.16,.25,d)
  }
 }
 // Courtyard and Pangyo Tower, viewed together from above the river.
 // https://kko.to/ZU1oZXpZDI
 function hotel({a,b,c,d,h,x}){
  const {level,left,right,edge:rail,wall,tables,row}=momo
  const mid=(left+right)/2,len=right-left
  box(0x798693,mid,level-.18,(rail+b+1.22)*.5,len,.36,b+1.22-rail)
  deck(mid,(rail+b+1.22)*.5,len,b+1.22-rail,level-.36,level)
  deck(mid,(wall+b+1.22)*.5,len,b+1.22-wall,level,level+3.95)
  deck(mid,rail+.06,len,.12,level,level+1.16)
  for(const u of [left+.06,right-.06])deck(u,(wall+rail)*.5,.12,wall-rail,level,level+1.16)
  for(const u of tables)deck(u,row,2.33,1.2,level,level+.76)
  deck(left+1.62,wall-1.16,3.24,2.32,level+2.83,level+2.94)
  const y=h+.215
  trim(x,(b+1.11+d)/2,y,c-a-.32,d-b-1.45)
  // Upper volume projects beyond the long north facade.
  const nx=c-6.5,nz=b-.51
  deck(nx,nz,13,3.24,h-.35,h)
  box(edge,nx,h+.12,b-2.04,13,.24,.18)
  // The 23 m south bay rolls out above the podium. Keep the landing on
  // the same level as the main roof, and let a player pass underneath.
  const sx=c-11.5
  box(edge,sx,h,d+1.005,23,.43,2.01)
  deck(sx,d+1.005,23,2.01,h-.215,y)
  for(const [lo,hi,out] of [[30,32,.35],[32,34,1.36],[34,36,1.88],[36,h-.21,2.01]]){
   deck(sx,d+out/2,23,out,lo,hi)
  }
  box(edge,sx,y+.125,d+1.96,23,.25,.16)
  for(const u of [c-23,c])box(edge,u,y+.125,d+.96,.16,.25,2.08)
  unit(-70,-303.7,y,27.4,10.4,3.35,'plant',0,0x6d9f8d)
  box(0x4d8474,-70,y+3.32,-303.7,25.35,.07,9.48)
  for(const [u,v] of [[-72,-305.3],[-61,-301.6]])box(silver,u,y+3.41,v,1.22,.13,1.02)
  // Two banks of three-bay panel groups on either side of the service aisle.
  for(const x of [-89.3,-79.3,-63.6,-53.45,-44.5]){
   const w=x===-44.5?6.1:8.8
   unit(x,-294.1,y,w,4.3,1.67,'sky',0,0x5f777f)
   box(0xc7d1c8,x,y+.77,-290.65,w,1.54,2.57)
   deck(x,-290.65,w,2.57,y,y+1.54)
   for(const i of [-1,1])box(0x6f8284,x+i*w/6,y+1.56,-290.65,.09,.05,2.5)
  }
  for(const z of [-310.2,-301.3])unit(-44.7,z,y,5,4.4,2.65,'vent',0,0xd2d4bc)
  for(const x of [-94.7,-92.1])unit(x,-316.46,y,2.4,2.7,1.47,'fan',0,silver)
  unit(-91.38,-309.46,y,8.44,3.65,2.15,'vent',0,stone)
  unit(-91.8,-300.8,y,6.1,3.81,1.85,'vent',0,silver)
  for(let i=0;i<6;i++)unit(-81+i*5.24,-311.3,y,3.34,2.17,1.65,'vent',0,i%2?silver:stone)
  box(silver,-68.7,y+.15,-313.49,39.1,.3,.77)
  box(0x9b9581,-69,y+.019,-318.7,39,.033,4.62)
 }
 function tower({a,d,h}){
  // Keep circulation around the existing raised north-south service strip.
  const x=(a+4+1.16-3)/2,y=h+2.475
  trim((a+1.16)/2,(-353+d)/2,h+.19,1.16-a,d+353)
  unit(x,-346.6,y,6.9,4,1.96,'plant',0,0xc3c1ad)
  unit(x,-334.4,y,7.21,14.9,.28,'sky',0,0x253c42)
  for(const z of [-324.3,-320.8])unit(x,z,y,3.8,3.34,1.83,'fan',0,silver)
  unit(-.35,-333.2,h+.19,2.44,12.71,1.38,'vent',0,0x9da59e)
  unit(-10.74,-349.8,h+.19,2,3.27,.61,'garden')
 }
 // W Square: high east terrace, small south core, rounded north perimeter.
 // https://kko.to/RXHU29PdoP
 function square({a,b,c,d,h,x}){
  // Entrance canopies and pale side reveals above the open colonnades.
  const bay=d-16
  deck(a-1.72,bay,3.59,11.84,4.92,5.3)
  deck(c+1.13,bay,2.44,11.62,4.92,5.24)
  for(const s of [-1,1]){
   deck(a-.58,bay+s*4.06,1.22,.34,5.1,18.46)
   deck(c+.55,bay+s*4.18,1.13,.28,5.1,18.59)
  }
  deck(a-.58,bay,1.22,8.47,18.285,18.635)
  deck(c+.55,bay,1.13,8.64,18.435,18.745)
  // Fill the gap between the existing inset roof and the rolled gold skin.
  const color=0x635748
  box(color,x,h-.15,(b+7+d)/2,c-a-.04,.3,d-b-7-.04)
  for(let j=0;j<14;j++){
   const t=(j+.5)*.5
   const left=t>4?a:a+4-Math.sqrt(16-(4-t)**2)
   const right=c-7+Math.sqrt(49-(7-t)**2)
   box(color,(left+right)/2,h-.15,b+t,right-left-.04,.3,.5)
  }
  unit(-11.4,-671.4,h,10,8.38,3.39,'plant',0,0x9d9c8c)
  unit(-8.5,-673.8,h+3.39,5.1,2.88,.86,'vent',0,0x777f7d)
  unit(-2.84,-672.6,h,3.24,4.91,2.66,'fan',0,0xc0c7be)
  unit(5.2,-671.4,h,3.63,3.14,1.48,'vent')
  unit(-7.32,-621.42,h,5.46,10.25,3.26,'plant',0,0xc7b491)
  unit(-8.66,-624.29,h+3.26,1.91,2.83,.69,'vent')
  const {x:cx,front,porch,west,east,back,end,hedge}=chapel
  function mass(x1,z1,x2,z2,top,color){
   const u=(x1+x2)/2,v=(z1+z2)/2
   box(color,u,h+top*.5,v,x2-x1,top,z2-z1)
   deck(u,v,x2-x1,z2-z1,h,h+top)
  }
  // Recess the west loggia between two projecting stone bays.
  mass(west+1.87,back,east,front,7.16,0xb78f58)
  mass(west,back,west+1.87,end,7.16,0xb78f58)
  mass(west,-646.51,west+1.87,front,7.16,0xb78f58)
  mass(-20.86,back,west,end,6.03,0xbfa277)
  mass(hedge-.72,end,hedge+.72,-632.22,.55,0xcbae7f)
  deck(-20.68,(end-632.22)/2,.5,-632.22-end,h,h+5.44)
  deck(west+.76,(end-646.51)*.5,1.55,-646.51-end,h,h+7.16)
  deck(cx,(front+porch)/2,7.16,porch-front,h+5.7,h+7.16)
  for(const side of [-1,1])deck(cx+side*2.9,porch-.61,.7,.7,h,h+7.16)
  for(const u of [-17.9,-7.3])deck(u,end+1,.6,.6,h,h+6.03)
  deck(-16.38,-660.2,.48,.48,h,h+2.7)
  for(const u of [-9.46,-16.98])deck(u,-661.81,1.46,.813,h,h+1.66)
  for(let j=0;j<4;j++)deck(cx,porch+.94-j*.31,5.19,.31,h,h+.14*(j+1))
  deck(cx,(front+porch)/2,7.16,porch-front+.26,h,h+.56)
  box(0xb9a084,a+.76,h+.18,-640.45,.29,.36,62.1)
  box(0xb9a084,c-.76,h+.18,-638.25,.29,.36,59.3)
 }
 // Hanwha Pangyo R&D campus: blue modules on the west wing, connected
 // ochre paths and two green courts on the upper garden. https://kko.to/wIfCvaU3QV
 function campus({h}){
  box(0xa9a793,-181.1,h+.017,-1085.52,22.29,.034,60.37)
  for(const z of [-1113.55,-1110.34])unit(-184.13,z,h+.034,12.64,2.86,.91,'solar',0,0x254864)
  for(let i=0;i<5;i++)unit(-172.95,-1082.6+i*6.15,h+.034,6.25,3.92,.89,'solar',0,0x355877)
  unit(-185.08,-1079,h+.034,4.71,28.3,2.26,'vent',0,0x9aa79f)
  unit(-185.51,-1059.65,h+.034,5.3,6.7,1.8,'plant',0,silver)
  box(silver,-180.08,h+.184,-1089.33,.93,.3,25.9)
  box(silver,-176.75,h+.184,-1101.9,7.1,.3,.9)
  gardenFixtures({box,deck},h)
  unit(-124.78,-1105.5,h+.04,10.7,7.89,2.45,'plant',0,stone)
  unit(-124.78,-1103.29,h+2.49,8.5,2.97,.43,'sky',0,0x397867)
  unit(-156.27,-1120.2,h+.04,6.5,4.5,1.67,'fan')
  unit(-126.42,-1090.2,h+.04,4.25,5.69,1.59,'sky',0,0x427865)
 }
 const layouts={hotel,pangyoTower:tower,square,hanwha:campus}
 for(const b of buildings)layouts[b.site]?.(b)
}
