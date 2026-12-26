import * as THREE from 'three'

// 달걀 바구니. Oval gathering basket, 39 cm wide, base at Y=0.
export const view=[.469,.633,1]

const {sin,cos,PI,sqrt,abs}=Math,tau=PI*2
const V=(x,y,z)=>new THREE.Vector3(x,y,z),Y=V(0,1,0),Z=V(0,0,1)
const at=(p,v,k)=>p.clone().addScaledVector(v,k)
const color=c=>typeof c==='number'?new THREE.Color(c):c.clone()
const mix=(a,b,t)=>color(a).lerp(color(b),t)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function random(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

function layer(root,name,roughness,map=null) {
  const p=[],uv=[],c=[],faces=[]
  function point(q,tint,x,y) {
    p.push(...q);uv.push(x,y);c.push(...color(tint))
    return p.length/3-1
  }
  function strip(a,b,closed=true) {
    for(let i=0;i<a.length-(closed?0:1);i++) {
      const j=(i+1)%a.length
      faces.push(a[i],a[j],b[i],a[j],b[j],b[i])
    }
  }
  function cap(a) {
    for(let i=1;i<a.length-1;i++)faces.push(a[0],a[i],a[i+1])
  }
  function finish() {
    const geo=new THREE.BufferGeometry()
    for(const [key,data,size] of [['position',p,3],['color',c,3],['uv',uv,2]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(data,size))
    geo.setIndex(faces);geo.computeVertexNormals()
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
      name,roughness,vertexColors:true,map,side:THREE.DoubleSide
    }))
    mesh.name=name;root.add(mesh)
  }
  return {point,strip,cap,finish}
}

function weaveTexture(type) {
  if(typeof document==='undefined')return null
  const rand=random(type==='shell'?141:3493)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const g=canvas.getContext('2d')
  g.fillStyle=type==='shell'?'#fffefb':'#fcf4da'
  g.fillRect(0,0,256,256)
  if(type==='shell') {
    for(let i=0;i<135;i++) {
      const x=rand()*250+3,y=rand()*239+9
      g.fillStyle=['#955e34','#a5724e','#d6a166'][i%3]
      g.globalAlpha=.185+rand()*.22
      g.beginPath()
      g.ellipse(x,y,rand()*.87+.36,rand()*1.53+.46,rand()*.57,0,tau);g.fill()
    }
  } else {
    g.fillStyle='#206498';g.globalAlpha=.635
    for(const i of [0,128]) {
      g.fillRect(i,0,64,256);g.fillRect(0,i,256,64)
    }
    g.fillStyle='#143d60';g.globalAlpha=.49
    for(const i of [0,62,128,190]) {
      g.fillRect(i,0,2,256);g.fillRect(0,i,256,2)
    }
    g.fillStyle='#fff9ed'
    for(let i=0;i<256;i+=3) {
      g.globalAlpha=rand()*.18
      g.fillRect(i,0,1,256);g.fillRect(0,i,256,1)
    }
  }
  const texture=new THREE.CanvasTexture(canvas)
  texture.name=type==='shell'?'Natural eggshell flecks':'Indigo checked cotton'
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping
  texture.colorSpace=THREE.SRGBColorSpace
  texture.anisotropy=4
  return texture
}

// Frames for each reed are computed on its centreline. Adjacent strands
// share a twist angle so the handle and the rolled lip remain intertwined.
function reed(m,path,normal,r,c,n=6,closed=false) {
  let first,prev
  const N=path.length
  for(let i=0;i<N;i++) {
    const t=i/(N-1),p=path[i]
    const tangent=path[closed?(i+1)%N:Math.min(N-1,i+1)].clone()
      .sub(path[closed?(i+N-1)%N:Math.max(0,i-1)]).normalize()
    const v=tangent.clone().cross(normal).normalize(),u=v.clone().cross(tangent).normalize()
    const radius=typeof r==='function'?r(t):r
    const row=seq(n,j=>{
      const a=tau*j/n, q=at(at(p,u,cos(a)*radius),v,sin(a)*radius)
      const tint=typeof c==='function'?c(t,j):c
      return m.point(q,tint,j/n,t)
    })
    if(prev)m.strip(prev,row)
    else first=row
    prev=row
  }
  if(closed)m.strip(prev,first)
  else {m.cap(first.slice().reverse());m.cap(prev)}
}

