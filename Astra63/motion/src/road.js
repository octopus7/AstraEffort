import * as THREE from 'three'
import { lots } from './terrain.js'

const { abs, sin, cos, exp, max, min, PI } = Math
const sides = [-1, 1]
const seq = (count, a=0, b=1) => Array.from({length:count+1}, (_,i)=>a+(b-a)*i/count)
const tint = (rgb, factor) => [rgb[0]*factor,rgb[1]*factor,rgb[2]*factor]
const rgb = hex => new THREE.Color(hex).toArray()
const bell = d => exp(-d*d)
const concrete = [1,1.44,2.08]
const charcoal = [.78,.797,.815]
const verge = [.49,.905,.52]
const extent = 384

function seeded(seed){
  return (lo=0,hi=1)=>{
    seed = (Math.imul(1664525,seed)+1013904223)>>>0
    return lo + (hi-lo)*seed/4294967296
  }
}

// Indexed patches share draw calls by finish. All surface UVs use world metres,
// with slight, smoothly varying offsets so texture repeats don't line up.
function batch(root,name,tile,options){
  const pos=[], col=[], uv=[], idx=[]
  function patch(xs,zs,vertex,flip=false){
    const indices=[]
    const n=xs.length
    for(const v of zs) for(const u of xs){
      const [x,y,z,c]=vertex(u,v)
      // At the end of a sloping curb the upper and lower profiles coincide.
      // Reuse their shared point instead of forming a zero-area triangle.
      if(indices.length>=n){
        const above=indices[indices.length-n], j=above*3
        if(pos[j]===x && pos[j+1]===y && pos[j+2]===z){
          indices.push(above)
          continue
        }
      }
      indices.push(pos.length/3)
      pos.push(x,y,z)
      col.push(...c)
      uv.push((x+.128*z+.095*sin(.69*z+.2*x)+.193*y)/tile,
        (-z+.128*x+.08*sin(.42*x-.39*z)+.681*y)/tile)
    }
    for(let j=1;j<zs.length;j++) for(let i=1;i<n;i++){
      const p=j*n+i, d=indices[p],c=indices[p-1],b=indices[p-n],a=indices[p-n-1]
      if(a!==c) flip?idx.push(a,b,c):idx.push(a,c,b)
      if(b!==d) flip?idx.push(b,d,c):idx.push(b,c,d)
    }
  }
  function plane(x0,x1,z0,z1,y,t){
    patch([x0,x1],[z0,z1],(x,z)=>[x,y,z,t],(x1-x0)*(z1-z0)<0)
  }
  function finish(){
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
    if(options.map) geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,...options}))
    mesh.name=name
    mesh.receiveShadow=true
    root.add(mesh)
  }
  return {patch,plane,finish}
}

