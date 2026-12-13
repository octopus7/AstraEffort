import * as THREE from 'three'
import { roadX, roadYaw, sources } from './core.js'
import { lightShader } from './irradiance.js'

// A real second view of the street can reflect walls and roofs outside the
// main frustum. Use the water plane as its oblique near clipping plane.
export function road(scene,lights) {
  const reflection=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,generateMipmaps:true,
    minFilter:THREE.LinearMipmapLinearFilter})
  const mirror=new THREE.PerspectiveCamera()
  const project=new THREE.Matrix4(), plane=new THREE.Plane(), q=new THREE.Vector4(), c=q.clone()
  const up=new THREE.Vector3(0,1,0)
  const texLoader=new THREE.TextureLoader()
  function tile(name) {
    const t=texLoader.load(import.meta.env.BASE_URL+'surfaces/'+name+'.png')
    t.wrapS=t.wrapT=THREE.RepeatWrapping
    t.anisotropy=8
    return t
  }
  const vertices=[],uv=[],index=[]
  for(let i=0;i<=384;i++) {
    const s=i*.25-29
    const a=roadYaw(s)
    for(const x of [-1.997,1.997]) {
      vertices.push(roadX(s)+x*Math.cos(a),0,-s-x*Math.sin(a))
      uv.push(x,s)
    }
    if(i) {
      const j=2*i
      index.push(j-2,j-1,j,j,j-1,j+1)
    }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  const glints=sources.map((s,i)=>s.kind==='window'?-1:i).filter(i=>i>=0)
  const material=new THREE.ShaderMaterial({
    uniforms:{...lights,glints:{value:Int32Array.from(glints)},wet:{value:tile('puddles')},grit:{value:tile('asphalt')},
      reflected:{value:reflection.texture},vp:{value:project},time:{value:0}},
    vertexShader:`
      varying vec3 wp;
      varying vec2 lane;
      void main(){
        wp=position; lane=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 wp;
      varying vec2 lane;
      uniform mat4 vp;
      uniform sampler2D wet,grit,reflected;
      uniform float time;
      ${lightShader()}
      uniform int glints[${glints.length}];
      // Anisotropic glint lobe. The longitudinal peak is the intersection
      // with a mirrored source, the width depends on local water and grit.
      vec3 smear(vec2 p, vec2 micro, float film, float pool, float crack){
        vec2 sight=p-cameraPosition.xz;
        vec3 total=vec3(0.);
        for(int i=0;i<${glints.length};i++){
          int id=glints[i];
          vec4 e=lightEnergy[id];
          vec3 light=lightPos[id].xyz;
          vec2 ray=light.xz-cameraPosition.xz;
          float d=length(ray);
          if(d<.5 || d>42.)continue;
          if(e.w>1.5 && ray.y>=0.)continue;
          ray/=d;
          float u=dot(sight,ray);
          float x=dot(sight,vec2(-ray.y,ray.x));
          float center=d*cameraPosition.y/(cameraPosition.y+light.y);
          float sigma=(.069+.014*center)*mix(1.28,.65,pool);
          float y=(u-center)/(.38+center*(.31-.13*pool));
          if(abs(x)>sigma*4.5 || abs(y)>3.5 || u>d)continue;
          float grain=mix(.64,.24,pool);
          float a=x/sigma+micro.x*3.*grain;
          float b=y+micro.y*3.4*grain;
          float profile=exp(-1.76*a*a-1.42*b*b)+.093*exp(-.34*a*a-.47*b*b);
          vec3 toP=vec3(p.x,0.,p.y)-light;
          float visibility=visibleLight(id,normalize(toP),min(length(toP),10.),1.);
          float fall=1.-smoothstep(10.,e.w>1.5?42.:23.,d);
          float weight=e.w>.5?.096:.22;
          vec3 color=e.rgb*(e.w>1.5?vec3(1.):vec3(1.,.64,.39));
          total+=color*(weight*profile*visibility*fall/(1.+.004*d*d));
        }
        return total*(.045+.75*film)*mix(.3,1.,crack);
      }
      vec2 ring(vec2 p){
        vec2 cell=floor(p);
        float h=fract(sin(dot(cell,vec2(32.1,133.5)))*2383.13);
        vec2 v=fract(p)-.28-.44*vec2(h,fract(h*13.3));
        float r=length(v), t=fract(h+time*.25);
        float wave=r-t*.87;
        return normalize(v)*sin(wave*166.)*exp(-abs(wave)*44.)*max(0.,1.-t*3.2);
      }
      void main(){
        vec3 view=cameraPosition-wp;
        float dist=length(view);
        view/=dist;
        float ndv=max(.001,view.y);
        vec3 grain=texture2D(grit,lane*.5).rgb;
        vec3 chip=texture2D(grit,lane*1.453+vec2(.12,.563)).rgb;
        vec2 coord=lane/vec2(5.,10.)+vec2(.5,.0);
        vec3 broad=texture2D(wet,coord*.49+vec2(-.21,.37)).rgb;
        coord+=vec2(.035*sin(lane.y*.52),.018*sin(lane.x+lane.y*.7));
        vec3 paving=texture2D(wet,coord).rgb;
        float water=paving.r+.36*(broad.r-.47)+.26*(.33-grain.b);
        float pool=smoothstep(.535,.642,water);
        float film=smoothstep(.205,.5,water);
        float rough=mix(mix(.94,.29,film),.045,pool);
        float seam=mix(.12,1.,paving.b);
        float ao=1.-.52*smoothstep(1.72,2.,abs(lane.x));
        float micro=(grain.b*.74+chip.b*.26)*paving.g*1.65;
        vec3 asphalt=pow(vec3(micro),vec3(2.2))*vec3(.91,.96,1.)*seam*mix(1.1,.39,film);
        vec2 g=(grain.rg-.5)*2.+(chip.rg-.5)*.48;
        vec2 ripple=ring(lane*.87)*.041*pool;
        vec2 macro=(texture2D(grit,lane*.12).rg-.5)*.012;
        vec2 slope=g*mix(.37,.018,pool)+ripple+macro;
        vec3 normal=normalize(vec3(slope.x,1.,-slope.y));
        vec3 irradiance,highlight;
        streetLights(wp,normal,view,max(rough,.26),irradiance,highlight);
        vec4 bounce=probe(wp,vec3(0.,1.,0.));
        vec3 col=asphalt*(irradiance*.86+bounce.rgb+vec3(.35,.56,.87)*(.44+.56*bounce.w))*.31831;
        // Across the rough water film a light breaks into streaks. Smooth,
        // deeper pools keep the reflected cables and window frames sharp.
        vec4 proj=vp*vec4(wp,1.);
        vec2 st=proj.xy/proj.w*.5+.5;
        st+=slope*vec2(.079,.182)*min(1.,7./dist);
        float blur=rough*4.15;
        vec2 stepUV=vec2(.001,.0095)*rough;
        vec3 mirror=textureLod(reflected,st,blur).rgb*.34;
        for(int k=1;k<5;k++){
          float f=float(k);
          vec2 offset=f*stepUV;
          mirror+=(textureLod(reflected,st+offset,blur).rgb+textureLod(reflected,st-offset,blur).rgb)*(.12-.015*f);
        }
        float fresnel=.057+.81*pow(1.-ndv,4.);
        float refl=mix(.025,.67,film)+.33*pool;
        float reflectance=refl*(fresnel+.056)*mix(.45,1.,paving.b);
        col=col*(1.-reflectance)+mirror*reflectance;
        col+=highlight*mix(.12,.82,film);
        col+=smear(wp.xz,g,film,pool,paving.b);
        float mist=1.-exp(-dist*dist*.00014);
        gl_FragColor=vec4(mix(col*ao,vec3(.16,.223,.323),mist),1.);
      }`
  })
  const mesh=new THREE.Mesh(geo,material)
  scene.add(mesh)
  return {
    resize(w,h){ reflection.setSize(Math.ceil(w*.71),Math.ceil(h*.71)) },
    reflect(renderer,camera,t) {
      material.uniforms.time.value=t
      if(camera.rotation.x>camera.fov*Math.PI/360+.02)return
      mirror.position.copy(camera.position)
      mirror.position.y*=-1
      mirror.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ')
      mirror.fov=camera.fov+7
      mirror.aspect=camera.aspect
      mirror.far=camera.far
      mirror.updateProjectionMatrix()
      mirror.updateMatrixWorld()
      const mat=mirror.projectionMatrix
      project.multiplyMatrices(mat,mirror.matrixWorldInverse)
      plane.set(up,.001).applyMatrix4(mirror.matrixWorldInverse)
      c.set(...plane.normal.toArray(),plane.constant)
      q.set(Math.sign(c.x),Math.sign(c.y),1,1).applyMatrix4(mirror.projectionMatrixInverse)
      c.multiplyScalar(2/c.dot(q))
      const m=mat.elements
      m[2]=c.x; m[6]=c.y; m[10]=c.z+1; m[14]=c.w
      mesh.visible=false
      renderer.setRenderTarget(reflection)
      renderer.render(scene,mirror)
      mesh.visible=true
    }
  }
}
