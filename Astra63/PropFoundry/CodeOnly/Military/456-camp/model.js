import * as THREE from 'three';

// 여행자 비막이 · one-person rain fly with a high, open +Z eave.
// Pegs and the two forked uprights meet the ground at y=0.
export const view = [0.606,0.414,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='여행자 비막이';
  const V=THREE.Vector3, C=THREE.Color;
  const tau=Math.PI*2, pi=Math.PI;
  let seed=456713;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const tint=(c,s)=>c.clone().multiplyScalar(s);
  const up=new V(0,1,0), forward=new V(0,0,1), right=new V(1,0,0);
  function batch(name,roughness,metalness=0) {
    const positions=[], colors=[], uvs=[], indices=[];
    return {
      vert(p,c,u,v) {
        positions.push(p.x,Math.max(0,p.y),p.z);
        colors.push(c.r,c.g,c.b);
        uvs.push(u,v);
        return positions.length/3-1;
      },
      quad(a,b,c,d) { indices.push(a,b,c,a,c,d); },
      tri(a,b,c) { indices.push(a,b,c); },
      finish() {
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({
          name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide,
        });
        root.add(new THREE.Mesh(geo,mat));
      }
    };
  }
  const cloth=batch('Waxed cotton | deep teal fly and hand-turned ochre hems',0.87);
  const timber=batch('Split hazel | bark, lighter adze marks and cut ends',0.91);
  const rope=batch('Twisted flax | guys, lashings and waxed stitching',0.93);
  const brass=batch('Worn brass eyelets',0.39,0.69);
  const teal=new C('#257071'), pine=new C('#15494d'), blue=new C('#377d7a');
  const green=new C('#315d59'), gold=new C('#ce873d'), leather=new C('#8e4229');
  const bark=new C('#744129'), sapwood=new C('#d39450'), dark=new C('#50281b');
  const twine=new C('#cd9550'), fibre=new C('#f1c887'), bronze=new C('#c18132');

  // Parallel-transported cross sections. For loops, a common normal keeps
  // the final join continuous. Small changes in radius break up bark edges.
  function tube(pool,path,radii,col,n=6,loopAxis=null,barkEnds=false) {
    let old,first,axis,firstPts,lastPts;
    for (let k=0;k<path.length;k++) {
      const prev=loopAxis?(k+path.length-1)%path.length:Math.max(k-1,0);
      const next=loopAxis?(k+1)%path.length:Math.min(k+1,path.length-1);
      const tangent=path[next].clone().sub(path[prev]).normalize();
      if (loopAxis) axis=loopAxis.clone();
      if (!axis || Math.abs(tangent.dot(axis))>0.996)
        axis=Math.abs(tangent.z)<0.8?forward.clone():right.clone();
      const b=tangent.clone().cross(axis).normalize();
      axis=b.clone().cross(tangent).normalize();
      const r=Array.isArray(radii)?radii[k]:radii;
      const ring=[], pts=[];
      const baseColor=Array.isArray(col)?col[k]:col;
      for(let j=0;j<n;j++) {
        const a=j*tau/n;
        const rough=barkEnds?1+0.048*Math.cos(3*a+k*0.34)+0.015*Math.sin(k*4+a):1;
        const p=path[k].clone().addScaledVector(axis,r*rough*Math.cos(a))
          .addScaledVector(b,r*rough*Math.sin(a));
        const tone=barkEnds?0.89+0.17*Math.cos(4*a+k*0.34):
          0.97+0.061*Math.sin(2*a+1.15*k);
        ring.push(pool.vert(p,tint(baseColor,tone),j/n,k/(path.length-1)));
        pts.push(p);
      }
      if (old) {
        for (let j=0;j<n;j++) pool.quad(old[j],old[(j+1)%n],ring[(j+1)%n],ring[j]);
      } else { first=ring; firstPts=pts; }
      old=ring; lastPts=pts;
    }
    if (loopAxis) {
      for(let j=0;j<n;j++) pool.quad(old[j],old[(j+1)%n],first[(j+1)%n],first[j]);
    } else {
      for (const end of [false,true]) {
        const pts=end?lastPts:firstPts;
        const color=barkEnds?sapwood:Array.isArray(col)?col[end?col.length-1:0]:col;
        const i=pool.vert(path[end?path.length-1:0],tint(color,0.69),0.5,0.5);
        for(let j=0;j<n;j++) {
          const a=tau*j/n;
          pool.vert(pts[j],color,0.5+0.5*Math.cos(a),0.5+0.5*Math.sin(a));
        }
        for(let j=0;j<n;j++) {
          const a=i+1+j,b=i+1+(j+1)%n;
          if(end) pool.tri(i,a,b);
          else pool.tri(i,b,a);
        }
      }
    }
  }
  function band(pool,p,normal,radius,rad,col,n=12) {
    const axis=normal.clone().normalize();
    const f=axis.clone().cross(Math.abs(axis.z)<0.85?forward:right).normalize();
    const g=axis.clone().cross(f).normalize();
    const pts=[];
    for(let k=0;k<n;k++) {
      const a=k*tau/n;
      pts.push(p.clone().addScaledVector(f,radius*Math.cos(a))
        .addScaledVector(g,radius*Math.sin(a)));
    }
    tube(pool,pts,rad,col,5,axis);
  }
  function series(n,fn) {
    return Array.from({length:n+1},(_,i)=>fn(i/n));
  }

  // u is the span along the pole (-1..1), t runs from ridge to each eave.
  // Each corner pulls a fan of wrinkles into the tensioned canvas. A concave
  // side cut and a slight belly in the middle keep the profile soft.
  function fly(u,t,s) {
    const w = 1.198-0.091*Math.sin(pi*t)+0.036*t;
    const free=1-u*u;
    const lift=Math.sin(pi*t);
    const z=0.04 + s*t*(s>0 ? 1.021 : 1.298)
      -s*free*t*t*(s>0?0.117:0.092);
    const ridge=1.674-0.062*free+u*0.012;
    const edge=s>0 ? 1.089-0.123*free+0.022*u : 0.233-0.089*free-0.022*u;
    const d=1-Math.abs(u);
    const corner=Math.exp(-3.3*d-2*(1-t));
    const crease=(0.034-0.013*t)*corner*Math.sin(29*d-11*(1-t)+0.54*u);
    const rolls=0.016*Math.sin(12*u+2.7*t+s)*Math.sin(5.4*t+1.8*u)
      +0.011*Math.sin(27*u+3.7*t);
    const y=ridge*(1-t)+edge*t-lift*(0.048+0.076*free)+
      t*(crease+rolls*(1.16-0.56*t*t)) + 0.013*lift*Math.cos(18*t+u*2);
    return new V(w*u,y,z);
  }
  function normal(u,t,s) {
    const du=fly(u+0.002,t,s).sub(fly(u-0.002,t,s));
    const dt=fly(u,t+0.002,s).sub(fly(u,t-0.002,s));
    return dt.cross(du).normalize().multiplyScalar(s);
  }
  const point=(u,t,s,r=0)=>fly(u,t,s).addScaledVector(normal(u,t,s),r);
  function surface(nx,ny,s,fn,color) {
    let last;
    for(let j=0;j<=ny;j++) {
      const row=[];
      for(let i=0;i<=nx;i++) {
        const a=i/nx,b=j/ny;
        const [u,t,h]=fn(a,b);
        const p=point(u,t,s,h);
        const c=typeof color==='function'?color(a,b,u,t):color;
        row.push(cloth.vert(p,c,a,b));
      }
      if(last) for(let i=0;i<nx;i++) {
        if(s>0) cloth.quad(last[i],row[i],row[i+1],last[i+1]);
        else cloth.quad(last[i],last[i+1],row[i+1],row[i]);
      }
      last=row;
    }
  }
  function stitch(u,t,u1,t1,s,h=0.014,col=fibre,w=0.0019) {
    const du=u1-u,dt=t1-t;
    const q=w/Math.hypot(du,dt);
    const i=cloth.vert(point(u+q*dt,t-q*du,s,h),col,0,0);
    cloth.vert(point(u-q*dt,t+q*du,s,h),col,1,0);
    cloth.vert(point(u1-q*dt,t1+q*du,s,h),col,1,1);
    cloth.vert(point(u1+q*dt,t1-q*du,s,h),col,0,1);
    cloth.quad(i,i+1,i+2,i+3);
  }
  for(const s of [-1,1]) {
    const rows=s>0?16:23;
    surface(58,rows,s,(a,b)=>[2*a-1,b,0], (a,b,u,t) => {
      const wear=0.2+0.22*t+0.1*Math.cos(8*u+3*b);
      const c=teal.clone().lerp(blue,wear);
      c.lerp(pine,0.47*Math.pow(1-t,4)+0.12*Math.abs(u));
      const fade=Math.sin(14*u+3*t+s)+0.52*Math.cos(27*u-7*t);
      return tint(c,0.94+0.067*fade+range(-0.013,0.013)+(s<0?-0.069:0));
    });
    // Folded ridge seam, flat-felled panel seams, outer binding and hem.
    surface(58,2,s,(a,b)=>[a*2-1,b*0.049,0.007],(a,b)=>tint(pine,1.22-b*0.38));
    surface(58,3,s,(a,b)=>[a*2-1,0.938+0.062*b,0.007],(a,b)=>tint(gold,0.82+0.21*b+0.058*Math.sin(a*11)));
    surface(58,1,s,(a,b)=>[a*2-1,0.916+0.014*b,0.0065],pine);
    for(const dir of [-1,1]) {
      surface(2,rows,s,(a,b)=>[(0.961+0.039*a)*dir,b,0.008],(a,b)=>tint(green,1.13-a*0.49));
      const seam=0.338*dir;
      surface(2,rows,s,(a,b)=>[seam+(a-0.5)*0.031,0.047+0.89*b,0.006],
        (a,b)=>pine.clone().lerp(blue,0.21+0.6*a));
      for(let k=0;k<27;k++) {
        const t=0.064+k*0.031;
        stitch(seam-0.004,t,seam-0.004,t+0.015,s,0.0095,tint(blue,1.39));
      }
      tube(cloth,series(rows,t=>point(dir,t,s,0.004)),0.0125,pine,5);
      // Heavy triangular backing around each corner tie.
      surface(7,7,s,(a,b)=>[dir*(1-a*(0.018+0.197*b)),0.782+b*0.218,0.013],
        (a,b)=>tint(leather,0.88+0.18*Math.sin(3*a)+0.09*b));
      for(let j=1;j<9;j++) {
        const b=j/10;
        stitch(dir*(0.993-0.187*b),0.793+0.21*b,dir*(0.993-0.187*(b+0.059)),0.793+0.21*(b+0.059),s,0.018);
      }
      const origin=point(dir*0.951,0.956,s,0.022);
      const face=normal(dir*0.951,0.956,s);
      band(brass,origin,face,0.025,0.0067,bronze,12);
      tube(rope,[origin.clone().addScaledVector(face,-0.003),origin.clone().addScaledVector(face,0.002)],
        0.019,dark,10);
    }
    tube(cloth,series(58,a=>point(2*a-1,1,s)),0.014,tint(leather,0.89),6);
    for(let k=0;k<47;k++) {
      const u=-0.78+k*0.033;
      stitch(u,0.959,u+0.019,0.959,s,0.0115,fibre,0.0022);
    }
    // Repaired wear spot on the exposed face, with a slightly crooked edge.
    const repair=s>0?[0.57,0.55]:[-0.68,0.68];
    function patch(a,b) {
      return [repair[0]+(a-0.5)*0.177-0.041*(b-0.5)+0.003*Math.sin(6*b),
        repair[1]+(b-0.5)*0.177+0.033*(a-0.5),0.0087];
    }
    surface(7,6,s,patch,(a,b)=>tint(green,0.89+0.047*Math.sin(a*4+b*6)));
    for(let k=0;k<6;k++) for(const m of [0.069,0.93]) {
      const a=0.078+0.145*k;
      const p=patch(a,m),q=patch(a+0.073,m);
      const l=patch(m,a),r=patch(m,a+0.073);
      stitch(p[0],p[1],q[0],q[1],s,0.013,twine);
      stitch(l[0],l[1],r[0],r[1],s,0.013,twine);
    }
  }

  // Slightly bowed ridge pole, hand-cut forked saplings and cord lashings.
  const beam=x=>new V(x,1.59-0.062*(1-Math.pow(x/1.20,2))+0.01*x,0.04);
  tube(timber,series(16,t=>beam(2.88*t-1.44)),[0.034,0.041,0.045,0.044,0.041,0.04,
    0.042,0.044,0.045,0.043,0.041,0.043,0.045,0.045,0.046,0.045,0.037],bark,10,null,true);
  for (const d of [-1,1]) {
    const X=1.276*d;
    const Y=beam(X).y;
    const pole=y=>new V(X+d*0.052*(1-y/Y)+0.017*Math.sin(4*y),y,
      0.04+0.053*(1-y/Y)+0.021*Math.sin(6*y));
    const fork=pole(Y-0.164);
    const branch=new V(X,Y+0.137,0.173);
    const tip=new V(X,Y+0.185,-0.077);
    const path=[pole(0),pole(0.04),pole(0.36),pole(0.78),pole(1.007),pole(1.225),
      fork,new V(X,Y-0.04,-0.03),tip.clone().addScaledVector(up,-0.017),tip];
    tube(timber,path,[0.054,0.062,0.051,0.054,0.05,0.049,0.055,0.043,0.036,0.029],
      [dark,bark,bark,tint(bark,1.19),bark,bark,bark,bark,tint(bark,1.43),sapwood],10,null,true);
    // Long tapered bark scars and lighter scuffed edges around the hand grip.
    for (let j=0;j<13;j++) {
      const n=1+(j%5);
      const u=range(0.016,0.47),v=Math.min(0.99,u+range(0.21,0.7));
      const a=range(0,tau);
      const r=[0.054,0.062,0.051,0.054,0.05,0.049,0.055];
      const axis=path[n+1].clone().sub(path[n]).normalize();
      const side=axis.clone().cross(forward).normalize();
      const front=side.clone().cross(axis).normalize();
      const A=front.clone().multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a));
      const B=front.clone().multiplyScalar(-Math.sin(a)).addScaledVector(side,Math.cos(a));
      const cut=(t,w)=>path[n].clone().lerp(path[n+1],t)
        .addScaledVector(A,(r[n]*(1-t)+r[n+1]*t)*1.031).addScaledVector(B,w);
      const size=range(0.0025,0.0065),tone=j%3===1?dark:tint(bark,1.63);
      const i=timber.vert(cut(u,0),bark,0.5,0);
      timber.vert(cut(0.69*u+0.31*v,size),tone,1,0.31);
      timber.vert(cut(v,-size),bark,0.5,1);
      timber.vert(cut(0.41*u+0.59*v,-size),tone,0,0.59);
      timber.quad(i,i+1,i+2,i+3);
    }
    tube(timber,[fork,new V(X,Y-0.025,0.123),branch.clone().addScaledVector(up,-0.012),branch],
      [0.047,0.038,0.034,0.028],[bark,bark,bark,sapwood],9,null,true);
    const knot=pole(d<0?1.06:0.73);
    const stump=knot.clone().add(new V(0.079*d,0.087,0.018));
    tube(timber,[knot,knot.clone().lerp(stump,0.82),stump],[0.035,0.027,0.021],bark,8,null,true);
    for(let j=0;j<3;j++) {
      band(rope,pole(Y-0.241+0.023*j),up,0.053,0.012,j===1?fibre:twine);
      const x=X+0.013*d+j*0.024*d;
      band(rope,beam(x),right,0.048,0.011,twine);
    }
    for(const dir of [-1,1]) {
      tube(rope,[pole(Y-0.219).add(new V(dir*0.047,0,0.022)),new V(X+dir*0.061,Y-0.04,0.135),
        new V(X+dir*0.054,Y+0.041,0.074),new V(X+dir*0.058,Y+0.048,0.011),
        new V(X+dir*0.045,Y-0.055,-0.073),pole(Y-0.213).add(new V(0,0,-0.048))],
        0.012,twine,6);
    }
    // Canvas tie over the extending ends of the ridge pole.
    tube(rope,[fly(d,0,1),new V(X+0.036*d,Y+0.084,0.048),beam(X+0.074*d).addScaledVector(up,0.045)],
      0.013,twine,6);
    for(const s of [-1,1]) {
      const peg=new V(d*(s>0?1.534:1.428),0,s>0?1.493:-1.504);
      const dir=new V(0.23*d,1,0.34*s).normalize();
      const at=h=>peg.clone().addScaledVector(dir,h);
      tube(timber,[at(0),at(0.047),at(0.181),at(0.218),at(0.247),at(0.26)],
        [0.025,0.037,0.033,0.045,0.045,0.035],[dark,bark,bark,bark,tint(bark,1.3),sapwood],8,null,true);
      for(let j=0;j<3;j++) band(rope,at(0.136+0.018*j),dir,0.036,0.009,j===1?fibre:twine,10);
      const p=point(d*0.951,0.956,s,0.025);
      const eye=point(d,1,s,0.036);
      const anchor=at(0.158).add(new V(-d*0.034,0,-s*0.016));
      const line=t=>eye.clone().lerp(anchor,t).addScaledVector(up,-(s>0?0.023:0.008)*Math.sin(pi*t));
      tube(rope,[p,eye,...series(10,t=>line(0.026+t*0.974))],0.0095,twine,6);
      tube(rope,[eye.clone().add(new V(-0.026*d,0,0)),p.clone().addScaledVector(up,0.003),
        eye,line(0.125)],0.007,fibre,5);
      const tangent=anchor.clone().sub(eye).normalize();
      for (let k=0;k<3;k++) band(rope,line(0.109+0.017*k),tangent,0.011,0.0055,leather,8);
      tube(rope,[at(0.15),at(0.154).add(new V(0.068*d,0,0.012)),
        at(0.114).add(new V(0.109*d,0,0.025)),at(0.063).add(new V(0.128*d,0,0.028))],
        [0.012,0.01,0.009,0.006],twine,5);
    }
  }
  cloth.finish();
  timber.finish();
  rope.finish();
  brass.finish();
  return root;
}
