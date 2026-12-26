import * as THREE from 'three'

// The homeward star. A split granite arch with an astrolabe let into both faces.
export const view = [.348, .223, 1]

const pi = Math.PI, tau = pi * 2
const {sin, cos, hypot, max, min, abs, sqrt} = Math
const add = (a,b) => a.map((v,i) => v+b[i])
const sub = (a,b) => a.map((v,i) => v-b[i])
const scale = (a,k) => a.map(v => v*k)
const mix = (a,b,k) => a.map((v,i) => v+(b[i]-v)*k)
const unit = v => scale(v,1/(hypot(...v)||1))
const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a]
const clamp = x => max(0,min(1,x))
const rgb = value => new THREE.Color(value).toArray()
const flip = list => list.slice().reverse()
const seq = (n,f) => Array.from({length:n},(_,i) => f(i))
const CY = 1.82
const polar = (a,r,z=0) => [cos(a)*r,CY+sin(a)*r,z]

function randomSource(seed) {
  return () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}

// Overlapping broken brush marks at three different scales give all the faces
// a common mineral structure. The strokes wrap at each canvas boundary.
function graniteWash() {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  const n = canvas.width = canvas.height = 768
  const ctx = canvas.getContext('2d')
  const rand = randomSource(56033)
  ctx.fillStyle = '#e1dedb'
  ctx.fillRect(0,0,n,n)
  function stroke(x,y,w,h,slant,paint,alpha) {
    const k = .3+rand()*.46
    const outline = [[0,.22],[.17,.02],[k,0],[.96,.18],[1,.64],[.73,.83],[k*.8,1],[.04,.8]]
    ctx.fillStyle = paint
    ctx.globalAlpha = alpha
    for(const dx of [0,-n]) for(const dy of [0,-n,n]) {
      if(x+dx+w<0 || y+dy+h+abs(slant)<0 || y+dy-abs(slant)>n) continue
      ctx.beginPath()
      for (const [u,v] of outline) ctx.lineTo(x+dx+w*u,y+dy+h*v+slant*u)
      ctx.closePath()
      ctx.fill()
    }
  }
  for(const [count,size,alpha] of [[120,215,.09],[630,80,.10],[2300,26,.12],[4700,7,.17]]) {
    for(let i=0;i<count;i++) {
      const w = (.1+rand())*size, h = (.08+rand()*.53)*w, x=rand()*n, y=rand()*n
      stroke(x,y,w,h,(rand()*.5-.43)*w,
        ['#ffffff','#fef5de','#ccd4ee','#868396','#9ba4b2','#ffffff'][i%6],alpha*(.5+rand()))
    }
  }
  const t = new THREE.CanvasTexture(canvas)
  t.name = 'Hand brushed granite wash'
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 4
  return t
}

// Geometry is collected by finish. Every triangle has projected UVs and paint
// in linear space. Seams are intentional on the chisel-cut planes.
class Brush {
  constructor(name,roughness,metalness=0,details={}) {
    this.material = new THREE.MeshStandardMaterial({
      name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide,...details
    })
    this.positions=[]; this.colors=[]; this.uv=[]; this.normals=[]
  }
  tri(a,b,c,u,v=u,w=u,normals) {
    const normal = cross(sub(b,a), sub(c,a))
    const length = hypot(...normal)
    if(length < 1e-10) return
    const q = scale(normal,1/length)
    const [x,y,z] = q.map(abs)
    const plane = z>=x && z>=y ? [0,1] : x>=y ? [2,1] : [0,2]
    for (const p of [a,b,c]) {
      this.positions.push(...p)
      this.uv.push(p[plane[0]]*.76+.23,p[plane[1]]*.76+.12)
    }
    this.colors.push(...u,...v,...w)
    if(normals) this.normals.push(...normals[0],...normals[1],...normals[2])
    else this.normals.push(...q,...q,...q)
  }
  quad(a,b,c,d,u,v=u,w=u,t=u) {
    this.tri(a,b,c,u,v,w)
    this.tri(a,c,d,u,w,t)
  }
  build(parent) {
    if(!this.positions.length) return
    const geo = new THREE.BufferGeometry()
    const attr=(data,n=3)=>new THREE.Float32BufferAttribute(data,n)
    geo.setAttribute('position',attr(this.positions))
    geo.setAttribute('color',attr(this.colors))
    geo.setAttribute('normal',attr(this.normals))
    geo.setAttribute('uv',attr(this.uv,2))
    const mesh = new THREE.Mesh(geo,this.material)
    mesh.name = this.material.name
    parent.add(mesh)
  }
}

function signedArea(p) {
  return p.reduce((s,[x,y],i) => {
    const b = p[(i+1)%p.length]
    return s+x*b[1]-y*b[0]
  },0)
}

function flatFace(brush,xy,positions,colors) {
  const faces = THREE.ShapeUtils.triangulateShape(xy.map(([x,y])=>new THREE.Vector2(x,y)), [])
  for(const [i,j,k] of faces)
    brush.tri(positions[i],positions[j],positions[k],colors[i],colors[j],colors[k])
}

function joinNormal(prev,p,next) {
  const a=unit([prev[1]-p[1],p[0]-prev[0]])
  const b=unit([p[1]-next[1],next[0]-p[0]])
  const avg=add(a,b)
  return scale(avg,1/max(.52,1+a[0]*b[0]+a[1]*b[1]))
}

function insetLoop(points,width) {
  const n=points.length
  return points.map((p,i)=>{
    const d=joinNormal(points[(i+n-1)%n],p,points[(i+1)%n])
    const w = typeof width==='number' ? width : width(p,i)
    return [p[0]+d[0]*w,p[1]+d[1]*w]
  })
}

