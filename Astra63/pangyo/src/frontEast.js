import * as T from 'three'
import {batch,group} from './kit.js'
import {riverGroves} from './foliage.js'

// The road-view lettering and the structural bays belong to offices.js.
// The details below stay on those same faces. Dimensions are visual estimates.
const steel=0xa9b9c0,aluminium=0xd3d9d6,shadow=0x223540,seal=0x455761

function frontage(parent,name){
 const g=group(parent),kit=batch(g)
 g.name='Pangyo · '+name+' facade'
 g.userData.range=265
 const panes=[]
 // Collect the small panes of the vestibules and balustrades into one glass draw.
 function glass(x,y,z,w,h,yaw=0){
  const dx=w*.5*Math.cos(yaw),dz=-w*.5*Math.sin(yaw)
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])
   panes.push(x+u*dx,y+v*h*.5,z+u*dz)
 }
 function finish(){
  kit.finish()
  if(!panes.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(panes,3))
  geo.computeVertexNormals()
  const material=new T.MeshStandardMaterial({color:0x749bac,roughness:.16,metalness:.22,
   side:T.DoubleSide,transparent:true,opacity:.39,depthWrite:false})
  material.forceSinglePass=true
  g.add(new T.Mesh(geo,material))
 }
 return {...kit,glass,g,finish}
}

// A cylinder split into side lights and two openings. The three radial
// leaves have metal rails, frosted bands and a brushed stainless drum.
function revolvingDoor({block,post,strip,glass},x,z,r,h){
 const turn=Math.PI*2
 for(const [y,depth,rad,color] of [[.042,.057,r+.08,seal],[h-.18,.12,r+.08,shadow],
  [h,.28,r+.11,steel],[h+.158,.044,r+.13,aluminium],[h-.25,.024,r+.07,aluminium]])
  post(color,x,y,z,rad*2,depth,rad*2)
 post(steel,x,h/2,z,.151,h,.151)
 for(const s of [-1,1]){
  const step=Math.PI/16
  for(let i=-4;i<=4;i++){
   const a=step*i+(s<0?Math.PI:0)
   if(i%4===0)post(steel,x+r*Math.sin(a),h/2,z+r*Math.cos(a),.057,h,.057)
   if(i===4)break
   const theta=a+step*.5,px=x+r*Math.sin(theta),pz=z+r*Math.cos(theta),width=2*r*Math.tan(step*.5)
   glass(px,h/2,pz,width,h-.18,theta)
   block(0x9bb8bf,px,1.12,pz,width+.007,.058,.012,theta)
  }
 }
 for(let i=0;i<3;i++){
  const a=turn*i/3+.54,dx=Math.cos(a)*r*.96,dz=-Math.sin(a)*r*.96
  glass(x+dx/2,h/2,z+dz/2,r*.96,h-.27,a)
  for(const y of [.13,1.06,h-.29])block(steel,x+dx/2,y,z+dz/2,r,.055,.055,a)
  block(steel,x+dx,h/2,z+dz,.046,h-.27,.055,a)
  strip(0xffe0aa,x+dx*.63,h-.26,z+dz*.63,.31,.023,.078,a)
 }
}