function paving(layers,rand){
  const {street,grass,slab}=layers
  // Variation is broad enough to read as sun bleaching, parking grime and
  // wear. The centre stays unmarked on this quiet residential block.
  const widths=[.0,.38,.76,.975,1.16,1.30,1.45,1.63,1.87,2.18,2.48,2.66,2.85,3.07,3.31,3.64,3.91,4.16,4.33,4.49,4.574,4.6]
  street.patch([...widths.slice(1).reverse().map(k=>-k),...widths],seq(144,-55,55),(x,z)=>{
    const u=abs(x), wander=.097*sin(.45*z)+.06*sin(.217*z+x)
    const tracks=bell((u-1.21-wander)/.235)+bell((u-2.77-wander)/.245)
    const grime=.22*bell((4.6-u)/.167)+.076*bell((3.9-u)/.421)
    const patches=.058*sin(.61*z+.34*x)*sin(1.79*x+.46*z)+.043*cos(1.3*z-.86*x)
    const wear=(1.155-.133*tracks-grime+patches+rand(-.041,.041))
    return [x,0,z,[wear*1.029,wear,wear*.982]]
  })

  for(const s of sides){
    // Two through intersections with continuous roads past the playable edge.
    street.plane(-extent,extent,s*55,s*65,0,[1.025,1,1])
    street.plane(-4.9,4.9,s*65,s*extent,0,[1.12,1.11,1.09])
    for(const d of sides){
      grass.plane(4.9*d,extent*d,65*s,extent*s,0,[.485,.779,.46])
      slab.plane(4.91*d,5.36*d,65*s,extent*s,.012,tint(concrete,.71))
      slab.plane(6.7*d,8.4*d,65*s,extent*s,.026,tint(concrete,.89))
    }
    for(const lot of lots){
      const sun=rand(.895,1.1)
      const zAt=v=>lot+s*v
      const beds=[[-11,2.3],[7.9,11]]
      // No turf below the sloped driveway aperture.
      for(const [lo,hi] of beds) {
        grass.patch([5.05,5.145,5.55,6.117,6.6,6.7],seq(Math.ceil((hi-lo)*1.6),lo,hi),(u,v)=>{
          const ao=1-.31*bell((u-5.07)/.13)-.37*bell((u-6.7)/.084)-.29*bell((v+7.3)/.91)*bell((u-5.8)/.82)
          return [s*u,.14,zAt(v),tint(verge,ao*sun*rand(.92,1.12))]
        })
      }
      // Grass under the residence slabs is a centimetre below their tops.
      grass.patch([8.4,8.51,9.04,9.8,10.79,11.8,12.7,13.81,14.92,16.34,18,22,28,37,50,94,extent],
        seq(31,-11,11),(u,v)=>{
          const ao=.996-.23*bell((u-8.415)/.154)-.28*bell((u-15.3)/1.21)
          const stripes=1+.037*cos(v*3.8-.42*u)
          const dry=.101*sin(.417*v+2.05*u+lot)
          return [u*s,.14,zAt(v),tint([.362+dry,.832+dry*.39,.45+dry*.21],ao*stripes*sun*rand(.9,1.09))]
        })
      // A cast apron slopes from 12 mm at the lip up to sidewalk elevation.
      // Its edge walls meet the 140 mm turf without a coplanar overlay.
      for(const k of sides){
        const at=5.1+1.4*k
        slab.patch([5.05,5.122,5.871,6.615,6.7],[-1.4,-1.385,-1.32,-.83,-.62,-.19,.174,.61,.864,1.31,1.386,1.4],(u,v)=>{
          const grooves=1-.55*bell((1.4-abs(v))/.013)-.083*bell((.73-abs(v))/.181)
          const y=.012+.138*(u-5.05)/1.65
          const shade=grooves*(u===5.05?.7:u===6.7?.49:.946)
          return [s*u,y,zAt(at+v),tint(concrete,shade*sun)]
        })
        const edge=zAt(5.1+2.8*k)
        const meet=5.05+1.65*(.14-.012)/.138
        const sections=[[4.9,0,0],[5.05,.012,.14],[meet,.14,.14],[6.7,.15,.14]]
        slab.patch(sections,[0,1],([u,ramp,lawn],t)=>[s*u,ramp*(1-t)+lawn*t,edge,tint(concrete,.65)],k<0)
      }
      // A clean trowelled margin on each individually poured sidewalk panel.
      const joins=[-11,-9.1,-7.2,-5.3,-3.4,-1.5,.4,2.3,3.7,5.1,6.5,7.9,9.45,11]
      for(let j=1;j<joins.length;j++){
        const a=joins[j-1],c=joins[j],shade=rand(.892,1.05)
        slab.patch([6.7,6.731,6.799,8.29,8.368,8.4],[a,a+.009,a+.031,a+.072,c-.072,c-.031,c-.009,c],(u,v)=>{
          const d=min(v-a,c-v)
          const edge=min(u-6.7,8.4-u)
          const band=d<.004?.173:d<.016?.736:d<.062?1.066:1
          const rim=edge<.01?.678:edge<.073?1.065:1
          return [s*u,.15,zAt(v),tint(concrete,shade*band*rim)]
        })
      }
      for(const u of [6.7,8.4]){
        slab.patch([.14,.15],[-11,11],(y,v)=>[s*u,y,zAt(v),tint(concrete,.47)],u===8.4)
      }

      // Narrow concrete gutter plus a rolled curb. These have independent
      // expansion joints and dark seams where asphalt meets the channel.
      const joints=[-11,-7.7,-4.4,-1.05,2.3,5.1,7.9,11]
      for(let j=1;j<joints.length;j++){
        const a=joints[j-1],c=joints[j],drive=a>=2.3 && c<=7.9
        const levels=[a,a+.012,a+.079,(a+c)*.5,c-.079,c-.012,c]
        const cast=rand(.786,.901)
        const shade=(v,f)=>tint(concrete,f*cast*(min(v-a,c-v)<.006?.31:1))
        slab.patch([[4.60,.16],[4.635,.56],[4.778,.71],[4.865,.57],[4.9,.283]],levels,
          ([u,f],v)=>[s*u,0,zAt(v),shade(v,f)])
        slab.patch([[0,.513],[.15,.95],[.869,1.053],[1,.863]],levels,
          ([t,f],v)=>[s*(4.9+.15*t),t*(drive?.012:.14),zAt(v),shade(v,f)])
      }
    }
    for(const corner of sides){
      const z=55*corner
      for(const section of [[[4.9,0],[5.05,.14],[6.7,.14]],[[6.7,.15],[8.4,.15]],[[8.4,.14],[extent,.14]]]){
        slab.patch(section,[0,1],([u,h],t)=>[s*u,t*h,z,tint(concrete,t?.821:.385)],s*corner>0)
      }
    }
  }
}

