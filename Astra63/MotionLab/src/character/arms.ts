import {
  type Forge, blue, brass, dark, deep, edge, fold, glint, glove, gold, hide, ink, iron,
  ivory, sea, silver, sky,
} from './forge'

export function arms(f: Forge, side: 'L' | 'R') {
  const sign = side === 'L' ? 1 : -1
  f.joint(`upperArm${side}`, sign)
  f.shell([
    [51, 53, 61], [1, 77, 78], [-102, 74, 77],
    [-173, 66, 74], [-225, 56, 64, -1, 3],
    [-265, 55, 60], [-293, 47, 53],
  ], [ink, fold, blue, fold, ink, fold], 10)
  f.shell([
    [-153, 70, 77, 0, 1, -4, -10], [-159, 72, 78, 0, 1, -4, -10],
    [-165, 72, 78, 0, 1, -4, -10], [-184, 69, 76, 0, 1, -4, -10],
    [-190, 68, 75, 0, 1, -4, -10], [-195, 66, 73, 0, 1, -4, -10],
  ], [brass, gold, deep, sea, ink], 10)
  f.panel([
    [72, -132, 0], [68, -154, 29], [63, -182, 18],
    [65, -191, 0], [63, -182, -18], [68, -154, -29],
  ], [79, -162, 0], hide, gold, .2, [1, 0, 0])
  f.fan([
    [79, -146, 0], [79, -161, 10], [79, -176, 0], [79, -161, -10],
  ], [83, -161, 0], glint, [1, 0, 0])
  f.shell([
    [-215, 62, 71, 0, 0, 4, 7], [-224, 62, 70, 0, 0, 4, 7],
    [-245, 61, 68, 0, 0, 2, -6], [-251, 59, 66, 0, 0, 2, -6],
  ], [edge, iron, dark], 10)

  f.joint(`forearm${side}`, sign)
  f.ball([0, 0, -2], [56, 58, 57], ink)
  f.shell([
    [44, 44, 45, 4, -14], [7, 64, 66, 4, -11],
    [-29, 69, 72, 3, -4], [-40, 65, 66, 1, -1],
  ], [iron, edge, dark], 10)
  f.panel([
    [60, 16, -12], [62, -3, 16], [66, -29, 15],
    [69, -42, -7], [64, -22, -39], [60, 7, -40],
  ], [76, -10, -12], iron, sky, .2, [1, 0, -.1])
  f.fan([
    [75, 1, -12], [75, -10, 0], [75, -21, -12], [75, -10, -24],
  ], [80, -10, -12], gold, [1, 0, 0])
  f.shell([
    [-21, 60, 61], [-81, 63, 67], [-165, 50, 55],
    [-221, 42, 47], [-267, 39, 41],
  ], [fold, ink, fold, glove], 10)
  // Flared vambrace. A pointed ridge on the back of the hand continues the
  // line of the blade, with a contrasting inset that tracks wrist rotation.
  f.shell([
    [-54, 66, 69, 0, 0, 13, -27], [-57, 74, 76, 0, 0, 13, -27],
    [-68, 74, 76, 0, 0, 13, -25], [-75, 70, 72, 0, 0, 13, -20],
    [-157, 55, 60, 1, 0, 8, 4], [-190, 50, 55, 0, 0, 6, 15],
    [-201, 52, 55, 0, 0, 6, 15], [-208, 47, 51, 0, 0, 6, 15],
  ], [glint, gold, brass, ivory, silver, sky, iron], 12, .84)
  f.panel([
    [77, -51, 0], [61, -95, 45], [50, -171, 32],
    [54, -207, 0], [50, -171, -32], [61, -95, -45],
  ], [74, -116, 0], iron, gold, .22, [1, 0, 0])
  f.panel([
    [77, -75, 0], [74, -109, 16], [68, -154, 0], [74, -109, -16],
  ], [79, -109, 0], sea, gold, .21, [1, 0, 0])
  f.surface([
    [[4, -92, 72], [14, -92, 72], [21, -91, 70]],
    [[4, -157, 62], [12, -154, 62], [19, -151, 60]],
    [[5, -192, 57], [8, -192, 57], [12, -191, 56]],
  ], [sky, sky])
  f.shell([
    [-211, 46, 51], [-217, 49, 52], [-235, 48, 50],
    [-243, 48, 50], [-249, 43, 45],
  ], [brass, iron, gold, brass], 10)

  f.joint(`hand${side}`, sign, `grip${side}`, ([, y]) => (-y - 15) / 56)
  f.shell([
    [15, 37, 39], [-16, 42, 46], [-43, 37, 47], [-65, 36, 50],
  ], [glove, glove, iron], 10)
  f.shell([
    [-7, 41, 46], [-14, 44, 48], [-25, 43, 49], [-29, 42, 48],
  ], [iron, edge, brass], 10)
}

