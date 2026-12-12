import {rng,road,clamp,mix,smooth,gates} from './physics.js'
import {onGround} from './surface.js'
import {arches,profile as span} from './arches.js'

const tau=Math.PI*2
const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const gain=(a,t)=>[a[0]*t,a[1]*t,a[2]*t]
const plus=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]
const stone=[
  [[81,38,73],[221,87,50],[255,158,88]],
  [[49,29,69],[148,62,79],[247,133,105]],
  [[38,26,62],[113,56,83],[235,102,76]],
  [[75,32,76],[196,67,58],[255,151,72]]
]
const prism=[
  [[26,40,116],[5,204,226],[151,255,252]],
  [[37,33,132],[42,165,255],[184,251,255]],
  [[95,27,86],[255,82,40],[255,232,116]],
  [[42,24,122],[124,84,255],[179,246,255]]
]
// Index shared positions on the curved stone surfaces. Only the crystal
// facets and the smallest scree have independent face colours.
class Patch{
  positions=[]
  colors=[]
  normals=[]
  indices=[]
  prisms=[]
  shards=[]
  vertex(p,col,x=0,y=0,z=0){
    this.positions.push(p[0],p[1],p[2])
    this.colors.push(col[0],col[1],col[2])
    this.normals.push(Math.round(127*x),Math.round(127*y),Math.round(127*z))
  }
  tri(a,b,c,col,cb=col,cc=col){
    const i=this.positions.length/3
    this.vertex(a,col);this.vertex(b,cb);this.vertex(c,cc)
    this.indices.push(i,i+1,i+2)
  }
  wall(a,b,c,d,low,high=low){
    const i=this.positions.length/3
    this.vertex(a,low);this.vertex(b,low);this.vertex(c,high);this.vertex(d,high)
    this.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  // Rows are closed loops. Differentiate along and across them so the
  // normal at a seam uses neighbours on both sides, even on the underside.
  shell(rows,shade,flip=1,cap=null){
    const start=this.positions.length/3,n=rows[0].length
    for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
      const loop=rows[j],p=loop[i],k=(i+1)%n
      const a=loop[(i+n-1)%n],b=loop[k],c=rows[j-1]?.[i]||p,d=rows[j+1]?.[i]||cap||p
      const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2]
      const bx=d[0]-c[0],by=d[1]-c[1],bz=d[2]-c[2]
      let x=by*az-bz*ay,y=bz*ax-bx*az,z=bx*ay-by*ax
      const inv=flip/Math.sqrt(x*x+y*y+z*z)
      x*=inv;y*=inv;z*=inv
      this.vertex(p,shade(i,j,x,y,z),x,y,z)
      if(j){
        const l=start+j*n+i,r=start+j*n+k
        this.indices.push(l-n,l,r,r,r-n,l-n)
      }
    }
    if(cap){
      const top=this.positions.length/3
      this.vertex(cap,shade(0,rows.length-1,0,1,0),0,1,0)
      for(let i=0;i<n;i++)this.indices.push(top,top-n+(i+1)%n,top-n+i)
    }
  }
  packed(){
    return {shards:this.shards,positions:new Float32Array(this.positions),colors:new Uint8ClampedArray(this.colors),
      normals:new Int8Array(this.normals),opaqueCount:this.indices.length,indices:new Uint16Array(this.indices.concat(this.prisms))}
  }
}