// Irregular but continuous routes keep even short hairlines from looking like
// straight decals. The central strip in each seal is a little darker.
function repairs(layers,rand) {
  const {seal,repair}=layers
  function split(a,b,steps,amount,path) {
    if(steps===0){path.push(b); return}
    const dx=b[0]-a[0],dz=b[1]-a[1],w=rand(-amount,amount)
    const mid=[(a[0]+b[0])*.5+w*dz,(a[1]+b[1])*.5-w*dx]
    split(a,mid,steps-1,amount*.867,path)
    split(mid,b,steps-1,amount*.867,path)
  }
  function fissure(a,b,width,steps=5,amount=.159) {
    const path=[a]
    split(a,b,steps,amount,path)
    const points=path.map(([x,z],i)=>{
      const p=path[max(0,i-1)],q=path[min(path.length-1,i+1)]
      const dx=q[0]-p[0],dz=q[1]-p[1]
      const r=width*rand(.545,1.146)*(i&&i<path.length-1?1:.08)/max(.0001,Math.hypot(dx,dz))
      return [x,z,r*dz,-r*dx,rand(.85,1.16)]
    })
    seal.patch([[-1,.876],[-.428,.523],[0,.252],[.491,.493],[1,.876]],points,
      ([d,g],[x,z,dx,dz,k])=>[x+d*dx,.00276,z+d*dz,tint(charcoal,k*g)])
    return path
  }
  for(const [a,b,w] of [
    [[-4.51,-47.3],[2.68,-46.1],.018],[[2.42,-32.2],[2.37,-25.2],.021],
    [[-.35,-20.56],[1.17,-17.15],.013],[[-4.47,-13.65],[.71,-12.21],.037],
    [[3.93,-6.3],[2.85,-2.71],.021],[[-2.52,-2.75],[-2.29,3.17],.03],
    [[-4.55,5.09],[-.43,4.68],.026],[[.432,5.031],[3.642,5.829],.019],
    [[2.13,10.18],[2.45,13.81],.009],[[-3.09,17.76],[.21,19.43],.017],
    [[-2.4,22.21],[-2.17,31.3],.023],[[-.145,36.91],[4.22,35.76],.029],
    [[.16,43.27],[-1.652,46.74],.028],
  ]) {
    const path=fissure(a,b,w)
    for(let i=0;i<4;i++){
      const p=path[Math.floor(rand(2,path.length-2))]
      const q=[max(-4.52,min(4.52,p[0]+rand(-.63,.63))),p[1]+rand(-.64,.64)]
      fissure(p,q,w*rand(.19,.43),3,.229)
    }
  }
  for(let i=0;i<57;i++) {
    const a=(rand()>.5?1:-1), z=rand(-53,53)
    fissure([4.575*a,z],[rand(3.7,4.5)*a,z+rand(-.59,.59)],.009,3,.203)
  }

  // Utility trench repairs have discrete cut edges and slightly newer aggregate.
  for (const [x,z,w,d,skew] of [[-2.475,-36,3.57,.83,.024],[3.282,-24.26,2.34,1.19,-.069],
    [-1.928,-7.281,.79,2.31,.083],[3.494,2.34,1.992,.613,.041],[-3.46,13.17,1.967,.968,-.043],
    [.682,24.62,1.17,2.19,-.01],[-1.046,40.39,2.61,.681,.06]]) {
    const shade=rand(.8,.996)
    repair.patch(seq(11,-.5,.5),seq(8,-.5,.5),(u,v)=>{
      const edge=abs(v)>.499||abs(u)>.499
      const wear=shade*rand(.96,1.04)*(edge?.739:1)
      return [x+w*u-d*v*skew+rand(-.017,.017),.0015,z+d*v+w*u*skew+rand(-.015,.015),tint(charcoal,wear)]
    })
    const a=[x-w*.5+d*.5*skew,z-d*.5-w*.5*skew]
    fissure(a,[a[0]+w,a[1]+w*skew],.021,4,.022)
  }
}

