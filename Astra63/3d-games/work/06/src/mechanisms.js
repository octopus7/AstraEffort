import * as T from 'three'

const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos
const gold = 0xf2ad47, light = 0xffd885, bronze = 0xa3582d, copper = 0xcf773b
const ink = 0x25203b, navy = 0x3a3456, black = 0x191931, stone = 0x68587b
const mint = 0xc9fff4, sun = 0xffdd62
const color = new T.Color()
const matrix = new T.Matrix4()
const rgb = (c, gain = 1) => color.setHex(c).multiplyScalar(gain).getHex()
const mix = (a, b, k) => color.setHex(a).lerp(new T.Color(b), k).getHex()
const clamp = x => Math.min(1, Math.max(0, x))
const point = (a, r, y) => [sin(a) * r, y, cos(a) * r]

// One vertex-coloured mesh per motion and finish, with flat normals on the cut facets.
class Part {
  constructor(parent, materials) {
    this.parent = parent
    this.materials = materials
    this.layers = materials.map(() => ({ points: [], colors: [], index: [] }))
    this.transform = new T.Matrix4()
  }
  at(x, y, z, ry = 0, rx = 0, rz = 0) {
    this.transform.makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z)
    return this
  }
  local(x, y, z, ry, rx, rz, build) {
    const old = this.transform
    this.transform = old.clone().multiply(matrix.makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z))
    build(this)
    this.transform = old
  }
  face(c, layer, a, b, d, e, alpha = 1, fade = alpha, tint = c) {
    const { points, colors, index } = this.layers[layer], m = this.transform.elements
    const n = points.length / 3
    color.setHex(c)
    let i = 0
    for (const [x, y, z] of e ? [a, b, d, e] : [a, b, d]) {
      points.push(m[0]*x + m[4]*y + m[8]*z + m[12], m[1]*x + m[5]*y + m[9]*z + m[13], m[2]*x + m[6]*y + m[10]*z + m[14])
      if (i===2 && tint!==c) color.setHex(tint)
      colors.push(color.r*255+.5, color.g*255+.5, color.b*255+.5)
      if (layer === 2) colors.push((i < 2 ? alpha : fade)*255+.5)
      i++
    }
    index.push(n, n + 1, n + 2)
    if (e) index.push(n, n + 2, n + 3)
  }
  box(x, y, z, width, height, depth, c, bevel = 0, layer = 0) {
    const w = width / 2, d = depth / 2, h = height / 2
    const rect = (r, t) => [[x-w+r,t,z+d-r],[x+w-r,t,z+d-r],[x+w-r,t,z-d+r],[x-w+r,t,z-d+r]]
    const s = Math.min(bevel, w * .75, d * .75, height * .75)
    const hi = rect(0, y+h-s), lo = rect(0, y-h), top = s ? rect(s, y+h) : hi
    this.face(c, layer, ...top)
    this.face(c, layer, lo[3], lo[2], lo[1], lo[0])
    for (let i = 0; i < 4; i++) {
      const j = (i+1)%4
      this.face(c, layer, lo[i], lo[j], hi[j], hi[i])
      if (s) this.face(rgb(c, 1.22), layer, hi[i], hi[j], top[j], top[i])
    }
  }
  band(y, outer, inner, height, c, n = 24, layer = 0, start = 0, arc = TAU) {
    const t = y+height/2, b = y-height/2
    for (let i = 0; i < n; i++) {
      const a = start + i*arc/n, u = start + (i+1)*arc/n
      const p = point(a,outer,t), q = point(u,outer,t), s = point(a,inner,t), r = point(u,inner,t)
      const P = [p[0],b,p[2]], Q = [q[0],b,q[2]], S = [s[0],b,s[2]], R = [r[0],b,r[2]]
      this.face(c, layer, p, q, r, inner ? s : null)
      if (height) {
        this.face(c, layer, Q, P, S, inner ? R : null)
        this.face(c, layer, P, Q, q, p)
        if (inner) this.face(c, layer, R, S, s, r)
      }
    }
  }
  falloff(y, outer, inner, c, alpha, fade = 0) {
    const n = 24
    for (let i = 0; i < n; i++) {
      const a = TAU*i/n, b = TAU*(i+1)/n
      this.face(c, 2, point(a,outer,y), point(b,outer,y), point(b,inner,y), point(a,inner,y), fade, alpha)
    }
  }
  mount(x = 0, y = 0, z = 0, name = 'Casework') {
    const group = new T.Group()
    group.name = name
    group.position.set(x,y,z)
    this.parent.add(group)
    this.layers.forEach(({points, colors, index}, i) => {
      if (!index.length) return
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      geo.setAttribute('color', new T.Uint8BufferAttribute(colors, i === 2 ? 4 : 3, true))
      geo.setIndex(index)
      if (i === 0) geo.computeVertexNormals()
      const mesh = new T.Mesh(geo, this.materials[i])
      if (i === 2) mesh.renderOrder = -1
      group.add(mesh)
    })
    this.layers.length = 0
    return group
  }
}

