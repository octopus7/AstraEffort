import * as THREE from 'three';
import { finish } from './finish.js';

export const { PI, sin, cos, pow, abs, min, max, exp, sqrt, hypot } = Math;
export const tau = PI * 2;
export const clamp = (x, a=0, b=1) => min(b, max(a,x));
export const mix = (a,b,t) => a + t*(b-a);
export const add = (a,b,f=1) => [a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f];
export const mul = (a,f) => [a[0]*f,a[1]*f,a[2]*f];
export const sub = (a,b) => add(a,b,-1);
export const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const norm = a => mul(a,1/(hypot(...a)||1));
export const lerp = (a,b,t) => add(a,sub(b,a),t);
export const rgb = n => Array.isArray(n)?n:[n>>16, n>>8&255, n&255];
export const tint = (n,f) => mul(rgb(n), f);
export const X=[1,0,0], Y=[0,1,0], Z=[0,0,1];

export const WOOD=0, TILE=1, STONE=2, LIME=3, EARTH=4, IRON=5, GOLD=6, AMBER=7, LEAF=8, DARK=9;
const axes = [X,Y,Z];

// Integrate sky visibility over a Fibonacci sphere. Temporary CPU depth buffers
// give every vertex its own contact shading, including the undersides of laps.
function daylight(positions, normals, indices) {
  const count=positions.length/3, res=416, scale=res/19;
  const visibility=new Float32Array(count), weight=new Float32Array(count);
  const depth=new Float32Array(res*res), x=new Float32Array(count), y=x.slice(), z=x.slice();
  const samples=42;
  for(let k=0;k<samples;k++){
    const h=2*(k+.5)/samples-1, r=sqrt(1-h*h), a=2.39996323*k;
    const s=sin(a), c=cos(a), dx=c*r, dy=h, dz=s*r;
    const daylight=.85+.26*h;
    depth.fill(-100);
    for(let i=0,j=0;i<count;i++,j+=3){
      const u=positions[j], v=positions[j+1]-4, w=positions[j+2];
      x[i]=res/2+scale*(u*s-w*c);
      y[i]=res/2+scale*(r*v-h*(c*u+s*w));
      z[i]=u*dx+v*dy+w*dz;
    }
    for(let f=0;f<indices.length;f+=3){
      const i=indices[f], j=indices[f+1], l=indices[f+2];
      const x0=x[i], y0=y[i], x1=x[j], y1=y[j], x2=x[l], y2=y[l];
      const loX=max(0,Math.ceil(min(x0,x1,x2))), hiX=min(res-1,Math.floor(max(x0,x1,x2)));
      const loY=max(0,Math.ceil(min(y0,y1,y2))), hiY=min(res-1,Math.floor(max(y0,y1,y2)));
      if(loX>hiX||loY>hiY) continue;
      const ax=x1-x0, ay=y1-y0, bx=x2-x0, by=y2-y0;
      const det=ax*by-ay*bx;
      if(abs(det)<.000001) continue;
      const d1=z[j]-z[i], d2=z[l]-z[i], inv=1/det;
      for(let row=loY;row<=hiY;row++){
        let a=((loX-x0)*by-(row-y0)*bx)*inv, b=((row-y0)*ax-(loX-x0)*ay)*inv;
        for(let ix=loX;ix<=hiX;ix++,a+=by*inv,b-=ay*inv){
          if(a<0||b<0||a+b>1) continue;
          const p=row*res+ix, hit=z[i]+a*d1+b*d2;
          if(hit>depth[p]) depth[p]=hit;
        }
      }
    }
    for(let i=0,j=0;i<count;i++,j+=3){
      const u=normals[j], v=normals[j+1], w=normals[j+2];
      const d=u*dx+v*dy+w*dz;
      if(d<=0) continue;
      const px=Math.round(x[i]+.82*(u*s-w*c)), py=Math.round(y[i]+.82*(r*v-h*(c*u+s*w)));
      const delta=depth[py*res+px]-z[i]-.042*d;
      const occ=delta>.018? .86+.14/(1+delta*delta):0;
      visibility[i]+=(1-occ)*d*daylight;
      weight[i]+=d*daylight;
    }
  }
  for(let i=0;i<count;i++) visibility[i]/=weight[i]||1;
  return visibility;
}

