import {
  type Forge, blue, brass, dark, deep, fold, glass, glint, gold, hide, ink, iron, ivory,
  jade, russet, sea, silver, sky, spark, tide,
} from './forge'
import { orbit } from './crowns'

/** Cloth silhouettes share a recessed mask and a luminous angular eye line. */
export function hood(f: Forge, group: string) {
  const wizard = group === 'arcane' || group === 'ritual'
  const ranger = group === 'archer' || group === 'druid'
  const assassin = group === 'rogue' || group === 'traverse'
  const monk = group === 'monk'

  f.joint('head')
  f.shell([
    [111, 68, 80, 0, 1], [51, 103, 109, 0, 10],
    [7, 105, 108, 0, 12], [-47, 93, 92, 0, 8], [-79, 48, 57],
  ], [ink, glass, glass, dark], 16, .87)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    f.surface([
      [[15, 20, 124], [40, 26, 120], [68, 34, 104], [81, 39, 91]],
      [[18, 9, 124], [40, 6, 120], [62, 13, 109], [79, 33, 92]],
      [[19, 7, 123], [40, 3, 119], [62, 10, 108], [79, 30, 91]],
    ], [spark, jade])
  }
  f.joint('head')
  // The veil wraps diagonally over the bridge of the mask.
  f.shell([
    [-1, 105, 110, 0, 11, -3, -6], [-8, 108, 113, 0, 14, -5, -6],
    [-38, 104, 108, 0, 12, -12, 10], [-48, 99, 102, 0, 9, -13, 9],
    [-55, 99, 108, 0, 9, -8, 6], [-80, 87, 91, 0, 7, -2, 0],
  ], assassin || monk ? [tide, sea, deep, sea, deep] : [blue, fold, ink, fold, ink], 16, .86)
  f.surface([
    [[-94, -24, 75], [-54, -9, 118], [0, 5, 131], [59, -10, 111], [95, -8, 74]],
    [[-91, -37, 78], [-53, -21, 121], [0, -7, 134], [58, -20, 116], [94, -25, 76]],
    [[-88, -48, 74], [-54, -51, 108], [0, -46, 129], [52, -49, 110], [90, -41, 76]],
  ], assassin || monk ? [sea, sea] : [fold, ink], false, .68)

  // The facings of the hood turn back from the opening, then flare over the cowl.
  const outer = ranger || monk ? sea : fold
  const hem = ranger ? tide : assassin ? sea : wizard ? gold : iron
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    f.surface([
      [[75, 67, 115], [106, 72, 78], [117, 78, -7], [86, 82, -91], [0, 83, -131]],
      [[84, 32, 97], [111, 31, 75], [119, 38, -12], [92, 42, -99], [0, 42, -135]],
      [[78, -20, 89], [116, -17, 57], [122, -14, -9], [99, -16, -100], [0, -21, -128]],
      [[66, -69, 89], [117, -73, 50], [124, -83, -17], [103, -80, -88], [0, -83, -118]],
      [[65, -78, 83], [114, -83, 46], [121, -90, -18], [99, -87, -89], [0, -89, -115]],
    ], [outer, outer, outer, hem], false, .42)
    f.surface([
      [[66, 63, 117], [83, 69, 112]],
      [[75, 32, 103], [94, 33, 94]],
      [[73, -24, 96], [89, -19, 84]],
      [[64, -77, 89], [84, -77, 77]],
    ], [hem, hem, hem])
  }
  f.joint('head')
  if (group === 'ritual') timepiece(f)
  else if (group === 'lantern') explorerHat(f)
  else if (wizard) sorcererHat(f)
  else if (ranger || assassin) pointedHood(f, ranger, group)
  else if (monk) headwrap(f)
  else travellerCap(f, group === 'travel')
}

