import * as THREE from 'three'

export const view = [0.41, 0.45, 1]

// 붕괴한 석벽. Wall sockets at x = +/-2 m, y=0 footing.
// 1 m deep core, 0.5 m beds. Allow 1.65 m in front and 1.35 behind for fall.
export function createProp() {
  const root = new THREE.Group()
  root.name = '붕괴한 석벽'
  let seed = 106783
  const rnd = (a=0,b=1) => a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick = a => a[Math.floor(rnd(0,a.length))]
  const V = (x,y,z) => new THREE.Vector3(x,y,z)
  const tint = (c,k=1) => new THREE.Color(c).multiplyScalar(k)
  const batches = []
  function surface(name, roughness, both=false) {
    const pos=[],col=[],uv=[]
    const mat = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,
      side:both?THREE.DoubleSide:THREE.FrontSide})
    batches.push({mat,pos,col,uv})
    return function tri(a,b,c,x,y=x,z=x) {
      const n=b.clone().sub(a).cross(c.clone().sub(a))
      if (n.lengthSq()<1e-15) return
      const [i,j]=Math.abs(n.y)>Math.max(Math.abs(n.x),Math.abs(n.z)) ? ['x','z'] :
        Math.abs(n.x)>Math.abs(n.z)?['z','y']:['x','y']
      for (const p of [a,b,c]) {pos.push(p.x,p.y,p.z); uv.push(p[i],p[j])}
      for (const l of [x,y,z]) col.push(l.r,l.g,l.b)
    }
  }
  const stone=surface('Warm limestone • weathered beds and split faces',.88)
  const mortar=surface('Recessed umber lime mortar',1)
  const seam=surface('Pitch-dark fissures and fossil inclusions',.94,true)
  const green=surface('Soft olive wall moss',.97,true)
  const foliage=surface('Waxed ivy leaves and petioles',.65,true)
  const hues=['#aaa594','#a49c87','#9c9689','#928e82','#afa68d','#a49e90','#928d7e','#b4aa95']
  const greens=['#70813e','#949e49','#557538','#668242','#667c42','#8c963b']
  function stripe(fn,points,w,c,axis=V(0,0,1)) {
    let last
    const pairs=points.map((p,i)=>{
      const n=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)])
      const u=n.cross(axis).normalize().multiplyScalar(w*(1-i/points.length))
      const pair=[p.clone().add(u),p.clone().sub(u)]
      if(last) {
        fn(...last,pair[0],c)
        fn(last[1],...pair,c)
      }
      last=pair
      return pair
    })
    return pairs
  }
  // A clipped quadrilateral is lofted through two uneven chipped rims.
  // The narrower back rim is individually distressed, retaining the break outline.
  function block(o) {
    const {x,y,z=0,w,h,d,rise=h,cut=0,tilt=[0,0,0],swatch=pick(hues),loose=false}=o
    const rot = new THREE.Euler(...tilt,'YXZ')
    const point=(a,b,c)=>V(a,b,c).applyEuler(rot).add(V(x,y,z))
    const base = tint(swatch,loose?rnd(.84,1.09):rnd(.91,1.03))
    const corners=[[-w*.5,0],[w*.5,0],[w*.5-cut,rise],[-w*.5,h]]
    const poly=[]
    const unit=Math.min(h,w,rise,d)
    const bvl = Math.min(.047,unit*.105)
    for (let i=0;i<4;i++) {
      const a=corners[i],b=corners[(i+1)%4]
      const k=Math.min(.23,bvl/Math.hypot(b[0]-a[0],b[1]-a[1]))
      const t0=rnd(.65,1.7)*k,t1=1-rnd(.77,2)*k
      const lerp=(t,n=0)=>[a[0]+(b[0]-a[0])*t-(b[1]-a[1])*n,a[1]+(b[1]-a[1])*t+(b[0]-a[0])*n]
      poly.push(lerp(t0))
      if (rnd()<.78 && t1-t0>.32) {
        const t=rnd(t0+.12,t1-.12)
        poly.push(lerp(t-.075),lerp(t,rnd(.28,.97)*k),lerp(t+.09))
      }
      poly.push(lerp(t1))
    }
    const cy=(h+rise)*.25,cx=-cut*.25
    let lowest=Infinity
    const shade=(c,v,s)=>tint(c,(.73+.31*v/(h+rise)*2)*s)
    const rings=[0,1,2,3].map(k=>poly.map(([a,b])=>{
      const side=k<2?-1:1, rim=k===0||k===3
      const depth=rim ? d*.5 : d*.5-rnd(.78,1.36)*bvl
      const bevel=rim?rnd(.79,1.17)*bvl:0
      const px=a+(cx-a)*bevel*2/w,py=b+(cy-b)*bevel*2/Math.max(h,rise)
      const p=point(px,py,side*depth)
      lowest=Math.min(lowest,p.y)
      return {p,c:shade(base,py,rim?rnd(.98,1.1):rnd(.79,1.05))}
    }))
    const adjust=o.rest!==undefined ? o.rest-lowest : 0
    const project=(a,b,c)=>{const p=point(a,b,c); p.y+=adjust; return p}
    for(const ring of rings) for (const v of ring) v.p.y+=adjust
    for(let k=0;k<3;k++){
      for(let i=0;i<poly.length;i++){
        const j=(i+1)%poly.length
        const a=rings[k][i],b=rings[k][j],c=rings[k+1][j],e=rings[k+1][i]
        const factor=k===1?rnd(.9,1):rnd(1.05,1.18)
        stone(a.p,b.p,c.p,tint(a.c,factor),tint(b.c,factor),tint(c.c,factor))
        stone(a.p,c.p,e.p,tint(a.c,factor),tint(c.c,factor),tint(e.c,factor))
      }
    }
    for(const s of [-1,1]){
      const ring=rings[s>0?3:0]
      const mid=project(cx,cy,s*d*.5)
      for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+s+ring.length)%ring.length]
        stone(mid,a.p,b.p,base,a.c,b.c)
      }
      if(loose||unit<.24) continue
      const at=(u,v)=>project((u-.5)*w-cut*u*v,h*v*(1-u)+rise*v*u,s*(d*.5+.0017))
      const dim=tint(base,.62),bright=tint(base,1.17)
      // Irregular mineral streaks and a few shallow chisel pits.
      for(let i=0;i<5;i++){
        const u=rnd(.2,.75),v=rnd(.25,.78),r=rnd(.009,.043)
        const a=at(u-r,v),b=at(u+r*1.6,v+.01),c=at(u+r*.15,v-r*.82)
        seam(a,b,c,dim)
        seam(a,c,at(u+r*.24,v-r*1.17),bright)
      }
      if(rnd()<.44) {
        const u=rnd(.3,.72),sign=rnd()<.5?-1:1
        const q=[[u,.915],[u+.054*sign,.78],[u+.04*sign,.72],[u+.12*sign,.59],[u+.108*sign,.51],[u+.175*sign,.34]]
        const wall=tint(base,.28)
        stripe(seam,q.map(v=>at(...v)),.008,wall)
        stripe(seam,[at(...q[2]),at(u-.044*sign,.635),at(u-.078*sign,.52)],.0038,wall)
        stripe(seam,q.slice(0,4).map(([x,y])=>at(x+.011,y)),.003,bright)
      }
    }
  }
  function bed(l,r,level,h=.469,rise=h,cut=0) {
    const y=level*.5+(level?.015:0),d=rnd(.929,.998)
    const lGap=l===-2?0:.016,rGap=r===2?0:.016
    const x=(l+r+lGap-rGap)/2,w=r-l-lGap-rGap
    block({x,y,w,h,rise,cut,d})
    const col=tint('#514d43',rnd(.78,1))
    const bottom=level?-.019:0
    const leftEnd=l===-2 || (level>0 && l>0)
    const rightEnd=r===2 || r===[2,.36,-.2,-.5,-.8,-.74,-1.14,-1.49][level]
    const ml=l+(leftEnd?.07:0),mr=r-(rightEnd?.07:0)
    const up=level>0 && (rightEnd||leftEnd && l>0)?-.044:.011
    const ps = [[ml,bottom],[mr,bottom],[mr-cut,rise+up],[ml,h+up]]
    const rings=[-.426,.426].map(z=>ps.map(([x,v])=>V(x,y+v,z)))
    for(let i=0;i<4;i++) {
      const j=(i+1)%4, [a,b]=rings
      mortar(a[i],a[j],b[j],col)
      mortar(a[i],b[j],b[i],col)
    }
    const [a,b]=rings
    mortar(a[0],a[2],a[1],col);mortar(a[0],a[3],a[2],col)
    mortar(b[0],b[1],b[2],col);mortar(b[0],b[2],b[3],col)
  }
  // Running bond. The shear steps through stones as well as through joints.
  bed(-2,-1.1,0,.484); bed(-1.1,-.1,0,.484)
  bed(-.1,.98,0,.484,.39); bed(.98,2,0,.41,.484)
  bed(-2,-1.56,1); bed(-1.56,-.58,1); bed(-.58,.36,1,.462,.19,.2)
  bed(.99,2,1,.295,.46)
  bed(-2,-1.08,2); bed(-1.08,-.2,2,.47,.31,.23)
  bed(1.38,2,2,.255,.462)
  bed(-2,-1.64,3); bed(-1.64,-.5,3,.457,.43,.139)
  bed(1.58,2,3,.123,.31)
  bed(-2,-1.05,4); bed(-1.05,-.8,4,.452,.205,.065)
  bed(-2,-1.56,5); bed(-1.56,-.74,5,.47,.302,.126)
  bed(-2,-1.14,6,.47,.354,.092)
  bed(-2,-1.49,7,.325,.177,.085)

  const fallen=(x,y,z,w,h,d,rx,ry,rz,cut=.15)=>{
    block({x,y:0,z,w,h,d,rise:h*rnd(.58,.89),cut:w*cut,tilt:[rx,ry,rz],loose:true,rest:y})
  }
  fallen(.54,.375,0,.8,.32,.82,.02,-.06,.24)
  fallen(.92,.684,-.12,.52,.25,.51,.12,.56,-.26)
  fallen(-.33,0,.85,1.01,.51,.68,-.11,-.46,-.04)
  fallen(.83,0,.87,.87,.45,.67,.14,.26,.08)
  fallen(.29,.391,.85,1.16,.45,.62,-.42,-.31,-.65)
  fallen(-1.09,0,.73,.56,.28,.54,.1,.31,-.16)
  fallen(1.39,0,.69,.5,.33,.5,.03,-.66,.09)
  fallen(-.43,0,-.83,.93,.423,.69,.12,-.21,-.1)
  fallen(.58,0,-.81,.84,.5,.72,.02,.3,.11)
  fallen(.4,.406,-.71,.66,.47,.69,-.16,-.29,-.33)
  fallen(1.21,0,-.75,.48,.29,.55,.12,.45,.23)
  for(const [x,z,size] of [[-1.54,.67,.37],[-1.25,1.03,.24],[-.78,1.26,.41],[-.21,1.37,.34],[.22,1.42,.215],[1.06,1.38,.35],[1.37,1.17,.35],[1.65,.89,.23],[-1.12,-.69,.41],[.85,-1.21,.23],[-.83,-1.21,.29]]) {
    fallen(x,0,z,size,size*rnd(.43,.69),size*.73,rnd(-.33,.36),rnd(-1,1),rnd(-.25,.28),.23)
    for(let i=0;i<3;i++){
      const u=size*rnd(.17,.38)
      fallen(x+rnd(-.28,.28),0,z+Math.sign(z)*rnd(.1,.22),u,u*.51,u*.83,.13,rnd(-1,1),-.14,.22)
    }
  }
  // Scalloped moss pads, soft crowns with a dark lip.
  function pad(x,y,z,rx,ry,rz,axis=[0,0,0]) {
    const e=new THREE.Euler(...axis)
    x=THREE.MathUtils.clamp(x,-2+rx*1.15,2-rx*1.15)
    const at=(a,b,c)=>V(a*rx,b*ry,c*rz).applyEuler(e).add(V(x,y,z))
    const base=tint(pick(greens),.81)
    const count=9
    const loops=[[-.7,.74],[0,1],[.73,.76]].map(([t,r])=>Array.from({length:count},(_,i)=>{
      const a=i*2*Math.PI/count,k=rnd(.9,1.12)*r
      return at(k*Math.sin(a),t+rnd(-.1,.1),k*Math.cos(a))
    }))
    for (let i=0;i<count;i++) {
      const j=(i+1)%count
      const [a,b,c]=loops,low=tint(base,.33),mid=tint(base,.7),high=tint(base,1.2)
      green(a[i],a[j],b[i],low,low,mid);green(a[j],b[j],b[i],low,mid,mid)
      green(b[i],b[j],c[i],mid,mid,base);green(b[j],c[j],c[i],mid,base,base)
      green(c[i],c[j],at(0,1,0),base,base,high)
      green(a[j],a[i],at(0,-1,0),low)
    }
  }
  function cover(l,r,y,slope=0) {
    for(let x=l+.079;x<r;x+=rnd(.116,.213)) {
      const v=y+(x-l)*slope
      for(const z of [-.369,-.093,.183,.375]) {
        if(rnd()<.14)continue
        pad(x,v-.028,z,rnd(.126,.183),rnd(.054,.1),rnd(.145,.237),[0,0,Math.atan(slope)])
      }
    }
  }
  cover(-1.948,-1.57,3.845,-.33);cover(-1.57,-1.25,3.433,-.18)
  cover(-1.25,-.951,2.917,-.23);cover(-.968,-.693,1.938,-.08)
  cover(1.65,1.946,1.68,.42);cover(.988,1.361,.81,.16)
  function ivy(x,y,s,len,dx) {
    const count=Math.ceil(len/.106),phase=rnd(0,4)
    const pos=t=>V(x+t*dx+.044*Math.sin(t*8+phase),y-t*len,s*(.528+.018*Math.cos(t*9)))
    const sprig=[V(x,y+.02,s*.393)]
    for(let i=0;i<=count;i++) sprig.push(pos(i/count))
    stripe(foliage,sprig,.016,tint('#554925'))
    for(let i=0;i<count;i++){
      const t=i/count,p=pos(t),sign=i%2?1:-1
      const rad=rnd(.103,.159)*(1-.54*t)
      const angle=sign*rnd(.39,1.1)
      const at=(u,v,w)=>p.clone().add(V(rad*(u*Math.cos(angle)+v*Math.sin(angle)),rad*(u*Math.sin(angle)-v*Math.cos(angle)),s*rad*w))
      const outline=[[0,.08],[.47,-.17],[.45,.19],[.71,.36],[.35,.51],[0,1.21],[-.33,.51],[-.68,.36],[-.45,.21],[-.48,-.14]]
      const center=at(0,.39,.37)
      const ring=outline.map(([u,v])=>at(u,v,rnd(.07,.23)+v*.14))
      const c=tint(pick(greens),rnd(.69,1.17))
      const mid=tint(c,1.33)
      for(let j=0;j<ring.length;j++) {
        const a=tint(c,j<5?.93:.66)
        foliage(ring[j],ring[(j+1)%ring.length],center,a,a,mid)
      }
      foliage(at(-.038,.21,.361),at(.038,.21,.361),at(0,.92,.37),tint(c,1.45))
    }
  }
  for(const s of [-1,1]){
    ivy(-1.77,3.79,s,1.35,-.064);ivy(-1.62,3.734,s,.657,.141)
    ivy(-1.32,3.38,s,1.52,.04);ivy(-1.33,3.344,s,.79,.347)
    ivy(-.76,1.928,s,.832,-.129)
    ivy(1.85,1.728,s,.97,-.19);ivy(1.747,1.665,s,.479,-.232)
  }
  for(const {mat,pos,col,uv} of batches){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.computeVertexNormals()
    const mesh=new THREE.Mesh(g,mat)
    mesh.name=mat.name
    root.add(mesh)
  }
  return root
}
