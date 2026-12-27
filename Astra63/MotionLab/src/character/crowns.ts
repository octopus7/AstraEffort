import { type Forge, brass, dark, deep, edge, glint, gold, iron, ivory, jade, sea, silver, sky, tide } from './forge'
import type { V } from '../types'

export function crown(f: Forge, group: string) {
  f.joint('head')
  switch (group) {
    case 'boss': return nightCrown(f)
    case 'berserker': return horns(f)
    case 'guardian': return greatHelm(f, false)
    case 'hammer': return greatHelm(f, true)
    case 'cleric': return sunCrown(f)
    case 'undead': return fallen(f)
    case 'greatsword':
    case 'lancer': return plumes(f, group === 'lancer')
    case 'dragoon': return dragon(f)
  }
  comb(f)
  if (group === 'spellblade') orbit(f, 158, 76, -104, 9, true)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    wing(f)
  }
}

function pivot(f: Forge) {
  f.sweep([
    [134, 22, 2, 41, 37], [129, 22, 2, 54, 50],
    [118, 22, 2, 57, 52], [98, 22, 2, 58, 55],
  ], [gold, brass, iron], 10)
  f.gem([136, 22, 2], 23, 34, true, false)
}

function nightCrown(f: Forge) {
  f.shell([
    [196, 11, 20, 0, -13], [149, 87, 89, 0, -10],
    [116, 107, 109, 0, -2, 9], [91, 117, 125, 0, 0, 11],
    [82, 118, 126, 0, 0, 12],
  ], [dark, iron, dark, gold], 12, .88, .2)
  f.sweep([
    [0, 252, 61, 2, 3], [0, 184, 89, 24, 26], [0, 135, 107, 42, 28],
    [0, 90, 119, 32, 19], [0, 47, 145, 5, 6],
  ], [gold, iron, gold, brass], 6, .14)
  f.gem([0, 125, 142], 27, 54, false, true, .23)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    // Two nested pairs of horns frame the central stone from every yaw.
    f.sweep([
      [171, 286, -80, 2], [184, 225, -63, 16, 17], [177, 166, -51, 27, 31],
      [146, 116, -26, 37, 42], [132, 99, -15, 41, 48], [102, 78, -6, 48, 52],
      [88, 48, 0, 47, 54],
    ], [glint, gold, iron, gold, dark, brass], 8, .22)
    f.sweep([
      [83, 222, -121, 2], [95, 175, -92, 19, 20], [86, 133, -61, 27, 32],
      [65, 106, -39, 29, 31],
    ], [gold, dark, iron], 6, .14)
    f.panel([
      [25, 110, 131], [79, 144, 91], [134, 177, 23], [104, 85, 83],
      [48, 69, 131],
    ], [78, 111, 113], iron, gold, .2, [.5, 0, 1])
    f.panel([
      [90, 4, 111], [112, 28, 69], [139, 7, 40], [122, -52, 31],
      [59, -109, 93], [61, -59, 113],
    ], [109, -33, 93], dark, gold, .12, [.9, 0, .8])
    pivot(f)
  }
}

/** A short, broad ram curl is distinct from the sorcerer's tall crown. */
function horns(f: Forge) {
  f.shell([
    [185, 15, 35], [171, 37, 65], [149, 60, 92, 0, 3],
    [121, 39, 108, 0, 6], [71, 20, 126, 0, 6],
  ], [gold, brass, iron, gold], 10, .75)
  f.gem([0, 85, 132], 23, 31, false, false)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    f.sweep([
      [209, 182, 79, 2], [215, 129, 76, 15], [215, 80, 47, 25],
      [200, 57, 8, 31], [165, 57, -20, 37], [147, 65, -24, 40],
      [118, 79, -27, 42], [84, 83, -24, 47],
    ], [glint, gold, ivory, silver, brass, gold, iron], 9, .58)
    pivot(f)
  }
}

