import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// 돌 구유 • The carved limestone is 2.12 m long. Set directly on its two stone skids.
export const view = [.58,.58,1]

const vec = (x,y,z) => new THREE.Vector3(x,y,z)
const col = hex => new THREE.Color(hex)
const {sin, cos, PI, abs, min, max, exp, sqrt} = Math
const tau = 2*PI
const clamp = t => max(0,min(1,t))
const mix = (a,b,t) => a+(b-a)*t
const lerp = (a,b,t) => a.map((v,i) => mix(v,b[i],t))

// Emit each finish as one mesh. Vertex paint is evaluated in the part's own space.
function atelier(seed) {
  const group = new THREE.Group()
  const batches = new Map()
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296)
  function finish(name, roughness=.85, metalness=0, double=false) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,
      side:double ? THREE.DoubleSide : THREE.FrontSide})
    batches.set(mat,[])
    return mat
  }
  function emit(mat,g,paint,center,rotation) {
    const a = g.attributes.position, colors = []
    if (paint) {
      const sample = (typeof paint === 'function') ? paint : () => col(paint)
      for(let i=0;i<a.count;i++) colors.push(...sample(a.getX(i),a.getY(i),a.getZ(i),i).toArray())
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors,3))
    }
    if (!g.attributes.normal) g.computeVertexNormals()
    if (rotation) {
      if(rotation.isQuaternion) g.applyQuaternion(rotation)
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)))
    }
    if (center) g.translate(...center)
    batches.get(mat).push(g.index ? g.toNonIndexed() : g)
  }
  function grid(mat,n,m,sample,loop=false,flip=false) {
    const p=[], c=[], uv=[], idx=[]
    const stride=loop?n:n+1
    for(let j=0;j<=m;j++) for(let i=0;i<stride;i++) {
      const [pos, tint] = sample(i/n,j/m,i,j)
      p.push(...pos); c.push(...tint.toArray()); uv.push(i/n,j/m)
      if(j<m && i<n) {
        const a=j*stride+i, b=j*stride+(i+1)%stride
        if (flip) idx.push(a,a+stride,b,b,a+stride,b+stride)
        else idx.push(a,b,a+stride,b,b+stride,a+stride)
      }
    }
    const g=new THREE.BufferGeometry()
    for(const [name,v,size] of [['position',p,3],['color',c,3],['uv',uv,2]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(v,size))
    g.setIndex(idx)
    emit(mat,g)
  }
  function post(mat,paint,start,end,r1,r2=r1,n=8) {
    const dir = vec(...end).sub(vec(...start))
    const g=new THREE.CylinderGeometry(r2,r1,dir.length(),n)
    emit(mat,g,paint,lerp(start,end,.5),new THREE.Quaternion().setFromUnitVectors(vec(0,1,0),dir.normalize()))
  }
  function box(mat,paint,center,size,r,rot,segments=1) {
    emit(mat,new RoundedBoxGeometry(...size,segments,r),paint,center,rot)
  }
  function done() {
    for (const [mat,parts] of batches) if (parts.length) {
      const mesh = new THREE.Mesh(mergeGeometries(parts),mat)
      mesh.name = mat.name
      group.add(mesh)
    }
    return group
  }
  return {rand,finish,emit,grid,post,box,done,group}
}

