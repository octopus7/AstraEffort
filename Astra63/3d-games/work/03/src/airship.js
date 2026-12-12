import {sin,cos,clamp,TAU,dist,islands,pads,trace,respawn,setCourse,nightReady,newRun,localCount} from './game.js'
import {camera} from './draw.js'
import {traveler} from './actors.js'
import {chick} from './friends.js'
import {turtle} from './turtles.js'
import {fox} from './grove.js'
import {whale} from './whales.js'

const count=mask=>mask.toString(2).replaceAll('0','').length
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const mix=(a,b,k)=>a+(b-a)*k
// None of the stops sits on a pickup, bud, wind pad or castle trigger.
// Use familiar arrival checkpoints for reloads and falls, just as when walking.
const stops=[
  [0,'Pebble',-6.19,26.32,-1.05,4,'hops',s=>s.shells],
  [0,'Cloudwhales',5.02,24.48,.77,4,'bells',s=>count(s.bells)],
  [1,'Frog Chorus',-3.285,7.57,.51,3,'verses',s=>s.verse],
  [2,'Pip',-16.19,.87,-.46,7,'coins',s=>localCount(s,2)],
  [2,'Blossom Fox',-18.6,4.4,-.97,3,'blooms',s=>count(s.blooms)],
  [3,'Sunny',16.1,.51,.62,7,'coins',s=>localCount(s,3)],
  [3,'Star Kite',17.31,-.23,.91,5,'stars',s=>count(s.stars)],
  [4,'Castle Gate',1.09,-17.45,-.19,3,'crystals',s=>s.found.size],
  [4,'Lantern Night',4.25,-17.45,-.42,4,'stamps',()=>4]
]
export const passengers=s=>s.friends.length+Number(s.blooms===7)+Number(s.shells===4)+Number(s.bells===15)
export const canBoard=s=>s.ground&&!s.flight&&!s.rescue&&!s.won&&(!s.call||s.call.done)
export function voyages(s){
  return stops.slice(0,nightReady(s)?9:8).map(([id,name,x,z,yaw,total,unit,progress])=>{
    const island=islands[id],n=progress(s)
    return {id,name,x,z,y:island.y,yaw,total,n,unit}
  })
}
export function arrive(s,stop){
  const i=stop.id
  let at=i?null:newRun().checkpoint
  if(i)for(const p of pads)if(p.to===i){
    const q=trace(p,1)
    if(!at||dist(q,stop)<dist(at,stop))at={...q,yaw:p.yaw}
  }
  s.island=i;s.checkpoint=at
  setCourse(s,null);respawn(s)
  const {x,y,z,yaw}=stop
  Object.assign(s,{x,y,z,yaw,face:yaw,meetUntil:0,run:0,gateHint:false,turnTo:yaw})
  if(stop.n<stop.total){
    if(stop.unit==='coins')setCourse(s,i)
    if(stop.unit==='blooms')setCourse(s,i,null,true)
  }
  for(const f of s.friends){
    f.x=x+1.5*f.bird.side*cos(yaw);f.z=z+1.5*f.bird.side*sin(yaw);f.y=y+1.83;f.yaw=yaw
  }
}
export const duration=4.34
// Slow the descent only after the last possible call. The whole formation
// has time to sail past, then approach the landing at the normal speed.
export function voyagePhase(r,time){
  if(r.depart==null)return 0
  const elapsed=time-r.depart
  const coast=r.rally==null?0:1.34*smooth((elapsed-.707*duration)/(.193*duration+1.34))
  return (elapsed-coast)/duration
}
export function invite(s,r,time){
  const u=(time-r.depart)/duration
  return r.depart!=null&&r.rally==null&&u>=.22&&u<.701&&passengers(s)>0
}
export function manifest(s){
  const list=voyages(s)
  return {list,index:Math.max(0,list.findIndex(p=>p.n<p.total)),depart:null}
}
export function course(r,step,time=0){
  if(r.depart!=null)return
  r.index=(r.index+step+r.list.length)%r.list.length
  r.pick=time
}
const goals=['Guide Pebble','Ride the calf','Echo the song','Wake Pip','Find pink buds','Wake Sunny','Steer the kite','Open the gate','Light lanterns']
export function shipHud(s,r,root){
  const p=r.list[r.index],aboard=passengers(s),flying=r.depart!=null
  const show=(selector,name)=>root.querySelector(selector).textContent=name
  show('header span','Skyship  ·  '+aboard+' / 5 friends')
  show('h2',islands[p.id].name)
  show('#sing span',r.ask?'Fly together':'Fly to '+p.name)
  const tip=p.n===p.total?(r.index===8?'Light lanterns':p.name):goals[r.index]
  show('#steer',flying?(r.rally!=null?'Together  ·  ':'Flying to ')+p.name:tip+'  ·  '+p.n+' / '+p.total+' '+p.unit)
  show('#leave',flying?'Cancel':'Back')
  root.querySelector('#voyage').hidden=flying
  root.querySelector('#sing').hidden=flying&&!r.ask
  root.querySelector('#steer').hidden=!!r.ask
  root.classList.toggle('sailing',flying)
}
const gold=0xffbf32,sun=0xffe479,ivory=0xfff5c7,scarlet=0xef3933,ruby=0xb52035,navy=0x0d4669,azure=0x2988be
// A ribbed balloon and a little wooden gondola. The small free-roaming
// ship uses the same silhouette as the one carrying the party.
function hull(m,t,near){
  const b=m.box.bind(m)
  b(0,-.22,0,5.95,.401,2.86,0x90441f)
  b(0,-.514,0,5.51,.296,2.55,navy)
  b(0,-.754,0,4.86,.255,2.29,azure)
  b(0,-.901,0,4.44,.104,2.22,gold)
  b(0,-.077,0,6.16,.165,3.08,gold)
  b(0,-.036,0,6.12,.13,3,0xe89741)
  for(let d of [-1,1]){
    b(d*3.075,-.13,0,.57,.68,2.43,ruby)
    b(d*3.08,.225,0,.574,.1,2.54,sun)
    b(d*3.33,-.13,0,.555,.394,1.82,navy)
    for(let j=0;j<3;j++)b(d*(3.58+j*.37),-.22+.247*j,-.17,.95,.247,1.14-j*.201,j===1?gold:ivory,0,d*.285)
    b(d*2.46,2.196,.72,.077,4.52,.08,0x783726,0,d*.14)
    b(d*2.55,2.23,-1.18,.095,4.52,.08,0x783726,0,d*.124)
    for(const z of [-1.15,.71]){
      b(d*2.784,.463,z,.178,1.04,.186,navy)
      b(d*2.784,.963,z,.241,.17,.241,gold)
      b(d*2.784,1.18,z,.176,.291,.176,ivory,0,.13,0,1)
      b(d*2.784,1.377,z,.164,.144,.155,scarlet,0,.785)
    }
    b(d*2.785,.71,-.27,.143,.151,2.15,0xf79929)
    b(d*3.062,-.109,1.29,.62,.626,.38,navy,0,.785)
    const angle=t*9.61+d
    for(let j=0;j<3;j++){
      const a=j*TAU/3+angle
      b(d*3.062+cos(a)*.514,-.109+sin(a)*.514,1.53,.813,.169,.104,ivory,0,a)
      b(d*3.062+cos(a)*.846,-.109+sin(a)*.846,1.54,.168,.18,.11,scarlet,0,a)
    }
    b(d*3.062,-.109,1.61,.305,.298,.234,gold,0,angle)
  }
  if(near){
    for(let j=-4;j<5;j++)b(.651*j,.037,0,.642,.037,2.864,j%2?0xffbe63:0xffd388)
    b(0,.067,.071,2.328,.047,2.62,navy)
    for(let d of [-1,1]){
      b(d*.945,.094,.08,.091,.021,2.62,gold)
      for(let j=1;j<6;j++)b(d*(.33+.414*j),-.266,1.435,.067,.069,.045,gold)
    }
    for(let j=-3;j<=3;j++){
      const x=j*.762
      b(x,.297,-1.29,.121,.559,.15,0x884431)
      b(x,.582,-1.29,.146,.131,.156,sun)
      if(j){
        b(x,-.506,1.304,.323,.329,.096,gold,0,.785)
        b(x,-.502,1.378,.239,.239,.062,navy,0,.785)
        b(x-.021,-.453,1.421,.082,.097,.051,0x7be9ff)
      }
    }
    b(0,.453,-1.292,5.73,.125,.13,0xffc051)
  }
  for(const k of [1,.756,.476])b(0,-.43,1.55-.19*k,.74*k,.74*k,.233,k===1?gold:k>.5?navy:0x69f6ff,0,.785,0,1)
  b(0,3.84,0,3.24,.38,2.87,navy)
  b(0,3.59,0,3.42,.142,2.98,gold)
  b(0,4.165,0,4.57,.32,3.51,scarlet)
  for(let j=-4;j<=4;j++){
    const k=Math.sqrt(1-(j/4.94)**2)
    const c=j%2?ivory:scarlet
    b(.82*j,7.49,0,.848,4.17*k,5.96*k,c)
    b(.82*j,7.49,0,.84,5.66*k,4.35*k,c)
    b(.82*j,7.49,0,.836,6.59*k,2.31*k,c)
    b(.82*j,7.31,0,.859,.383,6.16*k,navy)
    b(.82*j,7.61,0,.855,.173,6.1*k,gold)
    if(!(j%2))b(.82*j,7.251,3.1*k,.584,.578,.131,sun,0,.785)
  }
  b(0,10.88,0,1.81,.278,1.463,gold)
  b(0,11.59,0,.106,1.43,.123,navy)
  for(let j=0;j<6;j++)b(.18+.28*j,12.042-.045*j,.153*sin(t*5-j),.291,.82-.106*j,.091,scarlet)
}
export function distantShip(m,s,t,cam){
  const a=s.elapsed*.13,x=12.73+4.1*sin(a),y=9.56+.504*sin(a*3),z=-14.92+3.35*cos(a)
  const p=cam.project(x,y+2.6,z)
  if(p.depth<-4||p.depth>4&&((Math.abs(p.x-.5)-.5)*p.depth>2*cam.lens[0]||(Math.abs(p.y-.5)-.5)*p.depth>2*cam.lens[1]))return
  m.frame(x,y,z,-.412+.15*cos(a),.466)
  hull(m,t,false)
}

