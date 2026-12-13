import { Vector3 as V, Quaternion as Q, MathUtils as M, Euler } from 'three'
import { constrain, spawn, terrain } from './terrain.js'

export const dt = 1 / 120
export const thigh = .454, shin = .447, ankleHeight = .093
export const toe = .195, heel = -.09
export const forward = a => new V(Math.sin(a), 0, -Math.cos(a))
export const right = a => new V(Math.cos(a), 0, Math.sin(a))
export const heading = v => Math.atan2(v.x, -v.z)
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a))
const { sin, cos, PI, abs, exp, min, max, sqrt } = Math
const { clamp, lerp, smoothstep: ease } = M
const up = new V(0, 1, 0)
const yaw = a => new Q().setFromAxisAngle(up, -a)
const pitch = a => new Q().setFromAxisAngle(new V(1,0,0), a)
const follow = (x,target,rate,h) => lerp(x,target,1-exp(-rate*h))
const turn = (a,b,rate,h) => a + clamp(wrap(b-a), -rate*h, rate*h)

// Vertices shared with the two edge rings of the shoe sole.
export const sole = [
  [heel, .022], [-.076, .041], [-.018,.046], [.062,.047],
  [.117,.054], [.164,.048], [.187,.031], [toe,.012]
]

export function shoeFloor(p, a, tilt=0) {
  let y = -Infinity
  const s = sin(a), c = cos(a)
  for (const [d,w] of sole) {
    for (const side of [-w,w]) {
      const f = d*cos(tilt)
      y = max(y, terrain(p.x+f*s+side*c, p.z-f*c+side*s) - d*sin(tilt))
    }
  }
  return y
}

// The flat footprint stays in world space. Roll the shoe about heel or toe
// without moving that pivot, even when the ankle is moving rapidly.
function shoePose(f) {
  const pivot = f.pitch > 0 ? heel : toe
  f.rotation.copy(yaw(f.a)).multiply(pitch(f.pitch))
  f.origin.copy(f.p).addScaledVector(forward(f.a), pivot*(1-cos(f.pitch)))
  const floor=shoeFloor(f.origin,f.a,f.pitch)
  f.origin.y=f.air?max(f.p.y-pivot*sin(f.pitch),floor):floor
  f.ankle.set(0,ankleHeight,0).applyQuaternion(f.rotation).add(f.origin)
  f.contact.set(0,0,-pivot).applyQuaternion(f.rotation).add(f.origin)
}

function foot(side,p) {
  const f = { side, p:p.clone().add(new V(side*.111,0,-side*.035)), a:side*.09, pitch:0,
    origin:new V(), rotation:new Q(), contact:new V(), ankle:new V(), hip:new V(), knee:new V(),
    air:null, groundTime:1, downPitch:0, press:0, stride:0 }
  f.p.y = shoeFloor(f.p,f.a)
  shoePose(f)
  return f
}

// Intersection of the two spheres around hip and ankle. The knee pole is
// projected onto the circle plane to keep both the bend and the twist stable.
function leg(f, facing) {
  const axis = f.ankle.clone().sub(f.hip)
  const d = clamp(axis.length(), abs(thigh-shin)+.001, thigh+shin-.0001)
  axis.normalize()
  const u = (thigh*thigh-shin*shin+d*d)/(2*d)
  const pole = forward(facing + wrap(f.a-facing)*.33 + f.side*.045)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  f.knee.copy(f.hip).addScaledVector(axis,u).addScaledVector(pole,sqrt(max(0,thigh*thigh-u*u)))
}

