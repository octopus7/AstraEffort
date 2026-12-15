import * as T from 'three'

export const sunAxis=new T.Vector3(.78,.346,-.49).normalize()
const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),sunAxis).normalize()
const up=new T.Vector3().crossVectors(sunAxis,right)
const target=new T.Vector3()

// A small HDR environment probe for the roughness-dependent specular lobe.
// Keep the solar disc out of the probe. The directional light owns that energy.
// Pole-to-pole sky, distant dark tree line and earth reflected from below.
function horizonProbe(renderer){
  const w=256,h=128,values=new Uint16Array(w*h*4)
  const {sin,cos,exp,max,pow}=Math
  for(let i=0;i<h;i++){
    const latitude=((i+.5)/h-.5)*Math.PI
    const y=sin(latitude),r=cos(latitude)
    for(let j=0;j<w;j++){
      const longitude=((j+.5)/w-.5)*Math.PI*2
      const x=r*cos(longitude),z=r*sin(longitude)
      const d=max(0,x*sunAxis.x+y*sunAxis.y+z*sunAxis.z)
      const air=exp(-max(0,y)*5),glow=.47*pow(d,6)+2.7*pow(d,80)
      const mountain=.083+.04*sin(8*longitude)+.012*sin(29*longitude)+.029*cos(22*longitude)
      const dust=.68+.19*cos(2*longitude)+.09*sin(17*longitude)
      let color=[.22+.78*air+glow,.43+.49*air+.71*glow,.79+.15*air+.38*glow]
      if(y<mountain)color=y>-.04?[.048,.054,.051]:[.168*dust,.121*dust,.078*dust]
      const k=4*(i*w+j)
      for(let c=0;c<3;c++)values[k+c]=T.DataUtils.toHalfFloat(color[c])
      values[k+3]=T.DataUtils.toHalfFloat(1)
    }
  }
  const hdr=new T.DataTexture(values,w,h,T.RGBAFormat,T.HalfFloatType)
  hdr.mapping=T.EquirectangularReflectionMapping
  hdr.colorSpace=T.LinearSRGBColorSpace
  hdr.needsUpdate=true
  const pmrem=new T.PMREMGenerator(renderer)
  const probe=pmrem.fromEquirectangular(hdr)
  pmrem.dispose()
  hdr.dispose()
  return probe
}