// Cut back both sides of each section corner. This preserves ledges instead
// of overshooting inward at a sharp bend or rounding a cliff into a cylinder.
function round(section,loop=true,t=.235){
  const out=[],n=section.length
  for(let i=0;i<n;i++){
    const p=section[i]
    if(!loop&&(i===0||i===n-1)){out.push(p);continue}
    for(const next of [section[(i+n-1)%n],section[(i+1)%n]])
      out.push(p.map((v,k)=>mix(v,next[k],t)))
  }
  return out
}
function sandstone(rock,x,y,z,bounce,lit){
  // Store unlit strata colours. Dust lightens the upward-facing shelves.
  const dust=.08+.33*smooth(.13+y*.77)
  const bed=blend(rock[0],rock[1],.73+.15*bounce)
  return gain(blend(bed,rock[2],dust),(.72+.28*bounce)*(.4+.6*lit))
}
const sun=f=>smooth(.42+.57*Math.sin(.47-f))
function flanks(r,n,anisotropy=1){
  const angles=[],profile=[],offset=r()*tau
  for(let i=0;i<n;i++){
    const f=offset+tau*(i+.33*r())/n,flute=.85+r()*.27
    angles.push(f)
    profile.push([Math.cos(f)*flute,Math.sin(f)*flute*anisotropy,(r()-.5)*.055])
  }
  return {angles,profile}
}

