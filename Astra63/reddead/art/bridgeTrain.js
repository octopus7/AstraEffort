import * as T from 'three'

// C & W no. 39. All dimensions in metres, +Z along the rails.
const tau = Math.PI * 2
const iron = 0x28272a, black = 0x201f21, brass = 0xd19b51, edge = 0x8a7c70
const red = 0x813427, wine = 0x572521, enamel = 0x314741, coal = 0x302e30
const box = new T.BoxGeometry(), cyl = new T.CylinderGeometry(1, 1, 1, 16)
const sphere = new T.SphereGeometry(1, 10, 7), nugget = new T.DodecahedronGeometry(1)
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1)
const qX = new T.Quaternion().setFromUnitVectors(Y, X)
const qZ = new T.Quaternion().setFromUnitVectors(Y, Z)
const v = (x,y,z) => new T.Vector3(x,y,z)

// Batch small details, including transformed normals, without creating a node per part.
class Forge {
  constructor() {
    this.v = []; this.n = []; this.c = []; this.i = []; this.alloy = []
  }
  add(g, at, size, color, rotation = new T.Quaternion()) {
    const m = new T.Matrix4().compose(at, rotation, size)
    const normals = new T.Matrix3().getNormalMatrix(m)
    const c = new T.Color(color), pt = new T.Vector3(), off = this.v.length / 3
    const {position, normal} = g.attributes
    for (let i=0;i<position.count;i++) {
      pt.fromBufferAttribute(position,i).applyMatrix4(m)
      this.v.push(pt.x,pt.y,pt.z)
      pt.fromBufferAttribute(normal,i).applyNormalMatrix(normals)
      this.n.push(pt.x,pt.y,pt.z)
      // Accumulated soot in the underframe and subtle oxide variation.
      const stain = Math.min(1, .79 + .072*position.getY(i) + .074*Math.sin(4.6*pt.x + 23.56*pt.z + 3.83*pt.y))
      this.c.push(c.r*(.2+.8*stain),c.g*stain,c.b*stain)
      const finish=color===brass||color===edge?1:color===iron||color===black?.61:color===enamel?.36:.085
      this.alloy.push(finish,c.r>2?1:color===0xcf9351?.095:0)
    }
    for (let i=0;i<(g.index?.count ?? position.count);i++) this.i.push(off + (g.index ? g.index.getX(i) : i))
  }
  box(x,y,z,w,h,d,c) { this.add(box,v(x,y,z),v(w,h,d),c) }
  drum(x,y,z,r,h,c,q) { this.add(cyl,v(x,y,z),v(r,h,r),c,q) }
  beam(a,b,w,h,c) {
    const dir = b.clone().sub(a)
    this.add(box,a.clone().lerp(b,.5),v(w,dir.length(),h),c,new T.Quaternion().setFromUnitVectors(Y,dir.normalize()))
  }
  pipe(a,b,r,c) {
    const dir=b.clone().sub(a)
    this.add(cyl,a.clone().lerp(b,.5),v(r,dir.length(),r),c,new T.Quaternion().setFromUnitVectors(Y,dir.normalize()))
  }
  cast(mat) {
    const g = new T.BufferGeometry()
    g.setAttribute('finish',new T.Float32BufferAttribute(this.alloy,2))
    for (const [k,a] of [['position',this.v],['normal',this.n],['color',this.c]]) {
      g.setAttribute(k, new T.Float32BufferAttribute(a,3))
    }
    g.setIndex(this.i)
    const m = new T.Mesh(g,mat)
    m.castShadow = true; m.receiveShadow = true
    return m
  }
}

