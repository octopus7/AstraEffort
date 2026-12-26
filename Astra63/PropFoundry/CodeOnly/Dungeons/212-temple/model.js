import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// 신전 상인방 • 4 m long, the bearing face is at y=0. Sit it directly across
// two column capitals at x=±1.65 m. Both end cuts are flush for a repeating run.
export const view = [.52,.34,1]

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
  const {rand,finish,emit,grid,post,done,group} = atelier(4212)
  group.name = '신전 상인방'
  const limestone=finish('Sanctuary limestone | buff and olive stains',.87)
  const paint=finish('Recessed frieze | malachite limewash',.88)
  const carving=finish('Wave scroll | rubbed sandstone highlights',.75,0,true)
  const gild=finish('Remnant gold ochre polychromy',.57,.21)
  const crack=finish('Spalled stone | exposed beds',.98,0,true)
  const lichen=finish('Aurelia lichen and dark wall moss',.95)
  const light=col('#b9a17b'), dark=col('#786854')
  function patina(x,y,z) {
    return sin(4*x+8*y+z)*.4+.36*cos(13*x-7*y+6*z)+.21*cos(17*z+x*26+28*y)+.09*sin(38*x-62*y)
  }
  const ivory=(x,y,z)=>dark.clone().lerp(light,clamp(.65+.42*patina(x,y,z)))
  const gold=(x,y,z)=>col('#925028').lerp(col('#d29b43'),.69+.31*patina(x,y,z))
  const blue=(x,y,z)=>col('#17393b').lerp(col('#3b726b'),clamp(.53+.75*patina(x,y,z)))
  // Profile sweeps from the soffit around both faces. Each fillet is a separate
  // edge in the moulding so the cornice also reads from below.
  const face=[
    [0,.19,.74],[0,.266,.73],[.008,.277,.87],[.016,.295,.94],[.019,.334,1],
    [.036,.352,1.05],[.092,.352,1],[.114,.346,1.09],[.121,.326,.84],
    [.128,.319,.69],[.149,.319,.92],[.156,.302,.7],[.16,.286,.56],
    [.189,.286,.85],[.25,.286,.97],[.33,.286,1],[.421,.286,.95],[.5,.286,.86],
    [.562,.286,.68],[.576,.286,.53],[.582,.319,.55],[.596,.34,.74],
    [.618,.342,.94],[.628,.347,.65],[.637,.367,.69],[.664,.371,.9],
    [.674,.366,.72],[.715,.348,.58],[.748,.348,.54],[.756,.391,.68],
    [.766,.414,.8],[.784,.425,.98],[.804,.427,1.13],[.81,.422,.75],
    [.82,.412,.7],[.859,.43,1],[.895,.461,1],[.916,.492,.91],[.93,.5,1.07],
    [.99,.5,.94],[1.01,.48,1.07],[1.016,.452,1.05],[1.016,.32,.98],[1.016,.16,1]
  ]
  const profile=face.concat(face.slice().reverse().map(([y,z,l])=>[y,-z,l]),[face[0]])
  const L=72
  function distance(i) {
    if(i<=1) return -2+i*.023
    if(i>=L-1) return 2-(L-i)*.023
    return mix(-1.977,1.977,(i-1)/(L-2))
  }
  const losses=[[-1.81,.16,.087],[-1.31,.083,.044],[-.58,.067,.021],[.83,.194,.032],[1.43,.098,.095],[1.79,.061,.032]]
  function node(i,j) {
    const [y,z]=profile[j], x=distance(i), sign=Math.sign(z)
    const bevel=i===0 || i===L ? 1 : 0
    const damage=losses.reduce((s,[u,w,h])=>s+max(0,1-abs(x-u)/w)*h,0)
    const chip=damage*(sign>0?1:.34)*clamp((abs(z)-.325)*7)*clamp((y-.825)*6)
    const nick=(max(0,1-abs(x+.79)*9)*.045+max(0,1-abs(x-1.87)*11)*.026)*clamp((.135-y)*9)
    const grain=patina(x,y,z)
    let py=y+.0035*grain*clamp(y*8)-.76*chip+.71*nick
    py+=bevel*(clamp((.16-y)*7)-clamp((y-.86)*7))*.021
    const pz=z+sign*(.004*grain-chip-.53*nick-.019*bevel)
    return [x,py,pz]
  }
  const last=profile.length-1
  function trim(first,end,mat,sample) {
    grid(mat,L,end-first,(u,v,i,j)=>{
      const row=j+first, p=node(i,row)
      const tone=sample(...p).multiplyScalar(profile[row][2]*(1+.044*sin(i*47+row*12)))
      const damp=clamp((p[1]-.77)*3)*clamp(.53+cos(p[0]*7-p[1]*12)-.35)
      tone.lerp(col('#656746'),damp*.47)
      if(mat===paint) {
        const stain=clamp((abs(p[0])-1.37)*2.8+sin(39*p[0]+p[1]*17)*.27)
        tone.lerp(col('#967e54'),stain*.48)
      }
      return [p,tone]
    })
  }
  for(const side of [1,-1]) {
    const back=side<0
    function band(a,b,m,p) {
      if (back) trim(last-1-b,last-1-a,m,p)
      else trim(a,b,m,p)
    }
    band(0,9,limestone,ivory)
    band(9,11,gild,gold)
    band(11,20,paint,blue)
    band(20,23,gild,gold)
    band(23,43,limestone,ivory)
    const cut=new THREE.Shape(profile.slice(0,-1).map((_,j)=>{
      const [,y,z]=node(side<0?0:L,j)
      return new THREE.Vector2(-side*z,y)
    }))
    emit(limestone,new THREE.ShapeGeometry(cut),ivory,[2*side,0,0],[0,side*PI*.5,0])
  }
  // Two weather-darkened dowel mortises in the upper bearing surface.
  grid(limestone,L,8,(u,v,i,j)=>{
    const p=lerp(node(i,43),node(i,44),v)
    const dx=abs(min(i,L-i)-6)
    const cut=clamp(2-dx)*clamp(3-abs(j-4))
    const shade=clamp(3-dx)*clamp(4-abs(j-4))
    p[1]-=.052*cut
    return [p,ivory(...p).multiplyScalar(.99-.68*cut-.09*shade)]
  })
  trim(last-1,last,limestone,ivory)
  // A low carved boss with an eight-sided bevel and closed planted back.
  function panel(x,y,z,w,h,d,s,b,base,flare=0) {
    const contour=[[-w/2+b,-h/2],[w/2-b,-h/2],[w/2,-h/2+b],[w/2,h/2-b],[w/2-b,h/2],
      [-w/2+b,h/2],[-w/2,h/2-b],[-w/2,-h/2+b]]
    const rings=[[0,.95,.95,.56],[d*.32,1,1,.71],[d*.81,1,1,.89],
      [d,.98-b/w,.986-b/h,1.12]]
    const on=(k,i)=>{
      const [dz,xs,ys]=rings[k], [dx,dy]=contour[i%8]
      return [x+s*dx*xs*(1+flare*dy/h),y+dy*ys,s*(z+dz)]
    }
    const [mat,brush]=base
    grid(mat,8,3,(u,v,i,j)=>{
      const p=on(j,i)
      return [p,brush(...p).multiplyScalar(rings[j][3])]
    },true)
    for (const j of [0,3]) {
      const points=[],uv=[]
      for(let i=1;i<7;i++) for (const k of j?[0,i,i+1]:[0,i+1,i]) {
        const p=on(j,k)
        points.push(...p);uv.push(.5+s*(p[0]-x)/w,.5+(p[1]-y)/h)
      }
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
      emit(mat,g,brush)
    }
  }
  // Convex stone ribbon, with a shadowed foot cut into the painted field.
  function relief(s,section,count,depth,theme) {
    const bands=[[-1,-.011,.43],[-.96,.46,.69],[-.68,.84,1],[.08,1,1.1],[.79,.82,.91],[1,-.011,.48]]
    grid(carving,count,bands.length-1,(u,v,i,j)=>{
      const [x,y,z,w]=section(u)
      const l=section(u-.0004), r=section(u+.0004), a=Math.atan2(r[1]-l[1],r[0]-l[0])
      const [k,d,f]=bands[j]
      const p=[x-w*k*sin(a),y+w*k*cos(a),s*(z+(d<0?d:d*depth*clamp(w/.026)))]
      return [p,theme(...p).multiplyScalar(f)]
    },false,s<0)
  }
  function disk(x,y,s,z,r,h,mat,brush,edges=12) {
    post(mat,brush,[x,y,z*s],[x,y,(z+h)*s],r,r*.92,edges)
  }
  for (const s of [1,-1]) {
    for(let j=-9;j<=9;j++) {
      const x=j*.21
      if(abs(x)<.345) continue
      panel(x,.711,.329,.129,.11-(s===1 && j===7?.039:0),.084,s,.014,[limestone,ivory],.13)
    }
    for(const dir of [-1,1]) {
      // Three running waves spring away from the central flower.
      for (let k=0;k<3;k++) {
        const x0=dir*(.639+.529*k)
        const path=t=>{
          const a=-PI*.78+t*PI*2.35
          const r=.222-.164*t
          return [x0+dir*cos(a)*r*1.21,.38+sin(a)*r,.285,.002+.049*sin(PI*t)**.82]
        }
        const safe=t=>path(clamp(t))
        relief(s,safe,34,.051,ivory)
        disk(x0,.38,s,.277,.031,.049,gild,gold)
        relief(s,t=>{
          const t0=clamp(t)
          return [x0+dir*(-.263+.159*t0),.514+.044*t0-.088*(1-t0)**2,.285,
            .001+.028*sin(PI*t0)**.87]
        },10,.028,gold)
      }
      panel(dir*1.921,.371,.274,.122,.441,.086,s,.012,[limestone,ivory],.06)
      panel(dir*1.921,.371,.345,.049,.345,.025,s,.011,[gild,gold])
    }
    panel(0,.393,.272,.698,.75,.165,s,.046,[limestone,ivory],.26)
    panel(0,.396,.418,.582,.645,.041,s,.036,[paint,blue],.19)
    disk(0,.397,s,.437,.269,.039,gild,gold,24)
    disk(0,.397,s,.452,.247,.034,limestone,ivory,24)
    disk(0,.397,s,.47,.226,.023,paint,blue,24)
    for(let j=0;j<8;j++) {
      const a=j*PI/4
      relief(s,t=>{
        const q=clamp(t), r=.036+.178*q
        return [cos(a)*r,.397+sin(a)*r,.49,.0015+.048*sin(PI*q)**.78]
      },10,.043,ivory)
    }
    disk(0,.397,s,.482,.071,.053,gild,gold)
    disk(0,.397,s,.531,.048,.018,limestone,ivory)
    panel(0,.768,.34,.848,.096,.131,s,.024,[limestone,ivory],.05)
  }
  function chipLine(path,s) {
    const pts=[]
    for(let n=1;n<path.length;n++) {
      const a=path[n-1],b=path[n], subdiv=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*4)
      for(let k=0;k<subdiv;k++) pts.push(lerp(a,b,k/subdiv))
    }
    pts.push(path.at(-1))
    grid(crack,2,pts.length-1,(u,v,i,j)=>{
      const [l,row]=pts[j], t=l+(u-.5)*(.24+.12*sin(j*.63))*sin(PI*(.03+.95*v))**.6
      const a=s===1?row:87-row, h=Math.floor(a), k=Math.floor(t)
      const p=lerp(lerp(node(k,h),node(k+1,h),t-k),lerp(node(k,h+1),node(k+1,h+1),t-k),a-h)
      p[2]+=s*.0032;p[1]+=clamp((row-37)*.38)*.003
      return [p,col(i===2?'#baa281':'#594631')]
    })
  }
  chipLine([[58,43],[60.6,41],[61.16,40],[61.6,38],[61.19,36],[61.31,34],[61.18,31],[60.7,29],[61,26]],1)
  chipLine([[5,42],[4.3,40],[4.6,36],[5.5,34],[5.85,29]],1)
  chipLine([[12,42],[13,39],[12.6,35],[14,31],[13.6,29]],-1)
  chipLine([[37.1,42],[38.6,40],[38.2,38],[38.7,36],[38.64,32],[38.9,30]],-1)
  for(const [x,s] of [[-1.81,1],[-1.51,1],[1.47,1],[.91,-1],[-1.42,-1]]) {
    for (let j=0;j<14;j++) {
      const px=x+(rand()-.5)*.27, pz=s*(.33+.094*rand())
      const i=clamp(.5+px/3.954)*70+1
      const [,y]=node(Math.round(i),s>0?41:46)
      const r=.022+rand()*.051
      const g=new THREE.IcosahedronGeometry(r,0)
      g.scale(1.32,.35,.8)
      const c=col('#465228').lerp(col('#818538'),rand())
      emit(lichen,g,(x,y,z)=>c.clone().multiplyScalar(.9+.4*y/r),[px,y-r*.075,pz],[.02,rand()*PI,0])
    }
  }
  return done()
}
