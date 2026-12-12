import {sin,cos,TAU,dist,heading,clamp} from './game.js'
import {camera} from './draw.js'
import {traveler} from './actors.js'

// The first point sits on the apple orchard cliff, just west of the two coins.
const coast=[[-6.7,.03,26.05],[-11.1,.52,25.78],[-17.12,1.31,25.63],[-21.55,1.92,24.38],[-28.33,2.52,23.92]]
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
export const atShell=s=>s.island===0&&s.ground&&!s.flight&&!s.rescue&&!s.follow&&!s.hunt&&!s.windRoute&&s.course==null&&
  Math.hypot(s.x+5.84,s.z-26.19)<2.19
export function shellPos(i,t){
  const [x,y,z]=coast[i],a=1.68*t+i*4.5,k=i===4?.46:i?1:0
  return {x:x+k*.237*sin(a*.72),y:y+k*.22*sin(a),z:z+k*.22*cos(a)}
}
// Walking off a cliff still triggers the ordinary rescue. Only an actual
// downward crossing of the first moving shell counts as a shortcut.
export function alight(s,oldY,dt){
  if(s.island||s.x>-9.6||s.ground||s.vy>=0||s.flight||s.rescue||s.hunt||s.windRoute||s.course!=null)return false
  const p=shellPos(1,s.elapsed)
  if(dist(p,s)>1.21||oldY<shellPos(1,s.elapsed-dt).y||s.y>p.y)return false
  // Leave the free-walking traveler at a safe spot for Back and Esc.
  Object.assign(s,shellPos(0,0),{ground:true,glide:false,vx:0,vy:0,vz:0,run:0,call:null,
    jumpBuffer:0,autoTurn:0,follow:null,leap:null})
  s.y=0
  s.shells=Math.max(1,s.shells)
  return true
}
export function trailStart(count=0,time=0){
  return {time,index:count%4,hold:null,flight:null,land:-5,miss:-5}
}
// Use the predicted position of the moving shell at touchdown for both
// the dotted arc and the test. The charge sweeps back if a player waits.
export function aim(r){
  const n=r.index,dt=r.hold==null?0:r.time-r.hold
  const from=shellPos(n,r.time),to=shellPos(n+1,r.time+.86)
  const d=dist(from,to),length=1.57+4.52*(1.54-Math.abs(dt%3.08-1.54))
  const miss=length-d
  const good=Math.abs(miss)<(n===3?1.42:1.13)
  return {from,to,length,miss,good,a:heading(from,to),high:1.31+length*.218}
}
export function charge(r,id){
  if(r.flight||r.hold!=null||r.index===4)return false
  r.hold=r.time;r.input=id
  return true
}
export function springOff(r,id,cancel=false){
  if(r.hold==null||id!==r.input)return false
  if(!cancel)r.flight={...aim(r),at:r.time}
  r.hold=null;r.input=null
  return !cancel
}
export function drift(r,dt){
  r.time+=dt
  const f=r.flight
  if(!f)return
  const age=r.time-f.at
  if(f.good&&age>=.86){
    r.flight=null;r.land=r.time
    r.index++
    return r.index
  }
  if(!f.good&&age>=1.52){
    r.flight=null;r.miss=r.time;r.short=f.miss<0
  }
}
export function turtleHud(r){
  const header=document.querySelector('#watch header span'),title=document.querySelector('#watch h2')
  const button=document.getElementById('sing'),label=button.firstElementChild
  const done=r.index===4,held=r.hold!=null,a=held&&aim(r)
  const status=done?'Pebble joins your flights!':'Bring Pebble home  ·  '+r.index+' / 4'
  const name=done?'Home at last!':'Turtle Trail'
  const prompt=done?'Back to the island':r.flight?r.flight.good?'Soaring!':'Gliding back':
    held?a.good?'Release!':a.miss<0?'Keep holding':'Too far · Hold':
    r.time-r.miss<1.5?r.short?'Hold longer':'Release sooner':'Hold to aim'
  if(header.textContent!==status)header.textContent=status
  if(title.textContent!==name)title.textContent=name
  if(label.textContent!==prompt)label.textContent=prompt
  button.classList.toggle('calling',done||!!a.good)
}

