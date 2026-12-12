import {BufferGeometry, Float32BufferAttribute, Mesh} from 'three'

export const PI=Math.PI, TAU=2*PI
let seed=31415
export const setSeed=n=>{seed=n}
export function withSeed(value,build){
  const restore=seed
  try{seed=value;build()}finally{seed=restore}
}
export function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export const pick=a=>a[Math.floor(random()*a.length)]
export const range=(l,h)=>l+(h-l)*random()
export const rgb=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255]
export const walls=[],lamps=[],flares=[],sounds=[],steam=[]
let points=[],norms=[],surface=[],maps=[],indices=[]
let X=0,Y=0,Z=0,C=1,S=0
export const xyz=(x,y,z)=>[X+x*C+z*S,Y+y,Z+z*C-x*S]
export function at(x,y,z,angle,fn){
  const prev=[X,Y,Z,C,S], c=Math.cos(angle),s=Math.sin(angle)
  ;[X,Y,Z]=xyz(x,y,z)
  ;[C,S]=[C*c-S*s,C*s+S*c]
  fn()
  ;[X,Y,Z,C,S]=prev
}
export function solid(x,z,w,d){
  const [a,,b]=xyz(x,0,z)
  let dw=(Math.abs(C*w)+Math.abs(S*d))*.5,dd=(Math.abs(S*w)+Math.abs(C*d))*.5
  walls.push([a-dw,b-dd,a+dw,b+dd])
}
export function lamp(x,y,z,col,power=1,radius=4){lamps.push([...xyz(x,y,z),...rgb(col),power,radius])}
export function halo(x,y,z,col,r=1,energy=.4){flares.push([...xyz(x,y,z),...rgb(col),r,energy])}
export function sound(name,x,y,z,r=8,id){sounds.push([name,...xyz(x,y,z),r,Math.atan2(S,C),id])}
export function vent(x,y,z,scale=1,milk=false){steam.push([...xyz(x,y,z),scale,milk])}
function vertex(x,y,z,nx,ny,nz,col,e,u,v,kind){
  points.push(X+x*C+z*S,Y+y,Z+z*C-x*S)
  norms.push(nx*C+nz*S,ny,nz*C-nx*S)
  surface.push((col>>16)/255,(col>>8&255)/255,(col&255)/255,e)
  maps.push(u,v,kind)
}
function quad(x,y,z, ax,ay,az, bx,by,bz, nx,ny,nz,col,e,k,id=-1){
  const n=points.length/3
  let u=-1,v=-1,l=-1,t=-1
  if(id===-2){u=0;l=1;v=0;t=1}
  if(id>=0){u=(id%8+.012)/8;v=(Math.floor(id/8)+.988)/8;l=u+.122;t=v-.122}
  vertex(x-ax-bx,y-ay-by,z-az-bz,nx,ny,nz,col,e,u,v,k)
  vertex(x+ax-bx,y+ay-by,z+az-bz,nx,ny,nz,col,e,l,v,k)
  vertex(x+ax+bx,y+ay+by,z+az+bz,nx,ny,nz,col,e,l,t,k)
  vertex(x-ax+bx,y-ay+by,z-az+bz,nx,ny,nz,col,e,u,t,k)
  indices.push(n,n+1,n+2,n+2,n+3,n)
}
// Two-sided faces for the upturned eaves and folded paper streamers.
export function sheet(a,b,c,d,col,e=0,k=0){
  const u=b.map((v,i)=>v-a[i]),v=d.map((z,i)=>z-a[i])
  const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0]
  const inv=1/(Math.hypot(nx,ny,nz)||1)
  for(const side of [1,-1]){
    const start=points.length/3,j=side*inv
    for(const p of side>0?[a,b,c,d]:[d,c,b,a])vertex(...p,nx*j,ny*j,nz*j,col,e,-1,-1,k)
    indices.push(start,start+1,start+2,start+2,start+3,start)
  }
}
export function box(x,y,z,w,h,d,col,e=0,k=0){
  w*=.5;h*=.5;d*=.5
  quad(x,y,z+d,w,0,0,0,h,0,0,0,1,col,e,k)
  quad(x,y,z-d,-w,0,0,0,h,0,0,0,-1,col,e,k)
  quad(x+w,y,z,0,0,-d,0,h,0,1,0,0,col,e,k)
  quad(x-w,y,z,0,0,d,0,h,0,-1,0,0,col,e,k)
  quad(x,y+h,z,w,0,0,0,0,-d,0,1,0,col,e,k)
  if(y-h+Y>.01)quad(x,y-h,z,w,0,0,0,0,d,0,-1,0,col,e,k)
}
export function panel(x,y,z,w,h,id,e=1,col=0xffffff,k=0){quad(x,y,z,w*.5,0,0,0,h*.5,0,0,0,1,col,e,k,id)}
// A round, UV-mapped face keeps the brass frame open at oblique camera angles.
export function dial(x,y,z,r,k){
  const b=points.length/3
  vertex(x,y,z,0,0,1,0xffffff,1,.5,.5,k)
  for(let i=0;i<=48;i++){
    const a=TAU*i/48,u=Math.cos(a),v=Math.sin(a)
    vertex(x+u*r,y+v*r,z,0,0,1,0xffffff,1,.5+.5*u,.5+.5*v,k)
    if(i)indices.push(b,b+i,b+i+1)
  }
}
// Closed, shared vertices along the bezel avoid seams between separate tubes.
export function bezel(x,y,z,r,w,col,e){
  const base=points.length/3
  for(let i=0;i<48;i++){
    const u=Math.cos(TAU*i/48),v=Math.sin(TAU*i/48)
    for(let j=0;j<8;j++){
      const h=Math.cos(TAU*j/8),d=Math.sin(TAU*j/8),s=r+w*h
      vertex(x+u*s,y+v*s,z+w*d,h*u,h*v,d,col,e,-1,-1,0)
      const a=base+i*8,b=base+(i+1)%48*8,k=(j+1)%8
      indices.push(a+j,b+j,b+k,b+k,a+k,a+j)
    }
  }
}
export function rod(a,b,ra,col,e=0,rb=ra,steps=6,k=0){
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const len=Math.hypot(x,y,z)
  if(len<1e-5)return
  x/=len;y/=len;z/=len
  const d=Math.hypot(x,z),ux=d?z/d:1,uz=d?-x/d:0
  const vx=y*uz,vy=z*ux-x*uz,vz=-y*ux
  for(let i=0;i<=steps;i++){
    let t=i*TAU/steps,co=Math.cos(t),si=Math.sin(t)
    let dx=ux*co+vx*si,dy=vy*si,dz=uz*co+vz*si
    let j=points.length/3
    vertex(a[0]+dx*ra,a[1]+dy*ra,a[2]+dz*ra,dx,dy,dz,col,e,-1,-1,k)
    vertex(b[0]+dx*rb,b[1]+dy*rb,b[2]+dz*rb,dx,dy,dz,col,e,-1,-1,k)
    if(i)indices.push(j-2,j,j-1,j-1,j,j+1)
  }
}
export function cyl(x,y,z,r,h,col,e=0,top=r,n=10,k=0){
  rod([x,y-h*.5,z],[x,y+h*.5,z],r,col,e,top,n,k)
}
// Wrap a label continuously around a circular can, putting the seam on the back.
export function wrapLabel(r,h,id){
  const n=16,start=points.length/3
  for(let j=0;j<=n;j++){
    const a=TAU*(j/n-.5),s=Math.sin(a),c=Math.cos(a),u=(id%3+.004+.992*j/n)/3
    for(let k=0;k<=1;k++)vertex(s*r,(k-.5)*h,c*r,s,0,c,0xffffff,.7,u,(Math.floor(id/3)+.99-.98*k)*.5,-3)
    if(j){
      const p=start+j*2
      indices.push(p-2,p,p+1,p-2,p+1,p-1)
    }
  }
}
export function underside(x,y,z,r,col,e=.14,n=10){
  const base=points.length/3
  vertex(x,y,z,0,-1,0,col,e,-1,-1,0)
  for(let j=0;j<=n;j++){
    const a=TAU*j/n
    vertex(x+r*Math.cos(a),y,z+r*Math.sin(a),0,-1,0,col,e,-1,-1,0)
    if(j)indices.push(base,base+j,base+j+1)
  }
}
export function wire(a,b,slack,r=.012,col=0x141123){
  let p=a
  for(let i=1;i<=9;i++){
    let t=i/9,q=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-slack*4*t*(1-t),a[2]+t*(b[2]-a[2])]
    rod(p,q,r,col,0,r,4);p=q
  }
}
// Two-sided folded leaf or petal. Shared vertices carry the colour falloff along the blade.
export function blade(base,axis,width,bow,col,e,k=0,round=false){
  const first=points.length/3
  function point(t,u,lift,light){
    const q=base.map((p,j)=>p+t*axis[j]+u*width[j]+lift*bow[j])
    vertex(...q,.41*u,.66,1,col,e*light,-1,-1,k)
  }
  point(.5,0,1,.92)
  point(0,0,0,.35)
  for(let s of [1,-1]){
    if(s<0)point(1,0,0,1.19)
    for(let i=0;i<3;i++){
      const j=s<0?2-i:i
      point(round?[.29,.74,.937][j]:[.19,.46,.77][j],s*(round?[.71,1,.64][j]:[.8,1,.65][j]),j===1?.38:.21,(.63+j*.207)*(1+s*.117))
    }
  }
  for(let j=1;j<=8;j++){
    const a=first+j,b=first+1+j%8
    indices.push(first,a,b,first,b,a)
  }
}
// Shared horizontal rings keep a hanging thread closed as it bends.
export function filament(path,r,tint,trim,k){
  for(let i=0;i<path.length;i++){
    const [x,y,z]=path[i],base=points.length/3
    for(let j=0;j<6;j++){
      const a=j*PI/3,s=Math.sin(a),c=Math.cos(a)
      vertex(x+r*s,y,z+r*c,s,0,c,i>8?trim:tint,.814,-1,-1,k)
      if(i){
        const n=base+j,m=base+(j+1)%6
        indices.push(n-6,n,m-6,m-6,n,m)
      }
    }
  }
}
// Smooth ellipsoid with correct normals for non-uniform radii. Shared by ceramics and characters.
export function oval(x,y,z,rx,ry,rz,col,e=.17,cols=10,rows=6,k=0){
  const base=points.length/3
  for(let i=0;i<=rows;i++){
    const a=PI*i/rows,sy=-Math.cos(a),r=Math.sin(a)
    for(let j=0;j<cols;j++){
      const b=TAU*j/cols,sx=r*Math.sin(b),sz=r*Math.cos(b)
      let nx=sx/rx,ny=sy/ry,nz=sz/rz,l=Math.hypot(nx,ny,nz)
      vertex(x+rx*sx,y+ry*sy,z+rz*sz,nx/l,ny/l,nz/l,col,e,-1,-1,k)
      if(!i)continue
      const lo=base+(i-1)*cols+j,ri=base+(i-1)*cols+(j+1)%cols
      if(i>1)indices.push(lo,ri,lo+cols)
      if(i<rows)indices.push(ri,ri+cols,lo+cols)
    }
  }
}
export function flush(parent,material){
  if(!points.length)return
  const g=new BufferGeometry()
  for(let [name,array,n] of [['position',points,3],['normal',norms,3],['surface',surface,4],['maps',maps,3]])
    g.setAttribute(name,new Float32BufferAttribute(array,n))
  g.setIndex(indices)
  const m=new Mesh(g,material)
  g.computeBoundingSphere()
  parent.add(m)
  points=[];norms=[];surface=[];maps=[];indices=[]
  return m
}

