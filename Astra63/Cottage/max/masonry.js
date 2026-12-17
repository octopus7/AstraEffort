import {V,X,Y,Z,PI,cos,sin,abs,mix,clamp,seq,smooth,grain,min,max,floor,ceil,sqrt,pow,brick,lime} from './form.js'

// Stones are cut from a bulging rounded block. Corner rounding, coarse
// displaced knots and an irregular fracture grid give each stone its own cut.
export function rock(g,at,w,h,d,col,opt={}){
  const s=g.style(brick,col,opt.gain??g.rand(.92,1.08)), n=opt.grid??5
  const radii=[w/2,h/2,d/2], small=min(...radii)
  const rad=small*(opt.round??g.rand(.52,.82))
  const roty=opt.a??g.rand(-.055,.055), rotx=g.rand(-.031,.031), rotz=g.rand(-.043,.043)
  const dents=opt.rough??min(small*.102,4.2)
  const nodes=new Map()
  function node(i,j,k){
    const key=i*10000+j*100+k
    if(nodes.has(key))return nodes.get(key)
    const c=[i,j,k].map((id,a)=>{
      const f=(id>0&&id<n?g.rand(-.36,.36):0)
      const t=(id+f)*2/n-1
      return t*radii[a]
    })
    const r=c.map((x,a)=>clamp(x,-radii[a]+rad,radii[a]-rad))
    const normal=V(c[0]-r[0],c[1]-r[1],c[2]-r[2]).normalize()
    const p=V(...r).addScaledVector(normal,rad+g.rand(-dents*.76,dents))
    const e=1-max(abs(normal.x),abs(normal.z),abs(normal.y))
    const gain=1+g.rand(-.034,.034)+.11*e
    const abrade=clamp(e*1.98+.13+g.rand(-.16,.08))
    const a=p.x,b=p.z
    if(opt.taper){const f=1-opt.taper*p.y/h;p.x*=f;p.z*=f}
    p.applyAxisAngle(X,rotx).applyAxisAngle(Y,roty).applyAxisAngle(Z,rotz).add(at)
    const x=g.point(s,p,a+b*.27,p.y+b*.49,gain,abrade)
    nodes.set(key,x)
    return x
  }
  for(let l=0;l<3;l++)for(let side of [0,n])g.grid(n,n,(_,__,a,b)=>
    l===0?node(side,a,b):l===1?node(b,side,a):node(a,b,side),side===n,true)
}

export function buildShell(g,profile){
  // Solid plaster, including the irregular gable on both ends.
  for(let dir of [1,-1]){
    for(let side of [-1,1]){
      const s=g.style(lime,0xf3d2a4,g.rand(.977,1.018))
      const ridge=profile.cx(322*dir)
      g.grid(31,65,(u,t)=>{
        const x=mix(ridge-side*6,355*side,u)
        const y=mix(78,profile.h(abs(x-ridge)/profile.span(side,dir*322),dir*322)-45,t)
        const z=dir*(322+grain(s.seed,y/104+x/173)*1.1+grain(s.seed+1,x/78-y/157)*1.5)
        return g.point(s,V(x,y,z),x,y,1-.065*pow(u,7))
      },Z.clone().multiplyScalar(dir),true)
    }
    const s=g.style(lime,0xf0d0a6,1)
    g.grid(60,34,(u,t)=>{
      const z=mix(-325,325,u), y=mix(69,profile.h(.735,z)-74,t)
      const x=dir*(356+grain(s.seed,z/126-y/98)*2+grain(s.seed+1,y/170+z/107)*2.1)
      return g.point(s,V(x,y,z),z,y,1-.04*pow(abs(2*u-1),4))
    },X.clone().multiplyScalar(dir),true)
  }
  const stones=[0xa58b79,0xa48772,0x8a7268,0x8f766e,0xb09780,0xb39782,0x9b8478,0x907a72]
  // Coined corners, staggered joints, and slightly oversize blocks at grade.
  const row=(x1,x2,z1,z2,count,level)=>{
    const isX=x1!==x2,len=abs((x2-x1)+(z2-z1))
    let prev=0
    for(let i=0;i<count;i++){
      const next=i===count-1?1:(i+1+g.rand(-.22,.22))/count
      const span=(next-prev)*len+4,t=(next+prev)/2
      const x=mix(x1,x2,t),z=mix(z1,z2,t)
      const depth=g.rand(85,112)+(level?0:8)
      const h=(level?79:81)+g.rand(-6,7)
      rock(g,V(x,level?102:29,z),isX?span:depth,h,isX?depth:span,g.pick(stones),{grid:5})
      prev=next
    }
  }
  for(let level of [0,1]){
    const d=level?405:306, c=level?258:360
    row(-d,d,-314,-314,level?6:5,level)
    row(-d,-230,316,316,1,level)
    row(30,d,316,316,level?3:2,level)
    for(let side of [1,-1])row(side*357,side*357,-c,c,level?4:6,level)
  }
  // Step with a broad pale worn tread and chipped edges.
  rock(g,V(-109,22,436),282,72,182,0xb49a85,{round:.54,a:-.028,rough:5,taper:.12,grid:9,gain:1.01})
}

export function chimney(g){
  const cx=250,cz=-249
  const tones=[0x927b70,0x998071,0x91796d,0x87726d,0xa88c74]
  for(let i=0;i<4;i++){
    let y=530+110*i
    let wid=151-i*2, dep=134-i*2
    for(let a of [-1,1])for(let b of [-1,1]){
      let x=cx+a*wid/4+(i%2?9:-6),z=cz+b*dep/4
      const w=wid/2+7+(i%2?-13:8)*a
      const d=dep/2+6
      rock(g,V(x,y,z),w,116,d,g.pick(tones),{grid:5,round:.56})
    }
  }
  // Dark flue, individually cut coping stones around all four sides.
  const y=944, s=g.style(brick,0x302522)
  g.beam(s,V(cx-49,920,cz),V(cx+49,920,cz),12,93,Z,{wavy:0,b:1})
  for(let f of [-1,1]){
    for(let i=-1;i<=1;i++){
      rock(g,V(cx+i*63,y,cz+f*61),69,69,55,g.pick(tones),{taper:.18,round:.49,grid:4})
    }
    rock(g,V(cx+f*69,y,cz),57,69,85,g.pick(tones),{taper:.18,round:.51,grid:4})
  }
}
