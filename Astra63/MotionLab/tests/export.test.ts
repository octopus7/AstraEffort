import { strict as assert } from 'node:assert'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { enableNodeExport } from '../scripts/node-export'
import { AnimationMixer, InterpolateDiscrete, LoopOnce, Quaternion, Skeleton, SkinnedMesh, Vector3 } from 'three'
import { bowNodes, springDuration, updateBow } from '../src/bow'
import { dress, equip, reach } from '../src/loadout'
import { bakeMotion, exportGlb } from '../src/export'
import archer from '../src/motions/archer'
import travel from '../src/motions/travel'
import { createRig } from '../src/rig'
import { joints, type Motion } from '../src/types'

const turn: Motion = {
  id: 'test-turn', title: '회전', en: 'Turn', group: 'test', duration: 1.137,
  weapon: 'sword', loop: false, cues: [], markers: [{ at: 0.5, label: '타격' }],
  sample(t) {
    const wave = Math.sin(2 * Math.PI * t)
    return {
      root: [5 * wave, (360 * t + 180) % 360 - 180, 2 * wave],
      move: [0.025 * wave, -0.19 + 0.03 * wave, -0.04 * wave],
      ankleL: [0.15, 0.08, 0.14], ankleR: [-0.15, 0.08, -0.14],
      footL: [2 * wave, 17, 0], footR: [0, -30, 0], poleR: [-0.3, 0.35, 0.9],
      upperArmR: [-45 + 35 * wave, 20 * wave, -30], forearmR: [-105, 8, 5],
      gripR: [12, t < 0.5 ? 179 : -179, 0],
    }
  },
}

test('baked tracks reproduce solved poses at all sampled frames, including the fractional end', () => {
  const clip = bakeMotion(turn)
  assert.equal(clip.name, turn.id)
  assert.equal(clip.duration, turn.duration)
  assert.equal(clip.tracks.length, joints.length + 1)
  assert.deepEqual(clip.userData, {
    weapon: 'sword', loop: false, fps: 60, markers: [{ time: turn.duration * 0.5, label: '타격' }],
  })
  const times = clip.tracks[0].times
  const ticks = new Set(times)
  for (let i = 0; i / 60 < turn.duration; i++) assert.ok(ticks.has(Math.fround(i / 60)))
  assert.equal(times.at(-1), Math.fround(turn.duration))
  const source = createRig()
  const playback = createRig()
  const mixer = new AnimationMixer(playback.group)
  const action = mixer.clipAction(clip)
  action.clampWhenFinished = true
  action.setLoop(LoopOnce, 1).play()
  for (let i = 0; i < times.length; i++) {
    const seconds = i === times.length - 1 ? turn.duration : times[i]
    source.apply(turn.sample(seconds / turn.duration))
    mixer.setTime(times[i])
    playback.group.updateMatrixWorld(true)
    for (const joint of joints) {
      const actual = playback.bones[joint].matrixWorld.elements
      const expected = source.bones[joint].matrixWorld.elements
      const error = Math.max(...actual.map((n, j) => Math.abs(n - expected[j])))
      assert.ok(error < 0.000001, `${joint} at frame ${i} differs by ${error}`)
    }
  }
})

test('unit quaternions follow continuous signs across wrapped Euler keys', () => {
  const clip = bakeMotion(turn, 30)
  for (const track of clip.tracks.slice(1)) {
    assert.equal(track.getValueSize(), 4)
    const prev = new Quaternion()
    const next = new Quaternion()
    for (let offset = 0; offset < track.values.length; offset += 4) {
      next.fromArray(track.values, offset)
      assert.ok(Math.abs(next.length() - 1) < 1e-6)
      if (offset > 0) assert.ok(prev.dot(next) >= 0, track.name)
      prev.copy(next)
    }
    // A full revolution has antipodal endpoints in continuous quaternion space.
    if (track.name === 'root.quaternion') assert.ok(prev.w < -0.99999)
  }
})

