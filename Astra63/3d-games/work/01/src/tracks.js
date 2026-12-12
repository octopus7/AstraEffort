import * as T from 'three'
import {clamp} from './physics'
import {track,axle,radius} from './ride'
import {soil} from './soil.js'
export const treadMap={imprint:{value:null},printCenter:{value:new T.Vector2()}}

// Rasterise the actual rear axle history in a world-locked, 8 m square
// window. The two channels store compression and displaced sand separately.
export function tracks(renderer){
  const target=new T.WebGLRenderTarget(512,512,{format:T.RGFormat,depthBuffer:false,
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const camera=new T.OrthographicCamera(),center=treadMap.printCenter.value
  treadMap.imprint.value=target.texture
  const size=90,n=size*4,geo=new T.BufferGeometry(),indices=[]
  const vertices=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
  const marks=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage)
  const shear=new T.BufferAttribute(new Float32Array(n),1).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',vertices)
  geo.setAttribute('mark',marks)
  geo.setAttribute('shear',shear)
  // At crossings the most recent track covers the earlier one.
  for(let t=size-2;t>=0;t--)for(let k=0;k<2;k++){
    const a=4*t+2*k
    indices.push(a,a+1,a+4,a+1,a+5,a+4)
  }
  geo.setIndex(indices);geo.setDrawRange(0,0)
  const mat=new T.ShaderMaterial({
    uniforms:{printCenter:treadMap.printCenter},
    depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.NoBlending,
    vertexShader:`
      attribute vec4 mark;
      attribute float shear;
      uniform vec2 printCenter;
      varying vec4 trail;
      varying float push;
      void main(){
        trail=mark;push=shear;
        gl_Position=vec4((position.xz-printCenter)*.25,0.,1.);
      }`,
    fragmentShader:`
      varying vec4 trail;
      varying float push;
      void main(){
        float x=abs(trail.x);
        // Two staggered rows of 36 tread blocks per revolution.
        float t=trail.y*${(36/(2*Math.PI*radius)).toFixed(5)}+.71*x+.42*step(0.,trail.x);
        float sharp=1.-smoothstep(.14,.69,fwidth(t));
        float lug=1.-smoothstep(.238,.36,abs(fract(t)-.5));
        // A locked tyre ploughs a continuous groove. Prevent elongated
        // individual imprints as rear-wheel rotation falls during a drift.
        float smear=smoothstep(.05,.48,trail.w);
        float pattern=mix(.55,lug,sharp*(1.-smear));
        float groove=smoothstep(.014,.086,x);
        float tex=(.29+.71*pattern)*mix(.41+.59*groove,1.,smear);
        float lip=smoothstep(.57,.81,x);
        float berm=lip*(1.-smoothstep(.8,1.,x))*(.64+.56*push*trail.x);
        gl_FragColor=vec4(vec2((1.-lip)*tex,berm)*trail.z,0.,1.);
      }`
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.frustumCulled=false
  const history=Array.from({length:size},()=>({p:Array.from({length:4},()=>[0,0,0]),s:0,opacity:0,slip:0}))
  let cursor=0,count=0,last=-1,dirty=false,empty=false
  function clear(){last=-1;count=0;cursor=0;geo.setDrawRange(0,0)}
  function sample(c,ride){
    if(c.s<last)clear()
    if(c.v<1.5||c.s-last<.27)return
    const slot=history[cursor]
    last=c.s;slot.s=-ride.rear*radius
    const slip=clamp(Math.abs(c.vx)*.038+.65*c.drift+.29*c.brake,0,1)
    const loose=soil(c.s-axle)
    slot.opacity=(.4+.36*slip)*(.69+.59*loose)
    slot.slip=Math.max(c.drift,.68*slip)
    slot.push=clamp((c.vx-Math.sin(c.yaw)*c.v)*.085,-1,1)
    for(let i=0;i<4;i++){
      const x=(i<2?-1:1)*track+(i%2?1:-1)*(.231+.045*loose+slip*.066)
      ride.point(x,axle,slot.p[i])
    }
    count=Math.min(count+1,size);cursor=(cursor+1)%size;dirty=true
  }
  function update(c,ride){
    if(c.s<=0){
      clear()
      if(renderer&&!empty){
        renderer.setRenderTarget(target);renderer.render(mesh,camera);renderer.setRenderTarget(null)
        empty=true
      }
      return
    }
    if(!dirty)return
    for(let i=0;i<count;i++){
      const f=history[(cursor+size-1-i)%size]
      for(let j=0;j<4;j++){
        const [x,y,z]=f.p[j],k=i*4+j
        vertices.setXYZ(k,x,y,z)
        shear.setX(k,f.push)
        marks.setXYZW(k,j%2?1:-1,f.s,f.opacity*Math.min(1,(count-1-i)/7),f.slip)
      }
    }
    vertices.needsUpdate=true;marks.needsUpdate=true;shear.needsUpdate=true
    geo.setDrawRange((size-count)*12,Math.max(0,count-1)*12)
    dirty=false
    if(!renderer)return
    // Whole-texel steps prevent the tread from swimming as the camera moves.
    const p=ride.path
    center.set(Math.round((p.x-3.3*Math.sin(p.a))*64)/64,Math.round((p.z+3.3*Math.cos(p.a))*64)/64)
    renderer.setRenderTarget(target)
    renderer.render(mesh,camera)
    renderer.setRenderTarget(null)
    empty=false
  }
  return {mesh,sample,update}
}
