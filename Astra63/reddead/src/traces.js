import * as T from 'three'
import {floorY,seeded,clamp,onBridge} from './land.js'
import {hoofprints} from './hoofprints.js'

function feathered(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const g=canvas.getContext('2d'),rad=g.createRadialGradient(48,48,1,48,48,48)
 for(const [t,a] of [[0,.93],[.3,.7],[.63,.23],[1,0]])rad.addColorStop(t,'rgba(255,255,255,'+a+')')
 g.fillStyle=rad;g.fillRect(0,0,96,96)
 return new T.CanvasTexture(canvas)
}
function trailSign(scene,x,z,name,orientation,side){
 const group=new T.Group()
 group.position.set(x,floorY(x,z),z)
 group.rotation.y=orientation
 const post=new T.Mesh(new T.BoxGeometry(.14,2.45,.16),new T.MeshStandardMaterial({color:0x563629}))
 post.position.y=1.12;post.castShadow=true;group.add(post)
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=128
 const g=canvas.getContext('2d'),r=seeded(981)
 g.fillStyle='#753322';g.fillRect(0,0,640,128);g.strokeStyle='#fff3d3';g.lineWidth=3;g.strokeRect(9,10,622,108)
 g.fillStyle='#f6e5b8';g.font='bold 64px Georgia';g.textAlign='center'
 g.fillText(name,320+side*36,86,490)
 g.save();g.translate(side>0?70:570,64);g.scale(side,1)
 g.beginPath();g.moveTo(-36,0);g.lineTo(5,-31);g.lineTo(5,-10);g.lineTo(43,-10);g.lineTo(43,10);g.lineTo(5,10);g.lineTo(5,31);g.fill();g.restore()
 for(let i=0;i<900;i++){g.fillStyle=r()>.4?'#120c072d':'#fffac721';g.fillRect(r()*640,r()*128,r()*49,r()*3)}
 const grain=new T.CanvasTexture(canvas);grain.colorSpace=T.SRGBColorSpace;grain.anisotropy=4
 const panel=new T.Mesh(new T.BoxGeometry(2.34,.47,.085),new T.MeshStandardMaterial({map:grain,roughness:.92}))
 panel.position.set(-.1*side,side===1?2.09:1.53,.13)
 panel.rotation.z=-.025*side;panel.castShadow=true;group.add(panel);scene.add(group)
}
export function traces(scene,horse){
 trailSign(scene,-24,-65,'SAW MILL',.7,-1)
 trailSign(scene,9,-100,'RAIL BRIDGE',Math.PI,1)
 trailSign(scene,1,-100,'WILLOW FORD',Math.PI,-1)
 const rand=seeded(1894), map=feathered()
 const stamp=new T.Object3D(),feet=['FL3','FR3','HL3','HR3'].map(n=>horse.root.getObjectByName(n))
 const dark=new T.MeshBasicMaterial({color:0x140f0d,map,transparent:true,depthWrite:false,opacity:.65,polygonOffset:true,polygonOffsetFactor:-2})
 const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),dark,28)
 shadows.frustumCulled=false;scene.add(shadows)
 function contact(x,z,width,depth,a=0,h=floorY(x,z)+.034){
   if(h<0)return
   const dx=(floorY(x-.27,z)-floorY(x+.27,z))/.54
   const dz=(floorY(x,z+.27)-floorY(x,z-.27))/.54
   stamp.position.set(x,h,z);stamp.rotation.set(Math.atan(dz),-a,Math.atan(dx),'ZXY')
   stamp.scale.set(width,1,depth);stamp.updateMatrix();shadows.setMatrixAt(shadows.count++,stamp.matrix)
 }
 const prints=hoofprints(scene)
 const N=260,v=new T.Vector3(),pos=new Float32Array(N*3),colour=new Float32Array(N*3),sizes=new Float32Array(N)
 const geo=new T.BufferGeometry()
 const motion=new Float32Array(3*N)
 geo.setAttribute('life',new T.BufferAttribute(motion,3))
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 geo.setAttribute('shade',new T.BufferAttribute(colour,3))
 geo.setAttribute('size',new T.BufferAttribute(sizes,1))
 const fx=new T.Points(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,lights:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),height:{value:900}},
  vertexShader:`
    #include <packing>
    uniform float height;
    #if NUM_DIR_LIGHT_SHADOWS > 0
      uniform sampler2D directionalShadowMap[NUM_DIR_LIGHT_SHADOWS];
      uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
    #endif
    attribute float size;
    attribute vec3 shade,life;
    varying vec3 tone,params;
    varying vec4 shape;
    void main(){
      vec4 p=vec4(position,1.);
      vec4 q=modelViewMatrix*p;
      gl_Position=size>0.?projectionMatrix*q:vec4(2.,2.,2.,1.);
      float px=.5*height*projectionMatrix[1][1]/max(.1,-q.z);
      gl_PointSize=clamp(px*size,1.,221.);
      float lit=1.;
      #if NUM_DIR_LIGHT_SHADOWS > 0
        vec3 sc=(directionalShadowMatrix[0]*p).xyz;
        float blocker=unpackRGBAToDepth(texture2D(directionalShadowMap[0],sc.xy));
        lit=smoothstep(-.00038,.0001,blocker-sc.z);
      #endif
      tone=shade*mix(vec3(.29,.356,.46),vec3(1.,.93,.75),lit);
      params=life;
      shape=vec4((mat3(viewMatrix)*vec3(0,1,0)).xy*gl_PointSize/max(1.,px),size,float(gl_VertexID)*.618);
    }`,
  fragmentShader:`
    varying vec3 tone,params;
    varying vec4 shape;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*1597.137);}
    float noise(vec2 p){
      vec2 q=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(q),hash(q+vec2(1.,0.)),f.x),mix(hash(q+vec2(0.,1.)),hash(q+1.),f.x),f.y);
    }
    void main(){
      vec2 p=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y);
      float above=params.z+dot(p,shape.xy);
      float life=params.x;
      float alpha;
      if(params.y<.5){
        float billow=noise(p*5.+shape.w+life*.51);
        billow=.77*billow+.23*noise(p*15.-shape.w+life);
        float density=1.-smoothstep(.017,.48,length(p)+.17*(.49-billow));
        float soil=smoothstep(-.012,.123,above);
        alpha=density*(.125+billow*.31)*soil*smoothstep(.0,.16,life)*(1.-smoothstep(.18,1.,life));
      }else{
        alpha=(1.-smoothstep(.025,.24,dot(p,p)))*(.91-.88*life)*smoothstep(-.015,.021,above);
      }
      gl_FragColor=vec4(tone,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 }))
 fx.onBeforeRender=r=>{fx.material.uniforms.height.value=r.domElement.height}
 fx.frustumCulled=false;scene.add(fx)
 const motes=Array.from({length:N},()=>({life:0})),prior=[false,false,false,false]
 const impacts=feet.map(()=>new T.Vector3(0,0,2))
 let next=0
 return (dt,s,people,pack,nell)=>{
  for(const p of impacts)p.z+=dt
  prints.age(dt,s.wet)
  shadows.count=0
  if(!horse.root.visible){fx.visible=false;return impacts}
  fx.visible=true
  const {horseX:x,horseZ:z,horseYaw:a}=s
  contact(x,z,1.58,3.18,a)
  if(!s.mounted)contact(s.x,s.z,.96,.68)
  for(const {person} of people)if(person.root.visible){
   const p=person.root.position;contact(p.x,p.z,.87,.82,0,p.y+.025)
  }
  for(const {mare,person} of pack)if(mare.root.visible){
   const p=mare.root.position;contact(p.x,p.z,1.58,3.18,-mare.root.rotation.y)
   if(person.root.parent===scene)contact(person.root.position.x,person.root.position.z,.82,.72)
  }
  for(const [i,bone] of feet.entries()){
   bone.localToWorld(v.set(0,-.178,-.08))
   const y=floorY(v.x,v.z),hit=v.y-y<.057
   if(hit)contact(v.x,v.z,.39,.47,a)
   if(hit&&!prior[i]&&s.mounted&&Math.abs(s.speed)>.8&&!onBridge(x,z)){
    const wet=y<.035||s.wet>.4
    const mud=wet&&y>.035
    if(wet)impacts[i].set(v.x,v.z,0)
    prints.step(v.x,y,v.z,a)
    for(let n=0;n<(wet?23:12);n++){
     const j=next++%N
     const dust=!wet&&n<5,life=dust?.49+rand()*.42:.28+rand()*.29
     const back=s.speed*rand()*(dust?.137:.217)
     motes[j]={life,total:life,dust,floor:Math.max(0,y),diameter:dust?.48+rand()*.48:wet?.013+.028*rand():.007+.019*rand(),
       x:(rand()-.5)*1.95-Math.sin(a)*back,y:dust?.28+rand()*.52:(.45+rand()*2.7),z:(rand()-.5)*1.73+Math.cos(a)*back}
     pos.set([v.x,Math.max(.0,y)+.032,v.z],j*3)
     colour.set(wet?(mud?[.23,.141,.074]:[1.05,1.22,1.44]):dust?[.602,.423,.233]:[.19,.117,.061],j*3)
    }
   }
   prior[i]=hit
  }
  for(let i=0;i<N;i++){
   const t=motes[i]
   if(t.life<=0){sizes[i]=0;pos[i*3+1]=-100;continue}
   t.life-=dt;pos[i*3]+=t.x*dt;pos[i*3+1]+=t.y*dt;pos[i*3+2]+=t.z*dt
   const progress=1.-clamp(t.life/t.total)
   if(t.dust){t.x+=dt*.5;t.y*=1.-.58*dt}
   else t.y-=dt*9.81
   const h=pos[i*3+1]-t.floor
   if(h<-.06)t.life=0
   sizes[i]=t.diameter*(t.dust?.19+Math.sqrt(progress):1.-.64*progress)
   motion.set([progress,t.dust?0:1,h],i*3)
  }
  shadows.instanceMatrix.needsUpdate=true
  for(const attribute of Object.values(geo.attributes))attribute.needsUpdate=true
  return impacts
 }
}