test('ordinary glTF interpolation keeps planted feet stable between samples', () => {
  const clip = bakeMotion(turn)
  const rig = createRig()
  const mixer = new AnimationMixer(rig.group)
  mixer.clipAction(clip).play()
  const times = clip.tracks[0].times
  for (let i = 1; i < times.length; i++) {
    mixer.setTime((times[i - 1] + times[i]) / 2)
    rig.group.updateMatrixWorld(true)
    for (const side of ['L', 'R'] as const) {
      const point = new Vector3().setFromMatrixPosition(rig.bones[`foot${side}`].matrixWorld)
      const target = new Vector3(...turn.sample(0)[`ankle${side}`]!)
      assert.ok(point.distanceTo(target) < 0.001, `foot${side} at interval ${i}`)
    }
  }
})

test('heel, ball and toe contacts stay within one millimetre through a walk and sprint', () => {
  const points = [new Vector3(0, -0.08, -0.072), new Vector3(0, -0.08, 0.156), new Vector3(0, -0.062, 0.19)]
  const hits = [0, 0, 0]
  for (const id of ['wayfarer-walk', 'dawn-sprint']) {
    const stride = travel.find(m => m.id === id)!
    const source = createRig(), playback = createRig()
    const mixer = new AnimationMixer(playback.group)
    mixer.clipAction(bakeMotion(stride)).play()
    for (let frame = 0; frame / 240 < stride.duration; frame++) {
      const seconds = frame / 240
      source.apply(stride.sample(seconds / stride.duration))
      mixer.setTime(seconds)
      playback.group.updateMatrixWorld(true)
      for (const foot of ['footL', 'footR'] as const) {
        points.forEach((point, i) => {
          const expected = point.clone().applyMatrix4(source.bones[foot].matrixWorld)
          if (Math.abs(expected.y) > 1e-5) return
          hits[i]++
          const actual = point.clone().applyMatrix4(playback.bones[foot].matrixWorld)
          assert.ok(actual.distanceTo(expected) < 0.001, `${id} ${foot} at ${seconds}s`)
        })
      }
    }
  }
  assert.ok(hits.every(count => count > 0), 'all three contact pivots sampled')
})

test('a fast hammer arc gets extra samples where linear playback would miss the tip', () => {
  const swing: Motion = {
    ...turn, weapon: 'hammer', group: 'hammer', duration: 1,
    sample: t => ({ gripR: [55 * Math.sin(8 * Math.PI * t), 0, 0] }),
  }
  const clip = bakeMotion(swing)
  const times = clip.tracks[0].times
  assert.ok(times.length > 61 && times.length <= 60 * 8 + 1)
  const source = createRig()
  const playback = createRig()
  const mixer = new AnimationMixer(playback.group)
  mixer.clipAction(clip).play()
  const tip = (rig: typeof source) => new Vector3(0, 0, reach(swing.weapon, 'R'))
    .applyMatrix4(rig.bones.gripR.matrixWorld)
  for (let i = 1; i < times.length; i++) {
    const t = (times[i - 1] + times[i]) / 2
    source.apply(swing.sample(t))
    mixer.setTime(t)
    playback.group.updateMatrixWorld(true)
    assert.ok(tip(source).distanceTo(tip(playback)) < 0.00251)
  }
})

test('short clips have both endpoints and float rounding never duplicates keys', () => {
  for (const [duration, fps, keys] of [[0.001, 30, 2], [1.1, 100, 111], [0.07, 100, 8]]) {
    const clip = bakeMotion({ ...turn, duration, sample: () => ({}) }, fps)
    const times = clip.tracks[0].times
    assert.equal(times.length, keys)
    assert.equal(times[0], 0)
    assert.equal(times.at(-1), Math.fround(duration))
    assert.ok(times.every((t, i) => i === 0 || t > times[i - 1]))
  }
})

test('invalid timing and nonfinite transforms fail before file serialization', () => {
  for (const value of [0, -1, Infinity, NaN]) {
    assert.throws(() => bakeMotion(turn, value), /fps/)
    assert.throws(() => bakeMotion({ ...turn, duration: value }), /duration/)
  }
  assert.throws(() => bakeMotion({ ...turn, sample: () => ({ move: [0, NaN, 1] }) }), /root.position/)
  assert.throws(() => bakeMotion({ ...turn, sample: () => ({ head: [0, 0, Infinity] }) }), /head.quaternion/)
})