// A two-dimensional stroke projected onto a chosen surface. The first and
// last vertices can taper independently for incisions and branching cracks.
function stroke(brush,pts,halfWidth,paint,map,ends=[1,1]) {
  const last=pts.length-1
  let prev,prior
  pts.forEach((p,i)=>{
    const a=i>0 ? pts[i-1] : p, b=i<last ? pts[i+1] : p
    const n=i===last||!i ? unit([a[1]-b[1],b[0]-a[0]]) : joinNormal(a,p,b)
    const w = halfWidth * (i===0 ? ends[0] : i===last ? ends[1] : 1)
    const pair = [1,-1].map(f=>map(p[0]+n[0]*w*f,p[1]+n[1]*w*f,i))
    const color = typeof paint==='function' ? paint(p,i) : paint
    if(i) brush.quad(...prev,pair[1],pair[0],prior,prior,color,color)
    prev=pair; prior=color
  })
}

export function createProp() {
  const result = new THREE.Group()
  result.name = 'Waystone of the homeward star'
  const random=randomSource(2406311)
  const wash=graniteWash()
  const brushes=[]
  function finish(...args) { const b=new Brush(...args); brushes.push(b); return b }
  const rock=finish('Moon granite | brush-worn arrises',.86,0,{map:wash})
  const recess=finish('Chiseled slate | deep carved grooves',.84,.035)
  const gilt=finish('Honey bronze | polished relief edges',.38,.7)
  const antique=finish('Verdigris | aged bronze surrounds',.54,.53,{map:wash})
  const light=finish('Aether | bright blue rune cores',.29,.12,{emissive:0x0083ff,emissiveIntensity:1.26})
  const glow=finish('Aether | cobalt incisions',.4,.08,{emissive:0x062997,emissiveIntensity:.79})
  const well=finish('Threshold | indigo starlight',.91,.03,{emissive:0x010e4e,emissiveIntensity:.57})
  const jewel=finish('Skyglass | faceted sapphire inclusions',.21,.21,{emissive:0x0046c3,emissiveIntensity:.62})
  const moss=finish('Moss | lime tips and olive roots',.97,0,{map:wash})
  const foliage=finish('Rock ivy | curled leaves',.81,0)
  const pollen=finish('Sunbells | amber flower heads',.67,.03)
  const azure=rgb(0x0879df), ice=rgb(0x73fcff), deep=rgb(0x102e50)
  const gold=rgb(0xffcc6a), bronze=rgb(0xbf732c), teal=rgb(0x235158)
  const dark=rgb(0x24344a), dust=rgb(0xc1baa5)
  const Z=.46
  const face=(side,z)=>(x,y)=>[x,y,z*side]

  // The depth profile is cranked slightly through the middle of the stone.
  // Adjacent blocks share this transform so the veins meet on the narrow sides.
  function hewn(x,y,z) {
    const w=clamp((.345-abs(z))/.24)
    return [
      x+w*(.027*sin(y*5.6+z*6)+.018*sin(z*19)),
      y+w*(.056*cos(x*2.1+y*4+z*4)+.022*sin(z*21)), z
    ]
  }

  // Each point carries a chisel width. Thin edges face other parts of the
  // fracture, broad worn edges catch highlights on the silhouette.
  function block(raw,tint,depth=Z,offset=0,warp=hewn) {
    const pts = signedArea(raw)>0 ? raw : flip(raw)
    const n=pts.length, base=rgb(tint)
    const shades=pts.map(([x,y])=>{
      const under = .66+.36*clamp(y/2.85)+.048*cos(x*11+y*17)
      const shadow=depth===Z ? .66+.34*clamp((hypot(x,y-CY)-.52)/.22) : .97
      return scale(base,under*shadow*(.943+random()*.14))
    })
    const front = insetLoop(pts,p=>p[2])
    const shoulder = insetLoop(pts,p=>p[2]*.76)
    const flank = insetLoop(pts,p=>p[2]*.16)
    const shell = insetLoop(pts,p=>min(.006,.12*p[2]))
    const local=(x,y,z)=>warp(x,y,z+offset)
    function layer(row,side,dist) {
      return row.map(([x,y],i)=>local(x,y,(typeof dist==='function' ? dist(pts[i][2]) : dist)*side))
    }
    const mid = [.46,.04,-.48].map(t=>layer(shell,1,t*depth))
    const rimShade=shades.map((c,i)=>mix(c,dust,.17+random()*.23))
    const inside=pts.map((p,i)=>scale(p[2]>.05 ? shades[i] : deep,.66))
    function bridge(a,b,ca,cb,variation) {
      for(let i=0;i<n;i++) {
        const j=(i+1)%n, k=1+variation*(random()-.5)
        rock.quad(a[i],b[i],b[j],a[j],scale(ca[i],k),scale(cb[i],k),scale(cb[j],k),scale(ca[j],k))
      }
    }
    for(const side of [1,-1]) {
      const f = layer(front,side,depth)
      const s = layer(shoulder,side,w=>depth-w*.085)
      const g = layer(flank,side,w=>depth-w*.73)
      const h = layer(shell,side,w=>depth-min(depth*.48,w*1.19))
      const c = side>0 ? shades : shades.map(v=>scale(v,.92))
      flatFace(rock,front,f,c)
      bridge(f,s,c,rimShade,.12)
      bridge(s,g,rimShade,shades,.24)
      bridge(g,h,shades,inside,.17)
      bridge(h,side>0?mid[0]:mid[2],inside,shades,.11)
      // A few worn-through chips, placed on the real bevel and tapering
      // into the face, break the long outside edges without a noise pass.
      const pick=randomSource(31+n+Math.round(depth*100)+side)
      for(let i=0;i<n;i++) {
        const j=(i+1)%n
        if(pts[i][2]<.052 || pts[j][2]<.052) continue
        const span=hypot(...sub(f[i],f[j]))
        if(span<.14) continue
        const v=unit(sub(f[j],f[i])),inward=[-v[1],v[0],0]
        for(let l=0;l<span*8;l++) {
          const t=.13+.74*pick(),width=.005+pick()*.022
          const p=add(mix(f[i],f[j],t),[0,0,side*.002])
          const a=add(p,scale(v,-width*.96)),b=add(p,scale(v,width))
          const q=add(p,scale(inward,width*(.6+.48*pick())))
          const r=add(p,scale(inward,width*.374))
          rock.tri(a,q,r,dust,rimShade[i],dust)
          rock.tri(b,r,q,shades[i],rimShade[i],dust)
          rock.tri(a,b,r,inside[i],shades[j],rimShade[i])
        }
      }
    }
    bridge(mid[0],mid[1],shades,shades,.15)
    bridge(mid[1],mid[2],shades,shades,.13)
  }
  const eye=i=>[...polar(i*tau/32,.358).slice(0,2),.021]
  const arc=i=>seq(7,j=>eye(i-1-j))
  const ne=[eye(4),[.475,2.18,.024],[.546,2.279,.016],[.666,2.236,.018],[.806,2.363,.064]]
  const nw=[eye(12),[-.42,2.243,.021],[-.58,2.185,.022],[-.605,2.118,.015],[-.825,2.045,.059]]
  const se=[eye(28),[.49,1.477,.018],[.542,1.355,.024],[.61,1.367,.016],[.75,1.205,.055]]
  const sw=[eye(20),[-.421,1.404,.019],[-.54,1.461,.019],[-.634,1.383,.015],[-.795,1.411,.052]]
  const crown=[[-.72,2.545,.07],[-.48,2.69,.024],[-.271,2.641,.022],[-.104,2.749,.018],[.102,2.71,.02],[.198,2.583,.013],[.408,2.62,.024],[.656,2.533,.06]]
  const heel=[[-.714,.498,.06],[-.534,.585,.028],[-.47,.707,.021],[-.244,.61,.019],[.07,.477,.016],[.214,.52,.014],[.386,.383,.018],[.72,.464,.064]]
  block([...ne,[.759,2.47,.09],...flip(crown),[-.804,2.342,.138],...flip(nw),...arc(12)],0x8295a3)
  block([...se,[.786,1.433,.096],[.791,1.66,.12],[.862,1.743,.127],[.864,2.128,.142],...flip(ne),...arc(4)],0x698596)
  block([...nw,[-.863,1.868,.135],[-.84,1.577,.126],...flip(sw),...arc(20)],0x718a9d)
  block([...sw,[-.742,1.135,.115],[-.764,.947,.096],[-.691,.724,.091],
    ...heel,[.691,.689,.108],[.743,.941,.134],...flip(se),...arc(28)],0x6c8395)
  block([...flip(heel),[-.828,.324,.112],[-.847,.127,.097],[-.769,.008,.097],
    [-.369,0,.091],[.231,.012,.121],[.677,0,.091],[.86,.11,.135],[.816,.32,.123]],0x667c86)
  block([...crown.map(([x,y,w])=>[x+.011,y+.087,w]),[.571,2.836,.103],[.389,2.972,.104],
    [.291,3.109,.084],[.028,3.244,.123],[-.235,3.194,.113],[-.57,2.98,.098],[-.68,2.821,.083]],0x94a1a5)

  // Fracture veins. The exposed blue at their sides turns the corner through
  // the depth of the cut. The top block is completely detached.
  function seam(path) {
    for(const s of [1,-1]) {
      const ribbon=z=>(x,y,i)=>i===path.length-1 ? [x*.98,y,(z-.047)*s] : [x,y,z*s]
      stroke(glow,path,.023,azure,ribbon(.444),[.8,.2])
      stroke(light,path,.0097,ice,ribbon(.452),[.63,.27])
    }
    const [x,y]=path.at(-1)
    const side=Math.sign(x)
    const t=[-.405,-.35,-.221,.018,.211,.35,.405]
    const curve=t.map(z=>hewn(abs(z)>.4 ? x*.974 : x,y,z))
    for(let i=1;i<t.length;i++) {
      const a=curve[i-1], b=curve[i]
      const p=(c,k,w)=>[c[0]+k*side,c[1]+w,c[2]]
      glow.quad(p(a,.002,.013),p(a,.002,-.013),p(b,.002,-.013),p(b,.002,.013),azure)
      light.quad(p(a,.003,.006),p(a,.003,-.006),p(b,.003,-.006),p(b,.003,.006),ice)
    }
  }
  for(const path of [ne,nw,se,sw,heel]) seam(path)
  for (const s of [1,-1]) {
    for (const path of [crown,crown.map(([x,y])=>[x+.011,y+.087])]) {
      const ribbon=z=>(x,y,i)=>i===path.length-1 || !i ? [x*.95,y,(z-.04)*s] : [x,y,z*s]
      stroke(glow,path,.014,azure,ribbon(.431),[0,0])
      stroke(light,path,.0045,ice,ribbon(.444),[0,0])
    }
  }

  // The portal is an assembly of stone voussoirs, a tarnished bronze seat,
  // and a narrow suspended arc of light. Profiles run from inside out.
  function wheel(brush,side,profile,start=0,end=tau,steps=80) {
    let row
    for(let i=0;i<=steps;i++) {
      const a=start+(end-start)*i/steps
      const points=profile.map(([r,z])=>polar(a,r,z*side))
      if(i) for(let j=1;j<profile.length;j++) {
        const c=profile[j-1][2], d=profile[j][2]
        brush.quad(row[j-1],row[j],points[j],points[j-1],c,d,d,c)
      }
      if(i===0 || i===steps) {
        flatFace(brush,profile,points,profile.map(p=>p[2]))
      }
      row=points
    }
  }

  function plaque(brush,input,map,edge,height,col,edgeCol,sideCol) {
    const points=signedArea(input)>0 ? input : flip(input)
    const inset=insetLoop(points,edge)
    const rim=points.map(([x,y])=>map(x,y,height*.62))
    const root=points.map(([x,y])=>map(x,y,0))
    const top=inset.map(([x,y])=>map(x,y,height))
    for(let i=0;i<points.length;i++) {
      const j=(i+1)%points.length
      brush.quad(root[i],root[j],rim[j],rim[i],sideCol,sideCol,col,col)
      brush.quad(rim[i],rim[j],top[j],top[i],col,col,edgeCol,edgeCol)
    }
    flatFace(brush,inset,top,top.map((_,i)=>scale(col,.9+.14*(i%3))))
  }

  function seal(side) {
    wheel(recess,side,[[.326,.001,deep],[.322,.416,deep],[.337,.47,dark],[.556,.47,dark],[.594,.459,dark],[.588,.421,dark]])
    wheel(glow,side,[[.322,.255,deep],[.321,.405,azure],[.324,.446,deep]])
    wheel(light,side,[[.322,.352,azure],[.318,.362,ice],[.318,.38,ice],[.323,.39,azure]])
    wheel(antique,side,[[.309,.422,teal],[.31,.492,teal],[.333,.513,bronze],[.397,.52,teal],[.422,.455,dark]])
    wheel(gilt,side,[[.314,.48,bronze],[.312,.499,bronze],[.326,.516,gold],[.355,.518,bronze],[.36,.49,teal]])
    wheel(glow,side,[[.35,.511,azure],[.36,.515,azure],[.411,.49,deep]])
    for(let i=0;i<8;i++) {
      const a=i*pi/4
      const b=scale(rgb(i%3===0 ? 0xa4a799 : 0xadb0a2),.91+.105*sin(a+1))
      wheel(rock,side,[[.388,.46,dark],[.388,.515,deep],[.41,.55,dust],[.438,.56,b],
        [.515,.56,b],[.551,.529,dust],[.571,.49,b],[.578,.456,dark]],a+.024,a+pi/4-.024,9)
      wheel(light,side,[[.354,.514,azure],[.358,.523,ice],[.374,.523,ice],[.38,.51,azure]],a+.053,a+pi/4-.053,8)
      wheel(gilt,side,[[.393,.524,bronze],[.406,.552,gold],[.414,.551,bronze],[.418,.539,teal]],a+.026,a+pi/4-.026,9)
      wheel(gilt,side,[[.531,.544,bronze],[.542,.548,gold],[.558,.527,bronze],[.56,.509,teal]],a+.027,a+pi/4-.027,9)
      const along=(u,v,z=0)=>[v*cos(a)-u*sin(a),CY+v*sin(a)+u*cos(a),z*side]
      if(i%2===0) {
        const high=i===2?.78:i===6?.708:.703
        const frame=[[-.067,.423],[-.112,.535],[0,high],[.112,.535],[.067,.423],[0,.353]]
        plaque(antique,frame,(u,v,d)=>along(u,v,.454+d),.018,.123,teal,bronze,dark)
        const head=[[-.058,.476],[-.078,.535],[0,high-.036],[.078,.535],[.058,.476],[0,.394]]
        plaque(gilt,head,(u,v,d)=>along(u,v,.568+d),.013,.03,bronze,gold,deep)
        const stone=[[0,.436],[-.046,.523],[0,high-.1],[.046,.523]]
        plaque(recess,stone,(u,v,d)=>along(u,v,.596+d),.007,.01,deep,dark,teal)
        const verts=[[0,.46],[-.032,.523],[0,high-.127],[.032,.523]]
        for(let j=0;j<4;j++) {
          const p=verts[j],q=verts[(j+1)%4]
          jewel.tri(along(...p,.606),along(...q,.606),along(0,.521,.633),j<2?azure:ice,azure,ice)
        }
      } else {
        const bird=[[-.067,.545],[-.043,.558],[0,.535],[.043,.558],[.067,.545],[0,.439]]
        plaque(gilt,bird,(u,v,d)=>along(u,v,.514+d),.009,.062,bronze,gold,teal)
      }
    }
    for(let i=0;i<8;i++) {
      const angle=(i+.5)*pi/4
      const along=(x,r,z)=>[r*cos(angle)-x*sin(angle),CY+r*sin(angle)+x*cos(angle),side*z]
      const rune=[[-.066,.448],[-.034,.489],[0,.46],[.034,.489],[.066,.448]]
      stroke(recess,rune,.011,dark,(x,r)=>along(x,r,.563))
      stroke(light,rune,.004,ice,(x,r)=>along(x,r,.565))
      const pip=[[0,.49],[-.012,.507],[0,.522],[.012,.507]]
      plaque(gilt,pip,(x,r,h)=>along(x,r,.562+h),.003,.01,gold,dust,bronze)
    }
  }
  seal(1); seal(-1)

  // Smaller side intaglios align with the two compass points. The long
  // settings bridge the surface deflection at the waist of the arch.
  for(const s of [1,-1]) {
    const y=s===1 ? 1.921:1.767
    const surface=(z,v,d)=>[s*(.771+d),y+v,z]
    const leaf=[[-.302,.005],[-.132,.095],[0,.219],[.132,.095],[.302,.005],[.132,-.094],[0,-.221],[-.132,-.094]]
    plaque(rock,leaf,surface,.033,.135,rgb(0x596d75),rgb(0x879598),deep)
    plaque(antique,leaf.map(p=>scale(p,.74)),(z,v,d)=>surface(z,v,d+.129),.019,.022,teal,bronze,dark)
    plaque(gilt,[[0,.115],[.115,0],[0,-.115],[-.115,0]],(z,v,d)=>surface(z,v,d+.149),.016,.019,bronze,gold,deep)
    plaque(recess,[[0,.084],[.077,0],[0,-.084],[-.077,0]],(z,v,d)=>surface(z,v,d+.167),.009,.009,deep,teal,deep)
    const gem=[[0,.065],[-.044,0],[0,-.065],[.044,0]]
    for(let i=0;i<4;i++)
      jewel.tri(surface(...gem[i],.177),surface(...gem[(i+1)%4],.177),surface(0,0,.196),azure,i===0?ice:azure,ice)
  }

  // A double terminated skyglass jewel, with each cut painted separately.
  function crystal(x,y,z,w,h,depth,angle=0) {
    const map=(u,v,t)=>[x+u*w*cos(angle)-v*h*sin(angle),y+v*h*cos(angle)+u*w*sin(angle),z+t*depth]
    const rim=[[0,1,0],[-.91,.127,0],[-.99,-.012,0],[0,-1,0],[.99,-.012,0],[.91,.127,0]]
    const darkBlue=rgb(0x08249a)
    const mint=rgb(0x91ffff)
    for(const s of [1,-1]) {
      const p=rim.map(q=>map(...q))
      const u=map(0,.734,s*.46),l=map(-.57,.056,s*.77),r=map(.57,.056,s*.77),b=map(0,-.68,s*.52)
      const c=map(0,.05,s)
      jewel.tri(p[0],p[1],l,mint,azure,azure)
      jewel.tri(p[0],l,u,ice,azure,mint)
      jewel.tri(p[5],p[0],u,azure,mint,ice)
      jewel.tri(r,p[5],u,deep,azure,ice)
      jewel.tri(u,l,c,ice,azure,mint)
      jewel.tri(u,c,r,mint,ice,azure)
      jewel.quad(p[1],p[2],p[3],l,deep,darkBlue,azure,azure)
      jewel.tri(p[3],b,l,ice,deep,darkBlue)
      jewel.tri(l,b,c,azure,azure,ice)
      jewel.tri(c,b,r,ice,darkBlue,azure)
      jewel.tri(r,b,p[3],darkBlue,azure,mint)
      jewel.quad(p[4],p[5],r,p[3],azure,darkBlue,azure,deep)
      light.tri(u,c,map(-.132,.15,s*.956),mint,mint,ice)
      light.tri(c,b,map(.077,-.038,s*.94),mint,ice,azure)
    }
  }
  // Glimpses of an indigo vortex in the well behind the two jewels.
  const indigo=rgb(0x070f41), cobalt=rgb(0x053179)
  for(const s of [1,-1]) {
    for(let i=0;i<36;i++) {
      const a=i*tau/36, b=(i+1)*tau/36
      const at=(u,r)=>polar(u,r,s*(.069+r*.561))
      const rim=scale(cobalt,.78+.32*cos(a*4))
      well.tri(at(0,0),at(a,.328),at(b,.328),indigo,rim,rim)
    }
    for(let i=0;i<4;i++) {
      const a=pi*i/2+.17
      const ps=seq(19,j=>{
        const t=j/18, r=.171+.117*t
        return [cos(a+t*1.94)*r,CY+sin(a+t*1.94)*r]
      })
      stroke(well,ps,.004,azure,(x,y)=>[x,y,s*(.077+.561*hypot(x,y-CY))],[0,.47])
    }
    for(const [x,y,r] of [[-.175,.141,.021],[-.234,-.031,.014],[.174,-.129,.022],[.193,.089,.013]]) {
      const at=(u,v)=>[x+r*u,CY+y+r*v,s*.265]
      const corners=[[0,1],[.2,.145],[.712,0],[.2,-.14],[0,-1],[-.2,-.14],[-.71,0],[-.2,.145]]
      for(let j=0;j<8;j++) light.tri(at(0,0),at(...corners[j]),at(...corners[(j+1)%8]),ice,azure,ice)
    }
    crystal(0,CY,s*.486,.163,.269,.131)
  }

  // The vertical home glyph repeats as a smaller incised mark on the key
  // stone. A lip in the light catches the deep blue cut under the enamel.
  const home=[
    [[0,-.155],[-.116,-.012],[0,.139],[.116,-.012],[0,-.155]],
    [[0,-.251],[0,.052]],
    [[-.161,.085],[0,.238],[.161,.085]],
    [[-.193,-.004],[-.193,-.102],[-.089,-.216]],
    [[.193,-.004],[.193,-.102],[.089,-.216]]
  ]
  const crownSign=[
    [[-.15,.028],[0,-.143],[.15,.028]],
    [[0,-.12],[0,.072]],
    [[-.105,.041],[0,.14],[.105,.041]]
  ]
  function inscription(lines,x,y,k,s,thickness=1) {
    for(const line of lines) {
      const pts=line.map(([a,b])=>[a*k+x,b*k+y])
      const ends=line.length>4?[1,1]:[.54,.54]
      stroke(rock,pts.map(([u,v])=>[u,v-.009]),thickness*.027,dust,face(s,Z+.0009),ends)
      stroke(recess,pts,thickness*.027,deep,face(s,Z+.0015),ends)
      stroke(glow,pts,thickness*.018,azure,face(s,Z+.0028),ends)
      stroke(light,pts,thickness*.0098,ice,face(s,Z+.004),ends)
    }
  }
  const cracks=[
    [[-.421,1.4],[-.391,1.286],[-.482,1.233],[-.471,1.123],[-.549,1.026]],
    [[-.481,1.236],[-.543,1.238],[-.608,1.193]],
    [[.54,1.36],[.475,1.218],[.41,1.193],[.373,1.039]],
    [[.386,.392],[.31,.261],[.335,.209],[.267,.135]],
    [[-.47,.704],[-.362,.767],[-.374,.823],[-.26,.904]],
    [[.2,2.588],[.304,2.492],[.4,2.489],[.486,2.388]],
    [[-.49,2.67],[-.473,2.535],[-.56,2.458]],
    [[-.274,2.743],[-.292,2.845],[-.23,2.914],[-.264,3.009]]
  ]
  for(const s of [1,-1]) {
    inscription(home,0,.874,.875,s,.91)
    inscription(crownSign,.022,2.935,.807,s,.84)
    for(const sign of [1,-1]) {
      const sideTrack=[[.225,.67],[.294,.789],[.294,1.054],[.457,1.246]]
        .map(([x,y])=>[x*sign,y])
      stroke(recess,sideTrack,.016,dark,face(s,.461),[0,0])
      stroke(antique,sideTrack,.007,bronze,face(s,.462),[0,0])
      const bottom=[[0,.109],[-.124,.234],[0,.35],[.124,.234]]
      if(sign<0) {
        plaque(antique,bottom,(x,y,h)=>[x,y,s*(Z-.003+h)],.014,.026,teal,bronze,dark)
        plaque(gilt,[[0,.151],[-.074,.235],[0,.307],[.074,.235]],
          (x,y,h)=>[x,y,s*(Z+.02+h)],.015,.021,bronze,gold,teal)
        plaque(jewel,[[0,.182],[-.039,.235],[0,.277],[.039,.235]],
          (x,y,h)=>[x,y,s*(Z+.04+h)],.009,.014,azure,ice,deep)
      }
      const incise=[[.118,.347],[.242,.234],[.475,.234]]
        .map(([x,y])=>[x*sign,y])
      stroke(recess,incise,.015,dark,face(s,.462),[0,.4])
      stroke(gilt,incise,.004,bronze,face(s,.463),[0,0])
    }
    for(const [i,pts] of cracks.entries()) {
      const width=i===1?.006:.011
      stroke(recess,pts,width,dark,face(s,.4615),[1.2,0])
      stroke(glow,pts,width*.54,azure,face(s,.4625),[.97,0])
      if(i!==1) stroke(light,pts,width*.31,ice,face(s,.4635),[.89,0])
    }
  }

  // Old split roots of the pillar, left in place when the spell raised
  // the upper stones. The irregular foot is wider on the sheltered side.
  const westFoot=[[-1.036,.043,.065],[-1.059,.296,.082],[-.963,.369,.052],
    [-.916,.652,.085],[-.696,.916,.071],[-.566,.899,.057],[-.526,.767,.063],
    [-.595,.502,.071],[-.453,.337,.085],[-.517,.112,.078],[-.638,0,.064],[-.941,.004,.066]]
  const eastFoot=[[.502,.001,.074],[.402,.117,.065],[.481,.338,.066],
    [.615,.407,.064],[.656,.589,.066],[.765,.69,.071],[.915,.598,.082],
    [.922,.398,.078],[1.038,.245,.086],[.98,.054,.065],[.823,.004,.062]]
  block(westFoot,0x758589,.562,0)
  block(eastFoot,0x89928a,.547,0)
  block([[-.927,.025,.036],[-.884,.173,.04],[-.735,.314,.054],[-.626,.269,.044],
    [-.615,.129,.044],[-.69,.012,.033]],0x97a09c,.178,.441,(x,y,z)=>[x,y,z])
  block([[.595,.029,.048],[.626,.151,.038],[.761,.265,.036],[.89,.224,.041],
    [.927,.069,.04],[.804,.017,.031]],0x84958c,.181,.438,(x,y,z)=>[x,y,z])
  // Shallow chips in the flat stone, with the exposed lower facet lighter
  // than the recess. Their direction follows the quarry bedding.
  const scuffs=[
    [.502,1.058,.078],[.494,1.022,.042],[-.571,1.027,.055],[.17,.682,.047],
    [-.35,2.408,.091],[-.391,2.385,.063],[.49,2.505,.045],[-.078,3.072,.045],
    [-.352,.366,.101],[-.698,1.699,.062],[.594,2.15,.037],[-.564,2.297,.045],
    [.678,.369,.05,.547],[-.758,.432,.055,.562],[.823,.322,.044,.547]
  ]
  for(const s of [1,-1]) for(const [x,y,l,z=Z] of scuffs) {
    const m=(u,v)=>[x+u*l,y+v*l,(z+.0012)*s]
    const a=m(-.53,-.047),b=m(.317,.164),c=m(.521,.118),d=m(.247,.029),e=m(-.2,-.101)
    rock.tri(a,b,c,rgb(0x6f8286),rgb(0x4b626d),rgb(0x637686))
    rock.quad(a,c,d,e,rgb(0x869490),dust,rgb(0x97a6a6),rgb(0x98aaac))
  }

  // The free-standing slivers have the same broken blue fault running
  // through their middles. Each cross section is hewn on a different bias.
  function satellite(x,y,z,w,h,angle,sign) {
    const map=(a,b,c)=>[x+a*w*cos(angle)-b*h*sin(angle),y+a*w*sin(angle)+b*h*cos(angle),z+w*c]
    const rim=[[-.74,.64],[.34,.83],[1,.22],[.72,-.75],[-.213,-.88],[-.91,-.31]]
    const base=rgb(0x879aa9)
    const tint=rim.map((p,i)=>scale(base,.72+.42*random()))
    const rows=[
      [-1,.038,-.238,.18],[-.32,.861,-.078,.68],[-.15,.991,0,.97],
      [-.083,.902,0,.74],[-.043,.92,0,.75],[.023,.996,0,.99],
      [.442,.78,.07,1.12],[.794,.441,.047,1.18],[1,.039,.26,.84]
    ]
    let last,previous
    rows.forEach(([b,r,dx,lightness],k)=>{
      const points=rim.map(([u,v],i)=>map(u*r+dx,b+(.136*u+.08*v)*r*sign,v*r))
      const paint=tint.map(c=>scale(c,lightness))
      if(last) {
        for(let i=0;i<rim.length;i++) {
          const j=(i+1)%rim.length
          if(k===4) light.quad(last[i],last[j],points[j],points[i],azure,ice,ice,azure)
          else if(k===3||k===5) glow.quad(last[i],last[j],points[j],points[i],deep,azure,azure,deep)
          else rock.quad(last[i],last[j],points[j],points[i],previous[i],previous[j],paint[j],paint[i])
        }
      }
      if(k===0||k===rows.length-1) flatFace(rock,rim,points,paint)
      last=points;previous=paint
    })
  }
  satellite(1.302,2.25,.209,.141,.344,-.246,1)
  satellite(-1.194,1.312,.184,.131,.276,-.19,-1)
  satellite(-1.089,2.692,.034,.089,.193,.218,1)
  satellite(1.224,1.749,.179,.061,.106,.27,-1)
  satellite(-1.231,1.739,.16,.053,.079,-.59,1)
  crystal(1.19,2.669,.112,.047,.094,.051,-.224)
  crystal(-1.193,2.39,.08,.036,.068,.037,.21)
  crystal(-1.026,.98,.226,.032,.062,.04,-.29)

  // Growth is concentrated where water settles. Each cushion is shaped
  // against its support and painted from shaded roots to sunlit tips.
  const root=rgb(0x264b25), fern=rgb(0x4e8326), lime=rgb(0xb5cf32)
  const leafBase=rgb(0x184123), leafTip=rgb(0x7fbb34)
  function tuft(x,y,z,rx,ry,rz,slope,tint=1) {
    const count=8
    const phase=random()*tau
    const heights=seq(count,()=>.818+.39*random())
    const radii=seq(count,()=>.82+.31*random())
    const up=mix(fern,lime,random()*.63+.32)
    const point=(u,v,w)=>[x+u*rx,y+v*ry+u*rx*slope,z+w*rz]
    let last,prev
    for(const [index,[r,h]] of [[.54,-.94],[.98,-.203],[.889,.357],[.514,.797],[0,.938]].entries()) {
      const ps=seq(count,i=>{
        const a=i*tau/count+phase+index*.162
        const d=r*radii[i]
        return point(cos(a)*d,h*heights[i],sin(a)*d)
      })
      const palette=[scale(root,.68),root,fern,up,scale(up,1.13)]
      const cs=seq(count,()=>scale(palette[index],tint*(.81+.34*random())))
      if(index===0) {
        for(let i=0;i<count;i++) moss.tri(ps[i],ps[(i+1)%count],point(0,-.91,0),root)
      } else {
        for(let i=0;i<count;i++) {
          const j=(i+1)%count
          moss.quad(last[i],ps[i],ps[j],last[j],prev[i],cs[i],cs[j],prev[j])
        }
      }
      last=ps;prev=cs
    }
  }

  function shoot(a,b,width,facing,k=1) {
    const side=scale(unit(cross(sub(b,a),facing)),width)
    const ridge=add(mix(a,b,.51),scale(facing,width*.47))
    const mid=mix(fern,leafTip,random()*.66+.19)
    const tip=scale(mix(leafTip,lime,.61),k)
    for(const s of [-1,1]) {
      const v=add(mix(a,b,.324),scale(side,s)),u=add(mix(a,b,.656),scale(side,s*.79))
      const c=scale(mid,(s===1?.67:1.06)*k)
      foliage.tri(a,v,ridge,leafBase,c,mid)
      foliage.tri(v,u,ridge,c,c,mid)
      foliage.tri(u,b,ridge,c,tip,mid)
    }
  }
  function sprig(p,length,side) {
    for(let i=0;i<7;i++) {
      const a=i*2.41, r=length*(random()*.4+.58)
      const end=add(p,[r*cos(a)*.647,r*(.49+.53*random()),r*sin(a)*.53])
      shoot(p,end,r*.125,[0,.4,side],.77+.54*random())
    }
  }
  function cord(a,b,width,paint) {
    const u=unit(cross(sub(b,a),[0,0,1]))
    const v=unit(cross(sub(b,a),u))
    const d=i=>add(scale(u,width*cos(i*tau/5)),scale(v,width*sin(i*tau/5)))
    for(let i=0;i<5;i++) foliage.quad(add(a,d(i)),add(b,d(i)),add(b,d(i+1)),add(a,d(i+1)),paint)
  }
  function flower(p,length,s) {
    const mid=add(p,[.018,length*.55,.008*s])
    const end=add(p,[length*(random()*.94-.42),length,.026*s])
    cord(p,mid,.005,fern)
    cord(mid,end,.004,fern)
    shoot(mid,add(mid,[-.039,.034,.007*s]),.012,[0,0,s])
    const amber=rgb(0xff9c18),yellow=rgb(0xffe35c)
    for(let i=0;i<5;i++) {
      const a=i*tau/5, size=.028+random()*.014
      const petal=(r,angle,h)=>add(end,[r*cos(angle),r*sin(angle)*.767+h*.63,(h-r*sin(angle)*.64)*s])
      const q=petal(size,a,.017),l=petal(size*.672,a-.617,.017),r=petal(size*.697,a+.634,.019)
      pollen.quad(end,l,q,r,amber,yellow,yellow,amber)
      pollen.tri(l,r,petal(.003,a,.023),amber,amber,yellow)
    }
  }
  function bed(a,b,size,n,flowers=0) {
    const slope=(b[1]-a[1])/(b[0]-a[0])
    for(let i=0;i<n;i++) {
      const t=i/(n-1),weight=.7+.38*sin(pi*t),center=mix(a,b,t)
      const r=size*weight*(.77+random()*.45)
      tuft(...center,r,r*.69,r*1.19,slope)
      for(let j=0;j<4;j++) {
        const dx=r*(random()-.5)*1.29,sz=r*(.25+.45*random())
        const pos=add(center,[dx,dx*slope+r*(.02+random()*.27),r*(random()-.5)*2.25])
        tuft(...pos,sz,sz*.82,sz,slope*.61,.85+random()*.23)
      }
      const p=add(center,[0,.39*r,r*.39])
      if(i%3===0) sprig(p,.112+random()*.082,1)
      if(i<flowers) flower(p,.11+random()*.095,1)
    }
  }
  bed([-.622,2.954,.271],[-.205,3.184,.272],.124,7,3)
  bed([-.292,3.164,.02],[.024,3.22,-.088],.119,5)
  bed([-.502,3.001,-.3],[-.244,3.171,-.322],.12,5)
  bed([.365,3.003,-.125],[.572,2.815,-.245],.091,4)
  bed([.66,2.518,.293],[.791,2.429,.331],.11,4)
  bed([-.923,.636,.327],[-.674,.895,.382],.135,6,3)
  bed([-.737,.87,-.372],[-.556,.84,-.405],.128,4)
  bed([.661,.609,.451],[.907,.559,.421],.131,5,2)
  bed([.558,.38,-.463],[.746,.626,-.36],.114,4)
  bed([-.937,.345,.469],[-.682,.286,.572],.088,5)
  bed([.054,.067,.446],[.443,.079,.464],.056,6)
  bed([.278,2.274,.493],[.427,2.193,.499],.068,4)
  bed([-.641,2.859,.363],[-.381,3.028,.415],.101,5)
  bed([-.561,2.773,.45],[-.415,2.858,.452],.058,4)
  bed([.581,2.462,.421],[.71,2.366,.412],.087,5)
  bed([-.801,.689,.521],[-.618,.834,.486],.078,4)
  bed([.621,.519,.52],[.819,.491,.536],.078,4)
  bed([.747,.245,.546],[.956,.194,.488],.066,4)
  bed([.48,.313,.497],[.608,.375,.503],.058,4)
  bed([.486,2.52,.335],[.692,2.442,.306],.111,4)
  bed([.788,.625,.269],[.9,.551,.121],.112,4)

  function ivy(path,s,leafSize) {
    for(let i=1;i<path.length;i++) {
      const a=path[i-1], b=path[i]
      cord(a,b,.0064,leafBase)
      for(let j=0;j<2;j++) {
        const k=(i+j)%2 ? 1:-1, p=mix(a,b,.276+.5*j)
        const l=leafSize*(1-i/path.length*.36)*(.886+.244*random())
        const bend=add(p,[k*l*.235,-l*.027,.006*s])
        cord(p,bend,.0034,fern)
        shoot(bend,add(bend,[k*l*.61,-l*(.62+random()*.42),s*l*.215]),l*.387,[0,0,s])
      }
    }
  }
  ivy([[-.476,3.069,.361],[-.509,2.967,.468],[-.47,2.838,.474],[-.532,2.745,.474],[-.551,2.611,.471],[-.611,2.507,.473],[-.58,2.402,.478]],1,.118)
  ivy([[.755,2.471,.349],[.673,2.369,.459],[.667,2.269,.47],[.72,2.181,.469],[.677,2.082,.477]],1,.09)
  ivy([[-.765,.812,.461],[-.709,.72,.576],[-.771,.615,.576],[-.77,.482,.574]],1,.106)
  ivy([[.784,.605,.498],[.739,.527,.57],[.762,.398,.568],[.702,.304,.566],[.737,.205,.559]],1,.097)
  ivy([[-.37,3.108,-.366],[-.353,2.994,-.473],[-.296,2.865,-.476],[-.339,2.76,-.477],[-.382,2.643,-.473]],-1,.111)
  ivy([[.684,.535,-.445],[.669,.458,-.569],[.59,.347,-.562],[.532,.203,-.558]],-1,.099)

  for(const brush of brushes) brush.build(result)
  return result
}
