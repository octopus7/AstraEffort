import * as T from 'three'
import {clamp} from './physics'
import {wheelSpray} from './spray'
import {groundY} from './surface'
import {sunGL,sunTint} from './daylight'
import {sunUniforms,visibilityGL} from './solar'
import {bodyGL,carLight} from './contact'
import {oreUniform,oreGL} from './ore'
import {motor} from './boost'

// Resolve the shadow and incidence across each puff on a small vertex grid.
// The colour integral is a single-scattering approximation. Reuse the dirt
// noise at multiple scales for the rolling edge of the suspended sand.
function plume(grain,car,tail){
  return new T.ShaderMaterial({
    uniforms:{...sunUniforms,...carLight,...oreUniform,grain:{value:grain},tail:{value:tail},
      car:{value:car},motor:{value:motor},sunColor:{value:new T.Color(sunTint)}},
    transparent:true,depthWrite:false,
    vertexShader:visibilityGL+bodyGL+oreGL+`
      attribute vec3 centre,bed;
      attribute vec4 style;
      uniform vec4 car,motor;
      uniform vec2 tail;
      uniform vec3 sunColor;
      varying vec3 light;
      varying vec4 coord;
      varying vec2 fog;
      void main(){
        vec4 eye=viewMatrix*vec4(centre,1.);
        vec2 p=position.xy*vec2(1.,.78)*style.x;
        vec3 offset=(vec4(p,0.,0.)*viewMatrix).xyz;
        vec3 world=centre+offset;
        eye.xy+=p;
        gl_Position=projectionMatrix*eye;
        float height=bed.z+offset.y-dot(bed.xy,offset.xz);
        float s=sin(style.y),c=cos(style.y);
        coord=vec4(position.xy*2.,mat2(c,s,-s,c)*position.xy*8.+vec2(23.71,38.17)*style.w);
        fog=vec2(style.z*smoothstep(1.72,3.68,-eye.z),height);
        // Relative Henyey-Greenstein phase function, g = 0.47.
        float u=dot(normalize(world-cameraPosition),${sunGL});
        float phase=.7791*pow(1.2209-.94*u,-1.5);
        vec3 sun=sunlightAt(world)*bodySun(world,1.39);
        vec3 fill=spill(centre,vec3(0.,1.,0.));
        vec3 sky=mix(vec3(.124,.044,.048),vec3(.187,.104,.118),smoothstep(.02,1.26,height));
        light=sky+.14*fill+vec3(.99,.51,.263)*sunColor*sun*(.32+.58*phase);
        // Both active ports scatter light in the airborne material. Keep
        // their world-space positions attached to the steering chassis.
        vec2 d=mat2(car.z,-car.w,car.w,car.z)*(world.xz-car.xy);
        vec3 q=vec3(abs(d.x)-.73,world.y-tail.x-.465,d.y-2.35);
        vec3 hot=mix(vec3(1.,.32,.028),vec3(.74,1.,.046),step(1.,motor.z));
        vec3 lamp=vec3(.008,.058,.105)+motor.z*.28*hot+motor.y*vec3(.021,.54,.93);
        light+=lamp/(.35+dot(q,q)*2.4);
        q.y-=.54;
        light+=vec3(.24,.019,.004)*tail.y/(.49+dot(q,q)*2.3);
      }`,
    fragmentShader:`
      uniform sampler2D grain;
      varying vec3 light;
      varying vec4 coord;
      varying vec2 fog;
      float noiseAt(vec2 p){return texture2D(grain,p/256.).r-.5;}
      void main(){
        vec2 a=coord.zw;
        float v=noiseAt(a);
        vec2 eddy=a+vec2(v,noiseAt(a+61.))*.93;
        float f=.52*v+.37*noiseAt(eddy*2.37)+.21*noiseAt(eddy*5.5)+.09*noiseAt(eddy*11.7);
        // Keep the outer edge transparent even at peaks in the noise.
        float r=dot(coord.xy,coord.xy);
        float span=max(0.,.94-r+.68*f*(1.-smoothstep(.43,1.,r)));
        float tau=fog.x*span*span*(1.04+1.31*f)*smoothstep(.005,.24,fog.y);
        vec3 tint=light*(.965+.24*f);
        vec3 high=max(tint-.68,vec3(0.));
        tint=min(tint,vec3(.68))+high/(1.+3.125*high);
        gl_FragColor=vec4(sRGBTransferOETF(vec4(tint,1.)).rgb,1.-exp(-tau));
      }`
  })
}

export function dustTrail(grain,car){
  const spray=wheelSpray(),tail=new T.Vector2(),queue=[]
  const quad=new T.PlaneGeometry(1,1,4,4),geo=new T.InstancedBufferGeometry()
  geo.index=quad.index;geo.attributes=quad.attributes
  const attribute=(name,components)=>{
    const attr=new T.InstancedBufferAttribute(new Float32Array(spray.puffs.length*components),components)
    attr.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,attr)
    return attr
  }
  const centre=attribute('centre',3),style=attribute('style',4),bed=attribute('bed',3)
  const group=new T.Mesh(geo,plume(grain,car,tail))
  group.frustumCulled=false;group.renderOrder=-1
  let active=false
  function sample(c,ride,dt){
    active=true
    tail.set(ride.base,c.brake)
    spray.sample(c,ride,dt)
  }
  function update(c,cam){
    if(!c.t&&active){spray.clear();active=false}
    queue.length=0
    cam.updateMatrixWorld()
    const m=cam.matrixWorldInverse.elements
    for(const p of spray.puffs){
      if(p.life<=0)continue
      p.depth=m[2]*p.x+m[6]*p.y+m[10]*p.z+m[14]
      if(p.depth< -1.72)queue.push(p)
    }
    // Alpha blending must follow eye depth even when the pool wraps.
    queue.sort((a,b)=>a.depth-b.depth)
    let n=0
    for(const p of queue){
      const age=.45-p.life
      const h=groundY(p.x,p.z,p.s,p.d)??p.y-.16
      const dx=groundY(p.x+.2,p.z,p.s,p.d)??h,dz=groundY(p.x,p.z+.2,p.s,p.d)??h
      bed.setXYZ(n,5*(dx-h),5*(dz-h),p.y-h)
      centre.setXYZ(n,p.x,p.y,p.z)
      // Anchor the noise to the launch angle while the grid rotates.
      style.setXYZW(n++,(.81+age*11.8)*p.size,p.angle,p.strength*clamp(p.life*4,0,1),p.angle-p.spin*age)
    }
    geo.instanceCount=n
    centre.needsUpdate=style.needsUpdate=bed.needsUpdate=true
  }
  return {group,update,sample,stones:spray.stones}
}
