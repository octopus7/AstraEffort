import type { Mesh } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import type { V } from '../types'
import { Batch, finishes, type Point } from '../weapons/forge'

const black = 0x17212b, rubber = 0x29333d, guard = 0x46515c
const steel = 0x82939d, alloy = 0xc3cdd0, body = 0xb39057, sand = 0xd7b97c, rim = 0x866739
const orange = 0xf08b2b, safety = 0xffb538, white = 0xffedd0, ink = 0x34404a

type Tier = [height:number, halfWidth:number, halfDepth:number, cut:number, color:number]
type Mark = (a:Point,b:Point,c:Point,d:Point,color:number)=>void
const metres = (x:number,y:number,z:number):V => [x/1000,y/1000,z/1000]

// Split strokes are independent faces. The lettering survives a binary glTF
// round trip without text rendering, a font atlas or a transparent material.
function stencil(mark:Mark) {
  const stripe = (l:number,b:number,r:number,t:number,color=white) =>
    mark([l,b],[r,b],[r,t],[l,t],color)
  // Twin upward handling arrows on a common foot.
  stripe(-141,-49,-57,-39,safety)
  for (const x of [-120,-78]) {
    stripe(x-7,-31,x+7,25,safety)
    mark([x-19,10],[x,35],[x,54],[x-19,29],safety)
    mark([x,35],[x+19,10],[x+19,29],[x,54],safety)
  }
  stripe(-39,-53,-35,53,steel)
  // Unit code 07.
  stripe(-8,-38,11,38)
  stripe(38,-38,57,38)
  for (const s of [-1,1]) {
    mark([-8,37*s],[21,37*s],[21,54*s],[9,54*s],white)
    mark([26,37*s],[57,37*s],[45,54*s],[26,54*s],white)
  }
  stripe(75,35,143,54)
  mark([81,-54],[104,-54],[143,29],[120,29],white)
}

