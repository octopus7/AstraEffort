import { Color, type Object3D } from 'three'
import { GOLD, ICE, Ink, PEARL, Shape, TAU, noise, sat, smooth } from './ink'
import type { Spell } from './path'
import { familiar, thorns } from './nature'

const shadowInk = new Color('#100b29')
const fletching = new Color('#57e6ff')
const smoke = new Color('#b1adab')
const phi = 2.39996323

/** The nock is in rig space, with +Z along the ballistic velocity. The short
 * taper grows as the string releases and stays clear of the arrow shaft. */
export function tracer(g: Ink, arrow: Object3D, age: number, remaining: number) {
  const fade = smooth(0,.013,age) * smooth(0,.014,remaining)
  const distance = .57 * (1-Math.cos(sat(age/.047)*Math.PI*.5))
  const back = g.point(0,0,-1).applyQuaternion(arrow.quaternion)
  const nock = arrow.position
  const tail = g.point().copy(nock).addScaledVector(back,distance)
  g.line(tail,nock,.004,fletching,0,.041,.47*fade)
  g.line(tail,nock,.001,ICE,0,.008,.88*fade)
  g.sprite(nock,Shape.Glow,.114,fletching,.62*fade)
  g.sprite(nock,Shape.Glint,.039,GOLD,.85*fade)
}

function dizzy(g: Ink, e: Spell) {
  const { tip, u, size, color, alpha } = e
  const r = .159 + .224 * size
  const spin = u * TAU * (e.continuous ? 2 : .68)
  for (let i = 0; i < 4; i++) {
    const angle = spin + i * TAU/4
    const p = g.polar(tip, angle, r, .037 * Math.sin(2*angle + .34))
    const w = (.039 + .045*size) * (1+.14*Math.cos(3*angle))
    g.sprite(p,Shape.Glow,w*2.55,color,.59*alpha)
    g.sprite(p,Shape.Sun,w,color,alpha,0,.72,w,.39*Math.cos(angle))
    let prev = p
    for (let j = 1; j <= 7; j++) {
      const a = angle - j*.121
      const q = g.polar(tip,a,r,.037*Math.sin(2*a+.34))
      g.line(prev,q,.0057,color,.56*alpha*(1-j/8))
      prev = q
    }
  }
}

function muzzle(g: Ink, e: Spell) {
  const { tip, base, color, u, seed } = e
  const power = smooth(.87,.11,u)
  const size = e.size*(e.motion.weapon === 'rifle' ? 2.96 : 1.94)
  const dir = g.point().subVectors(tip,base).normalize()
  const side = g.point(dir.z,0,-dir.x).normalize()
  const up = g.point().crossVectors(dir,side)
  const flash = g.point().copy(tip).addScaledVector(dir,.058*size)
  g.sprite(flash,Shape.Glow,.28*size,color,.93*power)
  for (let i=0;i<5;i++) {
    const angle = TAU*(i/5+noise(seed,9))
    const d = size*(.06+noise(seed,i)*.11)*(.86+.14*Math.sin(u*7+i))
    const w = size*(.025+.057*noise(seed,i+14))
    const end = g.point().copy(tip).addScaledVector(dir,d)
      .addScaledVector(side,w*Math.cos(angle)).addScaledVector(up,w*Math.sin(angle))
    g.line(tip,end,.029*size,color,.84*power,.001,.29*power)
  }
  const point = g.point().copy(tip).addScaledVector(dir,.209*size*(1-.44*u))
  g.line(tip,point,.039*size,PEARL,power,.001,.41*power)
  g.sprite(flash,Shape.Glow,.126*size,PEARL,power)
  const drift = g.point().copy(e.start).addScaledVector(dir,(.034+.116*u)*size)
  drift.y += .053*size*u
  g.sprite(drift,Shape.Smoke,.124*size,smoke,.31*Math.sin(u*Math.PI),u*2,.84)
}

/** A single ballistic fan separates into fast streaks and slowly falling
 * points. Once launched it remains at the strike rather than chasing a hand. */
