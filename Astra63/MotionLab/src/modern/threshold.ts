import {Group,type Mesh,type Object3D} from 'three'
import {Batch,finishes,type Point} from '../weapons/forge'

// A fixed obstacle belongs beside the moving load. Parenting one to the
// other would make the sill glide across the floor on export.
type Crossing='step'|'bump'
const cache:Partial<Record<Crossing,Mesh>>={}
const graphite=0x36444b,rubber=0x1f2a30,amber=0xe0a74e,bright=0xffce72
const paint=finishes([],[graphite,rubber,amber,bright],[])
paint.material.name='Threshold • reinforced rubber'

function build(crossing:Crossing){
  const batch=new Batch()
  function strip(outline:Point[],half:number,repeat:number){
    const width=2*half/repeat
    for(let i=0;i<repeat;i++){
      const left=-half+i*width
      // Chamfered ends, recessed rubber separators and safety bands.
      const paintBand=i%3===1
      batch.plate(outline,left+.001,left+width-.001,paintBand?amber:graphite,
        paintBand?bright:rubber)
    }
  }
  if(crossing==='step'){
    // The front and rear boot paths clear this 14 cm steel sill.
    strip([[-.055,0],[.075,0],[.075,.112],[.051,.14],[-.034,.14],[-.055,.112]],1.145,19)
  }else{
    // Two lips under the leading axle. Slopes follow the swept envelope
    // of a 95 mm wheel on compression, then a lower rebound at the far edge.
    strip([[.756,0],[.954,0],[.928,.006],[.9,.022],[.87,.047],
      [.843,.079],[.838,.079],[.82,.053],[.8,.031],[.78,.016]],.535,13)
    strip([[.994,0],[1.143,0],[1.1,.012],[1.064,.025],[1.055,.022],
      [1.03,.009],[1.011,.003]],.535,13)
  }
  return batch.mesh(crossing==='step'?'CargoSill':'CableCover',new Batch(),paint)
}

export function crossing(load:Object3D,kind:Crossing){
  const root=new Group()
  root.name=kind==='step'?'CargoPassage':'StretcherPassage'
  root.add(load,(cache[kind]??=build(kind)).clone())
  return root
}
