import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { LightProbeGridWebGL } from 'three/addons/lighting/LightProbeGridWebGL.js'
import { lots } from './terrain.js'

const sunDir = new T.Vector3(-.72,.614,-.321).normalize()
const azimuth = (1228 / 2048 - .5) * 2 * Math.PI - Math.atan2(sunDir.z,sunDir.x)
const skyPath='/kloofendal_38d_partly_cloudy_puresky_2k.hdr'

export async function loadSurfaces() {
  const loader=new T.TextureLoader(), textures={}
  await Promise.all(Object.entries({asphalt:'clean_asphalt',grass:'leafy_grass',concrete:'concrete_floor'}).flatMap(([key,path])=>
    ['','Normal'].map(async suffix=>{
      const map=await loader.loadAsync('/'+path+(suffix?'_nor_gl_1k':'_diff_2k')+'.webp')
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.anisotropy=8
      if(!suffix)map.colorSpace=T.SRGBColorSpace
      textures[key+suffix]=map
    })))
  return textures
}

// A low-frequency representation keeps the cost of the cube captures independent
// of trim, shingles, window mullions, vegetation cards and the character rig.
function irradiance(renderer,sky,obstacles) {
  const scene=new T.Scene()
  scene.background=new T.Color(0)
  scene.environment=sky
  scene.environmentRotation.y=azimuth
  scene.environmentIntensity=.3
  const blocks=[]
  function box(x,y,z,w,h,d,c) {
    blocks.push([new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),new T.Color(c)])
  }
  box(0,-.125,0,10,.25,170,0x59575a)
  for (const s of [-1,1]) {
    box(s*23,-.12,0,36,.46,110,0x7e8f43)
    box(s*7.55,.1,0,1.7,.1,110,0xc7bba7)
    for (const [i,z] of lots.entries()){
      const h= i%2 ? 6.6:4.8
      box(s*21.3,h/2,z,11.5,h,16.6,[0xb4bcb5,0xeacfaa,0xe9dcc0,0xbec7c0,0xb6bfca][(i+(s+1))%5])
      box(s*21,h+.42,z,12.9,1,17,0x675850)
      box(s*11.7,.12,z+s*5.1,8.2,.061,5.6,0xbfb6a8)
    }
  }
  for(const o of obstacles) {
    if (o.r && Math.abs(o.x)<6.6 && o.r>.16) box(o.x,5.8,o.z,4.7,2.3,5.2,0x687d38)
    if (o.maxZ-o.minZ>3) box((o.maxX+o.minX)*.5,.7,(o.maxZ+o.minZ)*.5,o.maxX-o.minX,1.4,o.maxZ-o.minZ,0x958a7e)
  }
  const proxy=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),blocks.length)
  blocks.forEach(([m,c],i)=>{proxy.setMatrixAt(i,m);proxy.setColorAt(i,c)})
  proxy.castShadow=proxy.receiveShadow=true
  scene.add(proxy)
  const key=new T.DirectionalLight(0xffe1b7,2.9)
  key.position.copy(sunDir).multiplyScalar(110)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-80,right:80,top:80,bottom:-80,near:1,far:230})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias=.055
  key.shadow.mapSize.setScalar(1024)
  scene.add(key,key.target)
  const grid=new LightProbeGridWebGL(40,11,144,9,2,23)
  grid.position.y=3.9
  scene.add(grid)
  // Capture outgoing direct radiance, then re-light the proxy geometry with
  // the first atlas. The result is L2 diffuse irradiance in a half-float volume.
  grid.bake(renderer,scene,{cubemapSize:8,bounces:1,far:65})
  scene.remove(grid)
  proxy.material.dispose();proxy.geometry.dispose();proxy.dispose();key.dispose()
  return grid
}

