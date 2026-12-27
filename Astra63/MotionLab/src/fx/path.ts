import { Color, Matrix4, Vector3 } from 'three'
import { createRig, type Rig } from '../rig'
import type { Cue, Effect, Motion, Weapon } from '../types'
import { muzzleHeight, reach } from '../loadout'
import { ICE, Ink, Shape, noise, sat, smooth } from './ink'

const palette: Record<Effect, string> = {
  slash: '#4edfff', spark: '#ffcb65', burst: '#ffbd61', dust: '#b6a189',
  fire: '#ff5722', frost: '#6bdfff', heal: '#58ffb8', lightning: '#72b7ff',
  rune: '#ffd477', shadow: '#a076ff',
}
const identity = new Matrix4()
let sampler: Rig | undefined
const isProjectile = (cue: Cue) =>
  cue.kind === 'fire' && cue.anchor.startsWith('grip') && (cue.scale ?? 1) >= 1.5

interface Path {
  base: Vector3[]
  tip: Vector3[]
  forward: Vector3
}

// A curve can be shared by the small preview and the full inspector.
// The probe is deliberately undressed, so it never walks the character meshes.
const baked = new WeakMap<Motion, WeakMap<Cue, Path>>()

/** Sample in rig-local metres, including the weapon offset along the grip.
 * Hand-to-elbow paths also let weaponless martial arts produce wind ribbons. */
function locate(rig: Rig, local: Matrix4, cue: Cue, length: number, base: Vector3, tip: Vector3,
                weapon: Weapon) {
  const a = cue.anchor
  const side = a.endsWith('L') ? 'L' : 'R'
  const bones = rig.bones
  if (a === 'chest' || a === 'head' || a === 'floor') {
    const joint = a === 'floor' ? 'root' : a
    // A flash on a solid target belongs on its front surface. Other spells
    // orbit the skeleton and therefore keep the anatomical centre.
    const contact = cue.kind === 'spark' || cue.kind === 'burst' || cue.kind === 'rune'
    const z = !contact || a === 'floor' ? 0 : a === 'head' ? .154 : .173
    tip.set(0, a === 'chest' ? .127 : a === 'head' ? .086 : 0, z)
      .applyMatrix4(bones[joint].matrixWorld).applyMatrix4(local)
    if (a === 'floor') tip.y = .018
    base.copy(tip)
    return
  }
  if (a === 'footL' || a === 'footR') {
    tip.set(0,-.032,.084).applyMatrix4(bones[a].matrixWorld).applyMatrix4(local)
    tip.y = Math.max(.015, tip.y)
    base.setFromMatrixPosition(bones[`shin${side}`].matrixWorld).applyMatrix4(local)
    return
  }
  const hand = bones[`grip${side}`].matrixWorld
  const held = length > 0 && (a.startsWith('tip') || cue.kind === 'slash')
  if (weapon === 'lantern' && a === 'tipR') {
    tip.set(0,-.245,0).applyMatrix4(hand).applyMatrix4(local)
    base.setFromMatrixPosition(hand).applyMatrix4(local)
  } else if (held) {
    const height = muzzleHeight(weapon)
    tip.set(0,height,length).applyMatrix4(hand).applyMatrix4(local)
    base.set(0,height,0).applyMatrix4(hand).applyMatrix4(local)
  } else {
    tip.setFromMatrixPosition(hand).applyMatrix4(local)
    base.setFromMatrixPosition(bones[`forearm${side}`].matrixWorld).applyMatrix4(local)
  }
}

function bake(motion: Motion, cue: Cue, length: number, space: Matrix4) {
  // Root displacements and ankle IK targets are world-space inputs. A caller
  // mounting the rig below a transform needs that same frame for old samples.
  const shared = identity.equals(space)
  let cache = baked.get(motion)
  if (!cache) baked.set(motion, cache = new WeakMap())
  const old = shared && cache.get(cue)
  if (old) return old
  const rig = sampler ??= createRig()
  rig.group.matrixAutoUpdate = false
  rig.group.matrix.copy(space)
  const local = shared ? identity : space.clone().invert()
  const span = cue.end - cue.at
  const seconds = span * motion.duration
  const tracked = (cue.kind === 'fire' && !isProjectile(cue))
    || (cue.kind === 'frost' && /^(grip|tip)/.test(cue.anchor))
    || (motion.id === 'meridian-trace' && cue.kind === 'rune' && cue.anchor === 'gripR')
  const n = cue.kind === 'slash' ? Math.min(256, Math.max(28, Math.ceil(seconds * 156)))
    : tracked ? Math.min(96, Math.ceil(seconds * 58)) : 0
  const path: Path = { base: [], tip: [], forward: new Vector3() }
  for (let i = 0; i <= n; i++) {
    const t = cue.at + span * i / Math.max(1, n)
    rig.apply(motion.sample(sat(t)))
    const base = new Vector3(), tip = new Vector3()
    locate(rig, local, cue, length, base, tip, motion.weapon)
    path.base.push(base)
    path.tip.push(tip)
    if (i === 0) {
      path.forward.set(0,0,1).applyQuaternion(rig.bones.root.quaternion)
      path.forward.y = 0
      path.forward.normalize()
    }
  }
  if (shared) cache.set(cue, path)
  return path
}

function sample(points: Vector3[], t: number, out: Vector3) {
  const x = sat(t) * (points.length - 1)
  const lo = Math.floor(x)
  const v = x - lo
  if (!v) return out.copy(points[lo])
  // Cubic Hermite interpolation of the world-space tip avoids flattening
  // tight turns. Use one-sided tangents at either end of the recorded arc.
  const prev = points[lo-1], a = points[lo], b = points[lo+1], next = points[lo+2]
  const da = v * (1-v) * (1-v) * (prev ? .5 : 1)
  const db = -v * v * (1-v) * (next ? .5 : 1)
  return out.lerpVectors(a,b,v*v*(3-2*v))
    .addScaledVector(b,da).addScaledVector(prev ?? a,-da)
    .addScaledVector(next ?? b,db).addScaledVector(a,-db)
}

