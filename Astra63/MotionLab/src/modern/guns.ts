import type { Mesh } from 'three'
import type { Rig } from '../rig'
import type { RiflePart, V, Weapon } from '../types'
import { Batch, finishes, type Point } from '../weapons/forge'

// gripR is the centre of the glove. Both models face +Z with +Y up.
const tip = { rifle: .548, pistol: .175 }
const bore = { rifle: .084, pistol: .063 }

/** Vertical offset from gripR to the bore, in the local weapon frame. */
export function muzzleHeight(weapon: Weapon): number {
  return weapon === 'rifle' || weapon === 'pistol' ? bore[weapon] : 0
}
const graphite = 0x303946, rubber = 0x1e2731, black = 0x10161c
const alloy = 0x53616b, rim = 0x899799, tan = 0xb8a480, umber = 0x83745b
const sand = 0xd4c197, amber = 0xffab49, red = 0xff632b, glass = 0x247681
const coating = finishes([rim, glass], [rubber, black, tan, umber, sand], [red])
coating.material.name = 'Graphite, field tan and reflex glass'
coating.material.emissiveMap!.name = 'Sight markers'

/** Side profiles are drawn as (forward, height) pairs in metres. */
class Body extends Batch {
  panel(points: Point[], halfWidth: number, color: number, edge = color) {
    this.plate(points, -halfWidth, halfWidth, color, edge)
  }

  // A bevel on the long edges catches the stage light, even on gallery cards.
  shell(back: number, front: number, bottom: number, top: number,
        w: number, bevel: number, color: number, x = 0) {
    const a = w - bevel
    this.plate([
      [x-a, bottom], [x+a, bottom], [x+w, bottom+bevel], [x+w, top-bevel],
      [x+a, top], [x-a, top], [x-w, top-bevel], [x-w, bottom+bevel],
    ], back, front, color, color, 'shield')
  }

  // Radial profiles also form the rims, recessed glass and dark bore.
  tube(y: number, rings: [z: number, radius: number, paint: number][], x = 0) {
    const point = (z: number, radius: number, i: number): V =>
      [x + radius*Math.cos(i*Math.PI/6), y + radius*Math.sin(i*Math.PI/6), z]
    for (let j = 1; j < rings.length; j++) {
      const [a, r, tint] = rings[j-1], [b, s] = rings[j]
      for (let i = 0; i < 12; i++) {
        this.quad(point(a,r,i), point(a,r,i+1), point(b,s,i+1), point(b,s,i), tint)
      }
    }
  }

  // A pair of small enamel flashes matches the unit insignia on the uniform.
  badge(z: number, y: number, x: number) {
    for (const u of [z, z+.011]) {
      this.plate([[u,y-.0065], [u+.004,y-.0065], [u+.009,y], [u+.004,y+.0065],
        [u,y+.0065], [u+.005,y]], -x, x, amber)
    }
  }

  pin(z: number, y: number, x: number) {
    const hex = (r: number) => Array.from({ length: 6 }, (_, i): Point =>
      [z + r * Math.cos(i*Math.PI/3), y + r * Math.sin(i*Math.PI/3)])
    this.panel(hex(.0055), x+.0015, alloy, graphite)
    this.plate(hex(.003), -x-.002, x+.002, black)
  }
}

function handle(b: Body) {
  b.panel([[-.012,.055], [.039,.045], [.025,.016], [.009,-.066],
    [-.037,-.071], [-.04,-.058], [-.019,.022]], .018, graphite, rubber)
  b.panel([[-.012,.03], [.019,.023], [.006,-.055], [-.029,-.058]],
    .019, rubber)
  for (let i = 0; i < 5; i++) {
    const z = -.026+i*.003, y = -.051+i*.013
    b.plate([[z,y], [z+.029,y+.003], [z+.029,y+.006], [z,y+.003]], -.02, .02, graphite)
  }
  b.panel([[-.041,-.063], [.01,-.058], [.012,-.072], [-.039,-.078]],
    .021, rubber, alloy)
  // Negative space separates the guard from the grip and the magazine.
  b.panel([[.019,.011], [.071,.011], [.078,.018], [.077,.049], [.07,.049],
    [.07,.022], [.067,.018], [.019,.018]], .011, graphite, rubber)
  b.panel([[.035,.05], [.046,.048], [.043,.033], [.05,.024], [.04,.028]],
    .005, alloy)
}