export function createWorkshop(scene) {
  const root = new T.Group()
  root.name = 'Clockworks'
  scene.add(root)
  const materials = [
    new T.MeshPhongMaterial({vertexColors: true, specular: 0x29201f, shininess: 21}),
    new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}),
    new T.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide})
  ]
  materials[2].forceSinglePass = true
  const part = () => new Part(root, materials)
  const frame = part(), ticks = [], floors = []
  function platform(x,y,z,width,depth) {
    floors.push({x,y,z,width,depth})
  }
  function bridge(x,y,z,width,depth,c = mint) {
    return drawBridge(frame, part, x,y,z,width,depth,c)
  }
  function device(type,x,y,z,c = mint) {
    frame.at(x,y,z)
    if (type === 'lift') return drawLift(frame, part, x,y,z,c)
    if (type === 'gear') return drawGear(frame, part, x,y,z)
    if (type === 'socket') return drawSocket(frame, part, x,y,z)
    return drawSwitch(frame, part, x,y,z,c,type === 'lever')
  }
  function finish() {
    // Budget moving pinions where the camera sees them best.
    floors.sort((a,b)=>b.z-a.z+.42*(b.x-a.x))
    for (const floor of floors) drawPlatform(frame, part, floor, floors, ticks)
    frame.mount()
  }
  function update(time) {
    for (const tick of ticks) tick(time)
  }
  function dispose() {
    root.removeFromParent()
    root.traverse(o => { if (o.geometry) o.geometry.dispose() })
    for (const material of materials) material.dispose()
    ticks.length = 0
    floors.length = 0
    root.clear()
  }
  return {platform, bridge, device, finish, update, dispose}
}

// All wheels are built around local Y, even those mounted vertically in the arcade.
function wheel(p, r, teeth, face, edge, accent, spokes = 5) {
  const n = Math.max(16, teeth*2)
  p.band(0,.87*r,.61*r,.18*r,edge,n)
  p.band(.1*r,.86*r,.65*r,.06*r,face,n)
  p.band(.14*r,.85*r,.785*r,.02*r,accent,n)
  p.band(0,.29*r,0,.27*r,edge,12)
  p.band(.15*r,.225*r,0,.09*r,face,12)
  p.band(.209*r,.122*r,0,.045*r,accent,6)
  for (let i=0; i<teeth; i++) {
    p.local(0,0,0,i*TAU/teeth,0,0,k=>k.box(0,.004*r,.907*r,2.49*r/teeth,.207*r,.223*r,face,.027*r))
  }
  for (let i=0; i<spokes; i++) {
    p.local(0,0,0,i*TAU/spokes,0,0,k=>k.box(0,.01*r,.44*r,.121*r,.149*r,.44*r,face,.024*r))
  }
}