export function impact(g: Ink, e: Spell) {
  if (e.cue.anchor === 'tipR' && (e.motion.weapon === 'rifle' || e.motion.weapon === 'pistol')) {
    return muzzle(g,e)
  }
  if (e.motion.loop && e.cue.anchor === 'head') return dizzy(g,e)
  const { color, bright, size, u, seed, age } = e
  const burst = e.cue.kind === 'burst'
  const p = e.start
  const grounded = e.floor || p.y < .17
  const power = Math.exp(-5.6 * u)
  const radius = (burst ? .64 : .375) * size
  const count = burst ? 26 : 15
  const front = 1 - (1-u) ** 3
  const angle = noise(seed, 201) * Math.PI
  g.sprite(p, Shape.Glow, radius * 1.06, color, .97 * power)
  g.sprite(p, Shape.Glint, radius * .57, bright, 1.23 * power, 0, .18, radius * .81, angle)
  if (burst) {
    const pulse = (1-u) * smooth(.87, .19, u)
    if (grounded) {
      const ground = g.point(p.x,.021,p.z)
      g.floor(ground, Shape.Ring, (.24 + 1.65 * front) * radius, color, .93 * pulse, u * 6)
      g.floor(ground, Shape.Glow, 1.75 * radius, color, .62 * power)
    } else {
      g.sprite(p, Shape.Ring, (.08 + .72 * front) * radius, color, .54 * pulse, age * 8)
      g.sprite(p, Shape.Glint, radius * .7, color, .8 * power, 0, .21, radius * .43, angle + .81)
    }
  }
  for (let i = 0; i < count; i++) {
    const r0 = noise(seed,i), r1 = noise(seed,i+50), r2 = noise(seed,i+100)
    const a = phi * i + angle + .5 * (r2 - .5)
    const t = sat((u - .115 * r1) / (.57 + .31 * r2))
    const alpha = smooth(.0, .1, t) * smooth(1, .60, t)
    if (alpha <= .001) continue
    const d = radius * (.59 + .51 * r0)
    const dy = grounded ? (.13 + .81 * r1) : (-.91 + 1.82 * r1)
    const ring = Math.sqrt(1 - dy * dy)
    const advance = (1.65 * t - .65 * t * t)
    const tail = Math.max(0, advance - (.26 + .16 * r2) * (1-t) ** 2)
    const fall = Math.min(.58, 2.25 * e.span**2) * t**2
    const end = g.polar(p, a, d*advance*ring, d*(dy*advance - fall))
    const begin = g.polar(p, a, d*tail*ring, d*(dy*tail - fall*.82))
    if (end.y < .01) continue
    const c = i%4 ? color : bright
    const width = size * (.006 + .008*r2)
    g.line(begin, end, width*.16, c, .18 * alpha, width, alpha)
    g.sprite(end, Shape.Glint, size*(.022 + .028*r0), c, .89*alpha, 0, .22, width*3.5, a)
    if (i % 3 === 0) g.sprite(end, Shape.Glow, width * 6, c, .56 * alpha)
  }
}

export function dust(g: Ink, e: Spell) {
  const { size, u, color, seed } = e
  const origin = g.point(e.start.x, .022, e.start.z)
  const wide = e.floor ? 1.72 : 1
  const radius = size * wide
  const alpha = smooth(0, .08, u) * smooth(1, .34, u)
  g.floor(origin, Shape.Ring, (.12 + .42 * Math.sqrt(u)) * radius, color, .29*alpha)
  for (let i = 0; i < 13; i++) {
    const a = phi * i + noise(seed,i+13) * .52
    const r = noise(seed,i+27)
    const t = sat((u - noise(seed,i+62) * .09) / (.66 + r*.25))
    if (t <= 0 || t >= 1) continue
    const fade = smooth(0,.13,t) * smooth(1,.18,t)
    const distance = (.04 + (.16 + .34 * r) * t**.62) * radius
    const h = (.09 + .12 * noise(seed,i+124)) * size
    const p = g.polar(origin, a, distance, h * t * (1.63-t))
    const puff = (.071 + .11 * (1-r)) * size * (.38 + 1.23 * t)
    if (i%3) g.sprite(p, Shape.Smoke, puff, color, .34*fade, a + t*2, .82, puff*.77, .15*a)
    const grit = g.polar(p, a-.14, .105 * radius * t, h * (1.94*t-2.51*t*t))
    if (grit.y > .01) g.sprite(grit, Shape.Glint, (.017+.021*r) * size, color, fade)
  }
}

