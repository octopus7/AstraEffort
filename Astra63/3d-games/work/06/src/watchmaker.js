import * as T from 'three'

// The clockmaker faces +Z. A mesh contains all the rigid parts of one joint.
// The four performers share the geometry, but keep independent poses and cloth.
const { sin, cos, PI } = Math
const navy = 0x382f69, blue = 0x535398, indigo = 0x272344, dark = 0x201b36
const gold = 0xffbc47, glint = 0xffed9e, ochre = 0xb26427, linen = 0xffe6bf
const scarlet = 0xe51c2b, coral = 0xff4731, wine = 0x9f1330
const leather = 0x733b32, sole = 0x3f2430, saddle = 0xab5630, nut = 0x603436
const skin = 0xffbf86, rose = 0xe78262, ink = 0x2b1a29, hair = 0x402031, chestnut = 0x643135
const cache = new Map()
const v = (a) => new T.Vector3(...a)
const yAxis = v([0, 1, 0])

// Layered elliptical or chamfered rectangular profiles. Each row contains
// height, radii and an optional off-centre shift for shaping the silhouette.
class Parts {
  positions = []
  colors = []
  loft(c, rows, n = 10, origin, rotation, bevel = 0) {
    const color = new T.Color(c)
    const corners = bevel ? [[1-bevel,1],[1,1-bevel],[1,bevel-1],[1-bevel,-1],
      [bevel-1,-1],[-1,bevel-1],[-1,1-bevel],[bevel-1,1]] : null
    const ring = ([y, rx, rz, x=0, z=0]) => Array.from({length:n}, (_, i) => {
      const a = 2 * PI * i / n
      const [u,w] = corners ? corners[i] : [sin(a), cos(a)]
      const p = v([x + rx*u, y, z + rz*w])
      if (rotation) p.applyQuaternion(rotation)
      if (origin) p.add(origin)
      return p
    })
    const face = (a,b,d) => {
      this.positions.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z)
      for (let j=0; j<3; j++) this.colors.push(color.r,color.g,color.b)
    }
    let lo = ring(rows[0])
    if (rows[0][1]) for (let i=2; i<n; i++) face(lo[0],lo[i],lo[i-1])
    for (let k=1; k<rows.length; k++) {
      const hi = ring(rows[k])
      for (let i=0; i<n; i++) {
        const j = (i+1)%n
        if (rows[k-1][1]) face(lo[i],lo[j],hi[i])
        if (rows[k][1]) face(hi[i],lo[j],hi[j])
      }
      lo = hi
    }
    if (rows.at(-1)[1]) for (let i=2; i<n; i++) face(lo[0],lo[i-1],lo[i])
  }
  box(c, center, dims, rx=0, ry=0, rz=0) {
    const [x,y,z] = dims.map(m=>m*.5)
    this.loft(c,[[-y,x,z],[y,x,z]],8,v(center),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),.18)
  }
  oval(c, x,y,z, w,h,d, tilt=0, n=8) {
    this.loft(c,[[-h,0,0],[-h*.67,w*.76,d*.76],[0,w,d],[h*.67,w*.76,d*.76],[h,0,0]],
      n,v([x,y,z]),tilt && new T.Quaternion().setFromAxisAngle(v([0,0,1]),tilt))
  }
  rod(c, a,b, w,d=w, box=false) {
    const axis = v(b).sub(v(a))
    this.loft(c,[[0,w,d],[axis.length(),w,d]], box ? 8 : 6,v(a),
      new T.Quaternion().setFromUnitVectors(yAxis,axis.normalize()),box ? .12 : 0)
  }
  lock(c, a,b, h, bend=0) {
    const axis = v(b).sub(v(a)), l=axis.length()
    this.loft(c,[[0,h*.64,h*.6],[l*.43,h,h*.88,bend],[l*.76,h*.72,h*.55,bend],[l,0,0]],
      7,v(a),new T.Quaternion().setFromUnitVectors(yAxis,axis.normalize()))
  }
  geometry() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    geometry.computeVertexNormals()
    return geometry
  }
}

