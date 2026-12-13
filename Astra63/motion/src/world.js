import * as T from 'three'
import { terrain } from './terrain.js'

export function horizon(scene) {
  const {sin,cos}=Math
  // Separate folded silhouettes read through the distance haze.
  for (let j=0;j<3;j++){
    const g=new T.PlaneGeometry(1,1,480,24)
    const a=g.attributes.position,colors=[]
    for(let i=0;i<a.count;i++) {
      const angle=(a.getX(i)+.5)*Math.PI*2+.71, v=.5-a.getY(i)
      const r=111+v*39+28*j+13*sin(5*angle+j+.83)+3.5*sin(23*angle+v*2+j)
      const t=angle+1.7*j
      const ridge = 7*sin(7*t)+3.3*cos(16*t)+1.5*sin(47*t)+.73*cos(93*t)+.41*sin(122*t)
      const h=v*(17+j*13+ridge+3*sin(t*22+v*4))-3
      a.setXYZ(i,sin(angle)*r,h,-cos(angle)*r)
      colors.push(...new T.Color([0x596946,0x55664e,0x627070][j]).multiplyScalar(.8+.13*sin(123*t-4*v)+.23*sin(38*t)).toArray())
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    const hills=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    scene.add(hills)
  }
}

// Retract immediately on obstruction. Ease back out after the obstacle
// clears to avoid repeated pops while following the character past a trunk.
export function cameraClearance(obstacles) {
  const boxes=obstacles.map(o=>new T.Box3(
    new T.Vector3(o.minX??o.x-o.r,0,o.minZ??o.z-o.r),
    new T.Vector3(o.maxX??o.x+o.r,o.height,o.maxZ??o.z+o.r)
  ).expandByScalar(.13))
  for(const side of [-1,1])boxes.push(new T.Box3().setFromCenterAndSize(
    new T.Vector3(side*22,4,0),new T.Vector3(19.4,8,110)))
  const ray=new T.Ray(),hit=new T.Vector3()
  let fraction=1
  return (eye,focus,w,h)=>{
    ray.origin.copy(w.p)
    ray.origin.y=w.baseY+1.14
    ray.direction.subVectors(eye,ray.origin)
    const length=ray.direction.length()
    ray.direction.normalize()
    let free=length
    for(const box of boxes){
      if(ray.intersectBox(box,hit))free=Math.min(free,Math.max(.06,hit.distanceTo(ray.origin)-.095))
    }
    fraction=Math.min(free/length,T.MathUtils.damp(fraction,1,6,h))
    if(fraction>=.999)return
    eye.lerp(ray.origin,1-fraction)
    focus.lerp(ray.origin,1-fraction)
    eye.y+=1.72*(1-T.MathUtils.smoothstep(length*fraction,.15,2.22))
  }
}

export function footShadows(scene) {
  const c=document.createElement('canvas')
  c.width=c.height=96
  const ctx=c.getContext('2d')
  const fade=ctx.createRadialGradient(48,48,0,48,48,48)
  fade.addColorStop(0,'rgba(18,8,0,.97)')
  fade.addColorStop(.38,'rgba(14,7,0,.55)')
  fade.addColorStop(1,'rgba(0,0,0,0)')
  ctx.fillStyle=fade;ctx.fillRect(0,0,96,96)
  const alpha=new T.CanvasTexture(c)
  const discs=[]
  for(let i=0;i<3;i++){
    const mesh=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({map:alpha,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}))
    scene.add(mesh);discs.push(mesh)
  }
  return w=>discs.forEach((m,i)=>{
    const f=w.feet[i], base=f?f.origin:w.p, y=terrain(base.x,base.z)
    m.position.set(base.x,y+.007,base.z)
    if(f){
      m.rotation.y=-f.a
      m.translateZ(-.047)
      m.scale.set(.32,1,.54)
      m.material.opacity=.72*Math.exp(-7*Math.max(0,base.y-y))
    }else{
      m.scale.set(1.2,1,1.2)
      m.material.opacity=.24
    }
  })
}