// https://www.on-a.net/smilegates-campus-outdoor
// Both the circular niches and young woodland are in the designer's survey.
// The two curved beds sit off the central path on this version of the plaza.
function courtyard({g,block,post,strip}){
 const garden=riverGroves(g)
 for(const [x,z,r,side] of [[49,-875,2.65,1],[47,-862,2.26,-1]]){
  post(0xb4a998,x,.134,z,2*r,.27,2*r)
  post(0x5d633e,x,.274,z,2*r-.22,.026,2*r-.22)
  const count=24,step=Math.PI*2/count
  for(let i=0;i<count;i++){
   const a=step*i,dx=Math.sin(a),dz=Math.cos(a)
   function arc(color,y,width,height,radius){
    block(color,x+radius*dx,y,z+radius*dz,2*radius*Math.tan(step/2)+.007,height,width,a)
   }
   arc(0xcac5b9,.202,.19,.39,r-.03)
   if(dz*side>.03){
    arc(0x958378,.17,.41,.33,r+.16)
    arc(0xd4cec1,.399,.53,.135,r+.21)
    arc(0x99877c,.545,.155,.31,r-.03)
    arc(0xc4bdb0,.71,.17,.063,r-.03)
    if(i%4===0)arc(0x66615c,.469,.48,.009,r+.21)
    if(i%3===0)strip(0xffd794,x+(r+.367)*dx,.312,z+(r+.367)*dz,.36,.038,.053,a)
   }
   garden.plant(x+(r-.58)*dx,.26,z+(r-.58)*dz,.43+(i%4)*.047,.43+.2*Math.sin(1.34*i),i%3?0:2)
  }
  for(const [u,v,tall] of [[-.91,-.22,4.08],[.59,.73,4.82],[.91,-.87,3.27]])
   garden.plant(x+u,.27,z+v,tall*.274,tall,1)
  for(let i=0;i<9;i++){
   const a=i*2.4
   garden.plant(x+Math.cos(a),.27,z+Math.sin(a),.72,.57+.14*Math.cos(3*a))
  }
 }
 garden.finish()
}

function smilegate(kit,{site,a,b,c,d}){
 const {block,strip,glass}=kit
 const north=site==='smile',t=north?b:-853.5,x=(a+c)/2,z=(t+d)/2
 // Open shadow line under the projecting parapet, with the service screen
 // set back from the two eaves. The existing top slab is the playable roof.
 block(0x374855,x,43.925,z,c-a-2.21,1.16,d-t-2.21)
 for(let i=0;i<4;i++){
  const y=43.5+i*.246
  for(const edge of [t+.97,d-.97])block(seal,x,y,edge,c-a-1.89,.066,.28)
  for(const edge of [a+.97,c-.97])block(seal,edge,y,z,.28,.066,d-t-1.89)
 }
 // Ribbed horizontal sunshades, on the opaque portions of the two wings.
 for(let i=1;i<9;i++){
  const y=7.23+i*3.98
  for(const offset of [-.42,-.14,.14,.42]){
   if(north)block(steel,a+14.52,y+offset,t-.376,29,.079,.287)
   else block(steel,a-.395,y+offset,d-6.55,.267,.079,13.1)
   block(steel,c+.364,y+offset,north?d-6.55:t+6.55,.285,.079,13.1)
  }
  // Narrow metal blades around the west corners of the glazed curtain wall.
  block(0x667f8e,a-.24,y+.29,z,.226,.058,d-t+.18)
  for(const edge of [t-.21,d+.21])block(0x637d88,x,y+.29,edge,c-a+.58,.058,.25)
 }
 for(const edge of [t,d])for(let i=a+2;i<c-1;i+=3.51){
  const v=edge===t?edge+1:edge-2
  block(seal,i,3.41,v,.079,6.82,.213)
  strip(0xffe6c4,i,6.857,v+(edge===t?-.65:1.05),.174,.024,.174)
 }
 if(north)return
 // https://www.on-a.net/smilegates-campus-1f
 const door=t+6.42
 revolvingDoor(kit,a+1.03,door,.937,3.13)
 kit.post(seal,a+1.03,3.446,door,.49,.35,.49)
 block(shadow,a-.956,4.443,door,.158,1.13,6.13)
 block(steel,a-.955,5.028,door,.176,.055,6.18)
 for(let i=-2;i<=2;i++)block(seal,a-.805,4.276,door+i*1.44,.157,.81,.062)
 for(const s of [-1,1]){
  block(steel,a-.952,4.453,door+3.066*s,.175,1.112,.061)
  block(steel,a+.51,3.766,door+s*3.033,3.2,.264,.134)
 }
 for(let i=0;i<10;i++){
  const y=3.72+i*3.98
  glass(57.482,y+.786,-868.75,30.31,.969,-Math.PI/2)
  block(shadow,57.414,y-.22,-868.75,.078,.056,30.355)
  for(let k=-882;k< -854;k+=5.15)strip(0xffdeae,58.112,y-.351,k,.82,.026,.13)
 }
 courtyard(kit)
}