test('invalid clip sets fail before requesting browser file APIs', async () => {
  await assert.rejects(exportGlb([]), /at least one motion/)
  await assert.rejects(exportGlb([turn, { ...turn, id: 'unarmed', weapon: 'none' }]), /same weapon/)
  await assert.rejects(exportGlb([turn, turn]), /unique/)
  await assert.rejects(exportGlb([{ ...turn, id: '' }]), /nonempty/)
  await assert.rejects(exportGlb([turn], 0), /fps/)
})

async function validatedGlb(motions: Motion[], fps = 60) {
  const data = await exportGlb(motions, fps)
  const validator = createRequire(import.meta.url)('gltf-validator')
  const { issues } = await validator.validateBytes(new Uint8Array(data))
  assert.equal(issues.numErrors + issues.numWarnings, 0, JSON.stringify(issues.messages))
  const header = new DataView(data)
  assert.equal(header.getUint32(0, true), 0x46546c67) // glTF
  assert.equal(header.getUint32(4, true), 2)
  assert.equal(header.getUint32(8, true), data.byteLength)
  assert.equal(header.getUint32(16, true), 0x4e4f534a) // JSON
  const end = 20 + header.getUint32(12, true)
  const json = JSON.parse(new TextDecoder().decode(data.slice(20, end)))
  assert.equal(header.getUint32(end + 4, true), 0x004e4942) // BIN
  return { json, header, binaryOffset: end + 8 }
}

test('GLB embeds the first school’s knight, weapon, palette and independently named actions', async t => {
  enableNodeExport(t)
  const first = { ...turn, group: 'travel' }
  const second = { ...turn, id: 'second-turn', group: 'sword', loop: true }
  const { json, header, binaryOffset } = await validatedGlb([first, second], 30)
  assert.equal(json.skins.length, 1)
  assert.deepEqual(json.skins[0].joints.map((i: number) => json.nodes[i].name), joints)
  const roots = json.scenes[0].nodes.map((i: number) => json.nodes[i])
  assert.equal(roots.length, 2)
  assert.equal(roots[0].name, 'root')
  assert.equal(roots[1].skin, 0)
  const reference = createRig()
  dress(reference, first.group)
  const skin = reference.group.children.find(node => node instanceof SkinnedMesh)!
  const colors = skin.geometry.getAttribute('color').array
  const primitive = json.meshes[roots[1].mesh].primitives[0]
  const attribute = json.accessors[primitive.attributes.COLOR_0]
  const view = json.bufferViews[attribute.bufferView]
  const start = binaryOffset + (view.byteOffset ?? 0) + (attribute.byteOffset ?? 0)
  const bytes = Buffer.from(header.buffer, start, colors.byteLength)
  assert.ok(bytes.equals(Buffer.from(colors.buffer, colors.byteOffset, colors.byteLength)))
  skin.skeleton.dispose()
  const hand = json.nodes.find((node: { name: string }) => node.name === 'gripR')
  assert.equal(json.nodes[hand.children[0]].name, 'sword')
  assert.ok(json.images.length >= 2)
  for (const image of json.images) {
    assert.equal(image.mimeType, 'image/png')
    const offset = binaryOffset + (json.bufferViews[image.bufferView].byteOffset ?? 0)
    assert.equal(header.getUint32(offset), 0x89504e47)
  }
  assert.equal(json.animations.length, 2)
  for (const [i, action] of json.animations.entries()) {
    assert.equal(action.name, i ? 'second-turn' : turn.id)
    assert.equal(action.channels.length, joints.length + 1)
    assert.equal(action.extras.fps, 30)
    assert.equal(action.extras.loop, Boolean(i))
    assert.equal(action.extras.markers[0].label, '타격')
  }
})

