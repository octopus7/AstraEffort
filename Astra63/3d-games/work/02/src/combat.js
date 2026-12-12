// Coordinates in metres. Positive Z points towards the player.
import {chargeTime,intercept} from './wisp.js'
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
export const missions = [
  { name:'Earth', zone:'Breakwater', brief:'The swarm has breached Earth. Hold the seawall until the last evac ship lifts off.', radio:'Hold the seawall. The last shuttle is still boarding!',
    end:'The shuttles are clear. A relay on the Moon is guiding the swarm straight to Earth.', waves:['ssssss','sshssshs'] },
  { name:'Moon', zone:'Tranquility Base', brief:'The swarm controls our lunar relay. Dodge the beam or use Pulse to break its lock. Clear the pad to reclaim it.', radio:'They have our relay. Move or pulse when it locks on!',
    end:'Relay reclaimed. We traced the signal to an ancient forest on Viridia.', waves:['hhssshs','sbhsshsb'] },
  { name:'Viridia', zone:'Ancient Rainforest', brief:'Raptors hunt beneath the roots. Dash out of the thorn circles. Each kill lights a seal on the living gate.', radio:'Each kill lights a seal. Watch the roots, Marine!',
    end:'The gate opens onto a world of living tissue. One mind commands the entire brood.', waves:['rssrrhss','hsrbrrshb'] },
  { name:'Hiveworld', zone:'The Living Core', brief:'Break the hive link. Stay clear of the queen’s three marked paths when she charges a volley.', radio:'The queen fires in threes. Dodge the amber trails.',
    end:'The hive link collapses. One last brood has already boarded the refugee colony.', waves:['shbrhrsr','qsshrsh'] },
  { name:'Colony', zone:'Haven Interior', brief:'Clear the shelter. Move into the green lane to slip through the Regent’s walls, or break them with Pulse.', radio:'Hold the shelter. The last shuttle is docked inside.',
    end:'Haven is quiet. The shelter doors open, and the first ship sets a course back to Earth.', waves:['rhbrsshs','brrhrshb','xshrsrh'] }
]
export const specs = {
  s:{name:'Skitter', hp:3, speed:3.1, size:1, y:1, radius:1.05, points:100, contact:14},
  r:{name:'Raptor', hp:2, speed:5.5, size:.8, y:.8, radius:.87, points:150, contact:12},
  b:{name:'Titan', hp:11, speed:2.35, size:1.56, y:1.52, radius:1.67, points:350, contact:26},
  h:{name:'Wisp', hp:4, speed:2.55, size:1.04, y:3.2, radius:1.12, points:200},
  q:{name:'Brood Queen', hp:49, speed:2.0, size:2.58, y:2.65, radius:3, points:1600},
  x:{name:'Hive Regent', hp:67, speed:2.35, size:2.58, y:2.65, radius:3, points:2400}
}
export const magSize = 28, pulseTime = 8, pulseRange = 16, dashTime = 1.85, waveDelay = 2.4
export const volleySpacing=2.38,volleyTime=.72
export const chainDuration=3,maxMultiplier=4
export const inLane=(x,wall)=>Math.abs(x-wall.x)<=wall.half
export const biteTime=.59
export const sporeTime=1.65
export const rootTime=1.65
export const inStrike=(p,s)=>Math.hypot(s.x-p.x,s.z-p.z)<s.radius
export const boostTime=.155,boostSpeed=27
// Project the marine onto the instant the moving wall reaches their row.
// Include the remaining charge, depth movement and either end of the deck.
export function gateCue(run){
  const w=run.sweep
  if(!w)return
  const p=run.player,boss=run.enemies.find(e=>e.kind==='x')
  const wind=w.speed?0:boss.warn,rate=w.rate
  const vz=p.boost?p.dz*boostSpeed:p.vz,vx=p.boost?p.dx*boostSpeed:p.vx
  const t=vz<rate?(p.z-w.z+wind*rate)/(rate-vz):Infinity
  const until=p.boost||Infinity
  const z=clamp(p.z+vz*Math.min(until,Math.max(wind,t)),-6,5.6)
  const time=wind+Math.max(0,z-w.z)/rate
  const x=clamp(p.x+vx*Math.min(until,time),-7.6,7.6)
  const inside=inLane(p.x,w),onTrack=inLane(x,w)
  const pulse=!!w.speed||Math.hypot(p.x-boss.x,p.z-boss.z)<=pulseRange
  return {time,x,inside,onTrack,pulse}
}
// A neutral dash normally goes toward the arena centre. If that landing
// remains inside a locked circle, try the opposite side, then depth.
function freeDash(p,s){
  const distance=boostTime*boostSpeed
  for(const [dx,dz] of [[p.dx,0],[-p.dx,0],[0,p.z>-.2?-1:1]]){
    const x=clamp(p.x+dx*distance,-7.6,7.6),z=clamp(p.z+dz*distance,-6,5.6)
    if(Math.hypot(s.x-x,s.z-z)>s.radius+.08){
      p.dx=dx;p.dz=dz
      return
    }
  }
}
export const inBite=(p,b)=>Math.abs(p.x-b.x)<b.half&&p.z>=b.z&&p.z<b.z+b.length
const walkSpeed=index=>index===1?6.8:5.8
function openingGrace(run){
  const p=run.player
  return !run.index&&!run.wave&&run.time<=3.6&&!run.shots&&!p.step&&p.hp===100&&p.dash<=0&&p.pulse<=0
}
// The earliest attack that covers our feet owns the cue. Test both
// landings against every locked bite, including ones we could step into.
export function meleeCue(run){
  const {player:p,enemies}=run
  let foe
  for(const e of enemies)if(e.bite&&inBite(p,e.bite)&&e.warn+.067>=p.immune&&(!foe||e.warn<foe.warn))foe=e
  if(!foe)return
  const cue={foe,action:'EVADE',dash:0,help:openingGrace(run)}
  if(run.sweep||run.spores||run.strikes.length||enemies.some(e=>e.boss))return cue
  if(p.boost){cue.action='DASHING';return cue}
  const home=p.x>0?-1:1
  function open(dir,dash){
    for(const e of enemies){
      const b=e.bite
      if(!b||p.z<b.z||p.z>=b.z+b.length)continue
      const distance=dash?boostSpeed*boostTime:walkSpeed(run.index)*e.warn
      const x=clamp(p.x+dir*distance,-7.6,7.6)
      // Account for a walk continuing until the next animation frame.
      const end=dash?x:clamp(x+dir*walkSpeed(run.index)*.067,-7.6,7.6)
      if(Math.min(x,end)<b.x+b.half+.06&&Math.max(x,end)>b.x-b.half-.06)return false
    }
    return true
  }
  if(p.dash<=0)cue.dash=open(home,true)?home:open(-home,true)?-home:0
  if(cue.dash)cue.action=cue.dash<0?'<< DASH LEFT':'DASH RIGHT >>'
  else if(p.pulse<=0)cue.action='PULSE NOW'
  else{
    const dir=Math.sign(p.vx)||home
    const walk=open(dir,false)?dir:open(-dir,false)?-dir:0
    if(walk)cue.action=walk<0?'<< MOVE LEFT':'MOVE RIGHT >>'
  }
  return cue
}
// Only the first unattended warning on Earth gives extra time to read the controls.
export function frameStep(run,input,dt){
  if(!openingGrace(run)||input.x||input.z||input.shoot||input.dash||input.pulse)return dt
  return run.enemies.some(e=>e.bite)?dt/3:dt
}
const bossDelay=e=>e.hp<e.full*.5?.74:1.28
export class Run {
  constructor(index, emit = ()=>{}) {
    this.index=index
    this.mission=missions[index]
    this.emit=emit
    this.enemies=[]
    this.orbs=[]
    this.sweep=null
    this.strikes=[]
    this.strikeTimer=4.7
    this.time=0
    this.score=this.kills=this.hits=this.shots=this.serial=this.streak=this.longest=this.combo=0
    this.total=this.mission.waves.join('').length
    this.player={x:0,z:3,y:1.12,hp:100,ammo:magSize,fire:0,reload:0,pulse:0,dash:0,immune:0,dx:0,dz:0,vx:0,vz:0,boost:0,step:0}
    this.outcome=''
    this.fovSlope=1
    this.startWave(0)
  }
  startWave(i) {
    this.wave=i
    this.wait=0
    if(!this.index&&i===1){this.sporeTimer=1.9;this.raids=0}
    if(this.index===1){this.strikeTimer=4.1;this.relayBurst=null}
    if(this.index===2)this.strikeTimer=i?7.2:11
    this.feed=this.mission.waves[i].split('')
    this.spawnTimer=1.45
    for(let j=0;j<Math.min(3,this.feed.length);j++) this.spawn(j)
    if(i){
      const restored=Math.min(100-this.player.hp,18)
      this.player.hp+=restored
      this.emit('wave',i+1,restored)
    }
  }
  spawn(initial=-1) {
    const id=this.serial++, kind=this.feed.shift(), spec=specs[kind]
    const boss=kind==='q'||kind==='x', air=kind==='h'
    const lane=initial>=0? [0,-1,1][initial] : [1,-.68,.3,-1,.86,-.4,.55,-.92][id%8]
    const x=boss?0:lane*(initial<0?7.9:5.4)
    const near=this.index===4&&kind==='r'?14.8:11.8
    const z=this.player.z-(initial<0?23+(id%4)*1.35:boss?19:[near,15.7,18.2][initial])
    this.enemies.push({...spec,x,z,id,kind,boss,air,base:x,full:spec.hp,hit:0,warn:0,stun:0,recovery:0,attack:1.6+id%3*.25,age:0})
  }
  ambush(s){
    for(const side of [-1,1]){
      this.spawn()
      const e=this.enemies[this.enemies.length-1]
      e.size=e.y=.95;e.radius=1.02
      e.hp=e.full=5
      e.z=Math.min(s.z-3.95,this.player.z-3.12)
      const reach=this.span(e)-1.4,mid=this.player.x+.68
      e.x=e.base=clamp(s.x,mid-reach,mid+reach)+side*1.4
      e.attack=.78;e.leap=true
      this.constrainEnemy(e)
    }
    this.spawnTimer=1.38+(this.serial%3)*.17
  }
  reload() {
    const p=this.player
    if(p.reload<=0 && p.ammo<magSize) {p.reload=1.18;this.emit('reload')}
  }
  get multiplier(){return clamp(this.streak,1,maxMultiplier)}
  damage(e,n,type) {
    if(e.hp<=0) return
    e.hit=.105
    e.hp-=n
    this.emit('hit',e,type)
    if(e.hp>0) return
    if(e.kind==='x')this.sweep=null
    this.streak++
    this.longest=Math.max(this.longest,this.streak)
    this.combo=chainDuration
    const earned=e.points*this.multiplier
    this.score+=earned
    this.kills++
    this.emit('kill',e,earned,type)
  }
  wound(n) {
    const p=this.player
    if(p.immune>0||p.hp<=0) return
    p.hp=Math.max(0,p.hp-n)
    p.immune=.61
    this.streak=this.combo=0
    this.emit('hurt',n)
  }
  orb(e,p,i=0){
    const dx=p.x-e.x,dz=p.z-e.z,dy=1.02-e.y
    const length=Math.hypot(dx,dy,dz),travel=length/((e.boss?10:8)+this.index*.46)
    // Place the charged sphere just outside the mouth, on the firing line.
    const front=e.air?.98/length:0
    return {x:e.x+dx*front,y:e.y+dy*front,z:e.z+dz*front,
      vx:(dx+volleySpacing*i)/travel,vy:dy/travel,vz:dz/travel,
      dmg:e.boss?18:12,age:0,queen:!!e.boss,flight:travel*(1-front)}
  }
  cast(e,dt) {
    if(e.kind==='x'){
      this.sweep.speed=this.sweep.rate
      this.sweep.wait=dt+e.warn
      e.lock=null
      this.emit('cast',e)
      return
    }
    if(e.air){
      // Only the part of this frame after the charge can advance the bolt.
      e.lock.bolt.wait=dt+e.warn
      this.orbs.push(e.lock.bolt)
    }else for(let i=-1;i<=1;i++)this.orbs.push(this.orb(e,e.lock,i))
    e.lock=null
    this.emit('cast',e)
  }
  moveEnemy(e,dt) {
    const p=this.player, t=this.time+e.id*17
    e.age+=dt
    e.hit=Math.max(0,e.hit-dt)
    e.stun-=dt
    if(e.repel>0){
      const before=e.repel
      e.repel=Math.max(0,before-dt)
      e.z-=1.55*(before**2-e.repel**2)/(.34**2)
    }
    if(e.air){
      e.hoverDelay=(e.hoverDelay||0)+(e.lock?dt:0)
      e.y=3.5+.72*Math.sin((t-e.hoverDelay)*2.2)
    }
    if(e.stun>0) return
    let dist=p.z-e.z
    const gap=e.boss?13:e.air?10:2.1+e.size
    const speed=e.speed*(1+this.index*.04)
    if(e.leap){
      const t=clamp(e.age/.58,0,1)
      e.lift=4.6*t*(1-t)
      e.y=e.size+e.lift
      e.z+=1.52*dt
      e.attack-=dt
      if(t===1)e.leap=false
      return
    }
    if(e.recovery>0){
      const before=e.recovery/.32
      e.recovery=Math.max(0,e.recovery-dt)
      e.z-=1.68*(before**2-(e.recovery/.32)**2)
      e.attack-=dt
    }else if(e.warn>0){
      e.warn-=dt
      if(e.warn<=0) {
        if(e.air||e.boss) this.cast(e,dt)
        else {
          if(inBite(p,e.bite))this.wound(e.contact)
          e.bite=null
          e.recovery=.32
          this.emit('lunge',e)
        }
        e.attack=e.boss?bossDelay(e):e.air?2.35:1.3
      }
    } else {
      const drift=e.boss?Math.sin(t*.93)*3.3:e.air? Math.cos(t*1.58)*2.6 +e.base*.45 : Math.sin(t*(e.kind==='r'?4:1.7))*.85
      const factor=e.boss||e.air?.2:clamp((dist-4)/17,0,.93)
      const goal=p.x*(1-factor)+e.base*factor+drift
      e.x+=clamp((goal-e.x)*2.2,-speed,speed)*dt
      e.z+=clamp((dist-gap)*2.1,-3.6,speed)*dt
      e.attack-=dt
      if(e.attack<=0 && !(e.kind==='x'&&this.sweep) && (e.boss||e.air?dist<20:dist<gap+.56&&Math.abs(p.x-e.x)<1.67*e.size)){
        e.warn=e.boss?volleyTime:e.air?chargeTime:biteTime
        if(e.contact)e.bite={x:e.x,z:e.z,half:1.58*e.size,length:gap+1.45}
        if(e.air)e.lock={x:p.x,z:p.z,fromX:e.x,fromZ:e.z,bolt:this.orb(e,p)}
        if(e.kind==='q')e.lock={x:p.x,z:p.z}
        // Lock the speed together with the opening. Crossing half health
        // during the wind-up must not bring the advertised impact forward.
        if(e.kind==='x'){
          const fast=e.hp<e.full*.5
          this.sweep=e.lock={x:p.x+(p.x<0?3.9:-3.9),z:e.z+1.9,half:fast?1.8:2.18,rate:fast?15.4:12.4,speed:0}
        }
        this.emit('warn',e)
      }
    }
  }
  span(e){
    return Math.max(1.65,(this.player.z-e.z+4.5)*this.fovSlope*.78-e.size*.74)
  }
  constrainEnemy(e){
    const p=this.player
    // Formation and camera constraints must not drag a committed attack with a dodge.
    if(e.bite){e.x=e.bite.x;e.z=e.bite.z;return}
    if(e.air&&e.lock){e.x=e.lock.fromX;e.z=e.lock.fromZ;return}
    const slack=e.recovery*16
    e.z=Math.min(e.z,p.z-(e.boss?6:e.air?4:1.84+e.size)+slack)
    // Keep the encounter in the forward hemisphere, including on narrow displays.
    const frame=this.span(e)+slack
    e.x=clamp(e.x,Math.max(-10.2,p.x-frame+.68),Math.min(10.2,p.x+frame+.68))
  }
  spread(dt){
    // Resolve each pair symmetrically. Large creatures hold their ground
    // while smaller runners flow to either side of them.
    for(const e of this.enemies)this.constrainEnemy(e)
    for(let pass=0;pass<2;pass++){
      for(let i=0;i<this.enemies.length;i++){
        const a=this.enemies[i]
        for(let j=i+1;j<this.enemies.length;j++){
          const b=this.enemies[j]
          if(a.air!==b.air)continue
          const dx=a.x-b.x,dz=a.z-b.z
          const length=Math.hypot(dx,dz*1.12)
          const range=(a.size+b.size)*(a.air?1.12:1.27)
          if(length>=range)continue
          const f=(range-length)*Math.min(1,dt*16)
          const nx=length>.001?dx/length:(a.id%2?1:-1)
          const nz=length>.001?dz/length:0
          const wa=(a.warn>0?.11:1)/(a.size*a.size)
          const wb=(b.warn>0?.11:1)/(b.size*b.size)
          const da=f*wa/(wa+wb),db=f-da
          a.x+=nx*da*1.26;a.z+=nz*da
          b.x-=nx*db*1.26;b.z-=nz*db
          this.constrainEnemy(a);this.constrainEnemy(b)
        }
      }
    }
  }
  tick(dt,input,target) {
    if(this.outcome) return
    const p=this.player
    this.time+=dt
    if(this.relayBurst&&(this.relayBurst.ttl-=dt)<=0)this.relayBurst=null
    if(!this.wait&&this.combo>0&&(this.combo-=dt)<1e-7)this.streak=this.combo=0
    p.fire-=dt
    p.pulse-=dt
    p.dash-=dt
    p.immune-=dt
    if(p.reload>0 && (p.reload-=dt)<=0) { p.ammo=magSize; this.emit('ready') }
    const len=Math.hypot(input.x,input.z), mul=1/Math.max(1,len)
    if(input.dash && p.dash<=0){
      const dodge=!len&&meleeCue(this)?.dash
      p.boost=boostTime
      p.dash=dashTime
      p.immune=.34
      p.dx=len?input.x/len:dodge||(p.x>(this.sweep?.x??0)?-1:1)
      p.dz=len?input.z/len:0
      if(!len&&this.sweep){
        const w=this.sweep
        // Brake just inside the far edge if the player already walked part
        // of the distance. The opposite side stays available for dodging.
        p.boost=Math.min(boostTime,(Math.abs(p.x-w.x)+w.half-.36)/boostSpeed)
      }
      if(!len&&this.strikes.length&&inStrike(p,this.strikes[0]))freeDash(p,this.strikes[0])
      this.emit('dash',p)
    }
    if(input.reload) this.reload()
    const speed=walkSpeed(this.index)
    // A dash can end partway through a frame, especially on a slow device.
    const burst=Math.min(dt,p.boost),walk=(dt-burst)*mul*speed
    p.boost-=burst
    const from=p.z,side=p.x
    p.x=clamp(p.x+p.dx*boostSpeed*burst+input.x*walk,-7.6,7.6)
    p.z=clamp(p.z+p.dz*boostSpeed*burst+input.z*walk,-6,5.6)
    p.vx=burst||!dt?0:(p.x-side)/dt
    p.vz=burst||!dt?0:(p.z-from)/dt
    p.step+=len*dt*10
    // A forward boost shoves through the melee line. Break only the attacks
    // we actually meet. Sidestepping leaves the original strike in place.
    if(burst>0&&p.dz<-.35&&p.z<from){
      // Check the swept contact interval, not just the final point. A long
      // frame on a phone can take a diagonal dash right past a narrow hit.
      const forward=-boostSpeed*p.dz,sideways=boostSpeed*p.dx
      for(const e of this.enemies){
        if(!e.contact||e.repel>0||e.leap||e.z>from)continue
        const reach=e.z+1.88+e.size
        if(reach<Math.max(-6,from-forward*burst))continue
        const x0=clamp(side+sideways*Math.max(0,(from-reach)/forward),-7.6,7.6)
        const x1=clamp(side+sideways*Math.min(burst,(from-e.z)/forward),-7.6,7.6)
        if(e.x<Math.min(x0,x1)-.78-e.size||e.x>Math.max(x0,x1)+.78+e.size)continue
        e.bite=null;e.warn=e.recovery=0
        e.repel=.34;e.stun=Math.max(e.stun,.53);e.attack=Math.max(e.attack,.52)
        this.emit('ram',e)
      }
    }
    if(input.pulse && p.pulse<=0) {
      p.pulse=pulseTime
      this.emit('pulse',p)
      this.orbs=[]
      if(this.spores){
        this.emit('dispersed',this.spores)
        this.spores=null
      }
      if(this.sweep?.speed>0){
        this.sweep=null
        this.emit('broken')
      }
      if(this.index===1&&this.strikes.length){
        this.strikes.length=0
        this.emit('jammed')
      }
      for (const e of this.enemies) {
        const dist=Math.hypot(e.x-p.x,e.z-p.z)
        if(dist>pulseRange) continue
        if(e.kind==='x'&&e.lock){
          this.sweep=null
          this.emit('broken')
        }
        this.damage(e,e.boss?8:5,'pulse')
        e.stun=.68
        if(e.lock&&e.boss)e.attack=bossDelay(e)
        e.warn=0
        e.bite=null
        e.lock=null
        e.recovery=0
        e.z-=e.boss?.4:2.65
      }
    }
    if(input.shoot && p.fire<=0 && p.reload<=0){
      p.ammo--
      p.fire=.112+Math.max(-dt,p.fire)
      this.shots++
      if(target?.hp>0) {
        this.hits++
        this.emit('fire',target)
        this.damage(target,1,'shot')
      } else this.emit('fire',null)
      if(!p.ammo) this.reload()
    }
    this.enemies=this.enemies.filter(e=>e.hp>0)
    for(const e of this.enemies) this.moveEnemy(e,dt)
    this.spread(dt)
    // Two lanes on the bridge teach lateral movement before the lunar relay.
    // Freeze the lane at warning time. A dash from either edge can escape.
    if(!this.index&&this.wave===1&&!this.wait){
      if(this.raids<2&&(this.sporeTimer-=dt)<=0&&(this.feed.length||this.enemies.length)){
        this.spores={x:p.x,half:2.1,z:p.z-4.9,t:sporeTime}
        this.sporeTimer=3.5
        this.raids++
        this.emit('warn')
      }else if(this.spores&&(this.spores.t-=dt)<=0){
        const s=this.spores,hit=inLane(p.x,s)&&p.immune<=0
        if(hit)this.wound(14)
        this.emit('landed',s,hit)
        this.spores=null
      }
    }
    if(this.sweep?.speed>0){
      const wall=this.sweep
      wall.z+=(dt-(wall.wait||0))*wall.speed
      wall.wait=0
      if(wall.z>=p.z){
        if(!inLane(p.x,wall))this.wound(18)
        else this.emit('safe')
        this.sweep=null
      }
    }
    const lunar=this.index===1,jungle=this.index===2,active=this.enemies.length||(lunar||jungle)&&this.feed.length
    if(this.index>=1 && !(this.index===4&&this.wave===2) && active && (this.strikeTimer-=dt)<=0){
      this.strikes.push({x:p.x,z:p.z,t:rootTime,radius:lunar?2.32:2.6})
      this.strikeTimer=lunar?6.6:this.index===2?7:this.index===3?5.6:4.7
      this.emit('warn')
    }
    this.strikes=this.strikes.filter(s=>{
      if(lunar&&!active)return false
      s.t-=dt
      if(s.t>0)return true
      if(lunar)this.relayBurst={x:s.x,z:s.z,ttl:.36}
      if(s.pack)this.ambush(s)
        if(inStrike(p,s))this.wound(lunar?18:23)
      this.emit('strike',s)
      return false
    })
    this.orbs=this.orbs.filter(o=>{
      const step=dt-(o.wait||0)
      o.wait=0
      if(intercept(p,o)<=step){this.wound(o.dmg);return false}
      o.age+=step
      o.x+=o.vx*step; o.y+=o.vy*step; o.z+=o.vz*step
      return o.z<p.z+3.2 && o.y>-.2 && o.age<6
    })
    if(this.feed.length && (this.spawnTimer-=dt)<=0 && this.enemies.length<7){
      // Keep both Raptors in the mission quota while they tunnel to the marker.
      if(jungle&&this.feed[0]==='r'&&this.feed[1]==='r'){
        if(this.enemies.length<=5){
          this.strikes.push({x:p.x,z:p.z,t:rootTime,radius:2.6,pack:true})
          this.spawnTimer=Infinity
          this.emit('warn')
        }
      }else{
        this.spawn()
        this.spawnTimer=(this.index===4?1.04:1.38)+(this.serial%3)*.17
      }
    }
    if(p.hp===0) this.outcome='lost'
    else if(!this.feed.length && !this.enemies.length){
      if(!this.wait){
        this.orbs=[]
        this.strikes=[]
        this.spores=null
        this.wait=waveDelay
        this.emit('clear')
      }
      this.wait-=dt
      if(this.wait<=0){
        if(this.wave+1===this.mission.waves.length) this.outcome='won'
        else this.startWave(this.wave+1)
      }
    }
  }
}
