import {
  AnimationClip, InterpolateDiscrete, NumberKeyframeTrack, Quaternion, QuaternionKeyframeTrack, Scene, SkinnedMesh,
  Vector3, VectorKeyframeTrack, type Object3D,
} from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { bowNodes, springDuration, updateBow } from './bow'
import { dress, equip, reach } from './loadout'
import { createRig, type Rig } from './rig'
import { createPartner, partnerPrefix } from './partner'
import { createRadio, radioNode } from './modern/handset'
import { createProp } from './modern/props'
import { modelsIn } from './generators'
import { romanceTracks, isRomance } from './romance/cast'
import { rad } from './pose'
import { joints, type Joint, type Motion } from './types'

function sampleTimes(motion: Motion, fps: number): number[] {
  const { duration, id } = motion
  if (!(fps > 0 && Number.isFinite(fps))) throw new RangeError('Invalid animation fps')
  if (!(Math.fround(duration) > 0 && Number.isFinite(Math.fround(duration)))) {
    throw new RangeError(`Invalid duration for ${id}`)
  }

  // Preserve the author's timing. A fractional final frame gets a shorter step.
  // glTF key times are float32 and must be strictly increasing.
  let last = Math.ceil(duration * fps)
  if (!Number.isSafeInteger(last) || last < 1 || last >= 2 ** 24) {
    throw new RangeError(`Invalid frame count for ${id}`)
  }
  if (last > 1 && Math.fround((last - 1) / fps) === Math.fround(duration)) last--
  const samples = Array.from({ length: last + 1 }, (_, i) => i === last ? 1 : i / fps / duration)
  if(motion.prop){
    // Keep the exact onset of named contacts and short changes in direction.
    // The same clock drives paired rigs, moving platforms and their children.
    const ticks=new Map(samples.map(t=>[Math.fround(t*duration),t]))
    for(const {at} of motion.markers)ticks.set(Math.fround(at*duration),at)
    return [...ticks.values()].sort((a,b)=>a-b)
  }
  if (motion.weapon !== 'bow' || !motion.shots?.length) return samples

  // Keep every regular tick, plus exact bow events and a short run of denser
  // keys for the fast acceleration and string rebound just after release.
  const byTime = new Map(samples.map(t => [Math.fround(t * duration), t]))
  const add = (t: number) => byTime.set(Math.fround(t * duration), t)
  for (const shot of motion.shots) {
    const { start, release, end } = shot
    if (!(0 <= start && start <= release && release <= end && end <= 1)) {
      throw new RangeError(`Invalid shot timing for ${id}`)
    }
    if (start > 0) add(Math.max(0, start - 0.0001 / duration))
    add(start)
    add(release)
    if (release === end) continue // Sustained aim.
    const flight = (end - release) * duration
    // The string changes direction at separation, often between regular keys.
    add(release + springDuration(motion, shot) / duration)
    for (let i = 1; i / 480 < Math.min(0.1, flight); i++) add(release + i / 480 / duration)
    add(end - Math.min(0.0001, flight / 2) / duration)
    add(end)
  }
  add(0)
  add(1)
  return [...byTime.values()].sort((a, b) => a - b)
}

/** Linear glTF playback interpolates local rotations. A small angular error at
 * the shoulder can miss a fast hammer impact by centimetres. Compare the actual
 * world-space paths at midpoints and subdivide only where the error is visible. */
function refineSamples(motion: Motion, ticks: number[]): number[] {
  const probes: [Joint, number, number][] = [['head', 0.08, 0]]
  for (const side of ['L', 'R'] as const) {
    probes.push(
      [`shin${side}`, 0, 0], [`foot${side}`, 0, 0],
      // The same heel, ball and rolled toe pivots used by the travel motions.
      [`foot${side}`, -0.08, -0.072], [`foot${side}`, -0.08, 0.156], [`foot${side}`, -0.062, 0.19],
      [`forearm${side}`, 0, 0], [`grip${side}`, 0, 0],
    )
    const length = reach(motion.weapon, side, motion.group)
    if (length) probes.push([`grip${side}`, 0, length])
  }
  if (motion.weapon === 'shield') probes.push(['gripL', 0.36, 0.11])
  if (motion.weapon === 'bow') probes.push(['gripL', 0.6, 0])
  if (motion.weapon === 'lantern') probes.push(['gripR', -0.405, 0])

  const result = [0]
  const blend = createRig()
  const a = new Vector3(), b = new Vector3()
  // Reuse one pose per recursion level, capping each tick at eight intervals.
  const levels = [createRig(), createRig(), createRig()]
  function refine(start: number, left: Rig, end: number, right: Rig, depth: number) {
    if (depth === levels.length || (end - start) * motion.duration < 1 / 480) return
    const t = (start + end) / 2
    const middle = levels[depth]
    middle.apply(motion.sample(t))
    blend.bones.root.position.lerpVectors(left.bones.root.position, right.bones.root.position, 0.5)
    for (const j of joints) {
      blend.bones[j].quaternion.slerpQuaternions(left.bones[j].quaternion, right.bones[j].quaternion, 0.5)
    }
    blend.bones.root.updateMatrixWorld(true)
    for (const [joint, y, z] of probes) {
      a.set(0, y, z).applyMatrix4(middle.bones[joint].matrixWorld)
      b.set(0, y, z).applyMatrix4(blend.bones[joint].matrixWorld)
      // Contact points need a tighter tolerance to prevent foot skating.
      const tolerance = a.y <= 0.025 ? 0.00065 : 0.0025
      if (a.distanceToSquared(b) <= tolerance * tolerance) continue
      refine(start, left, t, middle, depth + 1)
      result.push(t)
      refine(t, middle, end, right, depth + 1)
      break
    }
  }
  let left = createRig(), right = createRig()
  left.apply(motion.sample(0))
  for (let i = 1; i < ticks.length; i++) {
    right.apply(motion.sample(ticks[i]))
    refine(ticks[i - 1], left, ticks[i], right, 0)
    result.push(ticks[i])
    const old = left
    left = right
    right = old
  }
  return result
}

