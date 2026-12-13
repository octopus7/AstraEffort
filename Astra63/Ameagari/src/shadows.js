import * as THREE from 'three'
import { sources } from './core.js'

// Variance shadow maps for static fixtures. Each source occupies a 3 × 2
// block of cube faces. A batch's indices are binned along the street once
// so a porch light doesn't draw the far side of the neighbourhood.
const faceSize=192, columns=7
const positive=new THREE.Vector3()
const faces=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]]

export function fixtureShadows(renderer,scene) {
  const rows=Math.ceil(sources.length/columns)
  const width=columns*3*faceSize, height=rows*2*faceSize
  const rt=new THREE.WebGLRenderTarget(width,height,{type:THREE.HalfFloatType,format:THREE.RGFormat})
  const shadowScene=new THREE.Scene()
  const mat=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    vertexShader:`
      varying vec3 local;
      void main(){
        local=position-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 local;
      void main(){
        float z=length(local)/12.;
        float dx=dFdx(z),dy=dFdy(z);
        gl_FragColor=vec4(z,z*z+.25*(dx*dx+dy*dy),0.,1.);
      }`
  })
  const bins=Array.from({length:25},()=>[])
  const offsets=[]
  let count=0
  for(const {geometry:g,material:m} of scene.children) {
    if(!g || !m.isMeshStandardMaterial || m.transparent || m.emissiveMap)continue
    const p=g.attributes.position,index=g.index.array
    offsets.push([p,count])
    for(let i=0;i<index.length;i+=3) {
      if(m.vertexColors&&i%9!==0)continue
      const z=(p.getZ(index[i])+p.getZ(index[i+1])+p.getZ(index[i+2]))/3
      const bucket=THREE.MathUtils.clamp(Math.floor((z+68)/4),0,bins.length-1)
      bins[bucket].push(count+index[i],count+index[i+1],count+index[i+2])
    }
    count+=p.count
  }
  const pos=new THREE.BufferAttribute(new Float32Array(count*3),3)
  for(const [a,offset] of offsets)pos.array.set(a.array,offset*3)
  for(const b of bins) {
    if(!b.length)continue
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',pos)
    geometry.setIndex(b)
    // Indexed geometries share positions. Bound each draw by its indices.
    const bounds=new THREE.Box3(), temp=new THREE.Vector3()
    for(const j of b)bounds.expandByPoint(temp.fromBufferAttribute(pos,j))
    geometry.boundingSphere=bounds.getBoundingSphere(new THREE.Sphere())
    geometry.boundingBox=bounds
    shadowScene.add(new THREE.Mesh(geometry,mat))
  }
  const cam=new THREE.PerspectiveCamera(91.17,1,.135,10)
  const color=renderer.getClearColor(new THREE.Color())
  const oldTarget=renderer.getRenderTarget()
  const viewport=renderer.getViewport(new THREE.Vector4())
  renderer.setClearColor(0xffffff,1)
  renderer.setRenderTarget(rt)
  renderer.clear()
  renderer.autoClear=false
  for(let id=0;id<sources.length;id++){
    const {pos,kind,radius}=sources[id]
    cam.position.copy(pos)
    cam.near=kind==='window'?.21:.115
    cam.far=radius
    cam.updateProjectionMatrix()
    const x=(id%columns)*3,y=Math.floor(id/columns)*2
    const sphere=new THREE.Sphere(pos,radius)
    for(const mesh of shadowScene.children)mesh.visible=mesh.geometry.boundingBox.intersectsSphere(sphere)
    for(let i=0;i<6;i++) {
      if((kind==='lamp' && i===1)||(kind==='headlight'&&i!==2))continue
      cam.up.set(0,1,0)
      if(i===1||i===4) cam.up.set(0,0,i===1?-1:1)
      cam.lookAt(positive.set(...faces[i]).add(pos))
      renderer.setViewport((x+i%3)*faceSize,(y+Math.floor(i/3))*faceSize,faceSize,faceSize)
      renderer.render(shadowScene,cam)
    }
  }
  renderer.autoClear=true
  renderer.setRenderTarget(oldTarget)
  renderer.setViewport(viewport)
  renderer.setClearColor(color)
  for(const m of shadowScene.children)m.geometry.dispose()
  mat.dispose()
  return { occluders:{value:rt.texture},shadowScale:{value:new THREE.Vector2(faceSize/width,faceSize/height)} }
}

export const shadowGLSL=`
  uniform sampler2D occluders;
  uniform vec2 shadowScale;
  float visibleLight(int id, vec3 d, float z, float cosA){
    vec3 a=abs(d);
    vec2 local;
    float face,s;
    if(a.x>a.y && a.x>a.z){
      face=0.;s=sign(d.x);local=vec2(s*d.z,d.y)/a.x;
    }else if(a.y>a.z){
      face=1.;s=sign(d.y);local=vec2(-d.x,-s*d.z)/a.y;
    }else{
      face=2.;s=sign(d.z);local=vec2(-s*d.x,d.y)/a.z;
    }
    vec2 tile=vec2(float((id%7)*3)+face,float((id/7)*2)+step(s,0.));
    vec2 uv=(tile+.5+local*.4899)*shadowScale;
    vec2 r=shadowScale*.0039;
    vec2 m=(textureLod(occluders,uv+r,0.).rg+textureLod(occluders,uv-r,0.).rg
      +textureLod(occluders,uv+vec2(r.x,-r.y),0.).rg+textureLod(occluders,uv+vec2(-r.x,r.y),0.).rg)*.25;
    float bias=.022+.017*z*(1.-cosA);
    float diff=max(0.,(z-bias)/12.-m.x);
    float variance=max(.000002,m.y-m.x*m.x);
    float p=variance/(variance+diff*diff);
    return .11+.89*smoothstep(.16,.86,p);
  }`
