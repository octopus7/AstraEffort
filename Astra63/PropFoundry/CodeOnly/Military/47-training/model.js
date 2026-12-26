import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// The yard's most decorated recruit
export const view = [0.425, 0.235, 1]

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const axisY = V(0, 1, 0)
const vec = v => Array.isArray(v) ? V(...v) : v.clone()
const mix = (a, b, k) => a + (b - a) * k

function rng(seed) {
  return (lo = 0, hi = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return mix(lo, hi, seed / 4294967296)
  }
}

function paint(size, draw, tile = true) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')
  c.scale(size, size)
  draw(c)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  if (tile) texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

function weave(c) {
  const random = rng(506)
  c.fillStyle = '#e2d4bd'
  c.fillRect(0, 0, 1, 1)
  c.scale(1/16, 1/16)
  for (let i = -1; i <= 16; i++) {
    for (let j = -1; j <= 16; j++) {
      c.save()
      c.translate(i + .5, j + .5)
      if ((i+j)%2) c.rotate(TAU/4)
      const g = c.createLinearGradient(0, -.5, 0, .5)
      g.addColorStop(0, '#cbbb9d')
      g.addColorStop(.23, '#f4ecd8')
      g.addColorStop(.55, '#fffef3')
      g.addColorStop(1, '#dac8b0')
      c.fillStyle = g
      c.globalAlpha = random(.63, .96)
      c.fillRect(-.61, -.47, 1.22, .94)
      c.strokeStyle = 'rgba(106,59,32,.29)'
      c.lineWidth = random(.04, .12)
      c.beginPath()
      c.moveTo(-.48, .02)
      c.lineTo(.52, random(-.19, .19))
      c.stroke()
      c.restore()
    }
  }
}

function timber(c, end) {
  const random = rng(809)
  c.fillStyle = '#f7e5ca'
  c.fillRect(0,0,1,1)
  c.lineCap = 'round'
  if (end) {
    c.translate(.46,.62)
    for (let r = .035; r < .92; r += random(.028, .10)) {
      c.beginPath()
      for (let i=0; i<=80; i++) {
        const a = TAU*i/80, d = r + .014*sin(4*a+r) + .006*cos(9*a)
        c.lineTo(cos(a)*d, sin(a)*d*.8)
      }
      c.strokeStyle = '#c49469'
      c.lineWidth = random(.006, .015)
      c.stroke()
    }
    return
  }
  for (let i=0; i<46; i++) {
    const x = random(), y = random(-.24, .97), l = random(.14,1.2)
    const w = random(.003,.039), drift = random(-.044,.034)
    const at = t => x + .022*sin(9*(y+l*t)+5*x) + .01*cos(17*(y+l*t)+x) + t*drift
    c.fillStyle = ['#b88761','#d9a473','#e7bc90','#965a37','#fff9e4'][i%5]
    c.globalAlpha = random(.22,.69)
    c.beginPath()
    for(let j=0; j<=24; j++) c.lineTo(at(j/24), y+l*j/24)
    for(let j=24; j>=0; j--) c.lineTo(at(j/24)+w*sin(Math.PI*j/24), y+l*j/24)
    c.fill()
  }
  c.globalAlpha = .55
  for (const [x,y] of [[.24,.33],[.75,.78]]) {
    c.strokeStyle = '#a5653e'
    for(let j=0;j<3;j++) {
      c.beginPath()
      c.ellipse(x,y,.012+j*.016,.025+j*.027,-.18,0,TAU)
      c.lineWidth = j===0?.018:.006
      c.stroke()
    }
  }
  const wash=c.createLinearGradient(0,0,0,1)
  wash.addColorStop(0,'#8440248a')
  wash.addColorStop(.21,'#84402412')
  wash.addColorStop(.61,'#ffc78a29')
  wash.addColorStop(1,'#663627a8')
  c.globalAlpha=1
  c.fillStyle=wash
  c.fillRect(0,0,1,1)
}

function target(c) {
  const random = rng(86311)
  c.translate(.5,.5)
  for (const [k,r] of [.77,.403,.299,.194,.101].entries()) {
    const g = c.createLinearGradient(0,-.5,0,.5)
    g.addColorStop(0,k%2?'#fff2cc':'#f34e26')
    g.addColorStop(.48,k%2?'#ffe6b2':'#d92d1a')
    g.addColorStop(1,k%2?'#d4a576':'#9b1d12')
    c.fillStyle = g
    c.beginPath()
    for (let i=0; i<=420; i++) {
      const a = TAU*i/420
      const d = r + .003*sin(4*a+k) + .0025*cos(8*a+k*4) + .0019*sin(13*a) + random(-.0019,.0019)
      c.lineTo(d*cos(a), d*sin(a))
    }
    c.fill()
    for(let i=0; i<45; i++) {
      const a = random(0,TAU), w = random(.0008,.0036)
      c.beginPath()
      c.arc(0,0,r-random(.002,.065),a,a+random(.09,.73))
      c.strokeStyle = i%3 ? 'rgba(255,231,162,.075)' : 'rgba(110,25,10,.08)'
      c.lineWidth = w
      c.stroke()
    }
  }
  for(let i=0; i<137; i++) {
    const x = random(-.49,.49), y = random(-.55,.49)
    c.fillStyle = i%3?'rgba(91,25,6,.07)':'rgba(255,245,194,.145)'
    c.beginPath()
    const w = random(.0009,.006), h=random(.03,.38)
    c.moveTo(x,y)
    c.quadraticCurveTo(x+w*1.3,y+h*.28,x+.001,y+h)
    c.quadraticCurveTo(x-w*.3,y+h*.33,x,y)
    c.fill()
  }
  const cut = (x,y,len,width,angle) => {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    for (const [dx,dy,s,color] of [[.0015,.002,1.35,'#ffcf87'],[0,0,1,'#722e18'],[-.001,-.001,.62,'#b66c36']]) {
      c.fillStyle = color
      c.beginPath()
      c.moveTo(dx,dy-len*.53)
      c.lineTo(dx+width*s,dy-len*.09)
      c.lineTo(dx,dy+len*.51)
      c.lineTo(dx-width*s*.48,dy+len*.17)
      c.lineTo(dx-width*s,dy+len*.11)
      c.fill()
    }
    c.restore()
  }
  for (let i=0; i<46; i++) {
    const a = random(0,TAU), r=random(.19,.495)
    cut(r*cos(a), r*sin(a), random(.01,.073), random(.0009,.0037), random(-.19,.19))
  }
  for (const [x,y,l,a] of [[-.235,-.21,.152,.81],[-.223,-.191,.078,.84],[.085,.321,.171,-.69],[-.31,.13,.065,1.2]]) {
    cut(x,y,l,.0058,a)
  }
  for (const [x,y] of [[-.04,.014],[.066,-.03],[-.13,-.08],[.18,.22],[-.267,.19]]) {
    cut(x,y,.026,.0074,.32)
    cut(x,y,.017,.004,-.8)
  }
}