/** Bake solved local transforms. The destination only needs standard glTF TRS
 * playback, even for world-space ankles, pole targets and multiple full turns. */
export function bakeMotion(motion: Motion, fps = 60): AnimationClip {
  const { duration, id } = motion
  const samples = refineSamples(motion, sampleTimes(motion, fps))
  const times = Float32Array.from(samples, t => t * duration)
  const rig = createRig()
  const moving: Object3D[] = []
  if (motion.weapon === 'bow') {
    equip(rig, motion.weapon)
    for (const name of bowNodes) {
      const node = rig.group.getObjectByName(name)
      if (!node) throw new Error(`Missing bow part: ${name}`)
      moving.push(node)
    }
  }
  const arrow = moving.find(node => node.name === 'bowArrow')
  const vector = (node: Object3D) => ({ node, values: new Float32Array(times.length * 3) })
  const positions = [rig.bones.root, ...moving].map(vector)
  const prop=motion.prop?createProp(motion.prop):undefined
  const turning:Object3D[]=[]
  if(prop)for(const {node,track} of prop.pivots){
    if(track.position)positions.push(vector(node))
    if(track.rotation)turning.push(node)
  }
  const part = motion.part
  const partPositions = part ? new Float32Array(times.length*3) : undefined
  if(part?.rotation){
    equip(rig,motion.weapon,[part.name])
    turning.push(rig.bones.gripR.getObjectByName(part.name)!)
  }
  const scales = moving.map(vector)
  const rotations = [...joints.map(name => rig.bones[name]), ...moving, ...turning].map(node => ({
    node, values: new Float32Array(times.length * 4),
  }))
  const previous = new Quaternion()
  const q = new Quaternion()

  for (let i = 0; i < times.length; i++) {
    if (i && times[i] <= times[i - 1]) throw new RangeError(`Overlapping key times for ${id}`)
    const t = samples[i]
    rig.apply(motion.sample(t))
    prop?.apply(t)
    if(part && partPositions) partPositions.set(part.position(t),i*3)
    if(part?.rotation){
      const [x,y,z]=part.rotation(t)
      rig.bones.gripR.getObjectByName(part.name)!.rotation.set(rad(x),rad(y),rad(z),'YXZ')
    }
    if (arrow) updateBow(rig, motion, t)

    // The live bow parks an invisible arrow back at its rest. Retain its last
    // flight transform instead so it never flies backwards while disappearing.
    const held = i && arrow && arrow.scale.x < 0.5 ? arrow : undefined
    for (const { node, values } of positions) {
      if (node === held) values.copyWithin(3 * i, 3 * (i - 1), 3 * i)
      else node.position.toArray(values, 3 * i)
    }
    for (const { node, values } of scales) node.scale.toArray(values, 3 * i)
    const offset = 4 * i
    for (const { node, values } of rotations) {
      if (node === held) {
        values.copyWithin(offset, offset - 4, offset)
        continue
      }
      q.copy(node.quaternion).normalize()
      // Antipodal quaternions encode the same orientation. Keep adjacent signs
      // consistent so importers interpolating individual curves don't spin.
      if (i && q.dot(previous.fromArray(values, offset - 4)) < 0) {
        q.set(-q.x, -q.y, -q.z, -q.w)
      }
      q.toArray(values, offset)
    }
  }

  const tracks: AnimationClip['tracks'] = [
    ...positions.map(({ node, values }) => new VectorKeyframeTrack(`${node.name}.position`, times, values)),
    ...(part && partPositions ? [new VectorKeyframeTrack(`${part.name}.position`,times,partPositions)] : []),
    ...rotations.map(({ node, values }) => new QuaternionKeyframeTrack(`${node.name}.quaternion`, times, values)),
    ...scales.map(({ node, values }) => new VectorKeyframeTrack(
      `${node.name}.scale`, times, values, node === arrow ? InterpolateDiscrete : undefined,
    )),
  ]
  for (const track of tracks) {
    if (!track.values.every(Number.isFinite)) throw new Error(`Invalid ${track.name} in ${id}`)
  }
  const partner=motion.partner
  if(partner) {
    // Refine the second actor's contact points independently, but keep a
    // single glTF animation and time origin for both performers.
    const second=bakeMotion({...motion,weapon:'none',partner:undefined,part:undefined,prop:undefined,
      shots:undefined,sample:t=>partner.sample(t,motion.sample(t))},fps)
    for(const track of second.tracks){
      track.name=partnerPrefix+track.name
      tracks.push(track)
    }
    if(partner.compression) tracks.push(new NumberKeyframeTrack(
      'Partner.morphTargetInfluences',times,Float32Array.from(samples,partner.compression)))
    if(partner.radio) tracks.push(new VectorKeyframeTrack(
      radioNode+'.position',times,Float32Array.from(samples.flatMap(partner.radio))))
  }
  if(!motion.mannequin && isRomance(motion.group))tracks.push(...romanceTracks(motion,times))
  const clip = new AnimationClip(id, duration, tracks)
  clip.userData = {
    fps, weapon: motion.weapon, loop: motion.loop,
    markers: motion.markers.map(({ at, label }) => ({ time: at * duration, label })),
  }
  if(motion.modelKey!==undefined) clip.userData.modelKey=motion.modelKey
  if(motion.mannequin)clip.userData.mannequin=true
  if (motion.shots?.length) {
    clip.userData.shots = motion.shots.map(({ start, release, end }) => ({
      start: start * duration, release: release * duration, end: end * duration,
    }))
  }
  if(partner) clip.userData.partner={role:partner.role,prefix:partnerPrefix}
  if(motion.prop)clip.userData.prop={id:motion.prop.id,nodes:motion.prop.tracks.map(t=>t.name)}
  return clip
}

