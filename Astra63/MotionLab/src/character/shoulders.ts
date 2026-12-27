import { type Forge, brass, dark, deep, edge, fold, glint, gold, hide, ink, iron, ivory, jade, russet, sea, silver, sky, tide } from './forge'

export function shoulders(f: Forge, group: string) {
  for (const side of ['L', 'R'] as const) {
    f.joint(`upperArm${side}`, side === 'L' ? 1 : -1)
    if (['arcane', 'cleric', 'ritual', 'druid'].includes(group)) mantle(f, group === 'cleric')
    else if (['rogue', 'archer', 'travel', 'daily', 'monk', 'traverse', 'lantern'].includes(group)) light(f, group, side === 'L')
    else if (['guardian', 'berserker', 'boss', 'hammer'].includes(group)
      || (group === 'greatsword' && side === 'L')) heavy(f, group)
    else pauldron(f)
  }
}

function pauldron(f: Forge) {
  // A floating second lame behind the domed pauldron lets the upper arm read
  // clearly against the chest, even in a foreshortened attack.
  f.shell([
    [-19, 86, 97, 15], [-71, 92, 102, 15, 0, 3, 19],
    [-91, 90, 98, 16, 0, 4, 30], [-99, 89, 96, 16, 0, 4, 30],
    [-107, 82, 89, 15, 0, 4, 30],
  ], [iron, sky, edge, dark], 12, .9)
  f.shell([
    [96, 27, 34, 1], [85, 57, 67, 4, 0, 0, 4], [62, 82, 90, 12, 0, 1, 12],
    [25, 98, 111, 18, 0, 3, 13], [-21, 103, 118, 22, 0, 2, 15],
    [-41, 102, 117, 24, 0, 6, 20], [-46, 104, 118, 24, 0, 6, 21],
    [-60, 102, 116, 24, 0, 6, 23], [-65, 95, 108, 23, 0, 6, 23],
  ], [ivory, ivory, ivory, ivory, silver, glint, gold, brass], 12, .86, .77)
  // A narrow gold ridge wraps from the leading to trailing edge.
  f.surface([
    [[-4, -42, 117], [-4, 19, 113], [-6, 62, 91], [-12, 86, 66], [-18, 96, 28],
      [-18, 96, -28], [-12, 86, -66], [-6, 62, -91], [-4, 19, -113], [-4, -42, -117]],
    [[6, -43, 119], [6, 20, 114], [4, 61, 92], [-2, 86, 67], [-8, 98, 30],
      [-8, 98, -30], [-2, 86, -67], [4, 61, -92], [6, 20, -114], [6, -43, -119]],
  ], [gold], false, .4)
  f.panel([
    [107, 46, 0], [112, 11, 54], [115, -39, 63], [128, -81, 0],
    [115, -39, -63], [112, 11, -54],
  ], [136, -22, 0], iron, gold, .18, [1, 0, 0])
  f.gem([134, -22, 0], 27, 40, true, false)
}

function mantle(f: Forge, bishop: boolean) {
  f.shell([
    [84, 38, 52], [45, 84, 91, 8, 0, 0, 17],
    [-51, 92, 111, 19, 0, -6, 26], [-91, 95, 114, 23, 0, -8, 48],
    [-102, 95, 114, 23, 0, -8, 48], [-114, 90, 107, 20, 0, -8, 48],
  ], bishop ? [ivory, silver, ivory, gold, brass] : [deep, fold, sea, gold, deep], 12, .85, .35)
  f.shell([
    [94, 47, 55, -14, 0, 0, 5], [74, 76, 86, -4, 0, 0, 7],
    [33, 104, 111, 11, 0, -10, 8], [5, 122, 119, 23, 0, -10, -14],
    [-2, 122, 119, 23, 0, -10, -14], [-19, 115, 116, 22, 0, -10, -9],
    [-42, 103, 113, 17, 0, -8, 3],
  ], bishop ? [gold, ivory, ivory, glint, gold, silver] : [tide, sea, sea, gold, deep, fold], 12, .85, .64)
  // A travelling star on the outer flounce.
  f.panel([
    [139, 12, 0], [105, -12, 64], [113, -87, 49], [123, -151, 0],
    [113, -87, -49], [105, -12, -64],
  ], [134, -65, 0], bishop ? sea : ink, gold, .19, [1, 0, 0])
  f.gem([134, -64, 0], 23, 48, true, false)
  f.panel([
    [-20, 42, 106], [14, 13, 124], [37, -6, 121], [16, -45, 117],
    [-16, -51, 108], [-30, 3, 105],
  ], [2, -6, 126], bishop ? ivory : deep, gold, .2)
  f.gem([0, -9, 126], 13, 21, false, false)
}