function stock(b: Body, fixed: Body) {
  fixed.tube(bore.rifle, [[-.198,.016,alloy], [-.067,.016,rubber], [-.067,.021,graphite],
    [-.045,.021,alloy]])
  b.shell(-.234,-.105,.058,.111,.024,.008,umber)
  b.panel([[-.235,.108], [-.217,.117], [-.123,.117], [-.104,.105],
    [-.119,.086], [-.221,.086]], .026, tan, sand)
  b.panel([[-.231,.095], [-.187,.072], [-.193,.033], [-.125,.065],
    [-.108,.064], [-.116,.048], [-.208,.001], [-.233,.003]], .019, umber)
  b.panel([[-.245,.006], [-.245,.106], [-.236,.114], [-.226,.111],
    [-.223,.015], [-.231,0]], .025, rubber, graphite)
  b.panel([[-.221,.071], [-.202,.067], [-.207,.024], [-.219,.019]], .02, rubber)
  b.panel([[-.166,.06], [-.136,.06], [-.144,.049], [-.17,.044]], .022, graphite)
  b.pin(-.207,.098,.026)
  b.plate([[-.188,.093], [-.18,.102], [-.131,.102], [-.139,.093]], -.027,.027,umber)
}

function magazine(b: Body, fixed: Body) {
  // Curved outline and raised ribs make the lower silhouette legible in profile.
  b.panel([[.083,.029], [.151,.021], [.158,-.05], [.177,-.127],
    [.111,-.142], [.091,-.063]], .019, graphite, rubber)
  for (const z of [.092,.109,.126,.143]) {
    b.panel([[z,-.009], [z+.006,-.009], [z+.011,-.055], [z+.025,-.119],
      [z+.019,-.12], [z+.005,-.055]], .021, alloy, graphite)
  }
  b.panel([[.103,-.123], [.176,-.107], [.179,-.117], [.105,-.133]], .022, umber)
  b.panel([[.106,-.134], [.18,-.118], [.183,-.131], [.109,-.147]], .023, rubber)
  fixed.panel([[.076,.06], [.164,.056], [.16,.007], [.083,0]], .024, umber)
  fixed.panel([[.078,.015], [.16,.021], [.163,.006], [.079,-.002]], .026, tan, umber)
  fixed.badge(.103,.033,.025)
}

function sight(b: Body, lit: Batch) {
  b.shell(.001,.093,.117,.134,.028,.004,rubber)
  b.shell(.008,.087,.13,.145,.022,.003,alloy)
  b.tube(.159, [
    [.022,0,glass], [.022,.019,black], [.014,.019,alloy], [.014,.026,graphite],
    [.02,.029,rubber], [.029,.029,graphite], [.03,.026,graphite], [.071,.026,alloy],
    [.074,.029,rubber], [.088,.029,alloy], [.091,.026,graphite], [.091,.021,black],
    [.083,.021,glass], [.083,0,glass],
  ])
  b.shell(.035,.063,.182,.193,.011,.003,rubber)
  b.shell(.035,.064,.148,.17,.007,.003,graphite,-.028)
  b.shell(.037,.062,.15,.168,.003,.002,alloy,-.036)
  lit.plate([[-.002,.159], [0,.157], [.002,.159], [0,.161]], .021,.021,red,undefined,'shield')
}