export async function lightStreet(renderer,scene,obstacles) {
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=.92
  scene.fog=new T.FogExp2(0xb4cbdf,.0064)
  const sky=await new HDRLoader().loadAsync(skyPath)
  sky.mapping=T.EquirectangularReflectionMapping
  scene.background=sky
  scene.backgroundIntensity=1.37
  scene.backgroundRotation.y=azimuth
  // Remove the solar disc only from the IBL copy. The key supplies its
  // shadowed direct contribution while the full range remains in the sky.
  const fill=sky.clone()
  const data=sky.image.data.slice(), limit=T.DataUtils.toHalfFloat(4.8)
  for (let i=0;i<data.length;i++) if(data[i]>limit)data[i]=limit
  fill.source=new T.TextureSource({...sky.image,data})
  fill.needsUpdate=true
  scene.environment=fill
  scene.environmentRotation.y=azimuth
  scene.environmentIntensity=.63
  const floating=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
  if (floating) scene.add(irradiance(renderer,fill,obstacles))
  else scene.add(new T.HemisphereLight(0xd6ecff,0xffdec2,.6))

  const sun=new T.DirectionalLight(0xffe4c5,4.58)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(Math.min(4096,renderer.capabilities.maxTextureSize))
  Object.assign(sun.shadow.camera,{left:-38,right:38,top:32,bottom:-32,near:1,far:170})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.021
  sun.shadow.bias=-.000065
  sun.shadow.radius=2.4
  scene.add(sun,sun.target)
  return {floating,update(pos) {
    const c=sun.target.position
    c.set(Math.round(pos.x/4)*4,0,Math.round(pos.z/4)*4)
    sun.position.copy(sunDir).multiplyScalar(84).add(c)
  }}
}

// A forward HDR pass followed by contact occlusion in view space, gentle
// contrast and a single tone mapping + sRGB conversion at the output.
export function finish(renderer,camera,floating) {
  const rt=new T.WebGLRenderTarget(1,1,{type:floating?T.HalfFloatType:T.UnsignedByteType,
    samples:Math.min(4,renderer.capabilities.maxSamples),depthTexture:new T.DepthTexture(1,1)})
  const output=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const u={beauty:{value:rt.texture},depthMap:{value:rt.depthTexture},
    pixel:{value:new T.Vector2()},clip:{value:new T.Vector2(camera.near,camera.far)},focal:{value:new T.Vector2()}}
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 v;
      uniform sampler2D beauty,depthMap;
      uniform vec2 pixel,clip,focal;
      vec3 viewAt(vec2 uv) {
        float d = texture2D(depthMap,uv).x;
        float z=clip.x*clip.y/(clip.y-(clip.y-clip.x)*d);
        return vec3((uv*2.-1.)*z/focal,-z);
      }
      void main(){
        vec3 rgb=texture2D(beauty,v).rgb;
        vec3 p=viewAt(v);
        vec3 L=p-viewAt(v-vec2(pixel.x,0.)),R=viewAt(v+vec2(pixel.x,0.))-p;
        vec3 B=p-viewAt(v-vec2(0.,pixel.y)),T=viewAt(v+vec2(0.,pixel.y))-p;
        vec3 n=normalize(cross(abs(L.z)<abs(R.z)?L:R,abs(B.z)<abs(T.z)?B:T));
        float ao=0.;
        float hash=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        float a=6.283185*hash;
        for (int i=0;i<12;i++) {
          a+=2.39996;
          float k=(float(i)+.85)/12.;
          vec2 uv=v+vec2(cos(a),sin(a))*focal*min(.085,(.006+.375*k*k)/(-p.z));
          vec3 dir=viewAt(uv)-p;
          float dist=max(.001,length(dir));
          ao+=max(0.,dot(dir,n)/dist-.12-.009/dist)*(1.-smoothstep(.04,.78,dist));
        }
        rgb*=1.-min(.57,ao*.155)*(1.-smoothstep(32.,68.,-p.z));
        vec2 delta=v-.5;
        rgb*=1.-.44*dot(delta,delta);
        gl_FragColor=vec4(rgb,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(hash-.5)/255.;
      }`})
  output.add(new T.Mesh(new T.PlaneGeometry(2,2),m))
  return {
    resize(w,h){
      rt.setSize(w,h)
      u.pixel.value.set(1/w,1/h)
      u.focal.value.set(camera.projectionMatrix.elements[0],camera.projectionMatrix.elements[5])
    },
    render(scene) {
      renderer.setRenderTarget(rt)
      renderer.render(scene,camera)
      renderer.setRenderTarget(null)
      renderer.render(output,ortho)
    }
  }
}
