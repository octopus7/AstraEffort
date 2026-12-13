import * as THREE from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { rand } from './core.js'

// Use one linear sky for camera rays, rough specular lobes and diffuse IBL.
// March the high cumulus layer once at load, in panorama space, not per frame.
export async function sky(renderer,scene) {
  const raw=await new HDRLoader().loadAsync(import.meta.env.BASE_URL+'dusk.hdr')
  raw.wrapS=THREE.RepeatWrapping
  const rng=rand(2026)
  const noise=new THREE.Data3DTexture(Uint8Array.from({length:64**3},()=>rng()*256),64,64,64)
  noise.format=THREE.RedFormat
  noise.wrapS=noise.wrapT=noise.wrapR=THREE.RepeatWrapping
  noise.minFilter=noise.magFilter=THREE.LinearFilter
  noise.needsUpdate=true
  const rt=new THREE.WebGLRenderTarget(3072,1536,{type:THREE.HalfFloatType,depthBuffer:false,
    minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,wrapS:THREE.RepeatWrapping})
  const quad=new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms:{base:{value:raw},clouds:{value:noise}},
    vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=vec4(position,1.);}`,
    fragmentShader:`
    varying vec2 st;
    uniform sampler2D base;
    uniform highp sampler3D clouds;
    float nv(vec3 p){return textureLod(clouds,p*.015625,0.).r;}
    float density(vec3 q){
      float cap=1.-smoothstep(.04,.52,abs(q.y-1.45));
      vec3 p=q*vec3(1.58,2.,1.58)+vec3(23.2,1.1,7.7);
      float c=nv(p)*.46+nv(p*2.44)*.255+nv(p*5.44)*.135+nv(p*12.3)*.082+nv(p*29.)*.047+nv(p*79.)*.021;
      float layer=smoothstep(.495,.718,c*cap);
      // Overlapping convective turrets above the western ridge. Fractal
      // erosion breaks up each silver edge while the self-shadow keeps depth.
      if(q.z< -1.6 && q.z> -5.9) {
        vec3 u=q*vec3(.9,1.,.65);
        float field=length(u-vec3(.57,1.395,-2.54))-.43;
        field=min(field,length(u-vec3(.19,1.43,-2.55))-.345);
        field=min(field,length(u-vec3(-.101,1.289,-2.56))-.20);
        field=min(field,length(u-vec3(.14,1.17,-2.565))-.22);
        field=min(field,length(u-vec3(-.85,1.36,-1.72))-.38);
        field=min(field,length(u-vec3(-.54,1.25,-1.79))-.25);
        field=min(field,length(u-vec3(-.23,1.32,-2.592))-.128);
        field=min(field,length(u-vec3(.42,1.411,-2.209))-.172);
        field=min(field,length(u-vec3(.031,1.61,-2.48))-.117);
        float turbulent=nv(p*6.)*.34+nv(p*11.4)*.29+nv(p*22.7)*.22+nv(p*59.3)*.15;
        float cloud=1.-smoothstep(-.055,.072,field-(c-.48)*.49-(turbulent-.5)*.41);
        layer=max(layer,cloud*smoothstep(.96,1.085,q.y));
      }
      return layer;
    }
    void main(){
      float az=(st.x-.5)*6.2831853, el=(st.y-.5)*3.14159265;
      vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));
      float y=max(0.,d.y);
      float sunset=pow(max(0.,dot(normalize(d.xz+vec2(.0001)),vec2(.025,-.99968))),3.);
      vec2 source=vec2(fract(st.x+.408),.506+max(0.,st.y-.5)*.83);
      vec3 hd=texture(base,source).rgb;
      float l=dot(hd,vec3(.23,.65,.12));
      hd=mix(vec3(l),hd,1.32);
      vec3 col=max(vec3(.001),hd)*mix(vec3(.325,.326,.51),vec3(.015,.093,.31),smoothstep(.05,.474,y));
      col+=vec3(1.26,.39,.085)*exp(-y*6.6)*sunset;
      col=mix(col,vec3(.035,.09,.236),smoothstep(.55,1.,y)*.87);
      if(y>.065){
        float optical=1.;
        vec3 acc=vec3(0);
        vec3 sun=normalize(vec3(-.52,-.045,-1.));
        for(int k=0;k<36;k++){
          vec3 p=d*((.96+float(k)*.028)/y);
          float den=density(p);
          if(den<.01)continue;
          float shadow=density(p+sun*.085)*.5+density(p+sun*.236)*.31+density(p+sun*.545)*.19;
          float silver=pow(1.-shadow,3.12)*(.21+.79*sunset);
          float ambient=1.-.66*shadow;
          vec3 shade=ambient*mix(vec3(.051,.077,.167),vec3(.236,.115,.201),1.-y);
          shade+=silver*mix(vec3(3.63,.85,.195),vec3(.37,.205,.438),smoothstep(.17,.61,y));
          float a=1.-exp(-den*.169/max(.21,y));
          acc+=optical*shade*a;
          optical*=1.-a;
          if(optical<.024)break;
        }
        col=mix(col,col*optical+acc,.965*smoothstep(.065,.25,y));
      }
      // A distant ridge masks the horizon of the source panorama.
      float ridge=.074+.05*nv(vec3(d.xz*9.,4.))+.027*nv(vec3(d.xz*36.,1.))+.014*nv(vec3(d.xz*120.,1.));
      col=mix(vec3(.179,.19,.283)+vec3(.094,.025,.0)*sunset,col,smoothstep(ridge-.002,ridge+.003,d.y));
      col=mix(vec3(.032,.037,.055),col,smoothstep(-.29,.04,d.y));
      gl_FragColor=vec4(max(vec3(.005),col),1.);
    }`
  }))
  renderer.setRenderTarget(rt)
  quad.render(renderer)
  renderer.setRenderTarget(null)
  raw.dispose()
  noise.dispose()
  quad.material.dispose()
  quad.dispose()
  rt.texture.mapping=THREE.EquirectangularReflectionMapping
  const pmrem=new THREE.PMREMGenerator(renderer)
  scene.environment=pmrem.fromEquirectangular(rt.texture).texture
  scene.environmentIntensity=.59
  pmrem.dispose()
  const dome=new THREE.Mesh(new THREE.SphereGeometry(92,40,24),new THREE.ShaderMaterial({
    uniforms:{skyMap:{value:rt.texture}},
    side:THREE.BackSide,depthWrite:false,depthTest:false,
    vertexShader:`
      varying vec3 dir;
      void main(){ dir=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position.z=0.; }`,
    fragmentShader:`
      varying vec3 dir;
      uniform sampler2D skyMap;
      void main(){
        vec3 d=normalize(dir);
        vec2 p=vec2(atan(d.z,d.x)*.15915494+.5,asin(d.y)*.3183099+.5);
        gl_FragColor=vec4(texture2D(skyMap,p).rgb,1.);
      }`
  }))
  dome.frustumCulled=false
  dome.renderOrder=-100
  scene.add(dome)
  const hemi=new THREE.HemisphereLight(0x85baff,0x8a777b,.60)
  scene.add(hemi)
  scene.fog=new THREE.FogExp2(0x6e809b,.0129)
}