// Each grid point is evaluated on a parametric patch together with its local
// brush coordinates, wear, and optional gradient. No serialized geometry.
export function workshop() {
  let state=948176;
  function rand(a=0,b=1){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return mix(a,b,state/4294967296);
  }
  const positions=[], normals=[], pigment=[], brush=[], indices=[];
  // Fit each beam or plank into a unique horizontal oak crop. Crops use the
  // already assigned seed, so the layout does not consume any new randomness.
  function oakCrop(base,seed) {
    let xMin=Infinity,yMin=Infinity,xMax=-Infinity,yMax=-Infinity;
    for(let i=base*4;i<brush.length;i+=4) {
      xMin=min(xMin,brush[i]); xMax=max(xMax,brush[i]);
      yMin=min(yMin,brush[i+1]); yMax=max(yMax,brush[i+1]);
    }
    const hash=k=>.5+.5*sin(seed*k);
    const su=min(.192+.052*hash(9.32),.976/(yMax-yMin+.001));
    const sv=min(.296+.113*hash(4.19),.976/(xMax-xMin+.001));
    const originU=hash(13.29)*(1-su*(yMax-yMin)), originV=hash(7.27)*(1-sv*(xMax-xMin));
    const reverse=hash(21.43)>.5;
    for(let i=base*4;i<brush.length;i+=4) {
      const u=originU+(brush[i+1]-yMin)*su;
      const v=originV+(brush[i]-xMin)*sv;
      brush[i]=reverse?1-u:u;
      brush[i+1]=v;
    }
  }
  function grid(m,n,kind,color,fn,out,seed=rand(0,32)) {
    const base=positions.length/3, col=rgb(color), stride=m+1;
    const pts=[];
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const u=i/m,v=j/n;
      const [p,x=u,y=v,e=0,f=1]=fn(u,v,i,j);
      pts.push(p);
      positions.push(...p);
      brush.push(x,y,e,seed);
      pigment.push(col[0]*f/255,col[1]*f/255,col[2]*f/255,kind);
    }
    if(kind===WOOD)oakCrop(base,seed);
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const k=i+j*stride;
      const du=sub(pts[k+(i<m?1:0)],pts[k-(i?1:0)]);
      const dv=sub(pts[k+(j<n?stride:0)],pts[k-(j?stride:0)]);
      const ref=typeof out==='function'?out(i/m,j/n,i,j):out;
      let face=norm(cross(du,dv));
      if(!dot(face,face)) face=norm(ref);
      if(dot(face,ref)<0)face=mul(face,-1);
      normals.push(...face);
      if(i<m&&j<n){
        const p=base+k;
        if((i+j)&1) indices.push(p,p+1,p+stride,p+1,p+stride+1,p+stride);
        else indices.push(p,p+1,p+stride+1,p,p+stride+1,p+stride);
      }
    }
  }
  function build(scene,atlas) {
    const geometry=new THREE.BufferGeometry();
    geometry.setIndex(indices);
    const attr=(name,list,n)=>geometry.setAttribute(name,new THREE.Float32BufferAttribute(list,n));
    attr('position',positions,3);
    attr('normal',normals,3);
    attr('pigment',pigment,4);
    attr('brush',brush,4);
    const light=daylight(geometry.attributes.position.array,geometry.attributes.normal.array,geometry.index.array);
    attr('sky',light,1);
    scene.add(new THREE.Mesh(geometry,finish(atlas)));
  }

  // Squared, fractured fieldstones. The six patches share their displacement
  // at the boundaries and get a rough polygonal bevel from an Lp sphere.
  function block(center,dims,color,opts={}) {
    const {kind=STONE, rough=.052, power=4.0, div=5, angle=0, roll=0, lean=0, tilt=0, shear=0}=opts;
    const seed=rand(0,32);
    const rot=p=>{
      let [x,y,z]=p;
      return [x*cos(angle)-z*sin(angle)+lean*y, y+roll*x+tilt*z, z*cos(angle)+x*sin(angle)+shear*y];
    };
    const roughen=(x,y,z)=>rough*(.51*sin(4*x+7*y+seed)*cos(6*z+seed)+.45*cos(7*y-4*z+3*seed)*sin(4*x-1.7*seed)+.5*sin(3*z+2*x-y+seed));
    for(let axis=0;axis<3;axis++) for(let sign of [-1,1]){
      const a=(axis+1)%3,b=(axis+2)%3;
      grid(div,div,kind,color,(u,v)=>{
        const q=mul(axes[axis],sign);
        q[a]=2*u-1; q[b]=2*v-1;
        const [x,y,z]=q;
        const radius=pow(pow(abs(x),power)+pow(abs(y),power)+pow(abs(z),power),-1/power);
        const wear=clamp((1-radius)*5);
        const d=roughen(x,y,z);
        const p=rot(q.map((val,k)=>val*dims[k]*.5*(radius+d)));
        return [add(center,p),u*dims[a],v*dims[b],wear,1+d*.8];
      },mul(rot(axes[axis]),sign),seed);
    }
  }

  // Adze-cut beam, parameterized by a 3D spine. Perimeter distance is kept
  // continuous around each bevel so grain wraps over the edges.
  function timber(path,width,depth,color,options={}){
    const {axis=Z,kind=WOOD,step=.14,div=4,rough=.013,bevel=.16,taper=()=>1, light=()=>1}=options;
    const seed=rand(0,32);
    let len=0;
    for(let i=0;i<20;i++)len+=hypot(...sub(path((i+1)/20),path(i/20)));
    const n=max(3,Math.ceil(len/step)), h=min(width,depth)*bevel, end=min(.15,h*.65/len);
    const ring=4*(div+1);
    const frames=[];
    for(let j=0;j<=n+4;j++) {
      const cap=j===0||j===n+4, edge=j<2||j>n+2;
      const t=edge?(j<2?0:1):mix(end,1-end,(j-2)/n);
      const p=path(t), T=norm(sub(path(min(1,t+.0005)),path(max(0,t-.0005))));
      const W=norm(cross(axis,T)), D=norm(cross(T,W));
      const size=taper(t);
      const w=width*.5*size+rough*(sin(6*t+seed)+.44*sin(len*6*t+seed)), d=depth*.5*size+rough*.72*cos(5*t+seed);
      const b=h*(1+.19*sin(len*4.7*t+seed)+.14*cos(len*8*t-seed));
      frames.push({cap,edge,t,p,T,W,D,w,d,b});
    }
    function section(i,f) {
      const k=i%ring,q=Math.floor(k/(div+1)),a=(k%(div+1))/div;
      const {w,d,b,t,edge,cap}=f, corner=a===0||a===1;
      let x,z;
      const c=edge?b*.57:0;
      if(q%2===0){x=(q===0?1:-1)*(w-c); z=(q===0?1:-1)*(a*2-1)*(d-b-c*.3);}
      else{z=(q===1?1:-1)*(d-c);x=(q===1?-1:1)*(a*2-1)*(w-b-c*.3);}
      const wave=rough*(.6*sin(6*i/ring*tau+7*len*t+seed)+.75*cos(9*len*t+seed-q*1.5))*(corner?1:.43);
      x+=wave;
      z+=wave*.73;
      if(cap)x=z=0;
      return {x,z,corner};
    }
    // Integrate arc length through the upturned ends and around the arch.
    // Measure the circumference of the middle section to unfold its bevels.
    const length=[0], around=[0], center=frames[Math.floor(frames.length/2)];
    for(let j=1;j<frames.length;j++)
      length.push(length[j-1]+hypot(...sub(frames[j].p,frames[j-1].p)));
    for(let i=1;i<=ring;i++){
      const a=section(i-1,center),b=section(i,center);
      around.push(around[i-1]+hypot(b.x-a.x,b.z-a.z));
    }
    grid(ring,n+4,kind,color,(a,b,i,j)=>{
      const f=frames[j],{p,t,W,D,edge,cap}=f;
      const {x,z,corner}=section(i,f);
      const wear=cap?0:corner?(edge?1.2:1):edge?.78:0;
      const at=add(add(p,W,x),D,z);
      return [at,around[i],length[j]+(cap?(j?.13:-.13):0),wear,light(t)*(cap?.89:1)];
    },(a,b,i,j)=>{
      const f=frames[j],{x,z}=section(i,f);
      return f.cap?mul(f.T,j?1:-1):add(mul(f.W,x),f.D,z);
    },seed);
  }
  function beam(a,b,w,d,color,options={}) {
    timber(t=>lerp(a,b,t),w,d,color,options);
  }
  function ellipsoid(p,r,color,kind=IRON,n=10,m=7) {
    grid(n,m,kind,color,(u,v)=>{
      const a=tau*u,b=PI*(v-.5);
      return [add(p,[r[0]*cos(a)*cos(b),r[1]*sin(b),r[2]*sin(a)*cos(b)])];
    },(u,v)=>[cos(tau*u)*sin(PI*v),-cos(PI*v),sin(tau*u)*sin(PI*v)]);
  }
  return {grid,block,timber,beam,ellipsoid,build,rand};
}