function paint(layers,rand){
  const {mark}=layers
  const white=rgb(0xdad7c7), yellow=rgb(0xd5a343)
  function stripe(x,z,w,d,c,n=12){
    const along=w>d
    const across=[-.5,-.44,-.06,.454,.5]
    const length=seq(n,-.5,.5)
    mark.patch(along?length:across,along?across:length,(u,v)=>{
      const edge=abs(along?v:u)>.499
      const k=edge?rand(.44,.81):rand(.84,1)
      const jitter=()=>edge?rand(-1,1)*min(.009,.035*min(w,d)):0
      return [x+w*u+jitter(),.003,z+d*v+jitter(),tint(c,k)]
    })
  }
  for(const s of sides){
    stripe(s*2.305,-s*53.26,4.33,.413,white,33)
    stripe(.013,-s*50.056,.091,6.69,yellow)
    stripe(-s*2.31,-s*66.54,4.38,.396,white)
    for(const k of sides){
      // Through street has a double yellow, interrupted at the intersection.
      for(const line of sides)stripe(k*28.69,60*s+.103*line,44.4,.106,yellow,16)
      stripe(k*27.61,55.43*s,39.74,.09,white,14)
    }
  }
}

function ironwork({iron,seal},rand){
  const dark=rgb(0x1f1e1c),rim=rgb(0x504a42),cast=rgb(0x393735),edge=rgb(0x666059)
  function cover(x,z,r){
    const angles=seq(39,0,PI*2)
    const profile=[[.001,.005,dark],[.082,.005,cast],[.115,.008,edge],[.125,.003,cast],
      [.706,.003,cast],[.739,.006,edge],[.758,.004,rim],[.791,.005,cast],
      [.811,.002,dark],[.839,.003,dark],[.853,.006,edge],[.908,.005,rim],
      [.93,.001,dark],[1,.001,rim]]
    iron.patch(angles,profile,(a,[k,y,c])=>[x+r*k*cos(a),y,z+r*k*sin(a),c],true)
    const phase=rand(0,PI)
    for(const [count,lo,hi] of [[10,.163,.291],[17,.351,.472],[25,.541,.674]]){
      for(let j=0;j<count;j++){
        const a=phase+j*PI*2/count
        const at=(t,k)=>{
          const angle=a+(t+.517*(k-lo))*PI*2/count
          return [x+k*r*cos(angle),abs(t)>.12?.0031:.006,z+k*r*sin(angle),abs(t)>.12?dark:rim]
        }
        iron.patch([-.212,-.094,.088,.198],[lo,hi],at,true)
      }
    }
    for(let a of seq(4,phase,phase+2*PI).slice(1)){
      const point=(t,v)=>[x+r*(.664*cos(a)+cos(t)*v),.0071,z+r*(.664*sin(a)+sin(t)*v),dark]
      iron.patch(seq(8,0,2*PI),[.001,.044],point,true)
    }
  }
  for(const [x,z,r] of [[-.762,3.627,.371],[.792,-19.39,.343],[-1.313,-45.76,.346],[.344,30.65,.36]])cover(x,z,r)

  for(const s of sides) for(const z of (s>0?[-50.5,-28.81,-3.951,17.026,42.408]:[-42.45,-10.53,9.462,30.35,51.52])){
    const g=(x0,x1,a,b,h,c)=>iron.plane(s*x0,s*x1,z+a,z+b,h,c)
    g(4.599,4.898,-.555,.555,.002,dark)
    g(4.617,4.879,-.542,.542,.003,edge)
    g(4.631,4.86,-.523,.523,.004,rim)
    g(4.664,4.844,-.486,.486,.005,dark)
    for(let i=-8;i<=8;i++) {
      const t=i*.056
      g(4.652,4.849,t-.008,t+.009,.007,rim)
      g(4.656,4.848,t+.005,t+.01,.008,edge)
    }
    g(4.738,4.755,-.493,.494,.0086,rim)
    for(const k of sides)g(4.746,4.767,.503*k,.519*k,.0087,dark)
    seal.plane(4.597*s,4.884*s,z-.564,z-.554,.002,dark)
  }
}