// The lower stories disappear in the blue haze at the bottom of the city.
// Bake the gradient into the unlit stone, independent of camera zoom and DPR.
function pier(p, bx, width, y0=-3.46, z=-.044) {
  const m=p.transform.elements
  const depth=-.218*(m[12]+m[0]*bx)-.521*(m[14]+m[2]*bx)+.825*m[13]
  function column(x,w,front,back,top) {
    const edges=[[x-w/2,back],[x-w/2,front],[x+w/2,front],[x+w/2,back]]
    for (let k=0;k<3;k++) {
      const [xl,zl]=edges[k], [xr,zr]=edges[k+1]
      let prev=y0, tone=k===1?top:rgb(top,.55)
      for(const y of [-6.32,-11.5,-27]) {
        const haze=mix(0x132447,0x0d1832,clamp((-depth-.825*y-4)/5))
        const end = y===-6.32 ? mix(tone,haze,.81) : haze
        p.face(end,1,[xl,y,zl],[xr,y,zr],[xr,prev,zr],[xl,prev,zl],1,1,tone)
        prev=y; tone=end
      }
    }
  }
  column(bx,width,z,z-.398,0x382c51)
  column(bx,width*.31,z+.034,z,0x5a3956)
}

function dialInlay(p,r) {
  p.band(.005,r,r-.095,0,0x75454b,72)
  p.band(.007,r-.022,r-.046,0,light,72)
  p.band(.007,r-.074,r-.089,0,copper,72)
  p.band(.006,r*.67,r*.655,0,0xe4a867,60)
  for(let i=0;i<48;i++) {
    const major=i%4===0, a=TAU*i/48, l=major?.149:.066
    p.local(0,0,0,a,0,0,q=>{
      q.box(0,.005,r-.115-l/2,major?.048:.021,.007,l,major?light:0x824b4b)
      if (major) {
        const len=i%12===0?r*.584:r*.41
        q.face(0x8c5250,0,[0,.009,len],[.042,.009,.329],[-.042,.009,.329])
        q.face(0xffc876,0,[0,.01,len],[.032,.01,.318],[0,.01,.318])
      }
    })
  }
}

