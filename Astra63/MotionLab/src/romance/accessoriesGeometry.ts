import {
  BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Mesh, MeshStandardMaterial,
  ShapeUtils, TubeGeometry, Vector2, Vector3,
} from 'three'
import type { V } from '../types'

// Author rigid parts and printed details in millimetres. Sheet coordinates are
// right-handed: increasing depth always comes towards the viewer of that face.
export type XY = [number,number]
export type Sheet = (x:number,y:number,depth:number)=>V
export const paper=(z:number,side=1):Sheet=>(x,y,h)=>[x*side,y,z+side*h]
export const tau=2*Math.PI

export function disk(x:number,y:number,rx:number,ry=rx,n=16,angle=0):XY[]{
  const c=Math.cos(angle),s=Math.sin(angle)
  return Array.from({length:n},(_,i)=>{
    const u=rx*Math.cos(tau*i/n),v=ry*Math.sin(tau*i/n)
    return [x+u*c-v*s,y+u*s+v*c]
  })
}

export function rect(x:number,y:number,w:number,h:number,r=0,n=3):XY[]{
  const a=w/2,b=h/2
  if(!r) return [[x-a,y-b],[x+a,y-b],[x+a,y+b],[x-a,y+b]]
  const result:XY[]=[]
  r=Math.min(a,b,r)
  for(let k=0;k<4;k++){
    const cx=x+(k===0||k===3?a-r:r-a),cy=y+(k<2?b-r:r-b)
    // Omit coincident points on semicircular ends.
    const skip=k%2===0?r===b:r===a
    for(let i=skip?1:0;i<=n;i++){
      const angle=(k+i/n)*Math.PI/2
      result.push([cx+r*Math.cos(angle),cy+r*Math.sin(angle)])
    }
  }
  return result
}

const paint = new MeshStandardMaterial({
  name:'Romance • paper, enamel and woven cloth',vertexColors:true,metalness:.02,roughness:.67,
})

/** Bake one indexed, opaque mesh per accessory. Sharp joins have their own
 * normals while adjoining samples on a cloth or lathe span share vertices. */
export class Craft {
  private xyz:number[]=[]
  private colors:number[]=[]
  private faces:number[]=[]
  private color = new Color()

  private vertices(points:V[],color:number) {
    const start=this.xyz.length/3
    const {r,g,b}=this.color.setHex(color)
    for(const [x,y,z] of points){
      this.xyz.push(x*.001,y*.001,z*.001)
      this.colors.push(r,g,b)
    }
    return start
  }

  private bridge(start:number,n:number,closed:boolean,reverse:boolean) {
    for(let i=0;i<(closed?n:n-1);i++){
      const u=start+i,v=start+(i+1)%n
      if(reverse) this.faces.push(u,v+n,v, v+n,u,u+n)
      else this.faces.push(u,v,v+n, v+n,u+n,u)
    }
  }

  strip(a:V[],b:V[],tint:number,closed=true,reverse=false) {
    this.bridge(this.vertices([...a,...b],tint),a.length,closed,reverse)
  }

  patch(surface:Sheet,outline:XY[],h:number,color:number,reverse=false) {
    const start=this.vertices(outline.map(([x,y])=>surface(x,y,h)),color)
    const triangles=ShapeUtils.triangulateShape(outline.map(([x,y])=>new Vector2(x,y)),[])
    for(const [a,b,c] of triangles)
      this.faces.push(a+start,(reverse?c:b)+start,(reverse?b:c)+start)
  }

  slab(surface:Sheet,shape:XY[],lo:number,hi:number,tint:number,edge=tint) {
    this.patch(surface,shape,lo,tint,true)
    this.patch(surface,shape,hi,tint)
    this.strip(shape.map(([x,y])=>surface(x,y,lo)),shape.map(([x,y])=>surface(x,y,hi)),edge)
  }

  private cap(ring:V[],color:number,reverse=false) {
    const start=this.vertices(ring,color)
    for(let i=1;i<ring.length-1;i++)
      this.faces.push(start,start+i+Number(reverse),start+i+Number(!reverse))
  }

  rod(a:V,b:V,r:number,color:number,n=10,r2=r) {
    const axis=new Vector3(...b).sub(new Vector3(...a)).normalize()
    const u=(Math.abs(axis.x)<.9?new Vector3(1,0,0):new Vector3(0,1,0)).cross(axis).normalize()
    const v=new Vector3().crossVectors(axis,u)
    const circle=(p:V,radius:number):V[]=>Array.from({length:n},(_,i)=>{
      const angle=i*tau/n
      return new Vector3(...p).addScaledVector(u,radius*Math.cos(angle))
        .addScaledVector(v,radius*Math.sin(angle)).toArray()
    })
    const lo=circle(a,r),hi=circle(b,r2)
    this.strip(lo,hi,color)
    this.cap(lo,color,true)
    this.cap(hi,color)
  }

  tube(path:V[],radius:number,color:number,steps:number,sides=6){
    const curve=new CatmullRomCurve3(path.map(p=>new Vector3(...p)))
    const tube=new TubeGeometry(curve,steps,radius,sides)
    const positions=tube.getAttribute('position')
    // Join both sides of the UV seam. No textures are needed on this mesh.
    const ring=(row:number)=>Array.from({length:sides},(_,i)=>{
      const index=row*(sides+1)+i
      return [positions.getX(index),positions.getY(index),positions.getZ(index)] as V
    }).reverse()
    const rings=Array.from({length:steps+1},(_,i)=>ring(i))
    const start=this.vertices(rings.flat(),color)
    for(let j=0;j<steps;j++) this.bridge(start+j*sides,sides,true,false)
    this.cap(rings[0],color,true)
    this.cap(rings[steps],color)
    tube.dispose()
  }

  mesh() {
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.xyz,3))
    g.setAttribute('color',new Float32BufferAttribute(this.colors,3))
    g.setIndex(this.faces)
    g.computeVertexNormals()
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return new Mesh(g,paint)
  }
}
