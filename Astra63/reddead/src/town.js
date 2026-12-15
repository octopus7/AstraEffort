import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// art/town.py writes rigid Blender parts as packed quad soup: signed XYZ, UV, sRGB.
// Three preserves the separate pivots of the waterwheel, canvas shade and cloth.
const linear = Float32Array.from({length:256}, (_,i) => new THREE.Color(i/255,i/255,i/255).convertSRGBToLinear().r)
async function loadJoinery() {
  const response=await fetch('./models/town.bin')
  if(!response.ok) throw new Error('Town mesh failed to load ('+response.status+')')
  const stream = new DecompressionStream('gzip')
  const data = await new Response(response.body.pipeThrough(stream)).arrayBuffer()
  const size = new DataView(data).getUint32(0,true)
  const {meshes, blocks} = JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)))
  let at=4+size
  return {blocks, parts:meshes.map(([name,kind,n,pose,origin,scale])=>{
    const p=new Int16Array(data,at,n*3); at+=6*n
    const uv=new Int16Array(data,at,n*2); at+=4*n
    const rgb=new Uint8Array(data,at,n*3); at+=3*n
    const points=Float32Array.from(p,(q,i)=>q*scale+origin[i%3])
    const texcoords=Float32Array.from(uv,f=>f/2048)
    const color=Float32Array.from(rgb,q=>linear[q])
    const indices=new (n>65535?Uint32Array:Uint16Array)(n*1.5)
    for(let i=0,j=0;i<n;i+=4) {
      indices[j++]=i; indices[j++]=i+1; indices[j++]=i+2
      indices[j++]=i+2; indices[j++]=i+3; indices[j++]=i
    }
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.BufferAttribute(points,3))
    geometry.setAttribute('uv',new THREE.BufferAttribute(texcoords,2))
    geometry.setAttribute('color',new THREE.BufferAttribute(color,3))
    if(kind==='timber'){
      // Every group of four vertices belongs to one physical face. Keep the
      // dimensions in half millimetres so the bevel and nails do not stretch.
      const size=new Uint16Array(n*2)
      for(let i=0;i<n;i+=4){
        const j=i*3
        const span=k=>Math.min(65535,Math.round(2000*Math.hypot(
          points[j+k]-points[j],points[j+k+1]-points[j+1],points[j+k+2]-points[j+2])))
        const a=span(3),b=span(9)
        for(let k=i;k<i+4;k++){size[k*2]=a;size[k*2+1]=b}
      }
      geometry.setAttribute('boardSize',new THREE.Uint16BufferAttribute(size,2))
    }
    geometry.setIndex(new THREE.BufferAttribute(indices,1))
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
    return {name,kind,pose,geometry}
  })}
}

function spillway(group) {
  // Thin local sheet downstream of the raised wooden race. Its open edge
  // breaks into ripples and spray at the wheel. Shader time is game time.
  const cascade = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 6.52, 32, 12),
    new THREE.ShaderMaterial({
      transparent:true, side:THREE.DoubleSide, depthWrite:false,
      uniforms:{clock:{value:0}, rain:{value:0}},
      vertexShader:'varying vec2 v; uniform float clock; void main(){ v=uv; vec3 p=position; p.z+=sin(uv.x*58.+clock)*.06+(1.-uv.y)*.87; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader:'varying vec2 v; uniform float clock; uniform float rain; void main(){ float k=sin(v.x*143.+v.y*5.)+cos(v.x*87.+v.y*21.+clock*19.)+sin(v.x*34.); float a=smoothstep(-1.73,1.96,k); vec3 c=mix(vec3(.1,.19,.17),vec3(.7,.79,.72),a); gl_FragColor=vec4(c,(.08+.46*a+.2*rain)*smoothstep(.0,.1,v.y));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
    }))
  cascade.position.set(-16.079,5.42,-185.49)
  cascade.renderOrder=1
  group.add(cascade)
  return cascade.material.uniforms
}

