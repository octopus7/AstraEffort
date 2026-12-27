import { BufferGeometry, Matrix4, Skeleton, SkinnedMesh } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Rig } from './rig'
import { joints } from './types'
import { Forge } from './character/forge'
import { paint, school } from './character/liveries'
import { cuirass } from './character/cuirass'
import { helm } from './character/helm'
import { hood } from './character/hoods'
import { arms, hands } from './character/arms'
import { legs } from './character/legs'
import { shoulders } from './character/shoulders'

function makeWarden() {
  const forge = new Forge()
  cuirass(forge)
  arms(forge, 'L')
  arms(forge, 'R')
  legs(forge, 'L')
  legs(forge, 'R')
  return { geometry: forge.build(), dyes: forge.dyes(), inverse: forge.inverse }
}

let shared: ReturnType<typeof makeWarden> | undefined
const uniforms = new Map<string, ReturnType<typeof uniform>>()
const patterns = new Map<string, ReturnType<typeof pattern>>()

const sharedPatterns = new Map([
  ['agility', 'sword'], ['reaction', 'sword'], ['stance', 'sword'],
  ['rest', 'sword'], ['dance', 'sword'], ['transitions', 'sword'],
  ['alchemy', 'lantern'], ['craft', 'hammer'], ['traverse', 'rogue'],
])

function pattern(base: ReturnType<typeof makeWarden>, group: string) {
  const extras = new Forge()
  const head = group === 'duelist' ? 'greatsword' : group === 'grimoire' ? 'arcane' : group
  if (['rogue', 'arcane', 'monk', 'daily', 'archer', 'travel', 'druid', 'lantern', 'ritual'].includes(head)) {
    hood(extras, head)
  } else helm(extras, head)
  shoulders(extras, group === 'grimoire' ? 'arcane' : group)
  hands(extras, group)
  const geometry = mergeGeometries([base.geometry, extras.build()])
  geometry.name = base.geometry.name + ' • ' + group
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  const dyes = new Uint8Array(geometry.getAttribute('position').count)
  dyes.set(base.dyes)
  dyes.set(extras.dyes(), base.dyes.length)
  return { geometry, dyes }
}

function uniform(base: ReturnType<typeof makeWarden>, group: string) {
  const key = sharedPatterns.get(group) ?? group
  if (!patterns.has(key)) patterns.set(key, pattern(base, key))
  const { geometry: source, dyes } = patterns.get(key)!
  // Schools with the same cut share vertex and index buffers. Only the
  // painted colour attribute varies, including in an exported GLB.
  const geometry = new BufferGeometry()
  geometry.name = base.geometry.name + ' • ' + group
  geometry.setIndex(source.index)
  for (const [name, attr] of Object.entries(source.attributes)) {
    geometry.setAttribute(name, name === 'color' ? attr.clone() : attr)
  }
  geometry.boundingBox = source.boundingBox
  geometry.boundingSphere = source.boundingSphere
  return { geometry, material: paint(geometry, dyes, group) }
}

/** One draw for the full armour set. Each actor owns only its pose and bone texture. */
export function dress(rig: Rig, group?: string): void {
  const base = shared ??= makeWarden()
  const role = school(group)
  if (!uniforms.has(role)) uniforms.set(role, uniform(base, role))
  const { geometry, material } = uniforms.get(role)!
  const skin = new SkinnedMesh(geometry, material)
  skin.name = 'Dawn Warden'
  const skeleton = new Skeleton(joints.map(name => rig.bones[name]), base.inverse.map(m => m.clone()))
  skin.bind(skeleton, new Matrix4())
  // Tracked by the gallery's card culler. The bind pose bounds don't follow a leap.
  skin.frustumCulled = false
  skin.castShadow = true
  skin.receiveShadow = true
  rig.group.add(skin)
}
