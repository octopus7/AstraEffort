import * as T from 'three'
import {map,trees} from './streets.js'
import {canvas,rand,noiseTexture} from './kit.js'

function surface(){
 return canvas(3072,3072,(c,w,h)=>{
  c.fillStyle='#555e65';c.fillRect(0,0,w,h)
  c.scale(2,2);c.translate(1056,1280);c.lineJoin='round';c.lineCap='round'
  function path(p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
  function face(p,col){path(p);c.closePath();c.fillStyle=col;c.fill()}
  function line(p,size,col){path(p);c.lineWidth=size;c.strokeStyle=col;c.stroke()}
  for(const p of map.parks)face(p,'#203e38')
  for(const p of map.closed)face(p,'#283d36')
  for(const [s,p] of map.roads)if(s<=5)line(p,s,'#59636b')
  for(const p of map.water)face(p,'#071928')
  for(const [s,p] of map.roads)if(s>5){
   line(p,s+2.8,'#747d80');line(p,s+.9,'#121d29');line(p,s+.2,'#afb5af')
   line(p,s,'#252c38')
  }
  c.lineCap='butt'
  for(const [s,p] of map.roads)if(s>5){
   line(p,.34,'#d79b43')
   if(s>=13){
    c.setLineDash([4,4]);for(const d of [-1,1]){
     const horizontal=Math.abs(p.at(-2)-p[0])>Math.abs(p.at(-1)-p[1])
     c.save();c.translate(horizontal?0:d*s*.22,horizontal?d*s*.22:0);line(p,.38,'#dbddd6');c.restore()
    }
    c.setLineDash([])
   }
  }
  for(const [s,p] of map.bridges)if(s<=5)line(p,s,'#949b9d')
  for(const x of [-147,-80,-50,-14,38,86])for(let z=-7;z<7;z+=1.09){
   c.fillStyle='#c1c3b8';c.fillRect(x-2.7,z,5.4,.58)
  }
  for(const x of [-39,-26])for(let z=-100;z<96;z+=6){
   c.fillStyle='#d2d4c6';c.fillRect(x,z,.25,2.3)
  }
  for(const z of [-8.4,7.8]){
   for(const [x,end] of [[-159,-41],[-23,115]]){
    c.fillStyle='#a27836';c.fillRect(x,z,end-x,.5)
   }
  }
  for(const [,, ,p] of map.buildings){
   c.shadowColor='#000c';c.shadowBlur=14;c.shadowOffsetX=2;c.shadowOffsetY=4
   face(p,'#172330');c.shadowColor='transparent'
  }
  for(const [x,z] of trees){
   c.fillStyle='#28302d';c.fillRect(x-1,z-1,2,2)
  }
 })
}
const hash=`
uniform sampler2D noiseMap;
float noise(vec2 p){return texture2D(noiseMap,p/256.).r;}
float fbm(vec2 p){return .56*noise(p)+.28*noise(p*2.1)+.11*noise(p*4.3)+.05*noise(p*9.);}
`
export function atmosphere(scene,renderer){
 const noiseMap={value:noiseTexture()},time={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(1550,24,12),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{time,noiseMap},
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:hash+`
  varying vec3 v;
  uniform float time;
  void main(){
   vec3 dir=normalize(v);
   float t=max(dir.y,0.);
   vec2 uv=dir.xz/(t+.09)*2.+vec2(.004*time,0.);
   float clouds=smoothstep(.15,.86,fbm(uv));
   vec3 atmo=mix(vec3(.35,.455,.525),vec3(.011,.043,.12),pow(t,.42));
   vec3 light=vec3(.88,.31,.092)*pow(max(dot(normalize(vec3(-1.,.07,.13)),dir),0.),11.);
   atmo=mix(atmo*.53,atmo*1.24,clouds)+light*(1.-clouds*.72);
   gl_FragColor=vec4(atmo,1.);
   #include <colorspace_fragment>
  }`
 }))
 sky.renderOrder=-10;scene.add(sky)
 const mirror=new T.WebGLRenderTarget(740,400,{depthBuffer:true})
 const reflected=new T.PerspectiveCamera()
 const streets=new T.Mesh(new T.PlaneGeometry(1536,1536),new T.ShaderMaterial({
  uniforms:{noiseMap,time,plan:{value:surface()},refl:{value:mirror.texture},haze:{value:scene.fog.color}},
  vertexShader:`varying vec3 p;varying vec4 clip;
   void main(){p=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position=clip;}`,
  fragmentShader:hash+`
  varying vec3 p;
  varying vec4 clip;
  uniform sampler2D plan,refl;
  uniform float time;
  uniform vec3 haze;
  void main(){
   vec2 w=p.xz;
   vec3 base=texture2D(plan,vec2((w.x+1056.)/1536.,1.-(w.y+1280.)/1536.)).rgb;
   float dist=distance(p,cameraPosition);
   vec2 tiles=abs(fract(w*vec2(1.6,1.1))-.5);
   float seam=smoothstep(.45,.50,max(tiles.x,tiles.y))*(1.-smoothstep(6.,24.,dist));
   float road=1.-smoothstep(.022,.095,base.r);
   float water=1.-step(.003,base.r);
   vec2 screen=clip.xy/clip.w*.5+.5;
   float grain=noise(w*58.);
   float noiseA=fbm(w*vec2(.85,1.6));
   float pool=smoothstep(.34,.69,noiseA+.11*noise(w*11.));
   vec2 jitter=vec2(grain-.5,noise(w*vec2(4.,18.))-.5);
   vec2 uv=vec2(screen.x,1.-screen.y)+jitter*mix(vec2(.014,.065),vec2(.003,.009),pool);
   uv.y+=.009*(noise(w*12.+time*.5)-.5);
   vec3 reflection=texture2D(refl,clamp(uv,.002,.998)).rgb;
   vec3 col=base*vec3(.65,.73,.84)*(.64+grain*.31+noiseA*.31);
   col*=1.-seam*(1.-road)*.54;
   float wet=clamp(.06+road*.07+.24*pool+.24*smoothstep(1.,22.,dist)+water*.25,.08,.82);
   col=mix(col,reflection,wet*(1.-smoothstep(75.,245.,dist)));
   col+=max(vec3(0.),reflection-.46)*.36*pool;
   if(abs(w.x)<155.&&abs(w.y)<27.){
    float l=length(vec2(mod(w.x+10.,22.)-11.,abs(w.y)-8.25));
    col+=vec3(.19,.085,.025)*exp(-l*.37)*(.6+grain);
   }
   col=mix(col,haze,1.-exp(-.000020*dist*dist));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }))
 streets.rotation.x=-Math.PI/2;streets.position.set(-288,0,-512);scene.add(streets)
 const pts=new Float32Array(2000*6)
 for(let i=0;i<pts.length;i+=6){
  let x=rand()*42-21,y=rand()*21-6,z=rand()*42-21
  pts.set([x,y,z,x+.027,y-.23,z+.02],i)
 }
 const rain=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(pts,3)),new T.LineBasicMaterial({color:0xb1d3ee,transparent:true,opacity:.27,depthWrite:false}))
 rain.frustumCulled=false;scene.add(rain)
 let prev=0,frame=0
 return (cam,t,low)=>{
  time.value=t;sky.position.copy(cam.position)
  const dt=Math.min(.05,t-prev);prev=t
  rain.position.copy(cam.position)
  for(let i=0;i<pts.length;i+=6){
   pts[i+1]-=dt*12;if(pts[i+1]<-6)pts[i+1]+=21;pts[i+4]=pts[i+1]-.23
  }
  rain.geometry.attributes.position.needsUpdate=true
  rain.visible=false;streets.visible=false
  if(!low||frame++%2===0){
   reflected.copy(cam);reflected.position.y*=-1;reflected.rotation.x*=-1;reflected.rotation.z*=-1
   renderer.setRenderTarget(mirror);renderer.render(scene,reflected);renderer.setRenderTarget(null)
  }
  streets.visible=true;rain.visible=true
 }
}