const butter=0xffeba5,snow=0xfffce5,black=0x11273b,green=0x18ce9c,deep=0x057b88
const enamel=[0x36e5b0,0xff8050,0x32bdf5,0xff70a6,0x51c845]
const shade=[0x027c7d,0xc24338,0x244eae,0x963570,0x128164]
export function turtle(m,i,t,love=0){
  const b=m.box.bind(m),c=enamel[i],d=shade[i]
  const head=-.77+.084*sin(t*2.4)+love*.61
  const blink=t%4.57<.102
  // A stepped shell with warm ivory rim and individual scutes.
  b(0,-.91,0,2.31,.62,2.49,0xf6aa55)
  b(0,-1.16,0,1.91,.29,2.13,butter)
  for(const side of [-1,1]){
    const wave=.63*sin(3.7*t)+.16
    for(const fore of [-1,1]){
      const a=fore>0?wave:-.32-.34*sin(4*t-.7)
      for(let j=0;j<3;j++){
        const r=j*.465+1.085,y=-.93+(r-.75)*sin(a)
        const w=fore>0?1:.838
        b(side*(.78+(r-.78)*cos(a))*w,y,fore*.83-j*.239,.664*w,.28,.72-j*.067,j===2?0x69efb7:j?green:deep,
          side*.28,side*a)
        if(fore>0)b(side*(.78+(r-.78)*cos(a))*w,y+.132,.84-j*.239,.165,.075,.194,0xafffc5,side*.28,side*a)
      }
    }
  }
  b(0,-.686,0,2.85,.185,2.21,butter)
  b(0,-.68,0,2.36,.202,2.79,snow)
  b(0,-.496,0,2.66,.29,2.22,d)
  b(0,-.47,0,2.18,.3,2.64,d)
  b(0,-.329,0,2.13,.261,2.11,d)
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
    const edge=Math.abs(x)+Math.abs(z),h=edge*.071
    b(x*.704,-.121-h,z*.708,.662,.243,.665,c)
    if(edge===1)b(x*.713,.003-h,z*.704,.267,.031,.267,butter,.785)
    if(!edge&&i!==4){
      b(0,.005,0,.43,.018,.43,d,.785)
      b(0,.015,0,.26,.02,.26,snow,.785)
    }
  }
  for(const side of [-1,1]){
    for(let j=-1;j<2;j++){
      b(side*1.203,-.431,.72*j,.261,.24,.635,c)
      b(.72*j,-.431,side*1.201,.634,.241,.268,c)
    }
    b(.739*side,-.86,1.255,.31,.13,.05,snow)
  }
  // The neck rises out of the front of the shell to greet the hatchling.
  b(0,-.92+love*.29,1.23,.947,.576+love*.31,.891,deep)
  b(0,head,1.61,1.448,.918,1.085,green)
  b(0,head+.435,1.58,1.221,.264,.88,0x49e4a6)
  b(0,head-.22,1.66,1.242,.478,1.138,0xffedb7)
  b(0,head-.1,2.093,.89,.308,.314,0x81f5bc)
  b(0,head-.22,2.265,.185,.043,.04,black)
  for(const side of [-1,1]){
    b(side*.15,head-.178,2.263,.137,.042,.042,black,0,side*.58)
    b(.113*side,head+.002,2.257,.05,.055,.028,deep)
    b(.471*side,head+.102,2.17,.194,blink?.047:.263,.078,black,0,blink?side*.36:0)
    if(!blink)b(.474*side-.034,head+.165,2.218,.082,.086,.026,snow,0,0,0,1)
    b(.591*side,head-.082,2.163,.183,.085,.049,0xff8f73)
    b(.694*side,head+.259,1.83,.117,.133,.15,0xa5ffc0,0,side*.36)
    b(.734*side,head+.04,1.405,.321,.153,.378,deep,0,side*.49)
    b(.263*side,head+.542,1.76,.32,.126,.133,0x9cffad,0,side*.21)
  }
  if(!i||i===4){
    for(let j=0;j<5;j++){
      const a=j*TAU/5
      b(.204*sin(a),head+.63+.182*cos(a),1.97,.222,.216,.139,0xff6383,0,-a)
    }
    b(0,head+.63,2.067,.219,.212,.134,0xffc417)
  }
}
function garden(m,t){
  const b=m.box.bind(m)
  // A tiny orchard growing on the elder's shell.
  b(-.6,.405,-.71,.205,1.189,.232,0x7d422b)
  for(const side of [-1,1])b(-.6+.191*side,.765,-.71,.132,.67,.145,0xa06031,0,-side*.69)
  for(let j=0;j<7;j++){
    const a=j*2.427,x=-.6+.49*cos(a),z=-.71+.35*sin(a),y=1.15+.23*sin(j*1.9)
    b(x,y,z,.803,.533,.745,[0xff7d9c,0xffabc3,0xf0558e][j%3])
    b(x,y+.243,z,.67,.233,.62,0xffb8c6)
    if(j%2)b(x,y-.248,z+.32,.142,.167,.154,0xffac10)
    if(j%3){
      for(const d of [-1,1])b(x,y+.052,z+.391,.24,.072,.042,snow,0,.785*d)
      b(x,y+.055,z+.423,.081,.081,.043,0xffcf23)
    }
  }
  b(-.6,1.604,-.71,.82,.419,.727,0xffacc4)
  b(-.56,1.85,-.69,.63,.122,.526,0xffdae0)
  for(let j=0;j<20;j++){
    const a=TAU*j/20
    b(.92*cos(a),-.124,.9*sin(a),.295,.258,.25,j%2?0x8bdb26:0x4ca940)
    if(j%3)b(.92*cos(a),.037,.9*sin(a),.124,.127,.121,j%2?0xffc920:snow)
  }
  for(let j=0;j<32;j++){
    const p=(t*.43+j*.565)%1
    b(-.59-.74*sin(j*46+p*3)+1.82*p,1.62-1.86*p,-.31+sin(j*4.2+p),.069,.039,.074,j%2?snow:0xff749e,t+j,t*3)
  }
}

