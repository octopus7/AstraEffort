import * as T from 'three'
import {colors} from './brood.js'

const eyes=Object.fromEntries(Object.entries(colors).map(([kind,palette])=>[kind,new T.Color(palette[3].slice(1))]))

// Batch boots, grounded claws, and the broad penumbra of airborne enemies.
// Seven concurrent enemies fit even when all have six legs and two eyes.
export function contacts(scene,index){
  const capacity=80,geometry=new T.PlaneGeometry().rotateX(-Math.PI/2)
  const tint=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
  geometry.setAttribute('tint',tint)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 tint;
      varying vec4 ink;
      varying vec2 q;
      void main(){
        ink=tint;q=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec4 ink;
      varying vec2 q;
      void main(){
        float fade=1.-smoothstep(.0,1.,length(q));
        gl_FragColor=vec4(ink.rgb,ink.a*fade);
        #include <colorspace_fragment>
      }`
  })
  const layer=new T.InstancedMesh(geometry,material,capacity)
  layer.frustumCulled=false
  layer.instanceMatrix.setUsage(T.DynamicDrawUsage);tint.setUsage(T.DynamicDrawUsage)
  scene.add(layer)
  const pose=new T.Matrix4(),size=new T.Vector3(),at=new T.Vector3()
  const dark=new T.Color(0x0b0a1b),boost=new T.Color(0x38deff)
  let count
  function add(x,z,w,d,alpha,yaw=0,c=dark){
    if(alpha<=0)return
    pose.makeRotationY(yaw).scale(size.set(w,1,d)).setPosition(x,.047,z)
    layer.setMatrixAt(count,pose)
    tint.setXYZW(count++,c.r,c.g,c.b,alpha)
  }
  return (hero,enemies,eye,dash)=>{
    count=0
    const p=hero.root.position
    if(dash){
      const {x,z,dx,dz,duration,age}=dash
      const a=Math.min(1,1-(age-duration)/.4)
      const length=Math.hypot(dx,dz)
      if(a>0&&length>.18){
        const yaw=Math.atan2(-dz,dx)
        add(x+dx*.57,z+dz*.57,length*1.69,2.06,.56*a,yaw,boost)
        add(x+dx*.57,z+dz*.57,length*1.35,.41,.82*a,yaw,boost)
      }
    }
    add(p.x,p.z,2.67,2.21,.61)
    for(const {boot} of hero.legs){
      boot.getWorldPosition(at)
      add(at.x,at.z-.07,.72,.93,.63-(at.y-.173)*2.6,boot.rotation.y)
    }
    for(const [e,a] of enemies){
      const s=a.root.scale.x,lift=e.air?e.y-1:e.lift||0
      const span=s*(3.39+.6*lift)
      add(e.x,e.z,span,.84*span,.77/(1.+1.42*lift),a.root.rotation.y)
      for(const leg of a.limbs){
        const foot=leg.planted
        add(foot.x,foot.z,.62*s,.56*s,.71-2.74*(foot.y+lift)/s)
      }
      if(index!==0&&index!==4)continue
      // The two glossy decks catch a soft trace of the creature's glowing
      // eyes. Project their animated positions through the horizontal plane.
      const one=e.air||e.kind==='x',h=one?.31:.251
      const shine=one?.68:.61
      const color=eyes[e.kind]
      for(let k=one?0:-1;k<=1;k+=2){
        a.skull.localToWorld(at.set(k*.306,h,shine))
        const t=at.y/(at.y+eye.y)
        const yaw=Math.atan2(eye.x-at.x,eye.z-at.z)
        const width=s*(one?1.18:.84)*(1-t*.51)
        add(at.x+(eye.x-at.x)*t,at.z+(eye.z-at.z)*t,width,
          width*(2.41+.12*Math.abs(eye.z-at.z)),e.air?.14:.27,yaw,color)
      }
    }
    layer.count=count
    layer.instanceMatrix.needsUpdate=tint.needsUpdate=true
  }
}
