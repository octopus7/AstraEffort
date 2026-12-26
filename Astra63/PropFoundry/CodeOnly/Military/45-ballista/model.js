import * as THREE from 'three'

// The Tidebreaker | a coastal citadel's wheeled arbalest
export const view = [-.72, .56, 1]

export function createProp() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const tau = Math.PI * 2, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1)
  const root = new THREE.Group()
  root.name = 'Tidebreaker siege arbalest'
  const group = (parent, x, y, z, name) => {
    const g = new THREE.Group()
    g.name = name
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  let seed = 450733
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  function grain() {
    if (typeof document === 'undefined') return null
    const c = document.createElement('canvas')
    c.width = 768
    c.height = 384
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#ffefdd'
    ctx.fillRect(0, 0, c.width, c.height)
    // Tapered, layered brush strokes. The same board can be cut several ways.
    for (let i = 0; i < 235; ++i) {
      const mid = random() * 768, base = random() * 384, w = 28 + random() * 355
      const h = (i < 40 ? 4 : 1) * (.4 + random() * 1.95)
      const phase = random() * tau
      const wave = t => base + Math.sin(t / 93 + base * .052) * 7 + Math.sin(t / 45 + phase) * 2
      ctx.fillStyle = i % 4 === 0 ? 'rgba(255,255,232,.44)' : i % 4 === 1 ? 'rgba(104,39,32,.16)' : 'rgba(149,59,23,.12)'
      ctx.beginPath()
      for (let j = 0; j <= 32; ++j) {
        const a = j * tau / 32, u = mid + w * Math.cos(a)
        ctx.lineTo(u, wave(u) + Math.sin(a) * h)
      }
      ctx.closePath()
      ctx.fill()
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    tex.name = 'Rift sawn cedar | painted fibres'
    return tex
  }
  const woodMap = grain()
  function material(name, color, metalness, roughness, map = null) {
    const m = new THREE.MeshStandardMaterial({color, metalness, roughness, map, vertexColors: true})
    m.name = name
    return m
  }
  const cedar = material('Oiled red cedar', 0xa84a29, .06, .6, woodMap)
  const yew = material('Honey yew heartwood', 0xd67c3a, .03, .53, woodMap)
  const walnut = material('Dark figured walnut', 0x6e3023, .04, .64, woodMap)
  const black = material('Blackened forge iron', 0x172735, .47, .45)
  const iron = material('Tempered blue steel', 0x36556d, .52, .38)
  const edge = material('Polished gunmetal edges', 0x7194a8, .64, .32)
  const silver = material('Sharpened moonsteel', 0xbcd7df, .68, .29)
  const gold = material('Warm chased orichalcum', 0xefaa48, .64, .33)
  const bronze = material('Old cast bronze', 0xb4652b, .55, .44)
  const rope = material('Beeswax hemp cord', 0xe6bd80, .03, .79)
  const twist = material('Plied hemp shadows', 0xbd8c55, .03, .78)
  const leather = material('Ox blood hide', 0x923a26, .05, .62)
  const plume = material('Kingfisher flight feathers', 0x009897, .16, .42)
  const jade = material('Inlaid sea glass', 0x33e7ce, .25, .25)
  jade.emissive.setHex(0x04635b)
  function mesh(g, geo, m) {
    if (!geo.hasAttribute('color')) {
      const c = new Float32Array(geo.attributes.position.count * 3)
      c.fill(1)
      geo.setAttribute('color', new THREE.BufferAttribute(c, 3))
    }
    const ob = new THREE.Mesh(geo, m)
    ob.name = m.name
    g.add(ob)
    return ob
  }
  // Flat facets with a gradient across each face. UV origin follows the stock.
  function facets(g, m) {
    const pos = [], col = [], uv = []
    function point(p, value, u, v) {
      pos.push(p.x, p.y, p.z)
      col.push(value, value, value)
      uv.push(u, v)
    }
    function tri(a,b,c, va=1,vb=va,vc=va, u=0,v=0,w=1,h=1) {
      point(a, va, u, v)
      point(b, vb, w, v)
      point(c, vc, w, h)
    }
    function quad(a,b,c,d, va=1,vb=va,vc=va,vd=va, u=0,v=0,w=1,h=1) {
      tri(a,b,c,va,vb,vc,u,v,w,h)
      point(a, va, u, v)
      point(c, vc, w, h)
      point(d, vd, u, h)
    }
    function finish() {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      geo.computeVertexNormals()
      return mesh(g, geo, m)
    }
    return {tri, quad, finish}
  }
  // Sweep a chamfered octagonal section through a set of stations.
  // Each station is [length, centre height, lateral offset, height, breadth, bevel].
  function stock(g, m, stations, mapping = (x,y,z) => V(x,y,z)) {
    const f = facets(g,m)
    const sides = [1.19,1.12,1.02,.79,.66,.79,1.02,1.13]
    const vs = [1.09,1.09,1.04,.74,.68,.68,.74,1.04]
    const rings = stations.map(([x,y,z,H,W,B]) => {
      const h=H*.5, w=W*.5, b=Math.min(B ?? .025,h*.78,w*.78)
      return [[h,-w+b],[h,w-b],[h-b,w],[-h+b,w],[-h,w-b],[-h,-w+b],[-h+b,-w],[h-b,-w]]
        .map(([a,b]) => mapping(x,y+a,z+b))
    })
    const shift = random()*.5, length = stations.at(-1)[0] - stations[0][0]
    for(let k=1;k<rings.length;k++) {
      const r = rings[k-1], s = rings[k]
      const u = (stations[k-1][0]-stations[0][0])/length, w = (stations[k][0]-stations[0][0])/length
      for(let i=0;i<8;i++){
        const j=(i+1)%8, a=sides[i]*vs[i], b=sides[i]*vs[j]
        f.quad(s[i],r[i],r[j],s[j],a,a,b,b,w,shift+i*.1,u,shift+i*.1+(i%2?.06:.46))
      }
    }
    for(let i=2;i<8;i++) {
      f.tri(rings[0][0],rings[0][i],rings[0][i-1],.74)
      const r=rings.at(-1)
      f.tri(r[0],r[i-1],r[i],1)
    }
    return f.finish()
  }
  function beam(g,m,a,b,h,w,bevel=.016) {
    const d=b.clone().sub(a)
    const ob=stock(g,m,[[0,0,0,h,w,bevel],[d.length(),0,0,h,w,bevel]])
    ob.quaternion.setFromUnitVectors(X,d.normalize())
    ob.position.copy(a)
    return ob
  }
  // A turned fitting with a solid or hollow bevel profile. Axis points outward.
  function turned(g,m,p,axis,profile,n=16,phase=0) {
    const f=facets(g,m)
    const rings=profile.map(([l,r]) => Array.from({length:n},(_,i)=>{
      const t=phase+i*tau/n
      return V(l,Math.cos(t)*r,Math.sin(t)*r)
    }))
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j], v=profile[j-1][2]??1, w=profile[j][2]??1
      for(let i=0;i<n;i++){
        const k=(i+1)%n, u=i/n
        if(!profile[j-1][1]) f.tri(a[i],b[k],b[i],v,w,w,u,0,u+1/n,1)
        else if(!profile[j][1]) f.tri(a[i],a[k],b[i],v,v,w,u,0,u+1/n,1)
        else f.quad(a[i],a[k],b[k],b[i],v,v,w,w,u*3,j*.31,(u+1/n)*3,j*.31+.35)
      }
    }
    const ob=f.finish()
    ob.position.copy(p)
    ob.quaternion.setFromUnitVectors(X,axis)
    return ob
  }
  function round(g,m,p,axis,l,r,b=.01,n=12,r2=r) {
    b=Math.min(b,l*.45,r*.4,r2*.4)
    return turned(g,m,p,axis,[[0,0],[0,r-b,.8],[b,r],[l-b,r2,1.07],[l,r2-b,1.21],[l,0]],n)
  }
  function stud(g,p,axis,r=.035,m=gold) {
    return turned(g,m,p,axis,[[0,r,.7],[r*.35,r],[r*.67,r*.7,1.3],[r*.68,0]],8)
  }
  function plate(g,m,outline,z,depth,b=.008) {
    const s=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)))
    const geo=new THREE.ExtrudeGeometry(s,{depth,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:3})
    const ob=mesh(g,geo,m)
    ob.position.z=z
    return ob
  }
  const signs=[-1,1]
  const axleX=.1, axleY=.685
  round(root,black,V(axleX,axleY,-.96),Z,1.92,.128,.015)
  for (const s of signs) {
    const wheel=group(root,axleX,axleY,.753*s,'Spoked road wheel')
    if(s<0) wheel.rotation.y=Math.PI
    // Radial mortised spokes, sheathed in a continuous riveted iron tyre.
    for(let k=0;k<8;k++) {
      const a=k*tau/8+.14
      const spoke=group(wheel,0,0,0,'Tapered spoke')
      spoke.rotation.z=a
      stock(spoke,k%2?cedar:yew,[[.104,0,0,.132,.134],[.21,0,0,.112,.118],[.37,0,0,.078,.093],[.55,0,0,.12,.117]])
      beam(spoke,bronze,V(.454,0,0),V(.512,0,0),.128,.128,.012)
    }
    turned(wheel,cedar,V(0,0,0),Z,[[-.096,.602],[-.076,.63],[.076,.63],[.096,.602,1.2],[.096,.514],[.074,.49,.87],[-.074,.49,.75],[-.096,.514],[-.096,.602]],48)
    turned(wheel,iron,V(0,0,0),Z,[[-.111,.611],[-.111,.663],[-.083,.686,1.36],[.083,.686,1.06],[.111,.663,1.38],[.111,.611],[.098,.6,.71],[-.098,.6,.71],[-.111,.611]],48)
    for(const k of signs) {
      const normal=V(0,0,k)
      turned(wheel,bronze,V(0,0,.094*k),normal,[[0,.537],[.013,.531,1.32],[.013,.511],[0,.506],[0,.537]],48)
      turned(wheel,edge,V(0,0,.107*k),normal,[[0,.666],[.008,.662,1.17],[.008,.645],[0,.641],[0,.666]],48)
      for(let j=0;j<8;j++){
        const t=j*tau/8+.14
        stud(wheel,V(Math.cos(t)*.566,Math.sin(t)*.566,.094*k),normal,.034)
        const a=t+tau/16
        const cleat=group(wheel,0,0,k*.098,'Rim joint')
        cleat.rotation.z=a
        stock(cleat,iron,[[.495,0,0,.059,.026,.006],[.53,0,0,.084,.032,.006],[.611,0,0,.068,.028,.006],[.633,0,0,.044,.028,.006]])
        stud(cleat,V(.56,0,.013*k),normal,.019,edge)
      }
    }
    round(wheel,walnut,V(0,0,-.161),Z,.322,.188,.022,16)
    round(wheel,bronze,V(0,0,-.156),Z,.041,.205,.01,16)
    turned(wheel,iron,V(0,0,0),Z,[[.067,0],[.067,.185],[.088,.219,.81],[.125,.219],[.145,.19,1.46],[.182,.147],[.194,.128,.65],[.194,0]],16)
    for(let k=0;k<8;k++){
      const t=k*tau/8+.14
      stud(wheel,V(.177*Math.cos(t),.177*Math.sin(t),.147),Z,.021)
    }
    round(wheel,gold,V(0,0,.175),Z,.063,.151,.014,8,.132)
    round(wheel,black,V(0,0,.23),Z,.034,.1,.01,8,.093)
    turned(wheel,jade,V(0,0,.256),Z,[[0,0],[0,.072,.68],[.022,.063,1.15],[.047,0,1.4]],8)
  }
  // Split trail and climbing trusses; shoes sit at the same level as both wheels.
  for(const s of signs) {
    const z=.318*s, outward=V(0,0,s)
    stock(root,cedar,[[-1.89,.135,z,.212,.212],[-1.58,.19,z,.227,.219],[-.49,.565,z,.267,.23],[.14,.69,z,.332,.25],[.38,.705,z,.264,.225]])
    stock(root,iron,[[-1.992,.108,z,.166,.233],[-1.923,.122,z,.242,.26],[-1.756,.13,z,.255,.259],[-1.709,.15,z,.228,.242]])
    beam(root,gold,V(-1.738,.137,z),V(-1.674,.153,z),.252,.259,.022)
    stud(root,V(-1.858,.125,z+.128*s),outward,.047)
    beam(root,walnut,V(-1.597,.216,z),V(-.529,1.265,z),.171,.166,.024)
    beam(root,iron,V(-1.578,.209,z+.084*s),V(-.553,1.239,z+.084*s),.055,.029,.008)
    // Copper shoes key the trusses into the two tapered trail beams.
    const mortise=[[-1.663,.106],[-1.479,.166],[-1.232,.424],[-1.294,.487],[-1.516,.294],[-1.65,.278]]
    plate(root,iron,mortise,s>0?.425:-.455,.03,.01)
    stud(root,V(-1.562,.213,.463*s),outward,.042)
    stud(root,V(-1.31,.414,.463*s),outward,.026)
    beam(root,bronze,V(-1.149,.336,z),V(-1.068,.364,z),.272,.25,.021)
    stud(root,V(-1.113,.348,z+.125*s),outward,.028,gold)
    beam(root,cedar,V(-.355,.562,z),V(.15,1.429,z),.24,.198,.023)
    beam(root,bronze,V(-.079,1.035,z),V(-.019,1.134,z),.27,.235,.016)
    round(root,iron,V(.1,.685,.204*s),outward,.293,.222,.032,12)
    round(root,gold,V(.1,.685,.468*s),outward,.057,.174,.012,12)
    stock(root,iron,[[.301,.702,z,.313,.273],[.398,.708,z,.286,.248],[.427,.71,z,.236,.202]])
    stud(root,V(.426,.71,z),X,.063,bronze)
    const yoke=[[-.52,1.13],[-.392,1.03],[.01,1.104],[.27,1.264],[.254,1.43],[.099,1.577],[-.057,1.531],[-.209,1.336],[-.52,1.245]]
    plate(root,iron,yoke,s===1?.358:-.44,.082,.012)
    plate(root,bronze,[[-.487,1.108],[-.399,1.048],[.005,1.124],[.151,1.23],[-.017,1.156],[-.381,1.087]],s>0?.441:-.457,.016,.004)
    for(const x of [-.43,-.262]) stud(root,V(x,1.174+(x+.43)*.33,.448*s),outward,.033)
    round(root,black,V(.063,1.417,.43*s),outward,.043,.159,.013,12)
    round(root,gold,V(.063,1.417,.469*s),outward,.04,.121,.01,8)
    stud(root,V(.063,1.417,.506*s),outward,.08,iron)
    stud(root,V(.063,1.417,.553*s),outward,.036,jade)
  }
  beam(root,walnut,V(-1.835,.129,-.302),V(-1.835,.129,.302),.157,.164)
  beam(root,black,V(-.61,1.136,-.356),V(-.61,1.136,.356),.134,.16)
  round(root,bronze,V(.063,1.417,-.411),Z,.822,.113)
  const deck=group(root,0,1.42,0,'Elevating stock')
  deck.rotation.z=.194
  stock(deck,walnut,[[-1.957,.03,0,.235,.458],[-1.765,.006,0,.302,.511],[-.649,-.022,0,.372,.517],[.373,-.006,0,.351,.542],[.878,.004,0,.342,.577],[1.243,.043,0,.258,.462]])
  for(const s of signs) {
    const z=.227*s, normal=V(0,0,s)
    stock(deck,cedar,[[-1.887,.047,z,.2,.104],[-1.71,.033,z,.247,.127],[-.625,.014,z,.286,.145],[.355,.012,z,.289,.145],[1.165,.036,z,.228,.116]])
    stock(deck,iron,[[-1.281,.156,.16*s,.067,.164],[-1.22,.177,.16*s,.079,.176],[1.156,.177,.16*s,.079,.176],[1.283,.155,.16*s,.051,.158]])
    beam(deck,gold,V(-1.195,.218,.204*s),V(1.173,.218,.204*s),.016,.038,.006)
    for(const x of [-1.295,-.784,.386]) {
      beam(deck,iron,V(x-.057,.025,z),V(x+.057,.025,z),.317,.185,.023)
      stud(deck,V(x,.083,.315*s),normal,.033)
      stud(deck,V(x,-.061,.315*s),normal,.025,edge)
    }
    beam(deck,bronze,V(-1.252,-.071,.297*s),V(-.845,-.071,.297*s),.024,.021,.006)
    const feather=[[-.713,.101],[-.232,.103],[-.113,.04],[-.234,-.033],[-.405,-.045],[-.325,.006],[-.58,.006],[-.506,.054]]
    plate(deck,bronze,feather,s>0?.297:-.321,.024,.005)
    plate(deck,gold,[[-.597,.089],[-.237,.091],[-.171,.044],[-.253,.052]],s>0?.321:-.332,.011,.002)
  }
  beam(deck,black,V(-1.455,.15,0),V(1.245,.15,0),.074,.19)
  stock(deck,iron,[[.609,-.019,0,.421,.626],[.824,-.02,0,.442,.72],[1.181,.002,0,.417,.707],[1.292,.03,0,.327,.514]])
  beam(deck,gold,V(1.175,.001,0),V(1.237,.001,0),.412,.702,.04)
  round(deck,black,V(1.272,.004,0),X,.06,.176,.016,8)
  round(deck,gold,V(1.319,.004,0),X,.028,.139,.009,8)
  stud(deck,V(1.339,.004,0),X,.099,iron)

  // Flexible laminated limbs. Each lamina follows the same reflex curve.
  const curve = [
    [.24,.895,.001,.346,.394],[.48,1.003,.001,.366,.346],
    [.70,1.061,.016,.344,.309],[.91,1.044,.035,.305,.286],
    [1.125,.95,.061,.262,.268],[1.345,.795,.087,.231,.256],
    [1.602,.552,.115,.211,.249],[1.826,.354,.133,.192,.218],
    [1.993,.265,.15,.174,.18],[2.102,.296,.168,.146,.144],
    [2.212,.42,.195,.104,.113],[2.271,.562,.222,.019,.037]
  ]
  function limbSection(d) {
    const k=Math.max(1,curve.findIndex(r=>r[0]>=d))
    const a=curve[k-1], b=curve[k], t=(d-a[0])/(b[0]-a[0])
    return [d,...a.slice(1).map((v,i)=>v+(b[i+1]-v)*t)]
  }
  function limb(s,m,begin,end,shape) {
    const rows=[limbSection(begin), ...curve.filter(r=>r[0]>begin&&r[0]<end),limbSection(end)]
    const xz=rows.map(([d,x,y,h,w])=>{
      const [dy,dx,H,W,b]=shape(d,x,y,h,w,(d-begin)/(end-begin))
      return [d,y+dy,-s*(x+dx),H,W,b]
    })
    stock(deck,m,xz,(d,y,lat)=>V(-s*lat,y,s*d))
  }
  for(const s of signs) {
    limb(s,cedar,.235,2.087,(d,x,y,h,w)=>[0,0,h,w,.024])
    limb(s,iron,.353,2.108,(d,x,y,h,w)=>[0,w*.48,h*.98,.064,.013])
    limb(s,yew,.369,2.061,(d,x,y,h,w)=>[.017,-w*.49,h*.62,.044,.008])
    limb(s,gold,.399,2.028,(d,x,y,h,w)=>[h*.488,w*.34,.022,.025,.006])
    limb(s,walnut,.382,2.022,(d,x,y,h,w)=>[h*.49,-w*.13,.018,.022,.004])
    limb(s,iron,.281,.61,(d,x,y,h,w)=>[0,.012,h+.079,w+.139,.038])
    // A projecting, split leaf accent on each inner limb.
    limb(s,bronze,.491,1.243,(d,x,y,h,w,t)=>[h*.5+.017,-.011,.046,(1-t)*.235+.011,.01])
    limb(s,gold,.522,1.163,(d,x,y,h,w,t)=>[h*.5+.042,-.011,.019,(1-t)*.179+.009,.006])
    limb(s,iron,.527,.959,(d,x,y,h,w,t)=>[h*.5+.055,-.011,.022,(1-t)*.134+.007,.006])
    limb(s,jade,.567,.828,(d,x,y,h,w,t)=>[h*.5+.066,-.011,.019,(1-t)*.067+.011,.004])
    limb(s,bronze,.634,1.211,(d,x,y,h,w,t)=>[0,w*.48+.034,(1-t)*.178+.009,.026,.007])
    limb(s,gold,.636,1.146,(d,x,y,h,w,t)=>[0,w*.48+.05,(1-t)*.135+.009,.017,.005])
    limb(s,iron,.631,.976,(d,x,y,h,w,t)=>[0,w*.48+.061,(1-t)*.095+.009,.013,.003])
    limb(s,edge,1.388,1.79,(d,x,y,h,w,t)=>[0,w*.48+.036,.036,.015,.005])
    for(const [a,b] of [[.346,.412],[.58,.643],[1.245,1.38],[1.792,1.889]]) {
      const extra=a<.62?.099:.042
      limb(s,a<.62?gold:iron,a,b,(d,x,y,h,w)=>[0,.01,h+extra,w+extra+.074,.022])
      if(a>1) limb(s,gold,b-.047,b-.018,(d,x,y,h,w)=>[0,.01,h+extra+.017,w+extra+.093,.014])
      const [d,x,y,h,w]=limbSection((a+b)/2)
      if(a>1) stud(deck,V(x+.01,y+(h+extra)/2,s*d),Y,.031)
    }
    limb(s,iron,1.873,2.25,(d,x,y,h,w,t)=>[0,.004,h+.061*(1-t),w+.079*(1-t),.02])
    limb(s,gold,2.063,2.271,(d,x,y,h,w)=>[0,.004,h+.03,w+.028,.014])
    const cap=V(.27,.226,s*1.993)
    round(deck,bronze,cap,Y,.132,.073,.008,12,.056)
    round(deck,gold,V(.27,.346,s*1.993),Y,.039,.083,.011,12)
    stud(deck,V(.27,.379,s*1.993),Y,.048,iron)
    stud(deck,V(.27,.032,s*1.993),V(0,-1,0),.074,bronze)
    round(deck,black,V(1.21,.008,.487*s),X,.046,.138,.014,12)
    round(deck,gold,V(1.25,.008,.487*s),X,.035,.106,.01,12)
    stud(deck,V(1.284,.008,.487*s),X,.078,iron)
    stud(deck,V(1.332,.008,.487*s),X,.038,jade)
    stud(deck,V(.27,.408,s*1.993),Y,.023,jade)
  }

  // Three-ply hemp twisted on two straight, loaded spans.
  function cord(g,a,b,r,turns,sides=6) {
    const D=b.clone().sub(a).normalize()
    const U=V(0,1,0).cross(D).normalize(), W=D.clone().cross(U)
    const steps=Math.ceil(turns*8)
    for(let k=0;k<3;k++) {
      const path=[]
      for(let j=0;j<=steps;j++){
        const t=j/steps, ang=tau*(k/3+turns*t)
        path.push(a.clone().lerp(b,t).addScaledVector(U,r*.43*Math.cos(ang)).addScaledVector(W,r*.43*Math.sin(ang)))
      }
      mesh(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),steps,r*.563,sides,false),k===1?twist:rope)
    }
  }
  for(const s of signs) {
    const a=V(-1.086,.307,.013*s), b=V(.209,.307,2.018*s)
    const D=b.clone().sub(a).normalize()
    cord(deck,a,b,.03,13)
    round(deck,leather,a,D,.212,.039,.005)
    round(deck,gold,a.clone().addScaledVector(D,.179),D,.038,.044,.006)
    round(deck,leather,b.clone().addScaledVector(D,-.19),D,.211,.038,.005)
    round(deck,gold,b.clone().addScaledVector(D,-.159),D,.046,.041,.004)
    const loop=mesh(deck,new THREE.TorusGeometry(.065,.026,6,16),rope)
    loop.position.set(.27,.302,1.993*s)
    loop.rotation.x=Math.PI/2
  }

  // Bronze stave winch, pawl, and a forged handle on the operator's right.
  const drum=group(deck,-1.626,.226,0,'Ratchet and winding drum')
  round(drum,walnut,V(0,0,-.201),Z,.402,.145,.021,20)
  for(let k=-4;k<=4;k++) {
    const wrap=mesh(drum,new THREE.TorusGeometry(.141,.023,7,20),k%3===1?twist:rope)
    wrap.position.z=k*.042
  }
  cord(drum,V(0,.135,0),V(.521,.047,.002),.022,3)
  for(const s of signs) {
    const axis=V(0,0,s)
    plate(drum,iron,[[-.279,-.196],[-.235,.016],[-.115,.163],[.112,.163],[.203,.036],[.251,-.202]],s===1?.211:-.306,.095,.018)
    round(drum,gold,V(0,0,.182*s),axis,.037,.19,.013,16)
    round(drum,black,V(0,0,.31*s),axis,.053,.192,.015,16)
    if(s===1) {
      const ring=[]
      for(let i=0;i<12;i++) {
        for(const [offset,rad] of [[0,.192],[.31,.228],[.61,.228],[.65,.192]]) {
          const t=(i+offset)*tau/12
          ring.push([rad*Math.cos(t),rad*Math.sin(t)])
        }
      }
      plate(drum,bronze,ring,.348,.053,.006)
      round(drum,gold,V(0,0,.398),Z,.026,.177,.01,24)
      round(drum,iron,V(0,0,.422),Z,.037,.149,.008,16)
      for(let k=0;k<6;k++){
        const t=k*tau/6
        stud(drum,V(.111*Math.cos(t),.111*Math.sin(t),.452),Z,.024,bronze)
      }
      const crank=group(drum,0,0,0,'Windlass lever')
      crank.rotation.z=.67
      plate(crank,iron,[[.021,-.071],[.067,-.024],[.041,.05],[-.353,.191],[-.414,.147],[-.391,.078]],.461,.063,.014)
      plate(crank,edge,[[-.065,.003],[-.107,.034],[-.31,.115],[-.232,.056]],.524,.008,.003)
      round(drum,gold,V(0,0,.511),Z,.043,.084,.014,8)
      stud(drum,V(0,0,.55),Z,.049,black)
      round(crank,bronze,V(-.36,.132,.457),Z,.14,.071,.013,12)
      turned(crank,leather,V(-.36,.132,.577),Z,[[0,0],[0,.047],[.024,.06],[.117,.053],[.222,.063],[.232,.042],[.232,0]],12)
      for(const z of [.575,.79]) round(crank,gold,V(-.36,.132,z),Z,.036,.073,.009,12)
      stud(crank,V(-.36,.132,.823),Z,.05,iron)
    } else {
      round(drum,bronze,V(0,0,-.353),axis,.042,.138,.014,12)
      round(drum,gold,V(0,0,-.39),axis,.034,.097,.009,8)
      stud(drum,V(0,0,-.419),axis,.056,black)
    }
    // Locking claws hold the served central portion of the string.
    plate(deck,iron,[[-1.27,.178],[-1.213,.311],[-1.142,.351],[-1.07,.302],[-1.05,.404],[-.981,.388],[-.932,.219],[-.96,.167]],s===1?.088:-.163,.075,.009)
    stud(deck,V(-1.108,.237,s*.171),axis,.043,gold)
  }
  beam(deck,iron,V(-1.952,.052,-.267),V(-1.952,.052,.267),.274,.109,.035)
  plate(deck,bronze,[[-1.214,-.126],[-1.189,-.26],[-1.259,-.34],[-1.463,-.422],[-1.482,-.463],[-1.392,-.462],[-1.179,-.4],[-1.072,-.291],[-1.03,-.119]],-.043,.086,.013)

  // Heavy quarrel, its feathering and the four-faceted harpoon point.
  const arrow=group(deck,0,.311,0,'Kingfisher quarrel')
  round(arrow,yew,V(-1.052,0,0),X,2.839,.077,.009,16,.09)
  for(const [p,l,r,m] of [[-1.061,.117,.093,bronze],[-.309,.072,.087,gold],[.475,.053,.088,bronze],[1.454,.083,.105,gold]]) {
    round(arrow,m,V(p,0,0),X,l,r,.008,16)
  }
  for (const a of [0,1.58,-1.58]) {
    const vane=group(arrow,0,0,0,'Split teal fletching')
    vane.rotation.x=a
    plate(vane,plume,[[-.932,.062],[-.981,.185],[-.818,.194],[-.748,.145],[-.767,.192],[-.679,.187],[-.62,.141],[-.633,.181],[-.521,.162],[-.332,.068]],-.01,.02,.005)
    plate(vane,jade,[[-.963,.17],[-.979,.188],[-.817,.196],[-.838,.177]],-.015,.03,.0025)
    plate(vane,gold,[[-.934,.067],[-.941,.088],[-.399,.085],[-.342,.066]],-.012,.024,.0025)
  }
  const socket=group(arrow,.149,0,0,'Bronze-bound socket')
  turned(socket,iron,V(0,0,0),X,[[1.367,0],[1.367,.108],[1.39,.125],[1.495,.115],[1.614,.154],[1.646,.136],[1.716,.084],[1.716,0]],16)
  for(const x of [1.386,1.465,1.605]) round(socket,gold,V(x,0,0),X,.041,x>1.5?.165:.132,.008,16)
  const head=group(socket,0,0,0,'Fluted moonsteel broadhead')
  head.rotation.x=-.47
  {
    const faces=facets(head,edge), bevels=facets(head,silver), central=facets(head,iron)
    const raised=facets(head,gold), inset=facets(head,iron), gem=facets(head,jade)
    for(const s of signs) for(const front of signs) {
      const point=V(2.795,0,0), shoulder=V(1.76,s*.4,0), barb=V(1.545,s*.436,0)
      const notch=V(1.767,s*.204,0)
      const mid=V(1.87,s*.234,front*.065), ridge=V(1.895,0,front*.13)
      const rootP=V(1.66,s*.085,front*.084), spine=V(1.612,0,front*.095)
      const flip=s*front<0
      function side(f,p,q,r,u,v,w) {
        if(flip) f.tri(p,r,q,u,w,v)
        else f.tri(p,q,r,u,v,w)
      }
      side(bevels,point,shoulder,mid,1.32,.92,1.13)
      side(bevels,mid,shoulder,barb,1.13,.92,.73)
      side(faces,mid,barb,notch,1,.77,.6)
      side(faces,point,mid,ridge,1.49,.91,1.23)
      side(faces,mid,notch,rootP,.99,.72,.63)
      side(faces,ridge,mid,rootP,1.27,1,.87)
      side(central,ridge,rootP,spine,1.18,.94,.78)
      if(front===1){
        const rear=V(1.66,s*.085,-.084), rearSpine=V(1.612,0,-.095)
        side(faces,notch,rear,rootP,.89,.78,.78)
        side(central,rootP,rear,rearSpine,.76,.68,.72)
        side(central,rootP,rearSpine,spine,.76,.72,.79)
      }
      function crest(f,tip,shoulder,end,high) {
        const t=V(tip[0],0,front*tip[1])
        const b=V(shoulder[0],s*shoulder[1],front*shoulder[2])
        const e=V(end[0],0,front*end[1])
        const h=V(shoulder[0],0,high*front)
        side(f,t,b,h,1.45,.93,1.25)
        side(f,h,b,e,1.25,.85,.67)
        const inner=b.clone()
        inner.z*=.48
        side(f,t,inner,b,.9,.51,.8)
        side(f,b,inner,e,.8,.51,.69)
      }
      crest(raised,[2.589,.031],[1.89,.115,.127],[1.632,.139],.178)
      crest(inset,[2.365,.083],[1.899,.076,.153],[1.73,.162],.191)
      crest(gem,[2.177,.13],[1.902,.043,.179],[1.79,.184],.208)
    }
    bevels.finish()
    faces.finish()
    central.finish()
    raised.finish()
    inset.finish()
    gem.finish()
  }
  return root
}