const fields=/* glsl */`
  uniform vec3 weatherClock;
  uniform vec3 solarAxis;
  uniform sampler2D canopy;
`
// Contact hardening. Use packed light-space depths, in metres, to estimate
// the apparent disk of the sun at the receiving surface. Thin straps and
// hooves retain a tight contact while a distant awning casts a soft edge.
const penumbra=/* glsl */`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
  float prairieShadow(sampler2D depthMap,DirectionalLightShadow light,vec4 coord,float span,bool soft){
    vec2 uv=coord.xy;
    if(any(greaterThan(abs(uv-.5),vec2(.496)))||coord.z>1.)return 1.;
    if(soft){
      float compare=coord.z+light.shadowBias;
      float radius=max(.06,span*1.74/light.shadowMapSize.x);
      vec2 offset=vec2(radius/span,0.);
      float distanceSum=0.;
      float total=0.;
      // The packed sun maps have one level. Avoid implicit derivatives
      // inside branches whose blocker coverage changes across pixels.
      for(int k=0;k<7;k++){
        float gap=(compare-unpackRGBAToDepth(textureLod(depthMap,uv+(k==0?vec2(0.):offset),0.)))*209.5;
        float opaque=smoothstep(.25,.56,gap);
        distanceSum+=opaque*min(18.,gap);
        total+=opaque;
        offset=mat2(.5,.866025,-.866025,.5)*offset;
      }
      float distance=distanceSum/max(1.,total);
      float width=.0104*distance*light.shadowMapSize.x/span;
      if(width>1.3){
        float angle=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        vec2 disk=vec2(cos(angle),sin(angle))*min(14.,width)/light.shadowMapSize.x;
        float lightAmount=0.;
        for(int j=0;j<20;j++){
          float r=sqrt((float(j)+.38)/20.);
          // Ignore small depth differences along the receiving plane.
          float z=compare-r*.36*distance*.0104/209.5;
          lightAmount+=step(z,unpackRGBAToDepth(textureLod(depthMap,uv+disk*r,0.)));
          disk=mat2(-.7373689,-.6754903,.6754903,-.7373689)*disk;
        }
        float amount=smoothstep(1.3,2.51,width);
        if(amount>.99)return lightAmount*.05;
        return mix(getShadow(depthMap,light.shadowMapSize,1.,light.shadowBias,1.,coord),lightAmount*.05,amount);
      }
    }
    return getShadow(depthMap,light.shadowMapSize,1.,light.shadowBias,1.,coord);
  }
#endif
`
// Keep exactly one sunlight BRDF evaluation. Two nested, texel-stabilised
// orthographic maps are blended across their overlap in light space.
const sunLoop=/* glsl */`
  DirectionalLight directionalLight=directionalLights[0];
  getDirectionalLightInfo(directionalLight,directLight);
  float sunshine=1.;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
    if(receiveShadow){
      vec3 sc=vDirectionalShadowCoord[0].xyz;
      vec2 edge=abs(sc.xy-.5);
      float fade=smoothstep(.375,.49,max(edge.x,edge.y));
      DirectionalLightShadow nearSun=directionalLightShadows[0];
      DirectionalLightShadow farSun=directionalLightShadows[1];
      bool soften=nearSun.shadowMapSize.x>=2048.&&weatherClock.y<.87;
      if(fade<1.){
        sunshine=prairieShadow(directionalShadowMap[0],nearSun,vDirectionalShadowCoord[0],16.,soften);
      }
      if(fade>0.){
        vec2 wide=abs(vDirectionalShadowCoord[1].xy-.5);
        float visibility=prairieShadow(directionalShadowMap[1],farSun,vDirectionalShadowCoord[1],117.,soften);
        sunshine=mix(sunshine,mix(visibility,1.,smoothstep(.42,.498,max(wide.x,wide.y))),fade);
      }
    }
  #endif
  vec3 prairiePos=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec2 driftUV=(prairiePos.xz-prairiePos.y*solarAxis.xz/solarAxis.y)*.00236;
  driftUV+=vec2(weatherClock.x*.00058,-weatherClock.x*.00023)+vec2(.227,.432);
  float cumulus=texture2D(canopy,driftUV).r;
  float drySun=1.-weatherClock.y;
  float filtered=1.-.58*smoothstep(.34,.96,cumulus);
  sunshine=mix(mix(.61,1.,sunshine),sunshine*filtered,drySun);
  directLight.color*=sunshine;
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  // Paired porch lanterns repeat down both blocks. Select only the nearest
  // shop per fragment, reducing twenty-four lights to two local evaluations.
  vec3 street=vec3(abs(prairiePos.x),prairiePos.y,prairiePos.z);
  if(street.x>3.1&&street.x<10.6&&street.z>100.&&street.z<179.&&street.y<7.2){
    float number=clamp(floor((street.z-99.)/13.24),0.,5.);
    float shop=number<.5?106.:number<1.5?120.:number<2.5?(prairiePos.x<0.?133.3:133.):
      number<3.5?146.:number<4.5?(prairiePos.x<0.?159.431:159.32):172.28;
    float wick=(1.74+4.65*weatherClock.y)*(1.+.043*sin(weatherClock.x*11.+shop)+.019*cos(weatherClock.x*23.+shop));
    if(shop==146.&&prairiePos.x>0.&&weatherClock.z<-.5)wick=0.;
    // The overhang and solid rear wall keep the spill within the porch.
    wick*=(1.-smoothstep(5.,5.68,street.y))*(1.-smoothstep(9.01,9.28,street.x));
    for(int b=0;b<2;b++){
      vec3 offset=vec3(sign(prairiePos.x)*8.559,4.094,shop+(float(b)*2.-1.)*1.143)-prairiePos;
      float d2=dot(offset,offset);
      vec3 towardsLamp=mat3(viewMatrix)*offset*inversesqrt(max(.0001,d2));
      float wrap=max(0.,dot(geometryNormal,towardsLamp)*.86+.14);
      float weight=wick*(1.-smoothstep(4.,25.,d2))/(.32+d2);
      vec3 radiance=vec3(1.,.408,.111)*weight;
      reflectedLight.directDiffuse+=material.diffuseColor*radiance*(wrap*.31831);
      #ifdef STANDARD
        vec3 hLamp=normalize(towardsLamp+geometryViewDir);
        float gloss=1.-material.roughness;
        float highlight=pow(max(0.,dot(hLamp,geometryNormal)),10.+87.*gloss);
        reflectedLight.directSpecular+=material.specularColor*radiance*(highlight*gloss*1.5*wrap);
      #endif
    }
  }
`
const chunk=T.ShaderChunk.lights_fragment_begin
const start=chunk.indexOf('#if ( NUM_DIR_LIGHTS > 0 )')
const end=chunk.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )',start)
if(start<0||end<0)throw new Error('Unexpected Three.js light shader layout')
const lighting=chunk.slice(0,start)+sunLoop+chunk.slice(end)