function coat(p) {
  // Skirt flares back behind the knees. The hem follows a second, inset profile.
  p.loft(navy,[[.333,.277,.218,0,-.055],[.416,.242,.193,0,-.036],
    [.552,.181,.144],[.627,.17,.136],[.787,.21,.147],[.845,.184,.125],[.884,.115,.093]],12)
  p.loft(gold,[[.337,.278,.22,0,-.055],[.362,.269,.214,0,-.05]],12)
  p.loft(indigo,[[.327,.276,.216,0,-.056],[.338,.278,.219,0,-.055]],12)
  p.loft(sole,[[.56,.187,.151],[.632,.181,.147]],12)
  p.loft(leather,[[.57,.189,.154],[.622,.183,.15]],12)
  p.box(gold,[0,.595,.154],[.099,.065,.019])
  p.box(sole,[0,.596,.167],[.06,.036,.012])
  p.box(glint,[.012,.596,.174],[.047,.011,.009])
  for (const s of [-1,1]) {
    p.rod(blue,[s*.015,.659,.139],[s*.137,.841,.1],.036,.015,true)
    p.rod(gold,[s*.009,.651,.165],[s*.124,.818,.123],.007)
    p.rod(blue,[s*.018,.566,.145],[s*.082,.349,.158],.028,.014,true)
    p.rod(gold,[s*.018,.56,.159],[s*.079,.353,.17],.007)
    for (let j=0;j<2;j++) p.oval(gold,s*.097,.67+.075*j,.137,.016,.016,.012)
    p.oval(blue,s*.193,.81,0,.088,.046,.109,-s*.23)
    p.oval(gold,s*.192,.827,0,.088,.029,.109,-s*.23)
  }
  // The cutaway front leaves the knees free during the long stride.
  for (let i=0; i<p.positions.length; i+=3) {
    const y=p.positions[i+1], z=p.positions[i+2]
    if (y<.552 && z>-.065) {
      const u=Math.min(1,(.552-y)/.17)*Math.min(1,(z+.065)/.19)
      p.positions[i+1]+=.101*u
      p.positions[i+2]+=.024*u
    }
  }
  // Saddle bag, brass clasp and continuous baldrick over the left shoulder.
  for (const z of [1,-1]) {
    p.rod(saddle,[.139,.861,z*.099],[.054,.768,z*.155],.031,.014,true)
    p.rod(saddle,[.055,.77,z*.154],[-.119,.603,z*.13],.031,.015,true)
    p.rod(gold,[.025,.752,z*.177],[.042,.77,z*.177],.035,.008,true)
    p.oval(gold,-.092,.64,z*.156,.012,.012,.009)
  }
  p.box(sole,[-.136,.537,-.186],[.254,.213,.117],-.09,.28,-.09)
  p.box(saddle,[-.146,.545,-.212],[.246,.194,.116],-.09,.28,-.09)
  p.box(leather,[-.163,.586,-.254],[.251,.107,.062],-.07,.28,-.09)
  p.box(gold,[-.173,.548,-.286],[.079,.067,.022],-.08,.28,-.09)
  p.box(sole,[-.177,.549,-.299],[.044,.031,.012],-.08,.28,-.09)
  p.box(glint,[-.18,.55,-.306],[.012,.032,.009],-.08,.28,-.09)
  p.loft(wine,[[.807,.166,.148,0,.027],[.854,.236,.181],[.93,.217,.181]],12)
  p.oval(scarlet,0,.881,.006,.247,.087,.203,.115,12)
  p.oval(coral,.005,.915,.001,.24,.055,.204,-.069,12)
  p.oval(scarlet,-.143,.905,-.137,.097,.083,.083,.45)
  p.oval(gold,-.158,.852,.139,.038,.036,.024)
  p.oval(0x12d6cb,-.159,.857,.157,.021,.022,.012)
}