function carbine(b: Body, lit: Batch, parts: Partial<Record<RiflePart,Body>>) {
  stock(parts.rifleStock ?? b,b)
  handle(b)
  magazine(parts.rifleMagazine ?? b,b)
  b.shell(-.051,.172,.043,.113,.026,.009,tan)
  b.panel([[-.054,.06], [-.049,.039], [-.021,.034], [.071,.042],
    [.082,.038], [.159,.045], [.164,.064]], .028, umber)
  b.panel([[.033,.076], [.056,.098], [.144,.098], [.149,.077]], .027, graphite)
  b.panel([[.059,.095], [.139,.095], [.131,.084], [.05,.084]], .028, alloy)
  const latch=parts.rifleHandle ?? b
  latch.panel([[-.052,.101], [-.032,.101], [-.025,.089], [-.056,.089]], .032, graphite)
  if(parts.rifleHandle) {
    latch.shell(-.054,-.032,.087,.102,.013,.003,alloy,.042)
    latch.shell(-.06,-.026,.083,.106,.009,.004,rubber,.059)
    latch.shell(-.041,.061,.09,.097,.004,.001,graphite,.029)
  }
  b.panel([[-.011,.059], [-.003,.067], [.027,.055], [.021,.048]], .032, rubber)
  b.pin(-.03,.052,.028)
  b.pin(-.001,.061,.032)
  b.pin(.059,.053,.028)
  b.pin(.146,.054,.028)
  b.shell(.169,.416,.048,.112,.028,.012,graphite)
  b.shell(.164,.179,.046,.115,.031,.01,alloy)
  b.shell(.398,.413,.046,.115,.03,.01,alloy)
  for (let i = 0; i < 6; i++) {
    const z = .182 + i*.036
    b.panel([[z,.09], [z+.006,.1], [z+.031,.1], [z+.025,.09]], .029, black)
    b.panel([[z,.064], [z+.006,.074], [z+.031,.074], [z+.025,.064]], .029, black)
  }
  // A shallow wrap under the support glove, centred at +.300 along Z.
  b.shell(.246,.34,.036,.08,.032,.011,umber)
  for (let i = 0; i < 5; i++) {
    const z = .251+i*.018
    b.shell(z,z+.011,.034,.081,.034,.011,tan)
  }
  b.shell(-.037,.412,.109,.117,.013,.003,rubber)
  for (let i = 0; i < 22; i++) {
    const z = -.036+i*.02
    b.shell(z,z+.013,.115,.122,.016,.003,alloy)
  }
  sight(b, lit)
  b.panel([[.369,.119], [.387,.143], [.396,.143], [.401,.119]], .008, graphite)
  b.tube(bore.rifle, [
    [.405,.014,rubber], [.433,.014,alloy], [.435,.011,alloy], [.48,.011,graphite],
    [.48,.019,graphite], [.486,.023,rubber], [.497,.023,alloy], [.498,.021,graphite],
    [.536,.021,alloy], [.537,.022,alloy], [.544,.022,graphite], [tip.rifle,.018,alloy],
    [tip.rifle,.011,black], [.532,.011,black], [.532,0,black],
  ])
  // Small offset lamp gives a distinct three-quarter view.
  b.shell(.353,.39,.058,.087,.011,.003,rubber,.034)
  b.tube(.072, [[.337,0,graphite], [.337,.012,graphite], [.399,.012,alloy],
    [.403,.017,graphite], [.42,.017,alloy], [.42,.013,glass], [.42,0,glass]], .045)
}

function pistol(b: Body, lit: Batch) {
  handle(b)
  b.panel([[-.054,.053], [-.051,.04], [-.029,.036], [-.015,.024],
    [.031,.037], [.069,.036], [.071,.028], [.145,.028], [.15,.051]], .02, umber)
  b.pin(.013,.037,.02)
  b.shell(-.045,.158,.047,.085,.021,.007,tan)
  b.shell(-.049,.154,.044,.05,.0215,.002,graphite)
  for (const start of [-.04,.114]) for (let i = 0; i < 4; i++) {
    const z = start+i*.009
    b.panel([[z,.054], [z+.004,.054], [z+.011,.077], [z+.007,.077]], .022, umber)
  }
  b.panel([[.019,.056], [.027,.077], [.094,.077], [.087,.056]], .022, graphite)
  b.badge(.041,.066,.023)
  b.shell(.078,.149,.019,.031,.014,.004,graphite)
  b.shell(-.038,-.019,.083,.095,.014,.003,rubber)
  b.shell(.135,.148,.084,.094,.004,.001,rubber)
  lit.plate([[-.002,.088], [.002,.088], [.002,.092], [-.002,.092]], .134,.135,red,red,'shield')
  b.tube(bore.pistol, [[.156,.014,graphite], [.166,.014,alloy], [.167,.015,graphite],
    [tip.pistol,.015,rim], [tip.pistol,.009,black], [.16,.009,black], [.16,0,black]])
}

const cache = new Map<string, Mesh>()

export function modernReach(weapon: Weapon, side: 'L'|'R'): number {
  return side === 'R' && (weapon === 'rifle' || weapon === 'pistol') ? tip[weapon] : 0
}

/** Most clips use one draw. For animated mechanisms only, keep the specified
 * pieces as children of the receiver, still on the same 19-joint skeleton. */
export function equipModern(rig: Rig, weapon: Weapon, moving: RiflePart[]=[]): void {
  if (weapon !== 'rifle' && weapon !== 'pistol') return
  const names = weapon==='rifle' ? [...new Set(moving)].sort() : []
  const key = [weapon,...names].join('/')
  let template = cache.get(key)
  if (!template) {
    const body = new Body(), lit = new Batch()
    const parts = Object.fromEntries(names.map(name=>[name,new Body()]))
    if (weapon === 'rifle') carbine(body, lit, parts)
    else pistol(body, lit)
    template = body.mesh(weapon, lit, coating)
    template.castShadow = template.receiveShadow = true
    for(const name of names){
      const node = parts[name].mesh(name,new Batch(),coating)
      node.matrixAutoUpdate = node.castShadow = node.receiveShadow = true
      template.add(node)
    }
    cache.set(key, template)
  }
  rig.bones.gripR.add(template.clone())
}
