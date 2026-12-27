import type { Vector3 } from 'three'
import { GOLD, ICE, Ink, PEARL, Shape, TAU, noise, smooth } from './ink'
import type { Spell } from './path'

export function fire(g: Ink, e: Spell) {
  const { alpha, tip, age, color, size, seed, u, projected } = e
  const hot = color.r >= color.b && color.r >= color.g ? GOLD : e.bright
  const phase = age * 10.7 + (seed % 8)
  const s = size * (.3 + .7 * Math.sqrt(alpha)) * (projected ? .84 : 1)
  const plume = projected ? .131 : .217
  const pulse = .93 + .08 * Math.sin(phase * 1.62)
  g.sprite(tip, Shape.Glow, .462 * s, color, .89 * alpha)
  if (projected) {
    // Three corkscrew filaments travel behind a released fireball.
    for (let j = 0; j < 3; j++) {
      let prev = tip
      for (let i = 1; i <= 9; i++) {
        const v = i / 9
        const a = j * TAU/3 + 4.8*v - phase
        const p = e.history(u * (1-.93*v), g.point())
        const r = .098*s*Math.sin(v*Math.PI)
        p.x += Math.cos(a) * r
        p.y += Math.sin(a) * r + .061*v*v
        const w = (.033 + .014*j) * s * (1-v)
        g.line(prev, p, w, j ? color : hot, .86*alpha*(1-v*v))
        prev = p
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = phase*.56 + i * TAU/4
    const p = g.polar(tip, a, .086*s, (.076 + .041*Math.sin(phase+i))*s)
    g.sprite(p, Shape.Flame, .084*s, color, .81*alpha, phase + 1.8*i, .66,
             plume*.78*s, -.51*Math.cos(a))
  }
  const center = g.offset(tip,0,(projected ? .017 : .093)*s,0)
  g.sprite(center, Shape.Flame, .164*s, color, alpha, phase, .84, plume*s*pulse)
  g.sprite(tip, Shape.Glow, .198*s, hot, alpha)
  g.sprite(tip, Shape.Glint, .113*s, PEARL, .92*alpha, 0, .16, .148*s, -.13)
  for (let i = 0; i < 14; i++) {
    const v = (age*(1.55 + noise(seed,i+20)) + noise(seed,i)) % 1
    const a = i*2.4 + v*1.34
    const r = (.065 + v*(.078+.092*noise(seed,i+61))) * s
    const p = e.history(u - .21*v/e.span,g.point())
    p.x += r*Math.cos(a)
    p.y += v*(.22 + .3*noise(seed,i+96))*s
    p.z += r*Math.sin(a)
    const f = alpha * Math.sin(v*Math.PI)
    const c = i%3 ? hot : color
    const trail = g.offset(p,.014*s*Math.sin(a),-.062*s,-.014*s*Math.cos(a))
    g.line(trail,p,.001,c,0,.008*s,c === hot ? f : .8*f)
    g.sprite(p, Shape.Glint, .022*s, c, f, 0, .2, .034*s, a)
  }
}

/** Real six-sided crystals, with staggered growth, flared bases and an
 * outward tilt. Each face has a different blue refraction gradient. */
function crystal(g: Ink, e: Spell, base: Vector3, a: number, height: number,
                 radius: number, lean: number, opacity: number) {
  if (height < .002 || opacity < .002) return
  const crown = g.polar(base,a,lean,height)
  const mid = g.polar(base,a,lean*.19,height*.24)
  let prev = g.polar(mid,a,radius,0)
  for (let i=1;i<=6;i++) {
    const next = g.polar(mid,a+i*TAU/6,radius,0)
    const edge = i%3 === 0 ? e.bright : i%3 === 1 ? e.dark : e.color
    g.facet(next,prev,crown,edge,i%2 ? ICE : e.bright,opacity*.92)
    g.facet(prev,next,base,edge,e.dark,opacity*.91)
    if (i === 2 || i === 5) g.line(prev,crown,.0036,e.bright,.73*opacity,.0019,.77*opacity)
    prev = next
  }
  if (height > .14) {
    g.sprite(crown,Shape.Glow,radius*1.71,e.color,.46*opacity)
    g.sprite(crown,Shape.Glint,radius*.59,ICE,.91*opacity)
  }
}

export function frost(g: Ink, e: Spell) {
  const { size, alpha, age, u, color, tip, seed } = e
  const foot = e.cue.anchor.startsWith('foot')
  const body = e.cue.anchor === 'chest'
  if (e.floor || foot || body) {
    const center = e.floor ? e.start : g.point(tip.x,.022,tip.z)
    const r = (foot ? .29 : body ? .422 : .81) * size
    const count = foot ? 6 : body ? 8 : 13
    const ease = 1 - (1-u) ** 4
    g.floor(center,Shape.Ring,(.2+ease)*r,color,alpha*.78,age*3)
    g.floor(center,Shape.Glow,r*1.39,color,.45*alpha)
    for (let i=0;i<count;i++) {
      const a = i*TAU/count + .24*noise(seed,i)
      const v = noise(seed,i+17)
      const growth = smooth(.19*v, .31+.24*v, u) * smooth(1,.82,u)
      const d = (.56+.33*noise(seed,i+149)) * r
      const p = g.polar(center,a,d,.001)
      const height = (body ? .76 : .235) * (.76 + 1.13*v) * growth * size
      const width = (body ? .065 : .05) * (.55 + v) * growth * size
      const lean = height * (body ? .11 : (.28+v*.32))
      const crack = g.polar(center,a+.112,d*.59,.001)
      const fade = alpha * growth
      g.line(center,crack,.008*size,color,.58*fade)
      g.line(crack,p,.008*size,color,.58*fade,.012*size,.79*fade)
      crystal(g,e,p,a,height,width,lean,fade * (body ? .59 : .94))
      if (!body) {
        const bud = g.polar(p,a+.7,width*1.3,0)
        crystal(g,e,bud,a+.7,height*.52,width*.55,lean*.98,fade*.77)
      }
      const snow = g.polar(center,a-.08,d*1.18,height+.23*u*size)
      g.sprite(snow,Shape.Star,.045*size,ICE,.83*fade,0,.35,.045*size,a+age)
    }
  } else {
    const r = size*(.182 + .026*Math.cos(6*age))
    g.sprite(tip,Shape.Glow,r*2.04,color,.86*alpha)
    g.sprite(tip,Shape.Star,r*.83,e.bright,alpha,0,.46,r*.83,age*.94)
    g.sprite(tip,Shape.Glint,r*.79,ICE,.92*alpha,0,.2,r*1.13,-age)
    for (let i=0;i<9;i++) {
      const phase = i*TAU/9 + age*2.3
      const h = .09 * Math.sin(age*3.42+i*2.2) * size
      const p = g.polar(tip,phase,r,h-.049*size)
      crystal(g,e,p,phase,(.083+.069*noise(seed,i))*size,.026*size,.035*size,.94*alpha)
    }
    for (let i=0;i<11;i++) {
      const t = (age*1.8 + noise(seed,i+32)) % 1
      const origin = e.history(u - .31*t/e.span,g.point())
      const p = g.polar(origin,i*2.4,r*(.45 + t),-.38*size*t*t)
      const s = (.029 + .029*noise(seed,i+80))*size
      g.sprite(p, i%2 ? Shape.Star : Shape.Glint,s,e.bright,Math.sin(t*Math.PI)*alpha,0,.2,s,i-age*1.6)
    }
  }
}

/** Fork endpoints are spatially stable, while intermediate vertices morph
 * between seeded displacements. No frame counter or camera-dependent noise. */
function bolt(g: Ink, e: Spell, from: Vector3, to: Vector3, seed: number,
              width: number, gain: number, bends: number, forks: boolean) {
  const clock = e.age * 14.6
  const cycle = Math.floor(clock), mix = smooth(.51,.98,clock-cycle)
  const distance = from.distanceTo(to)
  const jitter = (n: number) => {
    const a = noise(seed+cycle*331,n)
    return a + (noise(seed+(cycle+1)*331,n)-a)*mix - .5
  }
  let prev = from
  for (let i=1;i<=bends;i++) {
    const t = i/bends
    const p = g.point().lerpVectors(from,to,t)
    const k = Math.sin(Math.PI*t)**.57 * Math.min(.24, distance*.305)
    p.x += k*jitter(i)
    p.y += k*jitter(i+65)
    p.z += k*jitter(i+141)
    const w = width * (1-t*.48) * (1+.23*jitter(i+212))
    g.line(prev,p,w*4,e.color,gain*.21)
    g.line(prev,p,w*1.6,e.color,gain*.76)
    g.line(prev,p,w*.69,ICE,gain*.88)
    if (forks && i%4 === 2) {
      const side = (i%8 === 2) ? 1 : -1
      const d = Math.min(.41, distance*.39)
      const branch = g.offset(p,d*(side*.61+jitter(i+312)),d*jitter(i+491),d*jitter(i+831))
      branch.addScaledVector(g.point().subVectors(to,from),.16)
      bolt(g,e,p,branch,seed+i*34,w*.53,gain*.89,5,false)
    }
    prev = p
  }
}

export function lightning(g: Ink, e: Spell) {
  const { size, alpha, u, seed, cue, tip, color, age } = e
  const hand = cue.anchor.startsWith('grip')
  const weapon = cue.anchor.startsWith('tip') && e.reach > .28
  const power = alpha * (.94 + .06*Math.sin(age * 28))
  const s = Math.sqrt(size)
  if (weapon) {
    bolt(g,e,tip,e.base,seed,.017*s,power,12,true)
    bolt(g,e,e.base,tip,seed+147,.011*s,power*.73,9,false)
  } else if (hand && size >= 1.5) {
    const target = g.point().copy(e.start).addScaledVector(e.forward,.78*size)
    target.y -= .22
    target.lerp(tip,1-smooth(0,.16,u))
    bolt(g,e,tip,target,seed,.021*s,power,15,true)
    g.sprite(target,Shape.Glow,.31*s,color,.72*power)
    g.sprite(target,Shape.Glint,.133*s,ICE,.87*power)
  } else if ((hand && size >= .8) || e.floor) {
    const source = g.offset(tip,-.42*size,1.86*size,-.18*size)
    bolt(g,e,tip,source,seed,.024*s,power,18,true)
    const fork = g.offset(tip,.48*size,.62*size,.23*size)
    bolt(g,e,tip,fork,seed+131,.013*s,power*.84,8,false)
  } else {
    // A shock runs around the body instead of drawing through the torso.
    const r = size * (hand ? .38 : .61)
    for (let i=0;i<5;i++) {
      const a = i*TAU/5 + age*2.83
      const prev = g.polar(tip,a,r,-.77*r*Math.sin(a*2))
      const next = g.polar(tip,a+TAU/5,r,-.77*r*Math.sin(2*(a+TAU/5)))
      bolt(g,e,prev,next,seed+47*i,.016*s,power,6,false)
    }
  }
  g.sprite(tip,Shape.Glow,.389*s,color,.91*power)
  g.sprite(tip,Shape.Glint,.136*s,e.bright,1.1*power,0,.26,.238*s,-age*.86)
}