function head(p) {
  p.loft(skin,[[-.221,.049,.069,0,.065],[-.211,.125,.126,0,.053],
    [-.169,.195,.178,0,.039],[-.105,.234,.211,0,.03],
    [-.006,.244,.22,0,.022],[.112,.232,.204,0,.01],[.185,.164,.15]],16)
  for (const s of [-1,1]) {
    p.oval(skin,s*.232,-.088,.013,.051,.064,.039,s*.21)
    p.oval(rose,s*.251,-.089,.044,.023,.036,.012)
    p.oval(0xfa9871,s*.139,-.108,.205,.043,.017,.012,s*.16)
    p.rod(hair,[s*.06,.002,.243],[s*.135,.011,.212],.013)
    p.rod(ink,[s*.017,-.153,.226],[s*.05,-.144,.224],.006)
  }
  p.oval(ink,0,-.153,.222,.03,.008,.006)
  p.oval(0xffad78,0,-.104,.238,.025,.023,.022)
  p.oval(gold,.25,-.14,.038,.017,.029,.019)
  // Combed crown, alternating swept points around the nape, and a cowlick.
  p.loft(ink,[[-.203,.135,.082,0,-.118],[-.15,.223,.146,0,-.109],
    [.017,.3,.213,0,-.069],[.141,.286,.225,0,-.041],[.224,.186,.166,0,-.032],[.259,.054,.068]],14)
  for (let i=-3; i<=3; i++) {
    const a = i*.465, x=sin(a), z=-cos(a)
    p.lock(i%2 ? hair : ink,[.187*x,.053,.182*z-.028],[.29*x-.024,-.18+.03*cos(i*4),.262*z-.032],.092,.027)
    p.lock(i%2 ? chestnut : hair,[.12*x,.198,.128*z-.016],[.326*x+.043,-.008+.04*sin(i*5),.306*z-.035],.099,-.013)
  }
  for (const s of [-1,1]) {
    p.lock(hair,[.178*s,.124,.115],[.233*s,-.132,.137],.068,.01*s)
    p.lock(chestnut,[.136*s,.199,.052],[.334*s,.088,.019],.088)
    p.lock(hair,[.13*s,.141,.117],[.298*s,.011,.171],.069)
  }
  p.lock(chestnut,[-.045,.151,.111],[-.25,-.024,.19],.091)
  p.lock(hair,[.101,.17,.126],[-.062,-.035,.254],.074,.019)
  p.lock(chestnut,[.114,.145,.095],[.202,-.013,.217],.064)
  p.lock(hair,[.08,.157,-.025],[-.27,.214,-.091],.109,.017)
  p.lock(chestnut,[.12,.167,.087],[-.203,.238,.126],.091)
  p.lock(hair,[.029,.191,-.035],[.271,.256,-.109],.079)
  p.lock(chestnut,[.016,.211,-.041],[-.064,.342,-.116],.055,-.011)
  p.lock(0x84423a,[.045,.211,.056],[.15,.303,.027],.047,.01)
  // Brass goggles sit above the brow. Slightly canted lenses catch the sun.
  p.loft(leather,[[.043,.316,.304,0,-.021],[.103,.318,.308,0,-.021]],16)
  p.loft(saddle,[[.081,.318,.307,0,-.021],[.097,.321,.31,0,-.021]],16)
  p.rod(ochre,[-.049,.093,.269],[.049,.093,.269],.022)
  for (const s of [-1,1]) {
    p.box(gold,[.308*s,.071,.021],[.032,.078,.07],0,.12*s)
    const q = new T.Quaternion().setFromEuler(new T.Euler(PI*.36, .36*s, 0, 'YXZ'))
    const place = v([.112*s,.106,.226])
    const disc = (c,y0,y1,r0,r1) => p.loft(c,[[y0,r0,r0],[y1,r1,r1]],12,place,q)
    disc(sole,-.04,.028,.108,.114)
    disc(ochre,.025,.056,.107,.105)
    disc(gold,.055,.068,.107,.099)
    disc(ink,.068,.074,.082,.082)
    disc(0x167483,.074,.089,.074,.054)
    disc(0x35ccd0,.089,.093,.054,.041)
    p.oval(0xe9fff7,...v([-.024,.092,-.03]).applyQuaternion(q).add(place).toArray(),.027,.013,.014,-.42)
  }
}

function eyes(p) {
  for (const s of [-1,1]) {
    p.oval(ink,s*.101,0,.222,.035,.05,.018)
    p.oval(nut,s*.101,-.017,.234,.021,.023,.008)
    p.oval(0xfff6dc,s*.101-.007,.016,.241,.011,.014,.006)
  }
}

function upperArm(p) {
  p.loft(navy,[[-.196,.079,.082],[-.1,.085,.091],[.003,.084,.087],[.04,.052,.058]],9)
  p.loft(blue,[[-.16,.08,.086],[-.13,.084,.089]],9)
  p.loft(gold,[[-.138,.085,.09],[-.124,.086,.09]],9)
}

function forearm(p,s) {
  p.loft(navy,[[-.149,.078,.079],[-.025,.083,.084],[.043,.061,.061]],9)
  p.loft(gold,[[-.126,.089,.089],[-.103,.088,.088]],9)
  p.loft(linen,[[-.188,.084,.086],[-.176,.095,.093],[-.124,.091,.092]],9)
  p.loft(leather,[[-.212,.068,.068],[-.188,.075,.078]],8)
  p.oval(saddle,0,-.23,.006,.064,.069,.072)
  p.oval(skin,0,-.256,.013,.062,.046,.063)
  p.oval(skin,-s*.045,-.225,.048,.026,.04,.036)
  p.oval(gold,s*.064,-.212,.005,.012,.017,.023)
}

function thigh(p) {
  p.loft(dark,[[-.239,.081,.081],[-.186,.096,.095],[-.036,.099,.106],[.024,.075,.081]],10)
}

