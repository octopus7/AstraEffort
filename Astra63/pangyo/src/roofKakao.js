// Kakao Agit, viewed west across the station plaza.
// https://www.news1.kr/it-science/general-it/5813376
// The central gap follows the existing glazing strip in roofStation.
// Levels follow the floor bands of the scene. Dimensions are estimates.
export const fourth=13.3,fifth=17.16
const north=-87.4,south=-71.4

// Cut the same opening in the obstacle, roof caps and visible curtain wall.
// The OSM ring is clockwise in map coordinates, with the exterior on the left.
export function kakaoShell({p,h,style},surface,wall,structure){
 if(surface)surface(p,fifth)
 for(const cut of [north,south]){
  const ring=[],keep=z=>cut===north?z<=cut:z>=cut
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const x=p[j],z=p[j+1],u=p[i],v=p[i+1]
   if(keep(z)!==keep(v))ring.push(x+(u-x)*(cut-z)/(v-z),cut)
   if(keep(v))ring.push(u,v)
  }
  if(surface)surface(ring,h,fifth,true,true)
  if(!wall)continue
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
   const face=[ring[j],ring[j+1],ring[i],ring[i+1]]
   const inner=face[1]===cut&&face[3]===cut
   wall(...face,h,style,inner?fifth:0)
   if(!inner)structure(...face)
  }
 }
 if(wall){
  wall(-138,north,-138,south,fifth,style)
  wall(-63.442,south,-63,-86,fifth,style)
  wall(-63,-86,-63,north,fifth,style)
 }
}

export function kakaoRoofs({buildings,box,deck}){
 const tower=buildings.find(b=>b.site==='kakao')
 if(!tower)return
 const {h}=tower,silver=0xb6bdbc,steel=0x455963,glass=0x355d6a
 const slab=(c,x,y,z,w,d,t)=>{
  box(c,x,y-t/2,z,w,t,d)
  deck(x,z,w,d,y-t,y)
 }
 // Existing rooftop equipment and roof lights sit on the crown between wings.
 slab(steel,-89,h,-79.4,48,16.06,.47)
 // Mid-height glazed bridge. Its underside is visible from both gardens.
 slab(0xc0bdb2,-85,32.65,-79.4,12.4,16.08,.42)
 slab(glass,-85,36.18,-79.4,12.26,16.05,3.53)
 for(const x of [-91.15,-78.85]){
  for(let i=0;i<=10;i++)box(steel,x,34.42,north+1.6*i,.1,3.59,.08)
  for(const y of [33.25,35.94])box(silver,x,y,-79.4,.12,.076,16)
 }
 for(let i=0;i<8;i++)box(0x959c99,-90.3+i*1.52,32.22,-79.4,.033,.038,16)
 // 5F. The landscaped eastern end is 32.2 x 16 m. The rest is a
 // paved connection towards Alpharium, with the original upper deck above.
 deck(-62.6,-79.4,1.89,15.96,0,15.87)
 deck(-61.44,-79.4,1.12,15.97,0,4.26)
 slab(0xafb6b6,-100.51,fifth,-79.4,74.98,16,.47)
 box(0x839746,-82.55,fifth+.018,-79.4,17.7,.04,10.2)
 for(const x of [-137.84,-63.31]){
  box(steel,x,fifth+.16,-79.4,.26,.32,15.98)
  box(silver,x,fifth+1.14,-79.4,.078,.09,16)
 }
 // Four-sided pavilion with an open gable facing the central lawn.
 for(const x of [-73.03,-68.98,-64.93]){
  for(const z of [-85.95,-79.4,-72.85]){
   const top=z===-79.4?3.89:2.91
   box(0xe9e5d9,x,fifth+top/2,z,.112,top,.112)
  }
  for(const s of [-1,1])box(0xece7dd,x,fifth+3.42,-79.4+s*3.29,.14,.15,6.71,0,.148*s)
 }
 for(const z of [-85.95,-79.4,-72.85])box(0xeeeadd,-68.98,fifth+(z===-79.4?3.89:2.91),z,8.28,.11,.144)
 for(const s of [-1,1]){
  const z=-79.4+s*3.27
  for(let i=0;i<20;i++)box(0xe2ded3,-72.87+i*.41,fifth+3.49,z,.31,.066,6.72,0,.148*s)
  deck(-68.98,z,8.33,6.7,fifth+2.88,fifth+3.63)
 }
 // 4F. A smaller sheltered garden under the northeast glazed projection.
 // The overhang and the podium meet the inset in the original east wall.
 const x=-56.52,z=-93.35
 slab(glass,x,fourth,z,12.98,8.3,fourth)
 box(0xbdb9aa,x,fourth-.13,z,13.02,.29,8.34)
 // Fill the triangular space between the old chamfer and the new bay.
 slab(0x384e5a,x,36.54,-100.24,12.86,5.52,36.54)
 for(let i=0;i<=8;i++)box(steel,-63+i*1.62,16.23,-97.45,.074,9.6,.089)
 for(const y of [13.44,17.15,20.86])box(silver,x,y,-97.45,12.96,.072,.09)
 // Keep the projecting entrance and railings clear of the walking area.
 deck(-62.02,-79.4,2.22,15.96,0,15.88)
 deck(-61.38,-79.4,.98,15.92,0,4.26)
 box(0x7e934f,x,fourth+.017,z,12.56,.038,7.9)
 for(const y of [4.4,7.68,10.92,13.06]){
  box(steel,-50,y,z,.14,.13,8.3)
  box(steel,x,y,-89.18,13,.13,.14)
 }
 for(let i=0;i<=8;i++)box(steel,-63+i*1.62,fourth/2,-89.16,.09,fourth,.12)
 for(let i=0;i<=5;i++)box(steel,-49.99,fourth/2,-97.47+i*1.65,.13,fourth,.09)
 for(const a of [-60.85,-52.13])box(silver,a,17.14,-90.14,.81,7.7,.87)
 slab(0xc2bfaf,x,21.25,z,13.08,8.49,.35)
 slab(0x436b7d,x,36.54,z,12.96,8.26,15.29)
 for(let i=0;i<=4;i++){
  const y=21.3+3.79*i
  box(steel,-50,y,z,.12,.105,8.3)
  box(steel,x,y,-89.19,13,.105,.13)
 }
 for(let i=0;i<=8;i++)box(steel,-63+i*1.62,28.88,-89.19,.077,15.35,.1)
 for(let i=0;i<=5;i++)box(steel,-50,28.88,-97.47+i*1.65,.1,15.35,.074)
 // The repeated light fins and angled open windows are visible across the plaza.
 for(let i=0;i<5;i++)for(let j=0;j<9;j++){
  const u=-29.3-i*1.69
  box((i+j)%2?0xa8b5b7:0x657785,-67.19,23.13+j*3.87,u,.7,1.54,1.39,0,0,-.29)
 }
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){
  const y=57.56-j*7.7,u=-126.37+i*3.42
  box(0x1b3546,-49.78,y,u,.27,.85,1.61,0,0,.38)
  box(silver,-49.61,y-.4,u,.22,.057,1.67)
 }
}