// Pull out from the party to the whole balloon, then follow the traveler
// off the prow. Only arrival changes the playable world or its checkpoint.
export function deck(m,s,w,aspect){
  const r=w.ship,p=r.list[r.index],t=w.time,u=voyagePhase(r,t)
  const lift=smooth(u/.32),cross=smooth((u-.095)/.58),drop=smooth((u-.62)/.38)
  const turn=smooth((u-.55)/.35),step=smooth((u-.58)/.14)
  const hx=mix(8.2,p.x,cross),hz=mix(12,p.z,cross)
  const x=hx+11*drop,y=5.8+.135*sin(t*2.25)+6.8*lift+9*drop,z=hz-4.2*step
  m.frame(x,y,z);hull(m,t,true)
  // Lift away from the gondola, fan out beside the glider and peel away
  // above the landing. The birds finish in their regular walking slots.
  const hy=mix(y+.099-9*drop,p.y,drop)+.53*sin(step*Math.PI)
  const yaw=p.yaw*turn+.36*sin(cross*Math.PI),c=cos(yaw),a=sin(yaw)
  const join=r.rally==null?0:smooth((u-.558)/.19)*smooth((t-r.rally)/.372)
  const leave=smooth((u-.858)/.142),flee=leave*join
  const wideScreen=smooth((aspect-1.03)/.73),liftOff=sin(join*Math.PI)
  function escort(dx,dy,dz,right,up,depth,angle,shade){
    const px=mix(x+dx,hx+c*right-a*depth,join)
    const py=mix(y+dy,hy+up,join)+liftOff*.79
    const pz=mix(z+dz,hz+c*depth+a*right,join)
    if(join>0){
      m.frame(px,py,pz,yaw)
      for(let i=0;i<12;i++){
        const q=(i/12+t*1.26)%1,k=(1-q)*join*(1-leave)
        const s=.136*k,v=i*2.4,dx=q*.59*sin(v),dy=q*2.51+.31,dz=.08+q*.43*cos(v)
        m.box(dx,dy,dz,s,s*2.01,s,i%3?shade:ivory,0,v+t,0,1)
        if(i%3===0)m.box(dx,dy,dz,s*2.82,s*.61,s,0xffcf3d,0,v+t,0,1)
      }
    }
    return {x:px,y:py,z:pz,yaw:angle+yaw*join,age:4}
  }
  const cheer=sin(Math.PI*clamp((t-(r.pick||0))/.92,0,1))**2
  for(const {bird} of s.friends){
    const hop=bird.name===p.name?cheer:0,d=bird.side
    const f=escort(d*(1.62+.092*sin(t*2.7)),2.02+.065*cos(t*3)+.49*hop,-.21+.34*hop,
      d*mix(3.01+1.24*wideScreen+.088*sin(6*t),aspect<.78?1.23:1.5,leave),
      mix(.657+.39*wideScreen,1.78,leave),.176,d*(.28+.22*hop),bird.plume)
    chick(m,bird,t+d*.31,f,1+.19*join*(1-leave))
  }
  if(s.blooms===7){
    const f=escort(-1.26,.07+.261*cheer*Number(r.index===4),.554,
      -2.43-.59*wideScreen-6*flee,2.48+.067*sin(t*6)+5*flee,.49,-.27,0xff69ac)
    // A spinning flower carries the grove spirit.
    if(join>0){
      m.frame(f.x,f.y,f.z,t*1.7,join)
      for(let i=0;i<8;i++){
        const q=TAU*i/8
        m.box(.49*cos(q),-.05+.063*cos(4*t+i),.49*sin(q),.69,.146,.422,i%2?0xff5988:0xff9ecc,q,.23)
      }
      m.box(0,-.02,0,.835,.135,.835,sun)
    }
    fox(m,{fox:{...f,side:-1,born:-6,hop:-8},run:0,elapsed:t,yaw:0},t,.75)
  }
  if(s.shells===4){
    const hop=r.index===0?cheer:0
    const f=escort(1.245,.74+.057*sin(t*4)+.23*hop,.245,2.34+.47*wideScreen+6*flee,
      3.476+.126*sin(t*4)+5*flee,.48,.24,0x63f6bf)
    m.frame(f.x,f.y,f.z,f.yaw,.348+.056*join)
    turtle(m,0,t+join*.83,Math.max(hop,.413*join))
  }
  if(s.bells===15){
    const greet=r.index===1?cheer:0
    const f=escort(.48*sin(t*1.23)+.41,2.97+.081*sin(t*2.09),-2.94+.46*greet,
      .158+.191*sin(t*3)+3*flee,3.93+.08*sin(t*4)+7*flee,.11,.37+.53*greet,0x41e7ff)
    m.frame(f.x,f.y,f.z,f.yaw,.278)
    whale(m,t,true,true,.079*sin(t*2.36)+.16*greet+.36*flee)
  }
  traveler(m,hx,hy,hz,mix(Math.PI+.114*sin(t),p.yaw,step),t,{
    blue:s.blue,taken:s.taken,rings:s.rings,ground:!step,glide:step>.45,run:0,
    portrait:true,lift:step?null:.63+.31*sin(t*4),
    flight:step?{duration:1}:null,flightTime:clamp((u-.613)/.387,0,1)
  },1.06)
  const wide=lift*(1-turn),d=6.66+13.62*wide+1.36*turn
  const pitch=.157+.055*lift+.107*turn
  const land=smooth((u-.891)/.109)
  const zoom=mix(mix(Math.max(.42,.556/aspect),Math.max(.455,.34/aspect),wide),aspect<.95?.68:.57,land)
  const cam=camera(hx-sin(yaw)*d,hy+1.1+wide*4.26+Math.tan(pitch)*d+.75*join*(1-leave),
    hz+cos(yaw)*d,yaw,pitch,2*Math.atan(zoom),aspect)
  cam.fill=.57*(1-drop)
  if(drop>.27)cam.focus=[hx,hy,hz,1]
  return cam
}