const volley: Motion = {
  ...turn, id: 'test-volley', group: 'archer', weapon: 'bow', duration: 1.9,
  shots: [
    { start: 0.072, release: 0.241, end: 0.395 },
    { start: 0.477, release: 0.734, end: 0.869 },
  ],
  sample(t) {
    return {
      root: [0, 85 * t, 0], move: [0.2 * t, -0.12, 0],
      upperArmL: [-80, 0, 0], forearmL: [-15, 0, 0], gripL: [95, 0, 0],
      upperArmR: [53, 0, -15], forearmR: [-153, 0, 0],
    }
  },
}

test('bow release and visibility use exact event times and a world-independent arrow', () => {
  const clip = bakeMotion(volley)
  const find = (name: string) => clip.tracks.find(t => t.name === name)!
  const position = find('bowArrow.position')
  const scale = find('bowArrow.scale')
  assert.equal(scale.getInterpolation(), InterpolateDiscrete)
  const at = (t: number) => position.times.indexOf(Math.fround(t * volley.duration))
  const point = (i: number) => new Vector3().fromArray(position.values, i * 3)
  const source = createRig()
  const playback = createRig()
  equip(source, 'bow')
  equip(playback, 'bow')
  const mixer = new AnimationMixer(playback.group)
  mixer.clipAction(clip).play()
  for (const shot of volley.shots!) {
    const start = at(shot.start), release = at(shot.release), end = at(shot.end)
    assert.ok(0 < start && start < release && release < end)
    const separation = at(shot.release + springDuration(volley, shot) / volley.duration)
    assert.ok(release < separation && separation < end)
    assert.ok(scale.values[(start - 1) * 3] < 0.001)
    assert.equal(scale.values[start * 3], 1)
    assert.equal(scale.values[(end - 1) * 3], 1)
    assert.ok(scale.values[end * 3] < 0.001)
    assert.ok(point(end).equals(point(end - 1)))
    source.apply(volley.sample(shot.release))
    const launch = new Vector3().setFromMatrixPosition(source.bones.gripR.matrixWorld)
    assert.ok(point(release).distanceTo(launch) < 1e-6)
    assert.ok(point(end).distanceTo(launch) > 1)

    // Sample from late flight back to the nock to rule out frame-history effects.
    for (let i = end - 1; i >= start; i--) {
      const t = i === start ? shot.start : i === release ? shot.release : position.times[i] / volley.duration
      source.apply(volley.sample(t))
      updateBow(source, volley, t)
      mixer.setTime(position.times[i])
      playback.group.updateMatrixWorld(true)
      for (const name of bowNodes) {
        const expected = source.group.getObjectByName(name)!.matrixWorld.elements
        const actual = playback.group.getObjectByName(name)!.matrixWorld.elements
        assert.ok(actual.every((v, j) => Math.abs(v - expected[j]) < 0.0002), `${name} at ${t}`)
      }
    }
  }
})

test('the longshot string follows the live nock as the arrow separates', () => {
  const shot = archer.find(m => m.id === 'archer-longshot')!
  const event = shot.shots![0]
  const departure = event.release * shot.duration + springDuration(shot, event)
  const source = createRig(), playback = createRig()
  equip(source, 'bow')
  equip(playback, 'bow')
  const mixer = new AnimationMixer(playback.group)
  mixer.clipAction(bakeMotion(shot)).play()
  const nock = (rig: typeof source) => new Vector3().setFromMatrixPosition(
    rig.group.getObjectByName('bowStringUpper')!.matrixWorld,
  )
  for (let step = -12; step <= 12; step++) {
    const seconds = departure + step / 1920
    source.apply(shot.sample(seconds / shot.duration))
    updateBow(source, shot, seconds / shot.duration)
    mixer.setTime(seconds)
    playback.group.updateMatrixWorld(true)
    assert.ok(nock(source).distanceTo(nock(playback)) < 0.0025)
  }
})

