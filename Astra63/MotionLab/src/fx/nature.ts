import { Color } from 'three'
import { GOLD, Ink, PEARL, Shape, TAU, noise, smooth } from './ink'
import type { Spell } from './path'

const jade = new Color('#1d8866')
const leaf = new Color('#87e890')
const mint = new Color('#d8fff0')
const wings = [
  [[.04,.02],[.50,.74],[.95,.93],[1,.52],[.84,.22],[.56,.086],[.09,.015]],
  [[.09,.015],[.56,.086],[.79,-.12],[.68,-.48],[.42,-.63],[.16,-.42],[.04,-.12]],
]

/** The four wings share a hinged body. A second, lagged pair folds beneath
 * the forewings and preserves a recognisable silhouette from the side. */
export function familiar(g: Ink, e: Spell) {
  const { age, alpha, tip, color, seed } = e
  const beat = age * TAU * 3.72
  const radius = .132*e.size*Math.sqrt(alpha)
  const p = g.offset(tip,.054*alpha*Math.sin(age*4),.068+alpha*(.19+.032*Math.cos(age*6)),.029)
  const yaw = .34*Math.sin(age*2.43)
  const body = g.offset(p,0,-.43*radius,0)
  const head = g.offset(p,0,.19*radius,0)
  g.sprite(p,Shape.Glow,radius*1.66,color,.53*alpha)
  for (let side=-1;side<=1;side+=2) {
    for (let j=0;j<2;j++) {
      const angle = yaw + (j*.12+.46+.58*Math.sin(beat-.32*j))*side
      const horizontal = side*Math.cos(angle)*radius
      const depth = side*Math.sin(angle)*radius
      const wing = wings[j]
      const root = j ? g.offset(p,0,-.052*radius,0) : p
      let prev = root
      for (let i=1;i<wing.length;i++) {
        const [x,y] = wing[i]
        const q = g.offset(p,x*horizontal,(y+.071*side*x*Math.sin(age*4))*radius,x*depth)
        const c = (i+j)%2 ? color : e.dark
        g.facet(prev,q,root,c,e.bright,alpha*.88,true)
        g.line(prev,q,.005,GOLD,.83*alpha)
        if (i%2 === 0) g.line(q,root,.0027,mint,.8*alpha,.001,.33*alpha)
        if (i===2 || i===4) {
          const spot = g.point().lerpVectors(root,q,.79)
          g.sprite(spot,Shape.Glint,radius*.13,PEARL,alpha)
        }
        prev = q
      }
    }
    const antenna = g.offset(head,.14*side*radius,.204*radius,.01)
    g.line(head,antenna,.0029,GOLD,alpha)
    g.sprite(antenna,Shape.Glow,radius*.071,PEARL,alpha)
  }
  g.line(body,head,radius*.038,GOLD,alpha,radius*.091,alpha)
  g.sprite(head,Shape.Glint,radius*.171,PEARL,alpha)
  for (let i=0;i<11;i++) {
    const t = (age*1.42 + noise(seed,i))%1
    const spark = g.polar(p,i*2.4+t,radius*(.5+t),-.27*t)
    g.sprite(spark,Shape.Glint,.023,i%2 ? color : GOLD,alpha*Math.sin(Math.PI*t))
  }
}

export function thorns(g: Ink, e: Spell) {
  const { u, alpha, tip, age, color, seed } = e
  const size = e.size/1.35
  const extent = .713*size
  g.floor(tip,Shape.Ring,extent*(.7+.78*smooth(0,.28,u)),color,.77*alpha,age*2)
  for (let j=0;j<7;j++) {
    const bias = noise(seed,j)
    const growth = smooth(.11*bias,.31+.22*bias,u)*smooth(1,.85,u)
    if (growth < .001) continue
    const a = j*TAU/7 + bias*.12
    const lift = size*(.41+.51*noise(seed,j+9))
    let prev = g.polar(tip,a,extent*.83,0)
    g.curve[0] = prev
    g.widths[0] = .039*size
    for (let i=1;i<=21;i++) {
      const v = growth*i/21
      const angle = a + .27*Math.sin(v*4.1)+v*.22
      const r = extent*(.83 + .15*Math.sin(v*5.63) + .38*v**3)
      const h = lift*(v + .023*Math.sin(age*4+v*3+j)*v)
      const point = g.polar(tip,angle,r,h)
      const width = (.039-.032*v)*size
      g.curve[i] = point
      g.widths[i] = width
      g.line(prev,point,g.widths[i-1],jade,alpha,width,alpha,.89)
      if (i%5 === 1 && i>1) {
        const slip = j+i
        const dir = angle + ((slip%2) ? .91 : -.83)
        const s = size * growth
        const length = s*(.137 + .07*noise(seed,68+slip))
        const end = g.polar(point,dir,length,.114*s)
        const mid = g.polar(point,dir,length*.52,.068*s)
        const left = g.polar(mid,dir+Math.PI/2,.043*s,.022*s)
        const right = g.polar(mid,dir-Math.PI/2,.043*s,-.021*s)
        g.facet(point,left,end,jade,color,alpha,true)
        g.facet(point,right,end,leaf,mint,alpha,true)
        g.line(point,end,.004,GOLD,.81*alpha,.001,.61*alpha)
      } else if (i%5 === 4) {
        const spine = g.polar(point,angle+.07,.081*growth*size,.084*growth*size)
        g.line(point,spine,width*.78,leaf,alpha,.001,alpha)
      }
      prev = point
    }
    for (let i=1;i<=21;i++) {
      g.line(g.curve[i-1],g.curve[i],g.widths[i-1]*.32,color,.77*alpha,g.widths[i]*.32,.77*alpha)
    }
    const apex = g.polar(prev,a,.078*size*growth,.143*size*growth)
    g.line(prev,apex,.016*size,color,alpha,.001,alpha)
    g.sprite(apex,Shape.Glow,.135,color,.62*alpha)
    g.sprite(apex,Shape.Glint,.055,GOLD,alpha)
  }
}