function sealSize(u: number, continuous: boolean) {
  return continuous ? 1 : (.57 + .43 * smooth(.0,.2,u)) * (1-.16*smooth(.78,1,u))
}

function sealTurn(u: number, age: number, continuous: boolean) {
  return continuous ? u * TAU * 3 / 8 : .54 * age + .41 * u
}

export function rune(g: Ink, e: Spell) {
  const { alpha, age, size, u, color, tip } = e
  const r = (e.floor ? .876 : .333) * size * sealSize(u, e.continuous)
  const phase = sealTurn(u, age, e.continuous)
  if (e.floor) {
    g.floor(tip, Shape.Glow, r*1.22, color, .27 * alpha)
    g.floor(tip, Shape.Seal, r, color, .88 * alpha, phase)
    for (let i = 0; i < 8; i++) {
      const a = phase + i * TAU / 8
      const node = g.polar(tip, a, r * .828, .009)
      const shine = .6 + .36 * Math.cos(i * Math.PI / 2 + (e.continuous ? u * TAU * 2.75 : age * 5))
      g.sprite(node, Shape.Glint, .047*size, PEARL, shine * alpha)
      const ray = g.offset(node,0,(.026 + shine*.125)*size,0)
      g.line(node, ray, .007*size, color, .72 * alpha * shine, .001, 0)
    }
  } else {
    g.sprite(tip, Shape.Glow, r*1.22, color, .73 * alpha)
    g.sprite(tip, Shape.Seal, r, color, alpha, phase*1.5)
    g.sprite(tip, Shape.Glint, .21*r, PEARL, .92 * alpha, 0, .18, .32*r, -phase)
  }
}

export function heal(g: Ink, e: Spell) {
  if (e.motion.weapon === 'lantern' && e.cue.anchor === 'tipR') {
    const phase = e.u*TAU
    const glow = (.88+.074*Math.cos(phase*7)+.046*Math.cos(phase*13)) * e.size/.55
    g.sprite(e.tip,Shape.Glow,.437*glow,e.color,.71*glow)
    g.sprite(e.tip,Shape.Glow,.167*glow,PEARL,.75*glow)
    const ground = g.point(e.tip.x,.012,e.tip.z)
    const light = glow / (.66 + e.tip.y*e.tip.y)
    g.floor(ground,Shape.Glow,.75+e.tip.y*.13,e.color,.27*light)
    return
  }
  if (e.motion.group === 'druid' && e.size >= 1.3) {
    if (e.floor) return thorns(g,e)
    if (e.cue.anchor === 'gripL') return familiar(g,e)
  }
  const { size, alpha, tip, color, age, seed, u } = e
  const body = e.floor || e.cue.anchor === 'chest'
  const r = (body ? .674 : .199) * size
  const h = body ? 1.64 + .36*size : .53*size
  const center = body ? g.point(tip.x,.028,tip.z) : g.offset(tip,0,-.215*size,0)
  if (body) {
    g.floor(center, Shape.Ring, r*(1.06+.14*Math.sin(age*4)), color, .54*alpha)
    g.floor(center, Shape.Glow, r*1.47, color, .38*alpha)
  } else {
    g.sprite(tip, Shape.Glow, r*1.35, color, .92*alpha)
    g.sprite(tip, Shape.Glint, .47*r, PEARL, .81*alpha)
  }
  // Two rising threads and independent gilded motes with staggered births.
  for (let j = 0; j < 2; j++) {
    let prev
    for (let i = 0; i <= 23; i++) {
      const v = i / 23
      const y = (v - .5) * .66 + u*.83 + .06
      const a = j * Math.PI + y*5 + 2.4*age
      const p = g.polar(center,a,r*(.96 - .3*y),h*y)
      const f = Math.sin(v*Math.PI) * alpha * smooth(0,.09,y)*smooth(1,.86,y)
      if (prev && f > .001) {
        g.line(prev, p, .012*size, j ? color : GOLD, .44*f, .012*size, .44*f)
      }
      prev = p
    }
  }
  const count = body ? 25 : 10
  for (let i = 0; i < count; i++) {
    const a = i*phi + age*(.45+.4*noise(seed,i+101))
    const v = (u*1.13 + noise(seed,i+50)) % 1
    const radius = (.59+.57*noise(seed,i+89)) * r
    const p = g.polar(center,a,radius,h*v)
    const f = Math.sin(v*Math.PI) * alpha
    const c = i%4 ? color : ICE
    const s = (body ? .058 : .036) * (.73+.58*noise(seed,i+104)) * size
    if (i%4 === 0) g.sprite(p, Shape.Cross, s*.93, c, f, 0, .45, s*.93, .15*Math.sin(age*4+i))
    else g.sprite(p, Shape.Glint, s, c, f, 0, .2, s*1.35)
    if (i%3 === 0) g.sprite(p, Shape.Glow, s*2.3, c, .43*f)
  }
}