function foundations(group,blocks) {
  // Soft contact shadows below the buildings and boardwalks help preserve
  // grounding when the cascaded sun shadow coverage ends.
  const v=[],opacity=[]
  for(const [x,z,r,b] of blocks){
    if(r-x<5 || b-z<5) continue
    const inner=[[x,z],[x,b],[r,b],[r,z]],outer=[[x-2.94,z-2.94],[x-2.94,b+2.94],[r+2.94,b+2.94],[r+2.94,z-2.94]]
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      for(const [a,d] of [inner[i],outer[i],inner[j],outer[i],outer[j],inner[j]])v.push(a,2.02,d)
      opacity.push(.49,0,.49,0,0,.49)
    }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3))
  geo.setAttribute('strength',new THREE.Float32BufferAttribute(opacity,1))
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'attribute float strength; varying float a;void main(){ a=strength; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'varying float a;void main(){ gl_FragColor=vec4(.038,.019,.008,a); }'})
  const shade=new THREE.Mesh(geo,material)
  group.add(shade)
}

// Small narrative details use the same sign sheet as the buildings.
// Accumulate world-space quads so each set costs one draw per material.
function details(root,atlas){
  const art={p:[],uv:[]},pigment={p:[],c:[]}
  const col=new THREE.Color()
  function quad(origin,w,h,color,cell=-1){
    const batch=cell<0?pigment:art
    const u=(cell%4)/4,v=1-(cell>>2)/8
    if(cell<0)col.setHex(color)
    for(const [s,t] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
      for(let k=0;k<3;k++)batch.p.push(origin[k]+w[k]*(s-.5)+h[k]*(t-.5))
      if(cell<0)batch.c.push(col.r,col.g,col.b)
      else batch.uv.push(u+.002+s*.246,v-.123+t*.121)
    }
  }
  function block(x,y,z,w,h,d,c){
    for(const a of [-1,1]){
      quad([x+a*w/2,y,z],[0,0,-a*d],[0,h,0],c)
      quad([x,y+a*h/2,z],[w,0,0],[0,0,-a*d],c)
      quad([x,y,z+a*d/2],[a*w,0,0],[0,h,0],c)
    }
  }
  function flush(){
    for(const [batch,kind,size] of [[art,'uv',2],[pigment,'color',3]]){
      if(!batch.p.length)continue
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(batch.p,3))
      g.setAttribute(kind,new THREE.Float32BufferAttribute(batch[kind==='uv'?'uv':'c'],size))
      g.computeVertexNormals()
      const m=new THREE.MeshStandardMaterial(kind==='uv'?{map:atlas,side:THREE.DoubleSide,roughness:.91}:{vertexColors:true,side:THREE.DoubleSide,roughness:.8})
      const mesh=new THREE.Mesh(g,m)
      mesh.receiveShadow=true
      root.add(mesh)
    }
  }
  return {quad,block,flush}
}

