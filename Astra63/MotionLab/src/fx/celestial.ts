import { Color, type Matrix4, type Vector3 } from 'three'
import type { Rig } from '../rig'
import { GOLD, ICE, Ink, PEARL, Shape, TAU, noise, sat, smooth } from './ink'
import type { Spell } from './path'

const cyan = new Color('#67eaff')
const violet = new Color('#b498ff')
const amber = new Color('#ffac36')
const rose = new Color('#ff9180')

function arcPoint(g: Ink, origin: Vector3, angle: number, radius: number, yaw: number, h = radius) {
  const x = radius*Math.cos(angle)
  return g.offset(origin,x*Math.cos(yaw),h*Math.sin(angle),-x*Math.sin(yaw))
}

function inscription(g: Ink, e: Spell) {
  const { u, age, alpha, color, tip } = e
  let prev = e.history(.122,g.point())
  for (let i=1;i<=73;i++) {
    const v = .122 + .778*i/73
    if (v>u) break
    const p = e.history(v,g.point())
    const glow = .41 + .36*Math.cos(4*age+6*v)
    g.line(prev,p,.013,color,.32*alpha)
    g.line(prev,p,.0045,ICE,.78*alpha)
    if (i%10 === 1) {
      g.sprite(p,Shape.Glow,.089,color,glow*alpha)
      g.sprite(p,Shape.Glint,.048,GOLD,alpha,0,.21,.067,.19)
    }
    prev = p
  }
  g.sprite(tip,Shape.Glow,.246,color,.91*alpha)
  g.sprite(tip,Shape.Seal,.162,color,.89*alpha,age*1.56)
}

function orrery(g: Ink, e: Spell, right: Vector3) {
  const { alpha, u, age } = e
  const scale = (.15+.85*smooth(0,.23,u))*Math.sqrt(alpha)
  const sun = g.point().lerpVectors(e.tip,right,.5)
  sun.y += .088+.027*Math.cos(age*5.1)+.178*smooth(.79,1,u)
  g.sprite(sun,Shape.Glow,.397*scale,amber,.86*alpha)
  // Back halves first, then the sun, then front halves of the inclined orbits.
  for (let layer=0;layer<2;layer++) {
    if (layer === 1) {
      g.sprite(sun,Shape.Planet,.107*scale,GOLD,alpha,0,.94)
      g.sprite(sun,Shape.Glint,.173*scale,PEARL,.85*alpha,0,.22,.209*scale,-age*.34)
    }
    for (let j=0;j<3;j++) {
      const c = j===0 ? cyan : j===1 ? rose : violet
      const radius = (.274 + .047*j)*scale
      const tilt = (j-1)*.965 + .12*Math.sin(age*.73)
      const co = Math.cos(tilt), si = Math.sin(tilt)
      const phase = (age*(3.2-.53*j)+j*TAU/3)%TAU
      let prev
      for (let i=0;i<=22;i++) {
        const a = ((layer ? 0 : 1)+i/22)*Math.PI
        const x = radius*Math.cos(a), z = radius*Math.sin(a)
        const p = g.offset(sun,x*co-.32*z*si,x*si+.32*z*co,z*.947)
        if (prev) g.line(prev,p,.0058*scale,c,.74*alpha)
        prev = p
      }
      if ((Math.sin(phase)>0) === Boolean(layer)) {
        const x = radius*Math.cos(phase), z = radius*Math.sin(phase)
        const planet = g.offset(sun,x*co-.32*z*si,x*si+.32*z*co,z*.947)
        g.sprite(planet,Shape.Glow,.128*scale,c,.71*alpha)
        g.sprite(planet,Shape.Planet,(.039+.005*j)*scale,c,alpha,0,.94)
      }
    }
  }
}

function scan(g: Ink, e: Spell, root: Vector3) {
  const { color, u, alpha, age } = e
  root.y = .026
  const gather = smooth(.47,.84,u)
  for (let i=0;i<3;i++) {
    const v = sat((u-.054*i)/.83)
    const y = (i===1 ? v : 1-v)*1.84
    const radius = .65*(1-.42*gather)+.055*i
    const p = g.offset(root,0,y,0)
    const a = alpha*smooth(0,.08,v)*smooth(1,.87,v)
    g.floor(p,Shape.Ring,radius,i%2 ? violet : color,.89*a,age*4)
    for (let j=0;j<8;j++) {
      const angle = j*TAU/8 + (i%2 ? -age : age)*1.12
      const node = g.polar(p,angle,radius*.87,0)
      const end = g.offset(node,0,(i%2 ? -.12 : .12),0)
      g.line(node,end,.008,color,.78*a,.002,0)
      g.sprite(node,Shape.Glint,.046,ICE,.89*a)
    }
  }
}