export class Spell {
  readonly size: number
  readonly color: Color
  readonly bright: Color
  readonly dark: Color
  readonly seed: number
  readonly span: number
  readonly reach: number
  readonly projected: boolean
  readonly tip = new Vector3()
  readonly base = new Vector3()
  private path?: Path
  private space = identity
  u = 0
  age = 0
  alpha = 0

  constructor(readonly motion: Motion, readonly cue: Cue, index: number) {
    this.size = cue.scale ?? 1
    this.span = motion.duration * (cue.end - cue.at)
    this.color = new Color(cue.color ?? palette[cue.kind])
    this.bright = this.color.clone().lerp(ICE, .48)
    this.dark = this.color.clone().multiplyScalar(.18)
    this.reach = reach(motion.weapon, cue.anchor.endsWith('L') ? 'L' : 'R')
    this.projected = isProjectile(cue)
    this.seed = ((index + 1) * 10007 + Math.round(cue.at * 7531) + motion.id.length * 101)
  }

  private get samples(): Path {
    return this.path ??= bake(this.motion, this.cue, this.reach, this.space)
  }

  get start() { return this.samples.tip[0] }
  get forward() { return this.samples.forward }
  get floor() { return this.cue.anchor === 'floor' }
  get continuous() { return this.motion.loop && this.cue.at === 0 && this.cue.end === 1 }

  update(rig: Rig, local: Matrix4, t: number) {
    const { cue } = this
    if (!this.space.equals(rig.group.matrixWorld)) {
      this.space = rig.group.matrixWorld.clone()
      this.path = undefined
    }
    this.u = (t - cue.at) / (cue.end - cue.at)
    this.age = this.u * this.span
    this.alpha = this.continuous ? 1 : smooth(0, .095, this.u) * smooth(1, .77, this.u)
    locate(rig, local, cue, this.reach, this.base, this.tip, this.motion.weapon)
    if (this.motion.loop && cue.anchor === 'head' && cue.kind === 'spark') {
      this.tip.set(0,.211,0).applyMatrix4(rig.bones.head.matrixWorld).applyMatrix4(local)
    }
    if (this.projected) this.history(this.u, this.tip)
  }

  history(t: number, out: Vector3) {
    const path = this.samples
    if (this.projected) {
      t = sat(t)
      out.copy(path.tip[0]).addScaledVector(path.forward, 1.05 * t)
      out.y += .028 * Math.sin(Math.PI * t) - .127*t
      return out
    }
    return sample(path.tip, t, out)
  }

  blade(t: number, base: Vector3, tip: Vector3) {
    if (t >= this.u) {
      base.copy(this.base)
      tip.copy(this.tip)
    } else {
      sample(this.samples.base, t, base)
      sample(this.samples.tip, t, tip)
    }
  }
}

/** Each cross section is a historical blade pose. The last one uses the
 * displayed pose exactly. Both the trail and detached sparks survive seeking. */
export function slash(g: Ink, e: Spell) {
  const { u, span, color, size, seed } = e
  const window = Math.min(.88, .192 / span)
  const start = Math.max(0, u - window)
  const steps = Math.max(2, Math.ceil((e.reach > .60 ? 46 : 34) * (u - start) / window))
  const dt = (u - start) * span / steps
  const n = Math.min(e.reach ? .97 : 1.6, (e.reach > 1.12 ? .55 : e.reach > .6 ? .79 : .99) * size)
  const a = e.alpha * smooth(.005, .055, e.age)
  if (a < .002) return
  let prevTip = g.point(), prevBase = g.point()
  e.blade(start, prevBase, prevTip)
  prevBase.copy(prevTip)
  let distance = 0
  for (let i = 1; i <= steps; i++) {
    const v = i / steps
    const t = start + v * (u - start)
    const base = g.point(), tip = g.point()
    e.blade(t, base, tip)
    base.lerp(tip, 1 - n * Math.pow(v, .76))
    const travel = tip.distanceTo(prevTip)
    distance += travel
    const fade = a * smooth(.01, .67, travel/dt)
    if (fade > .004) {
      g.ribbon(prevBase, prevTip, base, tip, (i - 1) / steps, v, color, fade)
      g.line(prevTip, tip, .019 * size, color, .38 * v * v * fade)
      g.line(prevTip, tip, .0052 * size, e.bright, .85 * v * fade)
    }
    prevTip = tip
    prevBase = base
  }
  const power = a * smooth(.025, .28, distance)
  g.sprite(e.tip, Shape.Glow, .158 * size, color, .66 * power)
  g.sprite(e.tip, Shape.Glint, .079 * size, ICE, .8 * power, 0, .2, .12 * size, -.57)
  const count = Math.ceil(42 * span) + 4
  for (let i = 0; i < count; i++) {
    const birth = (i + noise(seed, i)) / count
    const time = (u - birth) * span / .165
    if (time < 0 || time >= 1) continue
    const p = e.history(birth, g.point())
    const offset = (noise(seed, i+80) - .5) * .20 * time * size
    p.x += offset
    p.y += (.35 * noise(seed,i+181) - .09) * time * size
    p.z += (noise(seed, i+117) - .5) * .26 * time * size
    const r = (.019 + .025 * noise(seed,i+220)) * size
    g.sprite(p, Shape.Glint, r, i%3 ? color : ICE, power * (1 - time*time))
  }
}