function townLife(town,mill,atlas){
  let seed=43
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const {quad,block,flush}=details(town,atlas)
  // Open timber belfry above the gate, a silhouette visible from both return paths.
  for(const s of [-1,1]){
    block(1.101*s,9.211,93,.211,2.326,.362,0x714e34)
    block(1.101*s,8.366,93,.282,.446,.419,0x54351f)
    block(1.101*s,10.181,93,.329,.175,.49,0xb17a41)
    quad([.82*s,10.716,93],[1.676*s,-.93,0],[0,0,1.912],0x5f3d28)
    for(const dz of [-.92,.92]){
      quad([.829*s,10.686,93+dz],[1.867*s,-1.048,0],[0,.164,0],0x8a5f3b)
      quad([.814*s,9.972,93+dz*.183],[.762*s,-.648,0],[0,.158,0],0x966e45)
    }
  }
  block(0,11.183,93,.116,.133,2.142,0x564026)
  block(0,10.306,93,2.679,.194,.405,0x563921)
  block(0,10.012,93,.152,.537,.137,0x46382a)
  block(0,8.906,93,.089,.968,.086,0x2e2118)
  const bellProfile=[[.63,.039],[.746,.023],[.799,.091],[.699,.157],[.623,.195],[.477,.46],[.389,.913],[.379,1.127],[.372,1.19],[.301,1.263],[.083,1.327],[.006,1.327],[.006,1.235],[.294,1.141],[.338,.866],[.417,.462],[.56,.172],[.63,.039]]
  const bronze=new THREE.MeshStandardMaterial({color:0xb38b4f,metalness:.31,roughness:.46})
  const bell=new THREE.Mesh(new THREE.LatheGeometry(bellProfile.map(p=>new THREE.Vector2(...p)),22),bronze)
  bell.position.set(0,8.646,93)
  bell.castShadow=true
  const clapper=new THREE.Mesh(new THREE.SphereGeometry(.117,10,8),bronze)
  clapper.position.set(0,8.49,93)
  town.add(bell,clapper)
  // Broadside advertisements face walkers coming down either side of the street.
  for(const [s,z,id] of [[1,103.73,24],[-1,107.99,25],[1,118.305,27],[-1,131.20,26],[1,134.91,26],[-1,140.81,25],[-1,151.19,24],[1,164.84,27]]){
    const x=s*6.655
    block(x,3.44,z,.095,.978,.63,0x503523)
    quad([x-.053*s,3.44,z],[0,.014,s*.55],[0,.89,-.022],0,id)
  }
  // Hitching ropes draped over the rails, water trough hay and wood shavings.
  for(const [s,z] of [[-1,106],[-1,120],[1,120],[-1,146]]){
    for(let j=0;j<3;j++)for(let i=0;i<20;i++){
      const a=i*Math.PI/10,b=(i+1)*Math.PI/10
      const r=.122+j*.017
      const mid=(a+b)/2
      quad([s*5.73,2.69+.377*Math.cos(mid),z+3.2+r*Math.sin(mid)],
        [0,.377*(Math.cos(b)-Math.cos(a)),r*(Math.sin(b)-Math.sin(a))],
        [0,.025*Math.cos(mid),.025*Math.sin(mid)],0xa1784a)
    }
  }
  for(const s of [-1,1]){
    for(let k=0;k<29;k++){
      const z=96+rand()*77,x=s*(4.2+rand()*2.4)
      for(let j=0;j<24;j++){
        const a=rand()*6.283,length=.09+rand()*.22
        quad([x+rand()*.81-.4,2.036+rand()*.011,z+rand()*1.45-.7],
          [length*Math.sin(a),.013,length*Math.cos(a)],[.022*Math.cos(a),.006,-.022*Math.sin(a)],
          [0x896037,0xd1a868,0xa57946,0xb98b49,0x694321][j%5])
      }
    }
  }
  // Laundry and brush-boxes on the saloon and hotel verandas.
  const linen=[0xc19265,0x6c6256,0x975139,0xc9bda5,0x4e6669,0x996147]
  for(const [s,z0] of [[-1,133.3],[1,133]]){
    const x=6.595*s
    for(let i=0;i<6;i++){
      const z=z0+1+i*.745
      const depth=.54+rand()*.38
      quad([x,6.27-depth*.5,z],[.007,.024,.6],[.125*s,-depth,.045],linen[(i+2*s+6)%6])
      block(x,6.265,z,.22,.041,.603,linen[(i+2*s+6)%6])
    }
    for(const z of [z0-1,z0-3.89]){
      block(x,5.376,z,.41,.312,1.58,0x704831)
      block(x,5.528,z,.454,.056,1.613,0x915639)
      for(let j=0;j<51;j++){
        const dz=z+rand()*1.39-.7,dx=x+rand()*.35-.17
        const h=.09+rand()*.26
        quad([dx,5.55+h/2,dz],[0,.015,.089],[rand()*.31-.15,h,rand()*.36-.18],j%2?0x50632c:0x687636)
        if(j%3===0)quad([dx,5.55+h,dz],[0,.012,.085],[.05,.082,0],j%2?0xde4f25:0xd79132)
      }
    }
  }
  // Small pennants under the Livery's roof give the entryway a one-off silhouette.
  for(let k=0;k<19;k++){
    const a=k/18
    const dz=102.079+7.84*a
    const y=4.973-.317*Math.sin(a*6.283)**2
    quad([6.43,y,dz],[0,0,.48],[0,.021,0],0x8d7752)
    quad([6.43,y-.102,dz],[-.084,-.204,.137],[0,.003,-.188],[0xa03b24,0xe1bc76,0x506865][k%3])
  }
  // Posters appear on telegraph poles as well as walls.
  for(const side of [-1,1])for(let i=0;i<4;i++)
    quad([side*5.75,3.43,96+15.97*i],[0,.01,side*.288],[0,.445,-.02],0,24+(i+(side+1))%4)
  flush()

  const print=new THREE.Group(), law=new THREE.Group()
  town.add(print,law)
  for(const [grp,id] of [[print,28],[law,29]]){
    const kit=details(grp,atlas)
    kit.quad([6.479,4.638,146],[0,0,4.18],[0,.84,0],0,id)
    for(const j of [-1,1])kit.block(6.465,4.638,146+j*2.092,.066,.861,.053,0x725540)
    if(grp===print){
      // Still-warm editions stacked on the crates, a few blown across the boardwalk.
      for(const [x,y,z] of [[8.19,3.526,141.447],[7.94,2.817,142.032],[7.128,2.101,148.366]]){
        for(let k=0;k<7;k++){
          kit.block(x+.039*rand(),y+.041*k,z,.505,.04,.369,k%2===0?0xd6bc91:0x94775c)
        }
        kit.quad([x,y+.271,z],[0,0,.355],[.499,0,0],0,14)
        kit.block(x,y+.279,z,.505,.009,.023,0x633f25)
      }
      for(let i=0;i<9;i++){
        const a=rand()*6.28
        const x=4+rand()*4.1
        kit.quad([x,x<6.63?2.049:2.12,142+rand()*9],[.335*Math.cos(a),.013,.335*Math.sin(a)],[.468*Math.sin(a),.017,-.468*Math.cos(a)],0,14)
      }
    }else{
      // Secured shutters read from the road, even when a horse obscures the door.
      for(const s of [-1,1])for(const j of [-1,1]){
        kit.quad([8.689,3.647,146+s*3.54],[0,j*1.148,2.86],[0,.157,0],0x84563a)
      }
    }
    kit.flush()
  }

  const field=details(mill,atlas)
  // A narrow slit of firelight, boarded-up far window and the printer's travel bag.
  for(const j of [0,1,2,3])field.block(-5.80+.078*j,3.703,-179.977,.024,3.341,.041,j%2?0xa56531:0x694636)
  field.quad([-10.48,6.633,-179.645],[2.53,.895,0],[0,.166,0],0x63402b)
  field.block(-4.26,2.195,-174.61,.547,.387,.306,0x82442c)
  for(const s of [-1,1])field.block(-4.26+s*.17,2.195,-174.609,.048,.42,.342,0x462c22)
  field.block(-4.26,2.397,-174.609,.548,.091,.369,0x96553a)
  field.block(-4.213,2.448,-174.598,.351,.013,.262,0xd5c08c)
  field.quad([-4.21,2.459,-174.601],[.265,0,.03],[.015,0,-.195],0,13)
  for(const y of [2.082,2.476]){
    field.block(-3.825,y,-174.46,.292,.087,.291,0x433224)
    for(const s of [-1,1])field.block(-3.825+.124*s,2.279,-174.46,.026,.391,.038,0x704522)
  }
  field.block(-3.825,2.56,-174.46,.183,.09,.178,0x684021)
  field.flush()
  const globe=new THREE.Mesh(new THREE.CylinderGeometry(.102,.129,.339,9),new THREE.MeshBasicMaterial({color:0xffdb89,toneMapped:false}))
  globe.position.set(-3.825,2.273,-174.46)
  mill.add(globe)

  return {print,law}
}

