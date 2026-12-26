import * as THREE from 'three'

// 삼발이 취사대. Feet on Y=0. The suspended pot clears the ground by
// 21 cm. Leave an area of radius 0.90 m around the centre of the hearth.
export const view=[.285,.175,1]

export function createProp(){
  const group=new THREE.Group()
  group.name='삼발이 취사대'
  let seed=451
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const R=(a,b)=>a+(b-a)*rand()
  const pick=a=>a[Math.floor(rand()*a.length)]
  const {PI,cos,sin,atan2}=Math,tau=2*PI
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
  const C=(hex,w=1)=>new THREE.Color(hex).multiplyScalar(w)
  const Y=V(0,1,0),X=V(1,0,0),Z=V(0,0,1)
  const radial=(a,r=1)=>V(sin(a)*r,0,cos(a)*r)
  function batch(name,roughness,metalness=0){
    const pos=[],uv=[],col=[],index=[]
    function add(p,c,u,v){
      pos.push(p.x,p.y,p.z);col.push(c.r,c.g,c.b);uv.push(u,v)
      return pos.length/3-1
    }
    const tri=(a,b,c)=>index.push(a,b,c)
    function join(a,b,n){
      for(let k=0;k<n;k++){
        const j=(k+1)%n
        index.push(a+k,a+j,b+j,a+k,b+j,b+k)
      }
    }
    function cap(a,n,p,c,flip){
      const mid=add(p,C(c),.5,.5)
      for(let i=0;i<n;i++){
        const j=(i+1)%n
        if(flip)tri(mid,a+j,a+i);else tri(mid,a+i,a+j)
      }
    }
    function finish(){
      const g=new THREE.BufferGeometry()
      for(const [key,data,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,n))
      g.setIndex(index);g.computeVertexNormals()
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness})
      mat.name=name
      const m=new THREE.Mesh(g,mat);m.name=name
      group.add(m)
    }
    return {add,tri,join,cap,finish}
  }
  const oak=batch('Hand-trimmed hazel poles and turned wood',.81)
  const rope=batch('Twisted flax lashing',.83)
  const iron=batch('Hammered iron and stove-blackened casting',.47,.58)
  const copper=batch('Worn copper and brass fittings',.36,.65)

  function frame(tangent,hint){
    const u=hint.clone().addScaledVector(tangent,-tangent.dot(hint)).normalize()
    return [u,tangent.clone().cross(u)]
  }
  function lathe(mat,profile,n,origin=V(),axis=Y,wobble=0){
    const [u,v]=frame(axis,Math.abs(axis.z)<.95?Z:X)
    let prev
    profile.forEach(([h,r,hex],k)=>{
      let start
      const center=origin.clone().addScaledVector(axis,h)
      for(let i=0;i<n;i++){
        const a=tau*i/n
        const rr=r*(1+wobble*(sin(5*a)+.42*sin(9*a+k*.55)))
        const p=center.clone().addScaledVector(u,rr*cos(a)).addScaledVector(v,rr*sin(a))
        const c=C(hex,1+wobble*(4.8*sin(9*a+.6)+3*cos(6*a+.4*k)))
        if(mat===iron && n===44 && h<.453){
          const ember=Math.max(0,.396-h+.019*sin(5*a)+.011*cos(11*a-2*k))
          c.lerp(C(0x251f22),Math.min(.84,ember*6.72))
          c.multiplyScalar(.99+.037*sin(17*a+.24*k))
        }
        const idx=mat.add(p,c,i/n,k/(profile.length-1))
        if(!i)start=idx
      }
      if(k)mat.join(prev,start,n)
      if(!k||k===profile.length-1)mat.cap(start,n,center,hex,k===0)
      prev=start
    })
  }
  // Parallel-transported wire, bent iron, and laid fibre. Cord has a
  // three-lobed section twisted along arc length, with darker valleys.
  function tube(mat,points,r,n,hex,normal,loop=false,cord=false){
    const len=points.length
    let prev,first,distance=0,u=normal
    points.forEach((p,i)=>{
      const a=points[i===0?(loop?len-1:0):i-1]
      const b=points[i===len-1?(loop?0:i):i+1]
      const dir=b.clone().sub(a).normalize()
      if(i)distance+=p.distanceTo(a)
      let [across,up]=frame(dir,u)
      u=across
      let start
      for(let j=0;j<n;j++){
        const t=j*tau/n
        const ridge=cord?sin(t*3+distance*121):0
        const radius=(typeof r==='number'?r:r(i/(len-1)))*(1+ridge*.073)
        const q=p.clone().addScaledVector(across,radius*cos(t)).addScaledVector(up,radius*sin(t))
        const id=mat.add(q,C(hex,cord?.87+ridge*.336:1),j/n,i/(loop?len:len-1))
        if(!j)start=id
      }
      if(i)mat.join(prev,start,n)
      else first=start
      if(!loop&&(!i||i===len-1))mat.cap(start,n,p,hex,i===0)
      prev=start
    })
    if(loop)mat.join(prev,first,n)
  }
  function wire(mat,coords,r,n,hex,steps,normal,cord=false){
    const points=new THREE.CatmullRomCurve3(coords.map(p=>V(...p))).getPoints(steps)
    tube(mat,points,r,n,hex,normal,false,cord)
  }
  function eye(center,u,v,rx,ry,r,hex,n=20){
    const points=[]
    for(let i=0;i<n;i++){
      const a=i*tau/n
      points.push(center.clone().addScaledVector(u,cos(a)*rx).addScaledVector(v,sin(a)*ry))
    }
    tube(iron,points,r,8,hex,u.clone().cross(v),true)
  }
  function stud(p,axis,size){
    lathe(copper,[[-.004,size*.81,0x6d412c],[0,size,0x8e5326],
      [.25*size,size*.968,0xcc7b34],[.56*size,.63*size,0xe0a55c],[.63*size,.38*size,0xe9b974]],10,p,axis)
  }

  // Three slightly bent hazel staves, offset tangentially so they cross
  // around an open centre at the lashing instead of through one another.
  const poleAngle=i=>.057+PI/3+i*tau/3
  const poleRadius=(i,y)=>(.049-.0088*y)*[1.018,.96,1.04][i]
  function centre(i,h){
    const a=poleAngle(i),q=1-h/1.268
    return radial(a,q*(.816+.02*sin(4*h+i*4)))
      .addScaledVector(radial(a+PI/2),.056+.017*q*sin(i*3+h*6)).add(V(0,h,0))
  }
  function stave(i){
    const H=[1.546,1.489,1.586][i], N=14
    const rings=[0,.017,.142,.27,.458,.63,.836,1.02,1.16,1.27,1.385,H-.013,H]
    const palette=[0x824321,0x98522c,0x78381e,0x985b30,0xa55d2f,0x793e21]
    const tones=Array.from({length:N},()=>pick(palette))
    const width=Array.from({length:N},()=>R(.936,1.058))
    const main=poleAngle(i),out=radial(main),side=radial(main+PI/2)
    function bark(h,t,lift=0){
      const a=t*tau/N+.076*sin(h*7+i)+.18*h
      const r=(poleRadius(i,h)+lift)*(1+.051*cos(3*a+4*h)+.047*sin(8*h+i+1.4))
      const p=centre(i,h).addScaledVector(out,r*1.147*cos(a)).addScaledVector(side,r*sin(a))
      if(h>H-.025)p.y+=r*(cos(a)*.22+.17*sin(a+i)+.052*cos(a*4))
      return p
    }
    let prev,capRing
    rings.forEach((h,k)=>{
      let start
      for(let j=0;j<N;j++){
        const lift=(width[j]-1)*poleRadius(i,h)-(k===0?.006:k===rings.length-1?.004:0)
        const p=bark(h,j,lift)
        const c=C(tones[j],R(.86,1.085)*(k===0?.42:k===1?.53:k===2?.76:k===9?.73:k===12?1.46:1))
        const idx=oak.add(p,c,j/N,h/H)
        if(!j)start=idx
      }
      if(k)oak.join(prev,start,N)
      else oak.cap(start,N,centre(i,0),0x513322,true)
      prev=start
      if(k===rings.length-1)capRing=start
    })
    // Pale bevel and alternating annual rings on the exposed, sloping cut.
    for(const [s,hex] of [[.831,0xe7ab61],[.701,0xf1c17e],[.566,0xb2763f],[.484,0xd69554],[.234,0xb16d34]]){
      let start
      for(let j=0;j<N;j++){
        let p=centre(i,H).lerp(bark(H,j),s)
        const idx=oak.add(p,C(hex,R(.91,1.05)),.5+.5*s*sin(j*tau/N),.5+.5*s*cos(j*tau/N))
        if(!j)start=idx
      }
      oak.join(capRing,start,N);capRing=start
    }
    oak.cap(capRing,N,centre(i,H),0xa96630,false)
    // Long knife scars and strips of split bark, tapered at both ends.
    for(let j=0;j<64;j++){
      let h=R(.05,H-.21),t=R(0,N),w=R(.066,.318),L=Math.min(R(.059,.292),H-.036-h)
      const c=C(pick([0x61321d,0x65351d,0x773814,0xb06936,0xc48247]))
      const p0=oak.add(bark(h,t,.0014),c,.5,0)
      const p1=oak.add(bark(h+.35*L,t+w,.0021),c,1,.4)
      const p2=oak.add(bark(h+L,t+.17,.0016),c,.5,1)
      const p3=oak.add(bark(h+.49*L,t-w*.35,.0021),c,0,.5)
      oak.tri(p0,p1,p2);oak.tri(p0,p2,p3)
    }
    // Pruned branches, including a bevel, cambium, and cut heartwood.
    for(const [h,a,len] of [[.39+.07*i,main+.15,.082],[.914+.071*i,main-1.14,.09],[1.415,main+.18,.052]]){
      const dir=radial(a).add(V(0,.602,0)).normalize()
      const r=h>1.4?.014:.022
      lathe(oak,[[.008,r*1.55,0x69331c],[.041,r*1.38,0x814521],[len+.009,r*.89,0x925029],
        [len+.015,r*.81,0xbd7539],[len+.0155,r*.66,0xebb470],[len+.016,r*.28,0xc68d4e]],
        10,centre(i,h),dir,.05)
    }
    // Dark eyes and curved grain where smaller shoots have healed over.
    for(let k=0;k<3;k++){
      const h=[.202+.058*i,.625+.06*i,1.038-.075*i][k]
      const t=N*(.27-main)/tau+R(-1.43,1.43),w=R(.367,.699),L=R(.024,.046)
      let prev
      const n=13
      for(const [size,lift,hex] of [[1,.0014,0x9c5128],[.77,.0021,0xb66734],[.58,.0028,0x65311a],[.367,.003,0x82441f]]){
        let start
        for(let j=0;j<n;j++){
          const a=j*tau/n
          const p=bark(h+L*size*sin(a),t+size*w*(cos(a)+.34*sin(a)*cos(a)),lift)
          const v=oak.add(p,C(hex),.5+.5*size*cos(a),.5+.5*size*sin(a))
          if(!j)start=v
        }
        if(prev!==undefined)oak.join(prev,start,n)
        prev=start
      }
      oak.cap(prev,n,bark(h,t,.004),0x42241a,false)
    }
  }
  for(let i=0;i<3;i++)stave(i)

  // One climbing coil tracks the convex hull of the three staves. Diagonal
  // frapping turns and tucked ends cinch the five wraps.
  const coil=[]
  for(let k=0;k<15;k++){
    const i=k%3
    for(let j=0;j<=12;j++){
      const t=(k+j/13)/15,y=1.213+.111*t
      const c=centre(i,y),a=atan2(c.x,c.z)+PI*(j/6-1)/3
      coil.push(c.addScaledVector(radial(a),poleRadius(i,y)*1.096+.0105))
    }
  }
  tube(rope,coil,.0115,10,0xc99957,Y,false,true)
  for(let j=0;j<2;j++){
    const path=[]
    for(let i=0;i<42;i++){
      const a=tau*i/42
      path.push(V(.113*sin(a),1.264+.066*sin(a-.58)+.018*j,.111*cos(a)))
    }
    tube(rope,path,.0105,9,j?0xd7a355:0xb37b40,Y,true,true)
  }
  wire(rope,[[.047,1.294,.087],[.054,1.269,.115],[.029,1.25,.129],[.009,1.274,.125],
    [.017,1.299,.114],[.053,1.288,.127],[.088,1.228,.123],[.124,1.164,.097],[.137,1.116,.067]],
    t=>.0111-.003*t**5,9,0xd69e58,50,X,true)
  wire(rope,[[.038,1.282,.099],[.021,1.257,.114],[-.011,1.242,.115],[-.028,1.166,.094],[-.016,1.139,.078]],
    t=>.0099-.003*t**6,9,0xba8643,30,X,true)

  // Black iron kettle, with a fire-darkened bottom giving way to brighter
  // polished shoulders and a rolled lip. The spun copper lid is removable.
  lathe(iron,[
    [.208,.106,0x282731],[.211,.148,0x343138],[.224,.191,0x37313a],[.254,.229,0x39363b],
    [.29,.259,0x34383d],[.326,.274,0x393e45],[.347,.279,0x444b51],[.38,.284,0x454b53],[.402,.286,0x454e58],[.453,.28,0x47515e],
    [.495,.262,0x3b4550],[.502,.262,0x292e34],[.507,.28,0x454d52],[.514,.287,0x70777a],
    [.526,.286,0x777b7c],[.534,.276,0x4a5157],[.531,.251,0x28272a]
  ],44,V(),Y,.0043)
  lathe(copper,[[.466,.275,0x754128],[.471,.279,0xb56731],[.478,.276,0xc77534],
    [.48,.27,0x643620]],44,V(),Y,.003)
  lathe(copper,[
    [.527,.21,0x4e2f23],[.534,.268,0x864325],[.542,.277,0xd17a38],[.551,.275,0xef9d55],
    [.555,.252,0x833517],[.566,.232,0xa34a24],[.571,.225,0xce7134],[.575,.218,0xd8763a],
    [.574,.213,0x8b3e20],[.582,.194,0xb8592b],[.598,.136,0xbd592b],
    [.607,.059,0xbb5c2e],[.606,.032,0x8f4021]
  ],44,V(),Y,.0035)
  lathe(iron,[[.601,.037,0x393b39],[.608,.055,0x4b5258],[.615,.054,0x787978],[.62,.026,0x39393c],
    [.63,.022,0x4e4e50]],24)
  lathe(oak,[[.621,.025,0x472618],[.63,.036,0x63341f],[.649,.049,0x914926],
    [.662,.047,0xac6735],[.668,.036,0xae7543],[.669,.024,0x9a592c]],22)
  stud(V(0,.668,0),Y,.011)
  // Three punched steam holes with rolled margins.
  for(let a of [.656,.794,.932]){
    const p=radial(a,.168).add(V(0,.589,0))
    const normal=radial(a,.282).add(Y).normalize()
    lathe(copper,[[-.003,.012,0x7b391e],[.002,.012,0xe58e48],[.003,.008,0xf09d5d],[.001,.0074,0x3e2720]],12,p,normal)
    lathe(iron,[[0,.007,0x211c1b],[.002,.007,0x241d1a]],12,p,normal)
  }

  // Strap lugs are riveted into the body. The bail ends pass through the eyes.
  for(const s of [-1,1]){
    const a=PI*s/2
    const d=radial(a)
    lathe(iron,[[0,.047,0x383f42],[.008,.054,0x47505b],[.016,.049,0x565e62],
      [.019,.031,0x363d3f]],18,V(.271*s,.423,0),d)
    stud(V(.291*s,.423,0),d,.022)
    for(let sign of [-1,1]){
      wire(iron,[[s*.275,.408,sign*.026],[s*.293,.451,sign*.024],[s*.3,.489,sign*.022],
        [s*.31,.528,sign*.011],[s*.31,.539,0]],.013,8,0x535966,8,Z)
    }
    eye(V(s*.309,.562,0),X,Y,.028,.031,.013,0x555961)
    lathe(iron,[[0,.011,0x35363a],[.084,.011,0x51555c]],10,V(.309*s,.569,-.041),Z)
    stud(V(.309*s,.569,.029),Z,.016)
    stud(V(.309*s,.569,-.041),V(0,0,-1),.016)
  }
  const bail=[]
  for(let i=0;i<=38;i++){
    const a=PI*i/38
    bail.push(V(.309*cos(a),.57+.309*sin(a),-.034))
  }
  tube(iron,bail,.0114,9,0x60656c,Z)
  // An open forged hook, alternating chain links and the retaining pin.
  wire(iron,[[-.032,.911,-.058],[-.039,.88,-.037],[-.024,.86,-.024],[.001,.858,-.023],
    [.034,.877,-.018],[.029,.918,-.01],[-.021,.969,.006],[-.024,1.005,.011],
    [.006,1.026,.005],[.03,1.009,.007],[.035,.988,.009]],t=>.008+.0035*sin(PI*t),9,0x888987,42,Z)
  for(let i=0;i<4;i++){
    const a=.98+i*PI/2
    eye(V(0,1.054+i*.058,0),radial(a),Y,.0215,.038,.0078,0x6b7076,16)
  }
  lathe(iron,[[0,.0115,0x494b4d],[.21,.0115,0x515456]],12,V(-.105,1.255,0),X)
  stud(V(.101,1.255,0),X,.018)
  stud(V(-.101,1.255,0),V(-1,0,0),.018)
  for(const m of [oak,rope,iron,copper])m.finish()
  return group
}