function buildCase() {
  const b = new Batch()
  const paint = finishes([alloy],[black,rubber,body,sand,rim,orange,safety,white,ink],[])
  paint.material.name = 'Cargo • polymer, safety paint and zinc'
  paint.material.roughnessMap!.name = 'Case finishes'
  paint.material.emissiveMap!.name = 'Case blackout'

  // The contact contract is in metres. Use millimetres for the moulding,
  // fittings and graphics, then bake the complete rigid case into one draw.
  function block(x:number,y:number,z:number,w:number,h:number,d:number,color:number,cut=0,edge=color) {
    const a=x-w/2,c=x+w/2,l=z-d/2,r=z+d/2
    const outline:Point[] = cut ? [[a+cut,l],[c-cut,l],[c,l+cut],[c,r-cut],
      [c-cut,r],[a+cut,r],[a,r-cut],[a,l+cut]] : [[a,l],[c,l],[c,r],[a,r]]
    b.plate(outline.map(([p,q])=>[p/1000,q/1000]),(y-h/2)/1000,(y+h/2)/1000,color,edge,'impact')
  }

  function hull(tiers:Tier[]) {
    const rings = tiers.map(([y,x,z,k]) => [
      metres(-x+k,y,z),metres(x-k,y,z),metres(x,y,z-k),metres(x,y,-z+k),
      metres(x-k,y,-z),metres(-x+k,y,-z),metres(-x,y,-z+k),metres(-x,y,z-k),
    ])
    for(let i=0;i<8;i++) {
      const j=(i+1)%8
      for(let n=1;n<rings.length;n++) {
        const a=rings[n-1], c=rings[n]
        b.quad(a[i],a[j],c[j],c[i],tiers[n-1][4])
      }
      const top=rings.length-1
      b.tri(metres(0,tiers[0][0],0),rings[0][j],rings[0][i],rubber)
      b.tri(metres(0,tiers[top][0],0),rings[top][i],rings[top][j],tiers[top][4])
    }
  }

  hull([
    [-222,336,194,32,rubber],[-202,361,215,36,rim],[-183,362,216,36,body],
    [89,362,216,36,sand],[102,370,224,40,rim],[110,370,224,40,black],
    [112,366,221,37,black],[126,366,221,37,guard],[128,372,226,40,body],
    [181,372,226,40,sand],[209,352,205,34,body],
  ])

  for (const s of [-1,1]) {
    // Raised stacking rails and a protected groove along each side of the lid.
    block(s*237,214,0,63,28,378,guard,17,rubber)
    block(s*237,227,0,32,12,331,rubber,9)
    block(s*237,-220,0,68,24,381,rubber,12)
    for (const d of [-1,1]) {
      // Corner bumpers double as four coplanar feet. The outermost rings
      // define the 760 × 470 × 480 mm box, exclusive of the handle bars.
      block(s*331,-39,d*189,86,304,82,rubber,24,guard)
      block(s*323,-206,d*184,114,58,112,rubber,27)
      block(s*323,202,d*184,114,58,112,rubber,27)
      block(s*323,232,d*184,76,6,76,guard,14)
      block(s*283,-45,d*218,25,259,19,rim,4,body)
      block(s*341,-54,d*123,48,241,39,rim,7,body)

      // Recessed over-centre latches. Tabs bridge the black gasket.
      const x = s*223
      block(x,110,d*222,75,133,18,black,5)
      block(x,152,d*231,61,25,12,steel,3)
      block(x,116,d*233,39,54,10,alloy)
      block(x,103,d*235,47,46,8,guard)
      block(x,102,d*239,33,17,2,orange)
      block(x,74,d*232,54,13,11,alloy)
      block(x,-74,d*219,43,216,16,rim,5,body)
    }

    // Flat contrasting stencil panels on both long faces, with opposite
    // winding so they read correctly from either end of a turn.
    block(0,-38,s*216,358,193,12,rim)
    block(0,-38,s*222,342,173,8,ink)
    block(0,166,s*226,266,24,5,ink)
    const markAt = (y0:number,z0:number):Mark => (a,c,d,e,color)=>{
      const p=([x,y]:Point)=>metres(s*x,y+y0,s*z0)
      b.quad(p(a),p(c),p(d),p(e),color,area(a,c,d)<0)
    }
    stencil(markAt(-37,227))
    const warning = markAt(166,229)
    for(let i=-2;i<=2;i++){
      const x=i*49
      warning([x-20,-10],[x+5,-10],[x+21,10],[x-4,10],safety)
    }
    for (const x of [-133,133]) block(x,-162,s*217,61,9,4,white)

    // End moulding. The bar stands clear of the panel, leaving glove
    // clearance even as a wrist turns through the lifting arc.
    block(s*361,-57,0,9,167,196,rim)
    block(s*366,-56,0,8,141,166,rubber)
    for (const y of [-95,-63,-31]) block(s*370,y,0,6,14,132,guard)
    for (const d of [-1,1]) {
      block(s*374,56,d*195,12,106,56,black,4)
      block(s*416,60,d*205,115,54,34,guard,10,steel)
      block(s*473,60,d*205,4,24,22,black)
      block(s*475,60,d*205,2,13,13,alloy)
    }

    // A full-length Z-axis octagonal lifting bar. Glove centres are
    // (±.455, .060, z) with z in [-.125, .125]. Hardware ends at X=±.476.
    const bands = [
      [-199,20,black],[-171,20,alloy],[-161,18,orange],[-150,19,safety],
      [-62,19,orange],[-54,19,safety],[54,19,orange],[62,19,safety],
      [150,19,orange],[161,18,alloy],[171,20,black],[199,20,black],
    ]
    const point = (i:number,n:number) => {
      const [z,r]=bands[n], a=Math.PI*i/4
      return metres(s*455+r*Math.cos(a),60+r*Math.sin(a),z)
    }
    for(let i=0;i<8;i++) for(let n=1;n<bands.length;n++)
      b.quad(point(i,n-1),point(i+1,n-1),point(i+1,n),point(i,n),bands[n-1][2])
  }

  // Large lid identifier faces the standard +Z gallery view.
  block(0,211,0,352,9,198,rim,13)
  block(0,215,0,338,9,184,ink,11)
  stencil((a,c,d,e,color)=>{
    const p=([x,y]:Point)=>metres(x,220.5,-y)
    b.quad(p(a),p(c),p(d),p(e),color,area(a,c,d)<0)
  })
  const mesh = b.mesh('CargoBox',new Batch(),paint)
  // Weld coplanar cap triangles once, keeping separate normals on hard edges.
  mesh.geometry = mergeVertices(mesh.geometry)
  mesh.geometry.name = 'Cargo • hard case 07'
  mesh.matrixAutoUpdate = true
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

const area = (a:Point,b:Point,c:Point) => (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])

let template: Mesh | undefined

/** Shared geometry/material, independent local transforms for every world. */
export function createCargo(): Mesh {
  return (template ??= buildCase()).clone()
}
