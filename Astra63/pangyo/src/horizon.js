import * as T from 'three'

// Artistic silhouettes beyond the mapped streets. Draw back to front against
// the depth of the sky, leaving the playable geometry and its depth untouched.
export function skyline(scene,noiseMap){
 const xyz=[],profile=[],index=[],tau=Math.PI*2
 let seed=814
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const point=(angle,r,y,layer,u,val)=>{
  xyz.push(-300+Math.sin(angle)*r,y,-500-Math.cos(angle)*r)
  profile.push(layer,u,val)
 }
 function quad(a,b,r,ya,yb,layer,val){
  const first=xyz.length/3
  point(a,r,-800,layer,0,layer<3?800+ya:val);point(b,r,-800,layer,(b-a)*r,layer<3?800+yb:val)
  point(a,r,ya,layer,0,val);point(b,r,yb,layer,(b-a)*r,val)
  index.push(first,first+1,first+2,first+2,first+1,first+3)
 }
 const n=2048
 for(let k=0;k<3;k++){
  const radius=[6800,4210,2580][k]
  const heights=new Float32Array(n).fill(.109-k*.023)
  for(let o=0;o<=8;o++){
   const cells=5*2**o
   const amp=.035*.62**o
   const samples=Array.from({length:cells},()=>random()*2-1)
   for(let j=0;j<n;j++){
    const x=j/n*cells,i=Math.floor(x)
    const t=x-i,s=t*t*(3-2*t)
    heights[j]+=amp*(samples[i]*(1-s)+samples[(i+1)%cells]*s)
   }
  }
  for(let j=0;j<n;j++){
   const y=i=>radius*Math.max(.01,heights[i%n])
   quad(tau*j/n,tau*(j+1)/n,radius,y(j),y(j+1),k,0)
  }
 }
 for(let k=0;k<2;k++){
  const count=k?122:156
  const radius=k?1420:1950
  for(let i=0;i<count;i++){
   const a=tau*i/count,b=a+(.29+.65*random())*tau/count
   const h=11+random()**2*59+(k?5:22),style=random()
   quad(a,b,radius,h,h,k+3,style)
   if(style>.55)quad(a+(b-a)*.16,a+(b-a)*.48,radius,h+5,h+5,k+3,style)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('profile',new T.Float32BufferAttribute(profile,3))
 geo.setIndex(index)
 const shader=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{noiseMap},
  vertexShader:`
   attribute vec3 profile;
   varying vec3 surface,world;
   void main(){
    world=position;surface=profile;
    vec4 clip=projectionMatrix*viewMatrix*vec4(position,1.);
    gl_Position=clip.xyww;
   }
  `,
  fragmentShader:`
   varying vec3 surface,world;
   uniform sampler2D noiseMap;
   void main(){
    vec3 dir=normalize(world-cameraPosition);
    float warm=pow(max(0.,dot(dir,normalize(vec3(-1.,.095,.13)))),10.);
    float layer=surface.x;
    float mist=1.-smoothstep(-.008,.112,dir.y);
    vec3 tint=vec3(.049,.082,.125);
    tint+=vec3(.183,.051,.012)*warm;
    vec3 fog=vec3(.156,.232,.309)+vec3(.34,.121,.04)*warm;
    vec3 c=mix(tint,fog,.58*mist);
    float alpha=.56;
    if(layer<2.5){
     float variation=texture2D(noiseMap,(world.xz+world.y*.3)*.00061).r;
     alpha=(.36+layer*.056)*smoothstep(0.,22.-layer*9.,surface.z);
     c*=.69+.57*variation;
    }else{
     vec2 pane=vec2(surface.y*.32,world.y*.296);
     vec2 f=abs(fract(pane)-.5);
     float light=textureLod(noiseMap,(floor(pane)+floor(surface.z*1337.))/256.,0.).r;
     float glass=(1.-smoothstep(.16,.41,f.x))*(1.-smoothstep(.08,.34,f.y));
     float lit=smoothstep(.88,.97,light)*glass;
     c=mix(fog,tint,.51+surface.z*.21);
     alpha=.34+(layer-3.)*.21;
     c+=vec3(1.,.65,.31)*lit*.19;
     c+=.0045*(surface.z-.5);
    }
    // From a rooftop, dissolve the bases of the distant silhouettes into
    // the same haze as the end of the terrain rather than exposing the skirts.
    float base=smoothstep(-.12,.036,dir.y);
    float altitude=smoothstep(4.,48.,cameraPosition.y);
    c=mix(fog,c,mix(1.,base,altitude));
    alpha*=mix(1.,.45+.55*base,altitude);
    gl_FragColor=vec4(c,alpha);
    #include <colorspace_fragment>
   }
  `
 })
 const mesh=new T.Mesh(geo,shader)
 mesh.name='Distant ridges and skyline'
 shader.forceSinglePass=true
 mesh.frustumCulled=false;mesh.renderOrder=-20;mesh.userData.unlit=true
 scene.add(mesh)
}