export function createProp() {
  const {rand,finish,emit,grid,post,box,done,group} = atelier(28737)
  group.name = '돌 구유'
  const stone=finish('Pale honey limestone | mallet dressing')
  const moss=finish('Cushions of yellow green wall moss',.98)
  const cuts=finish('Limestone | spalls and fissures',.94,0,true)
  const bronze=finish('Forged iron | rust and rubbed edges',.54,.54)
  const water=finish('Still spring water | jade depth',.24,.06)
  const glint=finish('Sky on the water | broken reflections',.35,.08,true)
  const autumn=finish('Fallen copper beech leaves',.79,0,true)
  const ironPaint=(x,y,z,i)=>col('#51453c').lerp(col('#8e7560'),.47+.24*sin(x*32+y*46+z*64)+.09*cos(i))
  const swell=(x,y,z)=>.45*sin(x*5.7+y*8.2-z*9.2)+.33*cos(x*12.5-y*13.2+z*8.4)+.22*sin(x*31.1-y*35+z*45)

  // A clockwise walk around one plan. The inner and outer skin share a rim.
  const N=112
  function outline(t,w,d,r) {
    let i=((t%N)+N)%N, side=i>=56?-1:1
    i=i%56
    if (i<34) return [side*mix(-w+r,w-r,i/34),side*d,0,side]
    if (i<39) {
      const a=(i-34)*PI/10
      return [side*(w-r+r*sin(a)),side*(d-r+r*cos(a)),side*sin(a),side*cos(a)]
    }
    if (i<51) return [side*w,side*mix(d-r,-d+r,(i-39)/12),side,0]
    const a=(i-51)*PI/10
    return [side*(w-r+r*cos(a)),side*(-d+r-r*sin(a)),side*cos(a),-side*sin(a)]
  }
  const lipChips=[[3,1.1,.022],[8,.8,.038],[18.3,1.9,.012],[25,.85,.031],[32,1.15,.026],
    [40,1.7,.016],[47,.96,.037],[53.3,.95,.024],[62,1.3,.01],[70,1.5,.027],[86,.64,.032],[95,1.8,.018],[103,1.2,.03]]
  // y, half width, half depth, corner, brush value, darkening of the inner wall
  const profile=[
    [.135,.854,.315,.112,.58],[.147,.9,.355,.125,.79],[.172,.94,.39,.128,.95],
    [.207,.944,.393,.132,.91],[.22,.928,.38,.127,.72],[.232,.92,.375,.12,.69],
    [.257,.936,.384,.126,.85],[.29,.948,.39,.13,.9],[.334,.961,.40,.136,1],
    [.38,.974,.41,.141,1],[.426,.987,.42,.144,1],[.48,1,.432,.15,1],
    [.525,1.01,.441,.15,.96],[.545,1.012,.443,.15,.83],[.555,1.004,.437,.148,.63],
    [.568,1.006,.44,.15,.65],[.588,1.044,.474,.171,.88],[.606,1.057,.48,.18,.99],
    [.654,1.059,.48,.18,1.04],[.678,1.056,.476,.178,1.08],[.702,1.033,.455,.163,1.19],
    [.71,.997,.42,.147,1.13],[.707,.947,.375,.13,1.15],[.69,.914,.34,.118,1],
    [.658,.906,.331,.124,.92,1],[.612,.9,.327,.128,.83,1],[.585,.895,.323,.128,.63,1],
    [.535,.888,.315,.133,.54,1],[.41,.85,.288,.13,.53,1],[.335,.795,.239,.147,.54,1],
    [.313,.757,.197,.153,.63,1]
  ]
  function carved(t,j,offset=0) {
    const [y,w,d,r]=profile[j]
    let [x,z,nx,nz]=outline(t,w,d,r)
    const f=swell(x,y,z)
    const depth=lipChips.reduce((s,[u,b,h])=>s+h*exp(-Math.pow((t-u)/b,2)),0)
    const chip=depth*clamp((j-17)/2)*clamp((25-j)/3)
    const bevel=(j<22?-1:1)*chip*.74
    const wobble=.0076*sin(t*tau*5/N)+.0035*sin(t*tau*13/N)+.002*sin(t*tau*28/N)
    const shift=offset+bevel+wobble+.009*f+.002*cos(1.1*t+32*y)
    return [x+nx*shift,y+.007*cos(t*tau*5/N)+.003*sin(t*tau*18/N)+f*.005-chip,z+nz*shift]
  }
  // Inset decals follow the same piecewise linear surface as the stone.
  function point(t,v,h=.0017) {
    const i=Math.floor(t),j=Math.floor(v), a=t-i, b=v-j
    const p=carved(i,j,h), q=carved(i+1,j,h), r=carved(i,j+1,h), s=carved(i+1,j+1,h)
    return a+b<=1 ? p.map((x,k)=>x+(q[k]-x)*a+(r[k]-x)*b)
      : s.map((x,k)=>x+(r[k]-x)*(1-a)+(q[k]-x)*(1-b))
  }
  function lime(x,y,z,i=0) {
    const f=swell(x,y,z)
    const tone=col('#918b7d').lerp(col('#b19f84'),clamp(.53+.47*sin(x*4+y*8+z*6)+.22*f))
    tone.lerp(col('#62664f'),clamp((.33-y)*3.9 + f*.46+.18*cos(x*17+z*7+y*6)))
    return tone.multiplyScalar(1+.13*f+.067*sin(23*x+47*z+52*y)+.037*cos(i*47.8))
  }
  grid(stone,N,profile.length-1,(u,v,i,j)=>{
    const p=carved(i,j)
    const c=lime(...p,j*N+i)
    if (profile[j][5]) c.lerp(col('#578c7f'),clamp((.657-p[1])*4))
    if (i>=22 && i<=26) c.lerp(col('#73492c'),clamp((.6-p[1])*6)*.42*exp(-((i-24)**2)*.62))
    c.multiplyScalar(profile[j][4])
    return [p,c]
  },true)
  function cap(mat,bound,cy,color,reverse=false) {
    const p=[],uv=[]
    for(let i=0;i<N;i++) {
      const a=bound(i),b=bound((i+1)%N)
      for(const v of [[0,cy,0],reverse?b:a,reverse?a:b]) {p.push(...v); uv.push(.5+.45*v[0],.5+v[2])}
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    emit(mat,g,color)
  }
  cap(stone,i=>carved(i,0),.135,'#827666',true)
  cap(stone,i=>carved(i,30),.31,'#57695d')

  for(const side of [-1,1]) {
    const shoe=[[0,.183,.417,.055],[.014,.201,.437,.074],[.042,.204,.439,.071],
      [.087,.2,.432,.067],[.123,.189,.417,.056],[.148,.162,.386,.057],[.16,.15,.36,.054]]
    function foot(i,j) {
      const [y,w,d,r]=shoe[j]
      const [x,z,nx,nz]=outline(i,d,w,r)
      const s=.007*sin(.46*i+side)+.009*cos(i*.29)+.004*sin(i*1.1+j)
      return [side*.633-z-s*nz,y+(j===0 || j===6?0:.006*sin(.54*i+j*.5)),x+s*nx]
    }
    grid(stone,N,shoe.length-1,(u,v,i,j)=>{
      const p=foot(i,j)
      return [p,lime(...p,i).multiplyScalar([.57,.72,.81,.96,1.06,.8,.58][j])]
    },true)
    for (const j of [0,6]) {
      const underside=new THREE.Shape(Array.from({length:N},(_,i)=>{
        const [x,y,z]=foot(i,j); return new THREE.Vector2(x,j?-z:z)
      }))
      emit(stone,new THREE.ShapeGeometry(underside),'#6a6054',[0,shoe[j][0],0],[j?-PI*.5:PI*.5,0,0])
    }
  }
  function seam(path,width) {
    const samples=[]
    for(let j=1;j<path.length;j++){
      const a=path[j-1], b=path[j], n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*3.5)
      for(let k=0;k<n;k++) samples.push(lerp(a,b,k/n))
    }
    samples.push(path.at(-1))
    grid(cuts,2,samples.length-1,(u,v,i,j)=>{
      const [t,h]=samples[j]
      return [point(t+width*(u-.47)*(.12+.84*sin(v*PI))*(i===2?1.6:1),h),col(i===2?'#b7a88c':'#594e42')]
    })
  }
  seam([[8,25.9],[8.12,23],[8.02,22],[8.38,21],[8.02,19.3],[7.94,17],[8.26,16],[8.25,12.4],
      [8.85,11.65],[8.72,10.94],[9.1,10.22],[8.94,9.53],[9.42,8.92],[9.31,8.42],[10.32,7.22],[10.17,6.4],[10.65,5.1]],.31)
  seam([[8.88,11.57],[8.19,11.23],[7.57,11.26],[7.49,10.91],[6.7,10.54],[6.14,9.4]],.185)
  seam([[46.4,22.7],[47,19.8],[46.71,18.7],[47.22,17.2],[47.28,15.3],[47.63,14.2]],.22)
  seam([[69.76,23],[70.22,20],[70,16],[70.34,13],[69.6,11],[69.92,10.62],[69.31,9.84]],.235)
  for(let k=0;k<57;k++) {
    const t=rand()*N, h=rand()<.76?7.3+rand()*5:17.6+rand()*1.3
    const l=.06+rand()**2*.5,b=.045+rand()**2*.096
    const color=col(rand()<.75?'#8a7e6b':'#ded4b9')
    grid(cuts,3,1,(u,v)=>[point(t+l*(u-.5),h+(v-.5)*b*(.26+sin(PI*u))+.24*u),color])
  }
  // One old iron dog let into the split and a ring for a lead rope.
  box(bronze,ironPaint,[-.532,.705,.406],[.176,.023,.034],.008,[0,-.023,-.021])
  for(const x of [-.617,-.447]) box(bronze,ironPaint,[x,.692,.406],[.031,.052,.038],.006)
  const ringX=.399
  box(bronze,ironPaint,[ringX,.47,.438],[.113,.137,.034],.016,[-.216,0,.09])
  for (const x of [-.036,.036]) for (const y of [-.041,.041]) {
    post(bronze,'#c19a64',[ringX+x,.47+y,.441+y*.21],[ringX+x,.47+y,.462+y*.21],.011,.008)
  }
  emit(bronze,new THREE.TorusGeometry(.038,.012,7,14),ironPaint,[ringX,.468,.482],[0,PI*.5,0])
  emit(bronze,new THREE.TorusGeometry(.099,.0155,8,30),ironPaint,[ringX,.363,.493],[-.19,0,-.04])

  // Low mats are confined to wet, shaded stone edges.
  function cushion(t,j,count) {
    for(let k=0;k<count;k++) {
      const a=t+(rand()-.5)*3, b=j+(rand()-.5)*1.08
      const pos=point(a,b,.002)
      const radius=.015+rand()**1.4*.034
      const g=new THREE.IcosahedronGeometry(radius,0)
      g.scale(1+rand()*.5,.32+rand()*.36,.8)
      const c=col('#36441d').lerp(col('#73842f'),rand())
      emit(moss,g,(x,y,z)=>c.clone().multiplyScalar(1+y/radius*.57),pos,[.09,rand()*3,.04])
    }
  }
  for(const entry of [[3,4,13],[11,4,6],[28,4,11],[37,4,14],[47,4,9],[68,4,16],[76,4,8],[98,4,9],
      [1,15,8],[31,14,4],[44,14,7],[65,14,7],[100,14,6],[51,21,6],[0,21,5],[93,21,8]]) cushion(...entry)

  for(const [t,j] of [[2,4],[36,4],[67,4],[51,21],[.7,21],[84,4],[98,4]]) {
    const p=point(t,j,.003)
    for(let k=0;k<4;k++) {
      const ang=k*2.4+t, reach=.034+.05*rand()
      grid(autumn,5,2,(u,v)=>{
        const bend=u**1.6*reach, dx=(v-.5)*(.0008+.035*sin(u*PI))
        return [[p[0]+cos(ang)*bend-sin(ang)*dx,p[1]+reach*(1.5*u-u*u)-.3*abs(dx),
          p[2]+sin(ang)*bend+cos(ang)*dx],col('#314224').lerp(col('#889637'),u)]
      })
    }
  }
  const poolY=(x,z)=>.592+.00155*sin(x*17+z*34)+.0013*cos(z*44-x*8)
  function pool(t,r) {
    const [x,z]=outline(t,.926*r,.356*r,.135*r)
    return [x,poolY(x,z),z]
  }
  grid(water,N,21,(u,v,i,j)=>{
    const r=1-.985*v, p=pool(i,r),[x,y,z]=p
    const c=col('#1a4f52').lerp(col('#3e968a'),clamp(.62+.24*sin(x*7+z*5)+.21*sin(z*19+x*8)))
    c.lerp(col('#103236'),clamp((r-.68)*3.4))
    return [p,c]
  },true)
  cap(water,t=>pool(t,.015),.592,'#317f74')
  function stroke(cx,cz,r,a,b,w,hex) {
    grid(glint,16,1,(u,v)=>{
      const ang=mix(a,b,u), d=r+v*w*(.03+sin(PI*u))
      const x=cx+d*cos(ang),z=cz+d*sin(ang)
      return [[x,poolY(x,z)+.0016,z],col(hex)]
    })
  }
  for (const [r,a,b,w] of [[.11,.2,2.66,.008],[.115,3.26,5.43,.005],[.158,1.08,1.9,.009],
    [.163,3.44,5.72,.011],[.169,6.09,6.91,.006],[.22,.81,2.96,.005],[.227,3.8,4.72,.004]])
    stroke(.321,-.046,r,a,b,w,'#abe7d5')
  for(const [a,b] of [[5,12],[12.5,14],[23,34],[35,37],[43,49],[55,60],[65,80],[83,85],[92,103],[108,111]]) {
    grid(glint,19,1,(u,v)=>{
      const [x,,z]=pool(mix(a,b,u),.885+.006*sin(u*11)+v*.021*(.09+sin(PI*u)))
      return [[x,poolY(x,z)+.0019,z],col('#89caba')]
    })
  }
  function leaf(cx,cz,a,s,shade) {
    function p(t,v) {
      const width=(.012+max(0,sin(t*PI))**.7)*s*.286
      const x=cx+s*(t-.5)*cos(a)-width*v*sin(a), z=cz+s*(t-.5)*sin(a)+width*v*cos(a)
      return [x,poolY(x,z)+.003+.08*s*(abs(v)*sin(PI*t)+(t*2-1)**2),z]
    }
    grid(autumn,10,2,(t,v)=>[p(t,2*v-1),col(shade).multiplyScalar(.72+.42*t+.15*v)])
    for(let i=-2;i<8;i++) post(autumn,'#ffd07e',p(i/8,0),p((i+1)/8,0),.0017,.0013,4)
  }
  leaf(-.39,.072,-.52,.18,'#ee983d')
  leaf(-.59,.126,.73,.11,'#fdc344')
  leaf(.321,-.046,1.1,.124,'#efaf30')
  return done()
}
