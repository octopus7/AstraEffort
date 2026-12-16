// Local coordinates in metres. These are interpretations of the silhouettes
// in the Pangyo walking-tour photographs, not surveyed dimensions.
const pi=Math.PI,tau=2*pi,{cos,sin}=Math
const steel=[0xe4ebef,'metal'],rim=[0xb7c9ce,'metal'],graphite=[0x384245,'metal']
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
function quad(kit,c,a,b,d,e){
 kit.facet(c,a,b,d)
 kit.facet(c,d,e,a)
}

// NHN. Three seat-and-pebble pairs. The recess is defined by the upper
// profile rather than stacking a second solid on top of the polished seat.
export function stones(kit){
 const black=[0x292932,'paint'],white=[0xe8e5d9,'paint']
 function pair(x,z,angle,k,color){
  const a=cos(angle),b=sin(angle)
  const point=(u,y,v)=>[x+k*(a*u+b*v),y*k,z+k*(a*v-b*u)]
  const pointAt=(t,[r,y])=>{
   const u=r*cos(t),v=r*sin(t)
   return point(1.39*u*(1-.095*v),y+.075*r*u*v*Math.min(y*6,1),.79*v*(1+.12*u)+.38*u*u)
  }
  let last
  for(const row of [[.02,.016],[.62,.016],[.89,.094],[.982,.21],[1,.36],
   [.976,.485],[.89,.56],[.75,.58],[.58,.53],[.36,.453],[.18,.436],[.012,.43]]){
   const band=Array.from({length:32},(_,i)=>pointAt(tau*i/32,row))
   if(last)for(let i=0;i<band.length;i++){
    const j=(i+1)%band.length
    quad(kit,color,last[i],band[i],band[j],last[j])
   }
   last=band
  }
  kit.ellipsoid(color,...point(0,.424,0),.15,.015,.15,angle)
  kit.ellipsoid([0x898783,'stone'],...point(.36,.215,1.32),.93*k,.43*k,.65*k,angle-.35,.04)
 }
 pair(-2.57,.16,.76,.97,black)
 pair(.17,-1.25,.12,1.05,white)
 pair(2.58,.66,-1.01,1,black)
}

