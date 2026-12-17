import * as THREE from 'three'

export const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z)
export const X = V(1), Y = V(0,1), Z = V(0,0,1)
export const { PI, sin, cos, abs, min, max, sqrt, floor, ceil, round, pow } = Math
export const mix = (x,y,t)=>x+(y-x)*t
export const clamp = (n,a=0,b=1)=>max(a,min(b,n))
export const smooth = t=>(t=clamp(t), t*t*(3-2*t))
export const ramp = (x,a,b)=>smooth((x-a)/(b-a))
export const seq = (count,fn)=>Array.from({length:count},(_,i)=>fn(i))
export const frac = x=>x-floor(x)
export const hash = x=>frac(sin(x*104.291+3.752)*4207.22)
export const noise = x=>mix(hash(floor(x)),hash(floor(x)+1),smooth(frac(x)))*2-1
export const grain = (n,t)=>noise(t+n*71.3)*.66+noise(t*3.11+n*63.3)*.34
export const colour = (rgb,k=1)=>[(rgb>>16)*k/255, (rgb>>8&255)*k/255, (rgb&255)*k/255]
export const brick = 0, timber = 1, lime = 2, clay = 3, soil = 4, herb = 5, glass = 6, metal = 7, gold = 8

// Interpolated profiles are in workshop units, 100 units per metre.
export function curve(points,t) {
  const n=points.length
  let i=0
  while (i<n-2&&t>points[i+1][0])i++
  const [x0,y0]=points[i], [x1,y1]=points[i+1], [xa,ya]=points[max(0,i-1)], [xb,yb]=points[min(n-1,i+2)]
  const s=(t-x0)/(x1-x0)
  return mix(y0,y1,smooth(s))+(s*(1-s)*(x1-x0))*((1-s)*(y1-ya)/(x1-xa)-s*(yb-y0)/(xb-x0))
}

export class Forms {
  constructor(){
    this.verts=[];this.paint=[];this.params=[];this.inds=[];this.uv=[]
    this.state=896614
  }
  rand(a=0,b=1){
    this.state=(Math.imul(1664525,this.state)+1013904223)>>>0
    return mix(a,b,this.state/4294967296)
  }
  pick(a){return a[floor(this.rand(0,a.length))]}
  style(kind,col,light=1,seed=this.rand(0,700)){
    const tint=Array.isArray(col)?col:colour(col,light)
    return {kind,tint,seed}
  }
  point(s,p,u,v,k=1,abrade=0) {
    let i=this.verts.length/3
    this.verts.push(p.x,p.y,p.z)
    this.paint.push(s.tint[0]*k,s.tint[1]*k,s.tint[2]*k)
    this.uv.push(u,v)
    this.params.push(s.kind,s.seed,abrade)
    return i
  }
  pos(i){return V().fromArray(this.verts,i*3)}
  tri(f,a,b,c){if(f)this.inds.push(a,b,c);else this.inds.push(a,c,b)}
  grid(m,n,sample,hint,checker=false){
    const vs=seq(m+1,i=>seq(n+1,j=>sample(i/m,j/n,i,j)))
    let ccw
    if (typeof hint==='boolean')ccw=hint
    else {
      const i=floor(m*.5),j=floor(n*.5)
      const base=this.pos(vs[i][j])
      const a=this.pos(vs[i+1][j]).sub(base), b=this.pos(vs[i][j+1]).sub(base)
      ccw=a.cross(b).dot(hint)>0
    }
    for(let i=0;i<m;i++) for(let j=0;j<n;j++){
      let a=vs[i][j],b=vs[i+1][j],c=vs[i+1][j+1],d=vs[i][j+1]
      if(checker&&this.rand()>.5){
        this.tri(ccw,a,b,d);this.tri(ccw,b,c,d)
      }else{
        this.tri(ccw,a,b,c);this.tri(ccw,a,c,d)
      }
    }
    return vs
  }