// Hand-drawn brass railway lettering, cast into the same mesh as the sides.
function monogram(f,s) {
  const ink = 0xffdb8b
  function letter(...points) {
    for (let i=1; i<points.length;i++) {
      const p = ([x,y])=>v(s*1.319,1.995+y,-x*s)
      f.beam(p(points[i-1]),p(points[i]),.03,.068,ink)
    }
  }
  letter([-1.416,.326],[-1.788,.342],[-1.945,.156],[-1.945,-.156],[-1.788,-.342],[-1.416,-.326])
  letter([-1.416,.382],[-1.416,.169])
  letter([-1.416,-.382],[-1.416,-.169])
  letter([-.29,-.148],[-.279,-.211])
  letter([.238,.108],[.064,-.202],[-.102,-.213],[-.197,-.108],[-.179,-.039],[.06,.127],[.056,.214],[-.066,.234],[-.15,.158],[.194,-.222],[.295,-.222])
  letter([1.167,.338],[1.356,-.34],[1.615,.21],[1.818,-.34],[2.049,.338])
  for (const x of [1.167,2.049]) letter([x-.102,.34],[x+.102,.34])
  for (const sign of [-1,1]) {
    const a=sign*.39, b=sign*.974
    letter([a,.006],[b,.006])
    for (const k of [-1,1]) letter([a*1.4,.1*k],[b,.006])
  }
}

function bogie(f,z,r=.42) {
  f.drum(0,r,z,.13,2.14,iron,qX)
  for (const s of [-1,1]) {
    f.drum(s*.755,r,z,r,.16,edge,qX)
    f.drum(s*.79,r,z,r*.87,.135,black,qX)
    f.drum(s*.88,r,z,r*.56,.09,iron,qX)
    f.box(s*1.01,r+.14,z,.21,.45,.32,black)
    f.box(s*1.03,r,z,.23,.18,.2,edge)
  }
}

function drivingAxle(mat) {
  const f = new Forge()
  f.drum(0,0,0,.15,1.95,black,qX)
  for (const s of [-1,1]) {
    const torus = new T.TorusGeometry(.717,.062,6,32)
    f.add(torus,v(.77*s,0,0),v(1,1,1.4),edge,new T.Quaternion().setFromAxisAngle(Y,Math.PI/2))
    for (let i=0;i<9;i++) {
      f.add(box,v(.775*s,0,0),v(.08,1.412,.05),red,new T.Quaternion().setFromAxisAngle(X,tau*i/18))
    }
    f.drum(.815*s,0,0,.196,.15,red,qX)
    f.drum(.94*s,0,0,.125,.12,brass,qX)
    f.box(.86*s,.18,0,.102,.42,.17,red)
    f.drum(s*.963,.35,0,.092,.19,edge,qX)
  }
  return f.cast(mat)
}