function drawPlatform(p, part, floor, floors, ticks) {
  const {x,y,z,width:w,depth:d} = floor
  p.at(x,y,z)
  const col = Math.max(1,Math.round(w/.75)), row = Math.max(1,Math.round(d/.63))
  const flags = [0xa36869,0xc68368,0xd89a73,0xcb8868,0xc58269,0xaa6965,0xd49278]
  const len = (w-.24)/col, span = (d-.24)/row
  p.box(0,-.275,0,w-.046,.38,d-.046,navy,.025)
  p.box(0,-.091,0,w-.004,.143,d-.004,0x653946,.024)
  p.box(0,-.117,0,w-.006,.049,d-.006,gold,.009)
  // Rose limestone pavers with narrow grout. Joints and trim stay below walking height.
  for (let j=0; j<row; j++) for (let i=0; i<col; i++) {
    const seed = Math.abs(Math.round(213*x+731*z+i*199+j*293+i*j*131))
    const mx=(i-(col-1)/2)*len, mz=(j-(row-1)/2)*span
    // Broad slanted bands of warm light and cool shade from the high windows.
    const sunbeam=cos(1.495*(x+mx+.519*(z+mz))+.713)
    const c=mix(flags[seed%flags.length],sunbeam>0?0xffca8a:0x5f4974,Math.abs(sunbeam)*.241)
    p.box(mx,-.029,mz,len-.015,.058,span-.016,c,.014)
    // Light grazes the bevels and a few flecks of the natural stone.
    if(seed%4===0) {
      const off = len*(.24-seed%6*.096)
      p.face(rgb(c,1.39),0,[mx+off,.002,mz+.063],[mx+off+.052,.002,mz+.064],[mx+off+.112,.002,mz+.024],[mx+off+.014,.002,mz+.031])
      p.face(rgb(c,.62),0,[mx+off+.061,.002,mz+.127],[mx+off+.124,.002,mz+.129],[mx+off+.064,.002,mz+.094])
    }
  }
  if (Math.min(w,d)>4) dialInlay(p,.413*Math.min(w,d))
  for (let side=0; side<4; side++) {
    const yaw = side*PI/2, sx = Math.round(sin(yaw)), sz = Math.round(cos(yaw))
    const along = sx ? d : w, across = sx ? w : d
    const fx = x+sx*across/2, fz = z+sz*across/2
    p.at(fx,y,fz,yaw)
    // Brass stringers follow the outline. Cull hidden arcades where floor rectangles meet.
    const covered = floors.some(b=>b!==floor && b.y===y &&
      Math.abs(b.x-fx-.05*sx) <= b.width/2-.495*Math.abs(sz)*along &&
      Math.abs(b.z-fz-.05*sz) <= b.depth/2-.495*Math.abs(sx)*along)
    if (covered) {
      p.box(0,-.018,-.061,along-.012,.027,.118,0x925654)
      p.box(0,-.009,-.088,along-.205,.016,.022,0xe6a66b)
      continue
    }
    p.box(0,-.043,-.063,along-.008,.082,.116,0x894942,.018)
    p.box(0,-.021,-.094,along-.17,.04,.042,light,.01)
    const staples = Math.max(1,Math.round(along/1.5))
    for (let k=0;k<staples;k++) {
      const x0 = (k-(staples-1)/2)*along/staples
      p.box(x0,-.068,-.059,.165,.139,.111,copper,.011)
      p.box(x0,-.012,-.074,.138,.039,.133,gold,.012)
      p.box(x0,.009,-.069,.042,.011,.042,bronze)
    }
    for (const sign of [-1,1]) {
      p.box(sign*(along/2-.067),-.019-side*.001,-.065,.115,.032,.108,gold,.015)
      p.box(sign*(along/2-.183),-.019,-.062,.104,.027,.069,copper,.012)
    }
    if (side>1) continue
    const bays = Math.max(1, Math.round(along/2.73)), bay = along/bays
    const blocks = Math.max(1,Math.round(along/.748))
    for (let i=0; i<blocks; i++) {
      const bx = (i-(blocks-1)/2)*along/blocks
      p.box(bx,-.321,-.092,along/blocks-.017,.281,.17,i%2?0x866781:0x987185,.025)
    }
    p.box(0,-.513,-.124,along-.012,.119,.232,0x402e4e,.03)
    p.box(0,-.48,-.035,along-.018,.032,.051,copper)
    for (let i=0; i<=bays; i++) {
      const end = i===0 || i===bays, dx = end ? .146 : 0
      const bx = i*bay-along/2+(i===0?dx:-dx)
      const bw = Math.min(bay*.24, end ? .24 : .38)
      p.box(bx,-1.953,-.255,bw,2.996,.399,0x55456c,.027)
      p.box(bx,-1.975,-.066,bw*.58,2.907,.074,0x332e57)
      p.box(bx,-2.14,-.023,.043,2.534,.029,bronze)
      p.box(bx,-3.421,-.226,bw*1.174,.191,.427,0x3d3053,.017)
      p.box(bx,-3.336,-.129,bw*1.11,.048,.231,0x9b5743)
      pier(p,bx,bw)
      p.box(bx,-.47,-.148,bw*1.17,.21,.277,bronze,.026)
      p.box(bx,-.411,-.127,bw*1.17,.053,.238,copper)
      p.box(bx,-.186,-.098,bw*.52,.343,.176,bronze,.022)
      p.box(bx,-.179,-.021,bw*.39,.087,.041,light,.012)
      p.box(bx,-1.72,-.162,bw*1.14,.14,.29,stone,.026)
      p.box(bx,-1.64,-.114,bw*1.13,.054,.208,copper)
    }
    for (let i=0; i<bays; i++) {
      const bx = (i-(bays-1)/2)*bay
      p.local(bx,0,0,0,0,0,wall=>arcade(wall,bay))
      const variant = Math.abs(i+side+Math.floor(x/2)+Math.floor(z/2))
      const spin = ticks.length<6 && (variant%2===0 || along>=3)
      if (spin && bay>1.43) {
        const r = Math.min(.79,bay*.318)
        const gear = part()
        wheel(gear,r,14,0xc88141,0x69384a,gold,6)
        const g = gear.mount(fx+bx*sz-.261*sx,y-1.57,fz-bx*sx-.261*sz,'Spandrel wheel')
        const dir = variant%4 ? 1 : -1
        g.rotation.set(PI/2,yaw,0,'YZX')
        ticks.push(time=>g.rotation.z=time*.147*dir+bx)
        p.box(bx,-2.124,-.38,.19,2.47,.148,black)
        p.box(bx,-2.124,-.286,.061,2.47,.065,copper)
        p.local(bx,-1.57,-.1,0,PI/2,0,h=>h.band(0,.061,0,.15,light,6))
        p.box(bx,-2.16,-.498,bay-.27,2.91,.135,0x282440)
        for (const sign of [-1,1]) {
          const end=sign<0?-3.68:-4.166, u=bx+sign*r*.66
          p.box(u,(end-1.227)/2,-.331,.052,-end-1.227,.069,bronze)
          p.box(u,end,-.331,.107,.212,.113,copper,.022)
          p.box(u,end-.076,-.331,.124,.065,.125,bronze)
          p.box(bx+sign*r*.66,-2.463,-.343,.118,.175,.091,copper,.018)
        }
        p.box(bx,-2.751,-.298,bay-.356,.136,.158,0x514266,.019)
        p.box(bx,-2.716,-.211,bay-.356,.052,.04,copper)
      } else if (bay>1.43 && variant%4 !== 3) {
        // Recessed lancets catch the last blue light under the warm sunlit deck.
        const h = bay*.222
        p.box(bx,-2.21,-.514,bay-.354,2.97,.153,0x373250)
        for (const sign of [-1,1]) {
          const cx = bx+sign*h*.77
          p.box(cx,-2.126,-.418,h*1.186,1.893,.087,0x24495e,.027)
          p.box(cx,-1.788,-.356,h*.608,1.088,.077,0x387480,.021)
          p.box(cx,-2.126,-.326,.045,1.888,.069,bronze)
        }
        for (let j=0;j<3;j++) p.box(bx,-1.516-.521*j,-.312,bay-.489,.067,.064,0x563e55)
        p.box(bx,-3.174,-.256,bay-.333,.188,.306,stone,.043)
      }
    }
  }
}

