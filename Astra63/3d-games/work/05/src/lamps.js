import * as T from 'three'
import {crewLight} from './patina.js'

export const panes=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const bulbs=new T.MeshLambertMaterial({color:0xffd470})
const stations=[[-12.16,4.65,-3.17],[7.45,4.65,-3.17],[15.35,4.15,2.5]]

function palette(day,dusk,night){
  const d=new T.Color(day),s=new T.Color(dusk),n=new T.Color(night)
  return (target,t,u)=>target.copy(d).lerp(s,t).lerp(n,u)
}
const key=palette(0xffe6b8,0xff9955,0x638fff),fill=palette(0xffedda,0xafafff,0x84a5ff),
  zenith=palette(0xc8e3ff,0xafa1ee,0x839fff),soil=palette(0xc0b7c7,0xd68681,0x635b9e),
  mist=palette(0xf0deca,0xff9786,0x383973)

function haloTexture(){
  const c=document.createElement('canvas')
  c.width=c.height=64
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
  for(const [stop,col] of [[0,'#ffffdf'],[.15,'#ffcf6eb0'],[.44,'#ff96462f'],[1,'#f36c1000']])g.addColorStop(stop,col)
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}
let glow
function halo(group,x,y,z,size){
  glow??=new T.SpriteMaterial({map:haloTexture(),blending:T.AdditiveBlending,depthWrite:false,transparent:true})
  const m=new T.Sprite(glow)
  m.position.set(x,y,z);m.scale.set(size,size,1);group.add(m)
  return m
}

// Only a thin, view-dependent reflection sits on the cover. The silvered
// reflector, lamp housing and burner behind it still receive the outdoor light.
export function lampGlass(){
  return new T.ShaderMaterial({
    uniforms:{lit:crewLight},transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 n,eye;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        n=normalMatrix*normal;
        eye=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 n,eye;
      uniform float lit;
      void main(){
        vec3 N=normalize(n),v=normalize(eye);
        vec3 sky=reflect(-v,N)*mat3(viewMatrix);
        float f=pow(1.-clamp(dot(N,v),0.,1.),3.);
        float line=1.-smoothstep(.012,.095,abs(sky.y-.165));
        float sun=pow(max(0.,dot(sky,vec3(.66,.75,.04))),95.);
        vec3 c=mix(vec3(.39,.28,.2),vec3(.64,.84,1.),smoothstep(-.05,.19,sky.y));
        gl_FragColor=vec4(c+vec3(.46*line+sun),(.08+.51*f+.29*line+.67*sun)*(1.-.69*lit));
      }`
  })
}

export function stationLamps(b,lanterns,p){
  const iron=0x3c3330
  for(const [x,y,z] of stations){
    b.tube(x,y*.48,z,.075,.128,y*.96,iron,8)
    b.tube(x,.76,z,.18,.24,1.5,iron,8)
    b.tube(x,y-.39,z,.34,.16,.22,iron,6)
    lanterns.tube(x,y,z,.33,.244,.66,0xffffff,6)
    b.tube(x,y+.48,z,.06,.48,.33,iron,6)
    b.tube(x,y+.73,z,.06,.1,.23,iron,6)
    halo(p,x,y,z,4.35)
  }
  lanterns.finish(p,false,false,bulbs)
}

// Limit local lights to the depot in view, keep the number of lights stable
// across the route so dawn and dusk require no new shader variants.
export function railLighting(scene,sites,train,sun,bounce,hemi,dome){
  const lights=stations.map(()=>new T.PointLight(0xffad51,0,13,1.84))
  scene.add(...lights)
  const beam=new T.SpotLight(0xffdb87,0,29,.426,.68,1.72)
  beam.position.copy(train.lamp.position);beam.position.x+=.108
  beam.target.position.set(16,-.26,0)
  const engine=train.cars[0],power={value:0}
  // Taper the shaft at the lens and fade its sides and far end in the haze.
  const shaft=new T.Mesh(
    new T.CylinderGeometry(5.9,.205,16,24,1,true).translate(0,8,0),
    new T.ShaderMaterial({
      uniforms:{power},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
      vertexShader:`
        varying float density;
        void main(){
          vec4 pos=modelViewMatrix*vec4(position,1.);
          density=max(0.,dot(normalMatrix*normal,normalize(-pos.xyz)))*(1.-uv.y);
          gl_Position=projectionMatrix*pos;
        }`,
      fragmentShader:`
        varying float density;
        uniform float power;
        void main(){gl_FragColor=vec4(1.,.73,.31,power*density*density);}`
    }))
  shaft.position.copy(beam.position);shaft.rotation.z=-Math.PI/2-.277
  engine.add(shaft)
  engine.add(beam,beam.target)
  const flare=halo(engine,beam.position.x,beam.position.y,0,2.47)
  flare.material=glow.clone()
  const observer=new T.Vector3(),inverse=new T.Quaternion()
  const tailGlow=glow.clone()
  tailGlow.color.setHex(0xff3512)
  for(const side of [-1,1]){
    const marker=new T.Sprite(tailGlow)
    marker.position.set(-2.548,2.744,1.126*side);marker.scale.set(1.036,1.036,1)
    train.cars[5].add(marker)
  }
  const smooth=T.MathUtils.smoothstep
  return (view,camera,t,hour)=>{
    const a=Math.abs(hour-12)
    const dusk=smooth(a,4.2,6.65),night=smooth(a,6.45,8.46),lit=smooth(a,5.62,7.32)
    const low=dusk*(1-night),{x,z}=view
    key(sun.color,dusk,night);sun.intensity=2.53-.36*low-1.32*night
    sun.position.set(x+65,73-low*43-night*17,z+3-low*34-night*20);sun.target.position.set(x,0,z)
    fill(bounce.color,dusk,night);bounce.intensity=.81-.29*night
    zenith(hemi.color,dusk,night);soil(hemi.groundColor,dusk,night)
    hemi.intensity=1.13-.42*night
    mist(scene.fog.color,dusk,night)
    dome(camera.position,t,dusk,night)
    panes.emissive.setHex(0xffb74e).multiplyScalar(1.19*lit)
    bulbs.emissive.setHex(0xffdc8b).multiplyScalar(1.38*lit)
    glow.opacity=.98*lit;glow.visible=lit>0
    if(lit>0){
      observer.copy(camera.position).sub(engine.position).applyQuaternion(inverse.copy(engine.quaternion).invert()).sub(beam.position).normalize()
      flare.material.opacity=lit*(.11+.39*smooth(.05,.96,observer.x))
    }
    flare.visible=lit>0&&observer.x>-.14
    crewLight.value=lit;tailGlow.opacity=.63*lit;tailGlow.visible=lit>0
    beam.intensity=lit*615;power.value=lit*.37;shaft.visible=lit>0
    let closest=Infinity,site
    for(const {group} of sites){
      const d=Math.hypot(x-group.position.x,z-group.position.z)
      if(d<closest){closest=d;site=group}
    }
    for(let i=0;i<lights.length;i++){
      lights[i].position.set(...stations[i]).applyMatrix4(site.matrixWorld)
      lights[i].intensity=lit*(i===0?58:79)*(1-smooth(closest,46,90))
    }
  }
}
