import * as THREE from 'three'

const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos
const v = (...a) => new THREE.Vector3(...a)
const col = (c, k=1) => new THREE.Color(c).multiplyScalar(k)

export const view = [0.56,0.53,1]

export function createProp() {
  const root = new THREE.Group()
  let seed = 66711
  const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296
  const range = (a,b) => a + (b-a)*random()
  const pick = a => a[Math.floor(random()*a.length)]
  const surfaces = []
  function surface(name,roughness,metalness=0) {
    const mat = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness})
    const data = {mat,p:[],n:[],c:[],uv:[],i:[]}
    surfaces.push(data)
    return data
  }
  let matrix = new THREE.Matrix4()
  function at(x,y,z,rx,ry,rz,fn) {
    const prev = matrix
    matrix = matrix.clone().multiply(new THREE.Matrix4()
      .makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
    fn()
    matrix = prev
  }
  function put(s,c,g,x=0,y=0,z=0,shade=null) {
    if(!g.attributes.normal) g.computeVertexNormals()
    const offset=s.p.length/3, {position:p,normal:n,uv}=g.attributes
    const normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix)
    const a=v(), b=v(), base=col(c)
    for(let i=0;i<p.count;i++) {
      a.fromBufferAttribute(p,i)
      const tint=shade ? shade(a,b.fromBufferAttribute(n,i),i) : 1
      a.add(v(x,y,z)).applyMatrix4(matrix)
      b.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix)
      s.p.push(a.x,a.y,a.z)
      s.n.push(b.x,b.y,b.z)
      s.c.push(base.r*tint,base.g*tint,base.b*tint)
      s.uv.push(uv?uv.getX(i):p.getX(i),uv?uv.getY(i):p.getY(i))
    }
    const idx=g.index
    for(let i=0;i<(idx?idx.count:p.count);i++) s.i.push(offset+(idx?idx.getX(i):i))
    g.dispose()
  }
  function finish() {
    for(const {mat,p,n,c,uv,i} of surfaces) {
      if(!i.length) continue
      const g=new THREE.BufferGeometry()
      for(const [key,a,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(a,size))
      g.setIndex(i)
      const mesh=new THREE.Mesh(g,mat)
      mesh.name=mat.name
      root.add(mesh)
    }
    return root
  }
  // Rectangular patch, parameter order defines the outer face.
  function sheet(s,c,nu,nv,point,shade) {
    const p=[],uv=[],idx=[]
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
      const u=i/nu,w=j/nv,k=p.length/3
      p.push(...point(u,w))
      uv.push(u,w)
      if(i&&j) idx.push(k-nu-2,k-nu-1,k, k-nu-2,k,k-1)
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    put(s,c,g,0,0,0,shade)
  }
  // Bevel stays within the outline's nominal depth.
  function slab(s,c,outline,depth,b=0,x=0,y=0,z=0,shade) {
    const shape=new THREE.Shape(outline.map(([a,b])=>new THREE.Vector2(a,b)))
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,steps:1,
      bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1})
    g.translate(0,0,b-depth/2)
    put(s,c,g,x,y,z,shade)
  }
  function lathe(s,c,profile,x=0,y=0,z=0,n=24,shade) {
    const g=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n)
    put(s,c,g,x,y,z,shade)
  }
  function pin(s,c,x,y,z,r,h,n=10,b=.15) {
    const e=Math.min(b*r,h*.29),t=h*.5
    lathe(s,c,[[0,-t],[r-e,-t],[r,-t+e],[r,t-e],[r-e,t],[0,t]],x,y,z,n)
  }
  function tube(s,c,pts,r,segments=12,sides=7,loop=false) {
    const path=new THREE.CatmullRomCurve3(pts.map(a=>v(...a)),loop)
    const g=new THREE.TubeGeometry(path,segments,r,sides,loop)
    put(s,c,g)
  }
  function ring(s,c,x,y,z,r,t,n=24,k=7) {
    put(s,c,new THREE.TorusGeometry(r,t,k,n),x,y,z)
  }
  function oval(s,c,x,y,z,w,h,d,n=10,k=6) {
    put(s,c,new THREE.SphereGeometry(1,n,k).scale(w,h,d),x,y,z)
  }

  // 고리 달린 말뚝 · one 94 cm oak hitching post. Place at y=0.
  const timber=surface('Split honey oak',.81)
  const cut=surface('Exposed cut end grain',.77)
  const iron=surface('Blackened wrought iron',.46,.62)
  const worn=surface('Rubbed iron ring',.32,.73)
  const brass=surface('Patinated bronze fittings',.38,.59)
  const gun=0x414650, dull=0x606069, gold=0xbd803d, light=0xe7ac62
  const outline=[[-.74,1],[.75,1],[1,.74],[1,-.71],[.73,-1],[-.68,-1],[-1,-.68],[-1,.73]]
  const faces=[0xc77b3c,0xd7924b,0xba7237,0xbd803e,0xb26b35,0xd08440,0xc07838,0xd38b45]
  const H=.938, bevel=.906
  const width=y=>.128-.009*y
  const point=(i,t,y,d=0,inset=0)=>{
    const [x0,z0]=outline[i], [x1,z1]=outline[(i+1)%8]
    const w=width(y)+d-inset
    return [(x0+(x1-x0)*t)*w,y,(z0+(z1-z0)*t)*w]
  }
  const levels=[0,.045,.07,.16,.185,.24,.33,.51,.62,.74,.777,.86,.884,bevel]
  function value(y) {
    const stain=1-.47*Math.pow(1-Math.min(1,y/.405),1.2)
    return stain*(1-.31*Math.exp(-Math.abs(y-.11)*22)-
      .31*Math.exp(-Math.abs(y-.818)*24))*(.9+.14*y)
  }
  const topY=(x,z)=>H+.061*x-.048*z
  function bevelPt(i,u,w){
    const [x,y,z]=point(i,u,bevel,0,(.021+.004*sin((i+u)*PI))*w)
    return [x,y+(topY(x,z)-y)*w,z]
  }
  for(let i=0;i<8;i++) {
    const c=faces[i], corner=i%2
    sheet(timber,c,4,levels.length-1,(u,w)=>point(i,u,levels[Math.round(w*(levels.length-1))]),
      (p,n,j)=>value(p.y)*(1+.09*sin(p.y*8+i)+.045*sin(j%5*4+i)))
    sheet(cut,col(c,1.32),4,1,(u,w)=>bevelPt(i,u,w),(p,n,j)=>.95+.12*sin(i+j))
    // The same knot bends both the light and dark grain on a face.
    const center=[.27,0,.59,0,.34,0,.68,0][i]
    const h=[.324,0,.546,0,.678,0,.241,0][i]
    const wy=i===2?.051:.038, wx=i===2?.144:.115
    const warp=(u,y)=>{
      const dx=(u-center)/wx, dy=(y-h)/wy
      return u+.029*sin(14*y+i)+.009*sin(31*y+i)+.014*sin(7*u+9*y)
        +(corner?0:Math.sign(dx)*wx*.94*Math.exp(-Math.abs(dx)*.54-dy*dy*.38))
    }
    const colors=[.51,.63,1.28,1.41,.75]
    const count=corner?4:18
    for(let j=0;j<count;j++) {
      const t=.043+.904*(j+random()*.66)/count
      const y0=range(.001,.79),y1=Math.min(bevel-.0005,y0+range(.053,.556))
      const thickness=range(.004,.016)*(corner?2:1)
      const f=pick(colors)
      sheet(timber,col(c,f),1,10,(u,w)=>{
        const y=y0+w*(y1-y0),x=warp(t,y)
        return point(i,Math.min(.998,Math.max(.002,x+(2*u-1)*thickness*(.08+sin(PI*w)))),y,.00035)
      },p=>value(p.y)*(1+.08*sin(p.y*8+i)))
    }
    if(!corner) {
      const knot=(a,r)=> {
        const y=h+wy*r*sin(a)
        const x=center+wx*r*cos(a)*(.94+.22*sin(a))+.01*r*sin(3*a)
        return point(i,x,y,.00069)
      }
      for(const [size,f,stroke] of [[1.22,.69,.041],[.96,.61,.11],[.78,1.36,.082],[.65,.56,.06],[.45,.48,.448]])
        sheet(timber,col(c,f),22,1,(u,w)=>knot(TAU*u,size-stroke*w),
          p=>value(p.y))
      // The tapered wound left by the knot's old branch.
      for(const side of [-1,1]) sheet(timber,col(c,.68),1,10,(u,w)=>{
        const t=h+wy*(.33+w*2.74)
        const x=center+side*wx*(1.2*(1-w)**2)+.044*w+(u-.5)*.018*(1-w)
        return point(i,x,t,.00066)
      },p=>value(p.y))
    }
  }
  // Uneven pale facets on the hewn top and off-centre growth rings.
  const edge=t=>{
    t=(t+8)%8
    return bevelPt(Math.floor(t),t-Math.floor(t),1)
  }
  for(const side of [1,-1]) {
    const coords=[]
    for(let j=0;j<32;j++) {
      const i=Math.floor(j/4),[x,y,z]=side>0?edge(j/4):point(i,(j%4)/4,0)
      coords.push(new THREE.Vector2(x,-side*z))
    }
    const g=new THREE.ShapeGeometry(new THREE.Shape(coords))
    g.rotateX(-side*PI/2)
    if(side>0){
      const p=g.attributes.position
      for(let k=0;k<p.count;k++) p.setY(k,topY(p.getX(k),p.getZ(k)))
      g.computeVertexNormals()
    }
    put(cut,side>0?0xd19a55:0x6e4128,g)
  }
  for(let j=0;j<8;j++) sheet(cut,j%3===1?0xa0683a:0xb0753b,36,1,(u,w)=>{
    const ang=TAU*u, r=.008+j*.009+.0026*(1-w)+.002*sin(ang*4+j*.3)+.002*sin(3*ang)
    const x=-.014+r*cos(ang),z=.019-r*.95*sin(ang)
    return [x,topY(x,z)+.0004,z]
  })
  for(const [i,t] of [[0,.68],[2,.27],[4,.33],[6,.69]]) {
    const [x,y,z]=bevelPt(i,t,1)
    sheet(timber,0x764b30,1,6,(u,w)=>point(i,1-t+.006*sin(w*12)+(u-.5)*.052*(1-w),.0002+.198*w,.00095))
    sheet(timber,0x714022,1,4,(u,w)=>point(i,t+.021*sin(7*w)+(u-.5)*.036*w,.844+.062*w,.00093))
    sheet(cut,0x814524,1,2,(u,w)=>{
      const p=bevelPt(i,t+(u-.5)*.037,w)
      p[1]+=.00065
      return p
    })
    sheet(cut,0x874d2b,1,6,(u,w)=>{
      const [a,b,c]=bevelPt(i,t+(u-.5)*.036*(1-w)+.018*sin(16*w),1)
      const xx=a-.58*x*w, zz=c-.58*z*w
      return [xx,topY(xx,zz)+.0008,zz]
    })
  }

  // Bent flat bar, rolled at both edges, pinned on all four faces.
  function hoop(y,h){
    const cross=[[-.002,-h],[.01,-h],[.014,-h+.006],[.014,h-.006],
      [.01,h],[-.002,h],[-.002,-h]]
    for(let i=0;i<8;i++)for(let k=0;k<6;k++){
      sheet(iron,k===2||k===5?gun:dull,1,1,(u,w)=>{
        const [d,v]=cross[k+w]
        return point(i,u,y+v,d)
      },(p,n,j)=>.81+.14*(j>1)+.04*sin(i*5))
    }
    for(let j=0;j<4;j++) at(0,y,0,0,j*PI/2,0,()=>{
      const z=width(y)+.014
      for(const d of [-1,1]){
        oval(iron,0x282d37,d*.061,0,z,.017,.017,.0038,10,4)
        oval(brass,gold,d*.061,0,z+.003,.0125,.0125,.008,9,4)
      }
      for(let j=0;j<4;j++){
        const x=range(-.084,.066),w=range(.009,.026)
        sheet(worn,0x898480,1,1,(u,t)=>[x+u*w,h-.009+t*.0025*u,z-.009*h+.00016])
      }
    })
  }
  hoop(.11,.04)
  hoop(.816,.043)

  // Forged plate, through-bolts with washers, eye and freely hanging ring.
  const plaque=[[-.075,.701],[-.048,.714],[-.026,.741],[.026,.741],[.048,.714],
    [.075,.701],[.075,.563],[.042,.549],[.02,.524],[-.02,.524],[-.042,.549],[-.075,.563]]
  slab(iron,gun,plaque,.023,.005,0,0,.126,(p,n)=>.96+.2*(p.y-.63))
  for(const d of [-1,1]) {
    for(const j of [-1,1]) {
      const h=.632+d*.049
      ring(brass,0x8e582e,j*.052,h,.139,.011,.0038,12,5)
      oval(brass,light,j*.052,h,.139,.009,.009,.007,8,4)
    }
    at(0,.63+d*.05,.141,PI/2,0,0,()=>{
      pin(brass,gold,0,0,0,.032,.022,14)
      pin(iron,dull,0,.014,0,.024,.017,12)
    })
  }
  tube(iron,dull,[[0,.58,.149],[0,.58,.204],[0,.592,.226],[0,.624,.236],
    [0,.661,.228],[0,.68,.209],[0,.68,.148]],.017,21,9)
  // Hand-hammered hoop. High points are lighter where the rope rubs.
  const major=.153, tubeR=.021
  sheet(worn,0x75808a,60,12,(u,w)=>{
    const a=u*TAU,b=w*TAU,r=tubeR*(1+.038*sin(9*a)+.014*sin(5*b))
    const rho=major+.0007*sin(a*7)+r*cos(b)
    return [rho*cos(a),.465+rho*sin(a),.199+r*sin(b)]
  },(p,n)=>.69+.32*(p.y<.406)+.27*Math.max(0,n.z)+.08*sin(p.x*86+p.y*10))
  at(0,.311,.199,0,0,PI/2,()=>{
    pin(iron,0x4a525e,0,0,0,.024,.052,14)
    for(const d of [-1,1]) pin(brass,0xce8d45,0,.019*d,0,.025,.009,14)
  })
  return finish()
}
