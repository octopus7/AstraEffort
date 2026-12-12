import * as T from 'three'
import {Parts,canvas,group,rng,gradientTexture} from './geometry.js'
import {relay} from './relay.js'
import {floor} from './surface.js'
const silver=0x99a8bc,white=0xd8dfe9,steel=0x354058,ink=0x1a2134,orange=0xe68426
const cyan='+#67f3fa',lamp='+#ffbd40',side=[-1,1]

export function earthrise(scene,x=17.9,y=12.2,z=-80,radius=12.6){
  const planet=new T.Mesh(new T.SphereGeometry(12.6,52,40),new T.ShaderMaterial({
    uniforms:{turn:{value:0}},
    vertexShader:`varying vec3 n;varying vec3 view;
      void main(){
        n=normal;vec4 p=modelViewMatrix*vec4(position,1.);
        view=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying vec3 n;varying vec3 view;uniform float turn;
      float rand(vec3 p){
        p=fract(p*vec3(.1031,.11369,.13787));
        p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
      }
      float terrain(vec3 p){
        vec3 k=floor(p),t=fract(p);t=t*t*(3.-2.*t);
        vec3 i=vec3(1,0,0),j=i.yxz,h=i.yzx;
        return mix(mix(mix(rand(k),rand(k+i),t.x),mix(rand(k+j),rand(k+i+j),t.x),t.y),
          mix(mix(rand(k+h),rand(k+h+i),t.x),mix(rand(k+h+j),rand(k+h+i+j),t.x),t.y),t.z);
      }
      float rough(vec3 p){
        return terrain(p)*.55+terrain(p*2.19)*.26+terrain(p*5.37)*.13+terrain(p*11.9)*.06;
      }
      void main(){
        vec3 N=normalize(n);vec3 D=normalize(view);
        vec3 coord=N;coord.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*coord.xz;
        float coast=rough(coord*3.18+vec3(2.46,1.15,1.82));
        vec3 sand=mix(vec3(.094,.277,.146),vec3(.51,.358,.174),smoothstep(.44,.72,coast));
        vec3 ocean=mix(vec3(.003,.054,.27),vec3(.006,.272,.474),smoothstep(.35,.55,coast));
        vec3 c=mix(ocean,sand,smoothstep(.511,.527,coast));
        float cloud=rough(coord*vec3(6.6,15.,6.)+coast*3.6+vec3(0,0,3.));
        c=mix(c,vec3(.93,.956,.99),smoothstep(.501,.72,cloud));
        c=mix(c,vec3(.79,.88,.99),smoothstep(.81,.94,abs(N.y)+cloud*.08));
        float sun=dot(N,normalize(vec3(-.94,.54,.21)));
        c*=.045+smoothstep(-.12,.24,sun)*(.38+.77*max(0.,sun));
        float limb=1.-max(0.,dot(N,D));
        c+=vec3(.049,.32,1.)*pow(limb,2.2)*(.27+.93*smoothstep(-.22,.12,sun));
        c+=vec3(.42,.87,1.)*pow(limb,8.2);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }))
  planet.position.set(x,y,z)
  planet.scale.setScalar(radius/12.6)
  const aura=new T.Sprite(new T.SpriteMaterial({map:gradientTexture([[0,'#279aff00'],[.34,'#5bc6ff81'],[.39,'#278fff20'],[.5,'#388ffa0a'],[1,'#1288ff00']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
  aura.scale.setScalar(52*radius/12.6);aura.position.copy(planet.position)
  scene.add(aura,planet)
  return t=>{planet.material.uniforms.turn=t*.015}
}

function regolith(c,w,h){
  const r=rng(12871)
  c.fillStyle='#7e8190';c.fillRect(0,0,w,h)
  function oval(color,x,y,a,b,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  for(let i=0;i<5700;i++){
    const x=w*r(),y=h*r(),size=1+Math.pow(r(),3)*86
    oval(i%2?'#c5c7c90a':'#2325370a',x,y,size,size*(.2+r()*.6),r()*.44)
  }
  for(let i=0;i<618;i++){
    const x=r()*w,y=r()*h,z=(Math.pow(r(),7)*21+1.3)*(Math.abs(x-w*.5)<270?.76:1.58)
    oval('#61627163',x,y,z*1.26,z*1.18)
    oval('#babac167',x-z*.14,y+z*.1,z*1.05,z)
    const g=c.createLinearGradient(x-z,y+z,x+z,y-z)
    g.addColorStop(0,'#34374b');g.addColorStop(.47,'#616272');g.addColorStop(1,'#a3a4af')
    oval(g,x,y,z*.91,z*.89)
  }
  // Parallel rover tracks pressed into the dust.
  for(let i=0;i<225;i++){
    const y=i*7,x=679+Math.sin(i*.016)*98+i*.779
    c.save();c.translate(x,y);c.rotate(-.11-.22*Math.cos(i*.016))
    for(const k of side){
      c.fillStyle='#34384f47';c.fillRect(k*37-8,-2,16,4)
      c.fillStyle='#babdc746';c.fillRect(k*37-8,2,16,2)
    }
    c.restore()
  }
  for(let i=0;i<104000;i++){
    c.fillStyle=i%2?'#36374a3d':'#c3c9ce43'
    c.fillRect(w*r(),h*r(),1+r()*2.2,1+r()*1.7)
  }
}
function basin(scene){
  const p=new Parts(scene),r=rng(8401)
  const tex=canvas(1536,1536,regolith)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4;tex.repeat.set(4,2)
  floor(scene,tex,192,96,-.012,-23,.92).position.x=24
  for(let row=0;row<3;row++){
    const tint=[0x3f4a6b,0x535b76,0x6f7181][row]
    const z=-78+row*15
    let last
    for(let x=-124;x<91;x+=1.35+r()*3.7){
      const height=(11-row*3.43)*(.73+.27*Math.cos(x*.21+row)+.32*r())+r()*.94
      const v=[[x,-.42,z+9+r()*3],[x+r(),height*.45,z+5+r()*3],[x+r(),height,z+r()*3],[x,-1,z-4]]
      if(last)for(let j=0;j<3;j++){
        p.face(tint,[last[j],v[j],v[j+1]])
        p.face(tint,[last[j],v[j+1],last[j+1]])
      }
      last=v
    }
  }
  p.finish(false)
  for(let i=0;i<400;i++){
    const x=(i%2?1:-1)*(12.2+r()*21),z=-46+r()*57,w=.35+r()**3*2.5
    p.rock(i%3?0x626476:0x464859,x,0,z,w,w*(.68+r()*.77),w*.74,.33,r()*2,.43)
  }
  for(let i=0;i<210;i++){
    const x=r()*20-10,z=8-r()*47,s=.06+r()**3*.39
    p.rock(i%3?0x545667:0x777988,x,.004,z,s,s*.323,s*.76,0,r()*3,0)
  }
  p.finish()
}

function habitat(p,x,z){
  p.put('pipe',steel,x,.93,z,8.3,1.86,8.3)
  p.ball(white,x,1.51,z,8.7,4.61,8.7)
  p.put('pipe',ink,x,1.64,z,8.89,.76,8.89)
  p.put('pipe',orange,x,2.1,z,8.84,.27,8.84)
  p.put('pipe',silver,x,.79,z,8.74,.78,8.74)
  p.put('pipe',steel,x,3.74,z,2.84,.44,2.84)
  p.put('pipe',orange,x,3.99,z,2.14,.11,2.14)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,s=Math.sin(a),c=Math.cos(a)
    p.box(cyan,x+s*4.415,1.61,z+c*4.415,1.52,.223,.19,0,a)
    p.box(steel,x+s*4.36,1.09,z+c*4.36,.273,2.14,.45,0,a)
    if(j%2===0){
      p.pipe(silver,[x+s*4.29,2.21,z+c*4.29],[x+s*2.6,3.38,z+c*2.6],.142)
      p.pipe(silver,[x+s*2.6,3.38,z+c*2.6],[x+s,3.76,z+c],.138)
    }
  }
  p.plate(silver,x,1.49,z+4.15,3.68,3.17,2.51)
  p.plate(ink,x,1.34,z+5.24,2.83,2.82,.537)
  for(const k of side){
    p.plate(steel,x+k*.575,1.09,z+5.49,1.09,2.2,.21)
    p.box(orange,x+k*1.27,1.1,z+5.57,.2,2.19,.19)
  }
  p.box(cyan,x,2.44,z+5.55,1.97,.16,.27)
}
function solar(scene,x,z,angle,scale){
  const root=group(scene,x,0,z)
  root.rotation.y=angle;root.scale.setScalar(scale)
  const p=new Parts(root)
  x=0;z=0
  p.put('pipe',steel,x,1.62,z,.48,3.24,.48)
  p.box(silver,x,3.2,z,9.45,3.71,.22,-.387)
  for(let a=-4;a<=4;a++)for(let b=-1;b<=1;b++){
    p.box(0x263778,x+a*1.03,3.28+b*1.091,z+.16-b*.445,.978,1.114,.15,-.387)
    p.box(0x5273a7,x+a*1.03,3.31+b*1.091,z+.24-b*.445,.04,1.08,.05,-.387)
  }
  p.finish()
}
function rover(scene){
  const base=group(scene,12.55,0,-14.1),p=new Parts(base)
  base.rotation.y=-1.18
  p.plate(steel,0,.86,0,2.47,.86,4.48)
  p.plate(orange,0,1.25,0,2.54,.41,4.74)
  p.plate(white,0,1.83,.58,2.36,1.21,2.97)
  p.plate(0x123453,0,2.33,.64,2.29,1.24,2.95)
  p.plate(0x2b6190,0,2.69,2.106,1.77,.118,.065)
  p.box(silver,0,2.53,2.137,.101,.76,.086)
  p.plate(white,0,2.93,.66,2.49,.27,2.73)
  p.plate(silver,0,1.68,-1.54,2.1,1.23,1.38)
  p.pipe(ink,[.71,2.12,-1.6],[.71,3.87,-1.6],.095)
  p.ball(lamp,.71,3.91,-1.6,.19,.19,.19)
  for(const k of side){
    p.plate(ink,k*.75,1.57,2.035,.74,.54,.19)
    p.box(cyan,k*.75,1.6,2.144,.47,.168,.1)
    p.box(white,k*1.139,2.48,.54,.098,1.12,.138)
    p.box(orange,k*1.166,2.49,-.5,.12,1.02,.15)
    for(let j=-1;j<=1;j++){
      p.put('pipe',ink,k*1.27,.65,j*1.61,1.33,.68,1.33,0,0,Math.PI/2)
      p.put('pipe',silver,k*1.632,.65,j*1.61,.81,.12,.81,0,0,Math.PI/2)
      p.put('pipe',steel,k*1.697,.65,j*1.61,.55,.13,.55,0,0,Math.PI/2)
      p.put('pipe',orange,k*1.791,.65,j*1.61,.26,.09,.26,0,0,Math.PI/2)
    }
  }
  p.finish()
}
function outpost(scene){
  const p=new Parts(scene)
  for(const k of side){
    habitat(p,k*17.5,-18)
    habitat(p,k*16,-36)
    p.pipe(steel,[k*17,1.12,-19],[k*16,1.12,-36],2.22)
    for(let j=0;j<6;j++)p.put('pipe',j%2?white:orange,k*(16.82-j*.11),1.12,-23-j*1.61,2.35,.35,2.35,Math.PI/2)
    for(let i=0;i<8;i++){
      const z=6-i*5.54,x=k*10
      if(k===1&&i===4)continue
      p.plate(steel,x,.23,z,.673,.54,1.61)
      p.plate(orange,x,.46,z,.619,.39,1.58)
      p.box(lamp,x,.469,z+.779,.398,.137,.102)
      p.plate(ink,x,.661,z,.462,.147,1.34)
      p.box(cyan,x,.745,z,.19,.075,.947)
      p.pipe(0x414459,[x,.066,z],[x,.066,z-5.54],.145)
    }
  }
  p.plate(steel,0,1.67,-40,15.58,3.68,5.3)
  p.plate(white,0,3.67,-40,14.64,.67,5.21)
  for(let j=-4;j<=4;j++){
    p.box(ink,j*1.51,2.48,-37.28,1.37,.852,.152)
    p.box(cyan,j*1.51,2.47,-37.166,1.24,.496,.12)
    p.box(silver,j*1.51,.96,-37.277,1.35,1.79,.142)
  }
  solar(scene,-9.2,-33,.58,.74);solar(scene,8.37,-31,-.68,.77)
  solar(scene,28,-25,-.85,1.14);solar(scene,-29,-19,.82,1.15)
  p.finish()
  rover(scene)
}

export function moon(scene){
  const spin=earthrise(scene),aim=relay(scene)
  basin(scene)
  outpost(scene)
  return (run,camera)=>{spin(run.time);aim(run,camera.aspect)}
}