// Batched additive, depth-tested sprites. A single nearby point light also
// shades Toby and the papers while the screen-space glare remains behind him.
function atmosphere(scene,town,mill){
  const time={value:0}, rain={value:0},shut={value:0}
  function particles(group,centres,smoke=false){
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(centres.flat(),3))
    const material=new THREE.ShaderMaterial({
      blending:smoke?THREE.NormalBlending:THREE.AdditiveBlending,
      transparent:true,depthWrite:false,toneMapped:false,
      uniforms:{time,rain,shut},
      defines:{SMOKE:smoke?1:0},
      vertexShader:
        'uniform float time,rain,shut; varying float gain,seed;'+
        'void main(){vec3 pos=position;seed=float(gl_VertexID);float size;'+
        '\n#if SMOKE\n'+
        'float t=fract(seed*.134+time*.118);pos.y+=4.3*t;pos.x+=t*t*5.4+sin(t*7.0+seed)*t*.48;pos.z+=t*cos(t*4.0+seed)*.8;size=.61+t*2.47;gain=smoothstep(0.0,.18,t)*pow(1.-t,1.71)*.036;'+
        '\n#else\n'+
        'float lamp=step(0.,pos.z);size=mix(3.56,2.19,lamp);gain=(.65+.052*sin(time*11.+seed)+.03*cos(time*27.+seed))*(.47+rain*.43);'+
        'if(lamp<.5)gain*=1.39;else if(abs(pos.z-146.)<1.2&&pos.x>0.)gain*=1.-shut;'+
        '\n#endif\n'+
        'vec4 mv=modelViewMatrix*vec4(pos,1.);mv.z+=.131;gain*=smoothstep(.12,1.45,-mv.z)*(1.-smoothstep(55.,145.,-mv.z));'+
        'gl_PointSize=clamp(size*760./max(.1,-mv.z),1.,200.);gl_Position=projectionMatrix*mv;}',
      fragmentShader:
        'varying float gain,seed;void main(){vec2 p=gl_PointCoord-.5;float d=2.*length(p);'+
        '\n#if SMOKE\n'+
        'd+=.14*sin(8.*p.y+seed)*sin(p.x*17.+seed);gl_FragColor=vec4(.43,.394,.365,gain*(1.-smoothstep(.1,.99,d)));'+
        '\n#else\n'+
        'float a=.94*exp(-d*7.43)+.162*exp(-d*3.2);gl_FragColor=vec4(1.,.55,.18,gain*a*(1.-smoothstep(.63,1.,d)));'+
        '\n#endif\n}'
    })
    const points=new THREE.Points(geo,material)
    points.renderOrder=2
    group.add(points)
  }
  const lamps=[]
  for(const [s,positions] of [[-1,[106,120,133.3,146,159.431,172.288]],[1,[106,120,133,146,159.32,172.274]]])
    for(const z of positions)for(const side of [-1,1])lamps.push([s*8.559,4.094,z+1.143*side])
  particles(town,lamps)
  particles(mill,[[-3.601,4.397,-179.35],[-3.825,2.28,-174.46]])
  particles(town,[[-14.85,8.219,102.837],[-16.8,10.61,129.968],[16.8,10.214,136.026],[14.85,8.69,162.42]].flatMap(q=>Array(21).fill(q)),true)
  const light=new THREE.PointLight(0xffbc7f,0,9,1.84)
  light.position.set(-3.78,3.39,-174.19)
  scene.add(light)
  return (sec,wet,ending)=>{
    time.value=sec;rain.value=wet;shut.value=ending==='law'?1:0
    light.intensity=(3.5+wet*2.28)*(1+.045*Math.sin(sec*4.1)+.013*Math.cos(sec*15))
  }
}

