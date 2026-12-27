import { Group, Mesh, Vector3 } from 'three'
import { rad } from '../pose'
import type { PropTrack, SceneProp, V } from '../types'
import { Batch, finishes, type Point } from '../weapons/forge'

export const C={
  ink:0x293444, slate:0x516171, steel:0x91a7b2, silver:0xdce7e9, cocoa:0x694335,
  oak:0xb27148, maple:0xe5aa6b, cream:0xffe5b5, white:0xfff4df, red:0xd64c42,
  coral:0xff8060, gold:0xf9b940, lemon:0xffdc68, teal:0x247c80, mint:0x62d9bb,
  leaf:0x6db754, green:0x337455, blue:0x427cb7, sky:0x81d6ed, plum:0x7b5088, pink:0xf28dad,
}

// One glTF-compatible material for the whole village. Custom tints default to
// a matte finish. The cutlery and warm brass trims occupy separate PBR slots.
const paint=finishes([C.gold],[C.ink],[])
paint.material.name='Life • painted wood, ceramics and brushed metal'
const finish={material:paint.material,u:(color:number)=>
  paint.u(color===C.gold||color===C.steel||color===C.silver ? color : C.ink,false)}
const empty=new Batch()

/** Each Art instance produces a single indexed mesh including all its trim. */
export class Art {
  private readonly batch=new Batch()

  box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,cut=0,edge=color) {
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,k=Math.min(cut,w*.48,d*.48)
    const outline:Point[]=k ?
      [[l+k,a],[r-k,a],[r,a+k],[r,b-k],[r-k,b],[l+k,b],[l,b-k],[l,a+k]] :
      [[l,a],[r,a],[r,b],[l,b]]
    this.batch.plate(outline,y-h/2,y+h/2,color,edge,'impact')
  }
  face(points:Point[],z:number,depth:number,color:number,edge=color) {
    this.batch.plate(points,z-depth/2,z+depth/2,color,edge,'shield')
  }
  profile(points:Point[],x:number,width:number,color:number,edge=color) {
    this.batch.plate(points,x-width/2,x+width/2,color,edge,'side')
  }
  quad(a:V,b:V,c:V,d:V,color:number,flip=false) {
    this.batch.quad(a,b,c,d,color,flip)
  }

  /** Sweep stations along an arbitrary axis. Repeated fractions make a rim,
   * decreasing fractions line a vessel and zero radius closes either end. */
  lathe(a:V,b:V,rows:[number,number,number][],sides=14) {
    const start=new Vector3(...a), axis=new Vector3(...b).sub(start)
    const u=Math.abs(axis.y)>.9*axis.length()?new Vector3(1,0,0):new Vector3(0,1,0)
    u.cross(axis).normalize()
    const v=axis.clone().cross(u).normalize()
    const centers=rows.map(([t])=>start.clone().addScaledVector(axis,t))
    const meridian=(i:number)=>{
      const phi=i*Math.PI*2/sides
      const normal=u.clone().multiplyScalar(Math.cos(phi)).addScaledVector(v,Math.sin(phi))
      return centers.map((center,j)=>center.clone().addScaledVector(normal,rows[j][1]).toArray())
    }
    const first=meridian(0)
    let prev=first
    for(let i=1;i<=sides;i++) {
      const next=i===sides?first:meridian(i)
      for(let j=1;j<rows.length;j++) {
        this.quad(prev[j-1],next[j-1],next[j],prev[j],rows[j-1][2])
      }
      prev=next
    }
  }
  rod(a:V,b:V,r:number,color:number,sides=10,top=r) {
    this.lathe(a,b,[[0,0,color],[0,r,color],[1,top,color],[1,0,color]],sides)
  }
  pipe(r:number,color:number,...points:V[]) {
    for(let i=1;i<points.length;i++) this.rod(points[i-1],points[i],r,color,8)
  }
  ring(a:V,b:V,r:number,thickness:number,color:number,sides=16) {
    const inner=Math.max(0,r-thickness)
    this.lathe(a,b,[[0,inner,color],[0,r,color],[1,r,color],[1,inner,color],[0,inner,color]],sides)
  }
  ball([x,y,z]:V,[rx,ry,rz]:V,color:number,sides=10) {
    const bands=Math.max(4,Math.ceil(sides/4)*2)
    const row=(i:number):V[]=>{
      const alpha=Math.PI*(i/bands-.5)
      const k=i===0||i===bands?0:Math.cos(alpha)
      return Array.from({length:sides},(_,j)=>{
        const phi=j*Math.PI*2/sides
        return [x+rx*k*Math.cos(phi),y+ry*Math.sin(alpha),z-rz*k*Math.sin(phi)]
      })
    }
    let prev=row(0)
    for(let i=1;i<=bands;i++) {
      const next=row(i)
      for(let j=0;j<sides;j++) {
        const k=(j+1)%sides
        this.quad(prev[j],prev[k],next[k],next[j],color)
      }
      prev=next
    }
  }
  mesh(name:string) {
    const mesh=this.batch.mesh(name,empty,finish)
    mesh.matrixAutoUpdate=true
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  }
}

