// North is -Z. Proportions follow the public aerial views. Raised surfaces are
// fitted to the simplified facades; the equipment heights are visual estimates.
export function riverRoofs({buildings,box,cylinder,unit,deck}){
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
  const y=h+.215
  trim(x,(b+1.11+d)/2,y,c-a-.32,d-b-1.45)
  // Upper volume projects beyond the long north facade.
  const nx=c-6.5,nz=b-.51
  deck(nx,nz,13,3.24,h-.35,h)
  box(edge,nx,h+.12,b-2.04,13,.24,.18)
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
  // Fill the gap between the existing inset roof and the rolled gold skin.
  const color=0x635748
  box(color,x,h-.15,(b+7+d)/2,c-a-.04,.3,d-b-7-.04)
  for(let j=0;j<14;j++){
   const t=(j+.5)*.5
   const left=t>4?a:a+4-Math.sqrt(16-(4-t)**2)
   const right=c-7+Math.sqrt(49-(7-t)**2)
   box(color,(left+right)/2,h-.15,b+t,right-left-.04,.3,.5)
  }
  box(0x92866a,-7.7,h+.026,-645.7,18.38,.052,40.1)
  unit(-11.4,-671.4,h,10,8.38,3.39,'plant',0,0x9d9c8c)
  unit(-8.5,-673.8,h+3.39,5.1,2.88,.86,'vent',0,0x777f7d)
  unit(-2.84,-672.6,h,3.24,4.91,2.66,'fan',0,0xc0c7be)
  unit(5.2,-671.4,h,3.63,3.14,1.48,'vent')
  unit(-7.32,-621.42,h,5.46,10.25,3.26,'plant',0,0xc7b491)
  unit(-8.66,-624.29,h+3.26,1.91,2.83,.69,'vent')
  box(0xa7956d,1.46,h+.85,-655.37,13.6,1.7,30.7)
  deck(1.46,-655.37,13.6,30.7,h,h+1.7)
  box(0x97775a,1.46,h+1.73,-655.37,11.52,.06,28.92)
  for(let i=0;i<16;i++)box(0x826755,1.46,h+1.77,-668.55+1.69*i,11.34,.025,.062)
  unit(1.7,-643.24,h+1.76,10,2.84,.67,'garden',0,0x658249)
  unit(6.12,-657.8,h+1.76,1.55,21.6,.64,'garden',0,0x687848)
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
  // Branches meet at the southwest corner of the raised garden.
  const grass=0x546840,turf=0x367c60,earth=0xa2674b
  box(grass,-149.35,h+.02,-1098.96,40.5,.04,24.86)
  box(grass,-159.95,h+.02,-1117.32,20.3,.04,11.72)
  box(grass,-115.12,h+.02,-1083.33,28.6,.04,55.3)
  function loop(x,z,w,d){
   cylinder(earth,x,h+.088,z,w,.089,d)
   cylinder(turf,x,h+.14,z,w-2.7,.066,d-2.7)
  }
  loop(-154.25,-1095.68,19.27,15.61)
  loop(-143.93,-1094.58,11.7,10.8)
  loop(-114.55,-1068.21,16.4,14.7)
  const walk=[[-145,-1094.6],[-131,-1094.9],[-124,-1096.9],[-115,-1097.7],[-109,-1095.5],
   [-105,-1090.6],[-105.47,-1085.3],[-108.3,-1079.65],[-108.81,-1072.42]]
  for(let i=1;i<walk.length;i++){
   const [x,z]=walk[i-1],[u,v]=walk[i]
   box(earth,(x+u)/2,h+.062,(z+v)/2,Math.hypot(u-x,v-z)+.74,.04,2.17,-Math.atan2(v-z,u-x))
   cylinder(earth,u,h+.061,v,2.22,.036,2.22)
  }
  box(0xb79060,-114.1,h+.196,-1075.9,8.72,.058,6.28)
  unit(-124.78,-1105.5,h+.04,10.7,7.89,2.45,'plant',0,stone)
  unit(-124.78,-1103.29,h+2.49,8.5,2.97,.43,'sky',0,0x397867)
  unit(-156.27,-1120.2,h+.04,6.5,4.5,1.67,'fan')
  unit(-124.47,-1090.2,h+.04,4.88,5.69,1.59,'sky',0,0x427865)
  for(const [x,z,w,d] of [[-163,-1109,8.48,3.18],[-153,-1110,9,2.7],[-133.7,-1104.3,3.2,10.22],
    [-116,-1087.21,2.65,12.12],[-104.21,-1063,2.17,10],[-125.66,-1078.66,4,4.86],[-128,-1066,2.2,16]]){
   unit(x,z,h+.04,w,d,.75,'garden',0,0x3d693f)
  }
  for(const z of [-1084,-1072,-1064]){
   box(0xc5b795,-124.4,h+.36,z,3.42,.14,.87)
   for(const x of [-125.66,-123.14])box(stone,x,h+.16,z,.26,.32,.71)
  }
 }
 const layouts={hotel,pangyoTower:tower,square,hanwha:campus}
 for(const b of buildings)layouts[b.site]?.(b)
}