export class Walker {
  constructor(obstacles=[]) {
    this.obstacles = obstacles
    this.p = new V(spawn.x,0,spawn.z)
    this.v = new V()
    this.intent = new V()
    this.acc = new V()
    this.time = this.speed = this.moving = this.run = this.yaw = this.gaze = this.torso = 0
    this.turnRate = this.pitch = this.bank = this.sway = this.stride = 0
    this.elapsed = this.clock = this.phaseLag = this.stepIn = this.travel = this.steps = 0
    this.interval = .5
    this.duty = .6
    this.lastTurn = 1
    this.next = 1
    this.pivot = false
    this.state = 'Idle'
    this.feet = [-1,1].map(side=>foot(side,this.p))
    this.pelvis = new V()
    this.hipRotation = new Q()
    this.baseY = terrain(this.p.x,this.p.z)
    this.pose(dt)
  }

  // Acceleration is bounded separately for braking and steering. A reverse
  // request spends the existing momentum before accelerating back out.
  step(input,h=dt) {
    const old = this.v.clone(), oldYaw=this.yaw, oldSpeed=this.speed
    this.time+=h
    this.intent.copy(input)
    const requested = input.length()
    const angle = requested ? heading(input) : this.yaw
    let delta = wrap(angle-this.yaw)
    if (abs(delta)>PI-.07 && !this.pivot) {
      // Lead the reversal with the unweighted leg. Preserve that choice when
      // signed angles wrap across PI while the old velocity decays.
      if (this.feet[0].air !== null && !this.feet[1].air) this.lastTurn=-1
      if (this.feet[1].air !== null && !this.feet[0].air) this.lastTurn=1
    }
    if (abs(delta) > PI-.07) delta = this.lastTurn * abs(delta)
    else if (abs(delta)>.2) this.lastTurn = Math.sign(delta)
    this.pivot = abs(delta)>2.03 && requested>0
    const reversing = this.pivot && oldSpeed>.48
    const want = requested ? requested * (1 - .78*ease(abs(delta),.83,2.15)) : 0
    const change = (reversing?new V():forward(angle).multiplyScalar(want)).sub(old)
    const braking = old.dot(change)<0
    const limit = braking ? 6.6 : requested>2 ? 4.5 : 3.25
    this.v.add(change.clampLength(0,limit*h))

    const start = this.p.clone()
    this.p.addScaledVector(this.v,h)
    constrain(this.p,this.obstacles)
    this.v.subVectors(this.p,start).multiplyScalar(1/h)
    this.speed = this.v.length()
    if (this.speed<1e-6) { this.speed=0;this.v.setScalar(0) }
    this.acc.lerp(this.v.clone().sub(old).multiplyScalar(1/h).clampLength(0,8),1-exp(-11*h))
    this.travel+=this.speed*h

    const goal = requested ? this.yaw+delta : this.yaw
    const maxRate = lerp(6.5,2.35,ease(this.speed, .5,4))
    this.yaw = turn(this.yaw,goal,maxRate,h)
    this.turnRate = follow(this.turnRate,(this.yaw-oldYaw)/h,12,h)
    this.gaze = turn(this.gaze,this.yaw+clamp(goal-this.yaw,-1.04,1.04),10,h)
    this.torso = turn(this.torso,this.yaw+clamp((this.gaze-this.yaw)*.48,-.46,.46),7.2,h)
    this.pitch = follow(this.pitch,clamp(this.acc.dot(forward(this.yaw))*.039,-.16,.24),10,h)
    this.bank = follow(this.bank,clamp(this.acc.dot(right(this.yaw))*.045,-.31,.31),8,h)

    const active = this.speed>.04
    this.elapsed = active ? this.elapsed+h : 0
    this.run = follow(this.run,ease(this.speed,1.85,2.95),10,h)
    this.moving = follow(this.moving,ease(this.speed, .04,1.34),active?13:7,h)
    const cadence = this.speed<1.4 ? lerp(1.52,2,this.speed/1.4) :
      this.speed<3.6 ? lerp(2,3,(this.speed-1.4)/2.2) : lerp(3,3.5,clamp((this.speed-3.6)/2.4,0,1))
    this.interval = follow(this.interval,1/cadence,16,h)
    this.duty = lerp(.6,.38,this.run)
    if (active || this.feet.some(f=>f.air)) this.clock+=h/this.interval
    this.phaseLag*=exp(-14*h)
    this.stepIn-=h
    if (!this.speed && !this.pivot)this.intent.setScalar(0)
    const stopped = !active && !this.intent.lengthSq()
    this.state = this.pivot?'Pivot':!this.intent.lengthSq() && (active || this.feet.some(f=>f.air))?'Brake':
      stopped?'Idle':this.elapsed<.26?'Start':this.speed<1.98?'Walk':this.speed<3.25?'Jog':this.speed<4.8?'Run':'Sprint'
    this.schedule()
    for (const f of this.feet) this.advance(f,h)
    this.pose(h)
    return this
  }