// Cut-out stone vault, front keystone and voussoirs, stepped gold archivolt and inner soffit.
function arcade(p,bay) {
  const half = bay/2, radius = Math.max(.01, half-.241), crown = Math.min(.91,radius*1.26)
  const line = (a,h,z) => [(radius+h)*sin(a),-1.63+(crown+h)*cos(a),z]
  const n = 11
  for (let i=0; i<n; i++) {
    const a = -PI/2+i*PI/n, b = a+PI/n
    const h = i===5?.165:.119
    const A = line(a,.082,-.12), B = line(b,.082,-.12)
    p.face(0x51416a,0,A,B,[half*sin(b),-.54,-.12],[half*sin(a),-.54,-.12])
    p.face(i%2?0x775b79:0x916d85,0,line(a,0,-.045),line(b,0,-.045),line(b,h,-.045),line(a,h,-.045))
    p.face(i===5?gold:0xc77e55,0,line(a,0,-.032),line(b,0,-.032),line(b,.028,-.032),line(a,.028,-.032))
    p.face(0x302645,0,line(a,0,-.045),line(a,0,-.366),line(b,0,-.366),line(b,0,-.045))
  }
  p.box(0,-1.57+crown,-.071,.147,.204,.116,gold,.026)
}

function drawBridge(frame, part, x,y,z,w,d,c) {
  const width = Math.min(w,d), length = Math.max(w,d), yaw = w>d ? PI/2 : 0
  const l = length/2, half = width/2, leaves = []
  frame.at(x,y,z,yaw)
  // These dashed rays sit just below the deck and are occluded as it closes the gap.
  const dots = Math.max(3,Math.ceil(length/.294))
  for (let i=1; i<dots; i++) {
    for (const side of [-1,1]) frame.box(side*(half-.109),-.035,i*length/dots-l,.057,.015,.122,c,0,1)
  }
  for (let end=0; end<2; end++) {
    const a = yaw+end*PI, dx = x-sin(a)*l, dz = z-cos(a)*l
    frame.at(dx,y,dz,a)
    frame.box(0,-.203,.094,width,.38,.188,ink,.035)
    frame.box(0,-.216,.138,width,.069,.148,copper,.016)
    const leaf = part()
    leaf.box(0,-.132,l/2,width-.07,.134,l,navy,.025)
    const slats = Math.max(3,Math.round(l/.344))
    for (let i=0; i<slats; i++) {
      const z0 = (i+.5)*l/slats
      leaf.box(0,-.049,z0,width-.25,.098,l/slats-.014,i%2?0xa66949:0xbe8052,.019)
    }
    for (const side of [-1,1]) {
      const x0 = side*(half-.098)
      leaf.box(x0,-.066,l/2,.181,.16,l,bronze,.026)
      leaf.box(x0,.012,l/2,.085,.02,l,c,0,1)
      leaf.box(x0-.081*side,-.02,l/2,.026,.061,l,gold)
      frame.box(x0,-.103,.124,.218,.27,.246,gold,.036)
      frame.box(x0,.029,.12,.129,.022,.147,c,0,1)
      frame.box(x0,-.095,.235,.116,.108,.029,c,0,1)
      leaf.local(side*.094,.007,l-.202,-side*.967,0,0,k=>k.box(0,0,0,.063,.016,.262,c,0,1))
    }
    const mesh = leaf.mount(dx,y,dz,'Telescoping bridge')
    mesh.rotation.order='YXZ'
    mesh.rotation.y=a
    leaves.push(mesh)
  }
  return amount => {
    const t = clamp(amount)
    for (const leaf of leaves) {
      leaf.visible = t > .001
      leaf.scale.z = Math.max(.001,t)
      leaf.rotation.x = .296*(1-t)
    }
  }
}

