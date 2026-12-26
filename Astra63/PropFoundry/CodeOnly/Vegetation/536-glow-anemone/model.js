import * as THREE from 'three'

// 발광 말미잘 — a bubble-tip anemone, 48 tentacles in four whorls.
// Its pedal disc rests directly on the seabed at y=0.
export const view=[.412,.936,1]

const {sin,cos,PI,max,min,abs,pow}=Math, tau=PI*2
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
const up=V(0,1,0)
const dir=a=>V(cos(a),0,sin(a))
const along=(p,u,d)=>p.clone().addScaledVector(u,d)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const col=v=>typeof v==='number'?new THREE.Color(v):v.clone()
const blend=(a,b,t)=>col(a).lerp(col(b),t)
const sat=t=>min(1,max(0,t))
const smooth=t=>sat(t)*sat(t)*(3-2*sat(t))

function tissue(root,name,roughness,params={}) {
  const positions=[],uv=[],colors=[],triangles=[],weights=[]
  function point(q,tint,x,y,wind) {
    positions.push(...q)
    colors.push(...col(tint))
    uv.push(x,y)
    weights.push(sat(wind))
    return weights.length-1
  }
  function strip(a,b) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length
      triangles.push(a[i],b[i],a[j],a[j],b[i],b[j])
    }
  }
  function cap(ring,k,invert=false) {
    ring.forEach((i,j)=>{
      const q=ring[(j+1)%ring.length]
      if(invert)triangles.push(q,i,k)
      else triangles.push(i,q,k)
    })
  }
  function finish() {
    const g=new THREE.BufferGeometry()
    for(const [attr,array,n] of [['position',positions,3],
      ['uv',uv,2],['color',colors,3],['windWeight',weights,1]]) {
      g.setAttribute(attr,new THREE.Float32BufferAttribute(array,n))
    }
    g.setIndex(triangles)
    g.computeVertexNormals()
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({
      name,roughness,vertexColors:true,side:THREE.DoubleSide,...params
    }))
    mesh.name=name
    root.add(mesh)
  }
  return {point,strip,cap,finish}
}

// Emission follows the natural concentration of luminous cells at the
// tentacle tips. The one-dimensional ramp uses the local lengthwise UV.
function luciferin(tint) {
  const bytes=new Uint8Array(96*4)
  for(let i=0;i<96;i++) {
    const t=i/95,w=.013+.038*smooth((t-.33)*3)+.559*smooth((t-.739)/.197)
    const value=col(tint).multiplyScalar(w)
    bytes.set([value.r*255,value.g*255,value.b*255,255],i*4)
  }
  const map=new THREE.DataTexture(bytes,1,96)
  map.name='Bioluminescent tip gradient'
  map.magFilter=map.minFilter=THREE.LinearFilter
  map.needsUpdate=true
  return map
}