function clockwork(g: Ink, e: Spell) {
  const { u, alpha, color } = e
  const t = e.cue.at + (e.cue.end-e.cue.at)*u
  // Neither the second hand nor the floating glass advances during the hold.
  const time = Math.min(t,.399) + Math.max(0,t-.683)
  if (e.cue.anchor === 'gripR') {
    const r = .239*(.58+.42*alpha)
    g.sprite(e.tip,Shape.Glow,r*1.33,color,.77*alpha)
    g.sprite(e.tip,Shape.Seal,r,color,alpha,time*3.92)
    g.sprite(e.tip,Shape.Glint,r*.17,PEARL,.92*alpha,0,.24,r*.29,-time*2)
    return
  }
  const tick = time*TAU*2.66
  const yaw = -.43
  const center = g.point(-.129,1.318,-.614)
  const radius = .911*(.55+.45*smooth(0,.27,u))*(1-.3*smooth(.82,1,u))
  g.vertical(center,Shape.Clock,radius,radius,yaw,color,.94*alpha)
  for (let i=0;i<3;i++) {
    const a = i===0 ? 1.05-.71*time : i===1 ? 3.82-time*1.81 : Math.PI*.5-tick+TAU*1.06134
    const c = i===2 ? cyan : GOLD
    const r = radius*(i===0 ? .418 : i===1 ? .66 : .819)
    const thick = i===2 ? .012 : .022
    const back = arcPoint(g,center,a+Math.PI,radius*.123,yaw)
    const end = arcPoint(g,center,a,r,yaw)
    g.line(back,end,thick,c,alpha,thick*.43,alpha)
    g.sprite(end,Shape.Glint,.052,c,alpha,0,.28,.079)
  }
  g.sprite(center,Shape.Glow,.19,GOLD,.75*alpha)
  g.sprite(center,Shape.Planet,.049,amber,alpha)
  for (let i=0;i<12;i++) {
    const a = i*TAU/12
    const p = arcPoint(g,center,a,radius*.679,yaw)
    g.sprite(p,Shape.Glint,.035,PEARL,alpha,0,.18,.05,a)
    if (i%2===0) {
      const q = arcPoint(g,center,a+time*1.45,radius*1.057,yaw)
      q.y += .046*Math.cos(tick+i)
      g.sprite(q,Shape.Glint,.073,cyan,.98*alpha,0,.23,.097,-time*4)
    }
  }
}

const stars = [
  [.88,1.49,.27],[.621,1.76,.41],[.682,1.974,.27],[.313,2.107,.366],
  [-.063,2.018,.38],[-.374,1.829,.31],[-.60,1.91,.34],[-.798,1.672,.24],
]

function atlas(g: Ink, e: Spell) {
  const phase = e.u*TAU
  for (let i=0;i<stars.length;i++) {
    const [x,y,z] = stars[i]
    const p = g.point(x+.019*Math.cos(phase+i),y-.041+.014*Math.sin(phase*2+i),z)
    const f = .49+.51*Math.max(0,Math.cos(phase-(.19+.081*i)*TAU))**7
    const c = i===3 ? GOLD : cyan
    g.curve[i] = p
    if (i) g.line(g.curve[i-1],p,.0054,c,.68*f)
    if (i===3) g.line(g.curve[1],p,.0037,c,.69*f)
    if (i===7) g.line(g.curve[5],p,.0037,c,.69*f)
    g.sprite(p,Shape.Glow,.14,c,.71*f)
    g.sprite(p,Shape.Glint,i===3 ? .104 : .072,c,f,0,.28,i===3 ? .143 : .099,.19)
  }
}

