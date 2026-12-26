import * as THREE from 'three'

export const view = [0.32, 0.51, 1.0]

// 유리질 산호기둥 · a single vitrescent reef colony, just under 2 m tall.
// Y = 0 is the underside of the encrusting holdfast. All tissue is mineralized.
export function createProp() {
  const root = new THREE.Group()
  root.name = '유리질 산호기둥'
  const tau = Math.PI * 2, {sin, cos} = Math
  const v = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z)
  const color = hex => new THREE.Color(hex)
  const tint = (a,b,t) => color(a).lerp(color(b),Math.min(1,Math.max(0,t)))
  let seed = 738192
  const rand = () => (seed = (Math.imul(1664525,seed)+1013904223) >>> 0) / 4294967296
  const batches = []
  function layer(name,roughness,metalness,options={}) {
    const m = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,...options})
    const data = {m,p:[],uv:[],c:[],idx:[],seams:[]}
    batches.push(data)
    return data
  }
  const core = layer('Fluted cobalt and aquamarine skeleton',.34,.17)
  const clear = layer('Sea glass rind',.076,.32,{transparent:true,opacity:.34,depthWrite:false})
  const nacre = layer('Iridescent aragonite lips',.29,.14)
  const coral = layer('Apricot and rose corallites',.32,.08,{emissive:0x3c0c10})
  const pearl = layer('Luminous polyp hearts',.22,.10,{emissive:0x7e350c})
  const glint = layer('Opal threads inside glass',.27,.13,{emissive:0x0a262b})

  // Sweep a coloured grid in local cylindrical coordinates. Duplicate the UV
  // seam and weld only its normals, retaining continuous highlights.
  function grid(batch,n,m,fn,wrap=true) {
    const start=batch.p.length/3
    for(let j=0;j<=m;j++) {
      for(let i=0;i<=n;i++) {
        const [p,c]=fn(i/n,j/m,i,j)
        const k=batch.p.length/3
        batch.p.push(p.x,p.y,p.z)
        batch.c.push(c.r,c.g,c.b)
        batch.uv.push(i/n,j/m)
        if(i&&j)batch.idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
      }
      if(wrap) batch.seams.push([start+j*(n+1),start+j*(n+1)+n])
    }
  }
  function finish() {
    for(const {m,p,uv,c,idx,seams} of batches) {
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
      g.setAttribute('windWeight',new THREE.BufferAttribute(new Float32Array(p.length/3),1))
      g.setIndex(idx)
      g.computeVertexNormals()
      const normals=g.attributes.normal
      for(const [i,j] of seams) {
        const a=v().fromBufferAttribute(normals,i).add(v().fromBufferAttribute(normals,j)).normalize()
        normals.setXYZ(i,a.x,a.y,a.z)
        normals.setXYZ(j,a.x,a.y,a.z)
      }
      const mesh=new THREE.Mesh(g,m)
      mesh.name=m.name
      root.add(mesh)
    }
    return root
  }
  function frame(p,dir,r) {
    const y=dir.clone().normalize()
    const x=y.clone().cross(Math.abs(y.z)>.975?v(1,0,0):v(0,0,1)).normalize()
    const z=x.clone().cross(y)
    function spoke(angle) {
      return x.clone().multiplyScalar(sin(angle)).addScaledVector(z,cos(angle))
    }
    function at(a,scale=1,dy=0) {
      return p.clone().addScaledVector(spoke(a),r*scale).addScaledVector(y,r*dy)
    }
    return {p,x,y,z,r,spoke,at}
  }

  // The basal folds run out into irregular low fingers that meet the seabed.
  const foot=[
    [.000,.00001,.0,0x24295c],[.000,.362,.33,0x293167],
    [.035,.428,.34,0x28477b],[.094,.397,.27,0x294f83],
    [.176,.305,.19,0x286893],[.265,.229,.124,0x225885],
    [.336,.152,.08,0x316e94]
  ]
  grid(core,48,foot.length-1,(u,t,i,j)=>{
    const a=tau*u, [y,r,k,c]=foot[j]
    const lobe=.55*sin(8*a-t)+.25*sin(5*a+.3)+.25*sin(3*a+1.2)
    const span=r*(1+k*lobe)
    const p=v(span*sin(a)-.021*t,y*(1+.14*lobe),span*cos(a)*.89)
    return [p,color(c).multiplyScalar(.96+.29*lobe)]
  })

  // Embedded pearls and the tiny, solid tips of the polyps.
  function bead(mat,p,x,y,z,c,n=6) {
    const rings=[[-.997,.006],[-.31,.96],[.47,.89],[.999,.006]]
    grid(mat,n,3,(u,t,i,j)=>{
      const [h,r]=rings[j]
      const a=u*tau
      const q=p.clone().addScaledVector(x,sin(a)*r).addScaledVector(y,h).addScaledVector(z,cos(a)*r)
      return [q,color(c).multiplyScalar(.64+.51*t)]
    })
  }

  // Small radial corallites grow in families on the sides of the fingers.
  function bud(p,dir,r,variant) {
    const f=frame(p,dir,r)
    const row=[[.67,-.42,0x285d89],[.82,.12,0x6584ae],
      [1,.49,0xf68585],[.87,.78,0xffb488],[.63,.69,0xffdb99],[.3,.36,0xa83e61]]
    grid(coral,6,5,(u,t,i,j)=>{
      const [s,h,c]=row[j]
      const a=u*tau
      return [f.at(a,s,h+sin(3*a+.4)*t*.093),tint(c,0xff4e68,.14*variant)]
    })
    bead(pearl,f.at(0,0,.57),f.x.multiplyScalar(.36*r),
      f.y.multiplyScalar(.39*r),f.z.multiplyScalar(.36*r),0xffc457,5)
  }

  // Open fluted calyx, radial septa and curled polyp filaments.
  function calyx(f,phase,large) {
    const lobes=large?8:6
    const row=[
      [.734,-.52,0x25888e],[.989,-.212,0x41c1c1],
      [1.047,-.037,0x79ddcf],[.977,.013,0xb8fcdd],
      [.82,-.043,0x4ac8c3],[.64,-.253,0x287b9e],
      [.39,-.397,0x393578],[.007,-.442,0x582b6b]
    ]
    grid(nacre,lobes*2,row.length-1,(u,t,i,j)=>{
      const [s,h,c]=row[j]
      const a=u*tau,flute=cos(a*lobes)
      const tilt=.072*sin(2*a+phase)+.066*sin(a+phase)
      const ripple=(1-Math.abs(3-j)/5)*(flute*.095+tilt)
      const p=f.at(a,s*(1+.046*flute+.023*sin(3*a)),h+ripple)
      return [p,color(c).multiplyScalar(.96+.09*flute)]
    })
    for(let j=0;j<lobes;j++) {
      const a=j*tau/lobes+.024*sin(phase+j)
      const L=.39+.25*rand()
      const base=f.at(a,.265,-.32)
      const dir=f.spoke(a).multiplyScalar(.5).addScaledVector(f.y,.78).normalize()
      const b=frame(base,dir,f.r)
      const rows=[[.132,.0,0x984063],[.159,L*.53,0xda4b64],
        [.102,L*.88,0xf4865b],[.004,L,0xffdda0]]
      grid(coral,4,3,(u,t,i,k)=>{
        const [r,h,c]=rows[k]
        return [b.at(u*tau,r,h).addScaledVector(f.spoke(a),-.096*t*t*f.r),color(c)]
      })
    }
    const size=f.r*.232
    bead(pearl,f.at(0,0,-.115),f.x.clone().multiplyScalar(size),
      f.y.clone().multiplyScalar(size*1.34),f.z.clone().multiplyScalar(size),0xffb942,6)
  }

  function finger(points,sites) {
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>v(x,y,z)))
    const large=points.at(-1)[3]>.099
    const n=large?16:12, m=large?14:8
    const phase=rand()*tau
    function section(t) {
      const index=t*(points.length-1),j=Math.min(points.length-2,Math.floor(index))
      const a=points[j][3], b=points[j+1][3]
      const r=(a+(b-a)*(index-j))*(1+.024*sin(t*12+phase))
      return frame(curve.getPoint(t),curve.getTangent(t),r)
    }
    const rows=Array.from({length:m+1},(_,j)=>section(j/m))
    const facet=(a,t)=>.066*cos(n/2*a)+.048*sin(3*a+phase+t*3)+.031*sin(2*a+phase)
    const tone=rand()
    for(const glass of [false,true]) {
      grid(glass?clear:core,n,m,(u,t,i,j)=>{
        const a=u*tau, f=rows[j]
        const ripple=facet(a,t)
        const s=(glass?1:.806)*(1+ripple)*(1-Math.pow(t,19)*.061)*(!j&&points[0][1]>.04?.64:1)
        const q=f.at(a,s,-Math.pow(t,6)*.048)
        if(!j && points[0][1]<.04) q.y=.028
        const shimmer=.5+.5*cos(3*a+phase+5*t)
        const light=.5+.5*sin(7*t+phase+2*a)
        let c
        if(glass) c=tint(0x396ace,0x86f3e4,.16+.55*t+.27*shimmer)
        else {
          c=tint(0x232772,0x105c88,.19+.62*q.y)
          c.lerp(color(0x13b5ac),Math.min(1,t*t*.77+.26*shimmer**2))
          c.lerp(color(0x6548ab),(.06+.31*light)*(1-.63*t)*tone)
        }
        c.multiplyScalar(.61+ripple*2.45+.31*shimmer+.15*light)
        return [q,c]
      })
    }
    const top=rows[m]
    calyx(top,phase,large)
    // Long, tapering veins and small foamy inclusions underneath the clear surface.
    for(let j=0;j<(large?6:4);j++) {
      const a=phase+j*tau/(large?6:4), hi=.63+rand()*.32
      const lo=hi-(.18+.37*rand()), width=.035+.077*rand()
      grid(glint,1,5,(u,t)=>{
        const h=lo+(hi-lo)*t
        const theta=a+.069*sin(h*5+phase)+1.4*width*(u-.5)*(.07+sin(Math.PI*t))
        const s=section(h)
        return [s.at(theta,.888*(1+facet(theta,h))),tint(0x4288b4,0xacffeb,t)]
      },false)
    }
    // A second, shorter specular vein follows the edge of the exterior facet.
    for(const a of [-tau/n,tau*3/n]) {
      grid(glint,1,5,(u,t)=>{
        const h=.615+.252*t
        const theta=a+.02*sin(5*h)+.052*(u-.5)*(.045+sin(Math.PI*t))
        const s=section(h)
        return [s.at(theta,.971*(1+facet(theta,h))),tint(0x609dbc,0xecfffa,t)]
      },false)
    }
    for(let j=0;j<(large?5:2);j++) {
      const t=.44+.41*rand(), a=tau*rand(), s=section(t)
      const r=s.r*(.026+rand()*.051)
      const p=s.at(a,.92*(1+facet(a,t)))
      bead(glint,p,v(r,0,0),v(0,r*1.34,0),v(0,0,r),0xbcffeb,4)
    }
    for(const [t,a,size] of sites) {
      const f=section(t)
      const p=f.at(a,.854*(1+facet(a,t)))
      const dir=f.spoke(a).addScaledVector(f.y,.59).normalize()
      bud(p,dir,f.r*size,tone)
    }
  }
  // Each point is [x,y,z,outer radius]. Side sites are [path fraction,
  // azimuth, diameter ratio]. The upper lobes split well above the lower forks.
  finger([[0,.028,0,.22],[-.029,.235,.01,.216],[.019,.546,-.024,.179],
    [-.067,.966,-.013,.153],[-.004,1.396,-.082,.143],
    [-.032,1.649,-.11,.151],[-.064,1.802,-.081,.189]],
    [[.555,.88,.31],[.626,.67,.197],[.638,1.24,.261],[.738,-.58,.302],
      [.786,-.2,.165],[.688,-.975,.189],[.832,2.85,.232],[.705,3.33,.308]])
  finger([[-.008,.29,0,.157],[-.292,.501,.039,.151],[-.451,.744,.037,.128],
    [-.481,1.035,.091,.111],[-.538,1.224,.167,.145]],
    [[.49,.12,.29],[.53,.632,.197],[.702,-.68,.319],[.758,-.246,.183],[.64,2.51,.262]])
  finger([[.022,.532,-.043,.155],[.25,.666,-.093,.142],[.397,.911,-.142,.116],
    [.388,1.172,-.129,.106],[.453,1.436,-.059,.143]],
    [[.56,-.32,.308],[.62,.069,.192],[.826,.75,.253],[.751,3.41,.303],[.47,2.81,.22]])
  finger([[.023,.145,.038,.137],[.165,.373,.23,.13],[.16,.636,.327,.109],
    [.251,.902,.376,.136]],[[.433,.846,.304],[.526,.478,.217],[.683,-.674,.294],[.774,-.266,.192]])
  finger([[.111,.346,-.015,.124],[.402,.482,.103,.114],[.629,.636,.137,.092],
    [.71,.839,.176,.077],[.743,.995,.218,.091]],[[.564,.412,.3],[.725,1.141,.212]])
  finger([[-.405,.671,.035,.089],[-.72,.769,.051,.076],[-.844,1.011,.119,.087]],
    [[.634,.208,.31],[.709,-1.08,.206]])
  finger([[-.014,.131,.041,.131],[-.208,.302,.273,.095],[-.287,.528,.312,.096]],
    [[.653,.271,.326],[.53,-.416,.207]])
  finger([[-.013,.237,-.044,.118],[-.116,.474,-.314,.115],[-.237,.81,-.413,.084],
    [-.184,1.013,-.491,.099]],[[.599,3.47,.312],[.752,3.01,.221]])
  finger([[-.071,1.061,-.02,.09],[-.246,1.252,.007,.072],[-.256,1.454,.065,.079]],
    [[.627,-.523,.325]])
  finger([[.39,1.014,-.133,.081],[.599,1.103,-.093,.064],[.667,1.282,-.025,.072]],
    [[.578,1.079,.335]])
  for(const [x,y,z,size] of [[.143,.14,.367,.04],[.214,.093,.222,.031],[-.348,.102,.038,.048]]) {
    bud(v(x,y,z),v(x*.9,.73,z*.9),size,.3)
  }
  return finish()
}