type Transform=V|((t:number)=>V)
export type Piece={
  name:string
  paint:(b:Art)=>void
  position?:Transform
  rotation?:Transform
  parentName?:string
}
export function part(name:string,paint:Piece['paint'],position?:Transform,rotation?:Transform,parentName?:string):Piece {
  return {name,paint,position,rotation,parentName}
}

function bind(value?:Transform):V {
  return typeof value==='function'?value(0):value??[0,0,0]
}
function build(id:string,pieces:Piece[]) {
  const root=new Group()
  root.name='LifeSet_'+id
  const nodes=new Map<string,Mesh>()
  for(const piece of pieces) {
    const {name,paint,position,rotation}=piece
    if(nodes.has(name)) throw new Error('Duplicate life prop '+id+'/'+name)
    const art=new Art()
    paint(art)
    const node=art.mesh(name)
    node.position.fromArray(bind(position))
    const [x,y,z]=bind(rotation)
    node.rotation.set(rad(x),rad(y),rad(z),'YXZ')
    nodes.set(name,node)
  }
  for(const {name,parentName} of pieces) {
    const parent=parentName?nodes.get(parentName):root
    if(!parent) throw new Error('Missing parent '+id+'/'+parentName)
    parent.add(nodes.get(name)!)
  }
  return root
}

/** Live cards, contact tests and GLB export get independent transforms but
 * reuse the immutable geometry. Only functions need baked animation tracks. */
export function scene(id:string,...pieces:Piece[]):SceneProp {
  const tracks:PropTrack[]=[]
  for(const {name,position,rotation} of pieces) {
    const track:PropTrack={name}
    if(typeof position==='function') track.position=position
    if(typeof rotation==='function') track.rotation=rotation
    if(track.position||track.rotation) tracks.push(track)
  }
  let template:Group|undefined
  return {id,tracks,create:()=>(template??=build(id,pieces)).clone()}
}

/** Narrow trestle table. The top face, including its trim, stays at top. */
export function bench(b:Art,top=.86,z=.52,width=.92,depth=.42,x=0,accent=C.teal) {
  b.box(x,top-.028,z,width,.056,depth,C.maple,.032,C.oak)
  b.box(x,top-.085,z,width-.082,.068,depth-.074,accent,.018)
  for(const side of [-1,1]) {
    const xx=x+side*(width/2-.074)
    for(const end of [-1,1]) {
      const zz=z+end*(depth/2-.066)
      b.box(xx,(top-.107)/2,zz,.056,top-.107,.056,C.oak,.01)
      b.box(xx,.036,zz,.062,.072,.062,C.cocoa,.012)
      b.box(xx,top-.14,zz,.061,.064,.061,accent,.01)
      b.rod([xx,top-.083,z+end*(depth/2-.04)],[xx,top-.083,z+end*(depth/2-.032)],.011,C.gold,8)
    }
    b.box(xx,.23,z,.038,.044,depth-.134,C.oak,.006)
  }
}