/** When the summoning cue starts late, use the underlying seal's clock so
 * each lantern still rises directly from one of its eight gold diamonds. */
function lanterns(g: Ink, e: Spell) {
  const { tip, size, age, color, alpha, seed } = e
  const seal = e.motion.cues?.find(c => c.kind === 'rune' && c.anchor === 'floor'
    && c.at < e.cue.end && c.end > e.cue.at) ?? e.cue
  const start = (e.cue.at - seal.at) * e.motion.duration
  const span = (seal.end - seal.at) * e.motion.duration
  const v = sat((age + start) / span)
  const continuous = e.motion.loop && seal.at === 0 && seal.end === 1
  const angle = sealTurn(v,span*v,continuous)
  const radius = .876 * .828 * (seal.scale ?? 1) * sealSize(v,continuous)
  for (let i=0; i<8; i++) {
    const a = angle + i*TAU/8
    const pulse = age*5.9 + i*2.21
    const base = g.polar(tip,a,radius,.015)
    const h = (.24 + .066 * Math.sin(pulse)) * size * Math.sqrt(alpha)
    const spirit = g.polar(base,a,.041*size*Math.sin(pulse*.78),h)
    g.sprite(base,Shape.Glow,.152*size,color,.76*alpha)
    g.line(base,spirit,.028*size,color,.42*alpha,.006*size,.18*alpha)
    g.sprite(spirit,Shape.Glow,.232*size,color,.64*alpha)
    g.sprite(spirit,Shape.Wisp,.118*size,color,.97*alpha,pulse,.93,.172*size,.14*Math.sin(pulse))
    for (let j=0; j<3; j++) {
      const t = (age*1.14+noise(seed,i*3+j))%1
      const flake = g.polar(spirit,a+3*j+age,.074*size*t,.31*size*t)
      g.sprite(flake,Shape.Glint,.026*size,j ? color : ICE,.86*alpha*Math.sin(t*Math.PI))
    }
  }
}

/** Paint the whole aura, the whole dark cord and finally the luminous thread.
 * Interleaving these per segment would occlude the light at every joint. */
function tendril(g: Ink, e: Spell, length: number, core: Color, gain: number) {
  for (let layer = 0; layer < 3; layer++) {
    const w = layer === 0 ? 1.76 : layer === 1 ? 1 : .26
    const c = layer === 0 ? e.color : layer === 1 ? shadowInk : core
    const k = layer === 0 ? .15 : layer === 1 ? .82 : gain
    for (let i = 1; i <= length; i++) {
      g.line(g.curve[i-1],g.curve[i],g.widths[i-1]*w,c,g.strengths[i-1]*k,
             g.widths[i]*w,g.strengths[i]*k,layer === 1 ? .96 : .18)
    }
  }
}