// The four galloping figures are cages of stainless flat bar. Each section
// records the centre, the two local radii and the in-plane cross-section angle.
function horse(kit,x,z,size,yaw,pose){
 const a=cos(yaw),b=sin(yaw)
 const P=(u,y,v=0)=>[x+size*(a*u+b*v),.09+size*y,z+size*(a*v-b*u)]
 const stroke=(c,points,w,d=w)=>{
  for(let i=1;i<points.length;i++)kit.rod(c,P(...points[i-1]),P(...points[i]),size*w,size*d)
 }
 function cage(sections,n){
  const sample=([u,y,r,s,t=0],f)=>P(u-r*sin(t)*cos(f),y+r*cos(t)*cos(f),s*sin(f))
  for(let i=0;i<sections.length;i++){
   const q=sections[i]
   for(let j=0;j<n;j++){
    const f=tau*j/n,g=tau*(j+1)/n
    if(i){
     const last=sections[i-1]
     const spread=pi*.38/n
     quad(kit,steel,sample(last,f-spread),sample(last,f+spread),sample(q,f+spread),sample(q,f-spread))
    }
    if(i+1<sections.length){
     const r=mix(q,sections[i+1],.184)
     quad(kit,rim,sample(q,f),sample(q,g),sample(r,g),sample(r,f))
    }
   }
  }
 }
 cage([[-.95,1.35,.09,.09],[-.9,1.37,.266,.234],[-.74,1.36,.371,.34],
  [-.55,1.35,.39,.35],[-.34,1.313,.366,.339],[-.13,1.285,.387,.364],
  [.09,1.28,.421,.38],[.29,1.30,.459,.36],[.47,1.335,.465,.342],
  [.65,1.33,.427,.32],[.8,1.34,.325,.266],[.87,1.37,.142,.17]],16)
 const dip=[0,.18,.08][pose],poll=2.22-dip
 cage([[.48,1.47,.382,.28,.62],[.604,1.63,.345,.252,.86],[.7,1.795,.284,.22,1.07],
  [.77,1.979-dip*.5,.218,.176,1.05],[.92,poll-.09,.168,.164,.715],
  [1.075,poll-.046,.127,.127,.34]],14)
 cage([[.94,poll-.063,.121,.111,-.25],[1.04,poll-.071,.205,.153,-.48],
  [1.136,poll-.136,.174,.138,-.699],[1.22,poll-.217,.132,.099,-.72],
  [1.328,poll-.315,.103,.09,-.76],[1.396,poll-.384,.106,.089,-.71],
  [1.452,poll-.444,.052,.061,-.69]],12)
 for(const side of [-1,1]){
  const s=side*.086
  const ear=P(1.012,poll+.308,1.54*s)
  kit.facet(steel,P(.928,poll+.047,s),ear,P(1.066,poll+.09,s))
  kit.facet(rim,P(1.066,poll+.09,s),ear,P(.992,poll+.072,.47*s))
  kit.ellipsoid(graphite,...P(1.148,poll-.06,side*.141),size*.052,size*.044,size*.023,yaw)
  kit.ellipsoid(graphite,...P(1.4,poll-.348,side*.092),size*.058,size*.028,size*.015,yaw,0,-.55)
 }
 // Sweep the mane backwards along the crest; vary the tail lengths.
 for(let k=0;k<9;k++){
  const t=k/8,px=.38+.54*t,py=1.8+(.57-dip)*sin(t*1.47)
  const v=.043*sin(k*2)
  kit.facet(steel,P(px+.08,py-.15),P(px+.078,py+.03,v),P(px-.3-.07*cos(k*2.1),py-.072,v))
 }
 for(let k=0;k<5;k++){
  const r=k*.044,v=.056*(k-2)
  const path=[[-.836,1.54,0],[-1.12,1.61-r*.45,v],[-1.4,1.53-r,v*1.5],
   [-1.66,1.38-r,v],[-1.905+r*.8,1.42-r*1.52,v*1.59]]
  for(let j=1;j<path.length;j++){
   const u=path[j-1],w=path[j]
   quad(kit,k%2?rim:steel,P(...u),P(...w),P(w[0],w[1]-.028,w[2]+.014),P(u[0],u[1]-.04,u[2]+.017))
  }
 }
 // Stagger the weight-bearing leg, lifted foreleg and extended hocks.
 const legs=[
  [[.55,.82,.52,.24,.78,0],[1.16,1.02,1.62,.66,1.78,.55],[-.53,.93,-1.09,.44,-1.48,.07],[-.26,.95,-.64,.53,-.45,.19]],
  [[1.1,1.02,.81,.61,.62,.56],[.54,.73,.38,.23,.47,0],[-.58,.94,-.99,.65,-1.68,.45],[-.15,.93,-.35,.5,.034,.12]],
  [[.94,.9,1.19,.41,1.38,.2],[1.18,1.15,.935,.771,.8,.69],[-.34,.94,-.81,.44,-.79,0],[-.24,.97,-.22,.57,.55,.24]]
 ][pose]
 legs.forEach(([u,v,f,g,h,j],i)=>{
  const back=i>1,side=i%2?-.199:.199
  const start=back?[-.648,1.343,side]:[.586,1.322,side]
  const knee=[u,v,side*1.18],joint=[f,g,side*1.11],foot=[h,j+.078,side*1.09]
  const points=[start,knee,joint,foot]
  const widths=back?[.164,.099,.041,.046]:[.127,.068,.04,.047]
  for(let k=0;k<3;k++)for(let n=0;n<7;n++){
   const offset=(i,t)=>{
    const [m,l,z]=points[i]
    return P(m+cos(t)*widths[i],l,z+sin(t)*widths[i])
   }
   const t=n*tau/7
   quad(kit,steel,offset(k,t),offset(k+1,t),offset(k+1,t+.58),offset(k,t+.58))
  }
  stroke(rim,[knee,joint,foot],.038)
  kit.rod(graphite,P(h,j+.128,foot[2]),P(h+.029,j+.003,foot[2]),.104*size,.158*size)
 })
}
export function horses(kit){
 const base=[0x686864,'stone']
 kit.box(base,0,.04,0,12.8,.08,3.8)
 kit.box([0x67804f,'stone'],0,.084,0,12.67,.011,3.67)
 horse(kit,-4.07,.13,1.4,pi-.39,0)
 horse(kit,-.26,-.72,1.27,pi-.04,1)
 horse(kit,2.05,.914,.923,pi+.092,2)
 horse(kit,4.6,-.47,.786,pi-.176,0)
}

