import {walk,halfDeck,cores,pillars,downlights} from './valley.js'
import {mediaShader,mediaUniforms} from './mediaGlass.js'

const shellShader=`
void main(){
 vec3 N=normalize(n),ray=normalize(p-cameraPosition);
 vec3 env=min(textureLod(cityReflection,reflect(ray,N),2.3).rgb,vec3(2.8));
 vec2 aa=clamp(fwidth(st)*.58,vec2(.001),vec2(.24));
 float u=st.x,v=tag<1.5?p.y:st.y;
 float joint=line(seam(u),.011,aa.x);
 float tone=hash(vec2(floor(u),floor(v*1.2)));
 vec3 col;
 if(tag<1.5){
  // Two very different skins: bent, fritted glass and satin diamond panels.
  float up=smoothstep(-1.,.95,N.y);
  float fres=pow(1.-abs(dot(N,ray)),3.);
  float sun=pow(max(0.,dot(reflect(ray,N),normalize(vec3(-1.,.32,.126)))),12.);
  if(tag<.5){
   float seamY=line(v-8.83,.018,aa.y)+line(v-13.34,.018,aa.y);
   col=mix(vec3(.014,.048,.049),vec3(.186,.282,.30),up)*(.87+.14*tone);
   col+=env*(.25+.35*fres)+vec3(.31,.22,.14)*sun;
   col*=1.-.81*max(joint,seamY);
   col+=vec3(.14,.19,.21)*line(seam(u+.021),.005,aa.x);
  }else{
   vec2 tile=vec2(u+v*.72,u-v*.72)*.60;
   float width=clamp(.6*(aa.x+.72*aa.y),.001,.23);
   float gap=min(seam(tile.x),seam(tile.y));
   float panel=hash(floor(tile));
   col=mix(vec3(.078,.104,.12),vec3(.51,.576,.622),up)*(.79+.27*panel);
   col+=env*(.14+.19*fres)+vec3(.56,.37,.21)*sun;
   col*=1.-.57*line(gap,.009,width);
   col+=.087*line(gap-.013,.003,width);
  }
  if(tag<.5)col*=.69+.31*smoothstep(.0,.27,min(abs(v-9.36),abs(v-12.78)));
 }else if(tag<2.5){
  // Fluted metal soffit with planked inspection seams.
  col=vec3(.106,.125,.145)*(.8+.20*tone)+env*.09;
  col*=1.-.57*max(joint,line(seam(v*.77),.01,aa.y*.77));
  col+=vec3(.26,.17,.073)*exp(-2.5*abs(abs(v)-1.81));
 }else if(tag<3.5){
  col=vec3(.095,.132,.149)+env*.24;
  col*=1.-.69*max(joint,line(seam(v),.007,aa.y));
 }else if(tag<4.5){
  // Timber path on the open-air upper level, inside the glass parapet.
  float slat=v*6.;
  float wood=hash(vec2(floor(slat),floor(u*.4)));
  col=vec3(.172,.112,.081)*(.58+.64*wood)+env*.21;
  col*=1.-.63*line(seam(slat),.037,aa.y*6.);
  col*=1.-.45*line(seam(u*.4+floor(slat)*.22),.003,aa.x*.4);
 }else if(tag<5.5){
  float slats=line(seam(v*6.),.23,aa.y*6.);
  float slot=abs(v)-2.18;
  col=vec3(.114,.104,.092)*(1.-.65*slats);
  col+=vec3(1.,.71,.38)*(.098*exp(-2.3*abs(slot))+.71*line(slot,.04,aa.y));
  col+=vec3(.029,.092,.075)*smoothstep(1.,3.6,-v);
 }else if(tag<6.5){
  // Glazed end cores have a soft, illuminated interior and a square grid.
  float row=line(seam(v*.72),.013,aa.y*.72);
  col=vec3(.096,.215,.238)*(.77+.21*tone)+env*.4;
  col+=vec3(.18,.14,.08)*exp(-abs(v-2.1));
  col*=1.-.67*max(row,joint);
 }else{
  col=vec3(.027,.048,.063)+env*.18;
 }
 gl_FragColor=vec4(atmosphere(col),1.);
 #include <colorspace_fragment>
}
`