function engine(mat) {
  const f = new Forge()
  f.box(0,1,-5.52,1.3,.36,8.94,black)
  f.box(0,.79,-10.26,.27,.19,.861,iron)
  f.box(0,1.254,-6.34,1.32,.426,5.958,black)
  for (const side of [-1,1]) {
    f.box(side*.664,.828,-8.62,.119,.242,2.54,iron)
    f.box(side*1.021,.647,-2.814,.105,.14,1.87,iron)
    f.box(side*1.087,1.746,-4.739,.363,.022,5.645,brass)
    for (const y of [.76,1.053]) f.box(side*.74,y,-8.64,.083,.052,2.53,edge)
  }
  f.box(0,1.37,-8.64,2.76,.2,2.78,iron)
  f.box(0,1.24,-1.51,2.63,.28,.34,red)
  // Fan-shaped pilot.
  for (const s of [-1,1]) {
    f.beam(v(0,.17,0),v(1.43*s,.17,-.74),.14,.16,red)
    f.beam(v(s*1.12,1.35,-1.7),v(s*1.12,1.91,-2.65),.053,.053,brass)
    for (let i=0;i<9;i++) {
      const k = (i+.55)/9
      f.beam(v(k*s*1.38,.18,-.736*k),v(k*s*1.29,1.12,-1.48),.067,.11,red)
    }
  }
  bogie(f,-2.12); bogie(f,-3.52)
  f.drum(0,2.26,-5.36,.84,5.26,enamel,qZ)
  f.drum(0,2.26,-2.82,.858,1.73,iron,qZ)
  for (const z of [-2,-3.66,-4.65,-5.84,-7.2]) f.drum(0,2.26,z,.87,.075,brass,qZ)
  for (const [z,r,c] of [[-1.93,.771,black],[-1.86,.581,edge],[-1.824,.54,iron],[-1.77,.178,brass]]) {
    f.drum(0,2.26,z,r,.086,c,qZ)
  }
  for (let i=0;i<16;i++) f.drum(.68*Math.sin(i*tau/16),2.26+.68*Math.cos(i*tau/16),-1.86,.042,.08,edge,qZ)
  // Flared diamond spark arrester.
  f.drum(0,3.55,-2.86,.246,1.22,iron)
  f.drum(0,3.12,-2.86,.346,.21,black)
  f.add(new T.CylinderGeometry(.642,.24,.692,20),v(0,4.02,-2.86),v(1,1,1),iron)
  f.add(new T.CylinderGeometry(.465,.642,.3,20),v(0,4.512,-2.86),v(1,1,1),black)
  f.drum(0,4.36,-2.86,.649,.045,brass)
  f.drum(0,4.68,-2.86,.491,.066,iron)
  for (const z of [-4.3,-6.42]) {
    f.drum(0,3.326,z,.373,.73,enamel)
    f.add(sphere,v(0,3.677,z),v(.398,.245,.398),brass)
    for (const y of [3.14,3.26,3.59,3.67]) f.drum(0,y,z,.41,.065,brass)
  }
  f.box(0,3.415,-2.104,.712,.675,.596,iron)
  f.drum(0,3.42,-1.805,.303,.104,brass,qZ)
  f.drum(0,3.42,-1.74,.243,.048,new T.Color(6,4.39,1.62),qZ)
  // Wood cab and wraparound metal eaves.
  f.box(0,2.13,-8.59,2.58,1.32,2.55,red)
  f.box(0,3.18,-8.6,2.42,1.04,2.36,0x241e1c)
  f.box(0,3.82,-8.59,2.63,.23,2.56,wine)
  f.box(0,4.024,-8.59,2.99,.18,3.12,iron)
  f.box(0,4.136,-8.59,2.53,.064,2.81,black)
  for (const s of [-1,1]) {
    f.box(1.027*s,1.788,-4.766,.475,.11,5.62,iron)
    f.drum(s*.914,2.317,-5.037,.035,5.08,brass,qZ)
    for (let i=0;i<7;i++) f.drum(.854*s,2.31,-2.56-.77*i,.041,.205,brass,qX)
    f.drum(s*.997,.887,-3.46,.321,.958,iron,qZ)
    for (const z of [-3.95,-3]) f.drum(s*.997,.887,z,.339,.07,brass,qZ)
    // Cylinder drains, a feed pipe with union nuts, and two rows of rivets.
    const elbow=[v(s*1.114,1.135,-3.237),v(s*1.114,1.51,-3.237),
      v(s*1.114,1.61,-3.334),v(s*1.114,1.61,-4.35),v(s*.961,1.61,-4.526),
      v(s*.961,1.61,-6.914),v(s*.961,1.912,-7.21),v(s*.961,2.089,-7.21)]
    for(let i=1;i<elbow.length;i++) f.pipe(elbow[i-1],elbow[i],.048,edge)
    for(const z of [-3.519,-4.145,-5.516,-6.174,-6.74])
      f.drum(s*(z< -4.4?.961:1.114),1.61,z,.065,.096,brass,qZ)
    f.drum(s*1.169,.624,-3.358,.048,.193,edge)
    f.drum(s*1.234,.564,-3.358,.054,.178,brass,qX)
    for(let i=0;i<22;i++){
      const z=-2.228-.225*i
      f.drum(s*1.264,1.792,z,.021,.024,edge,qX)
      const r=z< -3.68?.84:.858
      f.drum(s*r*.882,2.26+r*.472,z,.022,.034,edge,qX)
    }
    for(let i=0;i<10;i++){
      const a=tau*i/10
      f.drum(s*.997+.284*Math.cos(a),.887+.284*Math.sin(a),-2.952,.025,.04,edge,qZ)
    }
    f.box(.934*s,.71,-6,.2,.2,3.88,black)
    for (let k=0;k<9;k++) f.box(s*1.303,2.026,-9.762+k*.29,.036,1.098,.024,wine)
    for (const y of [1.6,2.589,2.728,3.769]) f.box(s*1.307,y,-8.59,.068,.044,2.608,brass)
    f.drum(1.33*s,2.078,-8.601,.424,.049,brass,qX)
    f.drum(1.359*s,2.078,-8.601,.368,.025,wine,qX)
    for (const k of [-1,1]) {
      for (const l of [-1,0,1]) f.box(s*1.377,2.078+l*.158,-8.601-k*s*.123,.029,.046,.149,0xffce7b)
      f.box(s*1.378,2.078,-8.601-s*(k*.123+.083),.029,.36,.04,0xffce7b)
    }
    f.box(s*1.378,2.149,-8.601-s*.049,.029,.179,.04,0xffce7b)
    for (const z of [-9.81,-8.87,-8.71,-7.45]) f.box(s*1.228,3.213,z,.135,1.002,.132,red)
    f.box(s*1.225,3.22,-7.976,.016,.743,.968,0x606e69)
    f.box(s*1.215,3.11,-9.226,.216,.332,.369,0x373331)
    f.add(sphere,v(s*1.29,3.428,-9.179),v(.14,.174,.132),0xa9744f)
    f.drum(s*1.29,3.556,-9.179,.237,.062,black)
    for (let k=0;k<3;k++) f.box(s*1.23,.454+.29*k,-9.829,.403,.063,.61,edge)
  }
  return f.cast(mat)
}