function siphon(g: Ink, e: Spell) {
  const { tip, age, color, alpha, seed } = e
  const source = g.point().copy(e.start).addScaledVector(e.forward,1.15)
  const axis = g.point().subVectors(source,tip).normalize()
  const right = g.point(axis.z,0,-axis.x)
  if (right.lengthSq() < .0001) right.set(1,0,0)
  right.normalize()
  const up = g.point().crossVectors(axis,right)
  const size = e.size / 1.5
  const radius = (.213 + .026*Math.cos(age*7.5)) * size
  g.sprite(source,Shape.Glow,2.1*radius,color,.48*alpha)
  g.sprite(source,Shape.Smoke,1.33*radius,shadowInk,.92*alpha,age*2,.96)
  for (let i=0;i<3;i++) {
    const spin = i*TAU/3 + age*4.75
    g.curve[0] = tip
    g.widths[0] = .012*size
    g.strengths[0] = alpha
    for (let j=1;j<=23;j++) {
      const v = j / 23
      const a = spin + v*TAU*.79
      const w = size * (.016+.023*v) * (.66+.34*Math.cos(3*a))
      const r = radius * (.06+.94*v)
      const p = g.point().lerpVectors(tip,source,v)
      p.addScaledVector(right,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r)
      g.curve[j] = p
      g.widths[j] = w*1.49
      g.strengths[j] = alpha
    }
    tendril(g,e,23,i ? color : e.bright,.82)
    const k = (age*1.32+i/3)%1
    g.sprite(source,Shape.Ring,(1.54-.76*k)*radius,color,.71*alpha*Math.sin(k*Math.PI))
  }
  for (let i=0;i<23;i++) {
    const t = 1-(age*(.94+noise(seed,i)*.85)+noise(seed,i+49))%1
    const a = i*phi + 4.75*age + t*TAU*.79
    const r = t*radius*(.39 + 1.22*noise(seed,i+97))
    const p = g.point().lerpVectors(tip,source,t)
    p.addScaledVector(right,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r)
    const f = alpha*Math.sin(t*Math.PI)
    g.sprite(p,Shape.Glint,.035*size,i%2 ? color : e.bright,f)
  }
  g.sprite(tip,Shape.Glow,.301*size,color,.83*alpha)
  g.sprite(tip,Shape.Glint,.145*size,e.bright,alpha,0,.22,.176*size,age)
}

export function shadow(g: Ink, e: Spell) {
  if (e.size >= 1.4 && e.floor) return lanterns(g,e)
  if (e.size >= 1.4 && e.cue.anchor.startsWith('grip')) return siphon(g,e)
  const { tip, size, age, u, color, alpha, seed } = e
  const collapse = 1 - .85 * smooth(.50,1,u)
  const r = .92 * size * collapse
  const center = e.floor ? g.offset(tip,0,.51,0) : tip
  for (let j = 0; j < 4; j++) {
    const direction = j%2 ? -1 : 1
    const phase = j*TAU/4 + age*2.29 + u*u*2.1
    for (let i = 0; i <= 25; i++) {
      const v = i / 25
      const a = phase + v * 2.48
      const y = direction * (.22 + .37*Math.cos(phase*.62 + v*4.42)) * v * r
      const p = g.polar(center,a,(.13 + v*.92)*r,y)
      const f = Math.sin(v*Math.PI) * alpha
      const width = (.001 + .054 * f) * size
      g.curve[i] = p
      g.widths[i] = width
      g.strengths[i] = f
      if (i%4 === 1) g.sprite(p,Shape.Smoke,width*2.51,shadowInk,.47*f,a,.92)
    }
    tendril(g,e,25,color,.55)
  }
  for (let i = 0; i < 17; i++) {
    const t = (u*1.7 + noise(seed,i)) % 1
    const a = i*phi + age*3 + t*1.5
    const p = g.polar(center,a,r*(1-t),r*(noise(seed,i+80)-.5)*(1-t))
    const f = Math.sin(Math.PI*t)*alpha
    g.sprite(p,Shape.Glint,size*.048,color,.97*f,0,.32,size*.069,a)
    g.sprite(p,Shape.Glow,size*.114,color,.32*f)
  }
}
