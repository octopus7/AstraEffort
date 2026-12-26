import * as THREE from 'three';

// 지하 석실 바닥. 4 x 4 m module, laid from y=-0.50 to walking level y=0.
// Half and quarter setts along the perimeter join at 4 m centres in X and Z.
export const view = [.44, 1.13, 1];

const P = THREE.Vector2;
const V = THREE.Vector3;
const up = new V(0,1,0);
const at = (p,h) => new V(p.x,h,p.y);
const mix = (a,b,t) => a.clone().lerp(b,t);
const average = arr => arr.reduce((a,b)=>a.add(b),new P()).divideScalar(arr.length);
const rect = (x,z,w,d) => [new P(x,z),new P(x+w,z),new P(x+w,z+d),new P(x,z+d)];
const inward = (a,b) => new P(a.y-b.y,b.x-a.x).normalize();
const perimeter = v => Math.abs(Math.abs(v)-2)<1e-5;
const boundary = (a,b) => (perimeter(a.x) && Math.abs(a.x-b.x)<1e-5) ||
  (perimeter(a.y) && Math.abs(a.y-b.y)<1e-5);

// Convex polygon intersection, for shared cut lines and fitted edge pieces.
function half(points,n,d) {
  const out=[];
  for (let k=0;k<points.length;k++) {
    const a=points[k],b=points[(k+1)%points.length];
    const da=a.dot(n)-d,db=b.dot(n)-d;
    if(da < 1e-7) out.push(a);
    if(da*db < -1e-12) out.push(mix(a,b,da/(da-db)));
  }
  return out;
}

// A low frequency mineral wash, with a few ochre-green damp patches.
// The noise lattices close on both axes. UVs cover exactly one module.
function wash(rand) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d'), image=ctx.createImageData(256,256);
  const cells = [7,17,41,91].map(n=>{
    const field=Float32Array.from({length:n*n},()=>rand());
    return (x,y)=>{
      x*=n;y*=n;
      const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
      const f=(s,t)=>field[((j+t)%n)*n+(i+s)%n];
      return (1-b)*((1-a)*f(0,0)+a*f(1,0))+b*((1-a)*f(0,1)+a*f(1,1));
    };
  });
  const patches=[[-.71,-.3,.23,.45],[.81,.67,.44,.17],[1.47,.67,.27,.14],
    [1.53,1.04,.38,.32],[-.72,1.6,.15,.36],[-1.59,-.63,.26,.19]];
  for (let i=0;i<256*256;i++) {
    const u=(i%256+.5)/256,v=(255.5-Math.floor(i/256))/256;
    const a=cells[0](u,v),b=cells[1](u,v),c=cells[2](u,v),d=cells[3](u,v);
    const mineral=.47*a+.29*b+.16*c+.08*d;
    const tint=222+44*mineral+5*Math.floor(c*3)-3*rand();
    let moss=0;
    for(const [x,y,w,h] of patches) {
      const r=((u*4-2-x)/w)**2+((v*4-2-y)/h)**2;
      if(r<1.6) moss=Math.max(moss,Math.min(1,(.6-r+(c-.44)*1.5+(d-.5)*.9)*1.35));
    }
    const m=moss*(.65+b*.35);
    image.data[i*4]=tint*(1-.13*m);
    image.data[i*4+1]=tint*(1-.061*m);
    image.data[i*4+2]=tint*(1-.43*m);
    image.data[i*4+3]=255;
  }
  ctx.putImageData(image,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.name='Mineral bloom and damp seams';
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  return map;
}