const windowsShader=mediaShader+`
void main(){
 vec3 N=normalize(n),ray=normalize(p-cameraPosition);
 float fresnel;
 vec3 glass=tint(N,ray,st*vec2(.66,.34),fresnel);
 float front=step(0.,dot(N,-ray));
 float alpha=.415+.39*fresnel;
 vec3 col=vec3(.01,.038,.048)+glass*(.37+.26*fresnel);
 if(tag>1.5){
  alpha*=.58;
 }else if(tag<.5){
  // Compensate for source-alpha blending so LED light is additive while
  // unlit areas transmit the real structure, opposite glass and skyline.
  vec3 led=panorama(st.x,p.y);
  col+=led*mix(.16,1.,front)/alpha;
 }
 gl_FragColor=vec4(atmosphere(col),alpha);
 #include <colorspace_fragment>
}
`

const dark=0x243138,matte=0x536269,trim=0xa9b6b9

export function gallery(scene,{block,post,strip},surfaces){
 const media=mediaUniforms()
 const shell=surfaces(scene,shellShader),glass=surfaces(scene,windowsShader,media,true)
 // Oversample the half-ellipses where the deep silver reveal turns back.
 const opening=d=>Math.sqrt(1-Math.max(0,Math.min(1,(10-d)/6.5))**2)
 const pane=(f,side=1)=>[f.nx*side,0,f.nz*side]
 for(let i=0;i<walk.length-1;i++){
  const a=walk[i],b=walk[i+1],u=i*.5,v=u+.5
  const roof=(w,y,sign,tag)=>{
   const normal=[0,sign,0]
   shell.quad(a.at(-w,y),b.at(-w,y),b.at(w,y),a.at(w,y),normal,normal,u,-w,v,w,tag)
  }
  roof(2.08,7.84,-1,2)
  roof(halfDeck,9.36,1,3)
  roof(halfDeck,12.78,-1,5)
  roof(2.28,14.1,1,4)
  for(const side of [-1,1]){
   const at=(f,d,y)=>f.at(side*d,y)
   const na=pane(a,side),nb=pane(b,side)
   const from=a.silver?opening(a.tip):1
   const vertical=(batch,d,y,h,tag)=>{
    const flip=side>0&&batch===glass
    const start=batch===glass?a.inner:u,end=batch===glass?b.inner:v
    batch.quad(at(a,d,flip?h:y),at(b,d,flip?h:y),at(b,d,flip?y:h),at(a,d,flip?y:h),
     na,nb,start,flip?h:y,end,flip?y:h,tag)
   }
   // Spandrels roll under the soffit and over the roof edge on both sides.
   for(const sign of [-1,1]){
    const h=sign<0?9.36:12.78,r=sign<0?1.52:1.32
    const point=(f,angle)=>at(f,halfDeck-r+r*Math.cos(angle),h+sign*(r+f.flare)*Math.sin(angle))
    const N=(f,t)=>{
     const x=(r+f.flare)*Math.cos(t),y=r*Math.sin(t),length=Math.hypot(x,y)
     return [side*f.nx*x/length,sign*y/length,side*f.nz*x/length]
    }
    for(let k=0;k<6;k++){
     const t=k*Math.PI/12,q=(k+1)*Math.PI/12
     const p=point(a,t),s=point(a,q)
     shell.quad(p,point(b,t),point(b,q),s,N(a,t),N(b,t),u,p[1],v,s[1],+a.silver,N(b,q),N(a,q))
    }
    if(a.flare+b.flare>0){
     const y=h+sign*r
     shell.quad(at(a,halfDeck-r,y),at(b,halfDeck-r,y),point(b,Math.PI/2),point(a,Math.PI/2),
      na,nb,u,0,v,1,7)
    }
   }
   const face=halfDeck-(a.silver?.27:0)
   if(a.silver){
    const steps=Math.min(a.tip,b.tip)<10?10:1
    const point=(t,d,y)=>{
     const p=at(a,d,y),q=at(b,d,y)
     return [p[0]+(q[0]-p[0])*t,y,p[2]+(q[2]-p[2])*t]
    }
    for(let j=0;j<steps;j++){
     const t=j/steps,q=(j+1)/steps
     const radius=k=>opening(a.tip+(b.tip-a.tip)*k)
     const r=radius(t),s=radius(q)
     const m=u+t*.5,o=u+q*.5
     for(const sign of [-1,1]){
      const y=11.07+sign*1.71,h=11.07+sign*1.64*r,g=11.07+sign*1.64*s
      const A=point(t,halfDeck,h),B=point(q,halfDeck,g)
      shell.quad(point(t,halfDeck,y),point(q,halfDeck,y),B,A,na,nb,m,y,o,h,1)
      if(r+s>0){
       const normal=[0,-sign,0]
       shell.quad(A,B,point(q,face,g),point(t,face,h),normal,normal,m,0,o,.27,7)
      }
     }
    }
   }else{
    vertical(shell,halfDeck+.014,9.345,9.397,7)
    vertical(shell,halfDeck+.014,12.75,12.806,7)
   }
   // Run the film continuously behind the silver mask. The recess occludes
   // its ends naturally, including from shallow angles and in reflections.
   vertical(glass,face,9.36,12.78,side<0?0:1)
   if(!(i%2)&&from>.12){
    const yaw=Math.atan2(na[0],na[2])
    block(dark,...at(a,face,11.07),a.joint?.166:.063,3.415,.115,yaw)
    block(matte,...at(a,face+.057,11.07),.026,3.411,.008,yaw)
   }
   vertical(glass,2.17,14.11,15.26,2)
   vertical(shell,2.17,15.246,15.294,7)
   if(i%2===0){
    const yaw=Math.atan2(na[0],na[2])
    block(matte,...at(a,2.17,14.65),.047,1.20,.058,yaw)
    block(trim,...at(a,2.17,14.22),.118,.24,.105,yaw)
   }
  }
 }
 // The structural bracing is set back behind the LED glass. It remains
 // visible through the spaces between figures as the camera tracks past.
 for(let i=6;i<walk.length-6;i+=12){
  const f=walk[i],yaw=Math.atan2(f.nx,f.nz)
  for(const k of [-1,1]){
   block(trim,f.x+k*f.nz*.96,11.07,f.z-k*f.nx*.96,.41,4.11,.46,yaw,0,-k*.52)
  }
 }
 for(const f of downlights){
  for(const side of [-1,1]){
   post(dark,...f.at(side*1.81,7.83),.38,.045,.38)
   strip(0xffdba4,...f.at(side*1.81,7.79),.22,.043,.22,Math.atan2(f.nx,f.nz))
  }
 }
 for(const [x,z] of pillars){
  block(0x404b52,x,3.94,z,1.34,7.88,1.62)
  block(dark,x,7.61,z,1.87,.44,2.35)
  block(matte,x,.22,z,1.43,.44,1.72)
  for(const k of [-1,1]){
   block(dark,x+.48*k,3.98,z+.825, .072,7.06,.044)
   strip(0xffcf90,x+.48*k,1.37,z+.85,.027,1.84,.018)
  }
 }
 // Short corner landings meet the actual office frontages, including the
 // setback on the eastern side. The southern ends wrap around glazed lifts.
 for(const [x1,x2,z] of [[-69,-61,-37],[9,17,-39],[10,26,32],[-80,-73,32]]){
  const x=(x1+x2)/2,w=x2-x1
  block(matte,x,8.625,z,w,1.57,6.44)
  block(trim,x,13.43,z,w,1.34,6.44)
  block(dark,x,10.93,z,w,3.46,1.5)
  for(const k of [-1,1]){
   glass.plane(x,11.07,z+k*3.17,w,3.38,k<0?Math.PI:0,1,0,9.38,w,12.76)
   for(let j=x1;j<x2;j+=1.44)block(matte,j,11.07,z+k*3.18,.071,3.41,.12)
  }
 }
 for(const [x,z] of cores){
  const N=i=>[Math.cos(i*Math.PI/12),0,Math.sin(i*Math.PI/12)]
  const pt=(i,y)=>[x+4.1*N(i)[0],y,z+4.1*N(i)[2]]
  for(let i=0;i<24;i++){
   shell.quad(pt(i,.16),pt(i+1,.16),pt(i+1,15.31),pt(i,15.31),N(i),N(i+1),i,.16,i+1,15.31,6)
   block(matte,...pt(i,7.7),.062,15.28,.057)
  }
  post(matte,x,.105,z,8.29,.21,8.29)
  post(matte,x,15.38,z,8.32,.18,8.32)
 }
 shell.finish('Culture Valley • envelope')
 const windows=glass.finish('Culture Valley • transparent film')
 windows.material.forceSinglePass=false
 return t=>{media.clock.value=t}
}