  predict(t) {
    const out = this.p.clone()
    const change = this.intent.clone().sub(this.v)
    const accel = this.v.dot(change)<0 ? 6.6 : this.intent.length()>2?4.5:3.25
    const end = min(t,change.length()/accel)
    out.addScaledVector(this.v,t).addScaledVector(change.normalize(),accel*end*(t-end*.5))
    return out
  }

  landing(f,remaining) {
    const change=wrap(heading(this.intent)-this.yaw)
    const yawAt = this.yaw + clamp(abs(change)>PI-.07?this.lastTurn*abs(change):change,-remaining*4,remaining*4)
    const facing = this.intent.lengthSq()>.01 ? yawAt : this.yaw
    const width = lerp(.11,.067,this.moving)
    const mid = this.predict(remaining)
    const ahead = this.predict(remaining+this.interval*this.duty).sub(mid)
    ahead.clampLength(0,lerp(.39,.47,this.run))
    mid.add(ahead).addScaledVector(right(facing),f.side*width)
    if (this.intent.lengthSq()<.01) mid.addScaledVector(forward(facing),.04*f.side)
    const a = facing + f.side*lerp(.095,.032,this.moving)
    constrain(mid,this.obstacles,.12)
    mid.y=shoeFloor(mid,a)
    return {p:mid,a}
  }

  schedule() {
    let f=this.feet[this.next]
    const trailing = this.p.clone().sub(f.p).dot(forward(f.a))
    const twisted = abs(wrap(this.yaw-f.a))>.65
    const overdue = trailing>.415+.078*this.run || this.p.distanceTo(f.p)>(twisted?.31:.542)
    if (this.stepIn>0 && !overdue) return
    const parked = this.speed<.065 && !this.intent.lengthSq()
    if (parked) {
      if (this.feet.some(x=>x.air)) return
      const score = foot => {
        const target = this.landing(foot,0)
        return target.p.distanceTo(foot.p) + .13*abs(wrap(foot.a-target.a))
      }
      f=score(this.feet[0])>score(this.feet[1])?this.feet[0]:this.feet[1]
      if (score(f)<.061) return
    } else if (this.elapsed<.054 && this.speed<.32 && !this.feet.some(x=>x.air)) {
      const lateral = this.intent.dot(right(this.yaw))
      if (abs(lateral)>.3) this.next=Number(lateral>0)
      // Shift weight onto the opposite leg before lifting the first foot.
      this.sway=follow(this.sway,this.next ? -.028 : .028,18,dt)
      return
    }
    if (f.air) return
    const other = this.feet[1-this.feet.indexOf(f)]
    // If a walking step was retargeted during a turn, finish the weight
    // transfer before releasing the other foot. Only running has a flight phase.
    if (other.air && (this.run<.43 || (!overdue && other.air.duration-other.air.t>.103))) return
    const launch = this.elapsed<.17
    const planningSpeed = clamp(this.speed + clamp(this.intent.length()-this.speed,-.65,1.14),0,6)
    const interval = parked?.27:launch ? (this.intent.length()>2?.32:.39) :
      this.pivot ? .28 : min(this.interval,1/lerp(2.12,3.6,ease(planningSpeed,1.4,5.75)))
    const duration = parked?.236:launch ? interval*.85 : min(.41,interval*2*(1-this.duty))
    const target = this.landing(f,duration)
    f.air = { from:f.p.clone(), startA:f.a, pitch:f.pitch, to:target.p, a:target.a, t:0, duration, parked,
      stride:clamp(this.speed/3.6,0,1), lift:0 }
    this.stepIn = interval
    this.phaseLag+=this.clock-Math.round(this.clock)
    this.clock = Math.round(this.clock)
    this.next = f===this.feet[0] ? 1 : 0
    this.steps++
  }