export function createProp() {
  const model = new THREE.Group();
  model.name = '지하 석실 바닥';
  let seed=0xfecac;
  const rand=() => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=list=>list[Math.floor(rand()*list.length)];
  const pos=[],norm=[],col=[],uv=[];
  function vertex(p,n,c) {
    pos.push(p.x,p.y,p.z); norm.push(n.x,n.y,n.z);
    col.push(c.r,c.g,c.b);
    uv.push((Math.abs(n.x)>.72?p.z:p.x)*.25+.5,(Math.abs(n.y)>.6?p.z:p.y)*.25+.5);
  }
  function tri(a,b,c,normal,color) {
    vertex(a,normal,color); vertex(b,normal,color); vertex(c,normal,color);
  }
  const damp = new THREE.Color(0x39423b);
  const slate = [0x576268,0x697175,0x616a6f,0x747772,0x5f686e,0x74746e];
  const keys = [0x434a4a,0x4c5552,0x4c5353,0x525656];
  const bed = [0x565350,0x484b49,0x4a4a4b,0x605d58,0x515353];
  // A radial cut around each slab makes every joint and chip catch the light.
  // Each row links a bottom bevel, dark skirt, upper bevel and worn face.
  function slab(poly,bottom,top,palette,scale,kind) {
    const center=average(poly);
    const base=new THREE.Color(pick(palette));
    const row=[], count=poly.length;
    const joints = poly.map((a,k)=>{
      const b=poly[(k+1)%count],prev=poly[(k+count-1)%count];
      const n0=inward(prev,a), n1=inward(a,b), denominator=1+n0.dot(n1);
      const gap0=boundary(prev,a)?0:.009*scale;
      const gap1=boundary(a,b)?0:.009*scale;
      const mt=n0.dot(n1);
      const delta = n0.clone().multiplyScalar(gap0-mt*gap1).addScaledVector(n1,gap1-mt*gap0).divideScalar(1-mt*mt);
      return {p:a.clone().add(delta),miter:n0.add(n1).divideScalar(denominator),
        clip:(.027+.044*rand())*scale,wear:.019*scale*(.73+.54*rand())};
    });
    for(let k=0;k<count;k++) {
      const a=joints[k],b=joints[(k+1)%count], len=a.p.distanceTo(b.p);
      const direction=b.p.clone().sub(a.p).normalize(), normal=inward(a.p,b.p);
      const seam=boundary(poly[k],poly[(k+1)%count]);
      function step(d,edge,cut,wear,shade=1) {
        const p=a.p.clone().addScaledVector(direction,d).addScaledVector(normal,cut);
        const rim=p.clone().addScaledVector(edge,wear);
        const moss=kind==='base'?0:Math.max(0,.63*Math.sin(p.x*6.4+p.y*2.5)-.25*Math.cos(p.y*10.5));
        const pigment=base.clone().lerp(damp,.07+moss*.31).multiplyScalar(shade);
        const c=(power)=>pigment.clone().multiplyScalar(power);
        const soften=new V(-edge.x,0,-edge.y).normalize();
        const v=(q,y,n,color)=>({p:at(q,y),n,c:color});
        row.push([
          v(rim,bottom,soften.clone().lerp(new V(0,-1,0),.65).normalize(),c(.67)),
          v(p,bottom+.016*scale,soften.clone(),c(.68)),
          v(p,top-wear,soften.clone().lerp(up,.13).normalize(),c(.82)),
          v(rim,top-.001*scale,soften.clone().lerp(up,.92).normalize(),c(1.27)),
          v(mix(rim,center,.05),top,up,base.clone().lerp(damp,.09+.11*moss)),
          v(mix(rim,center,.35),top,up,base.clone().multiplyScalar(1.0+.006*rand())),
        ]);
      }
      const start=Math.min(a.clip,len*.19),end=Math.min(b.clip,len*.19);
      step(start,mix(normal,a.miter,.68),0,a.wear);
      if(len>.37 && kind!=='base' && !seam) {
        const along=len*(.31+.37*rand()), w=Math.min(len*.115,.035+.069*rand());
        const deep=(.008+.043*rand()**2)*scale;
        step(along-w,normal,0,.02*scale);
        step(along-w*.32,normal,deep,.022*scale+deep*.5,.91);
        step(along+w*.55,normal,deep*.49,.022*scale,.93);
        step(along+w,normal,0,.021*scale);
      } else if(len>.32) {
        step(len*.5,normal,0,.019*scale);
      }
      step(len-end,mix(normal,b.miter,.68),0,b.wear);
    }
    const emit=({p,n,c})=>vertex(p,n,c);
    const down = new V(0,-1,0);
    for(let i=0;i<row.length;i++) {
      const a=row[i],b=row[(i+1)%row.length];
      tri(at(center,bottom),a[0].p,b[0].p,down,base.clone().multiplyScalar(.6));
      for(let j=0;j<5;j++) {
        emit(a[j]); emit(a[j+1]); emit(b[j]);
        emit(b[j]); emit(a[j+1]); emit(b[j+1]);
      }
      vertex(at(center,top),up,base.clone().multiplyScalar(1.035)); emit(b[5]);emit(a[5]);
    }
    if(kind==='base') return;
    // Chisel flecks, iron oxide stains and narrow natural veins cut across
    // the exposed portions. Keep marks inside their individual flags.
    const area=Math.abs(THREE.ShapeUtils.area(poly));
    const pigment=(strength)=>base.clone().multiplyScalar(strength);
    const dot=(q,h)=>at(q,top+h);
    function inside(q,margin) {
      return poly.every((a,k)=>inward(a,poly[(k+1)%count]).dot(q.clone().sub(a))>margin);
    }
    for(let j=0;j<Math.floor(area*29);j++) {
      const p=center.clone().add(new P((rand()-.5)*1.25,(rand()-.5)*1.25));
      if(!inside(p,.126)) continue;
      const t=rand()*.56+.16, size=.007+.035*rand()**2;
      const v=new P(Math.cos(t),Math.sin(t)).multiplyScalar(size);
      const u=new P(-v.y,v.x).multiplyScalar(.22+.45*rand());
      const a=dot(p.clone().add(v),.00028), b=dot(p.clone().sub(v),.00028);
      const c=dot(p.clone().add(u),.00028), d=dot(p.clone().addScaledVector(u,-.48),.00028);
      tri(a,b,c,up,pigment(.66));tri(b,a,d,up,pigment(1.18));
    }
    if (kind!=='flag') return;
    if(rand()<.65) {
      const k=Math.floor(rand()*count);
      const corner=mix(poly[k],poly[(k+1)%count],.34);
      const to=center.clone().sub(corner);
      const unit=new P(-to.y,to.x).normalize();
      let prev;
      for (let i=0;i<10;i++) {
        const p=corner.clone().addScaledVector(to,.09+i*.06).addScaledVector(unit,(rand()-.5)*.057);
        const width=.0064*(1-i*.1);
        const q=[-1,1,2.4].map(f=>dot(p.clone().addScaledVector(unit,width*f),.00063));
        if(prev) for (let l=0;l<2;l++) {
          const tone=pigment(l===0?.42:1.32);
          tri(prev[l],prev[l+1],q[l],up,tone);
          tri(q[l],prev[l+1],q[l+1],up,tone);
        }
        prev=q;
      }
    }
  }

  // Core and weathered masonry subfloor are finished on all four sides.
  slab(rect(-1.959,-1.959,3.918,3.918),-.487,-.092,[0x292e2b],.38,'base');
  for(let r=0;r<4;r++) {
    const line=r%2?[-2,-1.51,-.46,.55,1.50,2]:[-2,-1,0,1,2];
    for(let i=1;i<line.length;i++) slab(rect(line[i-1],r-2,line[i]-line[i-1],1),-.5,-.18,bed,1.18,'base');
  }
  const stride=4/3, corner=.296;
  for(let iz=0;iz<3;iz++) for(let ix=0;ix<3;ix++) {
    const x=ix*stride-2,z=iz*stride-2;
    const c=corner,s=stride;
    const p=[[c,0],[s-c,0],[s,c],[s,s-c],[s-c,s],[c,s],[0,s-c],[0,c]].map(([a,b])=>new P(x+a,z+b));
    if((ix===0 && iz===1)||(ix===2 && iz===2)) {
      const n = ix===2?new P(-.71,.64):new P(.56,.877);
      const d = average(p).dot(n)+(ix===2?.29:.355);
      slab(half(p,n,d),-.174,0,slate,1,'flag');
      slab(half(p,n.clone().negate(),-d),-.174,0,slate,1,'fragment');
    } else slab(p,-.174,0,slate,1,'flag');
  }
  for(let iz=0;iz<=3;iz++) for(let ix=0;ix<=3;ix++) {
    const x=ix*stride-2,z=iz*stride-2;
    let p=[new P(x,z-corner),new P(x+corner,z),new P(x,z+corner),new P(x-corner,z)];
    for (const n of [new P(-1,0),new P(1,0),new P(0,1),new P(0,-1)]) p=half(p,n,2);
    slab(p,-.174,0,keys,.78,'sett');
  }
  const geometry=new THREE.BufferGeometry();
  // Include the incised surface marks in the placement plane.
  for(let i=1;i<pos.length;i+=3) pos[i]=Math.min(0,pos[i]-.00063*(pos[i]+.5)*2);
  for(const [name,arr,n] of [['position',pos,3],['normal',norm,3],['color',col,3],['uv',uv,2]]) {
    geometry.setAttribute(name,new THREE.Float32BufferAttribute(arr,n));
  }
  const material=new THREE.MeshStandardMaterial({name:'Damp flagstone, dark slate setts and mortar',roughness:.78,vertexColors:true});
  if(typeof document!=='undefined') material.map=wash(rand);
  model.add(new THREE.Mesh(geometry,material));
  return model;
}