function drawSwitch(frame, part, x,y,z,c,isLever) {
  const rim = mix(c,0xffffff,.51), dark = mix(ink,c,.135)
  frame.falloff(.005,.89,.51,ink,.66)
  frame.falloff(.008,.85,.65,c,.48)
  frame.band(.042,.708,0,.077,bronze,16)
  frame.band(.083,.684,0,.052,gold,16)
  frame.band(.111,.646,0,.027,black,32)
  frame.band(.126,.615,.476,.026,c,32,1)
  frame.band(.139,.619,.592,.008,rim,32,1)
  frame.band(.123,.478,0,.036,ink,24)
  frame.band(.147,.437,.404,.014,bronze,24)
  for (let i=0;i<4;i++) {
    frame.local(0,0,0,.39+i*PI/2,0,0,k=>{
      k.box(0,.105,.654,.121,.104,.171,copper,.023)
      k.box(0,.155,.664,.065,.024,.066,light,.009)
    })
  }
  const move = part()
  const halo = part()
  halo.band(0,.654,.619,.008,rim,32,1)
  halo.falloff(.006,.844,.632,c,.48)
  const signal = halo.mount(x,y+.16,z,'Powered circuit')
  let animate
  if (isLever) {
    // The handle is in the watchmaker's local +Z, with a shared 1.15-radian pulling pose.
    const yaw = 1.15, base = .68, dx = sin(yaw)*base, dz = cos(yaw)*base
    frame.band(.151,.308,.291,.013,dark,24)
    frame.local(0,.153,0,yaw,0,0,p=>{
      p.face(gold,0,[0,0,.332],[.084,0,-.065],[-.084,0,-.065])
      p.face(copper,0,[0,0,-.227],[-.084,0,-.065],[.084,0,-.065])
      p.band(.016,.078,0,.026,c,8,1)
    })
    frame.at(x+dx,y,z+dz,yaw)
    frame.box(0,.104,0,.366,.196,.461,ink,.035)
    frame.box(0,.18,0,.345,.104,.416,copper,.023)
    frame.box(0,.235,0,.143,.019,.388,black)
    for (const s of [-1,1]) {
      frame.local(.135*s,.225,0,0,0,-s*PI/2,k=>{
        k.band(0,.132,0,.094,gold,12)
        k.band(.059,.091,0,.042,ink,12)
        k.band(.089,.063,0,.027,c,8,1)
      })
    }
    const len = Math.hypot(.85-.225,base-.489), angle = Math.atan2(base-.489,.85-.225)
    move.band(len/2,.046,0,len,light,8)
    move.band(.111,.069,0,.166,bronze,8)
    move.band(.204,.065,0,.034,gold,8)
    move.local(0,len,0,0,0,PI/2,k=>{
      k.band(0,.079,0,.407,ink,12)
      k.band(0,.081,0,.389,c,12,1)
      for (const s of [-1,1]) {
        k.band(.199*s,.093,0,.052,gold,12)
        k.band(.232*s,.068,0,.032,light,8)
      }
    })
    const handle = move.mount(x+dx,y+.225,z+dz,'Lever')
    handle.rotation.set(angle,yaw,0,'YXZ')
    animate = t=>handle.rotation.x=angle*(1-2*t)
  } else {
    move.band(0,.424,0,.093,copper,12)
    move.band(.054,.406,0,.041,dark,12)
    move.band(.077,.385,.351,.011,gold,12)
    move.band(.081,.273,.152,.015,c,4,1)
    move.band(.085,.084,0,.017,rim,4,1)
    const plate = move.mount(x,y+.175,z,'Pressure plate')
    animate = t=>plate.position.y=y+.175-.095*t
  }
  return (amount,time=0) => {
    const t=clamp(amount)
    animate(t)
    signal.visible = t>.08
    if (signal.visible) signal.scale.setScalar(1 + t*(.057+.037*sin(5*time)))
  }
}