function light(f: Forge, group: string, left: boolean) {
  const traveller = group === 'daily' || group === 'travel' || group === 'lantern'
  const monk = group === 'monk'
  const ranger = group === 'archer'
  f.shell([
    [77, 27, 39, -1], [59, 54, 68], [23, 80, 92, 5],
    [-24, 89, 96, 9, 0, 6, 11], [-84, 83, 91, 9, 0, -3, 20],
    [-98, 84, 90, 9, 0, -4, 20], [-110, 76, 83, 6, 0, -4, 20],
  ], monk ? [sea, tide, sea, sea, gold, deep] : [ink, fold, fold, ink, edge, dark], 12)
  if (monk || traveller || (ranger && !left)) {
    f.shell([
      [89, 48, 58, -10, 0, 0, 5], [55, 80, 91, -3, 0, -3, 3],
      [-8, 97, 105, 10, 0, -7, 19], [-17, 96, 105, 10, 0, -7, 19],
      [-25, 94, 101, 10, 0, -7, 19],
    ], monk ? [sea, sea, tide, deep] : [sky, silver, gold, brass], 12)
    if (!monk) {
      f.shell([
        [-48, 88, 97, 11, 0, -4, 6], [-59, 87, 96, 11, 0, -4, 6],
        [-76, 86, 95, 11, 0, -4, 6],
      ], [russet, hide], 12)
      f.gem([99, -66, 0], 21, 23, true, false)
    }
    return
  }
  // Overlapping leather leaves give the bow and daggers narrower shoulders.
  f.shell([
    [5, 78, 92, 3], [-21, 94, 98, 12, 0, 7, 18],
    [-51, 96, 102, 14, 0, 8, 39], [-59, 94, 100, 14, 0, 8, 39],
  ], [edge, iron, gold], 10, .8)
  f.shell([
    [90, 31, 40, -17], [73, 61, 73, -8, 0, 1, 5],
    [42, 86, 97, 2, 0, 2, 14], [11, 100, 107, 14, 0, 3, 18],
    [-14, 107, 108, 23, 0, 2, 19], [-23, 104, 109, 22, 0, 2, 19],
    [-28, 99, 101, 19, 0, 2, 18],
  ], [ivory, ivory, silver, sky, gold, brass], 10, .8)
  f.surface([
    [[-22, -17, 103], [-28, 37, 94], [-34, 75, 67], [-31, 92, 34], [-31, 92, -34], [-34, 75, -67], [-28, 37, -94], [-22, -17, -103]],
    [[7, -18, 111], [0, 42, 100], [-4, 74, 76], [-3, 92, 38], [-3, 92, -38], [-4, 74, -76], [0, 42, -100], [7, -18, -111]],
  ], ranger ? [hide] : [sea], false, .6)
  f.panel([
    [97, 50, 0], [106, -3, 49], [111, -50, 0], [106, -3, -49],
  ], [133, -11, 0], dark, gold, .18, [1, 0, 0])
  f.gem([133, -11, 0], 18, 26, true, false)
}

function heavy(f: Forge, group: string) {
  const spiked = group === 'boss' || group === 'berserker'
  f.shell([
    [12, 81, 97, 10], [-43, 93, 111, 20, 0, 4, 10],
    [-92, 100, 116, 24, 0, 3, 24], [-108, 100, 115, 24, 0, 2, 24],
    [-119, 95, 110, 21, 0, 2, 24],
  ], [dark, iron, edge, dark], 12, .7)
  f.shell([
    [103, 44, 58, 0, 0, 4, -4], [85, 81, 93, 12, 0, 3, -3],
    [64, 94, 110, 19, 0, 4, 0], [52, 100, 118, 22, 0, 7, 0],
    [18, 107, 127, 27, 0, 7, 7], [-45, 110, 129, 30, 0, 7, 13],
    [-49, 112, 131, 30, 0, 7, 13], [-66, 111, 130, 30, 0, 7, 13],
    [-75, 106, 126, 28, 0, 7, 12],
  ], [ivory, silver, gold, silver, ivory, glint, gold, brass], 12, .59, .49)
  f.panel([
    [115, 60, 0], [115, 35, 88], [128, -60, 80],
    [137, -114, 0], [128, -60, -80], [115, 35, -88],
  ], [152, -23, 0], iron, gold, .18, [1, 0, 0])
  f.gem([153, -22, 0], 40, 56, true, false)
  f.surface([
    [[-32, -52, 123], [-36, 33, 118], [-33, 79, 88], [-25, 105, 44],
      [-25, 105, -44], [-33, 79, -88], [-36, 33, -118], [-32, -52, -123]],
    [[-10, -54, 132], [-11, 34, 126], [-9, 81, 98], [-4, 106, 58],
      [-4, 106, -58], [-9, 81, -98], [-11, 34, -126], [-10, -54, -132]],
  ], [gold], false, .42)
  for (let i = 0; i < 3; i++) {
    f.ball([18 + 29 * i, -25, 131 - (i === 2 ? 6 : 0)], [7, 7, 5], gold, 6)
  }
  if (!spiked) {
    f.panel([
      [25, 71, 111], [64, 31, 127], [25, -13, 133], [-9, 29, 126],
    ], [26, 31, 138], iron, gold, .19)
    f.gem([25, 31, 137], 17, 24, false, false)
    return
  }
  // Horn roots are fitted into the ridgeline of the heavy cap.
  for (const z of [-61, 8, 76]) {
    const high = z === 8
    f.shell([
      [high ? 163 : 121, 3, 4, high ? 149 : 121, z],
      [93, 19, 21, 97, z], [77, 23, 27, 87, z],
      [66, 26, 30, 83, z], [36, 22, 28, 75, z],
    ], [gold, brass, glint, iron], 6, .9, .19)
  }
  f.gem([70, 2, 130], 20, 32, false, false)
  f.panel([
    [77, 12, 131], [102, 25, 122], [94, -6, 127], [79, -20, 131],
  ], [88, 5, 136], jade, gold, .24)
}
