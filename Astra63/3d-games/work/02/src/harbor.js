import * as T from 'three'
import {Parts,rng,canvas} from './geometry.js'
import {evacuation} from './shuttle.js'
import {sporeRain} from './spores.js'
import {floor} from './surface.js'

const gold='+#ffc15d',mist='+#92e1ee',rose='+#ff7a52',steel=0x2b3b58,edge=0x77849d
const side=[-1,1]
function dusk(scene){
  const map=canvas(3072,768,(c,w,h)=>{
    const r=rng(928)
    const g=c.createLinearGradient(0,0,0,h)
    for(const [a,col] of [[0,'#122464'],[.4,'#433576'],[.54,'#925182'],[.69,'#ed796a'],[.83,'#ffb565'],[.93,'#ffda91'],[1,'#ff824c']])g.addColorStop(a,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let j=0;j<100;j++){
      const x=r()*w,y=220+r()*405,l=20+r()*248,b=4+r()*23
      c.fillStyle=j%3?'#58325f39':'#ffbf8a6b'
      c.beginPath();c.moveTo(x-l,y)
      c.lineTo(x-l*.29,y-b*.4);c.lineTo(x,y-b)
      c.lineTo(x+l*.28,y-b*.72);c.lineTo(x+l*.38,y-b*.23)
      c.lineTo(x+l,y-b*.19);c.lineTo(x+l*.064,y+1)
      c.fill()
      c.fillStyle='#ffb66766'
      c.fillRect(x-l*.86,y+2,l*1.37,1+r()*3)
    }
    const x=1577,y=577
    const haze=c.createRadialGradient(x,y,0,x,y,330)
    haze.addColorStop(0,'#fff4b9');haze.addColorStop(.22,'#ffcc78ee')
    haze.addColorStop(.52,'#ff943b78');haze.addColorStop(1,'#ff933d00')
    c.fillStyle=haze;c.fillRect(x-330,y-330,660,660)
    c.fillStyle='#fff6c3';c.beginPath();c.arc(x,y,68,0,Math.PI*2);c.fill()
    for(let i=0;i<12;i++){
      c.fillStyle='#ffb05a9c';c.fillRect(x-200+r()*280,y+25+r()*56,40+r()*160,1+r()*3.8)
    }
  })
  const sunset=new T.Mesh(new T.PlaneGeometry(300,75),new T.MeshBasicMaterial({map,fog:false,depthWrite:false}))
  sunset.position.set(-34,31.5,-108)
  sunset.renderOrder=-10;scene.add(sunset)
  scene.background=new T.Color(0xb47589)
}
function district(scene){
  const p=new Parts(scene),r=rng(4272)
  // Step the towers down towards the far end of the causeway.
  for(let row=0;row<3;row++){
    for(let x=-121;x<92;){
      const w=2.3+r()*5.7,z=-95+row*20+r()*4
      x+=w*.57
      const dx=Math.abs((x-3.21)/(7-z)+.281)
      const h=(3.2+Math.min(1,Math.max(0,dx-.052)*5.1)*(5+r()*23))*(1-row*.182)
      const tone=['+#837099','+#54476d','+#263653'][row]
      const trim=['+#796487','+#44385c','+#172744'][row]
      p.box(tone,x,h/2-1.7,z,w,h,4.4)
      p.box(trim,x+w*.36,h/2-1.7,z+2.19,w*.28,h,.13)
      if(r()<.53){
        p.box(tone,x-w*.06,h-1.29,z,w*.73,1.92,3.7)
        p.box(trim,x+w*.13,h-.38,z,.148,2+r()*4,.135)
        p.box(rose,x-w*.06,h-.51,z+1.87,w*.53,.12,.036)
      }else{
        p.box(trim,x-w*.32,h-1.21,z,w*.16,3,4.7)
        p.box(tone,x,h-1.4,z,w+.4,.6,4.6)
      }
      if(row){
        const cols=Math.floor(w/.94),lit=r()>.38?gold:mist
        for(let k=0;k<cols;k++){
          for(let y=.41;y<h-2;y+=.89){
            if(r()>.52)continue
            const left=x-w/2+.36+.79*k
            p.face(r()<.25?'+#ffd7a3':lit,[[left,y,z+2.29],[left+.44,y,z+2.29],[left+.44,y+.17,z+2.29],[left,y+.17,z+2.29]])
          }
        }
        if(r()<.42)p.box(lit,x-w*.38,h*.6,z+2.44,.136,h*.48,.063)
      }
      x+=w*.55+r()*2.1
    }
  }
  for(let j=0;j<40;j++){
    const x=j*5-108
    p.box(0x2b3555,x,-.7,-48,5,2.95,4.2)
    p.box(0x242b47,x,.83,-48,5,.19,4.6)
    p.box(j%3?gold:mist,x,.45,-45.85,3.42,.136,.14)
  }
  p.finish(false)
  // Radio towers share a stepped crown and amber beacon.
  for(const [x,z,h] of [[-38,-46,17],[19,-45,23],[-71,-50,22],[9,-72,20]]){
    for(let j=0;j<4;j++){
      const y=h*(1-j*.115),w=2.9+j*1.4
      p.box(0x253455,x,y*.5-1,z,w,y,3.1+j)
      p.box(0xb4655d,x-w*.43,y*.5-1,z+1.63+j*.5,.28,y,.12)
      p.box(gold,x,y-1.43,z+1.63+j*.5,w*.71,.14,.1)
    }
    p.pipe(steel,[x,h-1,z],[x,h+4,z],.19)
    p.ball(rose,x,h+4,z,.4,.4,.4)
    for(const k of side){
      p.box(steel,x+k*2.42,h*.38,z+2.82,.37,h*.51,1.2)
      p.box(mist,x+k*2.42,h*.35,z+3.46,.13,h*.43,.11)
    }
  }
  p.finish(false)
}
function ocean(scene){
  const mat=new T.ShaderMaterial({
    uniforms:{clock:{value:0}},
    vertexShader:`varying vec3 p;
      void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float clock;
      varying vec3 p;
      void main(){
        vec3 eye=normalize(p-cameraPosition);
        float t=clock;
        float rip=sin(p.z*2.8+sin(.46*p.x+.72*t)+t*2.)*.51+
          cos(.86*p.x-p.z*4.2+t*1.1)*.28+sin(.28*p.x+6.8*p.z+t*.75)*.21;
        float s=pow(max(0.,dot(eye.xz,vec2(-.278,-.96))),18.);
        float farWater=smoothstep(.025,.26,-eye.y);
        vec3 sea=mix(vec3(.176,.13,.22),vec3(.013,.081,.184),farWater);
        sea+=vec3(.013,.042,.068)*rip;
        sea+=vec3(.9,.27,.05)*s*(.41+smoothstep(.28,.42,rip));
        sea+=vec3(.36,.39,.43)*smoothstep(.82,.85,rip);
        gl_FragColor=vec4(sea,1.);
        #include <colorspace_fragment>
      }`
  })
  const sea=new T.Mesh(new T.PlaneGeometry(290,144),mat)
  sea.position.set(0,-1.47,-44);sea.rotation.x=-Math.PI/2
  scene.add(sea)
  return time=>{mat.uniforms.clock.value=time}
}
function asphalt(c,w,h){
  const r=rng(162),black='#233046',mid='#4f6074',ink='#aebaca',paint='#ffb345'
  function fill(color,x,y,a,b){
    c.fillStyle=color;c.fillRect(x,y,a,b)
  }
  function stripe(color,x,y,x1,y1,size){
    c.strokeStyle=color;c.lineWidth=size
    c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()
  }
  fill(mid,0,0,w,h)
  for(let j=0;j<4;j++){
    const y=j*256
    for(let i=0;i<6;i++){
      const x=i*256
      fill(['#506177','#566478','#55667d','#546377'][Math.floor(r()*4)],x,y,256,256)
      fill('#7c8493',x,y,254,3);fill('#38465a',x,y,2,256)
      fill('#34435a',x,y+252,256,4)
      for(const k of side){
        fill(black,x+128+k*103-6,y+23,12,6)
        fill('#788595',x+128+k*103-6,y+29,12,2)
        fill('#394758',x+128+k*108-4,y+227,8,6)
      }
    }
    if(j%2===0){
      fill('#344156',0,y,1536,19)
      for(let i=0;i<60;i++)fill('#4b5868',i*26,y+3,19,12)
      fill('#88919b',0,y+19,w,2)
    }
  }
  for(let i=0;i<780;i++){
    const x=r()*w
    fill(i%2?'#92a4ae0d':'#1c2b4312',x,r()*h,1+r()*8,r()*196)
  }
  for(const k of side){
    c.save()
    c.translate(w/2,0);c.scale(k,1)
    for(const x of [174,399]){
      const smudge=c.createLinearGradient(x-40,0,x+40,0)
      smudge.addColorStop(0,'#15253b00');smudge.addColorStop(.5,'#15253b41');smudge.addColorStop(1,'#15253b00')
      fill(smudge,x-40,0,80,h)
    }
    fill('#303c52',593,0,175,h)
    fill('#768395',613,0,4,h)
    fill(paint,572,0,9,h)
    fill('#d3d3ce',558,0,3,h)
    fill('#253549',7,0,4,h)
    fill('#c9caca',17,0,4,h)
    for(let j=0;j<8;j++){
      const y=j*128
      fill('#6e7b8b',0,y+33,6,70)
      fill('#bfc5c7',294,y+30,6,68)
      fill('#717b87',542,y+24,5,12)
      fill('#202e3f',622,y+17,102,7)
      for(let i=0;i<4;i++)stripe('#d7983b',627,y+27+i*24,662,y+9+i*24,11)
      fill('#657285',674,y+8,2,106)
      for(let i=0;i<4;i++)fill('#c4c9c9',594,y+26+i*15,12,4)
    }
    for(let j=0;j<2;j++){
      const y=j*512
      fill('#243145',496,y+152,36,131)
      for(let i=0;i<11;i++)fill('#455363',498,y+155+i*11,31,6)
      fill('#b3c1ca',498,y+295,14,5)
      fill('#d29236',517,y+295,14,5)
      for(let i=0;i<3;i++){
        const yy=y+85+i*34
        stripe('#bac5cd99',35,yy+26,91,yy,12)
        stripe('#bac5cd99',91,yy,146,yy+26,12)
      }
    }
    c.restore()
  }
  for(let j=0;j<46000;j++){
    fill(j%2?'#151b3550':'#c9cadd23',r()*w,r()*h,1+r()*2,r()*3)
  }
}
function deck(scene){
  const map=canvas(1536,1024,asphalt)
  map.wrapT=T.RepeatWrapping
  map.repeat.y=4
  map.anisotropy=4
  floor(scene,map,24,64,0,-16,.78,.22)
  const p=new Parts(scene)
  p.box(steel,0,-.64,-16,24,1.18,64)
  for(const k of side){
    for(let j=-4;j<=15;j++){
      const x=k*11.64,z=-j*3
      p.box(steel,x,.42,z,.96,.86,2.98)
      p.box(0x8a96a8,x,.882,z,1.03,.114,2.9)
      p.box(0x15273f,x-k*.47,.47,z,.15,.34,2.68)
      p.box(j%4?mist:gold,x-k*.542,.57,z,.062,.129,1.72)
      if(j%3===0){
        const a=k*10.78
        p.plate(0x22324a,a,.67,z,1.09,1.32,2.27)
        p.plate(0xc97d2e,a,.855,z,1.19,1.23,2.39)
        p.plate(steel,a,.22,z,1.58,.45,2.9)
        p.plate(steel,a,.84,z+1.21,1.04,.54,.1)
        p.box(gold,a,.91,z+1.28,.67,.108,.037)
        for(const s of side){
          p.box(steel,a,.854,z+s*.816,1.29,1.327,.213)
          p.box(0xc1c7cf,a,1.53,z+s*.822,.83,.039,.224)
        }
        for(let i=0;i<4;i++)p.box(0x423748,a-k*.614,.97,z-.483+i*.316,.057,.605,.143,.35)
      }
    }
    const x=k*12.22,z=-30
    p.box(steel,x,9.5,z,1.65,19,2.37)
    p.box(0x495777,x,4,z,2.21,8,2.86)
    p.box(0x17243e,x,4,z+1.41,1.722,7.42,.18)
    p.box(edge,x,8.1,z,2.36,.57,3)
    p.box(gold,x,4.32,z+1.524,.305,5.6,.096)
    p.box(0xb66d33,x,12.42,z+1.21,.832,7.73,.09)
    p.box(gold,x,12.42,z+1.28,.156,7.73,.035)
    for(let i=0;i<5;i++){
      const endZ=k===1?7-i*6:-21-i*1.66
      p.pipe(0x25344b,[x,17-i*1.68,z],[k*12.2,.63,endZ],.12)
      p.pipe(steel,[x,17-i*1.68,z],[k*12,.63,-44+i*2.25],.095)
    }
    for(const z of [-5,-25]){
      const x=k*12.9
      p.box(steel,x,3.1,z,.426,6.2,.533)
      p.box(gold,x,4.12,z+.286,.114,2.8,.052)
      p.link('box',0x606987,[x,6.08,z],[x-k*2,6.54,z],.35,.574)
      p.box('+#fff2ba',x-k*1.68,6.254,z,.767,.12,.477)
    }
  }
  p.box(steel,0,16,-30,24,1.7,2.15)
  // Evacuation pad at the far end, outside the fighting area.
  p.box(0x243049,6.4,1.02,-38,11,2.17,10.8)
  p.box(0x767d91,6.4,2.1,-38,11.56,.32,11.36)
  p.box(steel,6.4,2.41,-38,12,.37,11.8)
  for(let i=0;i<8;i++){
    p.box(mist,1.23+i*1.47,2.45,-32.05,.93,.146,.14)
    p.box(0x415475,1.55+i*1.39,.89,-32.52,.31,1.82,.34)
  }
  p.finish()
}
export function harbor(scene){
  dusk(scene);district(scene)
  deck(scene)
  const water=ocean(scene),ships=evacuation(scene)
  let rain
  return run=>{
    water(run.time);ships(run)
    if(!rain&&(run.wait||run.wave))rain=sporeRain(scene)
    rain?.(run)
  }
}
