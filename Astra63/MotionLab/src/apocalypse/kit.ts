import { Vector3 } from 'three'
import { Batch, finishes, type Point } from '../weapons/forge'
import type { V } from '../types'

// Rigid pieces share one atlas. Each moving piece is a single indexed mesh.
// Dimensions in metres, including the handles used by the pose samplers.
export const tar=0x171e25, tire=0x29353b, iron=0x495761, steel=0x809398, tin=0xc6cfca
export const bark=0x633e2c, oak=0xa8693c, pine=0xd99c5d, brass=0xe5ac55, ivory=0xf6dba5
export const red=0xbc4432, orange=0xff8a32, blue=0x32788a, jade=0x56b7ad, canvas=0x9b9361
export const glow=0x87ffe3, ember=0xff661c, light=0xffed9a
const finish=finishes([brass],[tar,tire,bark,oak,pine,red,blue,canvas,ivory],[glow,ember,light])
finish.material.name='Outlands • oiled steel, ash, canvas and enamel'

export class Kit {
  private solid=new Batch()
  private lamp=new Batch()
  private batch(c:number){return c===glow||c===ember||c===light ? this.lamp : this.solid}

  box(x:number,y:number,z:number,w:number,h:number,d:number,c:number,cut=0,edge=c){
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,k=Math.min(cut,w*.47,d*.47)
    const outline:Point[]=k?[[l+k,a],[r-k,a],[r,a+k],[r,b-k],[r-k,b],[l+k,b],[l,b-k],[l,a+k]]
      :[[l,a],[r,a],[r,b],[l,b]]
    this.batch(c).plate(outline,y-h/2,y+h/2,c,edge,'impact')
  }
  profile(points:Point[],x:number,width:number,c:number,edge=c){
    this.batch(c).plate(points,x-width/2,x+width/2,c,edge)
  }
  deck(points:Point[],y:number,height:number,c:number,edge=c){
    this.batch(c).plate(points,y-height/2,y+height/2,c,edge,'impact')
  }
  face(points:Point[],z:number,depth:number,c:number,edge=c){
    this.batch(c).plate(points,z-depth/2,z+depth/2,c,edge,'shield')
  }
  // A bevel, ferrule, rim or radial cap is one pair of consecutive stations.
  lathe(start:V,end:V,rows:[number,number,number][],sides=12){
    const origin=new Vector3(...start), axis=new Vector3(...end).sub(origin)
    const u=new Vector3(0,1,0)
    if(Math.abs(axis.y)>.9*axis.length())u.set(0,0,1)
    u.cross(axis).normalize()
    const v=axis.clone().cross(u).normalize()
    const ring=(a:number)=>{
      const dir=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))
      return rows.map(([s,r])=>origin.clone().addScaledVector(axis,s).addScaledVector(dir,r).toArray())
    }
    let last=ring(0)
    for(let i=1;i<=sides;i++){
      const next=ring(i*2*Math.PI/sides)
      for(let j=1;j<rows.length;j++){
        const c=rows[j-1][2]
        this.batch(c).quad(last[j-1],next[j-1],next[j],last[j],c)
      }
      last=next
    }
  }
  rod(a:V,b:V,r:number,c:number,sides=10,top=r){
    this.lathe(a,b,[[0,0,c],[0,r,c],[1,top,c],[1,0,c]],sides)
  }
  pipe(r:number,c:number,...p:V[]){
    for(let i=1;i<p.length;i++)this.rod(p[i-1],p[i],r,c,8)
  }
  ring(a:V,b:V,r:number,width:number,c:number,sides=16){
    this.lathe(a,b,[[0,r-width,c],[0,r,c],[1,r,c],[1,r-width,c],[0,r-width,c]],sides)
  }
  mesh(name:string){
    const mesh=this.solid.mesh(name,this.lamp,finish)
    mesh.matrixAutoUpdate=true
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  }
}
export type Build=(b:Kit)=>void
