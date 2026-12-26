import * as THREE from 'three'

const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos
const v = (...a) => new THREE.Vector3(...a)
const col = (c, k=1) => new THREE.Color(c).multiplyScalar(k)

export const view = [0.58,0.76,1]

export function createProp() {
  const root = new THREE.Group()
  let seed = 20887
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
  function box(s,c,x,y,z,w,h,d,b=0,shade) {
    b=Math.min(b,w*.29,h*.29,d*.29)
    if(!b) return put(s,c,new THREE.BoxGeometry(w,h,d),x,y,z,shade)
    const a=w/2-b, t=h/2-b
    slab(s,c,[[-a,-t],[a,-t],[a,t],[-a,t]],d,b,x,y,z,shade)
  }
  function round(s,c,x,y,z,w,h,d,b,shade) {
    b=Math.min(b,w*.31,h*.31,d*.31)
    const a=w/2-b, t=h/2-b, e=b*.58
    slab(s,c,[[-a+e,-t],[a-e,-t],[a,-t+e],[a,t-e],
      [a-e,t],[-a+e,t],[-a,t-e],[-a,-t+e]],d,b,x,y,z,shade)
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
  function rod(s,c,a,b,r,t=r,n=9) {
    const dir=v(...b).sub(v(...a))
    const g=new THREE.CylinderGeometry(t,r,dir.length(),n,1)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()))
    put(s,c,g,...v(...a).lerp(v(...b),.5).toArray())
  }
  function ring(s,c,x,y,z,r,t,n=24,k=7) {
    put(s,c,new THREE.TorusGeometry(r,t,k,n),x,y,z)
  }
  function oval(s,c,x,y,z,w,h,d,n=10,k=6) {
    put(s,c,new THREE.SphereGeometry(1,n,k).scale(w,h,d),x,y,z)
  }

  // 뚜껑 열린 물통 · the lid hinges about the back hoop, +Z is the catch.
  const wood=surface('Oiled chestnut staves',.68)
  const cut=surface('Cut oak rim and fitted boards',.6)
  const iron=surface('Blued steel hoops',.39,.66)
  const brass=surface('Warm brass hardware',.33,.68)
  const fibre=surface('Hemp carrying loops',.85)
  const water=surface('Clear turquoise water',.18,.18)
  const palette=[0xbc6f33,0xc98340,0xb56a31,0xca8243,0xb36a34,0xd38e48]
  const blue=0x445263, light=0x768187, gold=0xe3a348
  const count=16, step=TAU/count, H=.554
  const radius=y=>.239+.035*sin(y/H*PI*.90)+.026*y/H
  const profile=[.011,.078,.172,.276,.395,.48,H]
  const dark=0x4f2a1d

  // The dark backing closes the narrow gaps between split staves.
  lathe(wood,dark,[[0,0],[.23,0],...profile.map(y=>[radius(y)-.008,y-.004]),
    [.252,.546],[.262,.46],[0,.46]],0,0,0,48)
  lathe(cut,0x894524,[[0,.001],[.206,.001],[.219,.005],[.212,.01],[0,.01]],0,0,0,32)

  for(let i=0;i<count;i++) at(0,0,0,0,step*i,0,()=>{
    const base=pick(palette), delta=range(-.002,.002)
    const R=y=>radius(y)+delta
    const a=step*.493, cap=H+range(-.002,.003)
    const xyz=(ang,y,r)=>[sin(ang)*r,y,cos(ang)*r]
    // Soft facets curl around both sides of each stave.
    const corners=[[-a,-.028],[-a,-.004],[-a+.014,0],
      [0,.0007],[a-.014,0],[a,-.004],[a,-.028],[a-.014,-.031],[-a+.014,-.031],[-a,-.028]]
    const heights=[.002,...profile.slice(0,-1),cap-.004,cap]
    const top=(k,y,h=0)=>{
      const [ang,r]=corners[k]
      const inset=(y===cap||y===.002)?.003:0
      return xyz(ang,y,R(y)+r+(r<-.015?inset:-inset)+h)
    }
    sheet(wood,base,9,heights.length-1,(u,w)=>top(Math.round(u*9),heights[Math.round(w*(heights.length-1))]),
      (p,n,j)=>{
        const k=j%10
        let lit=k===0||k===9||k===6?.27:k>6?.7:k===1||k===5?.64:1
        const ao=1-.29*Math.exp(-Math.abs(p.y-.394)*29)-.27*Math.exp(-Math.abs(p.y-.078)*34)
        return lit*ao*(.66+.46*p.y/H+(k===2?.12:0))
      })
    for(const y of [.002,cap]) {
      const o=y===cap?1:-1
      sheet(cut,y===cap?0xe6aa63:0x80431f,4,1,(u,w)=>{
        const t=(2*u-1)*o
        return xyz(t*(a-.002),y,R(y)-.0035-.024*w)
      },(p,n,j)=>j<5?1.09:.78)
    }
    // Grain follows the flare, inlaid a fraction of a millimetre above the wood.
    for(let j=0;j<7;j++){
      const x=range(-.153,.153),y0=range(.014,.46),y1=Math.min(cap-.011,y0+range(.044,.246))
      const f=range(1.4,5.7),phase=range(0,TAU),thick=range(.0025,.0093)
      sheet(wood,col(base,j%3===0?1.37:.60),1,6,(u,w)=>{
        const y=y0+(y1-y0)*w
        const t=x+.008*sin(w*f+phase)+.0025*sin(w*10+phase)+thick*(2*u-1)*sin(w*PI)
        return xyz(t,y,R(y)+.0011-.0007*Math.abs(t)/a)
      })
    }
    if([0,3,7,10,14].includes(i)) {
      const h=range(.179,.308),t=range(-.074,.074)
      for(let j=0;j<2;j++) sheet(wood,col(base,j?.84:.54),14,1,(u,w)=>{
        const b=u*TAU,r=(1-j*.51)*(1-.27*w)
        return xyz(t+r*.042*cos(b)+.005*sin(2*b),h+.021*r*sin(b),R(h+.021*r*sin(b))+.0014)
      })
    }
  })

  function band(y,h,trim) {
    const r=radius(y)+.004,lo=-h/2,hi=h/2
    const a=radius(y+lo)+.006,b=radius(y+hi)+.006
    lathe(iron,blue,[[a-.013,lo],[a,lo],[a+.003,lo+.004],[b+.003,hi-.004],
      [b,hi],[b-.013,hi],[a-.013,lo]],0,y,0,48,(p,n)=>.88+.3*p.y/h)
    for(const [rad,dy] of [[a,lo+.007],[b,hi-.007]])
      lathe(trim?brass:iron,trim?0xb57835:light,[[rad+.002,dy-.002],
        [rad+.004,dy-.001],[rad+.004,dy+.001],[rad+.002,dy+.002]],0,y,0,48)
    for(let i=0;i<12;i++) at(0,y,0,0,TAU*(i+.5)/12,0,()=>{
      oval(brass,gold,0,0,r+.004,.007,.007,.0045,8,4)
    })
  }
  band(.065,.056,false)
  band(.388,.043,false)
  band(.504,.048,true)
  // Hand-bent iron loops, bundled rope and served ends, both sides.
  for(const side of [-1,1]) at(0,0,0,0,side*PI/2,0,()=>{
    const path=[[-.084,.402,.285],[-.086,.362,.327],[-.066,.293,.342],
      [-.032,.269,.347],[.029,.269,.348],[.067,.291,.341],[.087,.36,.329],[.084,.402,.285]]
    tube(fibre,0xbf843e,path,.015,32,9)
    const curve=new THREE.CatmullRomCurve3(path.map(p=>v(...p)))
    const frame=curve.computeFrenetFrames(128,false)
    for(let j=0;j<2;j++){
      const points=[]
      for(let k=0;k<=128;k++){
        const t=k/128,ang=TAU*14*t+j*PI
        points.push(curve.getPointAt(t).addScaledVector(frame.normals[k],.013*cos(ang))
          .addScaledVector(frame.binormals[k],.013*sin(ang)).toArray())
      }
      tube(fibre,j?0xe9ba70:0xd4a15c,points,.0037,128,4)
    }
    for(const d of [-1,1]) at(0,0,0,0,d*.296,0,()=>{
      round(brass,0xb67c33,0,.391,.296,.057,.067,.016,.005)
      ring(iron,blue,0,.394,.312,.021,.005,14,6)
      for(const e of [-1,1]) oval(brass,gold,e*.017,.409,.305,.005,.005,.004,7,4)
    })
  })
  // Water meniscus and a few broken, tapering sky reflections.
  const wave=(x,z)=>.465+.0019*sin(36*x+8*z)+.0013*sin(38*z-12*x)
  sheet(water,0x188e9e,56,10,(u,w)=>{
    const r=.266*(1-w*.999),x=r*sin(TAU*u),z=r*cos(TAU*u)
    return [x,wave(x,z)+.004*Math.pow(1-w,12),z]
  },(p,n,i)=>.52+.81*(i/627)+.23*sin(12*p.z+6*p.x)+.08*sin(31*p.z-18*p.x))
  for(const [x,z,r,a,b] of [[.047,.026,.092,.3,2.4],[.047,.026,.101,.45,1.38],
    [.047,.026,.069,3.2,5.2],[-.055,-.082,.061,4.3,6.3],[0,0,.23,4.9,6.7],[0,0,.236,2,3.2]]) {
    sheet(water,0x89d7d5,15,1,(u,w)=>{
      const ang=a+u*(b-a),rr=r-w*.005*sin(PI*u)
      const xx=x+rr*sin(ang),zz=z+rr*cos(ang)
      return [xx,wave(xx,zz)+.0019,zz]
    })
  }
  // Front hasp and the raised hinged cap.
  round(iron,blue,0,.49,.292,.074,.09,.015,.006)
  round(brass,0xcc893b,0,.501,.303,.05,.052,.009,.004)
  box(iron,0x25313d,0,.502,.308,.032,.012,.002,.0005)
  ring(brass,gold,0,.482,.323,.022,.0048,20,7)
  rod(brass,gold,[-.014,.505,.321],[.014,.505,.321],.007)
  for(const d of [-1,1]) {
    oval(brass,gold,d*.023,.459,.299,.005,.005,.004,8,4)
    const x=d*.102
    at(x,.551,-.259,-.28,0,0,()=>round(iron,blue,0,0,0,.047,.102,.019,.005))
    at(x,.59,-.26,0,0,PI/2,()=>{
      pin(iron,light,0,0,0,.017,.08,12)
      pin(brass,gold,0,0,0,.019,.038,14)
    })
  }
  at(0,.59,-.26,-.39,0,0,()=>at(0,.24,0,0,0,0,()=>{
    at(0,0,0,PI/2,0,0,()=>{
      pin(cut,0x7a432a,0,0,0,.271,.035,48,.018)
      lathe(iron,blue,[[.258,-.024],[.275,-.024],[.28,-.019],[.28,.019],
        [.275,.026],[.259,.026],[.255,.021],[.255,-.021],[.258,-.024]],0,0,0,48)
    })
    for(let j=-3;j<=3;j++){
      const center=j*.074, outline=[]
      const r=.26
      for(const d of [-1,1]) for(let i=0;i<=6;i++){
        const x=center-d*.035*(i/3-1)
        outline.push([x,d*Math.sqrt(r*r-x*x)])
      }
      const base=pick(palette)
      for(const d of [-1,1]) {
        slab(cut,base,outline,.009,.0013,0,0,d*.018,(p,n)=>.92+.18*p.y/.26)
        for(let t=0;t<4;t++){
          const x=center+range(-.029,.029),l=Math.sqrt(.254**2-x*x)
          const bottom=range(-l,.36*l),top=range(bottom+.016,l)
          sheet(cut,col(base,t===1?1.26:.65),1,5,(u,w)=>[
            x+.002*sin(7*w+t)+d*(2*u-1)*.0019*sin(PI*w),bottom+w*(top-bottom),d*.0228])
        }
      }
    }
    for(const d of [-1,1]){
      ring(brass,0xd59a51,0,0,d*.026,.265,.0032,48,6)
      for(const h of [-1,1]) {
        const mat=h<0&&d<0?iron:wood
        round(mat,mat===iron?blue:0x975026,0,h*.107,d*.032,.424,.044,.024,.004)
        for(const e of [-1,1]) {
          oval(brass,gold,e*.183,h*.107,d*.045,.008,.008,.005,8,4)
          round(iron,blue,e*.102,-.187,d*.031,.036,.113,.015,.005)
          oval(brass,gold,e*.102,-.156,d*.04,.006,.006,.004,8,4)
        }
      }
    }
    round(iron,blue,0,.265,0,.057,.099,.04,.008)
    round(brass,gold,0,.296,0,.041,.025,.045,.004)
    box(iron,0x463225,0,.296,.023,.025,.008,.002)
    oval(brass,gold,0,.236,.022,.008,.008,.005)
  }))
  return finish()
}