function flotilla(m,t,n,land,cam){
  for(let j=1;j<5;j++){
    const p=shellPos(j,t),elder=j===4
    const k=elder?1.86:1
    if(cam){
      const v=cam.project(p.x,p.y,p.z)
      const h=(v.x-.5)*v.depth,vh=(v.y-.5)*v.depth
      if(v.depth<-3*k||Math.abs(h)>v.depth*.5+2.35*k*cam.lens[0]||Math.abs(vh)>v.depth*.5+2.35*k*cam.lens[1])continue
    }
    m.frame(p.x,p.y,p.z,elder?-.39:-.16+.12*sin(j+t),k)
    turtle(m,j,t+j,elder&&n===4?ease((t-land)*1.2):0)
    if(elder)garden(m,t)
  }
}
export function shellShore(m,s,t,cam){
  if(!s.rescue)flotilla(m,s.elapsed,0,-5,cam)
  if(s.island===0&&!s.flight&&!s.rescue){
    const move=ease((-s.x-1.04)/3.71),x=-2.75-3.96*move
    const y=1.47+.158*sin(3*t)+.59*move,z=24.27+.69*move
    m.frame(x,y,z,-.51-.63*move+.13*cos(2*t),.443)
    turtle(m,0,t)
    if(!s.shells)for(let j=0;j<3;j++){
      const u=(t*.61+j*.33)%1,k=sin(Math.PI*u)*.17
      m.box(.04+.86*cos(j*2.5),.28+u*1.122,0,k,k*1.61,k,0xffe341,0,.195,0,1)
    }
  }else if(s.shells===4&&s.flight&&s.glide){
    // Pebble swims just above the inner wing, clear of the outside birds.
    const phase=s.flightTime/s.flight.duration
    const k=ease((phase-.15)*8)*ease((1-phase)*7),d=(s.narrow?.97:1.57)*k
    const c=cos(s.yaw),a=sin(s.yaw)
    m.frame(s.x+c*d-a*.23,s.y+1.86+k*(1.24+.13*sin(t*7)),s.z+a*d+c*.23,s.yaw+.48+.22*sin(t*4),.318*k)
    turtle(m,0,t*2.42)
  }
}
function point(a,b,k,h=0){
  return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k+4*k*(1-k)*h,z:a.z+(b.z-a.z)*k}
}
function guide(m,r){
  const a=aim(r),charging=r.hold!=null
  const p=a.to,c=a.good?0xffd200:charging?0xff7548:0x23fdef
  const land=point(a.from,p,a.length/dist(a.from,p))
  m.frame(p.x,p.y+.125,p.z)
  for(let j=0;j<16;j++){
    const q=j*TAU/16+.74*r.time
    m.box(.81*cos(q),0,.81*sin(q),.292,.138,.135,j%2?c:snow,q+Math.PI/2,0,0,1)
  }
  if(!charging){
    const h=1+.138*sin(r.time*5)
    for(const j of [-1,1])m.box(.171*j,h,0,.535,.167,.142,0xffd532,0,.72*j,0,1)
    return
  }
  m.frame()
  for(let j=1;j<20;j++){
    const k=(j+r.time*4%1)/20,v=point(a.from,land,k,a.high),size=.119+k*.051
    m.box(v.x,v.y+.199,v.z,size,size,size,j%2?snow:c,r.time,.785,0,1)
  }
  for(let j=0;j<2;j++)m.box(land.x,land.y+.304,land.z,.391,.391,.391,j?snow:c,0,j?.785:0,0,1)
}
function celebrate(m,t){
  for(const d of [-1,1])m.box(.165*d,.234,0,.332,.312,.157,0xff344e,0,0,0,1)
  m.box(0,.059,0,.488,.488,.16,0xff344e,0,.785,0,1)
  m.box(-.153,.256,.098,.11,.123,.039,snow,0,0,0,1)
  for(let j=0;j<18;j++){
    const a=j*2.4+.65*t,h=.5+((t*.78+j*.47)%1)*.98,k=.148*(1.56-h)
    m.box(cos(a)*h,sin(a)*h,0,k,k*1.9,k,j%3?0xffc400:snow,a,a,0,1)
  }
}
export function crossingView(m,s,r,aspect){
  const t=r.time,n=r.index,f=r.flight,done=n===4,since=t-r.land
  const wide=ease((aspect-.94)/.52),yawCam=-.59+.41*wide
  const a=shellPos(n,t),b=done?a:shellPos(n+1,t)
  const from=f?.from||a,to=f?.to||b
  const age=f?t-f.at:0,u=clamp(age/.86,0,1)
  const fly=f&&!f.good&&age>.49
  const direction=heading(from,to)
  const cheer=done?ease(since/1.27):0,held=r.hold==null?0:ease((t-r.hold)*3.9)
  let p=a
  if(f){
    const reach=f.good?1:f.length/dist(from,to)
    const end=point(from,to,reach)
    // Missed leaps open the glider and bank back to the same moving shell.
    const v=f.good?u:Math.min(.87,u)
    p=point(from,end,v,f.high)
    if(fly)p=point(p,a,ease((age-.49)/1.03),.32)
  }
  const hit=Math.max(0,1-3.84*since)*.172
  flotilla(m,t,n,r.land)
  if(!f&&!done)guide(m,r)
  if(!f){
    m.frame(p.x,p.y+.034,p.z)
    m.box(0,0,0,.656,.018,.479,0x314642,0,0,0,5)
    if(since<.53)for(let j=0;j<14;j++){
      const a=j*2.4,d=.24+since*2.32,w=.15*(1-since/.53)
      m.box(cos(a)*d,5*since*(.53-since),sin(a)*d,w,w*1.69,w,j%2?snow:butter,t,.785,0,1)
    }
  }
  const yaw=done?-2.81:fly?direction+ease((age-.49)*2)*Math.PI:direction*.37-1.89
  if(f?.good){
    m.frame()
    for(let j=0;j<24;j++){
      const k=j/24,v=u-k*.43
      if(v<0)break
      const q=point(from,to,v,f.high),w=.125*(1-k)
      m.box(q.x,q.y+.41+.223*sin(j*2.41),q.z+.27*cos(j*3.82),w,w*1.48,w,j%3?0xffcc0e:snow,t,j,0,1)
    }
  }
  traveler(m,p.x-.46*cheer,p.y+.035,p.z+.172*cheer,yaw,t,{blue:s.blue,taken:s.taken,rings:s.rings,glide:fly,ground:!f,run:0,portrait:true,
    crouch:hit+.18*held,hands:done?.91+.09*sin(t*6):0,lift:f&&!fly?.71:undefined})
  const babyX=p.x+1.136+.074*sin(t*3.1),babyY=p.y+2.134+.114*sin(t*4.2)
  const child=point({x:babyX,y:babyY,z:p.z-.13},{x:a.x+.58,y:a.y+1.736+.141*sin(t*4.2),z:a.z+2.449},cheer,.78)
  m.frame(child.x,child.y,child.z,(-.43+.52*wide)*(1-cheer)+.448*cheer+.119*sin(t*3.6),.363+.103*cheer)
  turtle(m,0,t*1.55)
  if(cheer){
    m.frame(child.x+.12,child.y+.775+.135*sin(4*t),child.z,.38,.81*cheer)
    celebrate(m,t)
  }
  // Keep takeoff and landing in frame, then pan toward the next shell.
  const old=n?shellPos(n-1,t):a,mix=ease(since/.76)
  const anchor=point(point(old,a,.5),point(a,b,.5),mix)
  const over=f&&!f.good?ease(f.miss*.52)*sin(Math.PI*u):0
  anchor.x-=1.28*over
  const height=.94+.39*sin(u*Math.PI)+.88*over
  const distCam=13.1-1.32*wide
  const d=distCam+(10.92-distCam)*cheer
  const c=point({x:anchor.x,y:anchor.y+height,z:anchor.z},{x:a.x+.36,y:a.y+.63,z:a.z+1.49},cheer)
  const tilt=.211+.09*cheer,rot=yawCam+(.314-yawCam)*cheer
  const span=.46+.187*wide*(1-wide)
  const fov=2*Math.atan(Math.max(.41-.049*cheer,(span+(.321-span)*cheer)/aspect))
  const cam=camera(c.x-sin(rot)*d,c.y+d*Math.tan(tilt),c.z+cos(rot)*d,rot,tilt,fov,aspect)
  cam.fill=.73
  return cam
}