export function createProp() {
  const group=new THREE.Group()
  group.name='달걀 바구니'
  const basket=layer(group,'Willow • split weavers',.785)
  const rods=layer(group,'Chestnut • stakes, lip and twisted handle',.729)
  const binding=layer(group,'Honeysuckle • pale bindings',.724)
  const cloth=layer(group,'Blue gingham • folded cotton liner',.982,weaveTexture('cloth'))
  const hem=layer(group,'Hemmed edge • indigo stitching',.91)
  const shell=layer(group,'Farm eggs • matte chalk and ochre',.548,weaveTexture('shell'))
  const rand=random(408176)
  const chestnut=0x783f1f,amber=0xb3642e,honey=0xd99649,flax=0xf0bc70
  const N=24,A=.191,B=.142,H=.129
  const outward=a=>V(cos(a)*B,0,sin(a)*A).normalize()
  const ellipse=(a,y,r=1)=>V(r*A*cos(a),y,r*B*sin(a))
  function radial(t) { return .705+.302*(1-(1-t)*(1-t))+.012*t }
  function bowl(a,t) {
    const p=ellipse(a,.009+(H-.009)*t,radial(t)+.009*cos(3*a+t*2)+.005*sin(5*a))
    p.y+=.0016*sin(a*4+t*2)
    return p
  }
  // Alternating flat split with rounded edges passes either side of the
  // stakes. Paint darkens where each strip folds into the weave.
  const courses=9
  for(let i=0;i<courses;i++) {
    const t=(i+.51)/courses,base=mix(amber,honey,.24+rand()*.7)
    let prev,first
    for(let k=0;k<N*3;k++) {
      const a=k*tau/(N*3),weave=cos(a*N*.5+i*PI)
      const edge=outward(a),h=.00654+.00034*sin(4*a+i)
      const shade=base.clone().multiplyScalar(.55+weave*.204+.194*t+.103*sin(5*a+i))
      const row=[[-.00197,-.75,.72],[.00036,-1,.71],[.00279,-.736,.95],[.003,.458,1.1],
        [.00103,.942,1.19],[-.00196,.803,.82]].map(([r,v,s],j)=>{
        const q=at(bowl(a,t+h*v/.12),edge,.00535*weave+r)
        return basket.point(q,shade.clone().multiplyScalar(s),k/(N*3),j/5)
      })
      if(prev)basket.strip(prev,row)
      else first=row
      prev=row
    }
    basket.strip(prev,first)
  }
  for(let i=0;i<N;i++) {
    const a=tau*i/N,shade=mix(chestnut,amber,.49+.48*rand())
    const path=seq(6,k=>bowl(a,k/5))
    reed(rods,path,outward(a),.00437,(t,j)=>shade.clone().multiplyScalar(.84+t*.19+.1*cos(j*1.3)))
  }
  const rim=(a,offset=0)=>at(bowl(a,1),outward(a),offset)
  for(let j=0;j<2;j++) {
    const loop=seq(144,k=>{
      const a=k*tau/144,phase=PI*j+24*a
      return at(rim(a,.00462*cos(phase)),Y,.00462*sin(phase))
    })
    const c=j===0?0xc98039:0x9d4b1d
    reed(rods,loop,Y,.00627,t=>mix(c,flax,.12+.115*cos(t*24*tau)),6,true)
  }
  const bottom=seq(56,i=>ellipse(i*tau/56,.0062,.716))
  reed(rods,bottom,Y,.0062,amber,6,true)
  let baseRow
  for(const [r,h,c] of [[.021,.003,chestnut],[.421,.003,amber],[.702,.003,chestnut],[.705,.012,chestnut]]) {
    const row=seq(32,i=>basket.point(ellipse(i*tau/32,h,r),c,i/32,h))
    if(baseRow)basket.strip(baseRow,row)
    else basket.cap(row.slice().reverse())
    baseRow=row
  }
  basket.cap(baseRow)
  for(let i=0;i<10;i++) {
    const z=(i-4.5)*.0178,r=.132*sqrt(1-(z/.098)**2)
    reed(basket,[V(-r,.0033,z),V(r,.0033,z)],Y,.00261,i%2?0x965127:0xb66b35,4)
  }

  function arch(t) {
    const a=PI*t
    return V(.186*cos(a),.104+.245*sin(a),-.029*sin(a))
  }
  function archNormal(t) {
    const a=PI*t
    return V(.245*cos(a),.186*sin(a),0).normalize()
  }
  for(let i=0;i<3;i++) {
    const path=seq(73,k=>{
      const t=k/72,phase=9*t*tau+i*tau/3
      return at(at(arch(t),archNormal(t),.0063*cos(phase)),Z,.0063*sin(phase))
    })
    const c=[0x9f5526,0xd88d42,0x86421e][i]
    reed(rods,path,Z,.00661,t=>mix(c,flax,.106+.08*sin(t*17*tau)))
  }
  for(const sign of [-1,1]) {
    for(let i=0;i<6;i++) {
      const t=(.0535+.0071*i),u=sign===1?t:1-t
      const path=seq(10,k=>{
        const a=tau*k/10
        return at(at(arch(u),archNormal(u),.0132*cos(a)),Z,.0132*sin(a))
      })
      reed(binding,path,archNormal(u).clone().cross(Z),.0031,i%2?honey:flax,5,true)
    }
    // Short lashings fasten the bail to the rolled rim.
    for(let i=0;i<3;i++) {
      const path=seq(12,k=>{
        const a=tau*k/12
        return V(sign*(.19+.018*cos(a)),H+.0144*sin(a),(i-1)*.0053)
      })
      reed(binding,path,Z,.00291,i%2?amber:honey,5,true)
    }
  }

  // The liner turns over the rolled edge only on the front left. Its length
  // varies across the fold, preserving the checks as the fabric falls.
  const fold=new THREE.CatmullRomCurve3([
    V(.87,.111,0),V(.882,.133,0),V(.936,.154,0),V(1.064,.159,0),
    V(1.157,.14,0),V(1.163,.105,0),V(1.137,.071,0),V(1.163,.045,0)
  ])
  const wave=a=>.0036*sin(11*a+.4)+.0024*cos(19*a)
  function clothPoint(a,t) {
    const d=fold.getPoint(t),flute=sin(15*a+t*3.4)+.52*cos(25*a-t*2)
    const q=ellipse(a,d.y+wave(a),d.x)
    return at(q,outward(a),flute*(.0039+.008*t*t))
  }
  let previous
  for(let j=0;j<=3;j++) {
    const t=j/2
    const row=seq(49,i=>{
      const a=i*tau/48
      const q=ellipse(a,.085+.013*t*t+wave(a)*t,.038+.832*t)
      const p=j===2?clothPoint(a,0):j===3?ellipse(a,.127+wave(a),.985):q
      return cloth.point(p,mix(0x62523f,0x988574,Math.min(t,1)),p.x*14,p.z*14)
    })
    if(previous)cloth.strip(previous,row,false)
    else cloth.cap(row)
    previous=row
  }
  const hemline=[],seam=[]
  previous=null
  for(let i=0;i<=44;i++) {
    const s=i/44,a=1.357+s*1.286
    const spread=Math.min(1,Math.min(s,1-s)*4.73)
    const length=.018+(.815+.146*sin(6*s-.5)+.042*sin(20*s))*Math.sin(spread*PI/2)
    const row=seq(16,j=>{
      const t=length*j/15,q=clothPoint(a,t)
      const c=color(0xfffefa).multiplyScalar(.635+.241*sin(PI*t)+.105*cos(14*a+t*3))
      if(j===15)hemline.push(q)
      if(j===14)seam.push(at(q,outward(a),.00077))
      return cloth.point(q,c,a/tau*17,2.31+t*2.73)
    })
    if(previous)cloth.strip(previous,row,false)
    previous=row
  }
  reed(hem,hemline,Y,.00186,0x315f84,5)
  reed(hem,seam,Y,.00079,0xf6e6ca,4)

  const eggs=[]
  function egg(x,y,z,r,h,tilt,angle,tint) {
    const spine=V(sin(tilt)*cos(angle),cos(tilt),sin(tilt)*sin(angle))
    const u=V(cos(tilt)*cos(angle),-sin(tilt),cos(tilt)*sin(angle))
    const v=V(sin(angle),0,-cos(angle))
    // Spheres tangent to the ovoid at several latitudes let each egg settle
    // onto its neighbours without needing any runtime physics.
    const beads=[-.91,-.58,-.22,.13,.45,.73,.965].map(t=>{
      const w=sqrt(1-t*t),side=r*w*(1-.142*t)
      const inner=side*r*(-t/w*(1-.142*t)-w*.142)/h
      const q=spine.clone().multiplyScalar(t*h+inner)
      q.r=Math.hypot(side,inner)
      return q
    })
    const floor=.085+.012*(x*x/.022+z*z/.01)+Math.max(...beads.map(p=>p.r-p.y))
    eggs.push({pos:V(x,y-.018,z),spine,u,v,tint,beads,r,h,floor})
  }
  function settle() {
    for(let iter=0;iter<80;iter++) {
      for(const {pos,floor} of eggs) {
        pos.y=Math.max(floor,pos.y-.00115*(1-iter/80))
        pos.x*=.99915;pos.z*=.99915
        const d=Math.hypot(pos.x/.148,pos.z/.098)
        if(d>1) {pos.x/=d;pos.z/=d}
      }
      for(let i=0;i<eggs.length;i++) {
        const left=eggs[i],p=left.pos
        for(let j=i+1;j<eggs.length;j++) {
          const right=eggs[j],q=right.pos
          if(p.distanceToSquared(q)>.007)continue
          let worst=0,dx,dy,dz
          for(const a of left.beads)for(const b of right.beads) {
            const x=q.x-p.x+b.x-a.x,y=q.y-p.y+b.y-a.y,z=q.z-p.z+b.z-a.z
            const d=x*x+y*y+z*z,r=a.r+b.r
            if(d>=r*r)continue
            const push=r/Math.sqrt(d)-1
            if(push>worst){worst=push;dx=x;dy=y;dz=z}
          }
          if(worst>0) {
            const f=worst*.49
            p.x-=dx*f;p.y-=dy*f;p.z-=dz*f
            q.x+=dx*f;q.y+=dy*f;q.z+=dz*f
          }
        }
      }
    }
  }
  function makeShell({pos,spine,u,v,r,h,tint}) {
    let last
    const start=rand()*.81
    const near=eggs.filter(e=>e.pos!==pos&&e.pos.distanceToSquared(pos)<.012)
    for(let i=0;i<=10;i++) {
      const f=i/10,a=PI*(.004+.992*f-.5)
      const q=at(pos,spine,h*sin(a)),radius=r*cos(a)*(1-.142*sin(a))
      const c=mix(0x683c26,tint,Math.min(1,.21+.93*f)).multiplyScalar(.74+.12*f)
      const row=seq(14,j=>{
        const b=j*tau/14
        const p=at(at(q,u,radius*cos(b)),v,radius*sin(b))
        // Paint a soft contact shade on the lower shells where packed eggs
        // shade one another. No illumination is baked onto the ground.
        let occlusion=0
        for(const e of near) {
          const x=p.x-e.pos.x,y=p.y-e.pos.y,z=p.z-e.pos.z
          let gap=.024
          for(const a of e.beads) {
            const dx=x-a.x,dy=y-a.y,dz=z-a.z
            gap=Math.min(gap,Math.sqrt(dx*dx+dy*dy+dz*dz)-a.r)
          }
          const proximity=Math.min(1,1-gap/.024)
          occlusion+=proximity*proximity*.53
        }
        const painted=c.clone().multiplyScalar(Math.max(.35,1-occlusion))
        return shell.point(p,painted,start+cos(b)*cos(a)*.41,f+sin(b)*.24)
      })
      if(last)shell.strip(last,row)
      if(i===0)shell.cap(row.slice().reverse())
      if(i===10)shell.cap(row)
      last=row
    }
  }
  const cream=0xe6ca9f,ivory=0xffedd2,tan=0xc07c4e,milk=0xf7deae,blue=0x92C5bb,clay=0xab5731
  const outer=[tan,ivory,milk,blue,cream,clay,milk,tan,milk,cream,blue,ivory,tan]
  for(let i=0;i<13;i++) {
    const t=tau*(i+.36)/13,a=t+.114*sin(2*t)
    egg(.146*cos(a),.132+.007*rand(),.095*sin(a),.0265+.0012*rand(),.037+.0034*rand(),
      .112+.442*rand(),a+.82+rand()*.99,outer[i])
  }
  const inner=[cream,tan,ivory,milk,blue,clay,milk,cream]
  for(let i=0;i<8;i++) {
    const t=tau*(i+.233)/8,a=t+.117*sin(2*t)
    egg(.084*cos(a),.144+.009*rand(),.05*sin(a),.026+.001*rand(),.037+.003*rand(),
      .289+.39*rand(),a+1.58+rand()*.695,inner[i])
  }
  egg(.001,.139,.001,.027,.036,.35,2.48,clay)
  egg(-.107,.183,.015,.029,.04,.72,1.36,ivory)
  egg(-.058,.19,-.041,.028,.04,.62,1.97,tan)
  egg(-.041,.191,.044,.03,.04,.95,1.93,cream)
  egg(.013,.203,-.013,.029,.039,.62,1.61,ivory)
  egg(.049,.186,.058,.027,.039,.64,2.89,tan)
  egg(.082,.183,-.029,.029,.04,.92,.12,milk)
  settle()
  eggs.forEach(makeShell)
  for(const m of [basket,rods,binding,cloth,hem,shell])m.finish()
  return group
}
