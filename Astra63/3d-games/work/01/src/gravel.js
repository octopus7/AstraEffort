import * as T from 'three'
import {oreUniform,oreGL} from './ore.js'
import {rng,road} from './physics.js'
import {sunlight} from './daylight.js'
import {soil} from './soil.js'
import {onGround} from './surface.js'
import {earthGL,sunUniforms} from './solar.js'
import {bodyGL,carLight} from './contact.js'

// A rolling window of four-metre strips. Coordinates are independent of the
// order in which the strips are visited, including after a restart.
const strips=10,per=48
export const stoneField={stoneDepth:{value:null},stoneCenter:{value:new T.Vector3()}}

// Project the exposed cap of each embedded pebble onto a 24 m patch.
// A 3/64 m grid aligned to world space remains stationary across updates.
function contactField(anchors,shapes){
  const data=new Uint8Array(512*512)
  const tex=new T.DataTexture(data,512,512,T.RedFormat)
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
  stoneField.stoneDepth.value=tex
  const den=64/3,origin=stoneField.stoneCenter.value
  const [sx,sy,sz]=sunlight,u=sx/Math.hypot(sx,sz),v=sz/Math.hypot(sx,sz)
  return i=>{
    const p=road(4*i+2)
    const x=Math.round(p.x*den),z=Math.round(p.z*den)
    origin.x=x/den;origin.y=z/den
    data.fill(0)
    for(let j=0;j<anchors.count;j++){
      const r=den*Math.sqrt(shapes.getX(j)*shapes.getZ(j))
      const shift=.42*den*shapes.getY(j)*Math.hypot(sx,sz)/sy
      const a=anchors.getX(j)*den-x+255.5-u*shift,b=anchors.getZ(j)*den-z+255.5-v*shift
      const w=r+.51,h=w+shift,f=1.43*h
      const strength=231*Math.min(1,r*r)
      for(let y=Math.max(0,Math.ceil(b-f));y<=b+f&&y<512;y++)
        for(let k=Math.max(0,Math.ceil(a-f));k<=a+f&&k<512;k++){
          const dx=k-a,dz=y-b,t=(dx*u+dz*v)/h,l=(dz*u-dx*v)/w,index=y*512+k
          data[index]=Math.max(data[index],strength*(1.-.5*(t*t+l*l)))
        }
    }
    tex.needsUpdate=true
  }
}
export function gravel(stones=[]){
  const geo=new T.InstancedBufferGeometry().copy(new T.SphereGeometry(1,8,5))
  geo.instanceCount=strips*per
  const anchor=new T.InstancedBufferAttribute(new Float32Array(strips*per*4),4)
  const shape=new T.InstancedBufferAttribute(new Float32Array(strips*per*4),4)
  const stamp=contactField(anchor,shape)
  const capacity=anchor.count+stones.length
  const batch=n=>new T.InstancedBufferAttribute(new Float32Array(capacity*n),n).setUsage(T.DynamicDrawUsage)
  const visible=batch(4),sizes=batch(4),roll=batch(1)
  geo.setAttribute('roll',roll)
  geo.setAttribute('anchor',visible);geo.setAttribute('shape',sizes)
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),.21)
  const mat=new T.ShaderMaterial({
    uniforms:{...sunUniforms,...carLight,...oreUniform},
    vertexShader:oreGL+`
      attribute vec4 anchor,shape;
      attribute float roll;
      varying vec3 world,slope,shade;
      void main(){
        float sn=sin(anchor.w),cs=cos(anchor.w);
        mat2 spin=mat2(cs,sn,-sn,cs);
        vec3 scale=shape.xyz;
        vec3 q=position;
        q.x+=.23*q.z*q.y+.082*q.z;
        q.z+=.124*q.x*q.x;
        q*=scale;
        slope=normalize(normal/scale);
        if(roll!=0.){
          float c=cos(roll),s=sin(roll);
          mat2 turn=mat2(c,s,-s,c);
          q.xy=turn*q.xy;slope.xy=turn*slope.xy;
        }
        q.xz=spin*q.xz;
        float fade=1.-smoothstep(19.,28.,length(anchor.xz-cameraPosition.xz));
        world=anchor.xyz+q*fade;
        slope.xz=spin*slope.xz;
        oreLight=spill(world,slope);
        shade=mix(vec3(.326,.13,.14),vec3(.975,.667,.385),shape.w);
        shade*=roll!=0.?1.:.38+.62*smoothstep(-.1,.83,position.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:earthGL+bodyGL+`
      varying vec3 oreLight;
      varying vec3 world,slope,shade;
      void main(){
        vec3 v=normalize(cameraPosition-world);
        vec3 lit=sunlightAt(world+vec3(0.,.24,0.))*bodySun(world,1.5);
        gl_FragColor=vec4(mineral(shade,normalize(slope),v,.86,lit,.83,oreLight),1.);
      }`
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.frustumCulled=false
  const ready=Array(strips)
  let last
  function update(s,cam){
    const here=Math.floor(s/4)
    if(last!==here)for(let i=here-3;i<here+strips-3;i++){
      const k=(i+strips)%strips
      if(ready[k]===i)continue
      ready[k]=i
      const random=rng(Math.imul(i+71,982157))
      let station,d,coarse
      for(let j=0;j<per;j++){
        if(j%3===0){
          station=i*4+random()*4
          coarse=soil(station)
          d=(random()<.5?1:-1)*(j%9===0?random()*5.8:4.92-1.62*coarse+random()*5.4)
        }
        const f=station+(random()-.5)*.77,u=d+(random()-.5)*1.1
        const [x,y,z]=onGround(f,u)
        const r=(.017+.063*random()**2)*(Math.abs(u)<4.9?.68:1)*(.66+.66*coarse)
        const h=r*(.44+.42*random()),index=k*per+j
        anchor.setXYZW(index,x,y-h*.18,z,random()*6.28)
        shape.setXYZW(index,r,h,r*(.57+.72*random()),random())
      }
    }
    if(last!==here)stamp(here)
    stoneField.stoneCenter.value.z=s
    last=here
    if(cam){
      cam.updateMatrixWorld()
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    }
    let count=0
    for(let i=0;i<anchor.count;i++){
      if(cam){
        sphere.center.fromBufferAttribute(anchor,i)
        const dx=sphere.center.x-cam.position.x,dz=sphere.center.z-cam.position.z
        if(dx*dx+dz*dz>784||!frustum.intersectsSphere(sphere))continue
      }
      visible.copyAt(count,anchor,i);sizes.copyAt(count,shape,i);roll.setX(count,0)
      count++
    }
    // Airborne stones share the sand material, shadow maps and one draw
    // with the embedded gravel. Use a second rotation for tumbling.
    for(let i=0;i<stones.length;i++){
      const p=stones[i]
      if(p.life<=0)continue
      sphere.center.set(p.x,p.y,p.z)
      if(cam&&!frustum.intersectsSphere(sphere))continue
      const r=p.size*Math.min(1,p.life*9)
      visible.setXYZW(count,p.x,p.y,p.z,p.angle)
      sizes.setXYZW(count,.53*r,.32*r,.61*r,.16+.67*((i*37)%71)/71)
      roll.setX(count++,.69*p.angle)
    }
    geo.instanceCount=count
    visible.needsUpdate=sizes.needsUpdate=roll.needsUpdate=true
  }
  return {mesh,update}
}