function shin(p,s) {
  p.loft(leather,[[-.184,.078,.078],[-.135,.084,.088],[-.055,.093,.094],[.009,.097,.103]],8,null,null,.4)
  p.loft(saddle,[[-.068,.102,.105],[-.013,.107,.11]],9)
  p.loft(sole,[[-.127,.094,.097],[-.09,.095,.103]],9)
  p.box(gold,[s*.093,-.11,.036],[.018,.047,.051])
}

function boot(p) {
  p.loft(sole,[[-.095,.094,.144,0,.04],[-.056,.097,.153,0,.043]],8,null,null,.4)
  p.loft(leather,[[-.058,.097,.151,0,.043],[-.006,.095,.142,0,.043],[.03,.084,.088],
    [.051,.071,.068]],8,null,null,.4)
  p.box(ochre,[0,-.042,.183],[.11,.023,.026])
}

function cog(p) {
  const n = 12
  for (let i=0; i<n; i++) {
    const a = 2*PI*i/n, b = a + PI/n
    p.box(gold,[.175*sin(a),.175*cos(a),0],[.103,.051,.058],0,0,-a)
    p.box(glint,[.208*sin(b),.208*cos(b),0],[.052,.059,.051],0,0,-b)
    if (i%2===0) p.box(gold,[.099*sin(a),.099*cos(a),0],[.03,.142,.033],0,0,-a)
  }
  p.rod(glint,[0,0,-.037],[0,0,.037],.072)
  p.rod(ochre,[0,0,-.041],[0,0,.041],.042)
}