  advance(f,h) {
    const flight = f.air
    if (flight) {
      flight.t+=h
      const t=min(1,flight.t/flight.duration)
      if (t<.84 && !flight.parked) {
        const target=this.landing(f,max(0,flight.duration-flight.t))
        const weight = (1-exp(-h*25)) * (1-ease(t,.46,.84))
        flight.to.lerp(target.p,weight)
        flight.a+=wrap(target.a-flight.a)*weight
      }
      const u=ease(t,.09,1)
      f.p.lerpVectors(flight.from,flight.to,u)
      f.a=flight.startA+wrap(flight.a-flight.startA)*ease(t,.02,.92)
      const height=flight.parked?.047:.072+flight.stride**2*.19
      const arc=sin(PI*t)
      const clearance = max(0,terrain(f.p.x,f.p.z)-f.p.y)
      f.p.y+=height*arc*(1+.38*sin(2*PI*t)) + clearance*ease(t,0,.12)
      const downPitch = flight.parked ? 0 : lerp(.215,.045,this.run)
      // Fold the shin during recovery, then lead gently with the heel.
      f.pitch=lerp(flight.pitch,downPitch,ease(t,.12,.91))-
        (flight.parked?.13:.22+.46*flight.stride)*sin(PI*min(1,t/.78))
      if (t>=1) {
        f.p.y=shoeFloor(f.p,f.a)
        f.air=null
        f.groundTime=0
        f.downPitch=f.pitch
        f.press=0
      }
    } else {
      f.groundTime+=h
      const behind=this.p.clone().sub(f.p).dot(forward(f.a))
      const rise=ease(behind,.058,.444)*(.28+.57*this.moving)
      const roll=f.downPitch*(1-ease(f.groundTime,0,.116))
      // During a tight turn, unload one end of the shoe and pivot on the
      // other. Keep that point fixed in world space to limit knee torsion.
      const twist=wrap(this.yaw-f.a)
      const excess=max(0,abs(twist)-.37)
      f.pitch=roll-rise+(.082*ease(excess,0,.27))*(rise>0?-1:1)
      if (excess>0) {
        const d=f.pitch>0?heel:toe
        f.p.addScaledVector(forward(f.a),d)
        f.a+=Math.sign(twist)*min(excess,7.5*h,excess*19*h)
        f.p.addScaledVector(forward(f.a),-d)
        f.p.y=shoeFloor(f.p,f.a)
      }
      f.press=sin(PI*min(1,f.groundTime/.18))
    }
    shoePose(f)
  }