test('a bow GLB keeps the string and both limbs on the grip and the arrow at scene level', async t => {
  enableNodeExport(t)
  const hold = { ...volley, id: 'test-aim', shots: [{ start: 0, release: 1, end: 1 }] }
  const visible = bakeMotion(hold).tracks.find(a => a.name === 'bowArrow.scale')!
  assert.ok(visible.values.every(v => v === 1))
  const { json } = await validatedGlb([volley, hold])
  assert.deepEqual(json.animations[0].extras.shots, volley.shots!.map(({ start, release, end }) => ({
    start: start * volley.duration, release: release * volley.duration, end: end * volley.duration,
  })))
  const index = (name: string) => json.nodes.findIndex((node: { name: string }) => node.name === name)
  assert.ok(json.scenes[0].nodes.includes(index('bowArrow')))
  assert.ok(json.nodes[index('gripL')].children.includes(index('bow')))
  for (const name of bowNodes.slice(0, 4)) {
    assert.ok(json.nodes[index('bow')].children.includes(index(name)))
  }
  for (const clip of json.animations) {
    assert.equal(clip.channels.length, joints.length + 1 + 3 * bowNodes.length)
    for (const { sampler, target } of clip.channels) {
      const discrete = target.node === index('bowArrow') && target.path === 'scale'
      assert.equal(clip.samplers[sampler].interpolation, discrete ? 'STEP' : 'LINEAR')
    }
  }
})

test('large weapons and a hanging lantern remain attached to the animated main grip', async t => {
  enableNodeExport(t)
  for (const weapon of ['greatsword', 'hammer', 'lantern'] as const) {
    const { json } = await validatedGlb([{ ...turn, group: weapon, weapon }])
    const hand = json.nodes.find((node: { name: string }) => node.name === 'gripR')
    assert.equal(json.nodes[hand.children[0]].name, weapon)
    assert.equal(json.animations[0].channels.length, joints.length + 1)
  }
})

test('school props follow their grip and preserve the transparent flask in unarmed GLBs', async t => {
  enableNodeExport(t)
  for (const [group, grip, name] of [
    ['alchemy', 'gripR', 'potion'], ['grimoire', 'gripL', 'CelestialCodex'],
  ] as const) {
    const { json } = await validatedGlb([{ ...turn, group, weapon: 'none' }])
    const hand = json.nodes.find((node: { name: string }) => node.name === grip)
    const prop = json.nodes[hand.children[0]]
    assert.equal(prop.name, name)
    assert.ok(json.meshes[prop.mesh])
    if (group === 'alchemy') {
      const glass = json.nodes[prop.children[0]]
      assert.equal(glass.name, 'potion-glass')
      const material = json.materials[json.meshes[glass.mesh].primitives[0].material]
      assert.equal(material.alphaMode, 'BLEND')
      const alpha = material.pbrMetallicRoughness.baseColorFactor[3]
      assert.ok(alpha > 0 && alpha < 1)
    }
  }
})

test('modern groups use the Ranger and attach their equipment to the right grip', async t => {
  enableNodeExport(t)
  for (const [group, weapon] of [['rifle', 'rifle'], ['sidearm', 'pistol'], ['field', 'none']] as const) {
    const { json } = await validatedGlb([{ ...turn, group, weapon }])
    const actor = json.nodes.find((node: { skin?: number }) => node.skin === 0)
    assert.equal(actor.name, 'Ranger')
    const hand = json.nodes.find((node: { name: string }) => node.name === 'gripR')
    if (weapon === 'none') assert.equal(hand.children, undefined)
    else assert.equal(json.nodes[hand.children[0]].name, weapon)
    assert.equal(json.skins[0].joints.length, joints.length)
  }
})

test('parallel offline exports are reproducible and release only their own skeletons', async t => {
  enableNodeExport(t)
  const live = createRig()
  dress(live, turn.group)
  const skin = live.group.children.find(node => node instanceof SkinnedMesh)!
  const releases = t.mock.method(Skeleton.prototype, 'dispose')
  const disposed = () => assert.fail('shared geometry was disposed')
  skin.geometry.addEventListener('dispose', disposed)
  try {
    const [first, second] = await Promise.all([exportGlb([turn]), exportGlb([turn])])
    assert.ok(Buffer.from(first).equals(Buffer.from(second)))
    assert.equal(releases.mock.callCount(), 2)
    assert.ok(releases.mock.calls.every(call => call.this !== skin.skeleton))
  } finally {
    skin.geometry.removeEventListener('dispose', disposed)
    skin.skeleton.dispose()
  }
})