function wagon(mat,tender) {
  const f = new Forge(), half = tender ? 3 : 6.35
  f.box(0,1.005,0,2.772,.27,2*half,black)
  f.box(0,.79,0,.274,.185,2*half+.95,iron)
  for (const s of [-1,1]) {
    const z = s*(half-1.46)
    bogie(f,z-.696); bogie(f,z+.696)
    for (const t of [-1,1]) f.box(t*1.016,.62,z,.143,.168,2.05,iron)
  }
  if (tender) {
    f.box(0,1.946,0,2.59,1.721,5.956,enamel)
    f.box(0,2.82,0,2.674,.076,5.98,iron)
    for (const s of [-1,1]) {
      monogram(f,s)
      for (const y of [1.35,2.6]) f.box(1.302*s,y,0,.044,.035,5.74,brass)
      for (const z of [-2.869,2.869]) f.box(1.302*s,1.987,z,.046,1.245,.045,brass)
      for(let i=0;i<17;i++) for(const y of [1.208,2.717]) f.box(1.303*s,y,-2.753+i*.344,.047,.04,.04,edge)
    }
    for (let i=0;i<92;i++) {
      const z = Math.sin(i*7.1)*2.468, x = Math.cos(i*4.1)*.912
      f.add(nugget,v(x,3.241-.25*x*x-.048*z*z,z),v(.393,.193,.476),i%3 ? coal : black)
    }
  } else {
    const length = half*2-1.46
    f.box(0,2.556,0,2.629,2.794,length,wine)
    f.box(0,4.002,0,2.986,.176,half*2,iron)
    f.box(0,4.135,0,2.603,.138,half*2-.031,iron)
    f.box(0,4.311,0,1.442,.242,length,red)
    f.box(0,4.471,0,1.699,.103,length+.21,black)
    for (const s of [-1,1]) {
      f.box(0,2.423,s*(half-.7),.805,2.356,.093,red)
      f.box(0,3.019,s*(half-.641),.552,.683,.053,0x484c46)
      for (const t of [-1,1]) {
        for (let k=0;k<5;k++) f.box(t*(.497+k*.178),1.651,(half-.028)*s,.049,1.091,.05,iron)
        f.box(.878*t,2.218,(half-.028)*s,.905,.064,.057,brass)
      }
      for (const y of [1.357,2.191,3.53,3.855]) f.box(s*1.33,y,0,.054,.033,length,brass)
      for (let k=0;k<11;k++) {
        const z = k-5
        f.box(s*1.329,2.891,z,.074,1.117,.79,0xb27c42)
        f.box(s*1.379,2.91,z,.039,.986,.667,k%4===0?0xcf9351:0x404842)
        f.box(s*1.395,3.114,z,.041,.045,.703,brass)
        f.box(s*1.332,1.815,z,.063,.631,.792,red)
        f.box(s*.726,4.309,z,.043,.153,.785,0x44473f)
      }
    }
  }
  return f.cast(mat)
}

