import * as T from 'three'
import {rng} from './physics'

// A point batch per terrain slice. Perspective attenuates the glints and
// scene depth masks them behind the car, terrain, signs and opaque minerals.
const locations=[],colors=[],sizes=[]
const random=rng(41379)
export function addGlint({p,h,tip,tint}){
  for(let i=0;i<6;i++){
    const pos=i?p:tip
    const f=random()*Math.PI*2
    const r=i?(random()*.38+.25)*h:0
    locations.push(pos[0]+r*Math.cos(f),pos[1]+(i?(.29+.51*random())*h:.018),pos[2]+r*Math.sin(f))
    sizes.push((i===0?1.42:.16+random()*.18)*h)
    colors.push(tint[0]/255,tint[1]/255,tint[2]/255)
  }
}
const tick={value:0},scale={value:1}
const mat=new T.ShaderMaterial({
    uniforms:{tick,scale},transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float size;
      uniform float tick,scale;
      varying vec3 tint;
      varying float strength;
      varying float small;
      void main(){
        float a=position.x+position.y*.83;
        small=1.-step(2.55,size);
        float wave=sin(a*3.+tick*1.56);
        vec3 p=position+small*vec3(.083*cos(a+tick),.32*wave,.15*sin(a-tick));
        vec4 eye=modelViewMatrix*vec4(p,1.);
        float d=-eye.z;
        tint=color;
        strength=(1.-smoothstep(39.,90.,d))*(.71+.25*wave);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(scale*size/max(d,1.),1.,200.);
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float strength,small;
      void main(){
        vec2 q=abs(gl_PointCoord*2.-1.);
        float r=length(q);
        float light=mix(.38*exp(-r*r*6.),.15*exp(-r*r*16.),small);
        float star=exp(-min(q.x,q.y)*310.-r*9.);
        light+=.84*exp(-r*r*680.)+.57*star;
        gl_FragColor=vec4(tint,light*strength);
      }`
  })
export function mountGlints(scene){
  if(!sizes.length)return
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(locations,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('size',new T.Float32BufferAttribute(sizes,1))
  locations.length=colors.length=sizes.length=0
  const points=new T.Points(geometry,mat)
  scene.add(points)
}
export function glints(time,canvas){tick.value=time;scale.value=canvas.height*.62}
