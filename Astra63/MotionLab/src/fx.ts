import { Group, Matrix4 } from 'three'
import type { Rig } from './rig'
import type { Effect, Motion } from './types'
import { celestial } from './fx/celestial'
import { fire, frost, lightning } from './fx/elements'
import { Ink } from './fx/ink'
import { dust, heal, impact, rune, shadow, tracer } from './fx/particles'
import { slash, Spell } from './fx/path'

const draw: Record<Effect, (ink: Ink, event: Spell) => void> = {
  slash, spark: impact, burst: impact, dust, heal, rune, shadow, fire, frost, lightning,
}

/** Update after rig.apply(). Every channel is evaluated from normalized time,
 * including historical strike anchors, so reverse play and seeks need no reset. */
export function createFx(rig: Rig, motion: Motion) {
  const group = new Group()
  group.name = 'Arcana'
  group.matrixAutoUpdate = false
  const cues = (motion.cues ?? []).map((cue, i) => new Spell(motion, cue, i))
  const local = new Matrix4()
  const arrow = motion.weapon === 'bow' ? rig.group.getObjectByName('bowArrow') : undefined
  let ink: Ink | undefined
  function begin() {
    if (!ink) {
      ink = new Ink()
      group.add(ink.mesh)
    }
    local.copy(rig.group.matrixWorld).invert()
    group.matrix.copy(rig.group.matrix)
    group.matrixWorldNeedsUpdate = true
    ink.begin()
    return ink
  }

  function update(t: number) {
    if (t === 1 && motion.loop) t = 0
    let batch: Ink | undefined
    if (arrow && arrow.scale.z > .01) {
      const shot = motion.shots?.find(s => t > s.release && t < s.end)
      if (shot) {
        batch = begin()
        tracer(batch,arrow,(t-shot.release)*motion.duration,(shot.end-t)*motion.duration)
      }
    }
    for (const e of cues) {
      const { at, end, kind } = e.cue
      // A lamp stays lit when the player pauses on the final one-shot frame.
      const restingLamp = t === 1 && end === 1 && motion.weapon === 'lantern' && kind === 'heal'
      if (!(t >= at && (t < end || restingLamp) && e.size > 0)) continue
      batch ??= begin()
      e.update(rig, local, t)
      if (motion.group === 'ritual' && celestial(batch,e,rig,local)) continue
      draw[kind](batch, e)
    }
    if (batch) batch.end()
    else if (ink) ink.mesh.visible = false
  }

  function dispose() {
    ink?.mesh.geometry.dispose()
    group.clear()
    ink = undefined
  }

  return { group, update, dispose }
}