function greatHelm(f: Forge, smith: boolean) {
  f.shell([
    [169, 59, 74, 0, -4], [155, 92, 99, 0, -2], [139, 107, 113],
    [128, 110, 116], [91, 117, 127, 0, 1, 15], [80, 118, 130, 0, 2, 18],
    [72, 116, 128, 0, 2, 18],
  ], [ivory, silver, sky, ivory, gold, iron], 12, .73, .45)
  f.sweep([
    [0, 66, -126, 16, 8], [0, 133, -107, 17, 11],
    [0, 170, -68, 18, 13], [0, 172, 48, 19, 14],
    [0, 144, 112, 18, 15], [0, 93, 128, 16, 12],
  ], [brass, gold, glint, gold, gold], 6)
  f.gem([0, 99, 141], 24, 29, false, false, .2)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    if (smith) {
      f.sweep([
        [165, 117, -8, 26, 31], [159, 107, -6, 33, 35],
        [154, 92, -6, 31, 33], [136, 65, -7, 26, 29], [109, 45, -5, 40],
      ], [glint, gold, iron, brass], 8, .14)
    } else {
      f.sweep([
        [108, 168, -65, 6, 16], [119, 118, -34, 18, 35],
        [125, 86, -7, 21, 41], [118, 24, 0, 20, 48],
      ], [gold, silver, sky], 6, .2)
      f.panel([
        [22, 138, 117], [70, 132, 109], [87, 96, 101], [32, 83, 129],
      ], [57, 109, 125], sea, gold, .21, [.45, 0, 1])
    }
    pivot(f)
    f.surface([
      [[8, 38, 152], [24, 45, 149], [24, 45, 143]],
      [[10, -54, 143], [24, -47, 141], [24, -47, 135]],
    ], [gold])
  }
}

function plumes(f: Forge, tall: boolean) {
  f.shell([
    [191, 34, 40, 0, -23], [173, 34, 44, 0, -21], [154, 44, 63, 0, -16],
    [129, 38, 77, 0, 0],
  ], [gold, brass, iron], 10)
  if (tall) {
    f.sweep([
      [0, 211, -196, 3, 7], [0, 243, -126, 26, 41], [0, 238, -54, 33, 49],
      [0, 215, 19, 30, 45], [0, 191, 49, 24, 36], [0, 152, 55, 20, 32],
    ], [tide, tide, sea, sea, deep], 10)
  } else {
    f.sweep([
      [0, 81, -216, 3], [0, 167, -199, 22, 27], [0, 216, -141, 36, 44],
      [0, 228, -55, 41, 52], [0, 214, -7, 34, 38], [0, 182, -19, 22, 24],
    ], [deep, sea, sea, tide, sea], 10)
  }
  f.gem([0, 95, 124], 21, 32, false, true, .43)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    if (tall) wing(f)
    else pivot(f)
  }
}

/** A gilded orbit made of bevelled concentric strips, with its own back face. */
export function orbit(f: Forge, radius: number, y: number, z: number, width: number, luminous: boolean) {
  const ring = (r: number, dz: number) => Array.from({ length: 40 }, (_, i): V => {
    const a = i * Math.PI / 20
    return [Math.cos(a) * r, y + Math.sin(a) * r, z + dz]
  })
  const inner = radius - width
  f.surface([
    ring(inner, -4), ring(inner, 2), ring(inner + 3, 6),
    ring(radius - 3, 6), ring(radius, 2), ring(radius, -4), ring(inner, -4),
  ], [brass, gold, luminous ? jade : glint, gold, brass, gold], true, .7)
}

function sunCrown(f: Forge) {
  orbit(f, 163, 76, -104, 12, false)
  f.sweep([
    [0, 233, 17, 3], [0, 183, 55, 26, 23],
    [0, 140, 91, 42, 26], [0, 75, 124, 29, 15],
  ], [glint, ivory, gold], 6, .23)
  f.gem([0, 111, 133], 21, 43, false, true, .37)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    for (let i = 0; i < 3; i++) {
      f.sweep([
        [152 + 18 * i, 199 - 37 * i, -79 + 4 * i, 2],
        [131 + 14 * i, 116 - 24 * i, -29 + 10 * i, 14, 19],
        [112 + 8 * i, 63 - 17 * i, 3 + 4 * i, 12, 24],
        [105, 28 - 13 * i, 11, 14, 21],
      ], [glint, ivory, gold], 6, .25)
    }
    pivot(f)
  }
}