// The two high blocks have slender vertical fins and a narrow horizontal
// spandrel. The service wings have wider ribbon windows along the boulevard.
function tower(kit,{site,a,b,c,d}){
 const {block,strip,post}=kit
 const han=site==='hancom',north=han?b:-701,south=han?-648:d
 const z=(north+south)/2,core=han?d-5.6:b+5.6
 for(let i=1;i<9;i++){
  const y=8+3.83*i
  block(seal,a-.093,y,z,.195,.198,south-north)
  for(const edge of [north-.085,south+.085])block(seal,53,y,edge,27,.195,.176)
  const edge=han?b:d,extent=Math.abs(core-edge)-5.63
  block(steel,c+.13,y,edge+(han?1:-1)*extent/2,.36,.324,extent)
  block(steel,(66.5+c)/2,y,edge+(han?-.14:.14),c-66.5,.324,.36)
  block(0x384954,c+.59,y,core,.068,.23,10.92)
 }
 for(const edge of [north+.08,south-.08]){
  block(aluminium,a-.255,25.51,edge,.46,34.56,.24)
  block(steel,66.46,25.53,edge,.25,34.72,.52)
 }
 // Reveal the depth of the inset lobby and the metal-clad soffit.
 for(let i=0;i<10;i++){
  const u=a+.086+i*.34
  block(i%2?steel:0x93a3a8,u,7.768,z,.324,.077,south-north-.04)
 }
 for(let i=1;i<8;i++){
  const v=north+i*(south-north)/8
  strip(0xffdeb2,a+1.12,7.709,v,.17,.032,.17)
  block(seal,a+3.31,6.37,v,.147,2.74,.092)
 }
 for(const s of [-1,1]){
  const v=z+s*4.4
  post(steel,a+.79,2.326,v,.135,4.65,.135)
  post(shadow,a+.79,.1,v,.217,.2,.217)
  block(steel,a+1.95,4.665,v,3.11,.145,.155)
 }
 if(han){
  // The revolving door under a blue glass canopy is documented in the
  // October 2022 Korea Times entrance photo. Retain today's tower marks.
  revolvingDoor(kit,a+1.85,z,1.369,3.58)
  post(seal,a+1.85,4.145,z,.56,.825,.56)
  block(0x365f78,a+1.81,4.571,z,3.29,.113,9.87)
  block(0x618ea5,a+.14,4.776,z,.166,.29,10.06)
  for(let i=-4;i<=4;i++)block(steel,a+1.78,4.49,z+i*1.131,3.31,.098,.076)
  for(const r of [-1,1]){
   block(steel,a+3.16,1.824,z+r*2.43,.09,3.65,.101)
   block(aluminium,a+3.17,3.647,z+r*3.17,.17,.117,3.28)
  }
  return
 }
 // The dual wordmark is fixed to the glazed link, above the canopy.
 // https://www.mk.co.kr/en/stock/10988885
 for(const y of [8.17,8.9])block(seal,58.999,y,-719.4,.128,.049,15.49)
 for(const y of [2.95,4.84,6.07,9.94])block(0x455f6d,59.058,y,-719.21,.137,.083,36.14)
 for(let i=-6;i<=6;i++){
  const v=-719+i*1.3
  block(steel,57.61,5.178,v,3.08,.13,.116)
  strip(0xffd9aa,56.788,5.096,v,.26,.036,.161)
 }
 for(const v of [-725.95,-721.1,-716.9,-712.05]){
  for(const s of [-1,1]){
   block(steel,58.89,1.456,v+s*1.15,.154,2.91,.084)
   block(aluminium,58.754,1.335,v+s*.161,.065,1.079,.05)
  }
  block(steel,58.908,2.89,v,.206,.207,2.36)
  block(0x91aeb8,58.862,1.142,v,.028,.056,2.239)
 }
}

export function frontEast(parent,buildings){
 for(const b of buildings){
  const campus=b.site==='smile'||b.site==='smileSouth'
  if(!campus&&b.site!=='wemix'&&b.site!=='hancom')continue
  const kit=frontage(parent,b.site)
  if(campus)smilegate(kit,b)
  else tower(kit,b)
  kit.finish()
 }
}
