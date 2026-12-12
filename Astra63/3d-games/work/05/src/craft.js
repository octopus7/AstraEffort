import * as T from 'three'
const box=new T.BoxGeometry(), rock=new T.IcosahedronGeometry(1,0), round=new T.IcosahedronGeometry(1,1)
const cyls=new Map(), colorCache=new Map()
const wood=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
wood.shadowSide=T.FrontSide
export function tint(color,amt=1) {return new T.Color(color).multiplyScalar(amt)}
const X=new T.Vector3(), Y=new T.Vector3(0,1,0), Q=new T.Quaternion(), E=new T.Euler(), S=new T.Vector3()
const M=new T.Matrix4(), V=new T.Vector3(), N=new T.Vector3(), NM=new T.Matrix3()
function color(c){
  if (c.isColor) return c
  if (!colorCache.has(c)) colorCache.set(c,new T.Color(c))
  return colorCache.get(c)
}
// Opaque scenery built once per district or track segment. No per-prop draw calls.
export class Craft {
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
  push(g,x,y,z,w,h,d,c,ax=0,ay=0,az=0) {
    const col=color(c),j=this.p.length/3
    M.compose(X.set(x,y,z), ax.isQuaternion?ax:Q.setFromEuler(E.set(ax,ay,az,'YXZ')),S.set(w,h,d))
    NM.getNormalMatrix(M)
    const {position:pos,normal:norm}=g.attributes
    for(let k=0;k<pos.count;k++) {
      V.fromBufferAttribute(pos,k).applyMatrix4(M)
      N.fromBufferAttribute(norm,k).applyNormalMatrix(NM)
      const fac=1+pos.getY(k)*.112
      this.p.push(V.x,V.y,V.z);this.n.push(N.x,N.y,N.z);this.c.push(col.r*fac,col.g*fac,col.b*fac)
    }
    if(g.index) for(let k=0;k<g.index.count;k++)this.i.push(g.index.array[k]+j)
    else for(let k=0;k<pos.count;k++)this.i.push(k+j)
  }
  box(x,y,z,w,h,d,c,ay=0,ax=0,az=0){this.push(box,x,y,z,w,h,d,c,ax,ay,az)}
  ball(x,y,z,w,h,d,c,ay=0,detail=false){this.push(detail?round:rock,x,y,z,w,h,d,c,0,ay)}
  tube(x,y,z,top,btm,h,c,sides=10,ax=0,az=0,ay=0){
    const ratio=+(top/btm).toFixed(3), id=ratio+'-'+sides
    if(!cyls.has(id))cyls.set(id,new T.CylinderGeometry(ratio,1,1,sides))
    this.push(cyls.get(id),x,y,z,btm,h,btm,c,ax,ay,az)
  }
  rod(x,y,z,u,v,w,r,c,end=r,sides=10){
    X.set(u-x,v-y,w-z)
    const len=X.length()
    Q.setFromUnitVectors(Y,X.normalize())
    this.tube((x+u)/2,(y+v)/2,(z+w)/2,end,r,len,c,sides,Q)
  }
  beam(x,y,z,ex,ey,ez,w,c,d=w){
    X.set(ex-x,ey-y,ez-z)
    const l=X.length()
    if(l<1e-5)return
    Q.setFromUnitVectors(Y,X.normalize())
    this.push(box,(x+ex)/2,(y+ey)/2,(z+ez)/2,w,l,d,c,Q)
  }
  tri(a,b,c,col,c2=col,c3=col){
    const i=this.p.length/3
    N.subVectors(X.set(...b),V.set(...a)).cross(S.set(...c).sub(V)).normalize()
    this.p.push(...a,...b,...c);this.i.push(i,i+1,i+2)
    for (const v of [col,c2,c3]) {const cv=color(v);this.c.push(cv.r,cv.g,cv.b);this.n.push(N.x,N.y,N.z)}
  }
  quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
  finish(parent,cast=true,receive=true,mat=wood) {
    if(!this.p.length)return
    const g=new T.BufferGeometry()
    for(const [attr,v] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(attr,new T.Float32BufferAttribute(v,3))
    g.setIndex(this.i)
    const m=new T.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=receive
    parent.add(m)
    this.p=[];this.n=[];this.c=[];this.i=[]
    return m
  }
}
export function board(parent,x,y,z,w,h,caption,bg='#fce5a5',ink='#402817',yaw=0) {
  const canvas=document.createElement('canvas')
  const scale=caption.length===1?.25:1,hh=Math.max(64,Math.round(512*h/w))
  canvas.width=512*scale;canvas.height=Math.round(hh*scale)
  const ctx=canvas.getContext('2d')
  ctx.scale(scale,scale)
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,hh);ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.strokeRect(8,8,496,hh-16)
  ctx.fillStyle=ink;ctx.font='800 '+Math.round(hh*.65)+'px Besley, Georgia';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(caption,256,hh*.49,466)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const paint=caption==='W'?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map})
  const m=new T.Mesh(new T.PlaneGeometry(w,h),paint)
  m.position.set(x,y,z);m.rotation.y=yaw;parent.add(m)
}
