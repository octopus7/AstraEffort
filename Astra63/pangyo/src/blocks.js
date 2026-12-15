import * as T from 'three'
import {map,bounds,inside} from './streets.js'
import {batch,rand,pick,lettering} from './kit.js'

// Wall coordinates stay in metres so a metre of glass reads the same on every facade.
function facadeMaterial(haze){
 return new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{haze:{value:haze}},
  vertexShader:`attribute vec4 wall;attribute vec3 norm;varying vec4 v;varying vec3 p,n;
  void main(){v=wall;n=norm;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec4 v;varying vec3 p,n;uniform vec3 haze;
   float hash(vec2 x){
    vec3 q=fract(vec3(x.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
   }
   float edge(float a,float b){float f=fwidth(a)*.6+.002;return smoothstep(b-f,b+f,a);}
   void main(){
    vec3 look=normalize(p-cameraPosition);
    vec3 r=reflect(look,n);
    float d=length(p-cameraPosition);
    bool apt=v.z<0.;
    float style=floor(abs(v.z)*128.+.5)/128.;
    float base=step(v.y,5.2);
    vec2 uv=v.xy/vec2(apt?3.1:(style>.73?1.24:1.88),apt?3.04:3.92);
    if(base>.5)uv=v.xy/vec2(2.48,5.2);
    vec2 tile=floor(uv);vec2 f=fract(uv);
    float room=hash(vec2(floor(tile.x/3.)+style*110.,tile.y+style));
    float light=hash(tile+style*87.);
    float block=hash(vec2(floor(uv.x*.125),style));
    vec2 side=min(f,1.-f);
    float frame=edge(side.x,.026)*edge(side.y,.032);
    float blind=edge(f.y,.155)*edge(side.x,.046);
    float panel=step(.48,room);
    float band=step(.95,fract(v.y/15.68));
    vec3 steel=mix(vec3(.028,.047,.069),vec3(.138,.166,.197),style);
    float ridge=sin(r.x*18.+r.z*9.)*.12+cos(r.x*8.-r.z*23.)*.055+.19;
    float sky=smoothstep(ridge-.045,ridge+.01,r.y);
    vec3 shine=mix(vec3(.012,.029,.045),vec3(.115,.24,.325),sky)*(.75+.25*sin(r.x*15.+r.y*6.));
    shine+=vec3(.22,.09,.05)*pow(max(-r.x,0.),6.)*sky;
    shine+=vec3(.037,.062,.078)*(.25+light)*smoothstep(3.,37.,v.y);
    float occupied=step(.66-base*.19,room+light*.08);
    vec3 lit=mix(vec3(.34,.51,.55),vec3(.87,.51,.23),step(.61,hash(tile.yx*.013+room)))*(.30+light*.36);
    float shade=step(f.y,.75+.17*room)*(.77+.14*cos(uv.x*2.6));
    float sill=step(.80,f.y)*step(f.y,.856)*step(.18,side.x);
    vec3 win=shine*(.62+.22*room)+lit*occupied*(shade+.62*sill);
    win*=.52+.48*edge(f.y,.215);
    win*=1.-.52*step(f.y,.48)*step(.81,hash(vec2(floor(uv.x*3.),tile.y)));
    vec3 col=mix(steel*.6,win,frame);
    if(apt)col=mix(vec3(.31,.33,.345),win,edge(side.x,.13)*edge(side.y,.18));
    else if(style>.73)col=mix(col,steel*1.47,1.-edge(side.x,.102));
    if(base>.5)col=mix(steel*.4,win*1.34,frame*blind);
    if(base<.5&&!apt)col=mix(col,steel,band*.75);
    if(v.w-v.y<1.)col=steel*.78;
    if(v.w-v.y<1.15&&v.w-v.y>1.&&block>.14)col=vec3(.74,.68,.49);
    if(abs(v.y-5.35)<.12)col=vec3(.93,.58,.29);
    col=mix(col,haze,1.-exp(-.000020*d*d));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
}
const names={nc:'NC   R&D',wemade:'WEMADE',neowiz:'NEOWIZ',nexon:'NEXON',hanwha:'Hanwha Vision',tech:'PANGYO   TECH ONE',kakao:'kakao',alpha:'ALPHADOM',kraft:'KRAFTON',store:'HYUNDAI'}
export function blocks(scene){
 const kit=batch(scene),{block,strip}=kit
 const geo=new T.BufferGeometry(),verts=[],uv=[],norm=[]
 function wall(x,z,u,w,h,style,base=0){
  const len=Math.hypot(x-u,z-w)
  if(len<.05)return
  for(const [cx,cz,y,tx] of [[x,z,base,0],[u,w,base,len],[u,w,h,len],[x,z,base,0],[u,w,h,len],[x,z,h,0]]){
   verts.push(cx,y,cz);uv.push(tx,y,style,h);norm.push((z-w)/len,0,(u-x)/len)
  }
 }

 for(const [id,levels,apt,p] of map.buildings){
  let [a,b,c,d]=bounds(p)
  const x=(a+c)/2,z=(b+d)/2
  const h=levels?(levels*(apt?3.04:3.92)+2):Math.min(52,Math.sqrt((c-a)*(d-b))*(.6+rand()*.92)+1.5)
  const style=id==='neowiz'?.89:apt?-1:rand()*.76+.015
  if(id==='nc'){
   for(const [cx,cz] of [[x-39,z+3],[x+39,z-3]]){
    const q=[cx-15,cz-15,cx+15,cz-15,cx+15,cz+15,cx-15,cz+15]
    for(let i=0,j=6;i<8;j=i,i+=2)wall(q[j],q[j+1],q[i],q[i+1],h,style)
   }
   block(0x8b969f,x,h-5,z,c-a,10,31)
   for(let j=-10;j<=10;j+=5)strip(0xffba68,x,h-10,z+j,50,.24,.38)
   for(let j=0;j<5;j++)block(0x475969,x,h-1.2-j*1.95,z+15.6,c-a,.18,.3)
   block(0x495866,x,3,z,c-a,6,d-b)
  }else{
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const ax=p[j],az=p[j+1],bx=p[i],bz=p[i+1],len=Math.hypot(ax-bx,az-bz)
    wall(ax,az,bx,bz,h,style)
    if(!id||len<5)continue
    const yaw=-Math.atan2(bz-az,bx-ax)
    block(0x2e3942,(ax+bx)/2,5.7,(az+bz)/2,len,.48,1.7,yaw)
    block(0x34414b,(ax+bx)/2,h-.8,(az+bz)/2,len,1.1,.84,yaw)
    for(let k=0;k<len;k+=5.2){
     const sx=ax+(bx-ax)*k/len,sz=az+(bz-az)*k/len
     block(0x566472,sx,2.9,sz,.54,5.8,.55,yaw)
     if(id==='tech'||id==='kraft'||id==='neowiz')
      block(0x78858c,sx,h*.5+3,sz,.24,h-6,.55,yaw)
    }
   }
  }
  if(id){
   const south=['tech','kakao','hanwha','nexon','wemade','nc','neowiz'].includes(id)
   const signZ=({tech:-25.7,kakao:-26.35,nc:z+15.95,kraft:25.7,alpha:27.45,hanwha:d+1})[id]??(south?d+.7:b-.65)
   const signX=({hanwha:-115,wemade:76})[id]??x
   lettering(scene,signX,id==='store'?11:id==='nc'?h-5:Math.min(h-4,14.3),signZ,Math.min(22,(c-a)*.58),3,south?0:Math.PI,names[id],'#102032','#e0f3fa')
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('wall',new T.Float32BufferAttribute(uv,4))
 geo.setAttribute('norm',new T.Float32BufferAttribute(norm,3))
 scene.add(new T.Mesh(geo,facadeMaterial(scene.fog.color)))
 for(const p of map.closed){
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const ax=p[j],az=p[j+1],bx=p[i],bz=p[i+1],len=Math.hypot(bx-ax,bz-az)
   block(0x354e45,(ax+bx)/2,1.04,(az+bz)/2,len,2.08,1,-Math.atan2(bz-az,bx-ax))
  }
 }
 const crown=new T.DodecahedronGeometry(.5,0)
 function tree(x,z,h){
  kit.post(0x443932,x,h*.35,z,.34,h*.72,.32)
  const col=pick([0x31504a,0x2a4a3c,0x45605a,0x5c6537])
  kit.add(crown,col,x,h*.78,z,h*.63,h*.74,h*.63,rand()*2,rand())
 }
 for(const p of map.parks){
  const [a,b,c,d]=bounds(p)
  for(let i=0;i<Math.min(750,(c-a)*(d-b)/100);i++){
   const x=a+(c-a)*rand(),z=b+(d-b)*rand()
   if(inside(x,z,p))tree(x,z,rand()*5+4)
  }
 }
 for(const [width,p] of map.roads){
  if(width<13)continue
  for(let i=2;i<p.length;i+=2){
   let x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,len=Math.hypot(dx,dz)
   for(let u=8;u<len-3;u+=18){
    const sx=x+(dx*u+dz*(width*.5+2))/len,sz=z+(dz*u-dx*(width*.5+2))/len
    if(Math.abs(sx)<167&&Math.abs(sz)<150||Math.abs(sx)>930||sz< -1220||sz>215)continue
    if(rand()<.62)tree(sx,sz,5+rand()*3)
    else {kit.post(0x424e52,sx,3.7,sz,.18,7.4,.18);strip(0xfadca3,sx,7.4,sz,1.45,.14,.5)}
   }
  }
 }
 kit.finish()
}
