import * as THREE from 'three'

// 무밭 | Three raised drills running on Z. Plant spacing about 0.5 m.
// Tile on a 1.62 m pitch across the rows, 1.55 m down them.
export const view=[.465,.505,1]

export function createProp(){
  const group=new THREE.Group()
  group.name='무밭'
  let state=323
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
  const R=(a,b)=>a+rand()*(b-a)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const {PI,cos,sin}=Math,tau=2*PI
  const V=(x,y,z)=>new THREE.Vector3(x,y,z)
  const C=(rgb,gain=1)=>new THREE.Color(rgb).multiplyScalar(gain)
  function batch(name,roughness,twoSided=false){
    const pos=[],uv=[],col=[],index=[]
    function add(p,c,u,v){
      pos.push(p.x,p.y,p.z)
      col.push(c.r,c.g,c.b)
      uv.push(u,v)
      return pos.length/3-1
    }
    const tri=(a,b,c)=>index.push(a,b,c)
    const quad=(a,b,c,d)=>index.push(a,b,c,a,c,d)
    function bridge(a,b,n){
      for(let i=0;i<n;i++){
        let j=(i+1)%n
        quad(a+i,a+j,b+j,b+i)
      }
    }
    function fan(center,a,n,reverse=false){
      for(let i=0;i<n;i++){
        const j=(i+1)%n
        if(reverse)tri(center,a+j,a+i);else tri(center,a+i,a+j)
      }
    }
    function finish(){
      const g=new THREE.BufferGeometry()
      for(const [key,data,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,n))
      g.setIndex(index);g.computeVertexNormals()
      const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,side:twoSided?THREE.DoubleSide:THREE.FrontSide})
      m.name=name
      let mesh=new THREE.Mesh(g,m);mesh.name=name;group.add(mesh)
    }
    return {add,bridge,tri,quad,fan,finish}
  }
  const soil=batch('Hand-hoed loam with red clay clods',.98)
  const bulbs=batch('Ivory radish skins and green shoulders',.69)
  const leaves=batch('Lobed radish leaves and pale veins',.81,true)

  // Pinch the end sections of each mound into softly eroded, irregular toes.
  const soilPalette=[0x83482c,0x81462f,0x925434,0x985e3c,0x804329]
  function drill(x){
    const cross=[[-1,0],[-.951,.25],[-.746,.65],[-.489,.927],[-.29,.993],
      [0,1],[.3,.99],[.534,.906],[.766,.65],[.94,.249],[1,0],[.6,0],[0,0],[-.6,0]]
    const n=cross.length,steps=20
    let last
    for(let j=0;j<=steps;j++){
      const z=-.812+1.624*j/steps,t=Math.abs(z)
      const scale=t<.606?1:Math.sqrt(1-((t-.606)/.217)**2)
      const x1=x+R(-.011,.011)
      let start
      cross.forEach(([d,h],k)=>{
        const p=V(x1+d*scale*R(.264,.295),h*scale*R(.137,.16),z+R(-.015,.015))
        const c=C(pick(soilPalette),(.48+.55*h)*R(.87,1.08))
        let v=soil.add(p,c,k/n,j/steps)
        if(k===0)start=v
      })
      // The profile winds clockwise looking down -Z.
      if(j)soil.bridge(start,last,n)
      if(j===0||j===steps)soil.fan(soil.add(V(x,.004,z),C(0x76452d),.5,.5),start,n,j===steps)
      last=start
    }
  }
  function clod(x,y,z,s,col){
    const phase=R(0,tau),r=R(.66,1.52),h=R(.46,1.1)
    let first,second
    for(let j=0;j<2;j++){
      for(let i=0;i<5;i++){
        const a=tau*i/5+phase+.188*j
        const k=s*R(.79,1.12)*(j?.68:1)
        const p=V(x+k*sin(a),Math.max(.003,y+s*(j?R(.37,.68)*h:-.74)),z+r*k*cos(a))
        const id=soil.add(p,C(col,j?R(.86,1.14):.59),i/5,j*.78)
        if(!i){if(j)second=id;else first=id}
      }
    }
    soil.bridge(first,second,5)
    soil.fan(soil.add(V(x,y+s*h*.83,z),C(col,1.14),.5,1),second,5)
    soil.fan(soil.add(V(x,0,z),C(col,.69),.5,0),first,5,true)
  }
  for(let lane=-1;lane<=1;lane++){
    const x=.54*lane
    drill(x)
    for(let k=0;k<24;k++){
      const dx=R(-.236,.236),z=R(-.737,.737)
      const y=.145*(1-Math.pow(Math.abs(dx)/.265,2.87))*Math.min(1,1.35-Math.abs(z)*.667)
      const sz=R(.02,.045)
      clod(x+dx,y,z,sz,pick([0x935535,0x7f4429,0xa76743,0x945532,0x673c28,0xa27552]))
    }
    for(let j=0;j<9;j++){
      const dx=pick([-1,1])*R(.251,.303)
      clod(x+dx,.009,R(-.774,.774),R(.015,.045),pick([0x895133,0x844626,0xa57249]))
    }
  }

  // Green-necked Korean mu: full blunt shoulders, pearly exposed body,
  // short transverse lenticels and a slight lean in each root.
  function root(x,z,s){
    const bendX=R(-.046,.046),bendZ=R(-.039,.036)
    const top=.149+.201*s,w=.099*s*R(.93,1.13),phase=R(0,tau)
    const rings=[
      [-.089,.58,0x714933],[-.015,.82,0x9d6832],[.022,.892,0xd9af77],
      [.079,.98,0xf5e3c5],[.113,1,0xe0dfa5],[.149,.985,0xb2ca73],
      [.179,.89,0x8db44d],[.198,.63,0x76a335],[.201,.28,0x59832e]
    ]
    function at(a,t,r){
      const u=t/.201,ra=w*r*(1+.033*sin(a*3+phase+u)+.018*cos(6*a+phase))
      return V(x+u*bendX+sin(a)*ra,.149+t*s,z+u*bendZ+cos(a)*ra)
    }
    let last
    const n=16
    rings.forEach(([t,r,hex],j)=>{
      let start
      for(let i=0;i<n;i++){
        const a=i*tau/n
        const v=bulbs.add(at(a,t,r),C(hex,.99+.041*sin(3*a+phase)),i/n,j/(rings.length-1))
        if(!i)start=v
      }
      if(j===0)bulbs.fan(bulbs.add(at(0,t,0),C(hex),.5,0),start,n,true)
      else bulbs.bridge(last,start,n)
      last=start
    })
    bulbs.fan(bulbs.add(V(x+bendX,top-.006,z+bendZ),C(0x6f9338),.5,1),last,n)
    // The swelling roots push up small, broken collars of earth.
    const stored=state
    let outer
    for(const [rad,y,hex] of [[1.61,.091,0x744123],[1.305,.15,0x965737],[1.04,.171,0x814526],[.78,.155,0x4c2c22]]){
      let start
      for(let i=0;i<n;i++){
        const a=tau*i/n,p=at(a,.014,rad*R(.91,1.106))
        p.y=y+R(-.011,.015)
        const idx=soil.add(p,C(hex,R(.86,1.11)),i/n,(1.8-rad))
        if(!i)start=idx
      }
      if(outer!==undefined)soil.bridge(outer,start,n)
      outer=start
    }
    for(let i=0;i<7;i++){
      const a=R(0,tau),r=R(1.015,1.42)*w
      clod(x+sin(a)*r,.154,z+cos(a)*r,R(.014,.036),pick([0x6a3922,0x864724,0x935033]))
    }
    state=stored
    for(let k=0;k<14;k++){
      const a=k*2.4+phase,t=R(.043,.146),len=R(.074,.22)
      function mark(a,h,col,u,v){
        const ring=rings.findIndex(([height])=>height>=h)
        const [h0,r0]=rings[ring-1],[h1,r1]=rings[ring]
        const r=r0+(r1-r0)*(h-h0)/(h1-h0)
        return bulbs.add(at(a,h,r+.004),C(col),u,v)
      }
      const c=pick([0xd9c58f,0xc4a771,0xd3b487])
      const p0=mark(a-len,t+.003,c,0,1),p1=mark(a,t-.002,c,.5,0)
      const p2=mark(a+len,t+.002,c,1,1),p3=mark(a,t+.002,c,.5,1)
      bulbs.quad(p0,p1,p2,p3)
    }
    return V(x+bendX,top-.009,z+bendZ)
  }

  // A lyrate blade: clear stem, two separate pairs of lateral lobes, then
  // the much larger terminal lobe. Roll and pitch vary down the central rib.
  const profile=[
    [0,.123],[.114,.115],[.194,.106],[.221,.332],[.286,.49],[.321,.145],
    [.36,.345],[.383,.666],[.428,.726],[.47,.278],[.524,.596],[.55,.894],
    [.604,.974],[.642,.762],[.699,.981],[.768,1],[.811,.888],[.847,.94],
    [.921,.742],[.975,.447],[1,.065]
  ]
  const palette=[
    [0x315d26,0x569531,0x87b13f],[0x194f30,0x267839,0x63a13e],
    [0x205731,0x398632,0x67a639],[0x20543c,0x26794b,0x56ae5a],
    [0x356723,0x61a032,0x9cbd39],[0x3c772c,0x77a82e,0xadd254]
  ]
  function frond(base,a,spread,rise,drop,width,tint){
    const heading=V(sin(a),0,cos(a)),right=V(cos(a),0,-sin(a))
    const phase=R(0,tau),bank=R(-.41,.41),curl=R(-.14,.14),light=R(.78,1.055)
    const at=t=>base.clone().addScaledVector(heading,.012+spread*t*(.653+.347*t))
      .addScaledVector(right,curl*t*t)
      .add(V(0,rise*(1.41*t-.41*t*t)-drop*t**3,0))
    let last
    const [dark,mid,tip]=palette[tint].map(h=>C(h))
    profile.forEach(([t,w],i)=>{
      const p=at(t),tan=at(t+.005).sub(at(t-.005)).normalize()
      const across=right.clone().applyAxisAngle(tan,bank*t+.34*sin(t*5+phase))
      const normal=tan.clone().cross(across).normalize()
      const vein=width*(.105-.084*t)
      const c=(t<.63?dark.clone().lerp(mid,t/.63):mid.clone().lerp(tip,(t-.63)/.37)).multiplyScalar(light)
      if(i<3)c.lerp(C(0xbfd961),.89-.14*i)
      const midrib=C(0xdede72).lerp(c,.17+.64*t)
      function edge(sign){
        const y=.2+.186*sin(28*t+phase+sign*1.5)
        const pt=p.clone().addScaledVector(across,width*w*sign*R(.91,1.09))
          .addScaledVector(tan,width*w*(-.197+.12*sin(t*23+phase+sign)))
          .addScaledVector(normal,width*w*y)
        return leaves.add(pt,c.clone().multiplyScalar(R(1.02,1.31)),.5+.5*sign,t)
      }
      const start=edge(-1)
      leaves.add(p.clone().addScaledVector(across,-vein),c,.444,t)
      leaves.add(p.clone().addScaledVector(normal,vein*.91),midrib,.5,t)
      leaves.add(p.clone().addScaledVector(across,vein),c,.556,t)
      edge(1)
      if(i)for(let j=0;j<4;j++)leaves.quad(last+j,start+j,start+j+1,last+j+1)
      last=start
    })
  }
  function plant(x,z,s){
    const base=root(x,z,s)
    const a=R(0,tau)
    for(let i=0;i<5;i++){
      const angle=a+i*tau/5+R(-.19,.19)
      const front=Math.max(0,cos(angle))
      const drop=R(.089,.188)*(1-.43*front)
      frond(base,angle,s*R(.197,.292),s*R(.171,.259),s*drop,s*R(.047,.078),pick([0,1,2,2,3]))
    }
    for(let i=0;i<3;i++)frond(base,a+i*tau/3+.57,s*R(.086,.174),s*R(.225,.352),s*R(.011,.077),s*R(.049,.075),pick([0,2,3,4]))
    frond(base,a+1.33,.055*s,.216*s,.007,.038*s,5)
  }
  const sizes=[.97,.75,1.051,.83,1.044,.892,1.025,.846,1.103]
  for(let ix=0;ix<3;ix++)for(let iz=0;iz<3;iz++){
    plant((ix-1)*.54+R(-.033,.033),(iz-1)*.498+R(-.041,.041),sizes[ix*3+iz])
  }
  soil.finish();bulbs.finish();leaves.finish()
  return group
}