export function hands(f: Forge, group: string) {
  for (const side of ['L', 'R'] as const) {
    f.joint(`grip${side}`, side === 'L' ? 1 : -1)
    if (['arcane', 'ritual', 'social', 'undead'].includes(group) || (group === 'boss' && side === 'L')) {
      openHand(f, group)
    } else fist(f)
  }
}

/** Gloved hands for casting and greeting. The gauntlet stops above the
 * metacarpal joints, so the thumb and separate tapered fingers read clearly. */
function openHand(f: Forge, group: string) {
  const gentle = group === 'social'
  const claw = group === 'undead'
  f.shell([
    [42, 30, 41], [21, 32, 47], [-1, 30, 51], [-22, 21, 47],
  ], [glove, glove, dark], 10, .69)
  f.surface([
    [[25, 24, 37], [34, 34, 20], [39, 37, 0], [34, 34, -20], [25, 24, -37]],
    [[27, 19, 40], [36, 27, 24], [41, 31, 0], [36, 27, -24], [27, 19, -40]],
    [[23, -9, 45], [33, -12, 24], [37, -14, 0], [33, -12, -24], [23, -9, -45]],
    [[20, -17, 44], [29, -19, 24], [34, -21, 0], [29, -19, -24], [20, -17, -44]],
  ], [gold, silver, iron], false, .47)
  f.gem([39, 9, 0], 13, 17, true, false)
  const lengths = [71, 78, 70, 55]
  for (let i = 0; i < lengths.length; i++) {
    const z = 35 - i * 23
    const splay = (1.4 - i) * (gentle ? 6 : 13)
    const end = -16 - lengths[i]
    const bend = gentle ? 9 : 15 + 3 * i
    if (claw) {
      const reach = end * .78
      f.sweep([
        [3, -12, z, 15, 11], [8, -31, z + splay * .33, 13, 11],
        [5, reach + 12, z + splay * .7, 11, 10],
        [-10, reach, z + splay, 11, 9], [-32, reach + 1, z + splay, 7, 6],
        [-53, reach + 15, z + splay * .84, 2],
      ], [iron, edge, dark, silver, ivory], 7, .4)
      continue
    }
    f.sweep([
      [3, -12, z, 15, 11], [4, -29, z + splay * .25, 13, 11],
      [2, end * .6, z + splay * .62, 11, 10],
      [-bend * .55, end + 10, z + splay * .91, 10, 9],
      [-bend, end, z + splay, 7, 7],
    ], [iron, edge, iron, glove], 7, .6)
  }
  f.sweep([
    [-10, 31, 32, 22, 19], [-23, 17, 42, 18, 17],
    [-36, -3, 55, 16, 14], [-42, -22, 66, 13, 12], [-43, -30, 69, 8, 8],
  ], [glove, iron, edge, claw ? silver : glove], 8, .6)
}

function fist(f: Forge) {
  f.shell([
    [43, 28, 43, 5], [24, 38, 53, 3], [-17, 41, 56, 1],
    [-40, 34, 50, 2], [-45, 30, 47, 3],
  ], [glove, glove, glove, dark], 10, .71)
  f.surface([
    [[31, 22, 44], [40, 33, 28], [47, 40, 0], [40, 33, -28], [31, 22, -44]],
    [[34, 18, 45], [43, 29, 29], [50, 36, 0], [43, 29, -29], [34, 18, -45]],
    [[37, -8, 48], [48, -9, 29], [55, -12, 0], [48, -9, -29], [37, -8, -48]],
    [[36, -15, 48], [45, -17, 29], [52, -21, 0], [45, -17, -29], [36, -15, -48]],
  ], [gold, silver, iron], false, .45)
  f.fan([
    [52, 26, 0], [51, 9, 18], [55, -7, 0], [51, 9, -18],
  ], [55, 9, 0], iron, [1, 0, 0])
  // Four folded fingers with individual articulated knuckle plates.
  for (let i = 0; i < 4; i++) {
    const z = 36 - i * 24
    f.shell([
      [3, 14, 10, -28, z], [-14, 20, 12, -27, z], [-34, 26, 12, -19, z],
      [-47, 30, 11, 4, z], [-49, 23, 10, 14, z],
    ], [glove, dark, iron, edge], 6, .6, .38)
    const outer = Math.abs(z) > 20 ? 42 : 47
    f.surface([
      [[outer, -14, z + 10], [outer, -14, z - 10]],
      [[outer + 2, -29, z + 10], [outer + 2, -29, z - 10]],
      [[38, -43, z + 10], [38, -43, z - 10]],
      [[32, -48, z + 9], [32, -48, z - 9]],
    ], [edge, sky, iron])
  }
  f.shell([
    [41, 17, 15, -24, 37], [29, 21, 22, -34, 34],
    [5, 19, 25, -41, 28], [-11, 15, 18, -43, 23],
  ], [glove, iron, glove], 8, .83)
}