// Tulip cups and lance-shaped metal leaves spring from the curved stalks.
export function flowers(kit){
 const leaf=[0x669337,'paint'],green=[0x558136,'paint'],vein=[0x99b450,'paint']
 const skins=[0xff7421,0xee5017,0xff8c22,0xf85e0d,0xf97813,0xf4611f]
 function tulip(x,z,h,lean,rot){
  const dx=cos(rot),dz=sin(rot),k=.68+h*.038
  const P=f=>[x+lean*f*f*dx,.12+(h-1.56*k)*f,z+lean*f*f*dz]
  kit.rod(rim,[x,.01,z],[x,.096,z],.72,.61)
  kit.rod(green,[x,.096,z],P(.055),.285,.191)
  for(let i=1;i<=9;i++)kit.rod(green,P((i-1)/9),P(i/9),.204-.09*(i-1)/9,.204-.09*i/9)
  const [u,y,v]=P(1),bend=lean*.152
  for(let j=0;j<6;j++){
   const center=rot+j*pi/3
   const color=[skins[j],'paint'],inner=[0xd4460c,'paint']
   function bud(t,s,rimInset){
    const f=center+s*(.72-.18*Math.pow(t,3))
    const radius=k*((j%2?.134:.097)+.456*sin(2.18*t)+.07*t*t-rimInset)
    const ln=k*(1.485-.076*(j%2)-.262*s*s)*t
    return [u+cos(f)*radius+ln*bend*dx,y+ln-bend*radius*cos(f-rot),v+sin(f)*radius+ln*bend*dz]
   }
   for(let a=0;a<6;a++)for(let b=0;b<5;b++){
    const t=a/6,w=t+1/6,l=b*.4-1,r=l+.4
    quad(kit,color,bud(t,l,0),bud(t,r,0),bud(w,r,0),bud(w,l,0))
    if(a===5){
     quad(kit,inner,bud(w,l,0),bud(w,r,0),bud(w,r,.045),bud(w,l,.045))
     quad(kit,inner,bud(w,l,.045),bud(w,r,.045),bud(.48,r,.046),bud(.48,l,.046))
    }
   }
  }
  kit.ellipsoid([0xb44713,'paint'],u+.6*bend*dx,y+.63*k,v+.6*bend*dz,.86*k,.36*k,.86*k)
  for(let j=0;j<3;j++){
   const angle=rot+j*2.52
   const a=cos(angle),b=sin(angle)
   const [ox,oy,oz]=P(.06+.15*j)
   function blade(t,side){
    const reach=(1-.105*j)*t*t*1.14+.36*sin(t*pi)
    const width=.211*sin(t*pi)+.015
    return [ox+a*reach+b*side*width,oy+h*(.486-.04*j)*t-.62*t*t*t-.084*Math.abs(side),oz+b*reach-a*side*width]
   }
   for(let i=0;i<9;i++){
    const p=i/9,q=(i+1)/9
    for(const side of [-1,1])quad(kit,side<0?leaf:green,blade(p,0),blade(q,0),blade(q,side),blade(p,side))
    kit.rod(vein,blade(p,0),blade(q,0),.023)
   }
  }
 }
 tulip(-3.61,1.48,6.53,.76,2.93)
 tulip(-1.92,-1.72,8.32,.75,3.92)
 tulip(-.21,.54,9.08,.24,1.53)
 tulip(1.34,-1.4,7.61,.72,5.42)
 tulip(3.57,.93,6.13,.87,.47)
}

// The blue shell is a tapering spiral swept about its inner axis. The front
// wall returns into a second, dark surface so the mouth reads as a hollow.
export function shell(kit){
 const blue=[0x1956c2,'metal'],azure=[0x1b6cda,'metal'],dark=[0x0a2666,'metal']
 const stone=[0xc1bfb6,'stone']
 kit.box([0x888c8c,'stone'],0,.705,0,5.86,1.41,2.66)
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
  const tint=[0xc2c0b7,0xb7b7ad,0xbcbcb9,0xbbb9b3][(i+3*j)%4]
  kit.box([tint,'stone'],(i-2.5)*.979,.233+j*.47,0,.966,.456,2.72)
 }
 kit.box(stone,0,1.456,0,6,.105,2.8)
 kit.box(graphite,0,1.53,0,3.52,.067,1.33)
 for(const side of [-1,1])for(let i=0;i<12;i++){
  const x=side*(1.85+.96*Math.abs(cos(i*3.8))),z=sin(i*2.32)*.94
  kit.ellipsoid([i%2?0x447849:0x345f31,'stone'],x,1.62,z,.49,.42+.19*cos(i*2),.62)
 }
 const n=64,m=20
 function vertex(t,u,factor=1){
  const a=tau*(.335+1.136*t),p=tau*u
  const wall=(.88-.575*t)*factor
  const r=1.84+.15*sin(a)-1.49*t+wall*cos(p)
  const tilt=.54*Math.pow(1-t,12)
  const x=r*cos(a)+.14,z=sin(p)*wall*1.31
  return [x*cos(tilt)-z*sin(tilt),3.568+1.1*r*sin(a),.11-.19*t+x*sin(tilt)+z*cos(tilt)]
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=i/n,b=(i+1)/n,l=j/m,r=(j+1)/m
  quad(kit,i%11===0?azure:blue,vertex(a,l),vertex(a,r),vertex(b,r),vertex(b,l))
  if(i<16)quad(kit,dark,vertex(a,l,.86),vertex(b,l,.86),vertex(b,r,.86),vertex(a,r,.86))
  if(!i){
   quad(kit,azure,vertex(0,l),vertex(0,l,.86),vertex(0,r,.86),vertex(0,r))
   kit.facet(dark,vertex(16/n,l,.86),vertex(16/n,r,.86),vertex(16/n,0,0))
   kit.facet(blue,vertex(1,l),vertex(1,r),vertex(1,0,0))
  }
 }
}
