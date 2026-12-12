import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}
const basis={
  box:new T.BoxGeometry(), plate:new RoundedBoxGeometry(1,1,1,1,.14),
  ball:new T.SphereGeometry(.5,12,8), stone:new T.DodecahedronGeometry(.5),
  spire:new T.CylinderGeometry(.04,.5,1,6),pipe:new T.CylinderGeometry(.5,.5,1,8),
  flat:new T.CylinderGeometry(.5,.5,1,6), tip:new T.ConeGeometry(.5,1,6), wedge:new T.OctahedronGeometry(.5),
  band:new T.TorusGeometry(.5,.043,6,36),rim:new T.TorusGeometry(.5,.016,4,40)
}
for(const g of Object.values(basis)){
  g.computeBoundingBox()
}
const mat=new T.Matrix4(),normal=new T.Matrix3(),q=new T.Quaternion(),euler=new T.Euler()
const up=v(0,1,0),a=v(),s=v(),pt=v(),col=new T.Color()
function bucket(){return {positions:[],normals:[],colors:[],indices:[]}}
export class Parts {
  constructor(parent){
    this.parent=parent
    this.solid=bucket()
    this.glow=bucket()
    this.materials=parent.userData.palette
    let up=parent
    while(!this.materials && up.parent){up=up.parent;this.materials=up.userData.palette}
  }
  put(kind,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const g=basis[kind],glow=typeof color==='string' && color.startsWith('+')
    col.set(glow?color.slice(1):color)
    const b=glow?this.glow:this.solid
    const off=b.positions.length/3, pos=g.attributes.position, norm=g.attributes.normal
    if(rx.isQuaternion)q.copy(rx)
    else q.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
    mat.compose(a.set(x,y,z),q,s.set(w,h,d))
    normal.getNormalMatrix(mat)
    for(let i=0;i<pos.count;i++){
      pt.fromBufferAttribute(pos,i).applyMatrix4(mat)
      b.positions.push(pt.x,pt.y,pt.z)
      pt.fromBufferAttribute(norm,i).applyNormalMatrix(normal)
      b.normals.push(pt.x,pt.y,pt.z)
      b.colors.push(col.r,col.g,col.b)
    }
    if(g.index){
      for(const ix of g.index.array)b.indices.push(off+ix)
    }else for(let i=0;i<pos.count;i++)b.indices.push(off+i)
    return this
  }
  box(...args){return this.put('box',...args)}
  // Curved shell edges can blend the two adjacent facet normals.
  face(color,points,edges,leaf){
    const glow=typeof color==='string'&&color.startsWith('+')
    col.set(glow?color.slice(1):color)
    const b=glow?this.glow:this.solid,off=b.positions.length/3
    // Pack specialised surface coordinates into the existing mesh batches.
    // Reserve zero for surrounding geometry.
    if(leaf){
      const uv=b.uv??=[]
      while(uv.length<off*2)uv.push(0,0)
      for(const point of points)uv.push(...leaf(point))
    }
    a.fromArray(points[0])
    pt.fromArray(points[1]).sub(a).cross(s.fromArray(points[2]).sub(a)).normalize()
    for(let i=0;i<points.length;i++){
      b.positions.push(...points[i])
      const n=edges?edges[i===0||i===3?0:1]:pt
      b.normals.push(n.x,n.y,n.z)
      b.colors.push(col.r,col.g,col.b)
    }
    for(let j=2;j<points.length;j++)b.indices.push(off,off+j-1,off+j)
    return this
  }
  plate(...args){return this.put('plate',...args)}
  ball(...args){return this.put('ball',...args)}
  pod(...args){
    const b=this.glow,data=b.uv??=[],uv=basis.ball.attributes.uv
    while(data.length<b.positions.length/3*2)data.push(0,0)
    for(let i=0;i<uv.count;i++){
      data.push(1+Math.round(254*Math.max(0,Math.min(1,uv.getX(i)))),Math.round(255*uv.getY(i)))
    }
    return this.ball(...args)
  }
  rock(...args){return this.put('stone',...args)}
  ring(...args){return this.put('band',...args)}
  link(kind,color,start,end,width,depth=width){
    const A=v(...start),B=v(...end),dif=B.clone().sub(A),length=dif.length()
    const mid=A.lerp(B,.5)
    const rot=new T.Quaternion().setFromUnitVectors(up,dif.normalize())
    return this.put(kind,color,mid.x,mid.y,mid.z,width,length,depth,rot)
  }
  pipe(...args){return this.link('pipe',...args)}
  fang(...args){return this.link('tip',...args)}
  finish(shadow=true) {
    for(const b of [this.solid,this.glow]){
      if(!b.positions.length)continue
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(b.positions,3))
      g.setAttribute('color',new T.Float32BufferAttribute(b.colors,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(b.normals,3))
      if(b.uv){
        const data=new Uint8Array(b.positions.length/3*2)
        data.set(b.uv);g.setAttribute('uv',new T.BufferAttribute(data,2,true))
      }
      g.setIndex(b.indices)
      const lit=b===this.glow
      const m=new T.Mesh(g,lit?this.materials[1]:this.materials[0])
      m.castShadow=shadow&&!lit
      m.receiveShadow=!lit
      this.parent.add(m)
    }
    this.solid=bucket();this.glow=bucket()
    return this.parent
  }
}
export function rng(seed) {
  let t=seed
  return ()=>{t=(1664525*t+1013904223)>>>0;return t/4294967296}
}
export function canvas(w,h,paint){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  paint(c.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}
export function gradientTexture(stops) {
  const c=document.createElement('canvas')
  c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  stops.forEach(([offset,color])=>g.addColorStop(offset,color))
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  return new T.CanvasTexture(c)
}
export function dispose(root){
  const set=new Set()
  root.traverse(o=>{
    if(o.isInstancedMesh)set.add(o)
    if(o.geometry)set.add(o.geometry)
    if(o.material){
      for(const m of [o.material].flat()){
        set.add(m)
        if(m.map)set.add(m.map)
      }
    }
  })
  set.forEach(x=>x.dispose())
}
