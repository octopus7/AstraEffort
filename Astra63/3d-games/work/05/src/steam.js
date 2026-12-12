import * as T from 'three'
import {seed} from './line.js'
import {weatherUniforms} from './patina.js'

// Exhaust, whistle and the cylinder drain cocks share one instanced mesh.
// The ash colour changes at release, while the live light still reaches old puffs.
function vaporMaterial(){
  return new T.ShaderMaterial({
    uniforms:weatherUniforms(),transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 mist;
      varying vec3 local,vNormalWorld,eye;
      varying vec4 fade;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        mat3 basis=mat3(instanceMatrix);
        vNormalWorld=mat3(normalize(basis[0]),normalize(basis[1]),normalize(basis[2]))*normal;
        local=position;
        eye=cameraPosition-p.xyz;
        fade=mist;
        fade.x*=smoothstep(mist.w,mist.w+.12,p.y);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D millMap;
      uniform vec3 skyLight,hazeLight;
      uniform float crewLight;
      varying vec3 local,vNormalWorld,eye;
      varying vec4 fade;
      void main(){
        vec3 n=normalize(vNormalWorld);
        vec2 uv=local.xy+local.z*vec2(.26,.58);
        vec4 cloud=texture2D(millMap,.39*uv+fade.z);
        float flock=.64*cloud.r+.36*cloud.b;
        float depth=clamp(dot(n,normalize(eye))+.62*(flock-.54),0.,1.);
        float alpha=fade.x*smoothstep(.04,.98,depth)*(.42+.97*flock);
        float top=.54+.4*n.y+.14*n.x;
        vec3 vapor=mix(vec3(.91,.914,.932),vec3(.131,.103,.09),fade.y);
        vec3 sky=mix(hazeLight,skyLight,.29);
        vec3 light=mix(sky,vec3(dot(sky,vec3(.24,.62,.14))),.36+.35*crewLight)*(.73+.47*top)+vec3(.086,.064,.038)*crewLight;
        gl_FragColor=vec4(vapor*light*(.85+.27*flock),alpha);
        #include <colorspace_fragment>
      }`
  })
}

const tau=Math.PI*2
export function exhaust(scene,train){
  const g=new T.IcosahedronGeometry(1,1),rng=seed(93012)
  const count=78+28+4*8,cloud=new T.InstancedMesh(g,vaporMaterial(),count)
  const mist=new T.InstancedBufferAttribute(new Float32Array(4*count),4).setUsage(T.DynamicDrawUsage)
  g.setAttribute('mist',mist)
  cloud.instanceMatrix.setUsage(T.DynamicDrawUsage)
  cloud.name='Engine exhaust'
  scene.add(cloud)
  const engine=train.cars[0],m=new T.Object3D(),origin=new T.Vector3(),velocity=new T.Vector3(),out=new T.Vector3()
  const up=new T.Vector3(0,1,0),jet=new T.Vector3()
  engine.updateMatrixWorld(true)
  const stream=(port,n,life,side=0)=>{
    const last=port.clone().applyMatrix4(engine.matrixWorld)
    const parts=Array.from({length:n},(_,i)=>({
      origin:last.clone(),v:new T.Vector3(),out:new T.Vector3(),age:life*i/n,
      factor:.82+.39*rng(),phase:tau*rng(),seed:rng()*3,weight:port===train.stack.position?.21:0,power:0
    }))
    return {side,port,life,last,parts}
  }
  const stack=stream(train.stack.position,78,2.16)
  const whistle=stream(train.whistle.position,28,.72)
  const streams=[stack,whistle,...[-1,1].flatMap(s=>[1.927,2.431].map(x=>stream(new T.Vector3(x,.666,1.206*s),8,.63,s)))]
  function step(dt,speed,miles,blow){
    engine.updateWorldMatrix(true,false)
    cloud.count=0
    for(const flow of streams){
      const {port,last,life,side,parts}=flow
      origin.copy(port).applyMatrix4(engine.matrixWorld)
      if(dt>0)velocity.subVectors(origin,last).multiplyScalar(1/dt)
      out.set(0,0,side).applyQuaternion(engine.quaternion)
      for(const p of parts){
        p.age+=dt
        if(p.age>=life){
          p.age%=life
          p.origin.lerpVectors(last,origin,1-p.age/dt)
          p.v.copy(velocity)
          p.out.copy(out)
          p.power=Math.min(speed/18.75,1)
          const rotation=(miles-p.age*speed)/.756
          const beat=.5+.5*Math.cos(rotation*4)
          if(side){
            const piston=-rotation+side*Math.PI/4
            const opening=.5+.5*Math.cos(piston)*(port.x>2?-1:1)
            p.weight=T.MathUtils.smoothstep(speed,.06,.91)*(1-T.MathUtils.smoothstep(speed,6,12))*(.39+.55*opening)
          }else if(flow===whistle)p.weight=blow?.56:0
          else p.weight=.21+.43*p.power+.39*beat*T.MathUtils.smoothstep(speed,.18,5)
        }
        if(!p.weight)continue
        const t=p.age/life,a=p.age,angle=p.phase,dx=Math.sin(angle+t*2.8),dz=Math.cos(angle+t*3.8)
        // The released steam inherits forward momentum, then entrains still air.
        // This integrates the deceleration from birth rather than following the stack.
        const lag=side?.075:.16
        m.position.copy(p.origin).addScaledVector(p.v,lag*(1-Math.exp(-a/lag)))
        let r,density,soot=0
        if(side){
          m.position.addScaledVector(p.out,(1-Math.exp(-a*5))*.83)
          m.position.y+=.23*t-.39*(1-Math.exp(-a*13))
          m.position.x+=dx*t*.27
          r=(.058+.51*t**.73)*p.factor
          density=p.weight*(1-t)**1.65
        }else if(flow===whistle){
          m.position.y+=5.6*a
          m.position.x+=(.32*dx-1.77)*t*t
          m.position.z+=.45*dz*t*t
          r=(.109+.64*t)*p.factor
          density=p.weight*(1-t**1.43)
        }else{
          m.position.y+=3.04*a+(.64+.4*dx)*t+.66*p.power*(1-Math.exp(-a*6))
          m.position.x+=1.52*dx*t-5.4*t*t
          m.position.z+=1.74*dz*t
          r=(.215+1.08*(1-Math.exp(-a*1.94))+.87*t)*p.factor
          density=p.weight*(1-t**1.22)
          soot=(.56+.26*p.power+.16*Math.sin(angle))*(1-T.MathUtils.smoothstep(a,.045,1.04))
        }
        if(flow===whistle){
          // Follow the tangent of the narrow jet as the locomotive pulls away.
          jet.copy(p.v).multiplyScalar(Math.exp(-a/lag)-1)
          jet.x-=3.54*t/life
          jet.y+=5.6
          m.scale.set(r,r*.86+jet.length()*life/parts.length,r)
          m.quaternion.setFromUnitVectors(up,jet.normalize())
          m.rotateY(angle+t)
        }else{
          m.scale.set(r,r*(side?.68:1.14),r)
          m.rotation.set(angle+t,2*angle,t*1.76)
        }
        m.updateMatrix()
        mist.setXYZW(cloud.count,density,soot,p.seed+.19*t,side?.012:port.y-.041)
        cloud.setMatrixAt(cloud.count++,m.matrix)
      }
      last.copy(origin)
    }
    mist.needsUpdate=cloud.instanceMatrix.needsUpdate=true
    cloud.computeBoundingSphere()
  }
  return {step,cloud}
}
