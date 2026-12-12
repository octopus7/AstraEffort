import * as T from 'three'
import {oreUniform,oreGL} from './ore.js'
import {sunUniforms,visibilityGL} from './solar'
import {bodyGL,carLight} from './contact'
import {deckGL} from './coachshade'

// The sky, road, rocks and route markings use layer 1. Reflection probes
// carry an sRGB mantissa and an inverted radiance multiplier in alpha.
const panorama={value:null}
export function reflections(renderer,scene,sky){
  const target=new T.WebGLCubeRenderTarget(128,{
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  panorama.value=target.texture
  const camera=new T.CubeCamera(.16,7200,target)
  camera.layers.set(1)
  sky.layers.enable(1)
  const order=[2,5,0,4,1,3]
  let last=-1,face=0,mode=-1
  return function capture(position,s,view){
    const reset=last<0||Math.abs(s-last)>12||view===0&&mode>0
    if(!reset&&Math.abs(s-last)<.36&&Math.abs(view-mode)<.06&&!(view===1&&mode!==1))return
    camera.position.copy(position);camera.position.y+=1.13
    sky.position.copy(camera.position)
    sky.material.uniforms.probe.value=true
    if(reset){
      camera.update(renderer,scene)
      face=0
    }else{
      // Refresh one face at a time. Keep the capture stationary while paused.
      camera.updateMatrixWorld()
      const index=order[face]
      renderer.setRenderTarget(target,index)
      renderer.render(scene,camera.children[index])
      renderer.setRenderTarget(null)
      face=(face+1)%6
    }
    sky.material.uniforms.probe.value=false
    last=s;mode=view
  }
}

const black=new T.Color(0)
function localLight(shader,intake){
  shader.uniforms.localSky=panorama
  shader.uniforms.intake={value:intake}
  Object.assign(shader.uniforms,sunUniforms,carLight,oreUniform)
  shader.vertexShader=shader.vertexShader
    .replace('#include <common>',oreGL+'\n#include <common>\nvarying vec3 sunPoint;')
    .replace('#include <project_vertex>','#include <project_vertex>\nsunPoint=(modelMatrix*vec4(transformed,1.)).xyz;oreLight=spill(sunPoint,inverseTransformDirection(normalize(transformedNormal),viewMatrix));')
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <common>',`
      #include <common>
      ${visibilityGL}
      ${bodyGL}
      varying vec3 sunPoint,oreLight;
      uniform samplerCube localSky;
      #ifdef WHEEL_ARCH
        uniform mat4 modelMatrix,archPose;
      #endif
      #ifdef BODY_PAINT
        uniform mat4 modelMatrix;
        uniform vec3 intake;
        ${deckGL}
      #endif
      vec3 panoramaAt(vec3 dir,float width){
        vec3 ray=inverseTransformDirection(dir,viewMatrix);
        // The GGX slope scale follows perceptual roughness squared.
        // A tight radius on the roof or arch can span multiple texels
        // in one screen pixel even for optically smooth clearcoat.
        vec3 x=dFdx(ray),y=dFdy(ray);
        float area=max(dot(x,x),dot(y,y))*pow2(64./max3(abs(ray)));
        float mip=.5*log2(clamp(pow2(108.*width*width)+area,1.,4096.));
        vec4 rgb=textureLod(localSky,ray,mip);
        // Reduce near-ground bounce to account for the occluded chassis.
        return sRGBTransferEOTF(rgb).rgb*(6.-5.*rgb.a)*mix(.48,1.,smoothstep(-.42,.13,ray.y));
      }`)
    .replace('#include <lights_fragment_maps>',`
      vec3 surfaceNormal=inverseTransformDirection(geometryNormal,viewMatrix);
      vec3 visibleSun=sunlightAt(sunPoint)*bodySun(sunPoint+.021*surfaceNormal,.67);
      reflectedLight.directDiffuse*=visibleSun;
      reflectedLight.directSpecular*=visibleSun;
      irradiance*=mix(.73,1.,sunPower(visibleSun));
      irradiance+=oreLight;
      #ifdef USE_CLEARCOAT
        clearcoatSpecularDirect*=visibleSun;
      #endif
      vec3 look=reflect(-geometryViewDir,geometryNormal);
      vec3 nearby=vec3(1.);
      #ifdef WHEEL_ARCH
        // Body and wheels share some materials. Only the four wheel
        // batches have their origin at a hub, separate from the body.
        vec3 hub=modelMatrix[3].xyz;
        if(length(hub-archPose[3].xyz)>1.){
          mat3 basis=mat3(archPose);
          vec3 p=(sunPoint-archPose[3].xyz)*basis;
          vec3 ray=inverseTransformDirection(look,viewMatrix)*basis;
          vec2 q=vec2(p.y-.484,abs(p.z)-1.445),v=vec2(ray.y,ray.z*sign(p.z));
          float gap=max(.012,.516-length(q)),lip=1.265-abs(p.x);
          float shelter=smoothstep(-.09,.13,q.x)*(.5+.5*lip*inversesqrt(lip*lip+gap*gap));
          float h=max(0.,.48+sunPoint.y-hub.y);
          float contact=1.-.84*.0036/(.0036+h*h);
          nearby.x=contact*(1.-.82*shelter);
          // Intersect the half cylinder above the wheel. Wider lobes on
          // rubber see a softer edge than the aluminium rim and spokes.
          float a=max(.0001,dot(v,v)),b=dot(q,v);
          float t=max(0.,(sqrt(max(0.,b*b+a*(.516*.516-dot(q,q))))-b)/a);
          float edge=max(abs(p.x+t*ray.x)-1.265,-q.x-t*v.x);
          float blur=.011+t*material.roughness*material.roughness;
          nearby.y=contact*(.56+.44*edge*inversesqrt(edge*edge+blur*blur));
          irradiance*=nearby.x;
        }
      #endif
      #ifdef BODY_PAINT
        mat3 basis=mat3(modelMatrix);
        vec3 p=(sunPoint-modelMatrix[3].xyz)*basis;
        if(p.z>1.18&&p.y>1.043&&p.y<1.21){
          vec3 ray=inverseTransformDirection(look,viewMatrix)*basis;
          float apron=smoothstep(1.18,1.5,p.z)*smoothstep(.38,.86,(surfaceNormal*basis).y);
          nearby=mix(nearby,deckView(p,ray,vec2(material.roughness,material.clearcoatRoughness)),apron);
        }else if(max3(intake)>0.&&p.y>1.58&&p.z>-.36&&p.z<.82){
          vec3 ray=inverseTransformDirection(look,viewMatrix)*basis;
          float roof=smoothstep(1.58,1.64,p.y)*smoothstep(.52,.93,(surfaceNormal*basis).y);
          nearby=mix(nearby,roofView(p,ray,vec2(material.roughness,material.clearcoatRoughness)),roof);
          vec3 bounce=intake*mix(.18,.61,sunPower(visibleSun));
          radiance+=(1.-nearby.y)*bounce;
          clearcoatRadiance+=(1.-nearby.z)*bounce;
        }
        irradiance*=nearby.x;
      #endif
      radiance+=2.46*nearby.y*panoramaAt(look,material.roughness);
      iblIrradiance+=1.34*nearby.x*panoramaAt(geometryNormal,.93);
      #ifdef USE_CLEARCOAT
        clearcoatRadiance+=2.88*nearby.z*panoramaAt(reflect(-geometryViewDir,geometryClearcoatNormal),material.clearcoatRoughness);
      #endif`)
    .replace('#include <opaque_fragment>',`
      #if defined(LAMINATE) || defined(OPTIC)
        float facing=abs(dot(geometryNormal,geometryViewDir));
        float inside=sqrt(1.-(1.-facing*facing)/pow2(material.ior));
        float pass=1.-F_Schlick(material.specularColor,1.,facing).r;
        #ifdef OPTIC
          float transmission=exp(-.074/inside)*pass*pass;
        #else
          // Sum the internal bounces of a parallel glass pane. Each
          // round trip includes two reflections and two absorption paths.
          float path=exp(-1.015/inside);
          float transmission=path*pass*pass/(1.-pow2((1.-pass)*path));
          outgoingLight+=totalSpecular*(transmission*path);
        #endif
      #endif
      // Roll off the brightest channel while keeping the radiance ratios
      // of the base colour and the reflected sunset in the shoulder.
      float top=max3(outgoingLight);
      float peak=max(0.,top-.53);
      float film=(min(top,.53)+peak/(1.+peak/.47))/max(top,.00001);
      outgoingLight*=film;
      outgoingLight=mix(outgoingLight,vec3(top*film),.57*smoothstep(3.,19.,top));
      #if defined(LAMINATE) || defined(OPTIC)
        diffuseColor.a=1.-transmission*(1.-max3(outgoingLight));
      #endif
      #include <opaque_fragment>`)
}

// Three's physical shader evaluates GGX direct and split-sum indirect
// specular, with a second Fresnel layer for the polyurethane top coat.
// The cubemap mip hierarchy approximates a roughness prefilter.
export function finish(color,roughness,metalness=0,clearcoat=0,map=null){
  const m=new T.MeshPhysicalMaterial({
    color,roughness,metalness,clearcoat,clearcoatRoughness:.115,
    side:T.DoubleSide,map,alphaTest:map ? .18 : 0
  })
  m.onBeforeCompile=shader=>localLight(shader,m.userData.intake||black)
  return m
}
// Blend the reflected and absorbed light over the visible interior.
// Configure this after batching so the four panes share one mesh.
export function tint(m,lamp=false){
  if(lamp){
    m.defines.OPTIC=''
    m.side=T.FrontSide
  }else m.defines.LAMINATE=''
  m.transparent=true
  m.blending=T.CustomBlending
  m.blendSrc=T.OneFactor
  m.blendDst=T.OneMinusSrcAlphaFactor
}
export function lacquer(color,map){
  const m=finish(color,.315,.245,1,map)
  m.defines.BODY_PAINT=''
  return m
}