function pointedHood(f: Forge, ranger: boolean, group: string) {
  f.shell([
    [206, 9, 10, 0, -96], [173, 52, 66, 0, -60],
    [146, 88, 111, 0, -22, -11], [111, 111, 139, 0, -5, -7],
    [75, 124, 142, 0, 1, 22], [64, 123, 141, 0, 2, 21],
    [55, 117, 136, 0, 0, 18],
  ], ranger ? [tide, sea, sea, sea, gold, deep] : [blue, fold, fold, fold, sea, ink], 14, .86, .53)
  f.panel([
    [0, 133, 113], [-31, 82, 145], [0, 32, 144], [31, 82, 145],
  ], [0, 82, 154], ranger ? deep : ink, ranger ? gold : sea, .23)
  f.gem([0, 80, 154], 16, 30, false, false, .25)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    f.panel([
      [90, 64, 101], [114, 52, 79], [122, 3, 56], [89, -55, 81], [85, -12, 97],
    ], [109, 18, 94], ranger ? deep : iron, ranger ? gold : brass, .18, [.8, 0, .8])
  }
  if (group === 'druid') {
    antlers(f)
  } else if (ranger) {
    f.joint('head', -1)
    feather(f)
    quiver(f)
  }
}

function sorcererHat(f: Forge) {
  f.shell([
    [98, 111, 111, 0, -12], [85, 159, 154, 0, -3, 10, 5],
    [84, 207, 191, 1, 0, 19, 21], [79, 211, 194, 1, 0, 19, 21],
    [71, 208, 192, 1, 0, 20, 21], [61, 128, 132, 0, -4, 7, 4],
  ], [fold, sea, glint, gold, deep], 20, 1, .89)
  f.shell([
    [304, 2, 3, -115, -118], [296, 15, 17, -91, -98],
    [269, 42, 47, -51, -63], [228, 56, 66, -21, -39],
    [197, 62, 75, -12, -24, 1, 10], [191, 68, 82, -9, -19, 2, 12],
    [150, 84, 99, -3, -13], [135, 104, 110, 0, -10],
    [126, 108, 115, 0, -9], [84, 129, 135, 0, -6],
    [76, 130, 136, 0, -6],
  ], [glint, sea, sea, fold, blue, fold, glint, gold, deep, gold], 12, .98, .75)
  f.shell([
    [175, 8, 11, 0, 73], [118, 39, 32, 0, 94], [81, 26, 28, 0, 116],
  ], [brass, gold], 8)
  f.panel([
    [0, 177, 84], [-42, 119, 112], [0, 73, 152], [42, 119, 112],
  ], [0, 116, 133], glint, gold, .28)
  f.gem([0, 115, 134], 23, 33, false, true, .53)
}

function headwrap(f: Forge) {
  f.shell([
    [166, 49, 56, 0, -6], [151, 83, 95, 0, -4],
    [119, 106, 118], [87, 117, 128, 0, 0, 4, -11],
    [73, 123, 130, 0, 0, 5, 8], [68, 121, 132, 0, 0, 6, 8],
    [49, 121, 129, 0, 0, 9, 6], [45, 116, 126, 0, 0, 10, 5],
  ], [ink, iron, fold, deep, tide, sea, gold], 14)
  f.shell([
    [224, 14, 20, 0, -83], [211, 31, 40, 0, -70], [173, 34, 37, 0, -53],
    [168, 36, 38, 0, -52], [151, 35, 38, 0, -49],
  ], [blue, fold, glint, gold], 10)
  f.gem([0, 57, 132], 17, 24, false, false)
  // Lacquer beads sit proud of the mantle in a shallow arc.
  f.joint('chest')
  for (let i = -5; i <= 5; i++) {
    const a = Math.abs(i) / 5
    f.ball([i * 26, 181 + a * a * 35, 134 - a * a * 54], [14, 14, 14], i % 3 ? hide : gold, 7)
  }
}

function travellerCap(f: Forge, field: boolean) {
  f.shell([
    [180, 27, 39, 42, -33], [164, 85, 87, 34, -28, 2, 2],
    [121, 121, 123, 17, -12, 2, 13], [88, 132, 131, 8, -7, 0, 17],
    [76, 122, 133], [71, 124, 136], [52, 124, 137], [47, 121, 132],
  ], [tide, sea, sea, deep, gold, hide, brass], 14)
  f.shell([
    [66, 109, 95, 0, 59, 17], [57, 116, 107, 0, 58, 16],
    [51, 113, 104, 0, 61, 16],
  ], [russet, hide], 14)
  f.joint('head', -1)
  f.gem([115, 80, 42], 20, 28, true, false)
  if (field) feather(f)
}

