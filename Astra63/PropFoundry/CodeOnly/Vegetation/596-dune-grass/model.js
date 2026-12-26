import * as THREE from 'three'

// 해안 사구풀 — a late summer tussock of dune wildrye.
// Closely spaced tillers share a spreading rhizome below the sand line (Y=0).
// The salt wind travels along +X. The culms stand about a metre tall.
export const view = [.35,.235,1]
const {sin,cos,PI,min,max}=Math
const tau=2*PI
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
const C=tone=>new THREE.Color(tone)
const clamp=x=>max(0,min(1,x))
const mix=(a,b,t)=>a+(b-a)*t
const lerp=(a,b,t)=>a.clone().lerp(b,t)
const radial=a=>V(sin(a),0,cos(a))

// All the blades are stitched directly into one indexed batch. A blade has
// its own UV chart and the wind value belongs to the cross-section, so the
// central crease, margins and twists will travel together.
class Bed {
  constructor(name,roughness) {
    this.material=new THREE.MeshStandardMaterial({
      name,roughness,vertexColors:true,side:THREE.DoubleSide
    })
    this.p=[]; this.c=[]; this.uv=[]; this.wind=[]; this.faces=[]
  }
  strip(n,m,render,wrap=false) {
    const base=this.wind.length
    const stride=n+(wrap?0:1)
    for(let j=0;j<=m;j++) for(let i=0;i<stride;i++) {
      const [p,c,w]=render(i/n,j/m,i,j)
      this.p.push(p.x,p.y,p.z)
      this.c.push(c.r,c.g,c.b)
      this.wind.push(clamp(w))
      this.uv.push(i/n,j/m)
      if(j===m || i===n) continue
      const a=base+stride*j+i, b=base+stride*j+(i+1)%stride
      this.faces.push(a,b,a+stride,b,b+stride,a+stride)
    }
  }
  attach(group) {
    const g=new THREE.BufferGeometry()
    for(const [name,data,size] of [['position',this.p,3],['uv',this.uv,2],['color',this.c,3],['windWeight',this.wind,1]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,size))
    g.setIndex(this.faces)
    g.computeVertexNormals()
    const mesh=new THREE.Mesh(g,this.material)
    mesh.name=this.material.name
    group.add(mesh)
  }
}