function dragon(f: Forge) {
  f.sweep([
    [0, 192, -153, 2], [0, 193, -61, 23, 44],
    [0, 157, 37, 36, 56], [0, 101, 102, 21, 32],
  ], [gold, iron, gold], 6)
  f.gem([0, 94, 132], 20, 38, false, true, .39)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    f.sweep([
      [159, 202, -166, 3], [147, 157, -91, 17, 26], [122, 105, -21, 28, 37],
      [111, 80, 0, 32, 43], [90, 56, 22, 30, 38],
    ], [glint, gold, brass, iron], 7, .13)
    wing(f)
  }
}

function fallen(f: Forge) {
  // A broken, off-centre diadem and dark slits in a bone-coloured face plate.
  f.sweep([
    [-19, 169, -68, 8], [-6, 166, -20, 14], [0, 153, 62, 14], [0, 92, 123, 8],
  ], [brass, iron, brass], 6)
  f.gem([0, 85, 130], 19, 26, false, false)
  for (const sign of [1, -1]) {
    f.joint('head', sign)
    f.surface([
      [[1, -21, 149], [28, -19, 144], [52, -16, 139], [85, -9, 115]],
      [[1, -48, 147], [27, -45, 144], [51, -39, 137], [81, -33, 115]],
      [[1, -83, 121], [22, -79, 120], [41, -74, 111], [65, -66, 97]],
    ], [ivory, silver])
    for (let i = 0; i < 3; i++) {
      const x = 6 + i * 16, z = 149 - i * 3
      f.surface([
        [[x, -29, z + 1], [x + 6, -29, z]],
        [[x, -48, z + 1], [x + 6, -47, z]],
        [[x - 3, -73, 129 - i * 2], [x + 1, -73, 129 - i * 2]],
      ], [dark, dark])
    }
    f.panel([
      [113, 52, 52], [123, 47, -33], [118, 9, -52], [92, -57, -22], [111, -24, 48],
    ], [126, 12, 1], edge, brass, .2, [1, 0, 0])
  }
  f.joint('head')
  f.surface([
    [[-63, 138, 84], [-58, 137, 88]],
    [[-47, 111, 111], [-41, 109, 115]],
    [[-66, 96, 108], [-59, 95, 111]],
    [[-55, 67, 124], [-52, 68, 126]],
  ], [dark, dark, dark])
}

function comb(f: Forge) {
  // A gilt comb and a swept triangular teal crest. The backward rake creates
  // a recognisable silhouette in the rear and profile cameras.
  f.shell([
    [182, 12, 32, 0, -13], [167, 21, 78, 0, -2],
    [140, 20, 108, 0, 4], [102, 18, 122, 0, 6, 27],
    [68, 14, 121, 0, 13, 17],
  ], [glint, gold, gold, brass], 12, .76, .42)
  f.shell([
    [214, 5, 13, 0, -75], [206, 14, 45, 0, -56],
    [191, 23, 76, 0, -28], [164, 25, 102, 0, -9],
    [138, 20, 109, 0, -7], [126, 14, 108, 0, -5],
  ], [tide, tide, sea, sea, deep], 10, .76, .35)
  f.gem([0, 89, 127], 22, 35, false, false, .38)
}

function wing(f: Forge) {
  // Laminated wings are visible from both sides. Short enough to clear
  // raised wrists, with their tips inside the crest's ground clearance.
  f.panel([
    [111, -34, 34], [116, 27, 58], [107, 89, 17], [105, 57, -76],
    [106, 4, -87], [91, -56, -51],
  ], [124, 20, 0], silver, gold, .16, [1, 0, 0])
  const wing: [number, number, number][] = [
    [119, 4, 38], [120, 56, 43], [131, 112, -15], [147, 174, -96],
    [140, 104, -77], [132, 64, -50], [128, 36, -19],
  ]
  f.panel(wing, [138, 76, -5], gold, glint, .24, [1, 0, 0])
  f.fan(wing, [115, 75, -12], brass, [-1, 0, 0])
  f.panel([
    [125, 19, 17], [135, 55, -18], [144, 92, -111],
    [136, 47, -84], [124, 15, -44],
  ], [141, 43, -34], ivory, glint, .2, [1, 0, 0])
  f.gem([128, 20, 14], 23, 29, true, false)
}