/** One GLB contains one clean bind pose, one weapon set and any number of
 * compatible clips. Never sample or reparent the currently displayed actor. */
export async function exportGlb(motions: Motion[], fps = 60): Promise<ArrayBuffer> {
  if (!motions.length) throw new Error('Select at least one motion')
  const { weapon } = motions[0]
  const ids = new Set<string>()
  for (const motion of motions) {
    if (motion.weapon !== weapon) throw new Error('All motions must use the same weapon')
    if (!!motion.mannequin!==!!motions[0].mannequin || isRomance(motion.group)!==isRomance(motions[0].group)) throw new Error('Incompatible character models')
    if (!!motion.partner!==!!motions[0].partner) throw new Error('All motions must use the same actor count')
    if (!!motion.partner?.radio!==!!motions[0].partner?.radio) throw new Error('Incompatible shared prop')
    if (motion.prop?.id!==motions[0].prop?.id) throw new Error('Incompatible scene props')
    if (!motion.id || ids.has(motion.id)) throw new Error('Motion IDs must be unique and nonempty')
    ids.add(motion.id)
  }

  const generatorModels = modelsIn(motions)
  const animations = motions.map(motion => bakeMotion(motion, fps))
  const rig = createRig()
  const scene = new Scene()
  if(Object.keys(generatorModels).length) scene.userData.generatorModels=generatorModels
  // A multi-school selection shares the first motion's character and palette.
  const first=motions[0]
  dress(rig, first.group,first.mannequin,!!first.prop||weapon!=='none'||first.group==='engineer')
  const skin = rig.group.children.find(node => node instanceof SkinnedMesh)
  if (!skin) throw new Error('Missing character skin')
  scene.name = `${skin.name || 'MotionLab'} - ${weapon}`
  const partner=first.partner?createPartner(motions.some(m=>m.partner?.compression),first.group,first.mannequin,!!first.prop):undefined
  try {
    equip(rig, weapon, motions.flatMap(m=>m.part?[m.part.name]:[]))
    // Skins stay at scene level. Give each paired root its own identity
    // parent so importers can create two independent armature objects.
    if(partner){
      rig.group.name='RangerRig'
      partner.group.name='PartnerRig'
      scene.add(rig.group,skin,partner.group,partner.skin)
    }else scene.add(...rig.group.children)
    if(motions[0].partner?.radio) scene.add(createRadio())
    if(motions[0].prop)scene.add(createProp(motions[0].prop).root)
    scene.updateMatrixWorld(true)
    const data = await new GLTFExporter().parseAsync(scene, { binary: true, trs: true, animations })
    if (!(data instanceof ArrayBuffer)) throw new Error('Expected a binary glTF file')
    return data
  } finally {
    // Geometry, textures and materials belong to the gallery's shared caches.
    scene.traverse(node=>{if(node instanceof SkinnedMesh) node.skeleton.dispose()})
    scene.clear()
  }
}
