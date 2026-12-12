import * as T from 'three'
import {flow,seed,railDist} from './line.js'
import {Craft,board,tint} from './craft.js'
const pi=Math.PI,waterline=-3.58
const frag=`
uniform float riverTick;
varying vec2 waterPos;
float riverhash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1021);
  q+=dot(q,q.yzx+31.71);
  return fract((q.x+q.y)*q.z);
}
float wavelet(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(riverhash(i),riverhash(i+vec2(1.,0.)),f.x),mix(riverhash(i+vec2(0.,1.)),riverhash(i+1.),f.x),f.y);
}
vec3 surfacePaint(vec2 pos){
  float z=pos.y;
  float dx=pos.x-63.-sin(z*.046)*10.-sin(z*.013)*16.;
  float t=riverTick;
  vec2 p=vec2(dx,z-.95*t);
  float streak=wavelet(p*vec2(.55,.25)+2.);
  float breeze=wavelet(p*vec2(1.34,.76)+vec2(sin(t*.32+dx),-.7*t));
  float shore=abs(dx)+.82*streak+.43*breeze;
  float edge=smoothstep(5.2,10.6,shore);
  float terrace=floor(7.*(streak*.57+breeze*.43))*.143;
  vec3 color=mix(vec3(.012,.146,.207),vec3(.024,.32,.386),terrace);
  color=mix(color,vec3(.135,.558,.468),edge);
  color=mix(color,vec3(.61,.709,.424),smoothstep(9.58,11.07,shore));
  vec2 w=vec2(dx*.93,z*5.7-2.15*t);
  float highlight=wavelet(w+vec2(.7*sin(z+.4*t),3.*breeze));
  float shine=smoothstep(.79,.879,highlight)*smoothstep(.34,.71,streak);
  float foam=smoothstep(9.88,10.1,shore+highlight*.55)*smoothstep(.32,.62,breeze);
  color+=vec3(.75,.84,.83)*(shine+.33*foam);
  color+=vec3(.08,.12,.13)*smoothstep(.735,.82,wavelet(vec2(dx*4.35,z*.72-2.05*t)+streak*1.1));
  return color;
}
`
function channel(scene){
  const tick={value:0}
  const water=new T.PlaneGeometry(34,940,22,520).rotateX(-pi/2).translate(0,waterline,-116)
  const pos=water.attributes.position
  for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)+flow(pos.getZ(i)))
  const mat=new T.MeshLambertMaterial({color:0xffffff})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.riverTick=tick
    shader.vertexShader='uniform float riverTick; varying vec2 waterPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      waterPos=position.xz;
      transformed.y+=.032*sin(position.x*2.1+position.z*1.3-riverTick*2.4);
    `)
    shader.fragmentShader=frag+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.rgb=surfacePaint(waterPos);
    `)
  }
  const m=new T.Mesh(water,mat)
  m.receiveShadow=true;scene.add(m)
  return tick
}
// Interpolate the same triangles used by the prairie mesh, including the
// sloping sand bank, to keep reeds and stones rooted at the water's edge.
function sample(geo,x,z){
  const {widthSegments:w,heightSegments:h,width,height}=geo.parameters
  const u=(x/width+.5)*w,v=((z+116)/height+.5)*h
  const ix=Math.floor(u),iz=Math.floor(v),a=u-ix,b=v-iz
  const k=iz*(w+1)+ix,p=geo.attributes.position
  if(a+b<1)return p.getY(k)*(1-a-b)+p.getY(k+1)*a+p.getY(k+w+1)*b
  return p.getY(k+w+2)*(a+b-1)+p.getY(k+1)*(1-b)+p.getY(k+w+1)*(1-a)
}
function bank(scene,geo){
  const r=seed(6405),stone=[0x765342,0xab8162,0x684942,0xc49a71,0xb69279]
  const color=arr=>arr[Math.floor(r()*arr.length)]
  for(let section=0;section<9;section++){
    const b=new Craft(),f=new Craft()
    for(let j=0;j<71;j++){
      const z=section*47-330+r()*47,dir=r()<.5?-1:1
      const width=9.7+r()*2.91
      const x=flow(z)+dir*width
      const bridge=railDist(x,z)<2.5
      const stones=r()<.48||bridge
      if(stones){
        const roughness=.4+r()**2*1.34
        for(let i=0;i<5;i++){
          const xx=x+(r()-.5)*2.2,zz=z+(r()-.5)*3.51,yy=sample(geo,xx,zz)
          const s=(.22+r()*.82)*roughness,c=color(stone)
          if(yy<waterline-1)continue
          b.ball(xx,yy-.16*s,zz,s*.94,s*(.77+r()*.54),s*1.4,c,r()*pi)
          if(yy<waterline+.8&&s>.53) b.ball(xx,yy+s*.48,zz,s*.75,s*.38,s*.89,tint(c,1.24),r()*pi)
        }
      }else{
        for(let k=0;k<18;k++){
          const xx=x+1.65*(r()-.5),zz=z+3.87*(r()-.5),yy=sample(geo,xx,zz)-.03
          if(yy<waterline-.78) continue
          const h=.45+r()**2*1.32
          for(let n=0;n<4;n++){
            const dx=r()*.86-.43,dz=r()*.86-.43
            f.tri([xx-.065,yy,zz-.045],[xx+.065,yy,zz+.045],[xx+dx,yy+h*(.48+.55*r()),zz+dz],0x40542b,0x61803a,color([0xbec647,0xa4a333,0x8fb544,0xe5be53]))
          }
          if(k%6===0){
            b.tube(xx,yy+h*.5,zz,.018,.029,h,0x4a6025,4)
            b.tube(xx,yy+h,zz,.061,.07,.37,0x954320,5)
          }
        }
      }
    }
    b.finish(scene);f.finish(scene,false)
  }
}
function landing(scene){
  const y=waterline+1.07,oak=0x81502f,beam=0x533927
  const b=new Craft(),p=new T.Group()
  // Short pier on the lower river, with rope posts and stacked shipments.
  p.position.set(flow(-17)-6.2,y,-17);p.rotation.y=-.25;scene.add(p)
  for(let i=-12;i<=12;i++)b.box(0,0,i*.35,3.55,.18,.324,tint(oak,.84+(i+12)%5*.136))
  for(const a of [-1,1])for(const z of [-3.97,0,3.97]){
    b.tube(a*1.48,-.93,z,.17,.21,3.67,beam,8)
    b.tube(a*1.48,.71,z,.182,.182,.17,0xefdbb5,8)
  }
  for(let j=0;j<5;j++)b.box(-2-j*.46,.09+j*.18,0,.49,.16,1.8,oak,0,0,-.33)
  for(let j=0;j<5;j++){
    const x=-1.03+j%2*1.1,z=(j<3?-2.25:2.44)
    const h=j===2?1.56:.6
    b.box(x,h,z,.97,.94,.94,0xc78641)
    for(const a of [-1,1])b.box(x,h,z+a*.36,.99,.97,.08,beam)
  }
  b.finish(p)
}
function riverboat(scene){
  const p=new T.Group(),b=new Craft(),wood=0x663728,ivory=0xffedbe,white=0xfffae9,red=0xc23620,iron=0x272d31,glass=0x2a5058
  scene.add(p)
  b.box(0,.16,0,3.85,1.24,11.7,wood)
  b.box(0,.53,0,3.96,.42,11.74,red)
  b.box(0,.84,0,4.88,.26,11.93,ivory)
  b.box(0,1.99,-.23,3.66,2.19,8.69,ivory)
  b.box(0,3.19,-.13,4.96,.28,10.72,white)
  b.box(0,3.38,-.13,5.03,.11,10.83,red)
  b.box(0,4.26,1.24,2.87,1.8,3.6,ivory)
  b.box(0,5.2,1.24,3.43,.22,4.27,red)
  for(const side of [-1,1]){
    b.box(1.48*side,4.55,1.24,.1,.93,3.11,glass)
    for(const z of [-.23,.7,1.67,2.66])b.box(1.54*side,4.55,z,.14,1.05,.11,white)
    b.box(.68*side,4.53,3.07,1.15,.91,.16,glass)
    b.box(.71*side,1.97,4.15,1.17,2.02,.19,red)
    for(let j=0;j<7;j++){
      b.box(side*1.86,2.11,-3.79+j*1.21,.113,1.12,.8,glass)
      b.box(side*2.24,2.03,-4.51+j*1.5,.092,2.18,.092,red)
    }
    for(let j=0;j<15;j++)b.box(side*2.33,3.83,-4.96+j*.71,.068,.91,.064,ivory)
    b.box(side*2.33,4.26,0,.095,.094,10.08,wood)
    b.tube(side*1.29,5.37,-1.57,.301,.345,4.04,iron,10)
    for(const h of [6.72,7.24])b.tube(side*1.29,h,-1.57,.36,.36,.15,0xdc9634,10)
    b.tube(side*1.29,7.53,-1.57,.51,.31,.46,iron,10)
    b.tube(side*1.29,7.77,-1.57,.52,.52,.094,red,10)
  }
  b.tube(0,6.32,1.12,.045,.066,2.53,iron,6)
  b.tri([0,7.59,1.12],[0,6.78,1.12],[-1.61,7.16,.78],red)
  b.finish(p)
  board(p,0,3.49,5.29,3.56,.66,'DAKOTA','#fff7dd','#972d18')
  const paddle=new Craft()
  for(let j=0;j<12;j++){
    const a=pi*j/6
    const y=1.31*Math.cos(a),z=1.31*Math.sin(a)
    paddle.box(0,y,z,3.51,.43,.129,red,0,a)
    for(const s of [-1,1])paddle.beam(1.56*s,0,0,1.56*s,y, z,.102,wood)
  }
  paddle.box(0,0,0,3.99,.35,.35,iron)
  const wheel=paddle.finish(p)
  wheel.position.set(0,1.15,-6.54)
  const fog=[]
  for(const side of [-1,1])for(let j=0;j<6;j++){
    const a=new T.Mesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xb19c85,transparent:true,opacity:.4,depthWrite:false}))
    p.add(a);fog.push({a,j,side})
  }
  return t=>{
    // The boat idles off the wharf, holding station against the current.
    const z=-17.7+Math.sin(t*.17)*1.35
    p.position.set(flow(z)+.61,waterline+.076*Math.sin(t*1.86),z)
    p.rotation.set(.008*Math.cos(t*1.32),.26+.045*Math.cos(t*.22),.017*Math.sin(t*1.29))
    wheel.rotation.x=t*.66
    for(const {a,j,side} of fog){
      const u=(t*.37+j/6+side*.041+1)%1
      a.position.set(side*1.29-u*u*4,7.98+u*2.7,-1.57+u*.76)
      a.scale.setScalar(.19+u*1.02)
      a.material.opacity=.37*(1-u)
    }
  }
}
export function buildRiver(scene,geo){
  const tick=channel(scene)
  bank(scene,geo);landing(scene)
  const boat=riverboat(scene)
  return t=>{tick.value=t;boat(t)}
}