function feather(f: Forge) {
  f.sweep([
    [159, 219, -107, 2, 2], [155, 203, -52, 15, 29],
    [146, 164, -6, 14, 32], [128, 121, 23, 9, 18], [101, 71, 43, 4],
  ], [gold, ivory, silver, brass], 6, .2)
}

function antlers(f: Forge) {
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    f.sweep([
      [174, 239, -88, 2], [184, 198, -46, 8], [177, 153, -17, 12],
      [134, 108, -9, 16], [115, 83, 15, 18], [102, 67, 26, 21],
    ], [glint, gold, russet, hide, brass], 8)
    f.sweep([
      [216, 192, -18, 2], [208, 171, -12, 7], [178, 145, -13, 11],
    ], [glint, gold], 6)
    f.sweep([
      [144, 222, 7, 2], [133, 176, 17, 9], [139, 109, -10, 13],
    ], [gold, russet], 6)
    f.sweep([
      [194, 84, -1, 2], [158, 82, 21, 12, 23], [104, 63, 36, 8],
    ], [tide, sea], 6)
  }
}

function timepiece(f: Forge) {
  f.shell([
    [205, 14, 22, 0, -48], [173, 81, 89, 0, -29], [128, 111, 122, 0, -13],
    [88, 121, 135, 0, -5, 12], [68, 127, 138, 0, 1, 20],
    [58, 126, 138, 0, 1, 20], [51, 124, 134, 0, 0, 19],
  ], [tide, sea, sea, deep, gold, brass], 14)
  orbit(f, 179, 90, -113, 15, false)
  orbit(f, 152, 90, -110, 8, true)
  for (let i = -4; i <= 4; i++) {
    const angle = i * Math.PI / 6, u = Math.sin(angle), v = Math.cos(angle)
    f.sweep([
      [u * 197, 90 + v * 197, -113, i % 3 ? 3 : 6],
      [u * 173, 90 + v * 173, -113, i % 3 ? 6 : 10],
      [u * 149, 90 + v * 149, -113, 4],
    ], [gold, glint], 5)
  }
  f.panel([
    [-36, 157, 84], [36, 157, 84], [40, 78, 133], [0, 43, 144], [-40, 78, 133],
  ], [0, 101, 136], deep, gold, .28)
  f.gem([0, 105, 135], 22, 33, false, true, .5)
}

function explorerHat(f: Forge) {
  f.shell([
    [166, 54, 68, 0, -9], [152, 84, 99, 0, -6], [116, 112, 120, 0, -4],
    [108, 115, 124], [83, 123, 132], [67, 153, 158, 0, 0, 0, 4],
    [56, 164, 166, 0, 0, 0, 7], [49, 162, 164, 0, 0, 0, 7],
  ], [ivory, silver, gold, hide, sky, silver, brass], 16)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    f.sweep([
      [55, 107, 131, 28], [53, 107, 127, 34], [49, 106, 116, 37],
      [42, 104, 95, 38], [37, 104, 86, 33],
    ], [gold, brass, iron, hide], 12)
    f.sweep([[56, 107, 134, 23], [54, 107, 128, 26]], [jade], 12)
  }
}

function quiver(f: Forge) {
  f.joint('chest', -1)
  f.shell([
    [272, 69, 67, 129, -152], [260, 69, 66, 124, -151],
    [252, 63, 63, 121, -151], [229, 65, 63, 111, -152],
    [-44, 47, 45, -20, -142], [-62, 48, 46, -26, -142],
  ], [gold, brass, hide, russet, brass], 10)
  for (let i = 0; i < 3; i++) {
    const x = 135 + i * 39, y = 411 + (i === 1 ? 35 : 0), z = -160 + (i === 1 ? 27 : 0)
    f.shell([
      [y, 6, 6, x + 15, z], [y - 27, 6, 6, x + 6, z],
      [y - 91, 6, 6, x - 17, z], [254, 6, 6, x - 48, z],
    ], [gold, hide, russet], 6)
    f.shell([
      [y - 12, 8, 8, x + 10, z], [y - 31, 17, 15, x + 5, z],
      [y - 65, 11, 9, x - 9, z], [y - 84, 6, 6, x - 15, z],
    ], [ivory, sea, gold], 4)
  }
}