// Work in linear light, before the final film curve. Rays crossing the valley
// floor collect more dust and rain than rays above the mountain shoulders.
const air=/* glsl */`
  {
  vec3 toEye=normalize(vViewPosition);
  float rangeToEye=length(vViewPosition);
  vec3 rayDirection=-toEye*mat3(viewMatrix);
  float hot=pow(max(0.,dot(rayDirection,solarAxis)),4.);
  float distanceAir=max(0.,rangeToEye-4.);
  float atGround=exp(-max(0.,prairiePos.y-3.)*.051);
  float rainFront=weatherClock.y;
  vec3 dust=mix(vec3(.239,.309,.383),vec3(.822,.506,.231),hot);
  dust=mix(dust,vec3(.268,.352,.414)+.081*hot,rainFront);
  float haze=(.00162+.00198*rainFront+.0009*hot)*(.36+.64*atGround);
  float opacity=1.-exp(-distanceAir*haze*(.44+smoothstep(6.,162.,distanceAir)));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,dust,opacity);
  }
`
function useSun(material,clock,cloud){
  if(!material || !(material.isMeshStandardMaterial||material.isMeshLambertMaterial))return
  if(material.userData.prairieSun)return
  material.userData.prairieSun=true
  const setup=material.onBeforeCompile, cacheKey=material.customProgramCacheKey()
  material.onBeforeCompile=function(s,r){
    setup.call(this,s,r)
    Object.assign(s.uniforms,{weatherClock:clock,solarAxis:{value:sunAxis},canopy:cloud})
    s.fragmentShader=fields+s.fragmentShader
      .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n'+penumbra)
      .replace('#include <lights_fragment_begin>',lighting)
      .replace('#include <fog_fragment>','')
      .replace('#include <tonemapping_fragment>',air+'\n#include <tonemapping_fragment>')
  }
  material.customProgramCacheKey=()=>cacheKey+' / nested shadows'
  material.needsUpdate=true
}

function light(scene,span,bias,normalBias){
  const lamp=new T.DirectionalLight(0xffe1ae,0)
  lamp.castShadow=true
  const radius=span/2
  const shadow=lamp.shadow
  Object.assign(shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.5,far:210})
  shadow.camera.updateProjectionMatrix()
  shadow.bias=bias
  shadow.normalBias=normalBias
  scene.add(lamp,lamp.target)
  function follow(x,y,z){
    const grid=span/shadow.mapSize.x
    target.set(x,y,z)
    for(const axis of [right,up]){
      const p=target.dot(axis)
      target.addScaledVector(axis,Math.round(p/grid)*grid-p)
    }
    lamp.target.position.copy(target)
    lamp.position.copy(target).addScaledVector(sunAxis,104)
  }
  function resize(n){
    if(n===shadow.mapSize.x)return
    shadow.mapSize.set(n,n)
    shadow.map?.dispose()
    shadow.map=null
  }
  return {lamp,follow,resize}
}
export function daylight(scene,renderer,cloud){
  const hemi=new T.HemisphereLight(0xc6dfff,0xc99870,1.27)
  const narrow=light(scene,16,-.000029,.007)
  const wide=light(scene,117,-.00014,.036)
  const fill=new T.Color(),earth=new T.Color()
  const mist=new T.Color(0xa0b6c3)
  const dampEarth=new T.Color(0x727e87)
  const sun=narrow.lamp
  const clock={value:new T.Vector3()}
  scene.add(hemi)
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  if(hdr)scene.environment=horizonProbe(renderer).texture
  function illuminate(root){
    root.traverse(obj=>{
      if(obj.material)useSun(obj.material,clock,cloud)
    })
  }
  function setQuality(q){
    const limit=renderer.capabilities.maxTextureSize
    narrow.resize(Math.min(limit,[1024,1536,2048][q]))
    wide.resize(Math.min(limit,[1536,2048,3072][q]))
  }
  function update(x,y,z,{wet,time,ending}){
    clock.value.set(time,wet,ending==='law'?-1:ending?1:0)
    narrow.follow(x,y+1.29,z)
    wide.follow(x,y+1.29,z)
    sun.color.setHex(ending?0xffebc7:0xffdda9).lerp(mist,wet*.88)
    sun.intensity=4.85-3.81*wet
    // The sky fills upward normals. Ground bounce is kept warm outdoors
    // but falls away towards the underside of the wet saddle and porches.
    fill.setHex(ending?0xe0eeff:0xc6e0ff).lerp(mist,wet*.65)
    earth.setHex(0xbe9476).lerp(dampEarth,wet*.88)
    hemi.color.copy(fill);hemi.groundColor.copy(earth)
    hemi.intensity=(hdr?1.05:1.61)+.315*wet
    scene.environmentIntensity=.43+.22*wet
    scene.fog.color.setHex(0xe7c8a0).lerp(mist,wet)
    scene.fog.density=.0035+.0026*wet
    renderer.toneMappingExposure=1.04+wet*.22
  }
  return {illuminate,update,setQuality,near:sun.shadow,far:wide.lamp.shadow,hdr}
}
