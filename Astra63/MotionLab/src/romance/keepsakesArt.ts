import {
  BufferGeometry, Color, DoubleSide, Euler, Float32BufferAttribute, Matrix4, Mesh,
  MeshStandardMaterial, Quaternion, ShapeUtils, Vector2, Vector3,
} from 'three'
import type { V } from '../types'

// Model ornaments in millimetres, then bake every static part into one indexed mesh.
// A fourth component on a surface point shades folds without more material slots.
export type XY = [number, number]
export type Knot = [x:number,y:number,z:number,tint?:number]
export const TAU = Math.PI*2
export const ring = <T>(n:number, f:(a:number,i:number)=>T) =>
  Array.from({length:n},(_,i)=>f(i*TAU/n,i))

export function rect(x:number,y:number,w:number,h:number,r=0):XY[]{
  const u=w/2,v=h/2
  if(!r)return [[x-u,y-v],[x+u,y-v],[x+u,y+v],[x-u,y+v]]
  const corners:XY[]=[]
  for(const [i,[sx,sy]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries()){
    for(let j=0;j<=2;j++){
      const theta=(i+j/2)*TAU/4
      corners.push([x+sx*(u-r)+r*Math.cos(theta),y+sy*(v-r)+r*Math.sin(theta)])
    }
  }
  return corners
}

export class Paper {
  private positions:number[]=[]
  private colors:number[]=[]
  private index:number[]=[]
  private frame=new Matrix4()
  private p=new Vector3()
  private color=new Color()

  at(xyz:V, rotation:V|Quaternion, draw:()=>void){
    const parent=this.frame
    const local=rotation instanceof Quaternion?new Matrix4().makeRotationFromQuaternion(rotation):
      new Matrix4().makeRotationFromEuler(new Euler(...rotation,'YXZ'))
    this.frame=parent.clone().multiply(local.setPosition(...xyz))
    draw()
    this.frame=parent
  }

  private vertex([x,y,z,tint=1]:Knot,ink:number) {
    const id=this.positions.length/3
    this.p.set(x,y,z).applyMatrix4(this.frame)
    this.positions.push(this.p.x*.001,this.p.y*.001,this.p.z*.001)
    this.color.setHex(ink)
    this.colors.push(Math.min(this.color.r*tint,1),Math.min(this.color.g*tint,1),Math.min(this.color.b*tint,1))
    return id
  }

  // Connect consecutive rows across the sheet, optionally closing it into a tube.
  sheet(ink:number,rows:Knot[][],closed=false){
    const n=rows[0].length
    let first=this.positions.length/3
    for(const row of rows)for(const p of row)this.vertex(p,ink)
    for(let i=1;i<rows.length;i++,first+=n){
      for(let j=0;j<(closed?n:n-1);j++){
        const a=first+j,b=first+(j+1)%n
        this.index.push(a,b,b+n,a,b+n,a+n)
      }
    }
  }

  private cap(ink:number,row:Knot[],x:number,y:number,z:number,reverse=false){
    const center=this.vertex([x,y,z],ink)
    const edge=row.map(p=>this.vertex(p,ink))
    for(let i=0;i<edge.length;i++){
      const a=edge[i],b=edge[(i+1)%edge.length]
      this.index.push(center,reverse?b:a,reverse?a:b)
    }
  }

  // Horizontal sections, from the underside to the top.
  turned(ink:number,profile:[y:number,r:number,tint?:number][],n=16,x=0,z=0){
    const rows=profile.map(([y,r,t=1])=>ring<Knot>(n,a=>[x+r*Math.sin(a),y,z+r*Math.cos(a),t]))
    this.sheet(ink,rows,true)
    this.cap(ink,rows[0],x,profile[0][0],z,true)
    this.cap(ink,rows.at(-1)!,x,profile.at(-1)![0],z)
  }

  block(ink:number,[x,y,z]:V,[w,h,d]:V,r=0,b=0){
    const row=(dy:number,inset:number,t=1)=>rect(x,z,w-2*inset,d-2*inset,Math.max(.01,r-inset))
      .reverse().map<Knot>(([u,v])=>[u,y+dy,v,t])
    const bottom=row(-h/2,b,.83),top=row(h/2,b)
    if(b){
      const lo=row(-h/2+b,0,.95),hi=row(h/2-b,0)
      this.sheet(ink,[bottom,lo],true)
      this.sheet(ink,[lo,hi],true)
      this.sheet(ink,[hi,top],true)
    } else this.sheet(ink,[bottom,top],true)
    this.cap(ink,bottom,x,y-h/2,z,true)
    this.cap(ink,top,x,y+h/2,z)
  }

  bead(ink:number,[x,y,z]:V,[w,h,d]:V,n=8) {
    const rows=[-.94,-.51,.15,.69,.96].map(s=>{
      const r=Math.sqrt(1-s*s)
      return ring<Knot>(n,a=>[x+w*r*Math.sin(a),y+h*s,z+d*r*Math.cos(a),1+.14*s])
    })
    this.sheet(ink,rows,true)
    this.cap(ink,rows[0],x,y-h,z,true)
    this.cap(ink,rows.at(-1)!,x,y+h,z)
  }

  wire(ink:number,from:V,to:V,r:number,n=6) {
    const delta=new Vector3(...to).sub(new Vector3(...from))
    const length=delta.length()
    const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),delta.normalize())
    this.at(from,q,()=>this.turned(ink,[[0,r],[length,r]],n))
  }

  // Printed motifs lie in the XY plane. The optional backing extrudes the print.
  cut(ink:number,z:number,outline:XY[],depth=0) {
    const points=outline.map(p=>new Vector2(...p))
    if(ShapeUtils.isClockWise(points))points.reverse()
    const faces=ShapeUtils.triangulateShape(points,[])
    const front=points.map<Knot>(p=>[p.x,p.y,z])
    const solid=(row:Knot[],flip:boolean)=>{
      const ids=row.map(p=>this.vertex(p,ink))
      for(const [a,b,c] of faces)this.index.push(ids[a],ids[flip?c:b],ids[flip?b:c])
    }
    solid(front,false)
    if(depth){
      const back=points.map<Knot>(p=>[p.x,p.y,z-depth,.85])
      this.sheet(ink,[back,front],true)
      solid(back,true)
    }
  }

  paint(ink:number,x:number,y:number,z:number,w:number,h:number,r=0) {
    this.cut(ink,z,rect(x,y,w,h,r))
  }
  disc(ink:number,x:number,y:number,z:number,r:number,n=16){
    this.cut(ink,z,ring(n,a=>[x+r*Math.cos(a),y+r*Math.sin(a)]))
  }
  star(ink:number,x:number,y:number,z:number,r:number) {
    this.cut(ink,z,ring(8,(a,i)=>[x+r*Math.cos(a)*(i%2?.32:.83),y+r*Math.sin(a)*(i%2?.32:1)]))
  }
  heart(ink:number,x:number,y:number,z:number,s:number,depth=0) {
    this.cut(ink,z,ring(22,a=>[x+s*Math.sin(a)**3,
      y+s*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2)/16]),depth)
  }

  mesh(){
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(this.positions,3))
    geo.setAttribute('color',new Float32BufferAttribute(this.colors,3))
    geo.setIndex(this.index)
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    return new Mesh(geo,new MeshStandardMaterial({
      vertexColors:true, roughness:.69, metalness:.035, side:DoubleSide,
    }))
  }
}