function monolith(mesh,r,p,radius,height,zone,kind){
  const rock=stone[zone],n=kind===1?7:11
  const {profile}=flanks(r,n,.72+r()*.32)
  const lean=(r()-.5)*.31,slope=(r()-.5)*.28
  // Asymmetric weathering, overhanging sandstone ledges and a sunlit cap.
  const levels=kind===1?
    [[-.67,1,.45],[.19,.94,.61],[.36,.86,.95],[.48,.62,.77],[.56,.68,1.12],[.74,.58,.82],[.81,.39,.65],[.91,.44,1.17],[1,.29,1.12]]:
    kind===2?
    [[-.47,1,.46],[.16,.92,.58],[.28,.79,.98],[.35,.74,.84],[.53,.51,.76],[.56,.6,1.19],[.71,.54,.91],[.81,.42,.75],[.87,.51,.69],[.96,.51,1.26],[1,.42,1.23]]:
    [[-.61,1,.52],[.13,1,.62],[.28,.86,1.04],[.4,.67,.93],[.46,.65,.78],[.47,.67,1.15],[.73,.62,1],[.82,.59,.73],[.85,.65,.63],[.96,.64,1.19],[1,.57,1.18]]
  // Preserve the seeded rock placements while using the random values
  // for variations in width and the warmth of the sediment instead of faces.
  const veins=profile.map(()=>.88+.22*r())
  const cap=profile.map(()=>.85+.13*r())
  const outer=round(profile,true,.186),strata=round(levels,false,.157)
  const rings=strata.map(([level,scale])=>outer.map(([x,z,dy],i)=>{
    const q=scale*(.97+.06*Math.sin(12*level+5*x-4*z)+.031*Math.sin(23*level+z*7)+.056*Math.sin(7*x+6*z+.7*level))
    return plus(p,(x*q+lean*level)*radius,(level+dy+x*slope*.18)*height,z*q*radius)
  }))
  const top=plus(p,lean*radius,height*1.027,0)
  mesh.shell(rings,(i,j,x,y,z)=>{
    const [h,,light]=strata[j],k=i>>1
    return sandstone(rock,x,y,z,light,veins[k]*(.65+.34*light+.08*h*cap[k]))
  },1,top)
}
function fragment(mesh,r,base,size,zone){
  const rock=stone[zone],n=5
  const {angles,profile}=flanks(r,n,1.17)
  const peak=.48+.55*r()
  const low=profile.map(([x,z])=>plus(base,x*size,-.52*size,z*size))
  const high=profile.map(([x,z])=>plus(base,x*size*.74,(peak*.61+r()*.3)*size,z*size*.74))
  const roof=plus(base,(r()-.5)*size,peak*size,(r()-.5)*size)
  const cuts=angles.map(()=>r())
  if(size>.24){
    const flank=round(low,true,.2),rim=round(high,true,.19)
    const rings=[flank,flank.map((v,i)=>blend(v,rim[i],.56+.22*cuts[i>>1])),rim.map((v,i)=>blend(v,flank[i],.13*cuts[i>>1])),
      rim.map((v,i)=>blend(v,roof,.05+.27*cuts[i>>1])),rim.map(v=>blend(v,roof,.73))]
    mesh.shell(rings,(i,j,x,y,z)=>sandstone(rock,x,y,z,.74,(.49+.125*j)*(.85+.2*cuts[i>>1])),1,roof)
    return
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    const tone=blend(rock[0],rock[1],sun(angles[i]+.62))
    mesh.wall(low[i],low[j],high[j],high[i],gain(tone,.44),gain(tone,.84))
    mesh.tri(high[i],high[j],roof,blend(tone,rock[2],cuts[i]*.44))
  }
}
function crystal(mesh,r,base,h,dx,dz,radius,zone,shards){
  const [deep,gem,shine]=prism[zone],n=5
  const {angles,profile}=flanks(r,n)
  const point=(x,y,z)=>plus(base,h*dx*y+x*radius,h*y,h*dz*y+z*radius)
  const root=profile.map(([x,z])=>point(x*.84,-.2,z*.84))
  const crown=profile.map(([x,z])=>point(x,.68+.15*r(),z))
  const apex=point(0,1,0)
  // Keep the natural cleavage planes. Cut a thin, independent bevel into
  // larger crystals; small fragments keep their five full-width faces.
  const k=Math.floor(r()*n)
  const coats=angles.map((f,i)=>{
    const c=blend(deep,gem,.28+.54*sun(f)+.18*(i%2))
    return blend(c,shine,i===k?.55:.04+.16*r())
  })
  const cut=radius>.32
  const a=cut?round(root,true,.072):root,b=cut?round(crown,true,.057):crown
  shards?.push({base,apex,radius})
  mesh.shards.push({base,apex,a,b,zone})
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length,id=cut?i>>1:i
    const v=mesh.positions.length/3
    const color=cut&&!(i%2)?blend(coats[id],shine,.67):coats[id]
    // The rock normal slot is free here. A length above one encodes the
    // local face coordinates and distinguishes minerals without another draw.
    mesh.vertex(a[i],color,1,-1,.504)
    mesh.vertex(a[j],color,1,1,.504)
    mesh.vertex(b[j],color,1,1,.875)
    mesh.vertex(b[i],color,1,-1,.875)
    mesh.vertex(apex,shine,1,0,1)
    mesh.prisms.push(v,v+1,v+2,v+2,v+3,v,v+3,v+2,v+4)
  }
}
function crystalBed(mesh,r,s,d,h,zone,shade,inspect){
  const p=onGround(s,d),n=4+Math.floor(r()*3),shards=[]
  fragment(mesh,r,p,.234*h,zone)
  const dx=(r()-.5)*.43,dz=(r()-.5)*.31
  crystal(mesh,r,p,h,dx,dz,.126*h,zone,shards)
  const yaw=road(s).a,cs=Math.cos(yaw),sn=Math.sin(yaw)
  for(let j=0;j<n;j++){
    const f=j*tau/n+.41*r(),w=.156*h
    const a=Math.cos(f),b=Math.sin(f)
    const root=onGround(s+b*w,d+a*w)
    crystal(mesh,r,root,(.27+.5*r())*h,(a*cs+b*sn)*.54,(a*sn-b*cs)*.54,(.057+.058*r())*h,zone,shards)
  }
  shade(s,d,.51*h,.42*h,.78)
  inspect('cluster',s,Math.abs(d),{p,h,d,shards,zone,tip:shards[0].apex,tint:prism[zone][2]})
}
function levitatingIsland(mesh,r,p,w,zone){
  const n=8,{angles,profile}=flanks(r,n)
  const stoneRing=(h,a)=>profile.map(([x,z,jitter])=>plus(p,x*w*a,(h+jitter)*w,z*w*a))
  let previous=null
  const bottom=plus(p,0,-1.24*w,0)
  for(const [y,scale,light] of [[-1.12,.1,1],[-.39,.64,.69],[-.34,.69,1.1],[-.28,.84,.7],[.018,1,.87],[.165,.84,1.27]]){
    const ring=stoneRing(y,scale)
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      const side=blend(stone[zone][0],stone[zone][1],sun(angles[i]+.4))
      const color=light===1.1?prism[zone][1]:gain(side,light)
      if(previous)mesh.wall(previous[i],previous[j],ring[j],ring[i],gain(color,.77),color)
      else mesh.tri(bottom,ring[i],ring[j],prism[zone][1])
    }
    previous=ring
  }
  for(let i=0;i<n;i++)mesh.tri(plus(p,0,w*.16,0),previous[i],previous[(i+1)%n],gain(stone[zone][2],.85))
  crystal(mesh,r,plus(p,0,.14*w,0),w*.85,.09,-.1,.175*w,zone)
}