// Seeded billows in one draw, oriented in view space. Each puff remains
// at its emission point, drifting overhead after the engine has passed.
function exhaust() {
  const g = new T.BufferGeometry()
  const stack=70, jets=116, count=stack+jets
  const p = new T.BufferAttribute(new Float32Array(count*12),3).setUsage(T.DynamicDrawUsage)
  const uv=[], index=[], params = new T.BufferAttribute(new Float32Array(count*16),4).setUsage(T.DynamicDrawUsage)
  for (let i=0; i<count; i++) {
    const k=i*4
    uv.push(-1,-1,1,-1,1,1,-1,1)
    index.push(k,k+1,k+2,k,k+2,k+3)
  }
  g.setAttribute('position',p)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('life',params)
  g.setIndex(index)
  // Filterable noise keeps the cost per fragment low when looking up the
  // stack. Each emission has a fixed seed, even as it moves within the pool.
  const field=new Uint8Array(128*128*4)
  let seed=37559
  for(let i=0;i<field.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    field[i]=seed>>>24
  }
  const noise=new T.DataTexture(field,128,128)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.generateMipmaps=true
  noise.minFilter=T.LinearMipmapLinearFilter
  noise.magFilter=T.LinearFilter
  noise.needsUpdate=true
  const uniforms=T.UniformsUtils.clone(T.UniformsLib.fog)
  uniforms.swirl={value:noise}
  const mat = new T.ShaderMaterial({
    transparent:true, depthWrite:false, fog:true, uniforms,
    vertexShader:`
      attribute vec4 life;
      varying vec2 q;
      varying vec4 state;
      #include <fog_pars_vertex>
      void main(){
        vec4 mvPosition = modelViewMatrix * vec4(position,1.);
        mvPosition.xy += uv * life.x;
        gl_Position = projectionMatrix * mvPosition;
        float a=life.w*13.4+life.x*(life.w-.42);
        q=mat2(cos(a),sin(a),-sin(a),cos(a))*uv;
        state=life;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      varying vec2 q;
      varying vec4 state;
      uniform sampler2D swirl;
      #include <fog_pars_fragment>
      void main(){
        float r2=dot(q,q);
        if(r2>1.)discard;
        vec2 offset=state.w*vec2(.857,1.6)+state.x*vec2(.008,-.004);
        vec2 p=q*.027;
        vec2 billow=texture2D(swirl,p+offset).rg-.5;
        p+=.006*billow;
        float n=billow.r+.59*texture2D(swirl,2.34*p+offset).b+
                .3*texture2D(swirl,5.56*p+offset).a+.16*texture2D(swirl,10.17*p+offset).r-.525;
        float density=clamp(.78-1.05*r2+.46*n+.32*billow.g,0.,1.);
        float alpha=state.y*density*(1.-smoothstep(.58,.96,r2));
        vec3 color=vec3(1.,.957,.901)*state.z*(.88+.23*n+.42*r2);
        gl_FragColor = vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
  const root = new T.Mesh(g,mat)
  root.frustumCulled=false
  function update(t,railY) {
    for (let i=0;i<count;i++) {
      const steam=i>=stack, freq=steam?96:17
      const n=Math.floor(t*freq)-(steam?count-1-i:stack-1-i)
      const age=t-n/freq, z=-100+13*n/freq-(steam?3.358:2.86)
      const side=n%2?-1:1, w=Math.sin(n*2.465), j=Math.cos(n*4.759)
      const pulse=.5+.5*Math.cos(z/.779*2+side*1.57)
      const fade=Math.max(0,1-age*freq/(steam?jets:stack))
      const x=30+(steam?side*(1.261+age*(.903+.44*w)):.115*w+age*(.917+.284*j))
      const h=steam?.548+age*(.691+.457*j):4.679+age*(3.83+w*.67)
      const y=railY(Math.min(260,Math.max(-300,z)))+h
      const r=steam?.258+age*(.947+.253*w):.634+age*(1.16+.28*j)
      const a=steam?(.089+.191*pulse)*fade**2.1:(.83+.135*w)*fade**1.38
      const light=steam?.974:.012+.019*pulse+.026*age
      for (let k=4*i;k<4*i+4;k++) {
        p.setXYZ(k,x,y,z+age*(steam?5.66+.63*w:4.86+.56*j))
        params.setXYZW(k,r,a*Math.min(1,age*freq),light,.5+.5*Math.sin(n*153.131))
      }
    }
    p.needsUpdate=params.needsUpdate=true
  }
  return {root,update}
}

export function createTrain(scene,railY) {
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.612,metalness:.29})
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute vec2 finish; varying vec2 vFinish; varying vec3 vRest;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish;vRest=position;')
    s.fragmentShader='varying vec2 vFinish; varying vec3 vRest;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 here=vec2(vRest.z+vRest.x*.63,vRest.y);
        float stain=sin(26.*here.x+1.2*sin(here.y*5.))+sin(41.*here.x+here.y*2.)+.7*sin(93.*here.x);
        float streak=.065*stain+.081*sin(here.y*8.-sin(here.x*5.));
        diffuseColor.rgb*=1.+streak*(.74-.52*vFinish.x);
      `)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness+.091-.41*vFinish.x+.14*streak,.184,.85);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=.83*vFinish.x;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vFinish.y*2.18;')
  }
  const train=new T.Group()
  train.name='C & W 39'
  scene.add(train)
  const loco=engine(mat), tender=wagon(mat,true), passenger=wagon(mat,false)
  const units=[loco,tender,passenger,passenger.clone()]
  const centers=[-5,-13.47,-23.57,-37.02]
  const axles=[drivingAxle(mat)]
  axles.push(axles[0].clone())
  for (const [i,axle] of axles.entries()) {
    axle.position.set(0,.779,-4.88-1.973*i)
    loco.add(axle)
  }
  const linkage=new Forge()
  for (const s of [-1,1]) {
    linkage.box(1.039*s,0,-5.86,.077,.129,2.124,edge)
    linkage.box(1.127*s,0,-4.172,.067,.086,1.684,brass)
  }
  const rods=linkage.cast(mat)
  loco.add(rods)
  train.add(...units)
  const smoke=exhaust()
  train.add(smoke.root)
  function update(time,wet=0) {
    const front=-100+13*time
    train.visible=front<260
    if (!train.visible) return
    mat.roughness=.61-.26*wet
    for (let i=0;i<units.length;i++) {
      const z=front+centers[i], half=i===1?1.6:i===0?2.8:4.95
      const y0=railY(z-half), y1=railY(Math.min(260,z+half))
      const angle=Math.atan2(y0-y1,half*2)
      const pivot=i===0 ? 5 : 0
      const unit=units[i]
      unit.rotation.x=angle
      unit.position.set(30,(y0+y1)*.5-Math.sin(angle)*pivot+.013*Math.sin(time*18+i),z+pivot*Math.cos(angle))
    }
    const phi=front/.779
    for (const axle of axles) axle.rotation.x=phi
    rods.position.set(0,.779+.35*Math.cos(phi),.35*Math.sin(phi))
    smoke.update(time,railY)
  }
  update(0)
  return {update}
}