  // A cut beam is a sequence of oriented cross sections. The four arrises
  // of every section have individually varying adze cuts and occasional dents.
  sweep(s,len,fn,opt={}){
    const step=opt.step||15, cuts=opt.cuts??ceil(len/step)
    const A=fn(.5)
    const b=min(opt.b??7,A.w*.58,A.h*.58,len*.22)
    const wavy=opt.wavy??1, gouges=opt.gouges??.9
    const trims=opt.open?0:min(b,len*.15)
    const seed=s.seed
    const frames=[]
    const at=t=>{
      const f=fn(t)
      const drop=trims*(1-clamp(min(t,1-t)*len/max(trims,.01)))
      const w=max(f.w-drop,.2),h=max(f.h-drop,.2)
      const widths=seq(4,c=>{
        const u=t*len
        const cut=max(0,noise(u/19+seed*7+c*8.1)-.39)
        const e=b*(1+wavy*.35*grain(seed+c*7,u/44)+gouges*1.6*cut)
        return min(e,w*.71,h*.71)
      })
      frames.push({...f,w,h,t,widths})
    }
    if(!opt.open)at(0)
    for(let i=0;i<=cuts;i++)at(mix(trims/len,1-trims/len,i/cuts))
    if(!opt.open)at(1)
    const m=frames.length-1
    // Measure the true run of each bend. Unroll the perimeter around a
    // hidden return edge so the face and the bevel share the same grain.
    frames[0].run=0
    for(let i=1;i<=m;i++)frames[i].run=frames[i-1].run+frames[i].p.distanceTo(frames[i-1].p)
    const widths=[A.w,A.h,A.w,A.h]
    const flat=widths.map(r=>2*(r-b))
    const chamfer=Math.SQRT2*b
    let cursor=0
    // The section runs around +B, +A, -B, -A in that order.
    const coords=(f,side,r,bev)=>{
      const a=side%2?f.h:f.w, d=side%2?f.w:f.h
      const start=f.widths[(side+3)%4], end=f.widths[side]
      const x=bev? a-(1-r)*end : mix(-a+start,a-end,r), y=bev?d-end*r:d
      const xa=side===0?x:side===1?y:side===2?-x:-y
      const ya=side===0?y:side===1?-x:side===2?-y:x
      return f.p.clone().addScaledVector(f.a,xa).addScaledVector(f.b,ya)
    }
    const cw=V().subVectors(fn(.56).p,fn(.44).p).cross(A.a).dot(A.b)>0
    const ends=[[],[]]
    for(let side=0;side<4;side++){
      const r0=side%2?A.h:A.w
      for(let bevel=0;bevel<2;bevel++){
        const n=bevel?1:max(1,ceil((r0-b)*2/step))
        const vs=this.grid(m,n,(i,j,k)=>{
          const f=frames[k],p=coords(f,side,j,bevel)
          const edge=bevel||k===0||k===m
          const e=(bevel?.68:(j===0||j===1)?.31:0)
          const gain=(f.ink??1)*(1+(bevel?.034:0))
          const across=cursor+(bevel?flat[side]+j*chamfer:flat[side]*j)
          return this.point(s,p,f.run,across,gain,edge?max(e,.5):0)
        },cw)
        for(let i=0;i<n;i++){ends[0].push(vs[0][i]);ends[1].push(vs[m][i])}
      }
      cursor+=flat[side]+chamfer
    }
    if(!opt.open)ends.forEach((loop,e)=>{
      const f=frames[e*m]
      const c=this.point(s,f.p,0,0,.89)
      const rim=loop.map(idx=>{
        const p=this.pos(idx), d=p.clone().sub(f.p)
        return this.point(s,p,d.dot(f.b),d.dot(f.a),.94,.55)
      })
      rim.forEach((idx,i)=>this.tri(cw!==Boolean(e),c,idx,rim[(i+1)%rim.length]))
    })
  }
  beam(s,p1,p2,width,depth,face=Z,opt={}){
    const L=p2.clone().sub(p1),len=L.length(),a=L.clone().cross(face).normalize(),b=a.clone().cross(L).normalize()
    const wav=opt.wavy??1,taper=opt.taper??0
    this.sweep(s,len,t=>{
      const n=grain(s.seed,len*t/92),m=grain(s.seed+3,len*t/128)
      const p=p1.clone().lerp(p2,t).addScaledVector(a,n*2.4*wav).addScaledVector(b,m*1.75*wav)
      const w=(width*.5-taper*(t-.5))*(1+wav*.028*m),h=depth*.5*(1+.023*n*wav)
      return {p,a,b,w,h}
    },opt)
  }
  // Ellipsoids and turned hardware are defined by profiles, not primitives
  // stored on disk. The positive profile axis passes through the centre.
  spindle(s,p,dir,profile,count=18,aspect=1){
    const u=dir.clone().cross(abs(dir.y)>.7?Z:Y).normalize()
    const v=dir.clone().cross(u).normalize()
    for(let i=0;i<profile.length-1;i++){
      const [a,b]=profile[i], [c,d]=profile[i+1]
      this.grid(count,1,(t,l)=>{
        const theta=t*PI*2,r=mix(b,d,l),h=mix(a,c,l)
        return this.point(s,p.clone().addScaledVector(dir,h).addScaledVector(u,cos(theta)*r).addScaledVector(v,sin(theta)*r*aspect),theta*r,h)
      },true)
    }
  }
  geometry(){
    const g=new THREE.BufferGeometry()
    const attr=(key,data,n=3)=>g.setAttribute(key,new THREE.Float32BufferAttribute(data,n))
    attr('position',this.verts);attr('pigment',this.paint);attr('grain',this.uv,2);attr('params',this.params)
    g.setIndex(this.inds)
    g.computeVertexNormals()
    return g
  }
}