function drawGear(frame, part, x,y,z) {
  const crown = part()
  wheel(crown,.438,10,0xffc64a,0xbd641c,0xffec95,5)
  crown.band(.076,.364,.332,.014,sun,28,1)
  crown.band(.116,.067,0,.018,0xffffd2,8,1)
  crown.falloff(-.063,.713,.186,0xffaf2d,.653)
  crown.falloff(.123,.181,.043,0xffe480,.618)
  const gear = crown.mount(x,y+.705,z,'Gilded wheel')
  const dust = part()
  dust.falloff(.011,.576,.151,0xffd753,.61)
  dust.falloff(.011,.153,0,0xffed89,.443,.61)
  dust.band(.016,.316,.284,.009,0xffdc68,24,1)
  for (let i=0;i<5;i++) {
    dust.local(0,0,0,TAU*i/5,0,0,k=>{
      const h=.42+.228*(i%3)
      k.box(0,h,.509,.032,i%2?.097:.068,.033,0xfff3ba,0,1)
      k.box(0,h,.509,.086,.025,.033,sun,0,1)
    })
  }
  const sparks = dust.mount(x,y,z,'Wheel shimmer')
  return (amount,time=0) => {
    const t = clamp(amount)
    gear.visible=sparks.visible=t<.998
    if (gear.visible) {
      gear.rotation.set(PI/2-.311, .392+.363*sin(1.92*time), time*.791,'YZX')
      gear.position.y=y+.694+.068*sin(time*3.2)+.51*t
      gear.scale.setScalar(1-t)
      sparks.rotation.y = -time*.8
      sparks.scale.setScalar(1-t)
    }
  }
}

function drawSocket(frame, part, x,y,z) {
  const yaw=.399, dx = x-.402*sin(yaw), dz = z-.402*cos(yaw)
  frame.falloff(.009,.91,.523,ink,.68)
  frame.band(.051,.697,0,.093,ink,16)
  frame.band(.093,.652,0,.069,bronze,16)
  frame.band(.132,.623,.545,.034,gold,16)
  frame.band(.139,.536,0,.052,navy,16)
  frame.band(.162,.471,.438,.014,sun,24,1)
  frame.at(dx,y,dz,yaw)
  frame.box(0,.262,0,.86,.227,.401,copper,.058)
  frame.box(0,.373,0,.782,.078,.374,gold,.032)
  for (const sign of [-1,1]) {
    frame.box(sign*.344,.574,0,.141,.56,.171,bronze,.024)
    frame.box(sign*.343,.462,.09,.13,.186,.042,gold,.018)
  }
  frame.local(0,.79,0,0,PI/2,0,p=>{
    p.band(0,.587,0,.189,bronze,32)
    p.band(.044,.576,.5,.18,gold,32)
    p.band(.133,.547,.521,.019,light,32,1)
    p.band(.101,.498,0,.034,black,32)
    p.band(.117,.396,.267,.019,0x925539,20)
    p.band(.132,.288,.147,.022,0x322138,20)
    p.band(.149,.268,.249,.009,gold,20)
    for (let i=0;i<10;i++) p.local(0,0,0,i*TAU/10,0,0,k=>{
      k.box(0,.139,.308,.084,.027,.095,ink)
    })
    p.band(.155,.139,0,.083,0xb46b39,8)
    p.band(.201,.112,0,.025,sun,8,1)
    p.falloff(.218,.247,.103,sun,.356)
    for (let i=0;i<12;i++) {
      p.local(0,0,0,i*TAU/12,0,0,k=>{
        k.box(0,.131,.437,.043,.022,i%3?.049:.088,light,.006)
        if (i%3===0) k.box(0,.117,.587,.149,.096,.092,copper,.017)
      })
    }
  })
  const prize = part()
  wheel(prize,.469,12,0xffce56,0xb66829,0xffe990)
  prize.band(.116,.068,0,.047,0xfffce1,12,1)
  prize.falloff(.119,.47,.082,0xffd344,.573)
  prize.falloff(.003,.812,.53,sun,.481)
  const gear = prize.mount(dx+.211*sin(yaw),y+.79,dz+.211*cos(yaw),'Final gear')
  return (amount,time=0) => {
    const t = clamp(amount)
    gear.visible = t>.001
    gear.rotation.set(PI/2,yaw,time*.473,'YZX')
    gear.scale.setScalar(t)
    gear.position.y = y+.79+(1-t)*.66
  }
}

