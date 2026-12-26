import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// 철못 박힌 말뚝 • the sunk portion of the oak stake is omitted. Soil line at y=0.
// The forged nails are through-nailed, with a head on the far side of each spike.
export const view=[.22,.255,1]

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
  const {rand,finish,grid,emit,post,done,group}=atelier(1468)
  group.name='철못 박힌 말뚝'
  const oak=finish('Weathered oak | ridged bark',.92)
  const sap=finish('Fresh adze marks | split sapwood',.81)
  const cuts=finish('Growth rings, resin and knife checks',.88,0,true)
  const iron=finish('Forged nail iron | polished edges',.39,.76)
  const bands=finish('Blackened steel | rust blued hoops',.53,.64)
  const hemp=finish('Hemp binding | twisted flax fibres',.89,0,true)
  const rust=finish('Iron scale and oxide trails',.87,.08,true)
  const N=48, M=31
  const phase=s=>s/N*tau
  const jitter=Array.from({length:N},()=>rand())
  const shoulder=Array.from({length:N},(_,i)=>1.14+.044*sin(phase(i)*4+.6)+.029*sin(phase(i)*7)+.015*jitter[i])
  const tip=[.042,1.453,-.032]
  const basal=(t,y)=>.146-.014*y+.023*exp(-8*y)+.006*cos(3*t+.4+y*.51)+.004*sin(t*6-y*1.8)
  const core=(y)=>[-.012*sin(y*4),y,.008*(1-cos(y*5))]
  function outer(i,y) {
    const k=(i%N+N)%N, t=phase(i)
    const a=t+.017*sin(11*t+y*11)+.071*cos(5*y)+.011*sin(t*3+24*y)
    const bark=(jitter[k]-.5)*.011+.006*sin(t*13+y*7)-.007*(k%4===0)+.002*cos(51*y+13*t)
    const r=basal(t,y)+bark
    const [x,,z]=core(y)
    return [x+r*sin(a),y,z+r*cos(a)]
  }
  function stem(i,j) {
    const k=(i%N+N)%N
    const y=j<M-2?j*1.038/(M-3):mix(1.038,shoulder[k],(j-M+3)/3)
    const [x,,z]=outer(i,y)
    return [x*(j===0?.966:1),y,z*(j===0?.966:1)]
  }
  function surface(t,y,r=0) {
    const k=Math.floor(t),v=y*(M-3)/1.038,j=Math.floor(v)
    const a=t-k,b=v-j
    const p=stem(k,j),q=stem(k+1,j),s=stem(k,j+1),w=stem(k+1,j+1)
    const vtx=a+b<=1?p.map((x,d)=>x+(q[d]-x)*a+(s[d]-x)*b):
      w.map((x,d)=>x+(s[d]-x)*(1-a)+(q[d]-x)*(1-b))
    vtx[0]+=sin(phase(t))*r
    vtx[2]+=cos(phase(t))*r
    return vtx
  }
  function grain(t,y) {
    return .34*sin(t*7+y*4)+.31*cos(t*13-y*5)+.21*sin(t*21+y*7)+.14*cos(t*4-y*12)
  }
  function wood(i,y) {
    const t=phase(i), f=grain(t,y)
    const shade=.82+.3*jitter[(i+N)%N]+.09*cos(y*14+t*4)
    const c=col('#743f25').lerp(col('#bd773c'),clamp(.46+.72*f+.18*sin(t*2)))
    c.lerp(col('#423226'),clamp(.86-y*4.7+.22*f))
    if(i%4===0) c.multiplyScalar(.62)
    return c.multiplyScalar(shade)
  }
  grid(oak,N,M,(u,v,i,j)=>{
    const p=stem(i,j)
    return [p,wood(i,p[1])]
  },true)
  function cap(mat,contour,center,tone,reverse=false,count=N) {
    const p=[],uv=[]
    for(let i=0;i<count;i++) {
      const a=contour(i),b=contour((i+1)%count)
      for(const v of [center,reverse?b:a,reverse?a:b]) {p.push(...v);uv.push(.5+v[0],.5+v[2])}
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    emit(mat,g,tone)
  }
  cap(oak,i=>stem(i,0),[0,0,0],'#503621',true)
  // Every cut is a ruled facet with a staggered shoulder. The last few
  // millimetres roll over the edge to prevent a zero-area pole.
  const planes=Array.from({length:12},(_,k)=>col('#ab5f2e').lerp(col('#d99149'),.28+.65*rand()))
  const shape=[0,.047,.156,.45,.73,.91,.973]
  function blade(i,u) {
    const k=Math.floor(i/4)*4
    const a=lerp(stem(k,M),stem(k+4,M),(i-k)/4)
    const b=stem(i,M)
    const p=lerp(b,a,clamp(u*3.9))
    p[1]=b[1]
    return lerp(p,tip,u)
  }
  grid(sap,N,shape.length-1,(u,v,i,j)=>{
    const k=Math.floor(i/4), c=planes[k].clone()
    if (i%4===0) c.multiplyScalar(1.18)
    if (i%4===3) c.multiplyScalar(.84)
    if (j===0) c.multiplyScalar(.61)
    return [blade(i,shape[j]),c.multiplyScalar(1+.064*cos(i+j*3))]
  },true)
  cap(sap,i=>blade(i,.973),tip,'#d99855')
  for(let k=0;k<42;k++) {
    const i=rand()*N, start=.02+rand()*.27, len=.073+rand()**2*.53
    const w=.12+rand()*.32
    const tint=col(k%4?'#97562c':'#eaaa54')
    grid(cuts,1,11,(u,v)=>{
      const a=i+(u-.5)*w*(.08+sin(v*PI))+.18*sin(v*3)
      const y=start+len*v, j=shape.findIndex(t=>t>y)-1
      const t=Math.floor(a), fy=(y-shape[j])/(shape[j+1]-shape[j])
      const on=k=>lerp(blade(t,shape[k]),blade(t+1,shape[k]),a-t)
      const p=lerp(on(j),on(j+1),fy)
      p[0]+=.0016*sin(phase(a));p[2]+=.0016*cos(phase(a))
      return [p,tint.clone().multiplyScalar(.82+.25*v)]
    })
  }

  // Raised lips of bark, hairline splits and growth lines bend around the knots.
  const knots=[[5.1,.54,.039],[-3.32,.76,.027],[19.95,.669,.044],[32.44,.436,.036],[39,.916,.026]]
  function strip(t,y,len,w,lean,kind,fade) {
    const rows=Math.ceil(len/.019)+1
    const c=col(kind===0?'#4d291b':kind===1?'#d28c48':'#93522b')
    grid(cuts,2,rows,(u,v,i,j)=>{
      const h=y+len*v
      let a=t+v*lean+.082*sin(v*4+t)+.04*sin(v*15+t)
      for(const [kt,ky,r] of knots) {
        const g=a-kt-Math.round((a-kt)/N)*N
        a+=Math.sign(g)*r*29*exp(-Math.pow((h-ky)/(r*1.65),2)-g*g/8)
      }
      a+=w*(u-.5)*(.073+sin(v*PI)**.84)
      const p=surface(a,h,.0015+(i===1?.0005:0))
      return [p,c.clone().multiplyScalar((i===2?1.25:.95)*(.71+.34*fade))]
    })
  }
  for(let k=0;k<115;k++) {
    const len=.056+rand()**2*.329, y=.018+(.985-len)*rand()
    strip(rand()*N,y,len,.096+rand()**2*.37,rand()-.5,k%3,rand())
  }
  for(const [t,y,r] of knots) {
    const rings=[.008,.19,.29,.36,.46,.71,.79,1,1.16]
    const colors=['#422417','#512b18','#9e5b2c','#d18642','#70391d','#b9753d','#5a311b','#aa6030','#815032']
    grid(cuts,17,8,(u,v,i,j)=>{
      const a=tau*u, w=r*rings[j]*(1+.053*sin(a*3))
      return [surface(t+(cos(a)*.7+sin(a)*.18)*w*51,y+w*sin(a),.0025+.005*(1-v)),
        col(colors[j]).multiplyScalar(.89+.22*cos(a+.82))]
    },true)
  }

  // Riveted wrought iron hoops follow the eccentricity of the log.
  function ring(t,y,r) {
    const a=phase(t), p=core(y), d=basal(a,y)+r
    return [p[0]+sin(a)*d,y,p[2]+cos(a)*d]
  }
  function hoop(y,h,delta) {
    const width=[-.51,-.49,-.44,-.37,.36,.43,.49,.51,.43,-.43,-.51]
    const radius=[.004,.013,.018,.019,.019,.019,.013,.004,-.014,-.014,.004]
    const shades=['#543925','#704832','#808284','#54565a','#4a4d54','#7b8184',
      '#aea790','#564334','#2e2d2c','#30282a','#543925']
    grid(bands,N,width.length-1,(u,v,i,j)=>{
      const t=i+delta,a=phase(t), cy=y+h*width[j]+.005*sin(a*3+y*7)
      const c=col(shades[j]).lerp(col('#94512e'),clamp(.16*sin(a*8)+.32*cos(a*6-delta*2)+.03))
      return [ring(t,cy,radius[j]),c.multiplyScalar(.9+.14*sin(a*11+j*.7))]
    },true)
    for(let i=0;i<8;i++){
      const t=i*6+delta
      const p=ring(t,y,.021)
      post(bands,'#302b2b',ring(t,y,.014),p,.021,.021,9)
      post(iron,'#a49988',p,ring(t,y,.029),.015,.012,7)
    }
  }
  hoop(.095,.081,1.4)
  hoop(1.014,.077,.47)
  // One billet, swaged square shoulders, and a flared peened head on the
  // reverse. The axes are staggered in height so they pass through cleanly.
  function nailSpike(y,angle,tilt,length,size,skew) {
    const dir=vec(sin(angle),tilt,cos(angle)).normalize(), tang=vec(cos(angle),0,-sin(angle))
    const up=vec().crossVectors(dir,tang).normalize(), c=vec(...core(y))
    const root=basal(angle,y), back=basal(angle+PI,y)
    const roll=rand()*.84-.42
    const right=tang.clone().multiplyScalar(cos(roll)).addScaledVector(up,sin(roll))
    const lift=up.clone().multiplyScalar(cos(roll)).addScaledVector(tang,-sin(roll))
    const section=[[-.76,1],[.76,1],[1,.76],[1,-.76],[.76,-1],[-.76,-1],[-1,-.76],[-1,.76]]
    const stages=[
      [-back-.048,1.36,'#888b8b'],[-back-.042,1.82,'#a49c90'],[-back-.022,1.83,'#595456'],
      [-back-.018,1.68,'#6c4432'],[-back-.017,.99,'#59423a'],[-back+.027,1,'#614234'],
      [root-.023,1,'#48322b'],[root+.005,1,'#6f4430'],[root+.048,.91,'#4b505a'],
      [root+length*.59,.76,'#646e75'],[root+length*.69,.69,'#828789'],[root+length,.041,'#c9c4ae']
    ]
    function point(i,j) {
      const [x,z]=section[i], [d,r]=stages[j]
      const flex=clamp((d-root)/length)**2
      return c.clone().addScaledVector(dir,d).addScaledVector(right,x*size*r+skew*flex)
        .addScaledVector(lift,z*size*r+.014*flex).toArray()
    }
    grid(iron,8,stages.length-1,(u,v,i,j)=>{
      const tone=col(stages[j][2]).multiplyScalar(i%2?.73:1.24)
      if(j>=7) tone.lerp(col('#894325'),clamp(.27*cos(i*34+j)-.076))
      return [point(i,j),tone]
    },true,true)
    for(const j of [0,stages.length-1]) {
      const pos=[],uv=[]
      for(let k=1;k<7;k++) for(const i of j?[0,k+1,k]:[0,k,k+1]) {
        pos.push(...point(i,j));uv.push(.5+.5*section[i][0],.5+.5*section[i][1])
      }
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
      emit(iron,g,(x,y,z)=>col('#756e66').lerp(col('#aea393'),.4+.33*cos(x*92+z*71+y*61)))
    }
    for(const s of [1,-1]) {
      const a=angle+(s===1?0:PI), t=a*N/tau
      const cy=y+(s===1?root:-back)*tilt
      const len=.012+rand()*.044
      grid(rust,3,7,(u,v)=>{
        const w=.083+(1-v)**2*1.65, p=surface(t+(u-.5)*w-.48*sin(cy*5)+.12*cos(v*8),cy-.013-v*len,.0021)
        return [p,col('#72351e').multiplyScalar(.75+.83*v)]
      })
    }
  }
  for(const args of [
    [.355,-1.16,.08,.197,.0185,.012],[.425,1.95,.1,.182,.017,-.01],
    [.496,3.25,.035,.18,.019,.019],[.547,1.13,.19,.262,.017,-.024],
    [.609,-1.51,.018,.248,.018,.023],[.681,-.32,.293,.24,.019,-.02],
    [.75,2.28,.07,.228,.018,.018],[.822,-1.096,.24,.233,.0195,-.012],
    [.905,1.71,.198,.208,.0175,.015]
  ]) nailSpike(...args)

  // Three laid strands spiral around the base. The tucked loop and the short
  // unlaid fibres meet at the front rather than terminating in open space.
  const rope=['#a3662d','#b47f41','#be884e']
  const coils=3.18
  const knotA=-.22
  for(let k=0;k<3;k++) grid(hemp,5,325,(u,v,i,j)=>{
    const t=knotA+tau*v*coils, a=k*tau/3+tau*coils*30*v
    const y=.18+.098*v+.0023*sin(t*5)+.0067*sin(a)
    const p=ring(t*N/tau,y,.016+.0067*cos(a))
    const r=.0089
    const offset=r*cos(u*tau)
    return [[p[0]+offset*sin(t),y+r*sin(u*tau),p[2]+offset*cos(t)],col(rope[k]).multiplyScalar(.9+.12*sin(a))]
  },true)
  function strand(points,r,shade) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>vec(...p)))
    if (r<.005) return emit(hemp,new THREE.TubeGeometry(path,6,r,5,false),shade)
    const count=30, frame=path.computeFrenetFrames(count,false)
    const pointsOnCurve=path.getSpacedPoints(count)
    for(let k=0;k<3;k++) grid(hemp,4,count,(u,v,i,j)=>{
      const p=pointsOnCurve[j].clone()
      const t=v*tau*path.getLength()/.061+tau*k/3
      p.addScaledVector(frame.normals[j],r*(.48*cos(t)+.59*cos(tau*u)))
      p.addScaledVector(frame.binormals[j],r*(.48*sin(t)+.59*sin(tau*u)))
      return [p.toArray(),col(shade).multiplyScalar(.82+.16*cos(t)+.093*k)]
    },true)
  }
  strand([ring(-1.7,.18,.017),[-.047,.19,.19],[-.01,.202,.198],[.035,.249,.203],[.077,.272,.181],
    [.107,.258,.154],[.138,.251,.125],ring(6.97,.277,.016)],.015,'#b47a3b')
  strand([[.084,.282,.152],[.077,.298,.177],[.057,.287,.205],[.029,.245,.214],
    [.016,.206,.205],[.036,.182,.187],[.03,.179,.148]],.014,'#c28946')
  strand([[.079,.255,.181],[.11,.217,.18],[.115,.187,.171],[.127,.15,.167]],.012,'#a66d32')
  for(let k=0;k<5;k++){
    const x=.122+rand()*.01,z=.162+rand()*.013
    strand([[x,.154,z],[x+.007,.146,z],[x+rand()*.027,.114+rand()*.02,z+rand()*.021]],.0038,rope[k%3])
  }
  return done()
}