// A cyan view-dependent rim keeps the echo silhouette distinct on the glass.
function echoMaterial(index) {
  return new T.ShaderMaterial({
    vertexColors: true, transparent: true, depthWrite: true,
    uniforms: {
      tint: {value: new T.Color([0,0x16f6ef,0x5fb5ff,0x4fffd3][index])},
      t: {value:0}
    },
    vertexShader: `
      varying vec3 N, paint;
      varying float height;
      void main() {
        vec4 p = modelViewMatrix * vec4(position,1.);
        N = normalMatrix * normal;
        paint = color;
        height = (modelMatrix * vec4(position,1.)).y;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec3 N, paint;
      varying float height;
      uniform vec3 tint;
      uniform float t;
      void main() {
        vec3 n = normalize(N);
        float rim = pow(1. - abs(n.z), 2.);
        float band = smoothstep(.88,1.,cos(37.*height-3.*t));
        float light = .18 + .31*max(0.,dot(n,vec3(-.46,.73,.5))) + .14*band;
        float accent = max(max(paint.r,paint.g),paint.b);
        vec3 c = tint*(light + accent*.62 + rim) + vec3(.64,.86,.87)*(rim + .38*accent);
        gl_FragColor = vec4(c,.57 + .31*rim + .12*accent);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

// Twin silk strips bend in three dimensions. Each segment has a thin rolled
// edge and a contrasting reverse face so the scarf reads when viewed end-on.
function makeSilk(parent, material) {
  const n = 13, w = 4, xyz = [], rgb = [], idx = []
  for (let tail=0;tail<2;tail++) {
    for (let i=0;i<=n;i++) {
      const k=xyz.length/3
      for (let j=0;j<w;j++) {
        xyz.push(0,0,0)
        const c = new T.Color(i===n-1 ? 0xff9a39 : j < 2 ? coral : tail ? wine : scarlet)
        rgb.push(c.r,c.g,c.b)
        const a = k+j, b = k+(j+1)%w
        if (i<n) idx.push(a,b,b+w,b+w,a+w,a)
      }
      if (i===n) idx.push(k,k+1,k+2,k,k+2,k+3)
    }
  }
  const g = new T.BufferGeometry()
  const pos = new T.Float32BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',pos)
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx)
  const mesh = new T.Mesh(g,material)
  mesh.frustumCulled = false
  parent.add(mesh)
  return (t,speed) => {
    let k=0
    for (let tail=0;tail<2;tail++) {
      for (let i=0;i<=n;i++) {
        const u = i/n, wave = 4.9*t-8*u+tail*.75
        const x = -.131-u*(.676-.273*speed-.138*tail)+.068*sin(wave)*u
        const y = .906 + u*(.045-.204*tail+.082*speed) + .072*sin(wave)*u + .077*sin(u*PI)
        const z = -.139 - u*(.336+.38*speed+.109*tail) + .072*u*cos(wave)
        const a = .23+.64*cos(wave*.74)
        const h = (tail ? .043 : .064)*(1+.17*sin(u*PI))
        for (let j=0;j<w;j++) {
          const f = j<2 ? h : -h, d = (j===1||j===2) ? .012 : -.012
          const twist = f*sin(a)+d*cos(a)
          pos.setXYZ(k++, x-twist*(.5+.4*speed),
            y+f*cos(a)-d*sin(a), z+twist*(.89-.3*speed))
        }
      }
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
  }
}

export function createWatchmaker(echoIndex = 0) {
  const root = new T.Group()
  root.name = echoIndex ? 'Echo '+echoIndex : 'Watchmaker'
  const material = echoIndex ? echoMaterial(echoIndex) :
    new T.MeshPhongMaterial({vertexColors:true, specular:0x39272a, shininess:19})
  function joint(parent, name, build, x=0,y=0,z=0) {
    if (!cache.has(name)) {
      const p = new Parts()
      build(p)
      cache.set(name,p.geometry())
    }
    const m = new T.Mesh(cache.get(name),material)
    m.name=name
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  const hips = new T.Group(), pivot = new T.Group()
  root.add(hips)
  hips.add(pivot)
  pivot.position.y=.46
  const body = joint(pivot,'coat',coat,0,-.46,0)
  const face = joint(body,'head',head,0,1.147,.014)
  const gaze = joint(face,'eyes',eyes,0,-.056)
  const gear = joint(body,'clockwork',cog,.067,.744,-.312)
  const cloth = makeSilk(body,material)
  const limbs = [-1,1].map(s => {
    const arm=joint(body,'sleeve',upperArm,s*.211,.798,0)
    const hand=joint(arm,'glove'+s,p=>forearm(p,s),0,-.175,0)
    const leg=joint(hips,'thigh',thigh,s*.104,.455,0)
    const calf=joint(leg,'shin'+s,p=>shin(p,s),0,-.202,0)
    const shoe=joint(calf,'boot',boot,0,-.158,0)
    return {s,arm,hand,leg,calf,shoe}
  })
  function animate({time=0,speed=0,phase=0,pulling=false,carrying=false,celebrating=false}) {
    const t = time+echoIndex*.47
    const breath = sin(2.85*t)
    const step = sin(phase)*speed
    const cheer = celebrating ? 1 : 0
    const work = pulling ? 1 : 0
    const bounce = cheer*.132*Math.max(0,sin(t*7.4))
    const crouch=.002+.014*work+.01*speed+.046*step*step
    hips.position.y = bounce - crouch
    pivot.rotation.set(.13*speed+.202*work+breath*.015,-step*.156,.044*step+.028*cheer*sin(7.4*t))
    body.position.y = -.46+.009*breath
    face.rotation.set(-.111 - speed*.04 + .04*breath - cheer*.15,
      step*.119+.086*sin(t*1.65)*(1-speed),.027*cos(1.57*t))
    const blink = (t+.18*sin(t*1.42))%3.7
    gaze.scale.y = Math.min(1,.065+Math.abs(blink-3.48)*11)
    gear.visible = carrying
    gear.rotation.z = .66*time
    for (const {s,arm,hand,leg,calf,shoe} of limbs) {
      const swing = s*step
      const lift = speed*Math.max(0,s*cos(phase))
      // Two-link inverse kinematics. Plant the sole during the support half
      // of each stride, and flex the ankle as the other foot swings through.
      const reach=.176*swing+s*.061*work, drop=.36-crouch-.106*lift*lift
      const knee = Math.acos(Math.min(1,(reach*reach+drop*drop-.202**2-.158**2)/(2*.202*.158)))
      const thighAngle = -Math.atan2(reach,drop)-Math.atan2(.158*sin(knee),.202+.158*cos(knee))
      leg.rotation.set(thighAngle,0,s*(.032+.046*work))
      calf.rotation.x=knee
      shoe.rotation.set(-thighAngle-knee+.31*lift,.092*s,0)
      if (celebrating) {
        arm.rotation.set(-2.49+.13*cos(7.4*t),0,s*(.59+.19*sin(t*7.4)))
        hand.rotation.x=-.19
      } else if (pulling) {
        arm.rotation.set(-1.462+.005*breath,-.211*s,-.14*s)
        hand.rotation.x=-.086
      } else {
        arm.rotation.set(.73*swing+.06+.05*breath,-.092*s,s*(.194+.07*speed))
        hand.rotation.x=-.24-.5*speed+.14*swing
      }
    }
    cloth(t,speed)
    if (echoIndex) material.uniforms.t.value=t
  }
  animate({})
  return {root,animate}
}