function stoneBridge(mesh,arch,zone,inspect){
  const random=rng(195*arch.s)
  const cross=[[0,-.39,.18],[.105,-.79,.41],[.25,-1,.53],[.56,-1,.62],[.89,-.81,.83],
    [1,-.4,1],[.975,.47,.99],[.76,.93,.74],[.29,1,.52],[.07,.75,.38],[.016,.34,.23]]
  // A fluted cross-section makes recessed, shadowed lips on both faces.
  const world=(d,h,s)=>{
    const p=road(arch.s+s*arch.depth,d*arch.side)
    return [p.x,p.y+h*arch.height,p.z]
  }
  const first=mesh.indices.length
  const path=round(round(span,false),false),section=round(round(cross))
  // Vary erosion by bedding plane and local depth. Carve the silhouette in
  // metres rather than placing a repeating ripple across the projected face.
  const rings=path.map(([x,y,u,v,r,offset])=>section.map(([t,z])=>{
    const a=mix(x,u,t),b=mix(y,v,t),s=offset+z*r
    const bed=b+.097*a+.53*Math.sin(.33*a+.16*s)
    const wear=.28*Math.sin(bed*1.27)+.16*Math.sin(2.23*bed-.65*s)+.23*Math.sin(.93*a+.55*s)
    const q=(2*t-1)*wear/Math.hypot(u-x,v-y)
    return world(a+(u-x)*q,b+(v-y)*q+.26*Math.sin(.68*a+.17*b+.43*s),
      s+z*(wear+.49*Math.sin(.79*a+.37*b)+.38*Math.sin(bed*.61)))
  }))
  mesh.shell(rings,(i,j,x,y,z)=>{
    const [t,,light]=section[i]
    const h=path[j][1],sky=smooth((h-5)/16)
    const face=sandstone(stone[zone],x,y,z,light,.64+.43*light+.12*sky)
    const shadow=gain(stone[zone][0],.51+.35*light)
    return blend(shadow,face,.55+.45*smooth(t*2))
  },arch.side)
  const shellEnd=mesh.indices.length
  // Footings use the same local seed sequence regardless of subdivision.
  for(let i=0;i<cross.length*(4*span.length-1);i++)random()
  // Split pinnacles and rockfalls anchor the two feet to the surrounding cliffs.
  for(const side of [-1,1]){
    const edge=side<0?-.23:.21
    for(let i=0;i<3;i++){
      const x=side*(26+i*5+random()*2)
      const p=world(x,-2,6.5+i*3.5)
      monolith(mesh,random,p,6+random()*4,(21+random()*13+i*4)*arch.height,zone,i===1?0:2)
    }
    for(let i=0;i<5;i++){
      const d=(18.3+random()*8)*side*arch.side
      fragment(mesh,random,onGround(arch.s-8-random()*6,d),1.4+random()*2.4,zone)
    }
    if(zone===2){
      const base=world(side*21,28,-.45)
      for(let j=0;j<4;j++)crystal(mesh,random,base,8+random()*12,edge+(random()-.5)*.49,random()*.38,1.1+random()*1.6,zone)
    }
  }
  inspect('arch',arch.s,0,{first,shellEnd,last:mesh.indices.length})
}
// Use a conservative envelope in world metres so the inside of switchbacks
// cannot bring an overhanging rock into the drivable corridor.
export function clearance(point,s){
  let min=Infinity
  for(let x=s-115;x<=s+115;x+=5){
    const q=road(x),dx=q.x-point[0],dz=q.z-point[2]
    min=Math.min(min,dx*dx+dz*dz)
  }
  return Math.sqrt(min)
}
export function formations(start,shade=()=>{},inspect=()=>{}){
  const mesh=new Patch(),zone=clamp(Math.floor(start/800),0,3)
  const r=rng(33431+Math.imul(start,13519))
  const cluster=(s,d,h)=>crystalBed(mesh,r,s,d,h,zone,shade,inspect)
  const big=(s,d,w,h,kind,opening=false)=>{
    const q=road(s,d),p=[q.x,q.y-1.3,q.z]
    const clear=clearance(p,s)-1.35*w
    if(clear<13.5)return
    // Keep the ringed planet visible over the starting ridge.
    if(s<340&&!opening){
      for(const observer of [0,82]){
        const a=road(observer)
        const angle=Math.atan2(p[0]-a.x,a.z-p[2])
        if(Math.abs(angle-.476)<.145+Math.atan2(w,Math.max(.1,a.z-p[2])))return
      }
    }
    inspect('outcrop',s,clear)
    monolith(mesh,r,p,w,h,zone,kind)
  }
  for(let side of [-1,1]){
    // Break the skyline into families of high spires, shelves and small needles.
    const step=[55,70,29,69][zone]
    for(let i=0;i<100;i+=step){
      const s=start+i+step*r()*.65
      const depth=(zone===2?25:34)+r()*29
      const w=6+r()*(zone===2?9:16)
      const h=(zone===2?18:9)+r()*(zone===1?12:24)
      const type=zone===2?1:Math.floor(r()*3)
      big(s,side*depth,w,h,type)
      if(zone!==1||r()<.42)big(s+w*.81,side*(depth-w*.53),w*.57,h*(.42+.45*r()),1)
    }
    for(let offset=5;offset<100;offset+=7){
      const s=start+offset+6*r(),d=side*(12.85+7.7*r())
      const size=clamp(.25+r()**2*2.25,.18,(Math.abs(d)-11.5)*.76)
      fragment(mesh,r,onGround(s,d),size,zone)
      shade(s,d,1.27*size,1.51*size,.66)
      for(let j=0;j<3;j++){
        const adj=s+1+3*r(),out=side*(7.13+3.36*r())
        fragment(mesh,r,onGround(adj,out),.043+.103*r(),zone)
      }
    }
    const gap=[29,13,28,37][zone]
    for(let i=0;i<100;i+=gap){
      const s=start+i+3+r()*gap*.63
      if(s<132||gates.some(g=>Math.abs(s-g)<6))continue
      const h=zone===1?4+r()*9:1.8+r()*3.5
      const d=side*(13.4+.55*h+r()*3)
      cluster(arches.some(a=>Math.abs(a.s-s)<9)?s-16:s,d,h)
    }
    if(zone===3&&start<3200){
      const q=road(start+28+r()*32,side*(32+r()*26))
      const w=5+r()*7,p=[q.x,q.y+22+r()*15,q.z]
      levitatingIsland(mesh,r,p,w,zone)
      for(let j=0;j<3;j++){
        const a=plus(p,(r()-.5)*w*2.73,-w*(1.21+r()*.6),w*(.6+r()))
        levitatingIsland(mesh,r,a,w*(.13+.19*r()),zone)
      }
      inspect('island',start,p[1]-q.y)
    }
  }
  if(start===0){
    cluster(17,16.5,4.85)
    cluster(27,-17.8,4.73)
    cluster(55,-18,3.63)
    cluster(78,15,3.25)
  }
  if(start===100){
    cluster(101,-16.7,5.7)
    cluster(105,16.2,6.74)
    cluster(109,17.5,3.71)
    cluster(116,-15.9,4.44)
    big(128,-36,12,25,0,true)
    big(142,-32,7,16,2,true)
    big(153,60,15,37,2,true)
    big(153,45,7,21,0,true)
    big(165,52,10,16,0,true)
  }
  for(const arch of arches)if(start<=arch.s&&arch.s<start+100)stoneBridge(mesh,arch,zone,inspect)
  return mesh.packed()
}