// Wind settles dry sycamore leaves against the lip, with occasional strays.
function drift({leaf},rand){
  const palette=[0x755535,0x91824b,0xa57633,0x998045,0xa48546,0x6b5d36,0x8b6038,0x645632].map(rgb)
  for(const s of sides)for(let j=0;j<48;j++){
    const center=rand(-54.7,54.7), n=rand(1,6)
    for(let i=0;i<n;i++){
      const x=s*(4.831-.863*Math.pow(rand(),4))
      const z=center+rand(-.387,.387)
      const c=palette[Math.floor(rand(0,palette.length))]
      const phi=rand(0,2*PI),size=rand(.036,.103)
      leaf.patch([-.5,0,.5],[[-.53,.09],[-.154,.503],[.024,.328],[.2,.43],[.497,.08]],(t,[v,k])=>{
        const u=t*k
        return [x+size*(u*cos(phi)-v*sin(phi)),.005+size*(abs(v)*.103+abs(t)*.123),
          z+size*(v*cos(phi)+u*sin(phi)),tint(c,t<0?.739:t===0?1.07:.954)]
      })
    }
  }
}

/** Add the road, curbs, approaches and lawn. The house slabs join at |x|=8.4. */
export function addRoad(scene,textures) {
  const root=new THREE.Group()
  root.name='Orange Grove • streets and verges'
  const rand=seeded(923124)
  const surface=(name,scale,roughness=.87)=>({
    map:textures[name],normalMap:textures[name+'Normal'],
    normalScale:new THREE.Vector2(scale,scale),roughness,
  })
  const overlay=(units)=>({polygonOffset:true,polygonOffsetFactor:-.48,polygonOffsetUnits:-units})
  const layers={
    street:batch(root,'Asphalt • collector and side streets',3.35,surface('asphalt',.499,.839)),
    repair:batch(root,'Asphalt • newer patches',2.3,{...surface('asphalt',.431),...overlay(1)}),
    seal:batch(root,'Asphalt • crack seals',1.283,{...surface('asphalt',.165,.615),...overlay(2)}),
    slab:batch(root,'Concrete • apron, curb and sidewalk',2.56,surface('concrete',.454,.875)),
    grass:batch(root,'Planting strips and lawns',1.156,surface('grass',.624,.955)),
    iron:batch(root,'Iron • storm grates and inspection covers',1,{metalness:.557,roughness:.63,...overlay(3)}),
    mark:batch(root,'Restriping',1,{roughness:.79,...overlay(2)}),
    leaf:batch(root,'Leaf litter • gutter',1,{roughness:.96,side:THREE.DoubleSide,...overlay(1)}),
  }
  paving(layers,rand)
  repairs(layers,rand)
  paint(layers,rand)
  ironwork(layers,rand)
  drift(layers,rand)
  for(const layer of Object.values(layers))layer.finish()
  scene.add(root)
  return root
}