function roughSawn(map){
  const timber=new THREE.MeshStandardMaterial({map,roughness:.88,vertexColors:true})
  timber.customProgramCacheKey=()=>'weathered joinery'
  timber.onBeforeCompile=s=>{
    s.vertexShader='attribute vec2 boardSize; varying vec4 joinery;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      int corner=gl_VertexID&3;
      vec2 coord=vec2((corner==1||corner==2)?1.:0.,corner>1?1.:0.);
      vec2 halfExtent=boardSize*.00025;
      joinery=vec4((coord*2.-1.)*halfExtent,halfExtent);
    `)
    s.fragmentShader='varying vec4 joinery;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 distances=joinery.zw-abs(joinery.xy);
        vec2 bounds=joinery.zw;
        if(bounds.y>bounds.x){distances=distances.yx;bounds=bounds.yx;}
        float fade=1.-smoothstep(.007,.044,length(fwidth(joinery.xy)));
        float grain=sampledDiffuseColor.r;
        float patina=texture2D(map,vMapUv*vec2(.47,.81)+.433).r;
        float splinters=texture2D(map,vMapUv*vec2(3.14,2.1)).r;
        float bevel=min(.012,.15*bounds.y);
        float edgeDist=min(distances.x,distances.y);
        float bevelMask=1.-smoothstep(.0,max(.0001,bevel),edgeDist);
        float wear=1.-smoothstep(.0,.028,edgeDist+.047*(patina-.65));
        float plank=step(.39,bounds.x)*step(.062,bounds.y)*step(bounds.y,.198);
        float nailPos=length(distances-vec2(.082,.032));
        float aa=max(.00035,.6*fwidth(nailPos));
        float nail=(1.-smoothstep(.006-aa,.006+aa,nailPos))*plank*fade;
        float pit=(1.-smoothstep(.006,.017,nailPos))*plank*fade;
        float growth=grain-.65+.39*(patina-.65)+.29*(splinters-.65);
        float grainGroove=smoothstep(.13,.42,.56-grain+.19*(.65-splinters));
        float weathering=clamp(.27+.57*wear+.71*grainGroove,0.,1.);
        vec3 pigment=diffuseColor.rgb;
        pigment*=clamp(1.+.74*growth-.56*pit-.38*grainGroove,.23,1.61);
        pigment+=vec3(.061,.042,.023)*wear*fade*smoothstep(.53,.83,patina);
        diffuseColor.rgb=mix(pigment,vec3(.031,.024,.021),nail);
        float depthWood=fade*(.0028*growth-.0012*grainGroove-.0037*bevelMask+.0019*nail-.0025*pit);
      `)
      .replace('#include <roughnessmap_fragment>',`
        float age=clamp((.88-roughness)/.38,0.,1.);
        float roughnessFactor=mix(clamp(roughness+.27*(weathering-.4)+.162*(grain-.68)-.09*age,.28,.97),.325,nail);
      `)
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=.62*nail;')
      .replace('#include <normal_fragment_maps>',`
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 u=cross(dy,normal),v=cross(normal,dx);
        float det=dot(dx,u);
        vec3 slope=(u*dFdx(depthWood)+v*dFdy(depthWood))*sign(det)/max(.00000001,abs(det));
        normal=normalize(normal-slope*inversesqrt(1.+dot(slope,slope)*1.43));
      `)
  }
  return timber
}