function choir(g: Ink, e: Spell, left: Vector3, right: Vector3) {
  const { age, alpha, color } = e
  for (let i=0;i<4;i++) {
    const angle = Math.PI*(.19+i*.5)
    const p = g.point(Math.cos(angle)*.925,.025,Math.sin(angle)*.837)
    const hand = p.x>0 ? left : right
    const c = i%2===0 ? color : GOLD
    g.floor(p,Shape.Seal,.244,c,alpha,age*.81)
    g.sprite(p,Shape.Glow,.233,c,.51*alpha)
    let prev = p
    for (let j=1;j<=29;j++) {
      const v = j/29
      const q = g.point().lerpVectors(p,hand,v)
      const r = .114*Math.sin(v*Math.PI)
      q.y += .412*Math.sin(Math.PI*v)
      q.x += r*Math.cos(v*TAU*1.34+age*2.65)
      q.z += r*Math.sin(v*TAU*1.34+age*2.65)
      g.line(prev,q,.0072,c,.56*alpha)
      const k = Math.cos((v-age*.52)*TAU*1.46)
      if (k>.781) g.sprite(q,Shape.Glint,.061,c,(k-.78)*3.78*alpha)
      prev = q
    }
    g.sprite(hand,Shape.Glow,.172,c,.6*alpha)
  }
}

function gate(g: Ink, e: Spell) {
  const { age, u, color, alpha } = e
  const width = .545 * (.026+.974*smooth(.1,.54,u))*smooth(1,.819,u)
  const height = .972 * smooth(0,.33,u)*smooth(1,.88,u)
  const p = g.point(.803,1.039,.168)
  const yaw = -.311
  g.vertical(p,Shape.Gate,width,height,yaw,color,alpha,age*2,.98)
  g.floor(g.offset(p,0,-1.017,0),Shape.Glow,width*1.29,color,.41*alpha)
  for (let j=0;j<12;j++) {
    const a = j*TAU/12+.7*age
    const q = arcPoint(g,p,a,width*.882,yaw,height*.882)
    g.sprite(q,Shape.Glow,.116,GOLD,.53*alpha)
    g.sprite(q,Shape.Glint,.043,PEARL,.88*alpha)
    const t = (age*.815+noise(e.seed,j))%1
    const radius = .75*(1-t)
    const star = arcPoint(g,p,a+t*2.54,width*radius,yaw,height*radius)
    star.z += .042
    g.sprite(star,Shape.Glint,.031,color,alpha*Math.sin(t*Math.PI))
  }
}

function eclipse(g: Ink, e: Spell) {
  const { alpha, age, u } = e
  const center = g.point(.198,1.684,-.692)
  const r = 1.137*(.35+.65*smooth(.0,.49,u))*smooth(1,.828,u)
  const offset = 1.87*(1-smooth(.13,.56,u)) - 1.31*smooth(.73,1,u)
  const yaw = -.32
  g.vertical(center,Shape.Eclipse,r,r,yaw,GOLD,alpha,offset,1)
  for (let j=0;j<24;j++) {
    const a = j*TAU/24 + age*.16
    const p = arcPoint(g,center,a,r*.677,yaw)
    const q = arcPoint(g,center,a,r*(j%3 ? .754 : .912),yaw)
    const f = alpha*(.68+.28*Math.sin(age*4+j))
    g.line(p,q,.012,GOLD,f,.001,0)
    if (j%3===0) g.sprite(q,Shape.Glint,.059,PEARL,f)
  }
}

/** Every diagram is anchored to the choreography and uses the same
 * normalized timeline as the body. Supplementary sparks reuse the common FX. */
export function celestial(g: Ink, e: Spell, rig: Rig, local: Matrix4) {
  const { anchor, kind } = e.cue
  const joint = (name: 'gripL'|'gripR'|'root') =>
    g.point().setFromMatrixPosition(rig.bones[name].matrixWorld).applyMatrix4(local)
  switch (e.motion.id) {
    case 'meridian-trace':
      if (kind!=='rune' || anchor!=='gripR') return false
      inscription(g,e)
      break
    case 'orrery-call':
      if (kind!=='heal') return false
      orrery(g,e,joint('gripR'))
      break
    case 'blink-coordinates':
      if (kind!=='shadow') return false
      scan(g,e,joint('root'))
      break
    case 'arrested-second':
      if (kind!=='rune') return false
      clockwork(g,e)
      break
    case 'polar-guidance':
      if (anchor!=='head') return false
      atlas(g,e)
      break
    case 'chorus-circle':
      if (kind!=='heal') return false
      choir(g,e,joint('gripL'),joint('gripR'))
      break
    case 'vesper-gate':
      if (kind!=='rune') return false
      gate(g,e)
      break
    case 'totality-overture':
      if (kind!=='shadow') return false
      eclipse(g,e)
      break
    default: return false
  }
  return true
}
