import { BufferGeometry, Float32BufferAttribute } from 'three'

// Metres, Y up. Each batch has one material and one draw call.
export const K = {
  plain: 0, asphalt: 1, concrete: 2, stone: 3, paint: 4, tactile: 5, coping: 6,
  wood: 7, shop: 8, drinks: 9, print: 10, led: 11, metal: 12, roof: 13,
  tile: 14, glass: 15, light: 16, sleeper: 17, wall: 18, rubber: 19, enamel:20
}
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function normal(a) {
  const l=Math.hypot(...a)||1
  return [a[0]/l,a[1]/l,a[2]/l]
}
const shift=(p,u,s,v,t)=>[p[0]+u[0]*s+v[0]*t,p[1]+u[1]*s+v[1]*t,p[2]+u[2]*s+v[2]*t]
const uvFull=[0,0,1,1]
export const tau = 2*Math.PI
export function random(seed) {
  return () => ((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
}
export function batch() {
  const pos=[],norm=[],attrs=[],uv=[],idx=[]
  let ox=0,oy=0,oz=0,cos=1,sin=0
  function group(x,y,z,angle,fn) {
    const t=[ox,oy,oz,cos,sin]
    ox+=cos*x+sin*z
    oy+=y
    oz+=cos*z-sin*x
    const c=Math.cos(angle),s=Math.sin(angle)
    sin=t[4]*c+t[3]*s
    cos=t[3]*c-t[4]*s
    fn()
    ;[ox,oy,oz,cos,sin]=t
  }
  function quad(a,b,c,d,col,k=0,rect=uvFull) {
    const i=pos.length/3
    const [nx,ny,nz]=normal(cross(sub(b,a),sub(d,a)))
    const r=(col>>16&255)/255,g=(col>>8&255)/255,h=(col&255)/255
    for(const p of [a,b,c,d]){
      pos.push(ox+cos*p[0]+sin*p[2],oy+p[1],oz+cos*p[2]-sin*p[0])
      norm.push(cos*nx+sin*nz,ny,cos*nz-sin*nx)
      attrs.push(r,g,h,k)
    }
    const [l,t,u,v]=rect
    uv.push(l,v,u,v,u,t,l,t)
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  // Outward winding of each quad keeps the underside of girders and the stairs lit correctly.
  function block(a,b,c,d,e,f,g,h,col,k) {
    quad(a,b,c,d,col,k)
    quad(f,e,h,g,col,k)
    quad(e,a,d,h,col,k)
    quad(b,f,g,c,col,k)
    quad(d,c,g,h,col,k)
    quad(e,f,b,a,col,k)
  }
  function box(x,y,z,w,h,d,col,k=0){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,q=z-d/2
    block([l,b,f],[r,b,f],[r,t,f],[l,t,f],[l,b,q],[r,b,q],[r,t,q],[l,t,q],col,k)
  }
  function face(x,y,z,w,h,col,k,rect) {
    quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,k,rect)
  }
  function slab(x,y,z,w,d,col,k=0,rect){
    quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col,k,rect)
  }
  function beam(a,b,w,d,col,k=0) {
    const dir=normal(sub(b,a))
    const u=normal(cross(dir,Math.abs(dir[2])<.92?[0,0,1]:[0,1,0]))
    const v=cross(u,dir)
    const p=(o,i,j)=>shift(o,u,w*i*.5,v,d*j*.5)
    block(p(a,-1,1),p(a,1,1),p(b,1,1),p(b,-1,1),p(a,-1,-1),p(a,1,-1),p(b,1,-1),p(b,-1,-1),col,k)
  }
  function tube(a,b,r,col,k=0,n=8,cap=false) {
    const dir=normal(sub(b,a))
    const u=normal(cross(dir,Math.abs(dir[1])>.97?[1,0,0]:[0,1,0]))
    const v=cross(dir,u)
    let s=shift(a,u,r,v,0),t=shift(b,u,r,v,0)
    for(let i=1;i<=n;i++) {
      const ang=tau*i/n,x=r*Math.cos(ang),y=r*Math.sin(ang)
      const q=shift(a,u,x,v,y),p=shift(b,u,x,v,y)
      quad(s,q,p,t,col,k)
      if(cap){quad(t,p,b,b,col,k);quad(q,s,a,a,col,k)}
      s=q;t=p
    }
  }
  function finish(){
    const geo=new BufferGeometry()
    for(const [name,arr,n] of [['position',pos,3],['normal',norm,3],['surface',attrs,4],['uv',uv,2]]){
      geo.setAttribute(name,new Float32BufferAttribute(arr,n))
      arr.length=0
    }
    geo.setIndex(idx)
    idx.length=0
    geo.computeBoundingSphere()
    return geo
  }
  return {quad,box,face,slab,group,beam,tube,finish}
}
