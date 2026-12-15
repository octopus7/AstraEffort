import * as T from 'three'
import { seeded } from './land.js'
import { sunAxis } from './daylight.js'

const tau = Math.PI*2

// A hemispherical transport lookup, computed by art/sky-bake.mjs. Wind
// advances the projected layers at different rates; lighting stays tied
// to the sun even while the cloud cover rolls across it.
const cloudShader = `
uniform float weather, t, morning;
uniform vec3 sun;
uniform sampler2D transport;
varying vec3 ray;
vec2 polar(vec3 d) {
  return vec2(atan(d.z, d.x)*.15915494+.5, asin(clamp(d.y,.0,1.))*.63661977);
}
void main() {
  vec3 d = normalize(ray);
  float h = max(d.y,.0), alignment = max(dot(d,sun),0.);
  float a = length(d-sun);
  vec3 noon = mix(vec3(1.16,.682,.34),vec3(.83,.816,.68),morning);
  vec3 zenith = mix(vec3(.026,.125,.251),vec3(.048,.17,.33),morning);
  vec3 sky = mix(zenith,noon,exp(-h*9.8)) + vec3(.045,.135,.162)*exp(-h*2.);
  float shaft = .243/(.21+6.*a*a);
  sky += vec3(1.0,.59,.214)*shaft;
  // Low sun with a forward-scattering aureole.
  float disc = 1.-smoothstep(.011,.0135,a);
  sky += vec3(1.,.674,.235)*(.009/(.0015+a*a) + 34.*disc);
  vec2 drift = vec2(.143*sin(t*.012),.071*sin(t*.009)) + cameraPosition.xz*.00029;
  vec2 cloudUV = polar(normalize(d+vec3(drift.x,.0,drift.y)*h));
  cloudUV.x += t*.00029;
  vec2 clouds = textureLod(transport,cloudUV,0.).rg;
  float veil = textureLod(transport,polar(d)+vec2(-t*.00013,0.),.6).b;
  sky += vec3(.41,.365,.29)*veil*(.41+shaft);
  float fog = exp(-h*9.);
  float cloud = smoothstep(.02,.975,clouds.r);
  float direct = min(cloud,clouds.g);
  vec3 shade = mix(vec3(.115,.129,.152),vec3(.41,.322,.275),fog);
  shade += vec3(.12,.075,.048)*alignment;
  vec3 rim = vec3(1.35,.842,.369)*(.81+shaft*1.32);
  sky = mix(sky,shade,cloud*.981) + rim*direct;
  sky += vec3(1.,.737,.411)*(.031/(.012+a*a)+21.*disc)*exp(-cloud*3.2);
  sky += vec3(.70,.438,.172)*max(.0,clouds.r-cloud)*shaft;
  // Rain fronts draw over the clear sky in the same air mass.
  float front = textureLod(transport,polar(d)+vec2(.336-t*.00067,.04),.33).r;
  vec3 overcast = mix(vec3(.108,.134,.183),vec3(.523,.553,.57),exp(-h*3.4));
  overcast += vec3(.149,.172,.199)*(direct-.79*cloud+.63*veil-.73*front+.94*alignment);
  overcast += vec3(.31,.36,.42)*pow(alignment,12.)*(1.-.76*cloud);
  overcast=max(vec3(.054,.073,.094),overcast);
  sky = mix(sky,overcast,smoothstep(-.03,1.,weather + .13*front*(1.-weather)*weather));
  sky = mix(sky,mix(noon,vec3(.502,.541,.57),weather),fog*.72);
  gl_FragColor=vec4(sky,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

function addSky(scene, uniforms) {
  const shader = new T.ShaderMaterial({
    uniforms, side:T.BackSide, depthWrite:false,
    vertexShader:`
    varying vec3 ray;
    void main() {
      ray = position;
      vec4 projected = projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position = projected.xyww;
    }`, fragmentShader:cloudShader,
  })
  const box = new T.Mesh(new T.BoxGeometry(2,2,2),shader)
  box.name = 'Prairie squall'
  box.frustumCulled = false
  box.renderOrder = 999
  scene.add(box)
}

// Angular ridge splines and weathered towers share one indexed mesh. The
// three ranges move independently under parallax as you ride across the valley.
function escarpments() {
  const rng = seeded(87109)
  const values = Float32Array.from({length:4096},()=>rng()*2-1)
  function n(x) {
    const j = Math.floor(x), f=x-j
    return values[j&4095]+(values[(j+1)&4095]-values[j&4095])*f*f*(3-2*f)
  }
  function fbm(x,y) {
    let value=0
    for (let i=0;i<5;i++){
      const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
      const k=a+47*b
      value+=((values[k&4095]*(1-u)+values[(k+1)&4095]*u)*(1-v)
       +(values[(k+47)&4095]*(1-u)+values[(k+48)&4095]*u)*v)*(.55**i)
      const tx=x*1.72+y*1.12
      y=y*1.72-x*1.12
      x=tx
    }
    return value
  }
  const pos=[], faces=[], erosion=[]
  function strip(count,rows,vertex) {
    const start = pos.length/3
    for (let i=0;i<count;i++) {
      const u=i/count
      // Continuous multi-scale radial weathering, periodic at the seam.
      const noise=(freq,off=0)=>n((u*freq)%freq+off)*(1-u) + n(u*freq-freq+off)*u
      const column = vertex(tau*u,noise)
      for(let j=0;j<=rows;j++){
        const [x,y,z,mask]=column(j/rows,j)
        pos.push(x,y,z)
        erosion.push(mask)
        if (j===rows) continue
        const a=start+i*(rows+1)+j,b=start+((i+1)%count)*(rows+1)+j
        faces.push(a,a+1,b,b,a+1,b+1)
      }
    }
  }
  for(let layer=0;layer<3;layer++) {
    const rx=[255,473,817][layer],rz=[350,550,806][layer]
    const rows=[7,8,5][layer]
    strip([950,975,845][layer], rows, (theta,noise)=>{
      const c=Math.cos(theta),s=Math.sin(theta)
      const radius=(Math.abs(c/rx)**6 + Math.abs(s/rz)**6)**(-1/6)
      const k=layer*390
      const cut = noise(64,k)+.54*noise(139,k)+.22*noise(330,k)
      const macro = noise(13,k)+.45*noise(28,k)+.31*cut
      const ridge = [53,88,157][layer] * (1+.49*macro+.085*noise(251,k)+.029*noise(512,k))
      const edge = 26*noise(17,k)+18*cut+5*noise(236,k)
      const top = Math.max(27,ridge)
      return (f,j)=>{
        const r=radius + edge*.33 + f*(145+layer*98)
        const soil=fbm(c*r*.039,s*r*.039)
        const y=-15+(top+15)*f+soil*(5+layer*2)+4*noise(317,k+j)
        return [r*c,y,r*s,layer===0?-.5:layer===1?.1:-1.]
      }
    })
  }
  function mesa(x,z,rx,rz,height,phase) {
    strip(rx>30?128:57,14,(theta,noise)=>{
      const a=Math.cos(theta), b=Math.sin(theta)
      const c=Math.sign(a)*Math.pow(Math.abs(a),.72)
      const s=Math.sign(b)*Math.pow(Math.abs(b),.72)
      const gully = .11*noise(9,phase)+.103*noise(21,phase)+.045*noise(39,phase)
      const top = height + 6*noise(6,phase)+4*noise(31,phase)+1.2*noise(69,phase)
      const pinch = Math.max(.0,-noise(15,phase)-.31)
      return (h,j)=>{
        const y=(top+11)*h-11
        const bench = y/height
        const talus = Math.max(0,.67-bench)
        const outer = 1+talus*talus*2.4+(1-bench)*.19-.43*pinch+
         gully+ .061*n(y*.13+phase)+.037*n(y*.49)+.049*noise(44,j)
        const r=outer*(j===14?.93:1)
        return [x+rx*r*c, y, z+rz*r*s, .85+gully-.55*pinch]
      }
    })
  }
  // A twin-butted gap towards the east. The sun sits just above the pass.
  const monuments=[
    [362,-375,71,38,122],[352,-322,26,20,111],[357,-295,11,13,129],
    [317,-366,16,30,95],[326,-309,23,32,86],[327,-286,9,23,79],
    [402,-188,17,11,92],[416,-137,45,28,111],[403,-98,34,14,91],
    [384,-121,26,27,91],[395,-164,17,19,81],[378,-174,9,14,73],
    [427,85,55,41,102],[427,138,17,20,75],[415,247,28,22,84],
    [216,481,77,41,105],[156,467,24,25,119],[-119,484,63,48,85],
    [-308,410,31,22,125],[-399,150,58,32,104],[-389,90,12,16,101],
    [-390,-201,41,69,79],[-379,-277,11,14,102],[-349,-381,41,15,92],
    [-164,-479,48,44,96],[-89,-456,15,18,110],[129,-510,51,38,98],
  ]
  monuments.forEach((m,i)=>mesa(...m,i*117))
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('rock',new T.Float32BufferAttribute(erosion,1))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

function stoneShader(uniforms) {
  return new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`
      attribute float rock;
      varying vec3 p, norm;
      varying float cliff;
      void main() {
        p=position;
        norm=normal;
        cliff=rock;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float weather, t;
      uniform vec3 sun;
      uniform sampler2D transport, rockNoise;
      varying vec3 p, norm;
      varying float cliff;
      void main(){
        vec3 toEye = cameraPosition-p;
        float dist = length(toEye);
        vec3 eye = toEye/dist;
        vec3 N = normalize(norm);
        N *= sign(dot(N,eye));
        vec3 face = normalize(cross(dFdx(p),dFdy(p)));
        vec2 uv = vec2(p.x*.84+p.z*.67,p.y);
        vec3 rough=texture2D(rockNoise,p.xz*.005+p.y*.008).rgb;
        float fissure = texture2D(rockNoise,uv*vec2(.0012,.00027)).g;
        float grain = texture2D(rockNoise,uv*vec2(.0064,.0041)).g;
        N = normalize(mix(N,face,.42)+(rough-.5)*.96);
        float strata = (p.y+p.x*.028+p.z*.019+fissure*.79+grain*.37);
        float bands = .56+.088*sin(strata*1.13)+.046*sin(strata*2.92)
                    +.14*sin(strata*.32)+.14*grain;
        float upward = smoothstep(.34,.9,N.y);
        float terracotta = smoothstep(-.43,.45,cliff);
        vec3 shade = mix(vec3(.037,.044,.061),vec3(.131,.054,.038),terracotta);
        vec3 light = mix(vec3(.177,.145,.087),vec3(.72,.248,.085),terracotta);
        light = mix(light,vec3(.16,.135,.064),upward*.77);
        float exposure = smoothstep(-.15,.9,dot(N,sun))*(1.-weather*.73);
        vec3 stone = mix(shade,light,exposure);
        float rim = .38*pow(1.-abs(dot(N,eye)),3.)*smoothstep(-.22,.2,dot(sun,N));
        stone += vec3(.91,.49,.15)*rim*(1.-weather);
        stone *= (.58+bands*.71+cliff*.14-fissure*.72+.35*grain);
        stone *= smoothstep(.17,.62,fissure)*.32+.68;
        stone *= .61+.52*smoothstep(.24,.75,texture2D(rockNoise,uv*vec2(.00052,.00011)).r);
        float shadow = texture2D(transport,p.xz*.00047+vec2(t*.00072,.52)).r;
        stone *= (1.-shadow*.25);
        float toward = pow(max(dot(-eye,sun),0.),3.);
        vec3 air = mix(vec3(.24,.253,.284),vec3(.748,.48,.284),toward);
        air = mix(air,vec3(.314,.373,.418),weather);
        float scatter = (.00088+.00119*weather+.00013*toward);
        float trans = exp(-max(0.,dist-110.)*scatter);
        trans *= mix(.8,1.,smoothstep(24.,101.,p.y));
        stone = mix(air,stone,trans);
        gl_FragColor = vec4(stone,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

function grainTexture() {
  const rng=seeded(10543)
  const grid=new Uint8Array(256*256*4)
  for (let i=0;i<grid.length;i++) grid[i]=rng()*255
  const map=new T.DataTexture(grid,256,256,T.RGBAFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// A loose flock. Each wing has a separate elbow and tip with a delayed beat.
function swallows(scene) {
  const rng=seeded(7009)
  const birds=Array.from({length:12},()=>[rng()*18-9,rng()*6-3,rng()*21-10,rng()*tau])
  const indices=[]
  birds.forEach((_,i)=>{
    const k=i*12
    for(const a of [k,k+6]) indices.push(a,a+1,a+2,a+1,a+3,a+2,a+2,a+3,a+4,a,a+5,a+1)
  })
  const geo = new T.BufferGeometry()
  const vertices = new T.Float32BufferAttribute(new Float32Array(birds.length*12*3),3)
  vertices.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',vertices)
  geo.setIndex(indices)
  const swarm = new T.Mesh(geo,new T.MeshBasicMaterial({color:0x372728,side:T.DoubleSide}))
  swarm.frustumCulled=false
  swarm.name='Reed swallows'
  scene.add(swarm)
  return (t,wet)=>{
    const a=t*.117-.83, c=Math.cos(a),s=Math.sin(a)
    swarm.position.set(c*63,21+3*Math.sin(.6*a)-18*wet,s*49)
    swarm.rotation.y = -a
    swarm.visible=wet<.98
    if (!swarm.visible) return
    let i=0
    for (const [x,y,z,q] of birds) {
      const flap=t*21+q, h=Math.max(0,Math.sin(t*1.7+q))
      const mid=.068*Math.sin(flap)*h+.057, tip=.24*Math.sin(flap-1.)*h+.022
      const v=y+Math.cos(a*3+q)
      for(const f of [-1,1]){
        vertices.setXYZ(i++,x,v,z+.175)
        vertices.setXYZ(i++,x+f*.036,v,z-.069)
        vertices.setXYZ(i++,x+f*.19,v+mid,z+.135)
        vertices.setXYZ(i++,x+f*.21,v+mid,z+.018)
        vertices.setXYZ(i++,x+f*.448,v+tip,z-.107)
        vertices.setXYZ(i++,x+f*.061,v-.013,z-.264)
      }
    }
    vertices.needsUpdate=true
  }
}

export function createSky(scene) {
  const uniforms = {
    weather:{value:0}, t:{value:0}, morning:{value:0},
    sun:{value:sunAxis},
    transport:{value:null},rockNoise:{value:grainTexture()},
  }
  const ready = new T.TextureLoader().loadAsync('./sky.webp').then(map=>{
    map.wrapS = map.wrapT = T.RepeatWrapping
    uniforms.transport.value=map
  })
  addSky(scene,uniforms)
  const ridges = new T.Mesh(escarpments(),stoneShader(uniforms))
  ridges.name='Twin Buttes'
  scene.add(ridges)
  const flock = swallows(scene)
  return {
    ready,cloud:uniforms.transport,
    update(dt,{time,wet,ending}) {
      uniforms.weather.value=wet
      uniforms.t.value=time
      uniforms.morning.value=ending ? 1 : 0
      flock(time,wet)
    }
  }
}
