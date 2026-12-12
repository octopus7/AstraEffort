import * as T from 'three'
import {sunlight} from './daylight'
import {depthSurface} from './solar'

// The body and four wheels are rigid batches. Keep their opaque positions
// together in a single depth draw and read the live suspension transforms.
export const carLight={bodyDepth:{value:null},bodyMatrix:{value:new T.Matrix4()},archPose:{value:new T.Matrix4()}}
export const contactPose=new T.Vector3(1,0,0)
const size=320
export function carShadow(renderer,root){
  // A painted seam or UV boundary duplicates positions in the beauty
  // pass. Only exact matches on the same moving part share a depth vertex.
  const points=[],ids=[],ix=[],seen=new Map()
  for(const [id,part] of root.children.entries()){
    seen.clear()
    for(const o of part.children){
      if(!o.isMesh||o.material.transparent)continue
      const p=o.geometry.attributes.position.array
      for(let i=0;i<p.length;i+=3){
        const x=p[i],y=p[i+1],z=p[i+2]
        const key=(Math.round(x*1e4)*65536+Math.round(y*1e4))*65536+Math.round(z*1e4)
        let k=seen.get(key)
        if(k===undefined||points[3*k]!==x||points[3*k+1]!==y||points[3*k+2]!==z){
          k=ids.length
          seen.set(key,k)
          points.push(x,y,z);ids.push(id)
        }
        ix.push(k)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('joint',new T.Uint8BufferAttribute(ids,1))
  geo.setIndex(ix)
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,colorWrite:false,uniforms:{pose:{value:root.children.map(g=>g.matrixWorld)}},
    vertexShader:`
      attribute float joint;
      uniform mat4 pose[5];
      void main(){gl_Position=projectionMatrix*viewMatrix*(pose[int(joint)]*vec4(position,1.));}`,
    fragmentShader:'void main(){gl_FragColor=vec4(0.);}'
  })
  const caster=new T.Mesh(geo,mat),target=depthSurface(size)
  caster.frustumCulled=false
  carLight.bodyDepth.value=target.depthTexture
  carLight.archPose.value=root.children[0].matrixWorld
  const camera=new T.OrthographicCamera(-3.2,3.2,3.2,-3.2,.25,12.25)
  const sun=new T.Vector3(...sunlight)
  camera.position.copy(sun);camera.lookAt(0,0,0)
  return function project(heave){
    const yaw=root.children[1].rotation.y
    contactPose.set(Math.cos(yaw),Math.sin(yaw),heave)
    root.updateMatrixWorld()
    camera.position.copy(root.position).addScaledVector(sun,6.25)
    camera.position.y+=.95
    camera.updateMatrixWorld()
    carLight.bodyMatrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    renderer.setRenderTarget(target)
    renderer.render(caster,camera)
    renderer.setRenderTarget(null)
  }
}

export const bodyGL=`
  uniform highp sampler2DShadow bodyDepth;
  uniform mat4 bodyMatrix;
  float bodySun(vec3 p,float radius){
    vec3 q=(bodyMatrix*vec4(p,1.)).xyz*.5+.5;
    if(max(abs(q.x-.5),abs(q.y-.5))>.49)return 1.;
    q.z-=.00072;
    vec2 r=vec2(.89,.37)*(radius/${size}.);
    vec3 a=vec3(r,0.),b=vec3(-r.y,r.x,0.);
    return .25*(texture(bodyDepth,q+a)+texture(bodyDepth,q-a)+texture(bodyDepth,q+b)+texture(bodyDepth,q-b));
  }
`