  pose(h) {
    const [l,r]=this.feet
    const F=forward(this.yaw), R=right(this.yaw)
    const stride=clamp(r.p.clone().sub(l.p).dot(F)/lerp(.69,1.09,this.run),-1,1)
    this.stride=follow(this.stride,stride,23,h)
    const side=(l.air?1:0)-(r.air?1:0)
    this.sway=follow(this.sway,side*lerp(.036,.017,this.run),12,h)
    const phase=(this.clock+this.phaseLag)%1
    const wave=cos(2*PI*(phase-1+this.duty))
    const movingY=lerp(.94+.026*wave,.903-.061*wave,this.run)
    const ground = (l.air && !r.air) ? r.p.y : (r.air && !l.air) ? l.p.y : terrain(this.p.x,this.p.z)
    this.baseY=follow(this.baseY,ground,17,h)
    const base = this.baseY+lerp(.983,movingY,this.moving)
      - .036*ease(abs(this.turnRate),2.2,6.1) - .014*max(l.press,r.press)
    this.pelvis.copy(this.p).addScaledVector(R,this.sway+.019*this.bank+.008*(1-this.moving)*sin(this.time*1.65))
    this.pelvis.y=base
    const hipAngle=this.yaw-.115*this.stride
    this.hipRotation.copy(yaw(hipAngle)).multiply(new Q().setFromEuler(
      new Euler(-.025-.27*this.pitch,0,this.sway*1.69-.26*this.bank)))
    let ceiling=Infinity
    for (const f of this.feet) {
      f.hip.set(f.side*.098,0,0).applyQuaternion(this.hipRotation)
      let dx=this.pelvis.x+f.hip.x-f.ankle.x, dz=this.pelvis.z+f.hip.z-f.ankle.z
      // A swinging foot can follow the hip when a late change of heading
      // would otherwise extend the leg beyond its reach. Never slide support.
      if (f.air || f.groundTime===0) {
        // Curve the swing path around a planted shoe when the feet pass
        // each other. Never shift an already loaded ankle sideways.
        const support=f===l?r:l
        if (!support.air && support.groundTime>0) {
          const gap=f.ankle.clone().sub(support.ankle)
          const t=f.air?f.air.t/f.air.duration:1
          const overlap=(1-ease(abs(gap.dot(F)),.13,.45))*(1-ease(abs(gap.y),.1,.29))
          const extra=clamp(.135-f.side*gap.dot(R),0,.19)*overlap*ease(t,0,.28)
          if(extra>0) {
            f.p.addScaledVector(R,f.side*extra)
            if(!f.air)f.p.y=shoeFloor(f.p,f.a)
            shoePose(f)
            dx=this.pelvis.x+f.hip.x-f.ankle.x
            dz=this.pelvis.z+f.hip.z-f.ankle.z
          }
        }
        const radius=sqrt(max(.02,(thigh+shin-.012)**2-(base+f.hip.y-f.ankle.y)**2))
        const scale=1-min(1,radius/max(.0001,Math.hypot(dx,dz)))
        f.p.x+=dx*scale
        f.p.z+=dz*scale
        if (!f.air) f.p.y=shoeFloor(f.p,f.a)
        shoePose(f)
        dx*=1-scale
        dz*=1-scale
      }
      ceiling=min(ceiling,f.ankle.y+sqrt(max(.01,(thigh+shin-.003)**2-dx*dx-dz*dz))-f.hip.y)
    }
    this.pelvis.y=min(base,ceiling)
    for (const f of this.feet) {
      f.hip.add(this.pelvis)
      leg(f,this.yaw)
    }
  }
}

// Reproducible input streams, in simulation seconds. Starting later switches
// the loaded foot without forcing the controller into any specific pose.
export const trials = [
  {name:'90° 회전', end:4.2, curve:[[0,0,3.6],[1.48,90,3.6],[2.86,90,0]]},
  {name:'180° 반전', end:4.9, curve:[[0,0,3.6],[1.48,180,3.6],[3.54,180,0]]},
  {name:'제동 중 재출발', end:4.8, curve:[[0,0,3.6],[1.48,0,0],[1.95,0,3.6],[3.42,0,0]]}
]
export function trialOffset(speed,alternate) {
  return alternate ? (speed<2?.5:1/3) : 0
}
export function trialInput(id,t,offset=0,speed=3.6) {
  const curve=trials[id].curve
  let k=0
  while (k+1<curve.length) {
    // Press forward just before braking would have brought us to rest.
    const time=id===2 && k===1 ? curve[1][0]+min(.47,speed*.13) : curve[k+1][0]
    if (t<time+offset) break
    k++
  }
  return forward(curve[k][1]*PI/180).multiplyScalar(curve[k][2]?speed:0)
}
