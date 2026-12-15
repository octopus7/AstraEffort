import * as T from 'three'
import {smooth} from './land.js'

// A horizontal plane follows the terrain. When looking at a nearby storefront
// the same virtual camera can also render one vertical reflection for its row.
// Receivers and fine geometry stay on layer 0 to avoid recursive sampling.
export function reflection(renderer){
  const camera=new T.PerspectiveCamera()
  const plane=new T.Plane()
  const normal=new T.Vector3(0,1,0),view=new T.Vector3(),corner=new T.Vector4()
  const target=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true})
  const surface=target(),shop=target()
  const glass={
    shopfront:{value:shop.texture},
    shopProjection:{value:new T.Matrix4()},
    shopSide:{value:new T.Vector2()}
  }
  const uniforms={
    mirror:{value:surface.texture},
    mirrorView:{value:new T.Matrix4()},
    planeLevel:{value:new T.Vector2()}
  }
  function include(scene){
    scene.traverse(o=>{
      // The street can be seen through shop reflections, but must never
      // sample its own horizontal reflection framebuffer while rendering it.
      if(o.isMesh && o.geometry.attributes.soil)o.layers.enable(2)
      if(o.isLight || (o.isMesh && !o.material.transparent && !o.material.userData.glazing && !o.geometry.attributes.species && !o.geometry.attributes.comb &&
          !o.geometry.attributes.bed && !o.geometry.attributes.soil))o.layers.enable(1)
    })
  }
  function project(scene,eye,rt,matrix,constant,div){
    camera.layers.set(1)
    if(rt===shop)camera.layers.enable(2)
    rt.setSize(Math.ceil(renderer.domElement.width/div),Math.ceil(renderer.domElement.height/div))
    const distance=normal.dot(eye.position)+constant
    camera.position.copy(eye.position).addScaledVector(normal,-2*distance)
    camera.up.set(0,1,0).applyQuaternion(eye.quaternion).reflect(normal)
    view.set(0,0,-1).applyQuaternion(eye.quaternion).reflect(normal).add(camera.position)
    camera.lookAt(view)
    camera.updateMatrixWorld()
    camera.projectionMatrix.copy(eye.projectionMatrix)
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)

    // An oblique near plane clips the unseen side of either receiver.
    plane.set(normal,constant+(rt===shop?-.103:.028)).applyMatrix4(camera.matrixWorldInverse)
    const c=plane.normal,m=camera.projectionMatrix.elements
    corner.set(Math.sign(c.x)/m[0],Math.sign(c.y)/m[5],-1,(1+m[10])/m[14])
    const denominator=c.x*corner.x+c.y*corner.y-c.z+plane.constant*corner.w
    if(denominator<.001)return false
    const k=2/denominator
    m[2]=c.x*k;m[6]=c.y*k;m[10]=1+c.z*k;m[14]=plane.constant*k
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    const auto=renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate=false
    try{
      renderer.setRenderTarget(rt)
      renderer.render(scene,camera)
    }finally{
      renderer.shadowMap.autoUpdate=auto
      renderer.setRenderTarget(null)
    }
    return true
  }
  function paint(scene,eye,s,q){
    const level=uniforms.planeLevel.value
    const reach=Math.abs(eye.position.z)
    const town=s.wet>.24&&(s.z>76&&s.z<195 || s.z< -141&&s.z> -219)
    const h=town?2:0
    const amount=town?smooth(.24,.75,s.wet):1-smooth(19,32,reach)
    level.set(h,0)
    const window=glass.shopSide.value
    window.set(0,0)
    if(q===0||!renderer.shadowMap.enabled)return false
    if(q===2&&s.z>85&&s.z<194){
      eye.getWorldDirection(view)
      const side=Math.sign(view.x)
      const metres=8.86-side*eye.position.x
      const strength=smooth(.27,.59,Math.abs(view.x))*(1.-smooth(11,16,metres))
      normal.set(-side,0,0)
      if(strength>.002&&metres>.21&&project(scene,eye,shop,glass.shopProjection.value,8.86,3.25))
        window.set(side,strength)
    }
    if(!amount||eye.position.y<=h+.09)return false
    normal.set(0,1,0)
    if(!project(scene,eye,surface,uniforms.mirrorView.value,-h,q===2?2.5:4))return false
    level.y=amount
    return true
  }
  return {uniforms,glass,paint,include}
}

export const mirroredSurface=/* glsl */`
  uniform sampler2D mirror;
  uniform mat4 mirrorView;
  uniform vec2 planeLevel;
  vec3 planar(vec3 p,vec2 distortion,vec3 fallback,float lod){
    float onPlane=(1.-smoothstep(.035,.18,abs(p.y-planeLevel.x)))*planeLevel.y;
    if(onPlane<.01)return fallback;
    vec4 projected=mirrorView*vec4(p.x,planeLevel.x,p.z,1.);
    vec2 uv=projected.xy/max(.0001,projected.w)*.5+.5;
    vec2 limit=abs(uv-.5);
    float inside=1.-smoothstep(.451,.498,max(limit.x,limit.y));
    vec3 value=textureLod(mirror,clamp(uv+distortion,.001,.999),lod).rgb;
    return mix(fallback,min(value,vec3(4.)),onPlane*inside);
  }
`