function windowGlass(uniforms,wood){
  const glass=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.157})
  glass.userData.glazing=true
  glass.customProgramCacheKey=()=>'drawn sheet glass'
  glass.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms,{imperfections:{value:wood}})
    s.vertexShader='varying vec2 glazing;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      glazing=uv;
    `)
    s.fragmentShader=`
      varying vec2 glazing;
      uniform sampler2D shopfront,imperfections;
      uniform mat4 shopProjection;
      uniform vec2 shopSide;
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float lamp=step(.22,vColor.r);
      vec3 eyeRay=normalize(vViewPosition)*mat3(viewMatrix);
      vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);
      vec3 paneNormal=normalize(vNormal)*mat3(viewMatrix);
      float incidence=clamp(dot(paneNormal,eyeRay),.0,1.);
      vec2 into=vec2(dot(eyeRay,cross(vec3(0.,1.,0.),paneNormal)),eyeRay.y)/max(.25,incidence);
      // Parallax between a wooden display shelf, a linen blind and the wall.
      vec2 wall=glazing-into*.87;
      vec2 shelf=glazing-into*.39;
      vec2 blind=glazing-into*.087;
      float noise=texture2D(imperfections,wp.yx*.69+wp.z*.17).r;
      float folds=.54+.41*sin(40.*blind.x+.27*sin(5.*blind.y))+.08*noise;
      float slat=1.-smoothstep(.013,.027,abs(fract(shelf.y*1.97)-.08));
      float vessel=step(.25,fract(shelf.x*4.91))*step(.08,fract(shelf.y*1.97))*
        step(fract(shelf.y*1.97),.48+.16*sin(floor(shelf.x*4.91)*18.));
      float curtain=1.-smoothstep(.07,.3,blind.x+.025*folds);
      float room=.56+.31*sin(wall.x*3.675+wp.z*.257)+.16*cos(wall.y*5.21);
      room=mix(room*(1.-.77*slat-.49*vessel),.51+.63*folds,curtain);
      vec3 glow=vec3(.318,.155,.053)*lamp*room;
      vec3 inside=vec3(.028,.017,.011)*room+glow;
      diffuseColor.rgb=vec3(.025,.029,.033)*(.72+.2*noise);
      vec3 fromStreet=reflect(-eyeRay,paneNormal);
      vec3 vista=mix(vec3(.034,.025,.019),vec3(.194,.257,.31),smoothstep(-.18,.35,fromStreet.y));
      vec4 projected=shopProjection*vec4(wp,1.);
      vec2 pos=projected.xy*.5/max(.0001,projected.w)+.5;
      float insidePane=1.-smoothstep(.44,.5,max(abs(pos.x-.5),abs(pos.y-.5)));
      float visible=step(8.,wp.x*shopSide.x)*insidePane*shopSide.y;
      if(visible>.001){
        vec2 wobble=vec2(sin(9.*glazing.y),cos(14.*glazing.x))*.00163+.001*(noise-.5);
        vec3 mirror=textureLod(shopfront,pos+wobble,.47+.91*(1.-noise)).rgb;
        vista=mix(vista,min(mirror,vec3(2.45)),visible);
      }
      vec3 windowColor=mix(inside,vista*vec3(.74,.903,.978),.266+.53*pow(1.-incidence,3.));
    `).replace('#include <opaque_fragment>',`
      outgoingLight=windowColor+.44*outgoingLight;
      #include <opaque_fragment>
    `)
  }
  return glass
}

export async function createTown(scene,windows) {
  const tex=new THREE.TextureLoader()
  const [{parts,blocks},wood,atlas] = await Promise.all([loadJoinery(), tex.loadAsync('./models/townGrain.webp'),tex.loadAsync('./models/townSigns.webp')])
  wood.wrapS=wood.wrapT=THREE.RepeatWrapping
  wood.colorSpace=atlas.colorSpace=THREE.SRGBColorSpace
  wood.anisotropy=atlas.anisotropy=4
  const materials={
    timber:roughSawn(wood),
    glass:windowGlass(windows,wood),
    print:new THREE.MeshStandardMaterial({map:atlas,roughness:.86}),
    glow:new THREE.MeshBasicMaterial({color:new THREE.Color(0xffbc57).multiplyScalar(4.15)})
  }
  const town=new THREE.Group(),mill=new THREE.Group(), moving={}
  town.name='Mercy Creek'
  mill.name='Farley Mill'
  scene.add(town,mill)
  const batches={print:[],glow:[],glass:[]}
  for(const {name,kind,pose,geometry} of parts){
    const mesh=new THREE.Mesh(geometry,materials[kind])
    mesh.name=name+'/'+kind
    mesh.castShadow=kind==='timber'
    mesh.receiveShadow=kind!=='glow'
    mesh.position.fromArray(pose)
    mesh.rotation.y=pose[3]
    mesh.matrixAutoUpdate=false
    mesh.updateMatrix()
    if(name.startsWith('shop')&&kind!=='timber'&&!(kind==='glow'&&name==='shop1')){
      batches[kind].push(geometry.applyMatrix4(mesh.matrix))
      continue
    }
    ;(pose[2]<-100?mill:town).add(mesh)
    if(['shade','wheel','law','print','flag'].includes(name)){
      mesh.matrixAutoUpdate=true
      ;(moving[name]??=[]).push(mesh)
    }
  }
  for(const kind of ['print','glow','glass']){
    const mesh=new THREE.Mesh(mergeGeometries(batches[kind]),materials[kind])
    mesh.receiveShadow=kind!=='glow'
    town.add(mesh)
  }
  const life=townLife(town,mill,atlas)
  const air=atmosphere(scene,town,mill)
  const shopGlow=town.getObjectByName('shop1/glow')
  foundations(town,blocks.filter(b=>b[1]>0))
  foundations(mill,blocks.filter(b=>b[1]<0))
  const water=spillway(mill)
  let spin=0
  function update(dt,{time=0,wet=0,ending=null,z=0}){
    town.visible=z>-150
    mill.visible=z<83
    air(time,wet,ending)
    life.print.visible=ending==='print'
    life.law.visible=ending==='law'
    shopGlow.visible=ending!=='law'
    materials.timber.roughness=.88-.38*wet
    materials.glow.color.setHex(0xffbc57).multiplyScalar((3.12+3.18*wet)*(1+.056*Math.sin(time*11)))
    materials.timber.color.setScalar(1-.21*wet)
    spin=(spin+dt*(.27+.16*wet))%(Math.PI*2)
    for(const wheel of moving.wheel)wheel.rotation.x=spin
    water.clock.value=time; water.rain.value=wet
    for(const mesh of moving.shade)mesh.scale.z=1-.89*THREE.MathUtils.smoothstep(wet,.03,.36)
    for(const flag of moving.flag)flag.rotation.y=.56+.14*Math.sin(time*2.7)+.07*Math.sin(time*7.1)
    for(const mesh of moving.print)mesh.visible=ending==='print'
    for(const mesh of moving.law)mesh.visible=ending==='law'
  }
  update(0,{})
  return {blocks,update}
}
