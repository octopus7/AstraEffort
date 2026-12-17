import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export function createCottage({renderer,scene,camera,target,atlas}){
 let seed=437
 const rand=()=> (seed=seed*16807%2147483647)/2147483647, jitter=()=>rand()-.5
 const {sin,cos,PI,pow}=Math
 camera.position.set(9.6,7.35,20);target.set(0,3.61,0)
 scene.background=new T.Color(0xe1d4cc)
 const bark=1
 // Isolate quadrants before filtering to avoid contamination of smaller mip levels.
 function quadrant(x,y){
  const w=atlas.width/2,h=atlas.height/2
  const c=document.createElement('canvas')
  c.width=w-12;c.height=h-12
  c.getContext('2d').drawImage(atlas,x*w+6,y*h+6,c.width,c.height,0,0,c.width,c.height)
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace;t.channel=1;t.anisotropy=4
  t.wrapS=t.wrapT=T.MirroredRepeatWrapping
  return t
 }
 const surfaces={1:quadrant(0,0),2:quadrant(1,0),4:quadrant(0,1),5:quadrant(1,1)}
 let piece=0
 function mat(color,kind=0){
  let m=new T.MeshStandardMaterial({color,roughness:.88})
    m.userData.kind=kind
  if(surfaces[kind]){
   m.map=surfaces[kind]
   const ref=new T.Color({1:0xb87139,2:0xe6cda9,4:0xc35431,5:0x937362}[kind])
   m.color.setRGB(...m.color.toArray().map((v,i)=>Math.pow(v/ref.toArray()[i],.69)))
  }
  m.customProgramCacheKey=()=>String(kind)
  m.onBeforeCompile=shader=>{
   shader.vertexShader="varying vec3 loc;varying vec2 st;\n"+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n loc=position;st=uv;')
   shader.fragmentShader=`
    varying vec3 loc; varying vec2 st;
    float hash(vec2 q){vec3 p=fract(q.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float n(vec2 q){vec2 a=floor(q),b=fract(q);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=vec2(loc.x+loc.z,loc.y+loc.z*.36);
    float f=n(q*6.)*.5+n(q*16.)*.3+n(q*47.)*.2;
    diffuseColor.rgb*=.71+.53*f+.1*n(q*155.);
    float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
    if(${kind}==1){
     vec2 v=st*vec2(5.,32.);
     v.y+=2.*n(v*.096)+.55*sin(v.x*2.);
     diffuseColor.rgb*=.85+.15*n(v)+.08*n(v*3.);
     if(n(v*vec2(.48,2.))>.84)diffuseColor.rgb*=.73;
    }
    if(${kind}==2 && f>.78)diffuseColor.rgb*=f>.80?vec3(.71,.49,.33):vec3(1.16,1.09,1.);
    if(${kind}!=2 && edge<.04*f && f>.49)diffuseColor.rgb*=1.42;
    if(${kind}==3){
      float moss=smoothstep(.34,.68,f*.6+.4*n(q*1.7))*smoothstep(.7,2.1,abs(loc.x+1.));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.225,.044),moss);
    }
   `)
  }
  return m
 }
 const woods=[0xc17b43,0xb66a34,0xd18849,0xad642f].map(v=>mat(v,bark)),wood=()=>woods[Math.floor(rand()*4)]
 const stone=[0x998883,0xb59f8e,0x907d77,0xbaa18a,0x9f897f].map(v=>mat(v,5))
 const tiles=[0xd45c35,0xcb512d,0xba4629,0xe46937].map(v=>mat(v,4))
 const dark=mat(0x592f1d,bark), plaster=mat(0xffe5b4,2),metal=mat(0x534947),gold=mat(0xdb8828)
 function add(geo,m,x=0,y=0,z=0){
  let o=new T.Mesh(geo,m);scene.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o
 }
 function block(x,y,z,w,h,d,m,r=.04,deform){
  let g=w<.15&&deform?new T.BoxGeometry(w,h,d,1,6,1):deform&&w>1&&r<.14?new T.BoxGeometry(w,h,d,42,5,4):new RoundedBoxGeometry(w,h,d,2,r),p=g.attributes.position,uv=g.attributes.uv
  let coords=uv.clone()
  const off=++piece*1.61803399
  if(m.map)g.setAttribute('uv1',coords)
  for(let i=0;i<p.count;i++){
   let a=p.getX(i),b=p.getY(i),c=p.getZ(i)
   if(m.userData.kind===1&&h>w&&(!deform||w<.3))uv.setXY(i,uv.getY(i),uv.getX(i))
   if(deform&&w>1&&r<.14){let u=Math.max(-w/2+r,Math.min(w/2-r,a)),v=Math.max(-h/2+r,Math.min(h/2-r,b)),t=Math.max(-d/2+r,Math.min(d/2-r,c)),l=Math.hypot(a-u,b-v,c-t)||1;a=u+r*(a-u)/l;b=v+r*(b-v)/l;c=t+r*(c-t)/l} if(m===plaster)uv.setXY(i,(a+c)/2,b/2)
   if(deform)p.setXYZ(i,...deform(a,b,c))
   if(m.map){
    let u=uv.getX(i),v=uv.getY(i)
    const kind=m.userData.kind
    if(kind===1){
     const vertical=h>w&&(!deform||w<.3)
     u*=Math.min(1.45,(vertical?(deform?3:h):w)/3.15)
     v*=(vertical?w:h)/2.45
    }
    if(kind===2){
     u=.5+(Math.abs(g.attributes.normal.getX(i))>.7?p.getZ(i):p.getX(i))/6.15
     v=deform?(p.getY(i)-4)/3.6:.5+p.getY(i)/4.18
    }
    if(kind===4){u*=.62;v*=.52}
    if(kind===5){u*=w/1.73;v*=h/1.73}
    if(kind===2)coords.setXY(i,u,v)
    else if(kind===1)coords.setXY(i,u*.91+(off%1)*.078,v+(off*1.43)%2)
    else coords.setXY(i,u+off%2,v+(off*1.43)%2)
   }
  }
  if(deform)g.computeVertexNormals()
  return add(g,m,x,y,z)
 }
 function rock(x,y,z,w,h,d){
  let f=rand()*8
  return block(x,y,z,w,h,d,stone[Math.floor(rand()*5)],.15,(a,b,c)=>{
   let n=.038*sin(19*a+f+sin(17*b)+c*22)
   return [a+n,b+n*.67,c+n*.85]
  })
 }
 block(0,2.47,0,5.94,3.7,5.36,plaster,.1)
 block(0,.51,0,5.91,.96,5.36,mat(0x695243))
 for(let s of [-1,1]){
  for(let j=0;j<2;j++){
   for(let i=0;i<7;i++)rock(s*(i-3)*.91,.24+j*.49,s*2.56,.93,.54,.58)
   for(let i=0;i<5;i++)rock(s*2.88,.24+j*.49,i*.92-1.84,.58,.54,.95)
  }
  for(let t of [-1,1]){
   block(s*2.84,2.57,t*2.57,.49,3.2,.52,wood(),.07)
   block(s*2.84,3.68,t*2.57,.61,.85,.64,wood(),.1)
  }
  block(0,4.21,s*2.7,5.79,.51,.31,wood())
  block(0,5.83,s*2.68,.52,2.8,.25,wood())
  block(s*3,3.95,0,.48,.35,6.22,wood()).rotation.y=0
 }
 // Gable and bent timber verge
 const slope=x=>7.32-1.58*x+.173*x*x+.36*Math.pow(x/3.74,11)
 block(0,0,0,5.88,1,5.29,plaster,.025,(x,y,z)=>[x,4.1+(y+.5)*(slope(Math.abs(x))-4.1),z])
 for(let s of [-1,1]){
  for(let end of [-1,1])
   block(0,0,end*3.05,3.88,.61,.46,wood(),.095,(x,y,z)=>{
    let a=x+1.94;return [s*a,slope(a)+.16+y*(1+.55*(1-a/3.82)),s*z]
   })
  block(0,0,0,3.84,.29,5.93,dark,.055,(x,y,z)=>[s*(x+1.92),slope(x+1.92)+y+.12,s*z])
  for(let row=0;row<4;row++){
   for(let i=0;i<6;i++){
    let center=(3-row)*.93+.51
    block(0,0,(i-2.5)*.97,1.10,.225,.956,tiles[Math.floor(rand()*4)],.068,(x,y,z)=>{
     let a=center+x;return [s*a,slope(a)+y+.36+.19*x+.16*pow((z+(i-2.5)*.97)/3,2),s*z]
    })
   }
  }
 }
 for(let i=0;i<6;i++){
  for(let band of [false,true]){
   let z=i-2.5+(band?.45:0)
   block(0,0,z,1.01,.24,band?.2:1.05,tiles[band?0:1],.05,(x,y,d)=>{
    let a=x*2.68,r=.465+y+(band?.078:0)
    return [r*sin(a),7.21+r*cos(a)+.16*((z+d)/3)**2,d]
   })
  }
 }
 for(let j=-2;j<5;j++){
  for(let s of [-1,1])for(let t of [-1,1])
   rock(2+s*.286,5.65+j*.53,-1.76+t*.286,.6,.55,.6)
 }
 rock(2,8.08,-1.76,1.46,.46,1.46)
 // Recessed entrance
 let dx=-1.01
 block(dx,1.54,2.74,2.14,2.44,.21,dark)
 for(let i=-3;i<=3;i++)
  block(dx,0,2.84,.265,1,.17,mat(i%2?0xa4572c:0x984a23,bark),.027,(x,y,z)=>{
   let a=x+i*.27;return [a,.4+(y+.5)*(2.2+Math.sqrt(.96**2-a*a)),z]
  })
 for(let s of [-1,1]){
  block(dx+s*1.11,1.38,2.86,.36,2.58,.39,wood())
  block(dx+s*1.11,2.62,2.88,.43,.32,.46,wood())
 }
 block(dx,2.62,2.86,3.49,.38,.4,wood(),.04,(x,y,z)=>[(1.11+y)*sin(x/1.11),(1.11+y)*cos(x/1.11),z])
 block(dx,3.73,2.91,.45,.48,.47,wood(),.06)
 for(let y of [1.14,2.5]){
  block(dx-.44,y,2.972,.94,.19,.085,metal)
  block(dx-.88,y,3,.18,.42,.16,metal)
  block(dx+.02,y,2.98,.19,.19,.09,metal).rotation.z=.785
  for(let i=0;i<3;i++)add(new T.SphereGeometry(.047),metal,dx-.67+i*.32,y,3.03)
 }
 add(new T.TorusGeometry(.211,.047,10,32),gold,dx+.64,1.72,3.1)
 add(new T.SphereGeometry(.128),gold,dx+.64,1.93,3)
 rock(dx,.2,3.11,2.22,.45,1.17)
 const glow=new T.MeshBasicMaterial({color:0xffcf54})
 block(1.42,2.44,2.73,1.14,1.12,.14,glow)
 for(let i=-1;i<=1;i++){
  block(1.42+i*.61,2.44,2.84,i?.26:.105,1.33,.23,wood())
  block(1.42,2.44+i*.61,2.85,i?1.54:1.14,i?.29:.105,.27,wood())
 }
 block(1.42,1.73,2.91,1.67,.31,.46,wood())
 let lamp=new T.PointLight(0xff920e,.38,1.7);lamp.position.set(1.42,2.44,3.28);scene.add(lamp)
 // Earth island
 let earth=new T.CircleGeometry(1,144),p=earth.attributes.position
 for(let i=1;i<p.count;i++){
  let x=p.getX(i),z=p.getY(i),r=1+jitter()*.04
  p.setXYZ(i,Math.sign(x)*pow(Math.abs(x),.74)*4.53*r,Math.sign(z)*pow(Math.abs(z),.74)*4.36*r,0)
 }

 add(earth,mat(0xba9159,3)).rotation.x=-PI/2
 const greens=[mat(0x758626),mat(0x99a332)]
 for(let i=0;i<100;i++){
  let a=rand()*PI*2,x=3.79*Math.sign(cos(a))*pow(Math.abs(cos(a)),.52),z=3.47*Math.sign(sin(a))*pow(Math.abs(sin(a)),.52)
  if(z>2&&x<.48&&x>-2.35)continue
  let h=i%6?.18:.63
  for(let k=-2;k<=2;k++){
   let b=rand()*6
   let blade=block(x,0,z,h*.29,h,.04,greens[k%2?0:1],.01,(u,v,w)=>{
    let t=v/h+.5;return [u*(1-t)+h*t*t*.64,h*t,w*(1-t)]
   });blade.rotation.y=b
  }
 }
 scene.add(new T.HemisphereLight(0xfff1e4,0xffc196,1.42))
 let sun=new T.DirectionalLight(0xffead1,2.02);sun.position.set(5,10,6);scene.add(sun);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:.1,far:32});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018
 return {size:10.65}
}