export function createProp() {
  const root=new THREE.Group()
  root.name='발광 말미잘'
  const column=tissue(root,'Pedal disc and fluted violet column',.462,{emissive:0x0e061d})
  const tentacles=tissue(root,'Blue-green translucent tentacles',.344,
    {emissive:0xffffff,emissiveMap:luciferin(0x39ffe6)})
  const inner=tissue(root,'Peach feeding tentacles',.404,
    {emissive:0xffffff,emissiveMap:luciferin(0xff8443)})
  const sparks=tissue(root,'Mint chromatophores',.329,{emissive:0x26cdbb,emissiveIntensity:.72})
  const gold=tissue(root,'Tangerine radial folds',.428,{emissive:0xe74d1b,emissiveIntensity:.474})
  let seed=53604155
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const teal=0x146587,cyan=0x1fc5c0,mint=0x42e9cf,ice=0xbbffda
  const violet=0x713099,blue=0x344792,plum=0x4c286c,rose=0xe6698c,coral=0xfa8654
  const mouth=0xffc36c

  // A low dome fused to the skin. Only the exposed upper half is needed.
  function spot(m,p,normal,axis,r,stretch,c,w) {
    const right=normal.clone().cross(axis).normalize()
    const forward=right.clone().cross(normal).normalize()
    const ring=seq(6,j=>{
      const a=tau*j/6
      const pt=along(along(p,forward,cos(a)*r*stretch),right,sin(a)*r)
      return m.point(pt,c,.5+.5*cos(a),.5+.5*sin(a),w)
    })
    m.cap(ring,m.point(along(p,normal,r*.574),blend(c,ice,.43),.5,.5,w))
  }
  const shape=[
    // radius, height, scallop depth, undulation, colour, wind
    [.042,0,.001,0,0x132d49,0],
    [.116,0,.006,0,0x20465e,0],
    [.143,.004,.009,.001,0x294d68,0],
    [.151,.012,.011,.003,0x39869c,.004],
    [.146,.023,.011,.005,0x4c5c96,.009],
    [.124,.038,.009,.006,0x352864,.016],
    [.112,.063,.008,.008,0x3d286c,.025],
    [.113,.092,.007,.01,0x733a93,.039],
    [.13,.115,.008,.012,0x90499c,.05],
    [.155,.128,.006,.013,0x713590,.059],
    [.164,.139,.005,.012,0xb95697,.063],
    [.157,.151,.004,.011,0x704082,.065],
    [.133,.157,.003,.008,0x563a83,.065],
    [.1,.154,.002,.005,0x643c90,.065],
    [.073,.151,.001,.003,0x843c78,.065],
    [.054,.154,.001,.002,rose,.066],
    [.041,.161,.001,.003,coral,.071],
    [.031,.167,.001,.003,mouth,.079],
    [.027,.165,.0005,.002,0xcf4d3e,.072],
    [.024,.156,0,.001,0x781337,.063],
    [.015,.141,0,0,0x310b2d,.053],
    [.006,.139,0,0,0x251333,.048]
  ]
  function skin(i,a) {
    const [r,h,s,u,c,w]=shape[i]
    const phase=sin(6*a-h*19)+.61*cos(11*a+h*22)+.26*cos(3*a+.7)
    const pleat=cos(18*a+.82*sin(h*31+a))
    const radius=r+s*(phase+.65*pleat)
    const wave=u*(.5*sin(5*a-.9)+.57*cos(3*a+.4)+.32*pleat)
    const flatten=smooth((i-14)/5)
    const t=i<7?1:.982
    const q=V(radius*cos(a)*t,h+wave,radius*sin(a)*(.941-flatten*.538))
    const pigment=col(c).multiplyScalar(.91+.235*pleat+.139*sin(7*a+h*22))
    if(i>=2&&i<=10)pigment.lerp(col(0x447da1),.181*pow(.5+.5*pleat,2))
    return {q,pigment,w}
  }
  let previous
  for(let i=0;i<shape.length;i++) {
    const row=seq(72,j=>{
      const {q,pigment,w}=skin(i,tau*j/72)
      return column.point(q,pigment,j/72,i/(shape.length-1),w)
    })
    if(previous)column.strip(previous,row)
    else column.cap(row,column.point(V(0,0,0),0x203953,.5,0,0))
    previous=row
  }
  column.cap(previous,column.point(V(0,.138,0),0x221734,.5,1,.048),true)
  // Scattered marginal vesicles echo the luminous tips. The position of
  // each vesicle is evaluated on the same folds as the column itself.
  for(let i=0;i<18;i++) {
    const a=tau*i/18
    for(const j of [6,7,8]) {
      if(j===6&&i%3)continue
      const {q,w}=skin(j,a)
      const normal=V(cos(a),j===8?-.5:0,sin(a)).normalize()
      const r=j===7?.0036+.0014*rand():.0023+.0012*rand()
      spot(sparks,along(q,normal,-.00038),normal,up,r,j===7?1.43:1.11,mint,w)
    }
    const {q,w}=skin(16,a)
    spot(gold,q,up,dir(a),.0033,.97+rand()*1.32,mouth,w)
  }

  // Each frond is swept along its own curved spine with a transported
  // frame. The neck narrows before opening into the terminal bladder.
  const profile=[
    [0,.96],[.086,1],[.181,.91],[.293,.799],[.417,.694],[.535,.634],
    [.638,.592],[.71,.504],[.768,.516],[.825,.681],[.876,.776],
    [.924,.722],[.961,.572],[.986,.34]
  ]
  function arm(layer,j,a) {
    const outer=layer===0,oral=layer===3
    const material=oral?inner:tentacles
    const strength=.88+.223*rand()
    const rootRadius=[.139,.109,.079,.055][layer]
    const thickness=[.0226,.0199,.0157,.0115][layer]*strength
    const start=skin([12,13,14,15][layer],a).q
    start.x=rootRadius*cos(a);start.z=rootRadius*.94*sin(a)
    start.y-=thickness*.625
    const radial=dir(a),lateral=dir(a+PI/2)
    const scale=[.149,.13,.094,.051][layer]*(.914+rand()*.2)
    const back=.5-.5*cos(a-1.244)
    const sway=.61*sin(a*3+.47)+.37*cos(a*7-layer)
    const inclination=(outer?.184:.139)*sin(a*5+j*2.39+layer)
    const reach=outer?.92+inclination:([0,.653,.502,.444][layer]+inclination*.76)
    const height=[.703,.878,.805,.564][layer]+.203*back+.208*sin(j*2.4+layer*1.7)
    const hook=(.128+.198*rand())*(j%4===1?-.76:1)
    const turn=rand()>.53?1:-1
    function point(r,h,d) {
      const p=along(along(along(start,radial,r*scale),up,h*scale),lateral,d*scale)
      p.x+=scale*(.109*h+.05*r)
      p.z-=scale*r*.044
      return p
    }
    const spine=[
      start,point(.084,.242,.054*turn),
      point(reach*.431,height*.585+.103,.09*sway+.077*turn),
      point(reach*.836,height*.716+.074,.124*sway-.073*turn),
      point(reach,height*.921,.165*sway-.139*turn),
      point(reach-hook*.492,height+.138,.178*sway-.047*turn)
    ]
    // Round the bends before sampling by length so the outside of a tight
    // curl carries the same uninterrupted highlight as the straighter arms.
    const knots=[start]
    for(let k=1;k<spine.length-1;k++) {
      knots.push(spine[k].clone().lerp(spine[k-1],.295),
        spine[k].clone().lerp(spine[k+1],.295))
    }
    knots.push(spine.at(-1))
    const curve=new THREE.CatmullRomCurve3(knots)
    curve.arcLengthDivisions=56
    const cobalt=blend(layer===2?violet:blue,teal,rand()*.57)
    const base=blend(plum,violet,.2+.73*rand())
    const blush=blend(rose,coral,.51+rand()*.43)
    const c1=oral?rose:blend(base,0x894199,.47)
    const c2=oral?blush:cobalt
    const c3=oral?coral:blend(layer===2?0x5054cf:teal,cyan,.218+.338*rand())
    const c4=oral?mouth:mint
    const stops=[c1,c1,blend(c1,c2,.35),c2,c2,blend(c2,c3,.56),c3,
      blend(c3,c4,.284),c3,blend(c3,c4,.39),c4,c4,blend(c4,ice,.27),ice]
    const n=8
    let last,perp=lateral
    const flex=outer?1:1-layer*.09
    const weight=t=>.065+(flex-.065)*pow(t,1.46)
    for(let i=0;i<profile.length;i++) {
      const [t,k]=profile[i]
      const p=curve.getPointAt(t),d=curve.getTangentAt(t)
      const v=perp.clone().cross(d).normalize()
      perp=d.clone().cross(v).normalize()
      const r=thickness*k
      const row=seq(n,l=>{
        const angle=tau*l/n
        const normal=along(perp.clone().multiplyScalar(cos(angle)),v,sin(angle))
        const pigment=col(stops[i])
        pigment.multiplyScalar(.91+.196*normal.y+.086*cos(angle*2+t*5))
        if(l===1&&i>1&&i<9)pigment.lerp(col(c4),.129)
        if(l===4&&i>3&&i<9)pigment.lerp(col(c1),.203)
        return material.point(along(p,normal,r),pigment,l/n,t,weight(t))
      })
      if(last)material.strip(last,row)
      last=row
      if(!oral&&(i===6||i===7||(i===4&&j%2===0))) {
        const side=(i===7?1:0)+(j%2===0?3:0)
        const theta=side*tau/n
        const normal=along(perp.clone().multiplyScalar(cos(theta)),v,sin(theta))
        const site=along(p,normal,r*.974)
        spot(sparks,site,normal,d,thickness*(i===6?.127:.092),1.34,mint,weight(t))
      }
    }
    material.cap(last,material.point(curve.getPoint(1),ice,.5,1,flex),true)
  }
  for(const [layer,count] of [18,12,12,6].entries()) {
    const offset=[.042,.193,-.061,.304][layer]
    for(let i=0;i<count;i++)arm(layer,i,i*tau/count+offset+(rand()-.5)*.036)
  }
  for(const m of [column,tentacles,inner,sparks,gold])m.finish()
  return root
}
