import * as T from 'three'
import {road} from './physics.js'
import {sunlight,sunGL,sunTint} from './daylight.js'

// Fixed texel lattice in the light plane. Static scenery only changes when
// the window advances. A metre on this plane spans four depth texels.
export const sunSize=1024
const axis=new T.Vector3(...sunlight)
const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),axis).normalize()
const up=new T.Vector3().crossVectors(axis,right)
const center=new T.Vector3()
export const cloudBounds='vec4(-512.,-3200.,1024.,3584.)'
export const sunUniforms={sunDepth:{value:null},sunFilter:{value:null},sunMatrix:{value:new T.Matrix4()},cloudDepth:{value:null}}
export function sunCamera(){
  const camera=new T.OrthographicCamera(-128,128,128,-128,1,641)
  camera.layers.set(2)
  return camera
}
export function moveSun(camera,station){
  const p=road(station)
  center.set(p.x,p.y,p.z)
  const snap=b=>Math.round(center.dot(b)*4)*.25
  const x=snap(right),y=snap(up),z=snap(axis)
  center.copy(right).multiplyScalar(x).addScaledVector(up,y).addScaledVector(axis,z)
  camera.position.copy(center).addScaledVector(axis,321)
  camera.lookAt(center)
  camera.updateMatrixWorld()
  sunUniforms.sunMatrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
}
export function depthSurface(size){
  const depth=new T.DepthTexture(size,size,T.UnsignedShortType)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  return new T.WebGLRenderTarget(size,size,{depthTexture:depth,format:T.RedFormat})
}
// Close each faceted prism below ground and orient every triangle outward.
// Front and back depths have opposite signs. Their sum is the physical
// path in metres through the actual bevelled mesh, including overlaps.
const filter=new T.ShaderMaterial({
  // Ignore prisms behind the nearest opaque surface on the same sun ray.
  side:T.DoubleSide,depthWrite:false,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
  vertexShader:`
    attribute vec2 section;
    varying vec2 cut;
    void main(){
      cut=section;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 cut;
    void main(){
      float chord=(gl_FrontFacing?cut.x:-cut.x)/16.;
      vec2 layers=gl_FrontFacing?vec2(1.,cut.y)*(8./255.):vec2(0.);
      gl_FragColor=vec4(max(chord,0.),max(-chord,0.),layers);
    }`
})
export function filters(shards){
  const points=[],section=[],indices=[]
  const direction=new T.Vector3(),perp=new T.Vector3(),v=new T.Vector3()
  for(const {base,apex,a,b,zone} of shards){
    const offset=points.length/3,n=a.length
    // Reference a plane through the shaft axis. Both sides on the same
    // solar ray subtract the same offset, even for long leaning crystals.
    direction.fromArray(apex).sub(v.fromArray(base))
    const rise=direction.dot(axis)
    perp.copy(direction).addScaledVector(axis,-rise)
    perp.multiplyScalar(rise/Math.max(.0001,perp.lengthSq()))
    for(const p of [...a,...b,apex]){
      points.push(...p)
      v.set(p[0]-base[0],p[1]-base[1],p[2]-base[2])
      section.push(v.dot(axis)-v.dot(perp),zone)
    }
    for(let i=0;i<n;i++){
      const p=offset+i,q=offset+(i+1)%n
      indices.push(p,q+n,q,p,p+n,q+n,p+n,offset+2*n,q+n)
      if(i>0&&i<n-1)indices.push(offset,p,q)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('section',new T.Float32BufferAttribute(section,2))
  geo.setIndex(indices)
  const mesh=new T.Mesh(geo,filter)
  mesh.layers.set(3)
  return mesh
}
export function shadowPass(renderer,scene){
  const target=depthSurface(sunSize)
  target.texture.format=T.RGBAFormat
  sunUniforms.sunFilter.value=target.texture
  sunUniforms.sunDepth.value=target.depthTexture
  const camera=sunCamera()
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  let last=-1
  return function cast(s,pieces){
    const station=32*Math.floor(s/32)+48
    if(last===station)return
    last=station
    moveSun(camera,station)
    // Opaque surfaces stop all direct light. Reuse the colour attachment
    // of the same target for prism lengths and mineral identifiers.
    const alpha=renderer.getClearAlpha(),clear=renderer.autoClear
    renderer.setClearAlpha(0)
    for(const {group,i} of pieces){
      group.visible=Math.abs(i+50-station)<315
      if(group.bed)group.bed.drawRange.count=group.bed.opaqueCount
    }
    scene.overrideMaterial=material
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    scene.overrideMaterial=null
    for(const {group} of pieces)if(group.bed)group.bed.drawRange.count=Infinity
    renderer.autoClear=false
    camera.layers.set(3)
    renderer.render(scene,camera)
    camera.layers.set(2)
    renderer.autoClear=clear
    renderer.setClearAlpha(alpha)
    renderer.setRenderTarget(null)
  }
}

export const visibilityGL=`
  uniform highp sampler2DShadow sunDepth;
  uniform mat4 sunMatrix;
  float visibilityAt(vec3 world){
    vec3 q=(sunMatrix*vec4(world,1.)).xyz*.5+.5;
    #ifdef TRACK_FILTER
      // A road pixel stretches mainly along screen Y. Project the whole
      // receiver footprint, including its depth, into the light camera.
      vec3 rayStep=dFdy(q);
    #endif
    float border=max(abs(q.x-.5),abs(q.y-.5));
    if(border>=.49)return 1.;
    q.z-=.00014;
    vec2 p=vec2(.69,.23)/${sunSize}.;
    vec3 a=vec3(p.x,p.y,0.),b=vec3(-p.y,p.x,0.);
    #ifdef TRACK_FILTER
      // Keep the original contact kernel up close. At grazing angles
      // extend the kernel over the receiver instead of widening it sideways.
      float span=max(.001,length(rayStep.xy)*${sunSize}.);
      float stretch=smoothstep(.91,2.36,span);
      vec3 dir=rayStep/span;
      vec3 side=vec3(-dir.y,dir.x,0.)*.46;
      vec3 stepV=dir*min(.83,.161*span);
      a=mix(a,stepV*3.-side,stretch);
      b=mix(b,stepV+side,stretch);
    #endif
    float lit=.25*(texture(sunDepth,q+a)+texture(sunDepth,q-a)+texture(sunDepth,q+b)+texture(sunDepth,q-b));
    #ifdef TRACK_FILTER
      if(stretch>0.){
        vec3 endTap=stepV*5.+side;
        lit=mix(lit,.5*(textureLod(sunDepth,q+endTap,0.)+textureLod(sunDepth,q-endTap,0.)),stretch/3.);
      }
    #endif
    return mix(lit,1.,smoothstep(.38,.49,border));
  }
  // Beer-Lambert attenuation per metre. B counts entries, A sums the
  // mineral identifiers. Retain ordinary opaque visibility and edge fade.
  uniform sampler2D sunFilter;
  uniform sampler2D cloudDepth;
  float cloudSun(vec3 p){
    vec4 region=${cloudBounds};
    vec3 s=${sunGL};
    vec2 uv=(p.xz-s.xz*(p.y/s.y)-region.xy)/region.zw;
    return 1.-textureLod(cloudDepth,uv,0.).r;
  }
  vec3 sunlightAt(vec3 world){
    float shadow=visibilityAt(world)*cloudSun(world);
    vec2 uv=(sunMatrix*vec4(world,1.)).xy*.5+.5;
    vec4 samplePath=texture2D(sunFilter,uv);
    float border=max(abs(uv.x-.5),abs(uv.y-.5));
    if(samplePath.b<.0001||border>=.49)return vec3(shadow);
    float zone=samplePath.a/samplePath.b;
    vec3 sigma=zone<.5?vec3(1.59,.377,.18):zone<1.5?vec3(1.92,.58,.145):
      zone<2.5?vec3(.15,.895,1.85):vec3(.672,1.34,.17);
    float lengthM=max(0.,16.*(samplePath.r-samplePath.g));
    vec3 trans=exp(-sigma*lengthM-.086*samplePath.b*31.875);
    return shadow*mix(trans,vec3(1.),smoothstep(.38,.49,border));
  }
  float sunPower(vec3 t){return dot(t,vec3(.213,.715,.072));}
`
const tint=new T.Color(sunTint).toArray().map(v=>v.toFixed(5)).join(',')
export const earthGL=visibilityGL+`
  const vec3 keyLight=${sunGL};
  // Project world-space height slopes onto a curved surface. The gradients
  // come from filtered texture channels or from a continuous analytic profile.
  vec3 tilted(vec3 n,vec3 grad){
    return normalize(n-grad+n*dot(grad,n));
  }
  vec3 sediment(sampler2D tex,vec2 p){
    return texture2D(tex,p/256.).rgb-vec3(.5,128./255.,128./255.);
  }
  float smoothSlope(float a,float b,float x){
    float t=clamp((x-a)/(b-a),0.,1.);
    return 6.*t*(1.-t)/(b-a);
  }
  float grooveSlope(float x,float w,float f){
    return -sign(x)*smoothSlope(w-f,w+f,abs(x));
  }
  // Cook-Torrance dielectric surface. GGX density, height-correlated Smith
  // visibility and Fresnel-Schlick operate entirely in linear light.
  vec3 mineral(vec3 pigment,vec3 n,vec3 v,float r,vec3 illumination,float open,vec3 fill){
    vec3 albedo=sRGBTransferEOTF(vec4(clamp(pigment,0.,1.),1.)).rgb;
    vec3 h=normalize(v+keyLight);
    float nl=max(dot(n,keyLight),0.),nv=max(dot(n,v),.025);
    float nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);
    float a2=r*r*r*r,b=nh*nh*(a2-1.)+1.;
    float D=a2/(3.141593*b*b);
    float G=.5/max(.001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
    float F=.035+.965*pow(max(0.,1.-vh),5.);
    vec3 direct=(albedo*((1.-F)*.31831)+vec3(D*G*F))*nl*3.5*vec3(${tint});
    // Hemispherical sky and red sand bounce. Ambient visibility attenuates
    // the creases and the underside of outcrops even outside cast shadows.
    float sky=.5+.5*n.y;
    vec3 hemi=mix(vec3(.78,.304,.224),vec3(.69,.715,1.),sky)*.57;
    hemi*=mix(vec3(.68,.85,1.08),vec3(1.),illumination);
    vec3 specSky=mix(vec3(.149,.051,.087),vec3(.21,.176,.53),.5+.5*reflect(-v,n).y);
    float env=.035+.53*(.965-r)*pow(1.-min(nv,1.),5.);
    vec3 ambient=(albedo*hemi*(1.-env)+specSky*env)*open;
    vec3 c=direct*illumination+ambient+(.965*albedo+vec3(.035))*.31831*fill*open;
    vec3 high=max(c-.65,vec3(0.));
    c=min(c,vec3(.65))+high/(1.+2.85*high);
    return sRGBTransferOETF(vec4(max(c,vec3(0.)),1.)).rgb;
  }
  vec3 basinAir(float glare,vec3 v){
    float low=1.-smoothstep(.0,.143,abs(v.y+.018));
    return vec3(.48,.234,.43)+low*vec3(.245,.14,.08)+vec3(.282,.195,.069)*glare;
  }
  vec3 hazeAt(vec3 color,vec3 view,float d){
    float glare=pow(max(0.,-dot(view,keyLight)),4.);
    vec3 air=mix(vec3(.728,.354,.48)+glare*vec3(.149,.099,.076),basinAir(glare,view),smoothstep(76.,272.,d));
    return mix(color,air,1.-exp(-.000035*d*d));
  }
`
