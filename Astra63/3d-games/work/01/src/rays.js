import * as T from 'three'
import {road,smooth} from './physics.js'
export const rayShadow=new T.Vector3(10000,10000,1)

// One surface for the three sky rays. The wing profiles give the body volume
// and taper to fine swept tips. Each section runs from front to rear.
function anatomy(){
  const vertices=[],colors=[]
  function triangle(a,b,c,color,end=color){
    vertices.push(...a,...b,...c)
    colors.push(...color,...color,...end)
  }
  function quad(a,b,c,d,tone,end=tone){
    triangle(a,b,c,tone,end);triangle(c,d,a,end,tone)
  }
  const night=[34,21,74],berry=[131,46,136],ocean=[26,77,145],coral=[255,102,98]
  const white=[255,239,189],mint=[80,255,246],gold=[255,169,78]
  const cross=[[0,-7,10,2.61],[2.6,-7.7,8.6,2.13],[5.1,-5.7,6.3,1.12],
    [9,-4.8,4.8,.86],[14,-2.3,4.9,.58],[18,1.8,6.2,.39],[21,6.9,7,.02]]
  for(const side of [-1,1]){
    for(const face of [-1,1]){
      let last
      for(let i=0;i<cross.length;i++){
        const [x,f,b,w]=cross[i]
        const row=[[0,0],[.08,.48],[.17,.76],[.39,1],[.61,.77],[.74,.47],[.82,.27],[1,0]]
          .map(([u,h])=>[side*x,w*h*face,f+(b-f)*u])
        const base=face===1?berry:ocean
        const paint=[i<3?white:gold,coral,night,base,night,i<2?berry:mint,berry,coral]
        if(last)for(let j=0;j<7;j++)quad(last[j],row[j],row[j+1],last[j+1],paint[j],paint[j+1])
        last=row
      }
    }
    // A pair of swept feelers, luminous eyes and ventral gill slits.
    const pt=(x,y,z)=>[x*side,y,z]
    quad(pt(1,-.49,-5),pt(3,.15,-6),pt(3.9,.18,-11.7),pt(3.24,-.26,-10.1),coral,gold)
    quad(pt(2.51,-1.43,-6.96),pt(3.8,-.99,-6.16),pt(4.35,-.82,-4.6),pt(2.66,-1.8,-5.66),white,mint)
    for(let k=0;k<3;k++){
      const z=-3.2+k*1.39
      triangle(pt(1.7,-2.5,z+1.1),pt(4.53,-1.44,z-1.4),pt(3.16,-2.15,z+1.07),mint,ocean)
    }
  }
  // Tapered streamers, each with a glowing vane at the tip.
  for(const side of [-1,0,1]){
    let prev
    for(let j=0;j<=20;j++){
      const u=j/20,z=6+u*(side?18:30),x=side*(1.67+4.66*u),y=u*(side?2:-2)
      const w=.16+.31*(1-u)+Math.max(0,1-Math.abs(j-18)*.5)*.73
      const row=[[x,y-w,z],[x,y+w,z]]
      if(prev)quad(...prev,row[1],row[0],j>17?white:side?coral:mint,j>17?gold:side?gold:mint)
      prev=row
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  return geo
}
export function skyRays(){
  const group=new T.Group(),geo=anatomy(),p=road(1128)
  group.position.set(p.x,0,p.z)
  group.rotation.y=-p.a
  const clock={value:0}
  const skin=new T.ShaderMaterial({
    uniforms:{clock},vertexColors:true,side:T.DoubleSide,transparent:true,
    vertexShader:`
      uniform float clock;
      varying vec3 tint;
      varying vec2 field;
      void main(){
        float u=abs(position.x)/21.,v=max(0.,position.z-8.);
        float size=length(modelMatrix[0].xyz);
        float phase=clock*(3.15-.73*size)+size*6.4;
        field=vec2(abs(position.x),position.z);
        vec3 p=position;
        p.y+=u*u*(1.+7.*sin(phase-u*2.2-p.z*.065));
        p.y+=v*.123*sin(phase-v*.31+p.x*.19);
        p.x+=v*.082*cos(phase-v*.29);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        tint=mix(color,vec3(.92,.46,.61),.55*smoothstep(35.,250.,-eye.z));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying vec2 field;
      uniform float clock;
      void main(){
        float x=field.x-7.;
        vec2 q=vec2(fract(x*.5)-.5,field.y+1.3-.042*x*x);
        float spot=(1.-smoothstep(.10,.24,dot(q,q)))*step(.0,x)*step(x,10.);
        vec3 glow=vec3(.44,.92,1.)*(.63+.31*sin(clock*4.1-x*.51));
        gl_FragColor=vec4(tint+spot*glow,smoothstep(-3.42,-2.1,clock)*(1.-smoothstep(7.,9.,clock)));
      }`
  })
  skin.forceSinglePass=true
  let start
  function sample(c){
    if(c.s<950)start=null
    else if(start==null)start=c.t
  }
  const formation=[[0,0,0,1],[-42,5,-20,.56],[38,8,-36,.48]]
  for(const [,,,scale] of formation){
    const ray=new T.Mesh(geo,skin)
    ray.scale.setScalar(scale)
    group.add(ray)
  }
  function update(c){
    if(c.s<950)start=null
    const t=c.t-start-3.42
    group.visible=start!=null&&c.s<1470&&t<9
    if(!group.visible){rayShadow.set(10000,10000,1);return 0}
    clock.value=t
    group.children.forEach((ray,i)=>{
      const [x,y,z]=formation[i]
      const phase=t*(2.42+i*.19)+i*1.86
      ray.position.set(x+15*t,y+29.4+1.11*Math.sin(phase),z-117+9*t)
      ray.rotation.set(.05*Math.cos(phase),-2.111,.43+.12*Math.cos(t*.83+i),'YXZ')
    })
    // Approximate the leading animal's cast on the road. Both the terrain
    // shader and car lighting use its tapered wings and moving centre.
    const x=15*t-30,z=-95+9*t,ca=Math.cos(p.a),sa=Math.sin(p.a)
    rayShadow.set(p.x+ca*x-sa*z,p.z+sa*x+ca*z,1+.13*Math.sin(t*2.42))
    const car=road(c.s,c.x),dx=car.x-rayShadow.x,dz=car.z-rayShadow.y
    const u=Math.abs(.122*dx+.992*dz)*rayShadow.z
    return .62*smooth(.5+(7.75-.425*u-Math.abs(-.992*dx+.122*dz-.0195*u*u))/3)
  }
  return {group,update,sample}
}