function drawLift(frame, part, x,y,z,c) {
  const car = part()
  const rim = mix(c,0xffffff,.51)
  // Telescoping barrel, fixed hoist supports and moving chains in the exposed shaft.
  frame.band(-2.372,.473,0,2.724,navy,12)
  frame.band(-3.684,.563,0,.218,0x433052,12)
  pier(frame,0,.678,-3.73,.197)
  frame.band(-1.41,.551,0,.741,bronze,12)
  frame.band(-1.13,.512,0,.102,gold,12)
  frame.band(-1.041,.573,0,.104,copper,12)
  car.band(-1.435,.34,0,2.294,gold,12)
  car.band(-.443,.457,0,.381,bronze,12)
  car.band(-.502,.493,0,.115,light,12)
  for (let i=0;i<4;i++) {
    const a=PI/2*i
    frame.local(0,0,0,a,0,0,p=>{
      p.box(0,-2.296,.719,.17,2.752,.143,navy)
      p.box(0,-2.293,.772,.087,2.769,.076,copper)
      p.box(0,-3.623,.569,.194,.146,.483,bronze,.027)
      p.local(0,-1.032,.796,0,PI/2,0,k=>{
        k.band(0,.162,0,.106,bronze,12)
        k.band(.068,.127,.083,.067,gold,12)
        k.band(.088,.062,0,.081,ink,8)
      })
    })
    car.local(0,0,0,a,0,0,p=>{
      for (const sign of [-1,1]) {
        p.box(sign*.133,-1.728,.685,.051,3.032,.064,bronze)
        for (let j=0;j<13;j++) p.box(sign*.133,-.462-.214*j,.695,.071,.061,.067,gold)
      }
      p.box(0,-.323,.681,.486,.194,.274,copper,.056)
      p.box(0,-.122,.978,1.42,.143,.039,ink)
      p.box(0,-.121,.996,1.176,.062,.008,c,0,1)
      p.box(.802,-.136,.808,.345,.313,.339,bronze,.042)
      p.box(.811,.019,.806,.226,.056,.228,gold,.017)
      p.box(.817,.046,.81,.131,.019,.129,c,0,1)
      p.box(0,-.019,.873,1.306,.066,.136,bronze,.014)
      p.box(0,.013,.876,1.269,.012,.069,c,0,1)
    })
  }
  car.box(0,-.154,0,1.956,.27,1.956,gold,.042)
  car.box(0,-.048,0,1.891,.096,1.891,navy,.036)
  car.band(.014,.723,0,.019,black,12)
  car.band(.025,.694,.613,.009,c,24,1)
  car.band(.026,.573,.528,.01,gold,24)
  car.at(0,0,0,.399)
  for (const z0 of [-.143,.143]) for (const s of [-1,1]) {
    car.local(.148*s,.034,z0,s*.955,0,0,p=>{
      p.box(0,0,0,.109,.027,.419,z0>0?c:rim,0,1)
    })
  }
  const cab = car.mount(x,y,z,'Chain lift')
  return amount => cab.position.y=y+amount
}