export function createProp() {
  let seed=751923
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const range=(a,b)=>mix(a,b,rand())
  const group=new THREE.Group()
  group.name='해안 사구풀'
  const leaves=new Bed('Folded blades | glaucous green and old straw',.83)
  const culms=new Bed('Sheathed culms | waxy olive nodes',.69)
  const heads=new Bed('Wildrye spikelets | toasted gold and pale husks',.78)
  const tones=[
    ['#3e5d48','#4c8a76','#96b98a','#cca657'],
    ['#31554a','#427763','#7fa27e','#bfc080'],
    ['#445b37','#5b853e','#9fa950','#c9954b'],
    ['#395841','#4a8270','#80aca0','#b1bd82'],
    ['#57542c','#778536','#a2ac4c','#daa454'],
    ['#624822','#a87531','#c99b4d','#e2b45b'],
    ['#584421','#91602f','#bf9141','#d09944']
  ].map(t=>t.map(C))
  function blade(start,a,length,width,pitch,bend,palette,rootWind=0) {
    const dry=palette>=5
    const steps=length>.54?13:length>.29?10:8
    const broad=width>.019 && !dry
    const roll=range(-.42,.42), twist=range(-1.14,1.14)
    const lateral=range(-.41,.41), weight=range(.87,1.04)
    const bias=range(.1,.26), bow=range(.9,1.74)
    const crease=range(.25,.53), curve=range(-.1,.1)
    const color=tones[palette]
    const mature=range(.68,.95)
    const flex=max(rootWind+.26,min(1,.54+.78*length))
    const sections=[]
    let p=start.clone()
    // Integrate tangents rather than interpolating positions, preserving the
    // width of narrow overhanging leaves as their tips curl back to the sand.
    function tangent(t) {
      const phi=a+lateral*t*t
      const beta=pitch+bend*t**bow+curve*sin(t*PI)
      return V(sin(phi)*sin(beta)+t*bias+.056,cos(beta),cos(phi)*sin(beta)-t*.058).normalize()
    }
    for(let i=0;i<=steps;i++){
      const t=i/steps, dir=tangent(t)
      if(i) p=p.clone().addScaledVector(tangent((i-.5)/steps),length/steps)
      if(p.y<.01 && t>.34) p.y=.01+.014*(1-t)
      const right=radial(a+PI/2+lateral*t*t)
      right.addScaledVector(dir,-dir.dot(right)).normalize()
      right.applyAxisAngle(dir,roll+twist*(.39*t+.61*t*t))
      const fold=V(0,0,0).crossVectors(dir,right).normalize()
      const w=width*.5*(.69+.34*sin(min(1,t*1.63)*PI*.71))*(1-.986*t**2.56)
      const shade=t<.37?lerp(color[0],color[1],t/.37):
        t<mature?lerp(color[1],color[2],(t-.37)/(mature-.37)):
        lerp(color[2],color[3],(t-mature)/(1-mature))
      shade.multiplyScalar(weight*(.61+.39*clamp(t*4.4+rootWind*2)))
      sections.push({p,shade,w,right,fold})
    }
    const widthPoints=broad?[-1,-.81,0,.78,1]:[-1,0,1]
    leaves.strip(widthPoints.length-1,steps,(u,t,k,j)=>{
      const {p,shade,w,right,fold}=sections[j], f=widthPoints[k]
      const q=p.clone().addScaledVector(right,w*f)
      q.addScaledVector(fold,w*(crease*(f*f)+.05*sin(PI*t)))
      if (j===0 && rootWind===0) q.y=0
      const paint=shade.clone().multiplyScalar(f<0?.83:1.04)
      if(f===0) paint.multiplyScalar(broad?1.32:1.09)
      if(broad && Math.abs(f)===1) paint.lerp(C('#cfca7d'),.14*t)
      return [q,paint,mix(rootWind,flex,t**1.56)]
    })
  }
  // Each fan contains younger folded spear leaves, an outward fan of mature
  // blades and a sparse low fringe of last season's ochre curls.
  const fans=[
    [-.032,-.041,.75,.052,16,15,6],
    [.059,.022,.589,.046,10,11,5],
    [-.103,.057,.424,.031,6,7,4],
    [.086,-.086,.463,.025,5,6,2],
    [-.027,.061,.285,.033,4,3,2]
  ]
  for(const [x,z,size,radius,young,old,straw] of fans) {
    const rotate=rand()*tau
    for(let i=0;i<young+old+straw;i++) {
      const dry=i>=young+old, tender=i<young
      const a=rotate+i*2.399963+range(-.16,.16)
      const r=radius*(tender?range(.1,.72):range(.65,1.19))
      const base=V(x+sin(a)*r,0,z+cos(a)*r)
      const h=size*(dry?range(.42,.76):tender?range(.63,1.08):range(.64,1.01))
      const w=range(.0168,.029)*(.68+.46*size)*(dry?.72:1)
      const start=tender?range(.01,.29):dry?range(.51,.91):range(.13,.53)
      const turn=tender?range(.28,1.21):dry?range(1.36,2.59):range(1.16,2.61)
      const palette=dry?(i%2)+5:Math.floor(range(0,tender?4.5:4))
      blade(base,a,h,w,start,turn,palette)
    }
  }

  // Root offset, horizontal travel, culm height, mature ear length,
  // ear radius, tilt, and maturity. The tallest inflorescences catch the wind.
  const reeds=[
    [-.036,-.054, .129,.835,-.101,.163,.016,.47,1],
    [-.061,-.027,-.076,.736,-.047,.154,.016,.09,.94],
    [ .062, .011, .215,.647, .038,.157,.016,.66,1],
    [-.088, .049,-.177,.526, .071,.123,.014,-.19,.84],
    [ .043,-.086, .026,.616,-.172,.129,.012,.42,.46],
    [-.027, .058, .047,.571, .084,.142,.014,.38,.76],
    [ .098,-.028, .264,.412,-.072,.118,.013,.92,.62]
  ]
  for(const [x,z,dx,h,dz,length,radius,tilt,ripeness] of reeds) {
    const root=V(x,0,z), shoulder=V(x+dx,h,z+dz)
    const stalk=new THREE.CubicBezierCurve3(root,V(x+dx*.15,h*.42,z+dz*.24),
      V(x+dx-h*.22*sin(tilt),h-h*.22*cos(tilt),z+dz*.85),shoulder)
    const leafAt=range(.3,.49)
    const p=stalk.getPoint(leafAt)
    const nodes=[0,.13,leafAt-.04,leafAt-.013,leafAt,leafAt+.008,.6,.75,.89,1]
    function stemWeight(t){return .69*t**1.45}
    const twist=rand()*tau
    culms.strip(6,nodes.length-1,(u,v,i,j)=>{
      const t=nodes[j], r=mix(.0056,.0029,t)*(j===3||j===4?1.31:1)
      const tone=C('#4e682c').lerp(C('#ba9644'),clamp(t*1.33))
      if(j===5)tone.multiplyScalar(.63)
      if(j===3)tone.multiplyScalar(1.22)
      return [stalk.getPoint(t).addScaledVector(radial(u*tau+twist),r),tone,stemWeight(t)]
    },true)
    blade(p,twist,.37*h,.015,.18,range(.65,1.65),Math.floor(range(0,4)),stemWeight(leafAt))

    // A slightly bowed rachis carries opposite rows of overlapping lanceolate
    // spikelets. Each glume is folded along a keel and ends in a fine short awn.
    const axis=V(sin(tilt),cos(tilt),.1*dz).normalize()
    const side=V(cos(tilt),-sin(tilt),0).normalize()
    const back=V(0,0,0).crossVectors(side,axis).normalize()
    const plane=a=>side.clone().multiplyScalar(cos(a)).addScaledVector(back,sin(a))
    const shaft=t=>shoulder.clone().addScaledVector(axis,length*t).addScaledVector(side,.14*length*t*t)
    const width=t=>radius*(.58+.55*sin(PI*t))*(1-.97*t**4)
    const green=C('#73803b').lerp(C('#9d5b23'),ripeness)
    const flax=C('#b8b854').lerp(C('#deb25b'),ripeness)
    const light=C('#dfcf6b').lerp(C('#f6d58b'),ripeness)
    const weight=t=>.69+.31*t
    heads.strip(6,10,(u,v,i,j)=>{
      const color=lerp(green,flax,v).multiplyScalar(i%2?1.12:.82)
      return [shaft(v).addScaledVector(plane(u*tau+twist),.69*width(v)),color,weight(v)]
    },true)
    for(let i=0;i<10;i++)for(let k=0;k<3;k++) {
      const t=i*.082+k*.018
      const a=twist+tau*k/3+i*PI*.34+range(-.08,.08)
      const lam=plane(a), cross=plane(a+PI/2)
      const spread=range(.86,1.15), r=width(t)
      const hue=range(.8,1.06), end=min(1.016,t+range(.223,.294))
      const positions=[0,.44,.78,1]
      const breadth=[.18,.52,.135,.009]
      const lift=[.41,1.01,1.19,1.35]
      heads.strip(2,3,(u,v,m,j)=>{
        const f=2*u-1, q=positions[j], b=mix(t,end,q)
        const c=lerp(green,flax,clamp(.27*t+1.13*q))
        c.lerp(light,q*q).multiplyScalar(hue*(m===1?1.15:.91))
        const p=shaft(b).addScaledVector(lam,lift[j]*r*spread)
          .addScaledVector(cross,f*breadth[j]*r)
          .addScaledVector(lam,-Math.abs(f)*breadth[j]*r*.73)
        return [p,c,weight(b)]
      })
    }
  }
  for(const bed of [leaves,culms,heads])bed.attach(group)
  return group
}
