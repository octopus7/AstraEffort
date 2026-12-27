// Local metres east/south. The photos establish the features, not a site
// survey. Keep the two terraces inside their respective OSM outlines.
export function campusSite({a,b,h}){
 if(a===-681&&b===-724.5)return {nhn:true,x:-649,z:-699.25,h}
 if(a===-280.5&&b===-921)return {nhn:false,x:-240.5,z:-910.5,h}
}

export const brook=z=>1.18*Math.sin(z*.38)+.5*Math.sin(z*.67)+.55
export const benches=[[-5.2,2,Math.PI/2],[5.4,10,-Math.PI/2],[-6,14,Math.PI/2],
 [6,-7,-Math.PI/2],[14,10,0],[-16,10,0],[15,-7,Math.PI]]
export const trees=[[-5,-8],[-4,-4],[-6.3,-1],[-5.1,5.2],[-4.9,10.3],[-6.4,16.7],
 [4.8,-9.8],[5,-3],[6.3,2],[4.7,7],[5.5,13],[3.1,17.1],
 [-14,1.6],[-18,7],[-11.9,11.6],[-21,13],[-13,16.8],
 [14,3],[16.3,7],[11.1,11],[18.4,15],[11,17.5],[12,-2],[18,-4]]
export const crops=[-10.2,0,10.2]
export function campusRoofs({buildings,box,unit,deck}){
 for(const b of buildings){
  const s=campusSite(b)
  if(!s)continue
  const {x,z,h,nhn}=s
  const slab=(color,u,v,w,d,lo,hi,angle=0)=>{
   box(color,x+u,h+(lo+hi)/2,z+v,w,hi-lo,d,angle)
   deck(x+u,z+v,w,d,h+lo,h+hi,angle)
  }
  // Follow every re-entrant corner of the lab and the slightly skewed
  // west parapet at Playmuseum. Leave it low enough to vault.
  const {p}=b
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const dx=p[i]-p[j],dz=p[i+1]-p[j+1],len=Math.hypot(dx,dz)
   // The lab's ring runs in the opposite direction to Playmuseum's.
   const k=nhn?1:-1
   slab(0xadb5b3,(p[i]+p[j])*.5-x-k*.24*dz/len,
    (p[i+1]+p[j+1])*.5-z+k*.24*dx/len,len-.52,.29,.1,.59,-Math.atan2(dz,dx))
  }
  if(nhn){
   // https://inside.nhn.com/peoplenculture/24 — TRACK behind the garden.
   slab(0x343c3d,0,-17.7,24,9,0,.13)
   slab(0x313836,0,-22,24,.35,.12,4.06)
   for(const i of [-1,1]){
    slab(0x627477,i*11.9,-17.6,.2,8.9,.12,4.06)
    slab(0x647474,i*6.6,-13.25,10.8,.12,.13,.31)
    deck(x+i*6.6,z-13.25,10.8,.13,h+.13,h+4.05)
    for(let j=0;j<5;j++){
     const u=x+i*(3+j*1.69)
     deck(u,z-15.04,.92,2.15,h+.13,h+.39)
     deck(u,z-14.5,.92,.6,h+.13,h+1.62)
     deck(u,z-19.2,.96,.58,h+.13,h+2.32)
     deck(u,z-18.42,.45,1.21,h+.13,h+.72)
    }
    slab(0x998877,i*18,1,9,21,0,.11)
    unit(x+i*21,z-17.3,h,10,8,3.76,'plant',0,0x949fa1)
    for(const j of [-1,1])unit(x+i*21+j*2.1,z-17.3,h+3.76,3.4,3.7,.84,'fan')
    for(let j=0;j<3;j++)unit(x+i*27.8,z+5*j+6,h,3.3,4,1.62,'vent')
   }
   slab(0x9aa9aa,0,-17.7,24.6,9.6,4,4.36)
   slab(0x97704e,0,-.5,9,2.32,.08,.28)
   for(const i of [-1,1])slab(0x59412b,0,-.5+i*1.11,6,.09,.27,.99)
   for(const [a,c,r] of benches)deck(x+a,z+c,2.34,.62,h,h+.54,r)
   for(const [a,c] of trees)deck(x+a,z+c,.22,.22,h,h+2.2)
  }else{
   // https://www.skchemicals.com/prcenter/new_view.aspx?serno=2488
   // The planting event's exact wing is uncertain. Keep the link to
   // the south wing clear, with a continuous walk south of the pots.
   slab(0xafa594,0,4.4,47,8.7,0,.09)
   slab(0x918c7e,0,0,34,.28,0,1.14)
   slab(0xb7b5aa,0,0,34.14,.4,1.14,1.25)
   for(const u of crops){
    deck(x+u,z+.61,8.4,.77,h,h+.57)
    unit(x+u,z-5,h,8.6,6.1,2.56,'plant',0,0x839297)
    for(const v of [-2,2])unit(x+u+v,z-5,h+2.56,3,3,.62,'fan')
    slab(0x9fa295,u,7,7.5,1.52,.09,.44)
    for(const j of [-1,0,1])deck(x+u+j*2.7,z+7,.16,.16,h+.44,h+2.1)
   }
   for(let j=-4;j<=4;j++){
    deck(x+j*4.18,z-.36,.22,.23,h,h+3.74)
    deck(x+j*4.18,z-4.57,.38,8.7,h+3.51,h+3.9)
   }
   for(const v of [-8.9,-.27])deck(x,z+v,33.97,.26,h+3.45,h+3.81)
   for(const u of [-30,30]){
    unit(x+u,z-2.2,h,9.5,11,3.4,'plant',0,0x878f8d)
    unit(x+u,z-3,h+3.4,7.2,6,.6,'sky')
   }
   for(const u of [-254,-240,-226,-212,-198]){
    unit(u,-883,h,10,5,1.32,'vent')
    unit(u,-875,h,11,6,1.24,'solar')
   }
  }
 }
}
