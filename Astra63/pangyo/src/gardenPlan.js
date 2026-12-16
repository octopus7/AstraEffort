// https://kko.to/wIfCvaU3QV · plan traced by eye onto the simplified roof.
// Tree species, seating, trellis and heights are interpretive details.
// The entrance canopy and planted island are visible from the upper loop.
export const entrance={x:-148.75,z:-1072.35,r:8.08,h:5.84,islandZ:-1057.6}
export const posts=[-1,1].flatMap(side=>[-2.84,2.84].map(d=>[entrance.x+5.86*side,entrance.z+d]))
export function circlePlan(x,z,r){
 return Array.from({length:48},(_,i)=>[x+r*Math.cos(i*Math.PI/24),z+r*Math.sin(i*Math.PI/24)]).flat()
}
export const terraces=[[-114.1,-1075.7,8.65,6.05],[-134.44,-1090.4,6.64,5.7]]
export const benches=[
 [-126.5,-1084,Math.PI/2],[-126.5,-1076,Math.PI/2],[-126.5,-1070,Math.PI/2],[-126.5,-1064,Math.PI/2],
 [-116.9,-1067.7,.22],[-112.5,-1067.8,-.17],[-136.4,-1090,Math.PI/2,.13],
 [-116.75,-1086,-Math.PI/2,.1],[-113.26,-1086,Math.PI/2,.1],[-154,-1099,.13]
]
export const groves=[
 [-167,-1104,1.65,4.5],[-159.6,-1106,1.78,3.35],[-151.3,-1106.84,2,4.1],[-144.5,-1104.16,1.4,3.2],
 [-149.4,-1093.8,1.25,3.5],[-157,-1096.7,1.65,3.75],[-156,-1095.7,1.25,2.95],
 [-164.6,-1088.5,1.46,3.2],[-137.7,-1100.5,1.6,3.7],[-130.74,-1088.4,1.39,3.84],
 [-116.1,-1105.2,2.1,4.6],[-108.9,-1103.2,1.84,4.3],[-103,-1099.6,1.56,4.02],
 [-118.54,-1091.8,1.57,3.8],[-112,-1092.6,1.72,3.55],[-109.16,-1090,1.4,3.75],
 [-109.65,-1084,1.45,3.34],[-117.8,-1081.5,1.7,4],[-102.6,-1080.6,1.64,3.56],
 [-128,-1082.7,1.13,3.66],[-127.46,-1071.9,1.4,3.37],[-102.9,-1072.85,1.4,3.4],
 [-103.84,-1061.5,1.6,3.92],[-107.3,-1058,1.7,4.5],[-113.1,-1057.5,1.48,3.94],
 [-122.4,-1058.26,1.54,4.3],[-127.92,-1061,1.54,3.65],[-118.13,-1066,1.32,3.4]
]
export const bollards=[[-164.75,-1098],[-162,-1090],[-153.5,-1086.94],[-140.65,-1088.04],
 [-143,-1101.72],[-137.88,-1096.65],[-131.38,-1096.72],[-122,-1098.78],[-111,-1098.4],
 [-103.4,-1091.6],[-104.09,-1084.2],[-106.06,-1078.3],[-105.75,-1065],
 [-114,-1059.85],[-123.75,-1066],[-123.1,-1073.55],[-124.5,-1085]]
export const canopy={x:-115,z:-1086.94,w:3.26,d:10.42}
// The paths share their outlines with the exclusion mask for planting.
// X increases to the east, Z to the south. The west wing is the solar roof.
export function tracePaths(track){
 track.moveTo(-138.6,-1094.6)
 track.bezierCurveTo(-138,-1102,-148,-1099,-150,-1102)
 track.bezierCurveTo(-156,-1106,-163.8,-1101.7,-163.8,-1095.7)
 track.bezierCurveTo(-163.8,-1089.5,-158,-1087.1,-151.5,-1088.8)
 track.bezierCurveTo(-146.4,-1090.8,-139,-1086.4,-138.6,-1094.6)
 track.closePath()
 track.moveTo(-139,-1094.6)
 track.bezierCurveTo(-131,-1093.8,-128,-1096.9,-120,-1097.5)
 track.moveTo(-146,-1100.6)
 track.bezierCurveTo(-139,-1100.6,-140.2,-1108,-140.2,-1110.64)
 track.moveTo(-120,-1097.5)
 track.bezierCurveTo(-110,-1099,-102,-1096,-105.5,-1085.5)
 track.bezierCurveTo(-109.85,-1075,-110.45,-1077,-107.6,-1071.5)
 track.bezierCurveTo(-101,-1059,-123,-1057,-122.1,-1068)
 track.bezierCurveTo(-121.7,-1072,-118.4,-1075.2,-120.65,-1081.8)
 track.bezierCurveTo(-122.63,-1089,-121.2,-1093.7,-126.25,-1096.56)
 track.moveTo(-121.1,-1073.7)
 track.bezierCurveTo(-118.3,-1077.5,-113,-1077.95,-108.4,-1078)
 track.moveTo(-168.6,-1096)
 track.lineTo(-163.65,-1095.7)
 return track
}

export function gardenFixtures({box,deck},h){
 const wood=0x8f5735,metal=0x455557
 // Low timber stages with a small dark shadow gap below the fascia.
 for(const [x,z,w,d] of [...terraces,[-115,-1086.94,4.55,11.55]]){
  box(0x493e32,x,h+.085,z,w,.095,d)
  const n=Math.round(d/.165)
  for(let j=0;j<n;j++)box([0xb47b50,0xc08b5e,0xb88053,0xa9714a][(7*j+Math.floor(j/3))%4],
   x,h+.155,z-d*.5+(j+.5)*d/n,w,.06,d/n-.012)
  deck(x,z,w,d,h,h+.185)
 }
 const {x,z,w,d}=canopy
 for(const i of [-1,1]){
  box(metal,x+i*w/2,h+2.85,z,.145,.22,d+.5)
  for(const j of [-1.5,-.5,.5,1.5]){
   const u=x+i*w/2,v=z+j*d/3
   box(metal,u,h+1.52,v,.145,2.82,.145)
   deck(u,v,.17,.17,h,h+2.85)
  }
 }
 for(let j=-22;j<=22;j++)box(wood,x,h+3,z+j*.257,w+.69,.23,.104)
 deck(x,z,w+.69,d+.94,h+2.74,h+3.115)
 for(const [u,v,a,y=0] of benches){
  const k=h+.067+y,co=Math.cos(a),si=Math.sin(a)
  for(const s of [-1,1])box(metal,u+co*s*.91,k+.21,v-si*s*.91,.16,.4,.59,a)
  for(let j=-2;j<=2;j++)box(wood,u+si*.133*j,k+.45,v+co*.133*j,2.57,.086,.118,a)
  for(const j of [0,1,2])box(j===2?0xb37646:wood,u-si*.293,k+.58+j*.116,v-co*.293,2.57,.1,.08,a)
  deck(u,v,2.56,.66,h,k+.51,a)
 }
 for(const [u,v] of groves)deck(u,v,.22,.22,h,h+2.42)
}