function palette() {
  const clothMap = paint(256,weave), wood = paint(512,c=>timber(c,false))
  const mat = (name, color, roughness = .76, metalness = 0, map = null) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,vertexColors:true})
  const sack = (name, color) => mat(name,color,.91,0,clothMap)
  return {
    sack: sack('Honey flax | heavy homespun',0xe5a45f),
    linen: sack('Sunlit straw linen',0xffc677),
    patch: sack('Mended sienna sacking',0xbf6836),
    teal: sack('Recycled blue tabard cloth',0x3b8590),
    twine: mat('Waxed linen binding',0xeab475),
    thread: mat('Ivory whipstitch',0xffdb97),
    dark: mat('Dark umber cord',0x321b22,.87),
    holes: mat('Inset seam shadows',0x6c331f,.94),
    scarlet: mat('Vermilion dyed wool',0xe13719),
    ruby: mat('Madder wool in the folds',0x9c1c13),
    orange: mat('Scarlet horsehair tips',0xff5c22),
    hide: mat('Oiled oxhide',0x813519,.63),
    hem: mat('Burnished leather edges',0xca6626,.62),
    bark: mat('Dark smoked oak',0x854525,.82,0,wood),
    oak: mat('Hewn chestnut timber',0xbd7034,.8,0,wood),
    end: mat('Exposed end grain',0xdf9553,.86,0,paint(256,c=>timber(c,true),false)),
    blue: mat('Blued steel enamel',0x38637b,.4,.53),
    iron: mat('Blackened steel',0x253442,.52,.54),
    edge: mat('Weathered bright steel',0x90b2bc,.38,.59),
    gold: mat('Hammered aged brass',0xe6a448,.375,.6),
    gleam: mat('Polished brass lip',0xffd47b,.33,.55),
    reed: [0xbe6719,0xed9629,0xffbd3c,0xffd771].map((col,i)=>mat('Harvest straw '+(i+1),col,.81)),
    paint: mat('Scored cinnabar and bone target paint',0xffffff,.78,0,paint(1024,target,false)),
    quill: mat('Kingfisher arrow flights',0x18c6b7,.66),
    white: mat('Unbleached fletching',0xffe7b0),
  }
}

function group(parent, p=[0,0,0], axis) {
  const g = new THREE.Group()
  if(parent) parent.add(g)
  g.position.copy(vec(p))
  if(axis) g.quaternion.setFromUnitVectors(axisY,vec(axis).normalize())
  return g
}

function mesh(parent,geo,m) {
  const obj = new THREE.Mesh(geo,m)
  obj.name = m.name
  parent.add(obj)
  return obj
}

// Indexed parametric patches. Both boundary vertices of a closed row share a normal.
function surface(parent, material, n, h, fn, closed = false) {
  const pos=[],uv=[],col=[],indices=[]
  for(let j=0;j<=h;j++) {
    for(let i=0;i<=n;i++) {
      const [x,y,z,s=1,u=i/n,v=j/h] = fn(i/n,j/h,i,j)
      pos.push(x,y,z)
      uv.push(u,v)
      col.push(s,s,s)
      if(i<n&&j<h) {
        const k = j*(n+1)+i
        indices.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2)
      }
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setIndex(indices)
  for(const [key,a,count] of [['position',pos,3],['uv',uv,2],['color',col,3]]) {
    geo.setAttribute(key,new THREE.Float32BufferAttribute(a,count))
  }
  geo.computeVertexNormals()
  if(closed) {
    const normal=geo.attributes.normal
    for(let j=0;j<=h;j++) {
      const k=j*(n+1)
      const p=V().fromBufferAttribute(normal,k).add(V().fromBufferAttribute(normal,k+n)).normalize()
      normal.setXYZ(k,p.x,p.y,p.z)
      normal.setXYZ(k+n,p.x,p.y,p.z)
    }
  }
  return mesh(parent,geo,material)
}

// Profiles run from the lower cap, up the outside and back down the inside.
function turn(parent,mat,rows,segments=32,shape=null,us=1,vs=1) {
  return surface(parent,mat,segments,rows.length-1,(u,v,i,j)=>{
    const [y,x,z=x,s=1] = rows[j], a=(u-.5)*TAU
    const p=[x*sin(a),y,z*cos(a),s,u*us,v*vs]
    if(shape) shape(p,a,j)
    return p
  },true)
}

function roll(parent,mat,y,r,depth,h,round,segments=32,shape=null) {
  const rows=[[-.5,-.87,.58],[-.49,-.42,.89],[-.36,0,1.04],[.25,0,1],[.45,-.31,1.1],[.5,-.91,1]]
  return turn(parent,mat,rows.map(([t,d,s])=>[y+h*t,r+round*d,depth+round*d,s]),segments,shape)
}

function wire(parent,mat,points,radius,n=6,steps=0,ratio=1,ref=[0,0,1],shade=null) {
  const curve = new THREE.CatmullRomCurve3(points.map(vec))
  const count = steps || (points.length-1)*2
  const path=curve.getPoints(count)
  let normal=vec(ref)
  const frames=path.map((p,k)=>{
    const dir=path[Math.min(k+1,count)].clone().sub(path[Math.max(k-1,0)]).normalize()
    if(Math.abs(normal.dot(dir))>.984) normal = Math.abs(dir.x)<.9 ? V(1,0,0) : V(0,1,0)
    const a = dir.clone().cross(normal).normalize()
    normal = a.clone().cross(dir).normalize()
    let w=radius
    if(Array.isArray(radius)) {
      const f=k/count*(radius.length-1), i=Math.min(radius.length-2,Math.floor(f))
      w=mix(radius[i],radius[i+1],f-i)
    }
    return [a.multiplyScalar(w),normal.clone().multiplyScalar(w*ratio)]
  })
  return surface(parent,mat,n,count,(u,v,i,j)=>{
    const [a,b]=frames[j]
    const p=path[j].clone().addScaledVector(a,sin(u*TAU)).addScaledVector(b,cos(u*TAU))
    return [p.x,p.y,p.z,shade?shade(v,u):1]
  },true)
}

function stone(parent,mat,p,xyz,w=10,h=7) {
  const obj=mesh(parent,new THREE.SphereGeometry(1,w,h),mat)
  obj.position.copy(vec(p))
  obj.scale.set(...xyz)
  return obj
}

function stud(parent,mat,p,r,dir=[0,0,1]) {
  const obj=stone(parent,mat,p,[r,r*.56,r],8,5)
  obj.quaternion.setFromUnitVectors(axisY,vec(dir).normalize())
  return obj
}

function box(parent,mat,p,size,r) {
  const obj=mesh(parent,new RoundedBoxGeometry(...size,1,r),mat)
  obj.position.copy(vec(p))
  return obj
}

function rod(parent,mat,from,to,r,bottom=r,sides=10) {
  const a=vec(from), b=vec(to), d=b.clone().sub(a)
  const obj=mesh(parent,new THREE.CylinderGeometry(r,bottom,d.length(),sides),mat)
  obj.position.lerpVectors(a,b,.5)
  obj.quaternion.setFromUnitVectors(axisY,d.normalize())
  return obj
}

function trestle(root,m) {
  for (const s of [-1,1]) {
    const x = .326*s
    const rail=group(root,[x,.078,.008],[0,0,1])
    box(rail,m.oak,[0,0,0],[.163,.728,.156],.018)
    for(const f of [-1,1]) {
      box(rail,m.end,[0,.364*f,0],[.133,.003,.126],.0014)
      box(rail,m.iron,[0,.247*f,0],[.173,.083,.168],.011)
      box(rail,m.blue,[0,.247*f,0],[.176,.056,.172],.009)
      stud(rail,m.gold,[0,.247*f,-.085],.018,[0,0,-1])
      stud(rail,m.gold,[s*.088,.247*f,0],.017,[s,0,0])
    }
    const a=V(.321*s,.241,0),b=V(.056*s,.513,0)
    const knee=group(root,a,b.clone().sub(a))
    box(knee,m.oak,[0,.189,0],[.099,.396,.124],.011)
    for (const y of [.060,.309]) stud(knee,m.bark,[0,y,.063],.017)
  }
  const cross=group(root,[0,.215,0],[1,0,0])
  box(cross,m.oak,[0,0,0],[.133,.906,.198],.011)
  for(const s of [-1,1]) {
    box(cross,m.end,[0,.453*s,0],[.113,.003,.179],.001)
    box(cross,m.bark,[0,.323*s,0],[.140,.061,.208],.009)
    for(const z of [-1,1]) stud(cross,m.gold,[0,.323*s,.105*z],.019,[0,0,z])
  }
  box(root,m.bark,[0,.769,-.021],[.173,1.038,.17],.012)
  for(const y of [.316,.544]) {
    box(root,m.iron,[0,y,-.021],[.204,.072,.188],.012)
    box(root,m.blue,[0,y,-.021],[.206,.045,.194],.008)
    for(const z of [-1,1]) for(const x of [-1,1]) {
      stud(root,m.gold,[x*.060,y,-.021+.097*z],.013,[0,0,z])
    }
  }
}

// A sheaf of split reeds with irregular, chisel-cut ends. Its base is on local Y=0.
function reeds(parent,m,random,rx,rz,length,count,w,fan=1.72,filled=true) {
  for(let i=0;i<count;i++) {
    const a = TAU*(i+random(-.23,.23))/count
    const t = a+random(-.5,.5), k = random(.83,1.05)
    const l = length*random(.53,1.07), bend=random(-.042,.042)*length/.26
    const cut = random(.15,1.29), broad = w*random(.67,1.23)
    const factor = fan*random(.80,1.2)
    const tip=i%3===1?.31:1
    const rows=[[0, .72,.46],[.34,.98,.65],[.78,1.03,.95],[.96,.87*tip,1.03],[1,.66*tip,1.1],[1.001,.012,.90]]
    surface(parent,m.reed[(i*3+Math.floor(2*random()))%4],6,rows.length-1,(u,v,n,j)=>{
      const [f,d,s] = rows[j], radius = k+(factor-k)*f*f
      const side = sin(TAU*u)*broad*d, flat = cos(TAU*u)*broad*.56*d
      return [rx*sin(a)*radius + side*cos(t)+flat*sin(t)+bend*f*f,
        l*f + side*cut*f*f,
        rz*cos(a)*radius - side*sin(t)+flat*cos(t)+bend*f,
        s*(.92-.18*cos(TAU*u+1))]
    },true)
  }
  if(filled) {
    for(let i=0;i<8;i++) {
      const a=TAU*i/8
      const x=sin(a)*rx*.46, z=cos(a)*rz*.46,h=length*random(.58,.98)
      rod(parent,m.reed[(i*3)%4],[x,0,z],[x*1.68,h,z*1.68],w*.90,w*1.65,6)
    }
    rod(parent,m.reed[1],[0,0,0],[0,length*.60,0],.033,.047,8)
  }
}

function whip(parent,m,point,n,r,thread=m.thread,slant=.21) {
  for (let i=0;i<n;i++) {
    const t=(i+.5)/n
    const start=point(t-slant/n,-1,-.001),middle=point(t,0,r*1.32),end=point(t+slant/n,1,-.001)
    wire(parent,thread,[start,middle,end],[r*.68,r,r*.71],5,4)
  }
}

function patch(parent,m,cloth,getPoint,angle,y,span,height,lean,r=.0035) {
  const at=(u,v,off=0)=>{
    const a=angle+(u-.5)*span + lean*span*(v-.5)
    const h=y+(v-.5)*height - (u-.5)*lean*height
    return getPoint(a,h,off)
  }
  surface(parent,cloth,10,8,(u,v)=>{
    const p=at(u,v,.004)
    return [...p,.9+.15*sin(Math.PI*u)*sin(Math.PI*v),u*.78,v*.62]
  })
  for(const b of [0,1]) {
    whip(parent,m,(t,d,o)=>at(t,b+d*.062,o+.005),6,r)
    whip(parent,m,(t,d,o)=>at(b+d*.041,t,o+.005),5,r)
  }
}

function arm(root,m,random,s) {
  const g=group(root,[s*.173,s<0?1.318:1.356,0],[s,s<0?.181:-.122,-.039])
  const profile=[
    [-.07,.082], [.038,.131], [.118,.156], [.189,.151], [.228,.143],
    [.257,.15],[.288,.14],[.389,.127],[.416,.134],[.44,.121],[.467,.099],[.515,.087],
  ]
  const at=(a,y,off=0)=>{
    let i=0
    while(i<profile.length-2 && y>profile[i+1][0]) i++
    const [h,b]=profile[i], [h2,b2]=profile[i+1]
    const r=mix(b,b2,(y-h)/(h2-h))*(1+.034*cos(7*a+3*y)+.025*sin(a*11-y*9))+off
    return [r*sin(a),y,r*cos(a)]
  }
  turn(g,m.sack,profile.map(([y,r],i)=>[y,r,r,[.41,.68,.84,1,.72,.99,.83,1,.92,.67,.5,.3][i]]),28,
    (p,a)=>{const [x,,z]=at(a,p[1]); p[0]=x; p[2]=z; p[3]*=1-.09*sin(a*s)},4.1,2.5)
  if(s===1) patch(g,m,m.teal,at,-.45,.309,1.34,.125,-.16,.0042)
  else {
    const seam=(t,d,o)=>at(.35+.05*sin(t*5)+d*.09,.16+.29*t,o)
    wire(g,m.holes,Array.from({length:9},(_,i)=>seam(i/8,0,.001)),.004,5,12)
    whip(g,m,seam,8,.0042)
  }
  roll(g,m.hide,.499,.12,.12,.143,.016,24)
  for(const y of [.441,.553]) {
    roll(g,m.hem,y,.124,.124,.020,.009,24)
    roll(g,m.gold,y,.126,.126,.008,.006,24)
  }
  for(let i=0;i<6;i++) {
    const a=TAU*i/6
    const p=V(sin(a),0,cos(a))
    stud(g,m.gold,[p.x*.119,.502,p.z*.119],.013,p)
  }
  const fist=group(g,[0,.531,0])
  reeds(fist,m,random,.078,.078,.331,19,.0195,1.78)
  for(let i=0;i<4;i++) {
    roll(g,i%2?m.twine:m.thread,.574+i*.016,.101-i*.001,.101-i*.001,.019,.012,24,(p,a)=>{
      p[1]+=.004*cos(a*2+.7)+.002*sin(a*5+i)
      p[3]*=.9+.11*cos(24*a+4*i)
    })
  }
  for (const t of [0,1]) {
    wire(g,t?m.thread:m.twine,[[.045,.573,.085],[.016,.59,.104],[-.041,.63,.092]],.009,6,5)
      .rotation.y=t*.115
  }
}

function torso(root,m,random) {
  const rows=[
    [.661,.10,.074,.49],[.68,.252,.177,.66],[.713,.281,.202,1],[.764,.241,.181,.72],
    [.812,.251,.19,.65],[.855,.302,.226,.92],[.933,.331,.239,1],[1.089,.364,.249,1],
    [1.238,.38,.245,.97],[1.345,.359,.235,.94],[1.406,.308,.201,.83],[1.468,.193,.14,.63],
    [1.489,.103,.083,.5]
  ]
  const at=(a,y,off=0)=>{
    let i=0
    while(i<rows.length-2 && y>rows[i+1][0]) i++
    const f=(y-rows[i][0])/(rows[i+1][0]-rows[i][0])
    const k=1+.023*sin(7*a+2*y)+.019*sin(13*a+4*y)*(1+2*Math.abs(y-1.11))
    return [sin(a)*(mix(rows[i][1],rows[i+1][1],f)*k+off),y,
      cos(a)*(mix(rows[i][2],rows[i+1][2],f)*k+off)]
  }
  turn(root,m.sack,rows,42,(p,a)=>{
    const [x,,z]=at(a,p[1]); p[0]=x;p[2]=z
    p[3]*=.9+.11*cos(7*a+2*p[1])
  },8,3.9)
  for (const s of [-1,1]) {
    const seam=(t,d,o)=>at(s*1.726+.067*sin(5*t)+.041*d,.705+.718*t,o+.003)
    wire(root,m.holes,Array.from({length:15},(_,i)=>seam(i/14,0,0)),.0068,6,24)
    whip(root,m,seam,17,.0055)
  }
  patch(root,m,m.teal,at,Math.PI-.53,1.126,.81,.225,.15,.0054)
  patch(root,m,m.patch,at,Math.PI+.58,1.17,.56,.146,-.19,.004)
  const hay=group(root,[0,.726,0],[0,-1,0])
  reeds(hay,m,random,.179,.133,.187,30,.025,1.45,false)
  const belt=(p,a)=>{
    const off=.014+.35*(Math.hypot(p[0],p[2])-.26)
    const [x,,z]=at(a,p[1],off)
    p[0]=x;p[2]=z
  }
  roll(root,m.hide,.789,.26,.26,.085,.025,44,belt)
  for (const y of [.758,.82]) roll(root,m.hem,y,.27,.27,.011,.014,44,belt)
  for(const s of [-1,1]) arm(root,m,random,s)
  // A pegged spinal batten and the two loops that tie the grain sack to it.
  box(root,m.bark,[0,1.079,-.238],[.098,.742,.061],.009)
  for (const y of [.946,1.304]) {
    const leather=(u,v,off=0)=>{
      const a=Math.PI+(u-.5)*1.13,h=y+(v-.5)*.072
      const p=at(a,h,.012)
      const k=THREE.MathUtils.smoothstep(Math.abs(p[0]),.054,.127)
      p[2]=mix(-.281,p[2],k)-off
      return p
    }
    surface(root,m.hide,28,6,(u,v)=>{
      const d=Math.min(1,Math.min(u,1-u)*28,Math.min(v,1-v)*6)
      return [...leather(u,v,.012*(d-1)),.7+.3*d]
    })
    for (const s of [-1,1]) {
      stud(root,m.gold,[s*.033,y,-.282],.012,[0,0,-1])
      whip(root,m,(t,d,o)=>leather(.5+s*(.447+.026*d),t,o),3,.0041)
    }
  }
}

function scarf(root,m) {
  const wrinkle=(p,a)=>{
    p[1]+=.017*sin(a+.35)+.011*cos(3*a+.4)
    p[0]+=.008*sin(3*a)
  }
  turn(root,m.ruby,[[1.424,.145,.104,.56],[1.436,.263,.216,.83],[1.468,.286,.228],
    [1.515,.271,.225],[1.531,.237,.18,.78],[1.544,.064,.054,.6]],36,wrinkle)
  roll(root,m.scarlet,1.508,.263,.219,.081,.059,40,(p,a,j)=>{
    wrinkle(p,a)
    p[1]-=.023*cos(a-.63)+.011*cos(2*a-.63)
    p[3]*=.90+.12*sin(a*2+j*.3)
  })
  roll(root,m.scarlet,1.475,.288,.233,.054,.038,40,(p,a)=>{
    wrinkle(p,a)
    p[1]+=.023*cos(a+.19)
  })
  const knot=stone(root,m.scarlet,[.256,1.526,.024],[.078,.079,.066],14,9)
  knot.rotation.z=.42
  const wrap=group(root,[.259,1.53,.025],[1,.25,-.18])
  roll(wrap,m.ruby,0,.081,.064,.033,.012,18)
  for (const f of [-1,1]) {
    const path=f===1 ? [[.242,1.518,-.012],[.37,1.573,-.047],[.501,1.58,-.105],[.65,1.619,-.131],[.715,1.681,-.128]]
      : [[.237,1.516,-.016],[.379,1.535,-.098],[.462,1.493,-.154],[.613,1.507,-.205]]
    const r=f===1 ? [.045,.057,.052,.043,.005] : [.045,.048,.044,.005]
    wire(root,f===1?m.scarlet:m.ruby,path,r,8,17,.34,[0,0,1],(v,u)=>.76+.22*sin(10*v+u)+.18*v)
    if(f===1) {
      wire(root,m.orange,[[.359,1.599,-.032],[.51,1.607,-.091],[.632,1.634,-.12],[.712,1.68,-.124]],
        [.003,.006,.007,.001],5,13)
    }
  }
}

function head(root,m,random) {
  const g=group(root,[.007,1.746,.012])
  g.rotation.set(-.035,.14,.073,'YXZ')
  const rows=[[-.265,.045,.05,.4],[-.245,.133,.111,.55],[-.216,.188,.171,.78],
    [-.183,.219,.195,.92],[-.142,.251,.216,.98],[-.093,.276,.235,1.04],
    [-.035,.285,.246,1.08],[.028,.289,.245,1.02],[.072,.282,.239,.9],
    [.113,.27,.234,.67],[.146,.273,.226,.57],[.186,.252,.217,.63],[.21,.156,.133,.5],
    [.229,.074,.051,.45]]
  const at=(a,y,off=0)=>{
    let i=0
    while(i<rows.length-2 && y>rows[i+1][0]) i++
    const f=(y-rows[i][0])/(rows[i+1][0]-rows[i][0])
    const k=1+.012*cos(a*6+y*6)+.011*sin(a*11-y*5)+.008*sin(a*13)
    return [sin(a)*(mix(rows[i][1],rows[i+1][1],f)*k+off),y,
      cos(a)*(mix(rows[i][2],rows[i+1][2],f)*k+off)]
  }
  turn(g,m.linen,rows,48,(p,a)=>{
    const [x,,z]=at(a,p[1])
    p[0]=x;p[2]=z
    p[3]*=.94+.073*cos(6*a+p[1]*6)
    p[5]=(p[1]+.27)*5
  },7.4,2.6)
  const seam=(t,d,o)=>at(1.089+.114*cos(3.7*t)+d*.069,-.209+.382*t,o+.003)
  wire(g,m.holes,Array.from({length:15},(_,i)=>seam(i/14,0,0)),.0053,6,17)
  whip(g,m,seam,11,.0055)
  patch(g,m,m.patch,at,-.927,-.088,.523,.097,.25,.0036)
  patch(g,m,m.patch,at,Math.PI-.38,-.04,.85,.168,-.31,.0042)
  for(const s of [-1,1]) {
    const center=s*.378,y=s<0?.004:.013
    for (const q of [-1,1]) {
      const line=[]
      for (let j=0;j<=6;j++) {
        const t=j/3-1
        const a=center+.141*t+.016*q, h=y+q*(s<0?.044:.048)*t-.006*t
        if(j===0||j===6) {
          stud(g,m.holes,at(a,h,.002),.015,[sin(a),0,cos(a)])
        }
        line.push(at(a,h,.002+(.013+.006*q)*(1-t*t)))
      }
      wire(g,m.dark,line,[.010,.014,.014,.011],8,10)
    }
    // Bent bundles of hay poking out from under the brim.
    for (let j=0;j<11;j++) {
      const z=.142-j*.029, y=.109-random(0,.046)
      const len=random(.042,.103)*(1-.2*Math.abs(j-5)/5)
      const end=random(-.105,.052)
      const r=random(.013,.026)
      wire(g,m.reed[(j+1)%4],[[s*.19,y+.044,z],[s*.261,y,z*1.1],[s*(.27+len*.55),y-.04,z],
        [s*(.27+len),end,z+random(-.04,.04)]],[r*.84,r,r*.84,.002],6,6,.69,[0,0,1],
        v=>.55+.63*v)
    }
  }
  const smile=(t,d=0,o=0)=>{
    const a=1.25*(t-.5)
    return at(a,-.129+.061*(t*2-1)**2+.012*(t-.5)+.017*d,.006+o)
  }
  wire(g,m.dark,Array.from({length:15},(_,i)=>smile(i/14)),[.004,.008,.008,.008,.005],7,24)
  for(let i=0;i<7;i++) {
    const t=(i+.45)/6.85, q=(.018+.013*sin(i*5))
    wire(g,m.dark,[smile(t-q,-1,-.007),smile(t,0,.009),smile(t+q,1,-.006)],[.004,.0065,.004],6,5)
  }
  helmet(g,m)
}

function plume(helm,m) {
  turn(helm,m.gold,[[.239,.069,.069,.77],[.269,.073,.073,.9],[.29,.057],[.294,.046],
    [.323,.051],[.331,.067],[.35,.067],[.352,.055,.055,.63],[.329,.033,.033,.45]],22)
  roll(helm,m.iron,.308,.051,.051,.025,.009,22)
  roll(helm,m.gleam,.344,.069,.069,.011,.006,22)
  const locks=[
    [m.ruby,[[0,.322,0],[.007,.407,0],[-.068,.479,0],[-.207,.493,0],[-.349,.425,0],[-.413,.282,0]],
      [.042,.069,.093,.095,.074,.006],.82],
    [m.scarlet,[[.015,.344,.019],[.021,.423,.036],[-.075,.513,.031],[-.229,.522,.017],[-.345,.458,.017],[-.397,.353,.028]],
      [.026,.046,.061,.065,.052,.002],.89],
    [m.scarlet,[[-.018,.349,.012],[-.053,.407,.051],[-.163,.46,.06],[-.289,.424,.039],[-.384,.33,.029],[-.458,.311,.03]],
      [.019,.039,.044,.053,.037,.002],.75],
    [m.orange,[[.029,.367,.032],[-.057,.508,.077],[-.195,.543,.064],[-.305,.513,.045],[-.379,.454,.022]],
      [.002,.011,.018,.017,.002],.63],
    [m.ruby,[[-.025,.362,-.027],[-.102,.456,-.06],[-.234,.449,-.067],[-.336,.389,-.04],[-.36,.297,-.051]],
      [.014,.039,.046,.039,.002],.81],
    [m.scarlet,[[.035,.371,-.029],[-.07,.507,-.046],[-.221,.512,-.046],[-.335,.465,-.029],[-.427,.39,-.021]],
      [.011,.032,.037,.037,.002],.77],
  ]
  for(const [mat,pts,widths,depth] of locks) wire(helm,mat,pts,widths,10,21,depth,[0,0,1],v=>.77+.34*sin(v*3))
}

function helmet(head,m) {
  const g=group(head,[.003,.127,-.003])
  g.rotation.set(-.038,-.073,-.149)
  const warp=(p,a)=>{
    const t=Math.hypot(p[0],p[2])/.34
    const rim=.012*cos(a*3+.14)-.006*cos(5*a)+.006*sin(7*a+.9)
    const nick=.029*Math.exp(-((a-.82)**2)/.0028) + .017*Math.exp(-((a+.63)**2)/.0016)
    p[1]+=(rim+nick*.53)*t*t
    p[0]*=1-t**3*nick*2.72
    p[2]*=1-t**3*nick*2.72
  }
  const dome=[
    [.005,.280,.253,.5],[.044,.29,.264,.65],[.079,.289,.263,.91],
    [.117,.282,.258,1],[.154,.266,.240,1.03],[.187,.242,.218,1.09],
    [.221,.202,.181,1.12],[.244,.164,.147,1.14],[.261,.115,.103,1.07],
    [.273,.064,.058,.94],[.277,.002,.002,.54]
  ]
  const cap=(a,y,off=0)=>{
    let i=0
    while(i<dome.length-2&&y>dome[i+1][0])i++
    const f=(y-dome[i][0])/(dome[i+1][0]-dome[i][0])
    const dent=.031*Math.exp(-((a-1.11)**2)/.056-((y-.154)**2)/.0019)
      +.019*Math.exp(-((a+.617)**2)/.021-((y-.116)**2)/.0009)
    const p=[sin(a)*(mix(dome[i][1],dome[i+1][1],f)+off-dent),y,
      cos(a)*(mix(dome[i][2],dome[i+1][2],f)+off-dent)]
    warp(p,a)
    return p
  }
  turn(g,m.blue,dome,52,(p,a)=>{
    const t=cap(a,p[1])
    p[0]=t[0];p[1]=t[1];p[2]=t[2]
    p[3]*=.94+.11*cos(a*3+.44)
  })
  turn(g,m.iron,[[.026,.251,.227,.44],[-.011,.337,.302,.52],[-.013,.370,.334,.71],
    [.007,.371,.331],[.029,.308,.279],[.044,.286,.26]],64,warp)
  turn(g,m.blue,[[.001,.365,.331,.8],[.012,.359,.329,.94],[.035,.309,.28,1.03],
    [.044,.295,.272,.88],[.046,.285,.256,.5]],64,warp)
  turn(g,m.gold,[[-.007,.358,.322,.61],[-.014,.371,.334,.74],[-.01,.378,.341,1],
    [.004,.38,.342,1.04],[.012,.373,.336,1.17],[.013,.359,.323,.93]],64,warp)
  roll(g,m.iron,.056,.30,.275,.051,.014,52,warp)
  roll(g,m.edge,.081,.296,.272,.009,.007,52,warp)
  for(let i=0;i<14;i++) {
    const a=TAU*i/14,p=[.302*sin(a),.056,.276*cos(a)]
    warp(p,a)
    stud(g,m.gold,p,i%7===0?.018:.012,[sin(a),0,cos(a)])
  }
  for(const a of [0,Math.PI,.5*Math.PI,-.5*Math.PI]) {
    surface(g,a===0?m.gold:m.iron,6,15,(u,v)=>{
      const y=.079+.194*(1-(1-v)**1.34)
      const p=cap(a+(u-.5)*(.17+.29*v**3),y,.002+.009*sin(u*Math.PI))
      return [...p,.65+.46*sin(u*Math.PI)]
    })
    for(const h of [.132,.205]) stud(g,m.gold,cap(a,h,.011),.011,[sin(a),h*4,cos(a)])
  }
  // Paired dark kerfs and bright turned edges across the dented shell.
  for(const [a,y,da,dy,w] of [[.46,.083,.55,.121,.012],[.575,.084,.26,.067,.008],
    [-.65,.111,.21,.084,.012],[1.979,.104,-.37,.112,.011],[-2.47,.083,.29,.073,.015]]) {
    for(const k of [-1,1]) {
      surface(g,k===-1?m.iron:m.edge,1,12,(u,v)=>{
        const angle=a+da*v+(u+(k===-1?-1:0))*w*(.15+1.67*sin(v*Math.PI))
        return [...cap(angle,y+dy*v,.0037),1]
      })
    }
  }
  plume(g,m)
}

function arrow(shield,m) {
  const wound=group(shield,[.193,-.014,.033])
  for (const [a,len] of [[.36,.065],[1.64,.093],[2.61,.072],[3.52,.046],[4.79,.123],[5.36,.034]]) {
    const dx=cos(a)*len,dy=sin(a)*len
    wire(wound,m.holes,[[0,0,0],[dx*.4,dy*.4,0],[dx*.64+.005,dy*.57,.001],[dx,dy,.002]],
      [.005,.003,.002,.0002],4,4,.42)
  }
  stone(wound,m.dark,[0,0,0],[.032,.024,.008],11,6)
  for (const a of [1.35,2.2,3.95,5]) {
    const x=.03*cos(a),y=.022*sin(a)
    wire(wound,m.oak,[[x,y,-.002],[x*.84,y*.84,.004],[x*.80,y*.95,.023]],[.009,.007,.001],5,3)
  }
  const flight=group(wound,[0,0,-.012],[.655,-.025,.70])
  rod(flight,m.oak,[0,0,0],[0,.884,0],.012,.014,12)
  rod(flight,m.iron,[0,.018,0],[0,.101,0],.017,.018,12)
  rod(flight,m.gold,[0,.084,0],[0,.102,0],.018,.019,12)
  for(let i=0;i<6;i++) roll(flight,m.thread,.105+i*.006,.016,.016,.008,.003,12)
  for (const y of [.609,.839]) {
    rod(flight,m.iron,[0,y-.022,0],[0,y+.015,0],.014,.014,12)
    roll(flight,m.gold,y,.017,.017,.013,.004,12)
  }
  rod(flight,m.gold,[0,.875,0],[0,.899,0],.016,.013,12)
  for (let i=0;i<3;i++) {
    const fin=group(flight)
    fin.rotation.y=TAU*i/3+.18
    for(const [mat,rows] of [
      [m.quill,[[.616,.002],[.664,.036],[.715,.059],[.743,.063]]],
      [m.white,[[.742,.063],[.769,.065]]],
      [m.quill,[[.768,.065],[.827,.065],[.841,.061]]],
    ]) {
      turn(fin,mat,rows.map(([y,r])=>[y,.005,r*.5]),8,(p,a,j)=>{
        p[2]+=.009+rows[j][1]*.5
        p[1]+=(p[2]-.01)*.55
        p[0]+=.12*(p[2]-.01)
        p[3]=.78+.44*(p[2]-.01)/.064
      })
    }
    wire(fin,m.blue,[[.001,.84,.01],[.006,.859,.042],[.009,.874,.072]],.0048,5,3)
  }
}

function shield(root,m) {
  const g=group(root,[.079,1.035,.316])
  g.rotation.set(-.081,.175,-.062,'YXZ')
  const rim=group(g,[0,0,0],[0,0,1])
  turn(rim,m.bark,[[-.047,.001],[-.047,.385],[-.026,.398],[.018,.397],
    [.022,.375,.375,.47],[.022,.001,.001,.45]],60)
  // Individually bevelled oak staves under a continuous, slightly wobbly paint job.
  const R=.377, count=7
  for(let j=0;j<count;j++) {
    const left=(j/count-.5)*R*2+.002,right=((j+1)/count-.5)*R*2-.002
    const columns=[left,left+.004,left+.009,(left+right)*.5,right-.009,right-.004,right]
    const heights=[.021,.029,.032,.033,.032,.029,.021]
    const shades=[.51,.89,.987,1,1,.81,.52]
    surface(g,m.paint,columns.length-1,10,(u,v,i)=>{
      const x=columns[i],y=Math.sqrt(R*R-x*x)*(v*2-1)
      const z=heights[i]+.0016*sin(j*3.74)
      const shade=(1.02-.12*(x*x+y*y)/(R*R))*(.97+.034*cos(3*j))*shades[i]
      return [x,y,z,shade,.5+x/.734,.5+y/.734]
    })
  }
  turn(rim,m.iron,[[-.05,.354,.354,.62],[-.054,.39],[-.042,.411],[-.012,.419],
    [.024,.416],[.053,.403],[.057,.372],[.048,.353],[.012,.354],[-.05,.354]],64)
  turn(rim,m.blue,[[.025,.412],[.041,.414],[.061,.402],[.066,.39,.39,1.02],
    [.065,.371,.371,1],[.059,.356,.356,.88],[.049,.355,.355,.58]],64)
  turn(rim,m.gold,[[-.047,.40,.40,.69],[-.034,.417,.417,.91],[-.023,.420],[.004,.42],
    [.01,.415,.415,1.14],[.01,.409]],64)
  turn(rim,m.gold,[[.029,.412,.412,.68],[.042,.417],[.057,.408,.408,1.1],
    [.063,.401,.401,1],[.059,.397,.397,.84]],64)
  turn(rim,m.gold,[[.062,.369,.369,.72],[.069,.365],[.069,.358,.358,1.13],
    [.062,.353,.353,.89],[.044,.353,.353,.72],[.023,.359,.359,.48]],64)
  for(let i=0;i<16;i++) {
    const a=TAU*i/16,x=.383*cos(a),y=.383*sin(a)
    stud(g,m.iron,[x,y,.063],.021)
    stud(g,m.gold,[x,y,.07],.0154)
    stud(g,m.gold,[x,y,-.052],.011,[0,0,-1])
  }
  for (const s of [-1,1]) {
    box(g,m.bark,[s*.144,0,-.059],[.063,.65,.03],.01)
    for (const b of [-1,1]) {
      box(g,m.hide,[s*.145,b*.169,-.097],[.06,.078,.078],.009)
    }
  }
  arrow(g,m)
}

// Batch the small stitches, rivets and reeds without losing their individual shading.
function pack(root) {
  const bins=new Map()
  root.updateMatrixWorld(true)
  root.traverse(obj=>{
    if(!obj.isMesh) return
    const list=bins.get(obj.material)||[]
    list.push(obj.geometry.applyMatrix4(obj.matrixWorld))
    bins.set(obj.material,list)
  })
  const result=group(null)
  result.name='The yard recruit'
  for (const [mat,list] of bins) {
    let n=0,k=0
    for(const geo of list) {
      n+=geo.attributes.position.count
      k+=geo.index?geo.index.count:geo.attributes.position.count
    }
    const merged=new THREE.BufferGeometry()
    const ix=n>65535?new Uint32Array(k):new Uint16Array(k)
    for(const [name,size] of [['position',3],['normal',3],['color',3],['uv',2]]) {
      const data=new Float32Array(n*size)
      if(name==='color') data.fill(1)
      merged.setAttribute(name,new THREE.BufferAttribute(data,size))
    }
    n=0;k=0
    for(const geo of list) {
      for(const name of ['position','normal','color','uv']) {
        const attrib=geo.attributes[name]
        if(attrib) merged.attributes[name].array.set(attrib.array,n*attrib.itemSize)
      }
      const index=geo.index,count=index?index.count:geo.attributes.position.count
      for(let i=0;i<count;i++) ix[k++]=n+(index?index.array[i]:i)
      n+=geo.attributes.position.count
      geo.dispose()
    }
    merged.setIndex(new THREE.BufferAttribute(ix,1))
    mesh(result,merged,mat)
  }
  return result
}

export function createProp() {
  const root=group(null),m=palette(),random=rng(47047)
  trestle(root,m)
  torso(root,m,random)
  scarf(root,m)
  head(root,m,random)
  shield(root,m)
  return pack(root)
}
