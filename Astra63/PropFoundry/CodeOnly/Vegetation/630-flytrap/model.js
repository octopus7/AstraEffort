import * as THREE from 'three';

// 거대 파리지옥.  The three traps are terminal pairs of lobes on winged
// petioles. Their hinge is continuous with the midrib of the leaf below.
export const view = [.35,.365,1];
const V=(...p)=>new THREE.Vector3(...p);
const C=c=>new THREE.Color(c);
const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos;
const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const offset=(p,v,s)=>p.clone().addScaledVector(v,s);
const delta=(p,q)=>p.clone().sub(q);
const curve=(...p)=>new THREE.CubicBezierCurve3(...p);
const blend=(a,b,t)=>C(a).lerp(C(b),clamp(t));

export function createProp(){
  let seed=20806;
  const rand=(lo,hi)=>mix(lo,hi,(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const group=new THREE.Group(); group.name='거대 파리지옥';
  const layers=[];
  function tissue(name,roughness,emissive=0){
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness:0,vertexColors:true,emissive});
    const b={mat,position:[],color:[],windWeight:[],uv:[],indices:[],seams:[]};
    layers.push(b);return b;
  }
  const leaves=tissue('Curled evergreen leaf wings',.56);
  const rib=tissue('Yellow green midribs',.52);
  const shell=tissue('Waxed emerald outer valves',.5);
  const pad=tissue('Crimson nectar glands',.48);
  const lips=tissue('Chartreuse rolled trap margins',.44);
  const comb=tissue('Honey tipped marginal cilia',.38);
  const sensor=tissue('Burgundy trigger hairs',.43);
  const lure=tissue('Luminous amber lure',.24,0xff730c);
  lure.mat.emissiveIntensity=.54;
  // Every section carries its own continuous stiffness field. Seam duplicates
  // preserve UVs without cutting the shading or the wind response.
  function grid(b,U,Vn,sample,reverse=false,wrap=false){
    const base=b.windWeight.length;
    for(let j=0;j<=Vn;j++)for(let i=0;i<=U;i++){
      const [p,c,w]=sample(i/U,j/Vn,i,j);
      b.position.push(...p);b.color.push(...c);b.windWeight.push(clamp(w));
      b.uv.push(i/U,j/Vn);
      if(i&&j){
        const d=base+j*(U+1)+i,a=d-U-2;
        if(reverse)b.indices.push(a,d,a+1,a,d-1,d);
        else b.indices.push(a,a+1,d,a,d,d-1);
      }
      if(wrap&&i===U)b.seams.push([base+j*(U+1),base+j*(U+1)+U]);
    }
  }
  function tube(b,n,k,point,radius,tint,weight){
    const frames=[];
    let u;
    for(let j=0;j<=n;j++){
      const t=j/n,m=point(t),d=delta(point(Math.min(t+.003,1)),point(Math.max(0,t-.003))).normalize();
      if(!u)u=Math.abs(d.y)>.83?Z:X;
      if(Math.abs(d.dot(u))>.98)u=Y;
      u=offset(u,d,-u.dot(d)).normalize();
      const v=d.clone().cross(u).normalize();
      frames.push([m,u,v,radius(t),weight(t)]);
    }
    grid(b,k,n,(a,t,i,j)=>{
      const [p,u,v,r,w]=frames[j],q=a*tau;
      return [offset(p,u,r*cos(q)).addScaledVector(v,r*sin(q)),tint(t,a),w];
    },false,true);
  }
  function bead(p,r,c,w){
    const g=new THREE.IcosahedronGeometry(r,0),pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const q=V().fromBufferAttribute(pos,i);
      lure.indices.push(lure.windWeight.length);
      lure.position.push(...p.clone().add(q));lure.color.push(...C(c).multiplyScalar(1+.12*q.y/r));
      lure.windWeight.push(w);lure.uv.push(.5+.5*q.x/r,.5+.5*q.y/r);
    }
    g.dispose();
  }
  // A cupped blade, tapering at both ends. The two halves curl independently
  // around the midrib. The underside has its own cooler palette.
  function blade(path,width,side,baseWeight,tipWeight,phase,stalk=false){
    const n=stalk?12:10, sections=[];
    for(let j=0;j<=n;j++){
      const t=j/n,dir=path.getTangent(t);
      const across=side.clone().applyAxisAngle(dir,.22*sin(t*5+phase)+.48*t*t*sin(phase));
      const lift=dir.clone().cross(across).normalize();
      const span=across.addScaledVector(dir,-dir.dot(across)).normalize();
      const size=Math.max(.006,width*Math.pow(Math.max(0,sin(pi*t)),stalk?.77:.81)*
        (stalk?1.22-.58*t:.66+t*.85)*(1+.082*sin(t*16+phase)));
      sections.push({p:path.getPoint(t),span,lift,size,w:mix(baseWeight,tipWeight,t**1.28)});
    }
    function skin(u,t,j,reverse){
      const {p,span,lift,size,w}=sections[j],q=2*u-1;
      const curl=.27*Math.abs(q)**1.42+.091*sin(18*t+phase+q)*Math.abs(q)**2+
        .12*cos(5*t+phase)*q;
      const h=reverse?-.045*(1-q*q):0;
      const a=offset(p,span,q*size).addScaledVector(lift,(curl+h)*size);
      const c=reverse?blend(0x0b413d,0x47a252,t):blend(stalk?0x0f553f:0x0a3f3a,stalk?0x65ac36:0x52a349,t);
      c.lerp(C(reverse?0x4d9660:0xb5d65a),Math.abs(q)**4*(.06+.37*t));
      c.multiplyScalar((.82+.13*cos(t*4.5+q+phase)+.19*Math.abs(q))*(.96+.08*sin(26*t+2*q)));
      return [a,c,w+.07*Math.abs(q)*sin(pi*t)];
    }
    for(const under of [false,true])
      grid(leaves,under?4:6,n,(u,t,i,j)=>skin(u,t,j,under),!under);
    tube(rib,n,stalk?6:4,t=>path.getPoint(t),
      t=>stalk?mix(.065,.032,t)+.008*sin(pi*t):.027*(1-t)**.66+.0008,
      (t,a)=>blend(stalk?0x226748:0x235b36,stalk?0x9ccb3b:0xafd563,t).multiplyScalar(.8+.23*cos(tau*a)),
      t=>mix(baseWeight,tipWeight,t**1.28));
    // Short, tapering lateral veins. Each vein rides just above the
    // triangular blade facets and disappears into the last margin fold.
    if(!stalk)for(let j of [3,5,7])for(const sign of [-1,1]){
      grid(rib,1,2,(u,t,i,k)=>{
        const a=j+k,[p,c,w]=skin(.5+sign*(k+.07)/6,a/n,a,false);
        const {span,lift}=sections[a];
        p.addScaledVector(span,(u-.5)*.014*(1-t*.92)).addScaledVector(lift,.0025);
        return [p,c.lerp(C(0xd2e972),.37-.25*t),w];
      },true);
    }
  }
  // Unequal leaf heights and a small twist on each give the rosette a
  // continuous spiral silhouette, even between the three upright petioles.
  const foliage=[
    [-2.92,1.08,.22,.59,.222],[-2.22,1.13,.34,.7,.193],[-1.65,1.36,.19,.4,.22],
    [-1.03,1.18,.17,.56,.215],[-.46,1.11,.06,.36,.245],[.13,1.12,.26,.57,.225],
    [.76,1.24,.12,.43,.258],[1.36,1.31,.31,.55,.215],[2.04,1.09,.18,.54,.21],
    [2.64,.96,.57,.8,.206],[-.24,.78,.48,.73,.184]
  ];
  for(const [a,L,end,h,w] of foliage){
    const side=V(cos(a),0,-sin(a));
    const p=(r,y,b=0)=>V(sin(a)*r,y,cos(a)*r).addScaledVector(side,b);
    const path=curve(p(.042,.008),p(L*.22,h*.97,-.16),p(L*.73,h,.13),p(L,end,rand(.09,.26)));
    blade(path,w,side,0,rand(.78,1),rand(0,tau));
  }

  function trap(center,face,tilt,radius,angle,teeth,entry,stem,flex){
    const front=face.normalize(),along=Y.clone().cross(front).normalize().applyAxisAngle(front,tilt);
    const up=front.clone().cross(along);
    const c=cos(angle),s=sin(angle),H=radius*.85;
    const mid=x=>center.clone().addScaledVector(along,x*radius)
      .addScaledVector(front,radius*(.146*x*x-.036*x))
      .addScaledVector(up,radius*(.065*x*x+.018*sin(4*x)));
    const w0=x=>flex+.074*(1-entry*x);
    const base=mid(entry);
    const stalk=curve(V(0,.01,0),stem[0],stem[1],base);
    const across=V(-stem[1].z,0,stem[1].x).normalize();
    blade(stalk,radius*.36,across,0,flex,rand(0,tau),true);
    tube(rib,10,6,t=>offset(mid(2*t-1),front,-.032*radius),t=>radius*(.043+.014*(1+entry*(t*2-1))),
      (t,a)=>blend(0x437732,0x9e9d34,t*.67+.18*cos(a*tau)),t=>w0(t*2-1));
    // Rounded green joints close the two rolled margins over the hinge.
    for(const x of [-1,1]){
      const p=mid(x),size=radius*(x===entry?.088:.074);
      grid(lips,6,4,(u,t)=>{
        const a=(t-.5)*(pi-.02),q=cos(a)*size;
        const k=offset(p,along,size*sin(a)).addScaledVector(up,cos(tau*u)*q)
          .addScaledVector(front,sin(tau*u)*q);
        return [k,blend(0x588a37,0xc4d947,.55+.42*sin(tau*u)),w0(x)];
      },false,true);
    }
    const segments=teeth*2;
    for(const sign of [-1,1]){
      // u follows the elliptical margin, q runs from the hinge to the lip.
      const lobe=(u,q,back=false)=>{
        const a=(u-.5)*pi,x=sin(a),swell=Math.max(0,cos(a))**.88;
        const h=H*(.029+.971*swell)*(1+.045*sin(3*a+sign))*(1-.038*x);
        const ripple=.015*cos(u*tau*teeth)+.025*sin(5*a+sign);
        const y=sign*h*(c*q+.047*sin(q*pi)+ripple*q*q);
        const z=h*(s*q-.39*q*(1-q)+q*ripple*.42);
        const d=back?radius*(.041+.187*swell*sin(pi*q)):0;
        return mid(x).addScaledVector(up,y+s*d*sign*q).addScaledVector(front,z-(1-q+q*c)*d)
          .addScaledVector(along,x*.042*h*q);
      };
      const w=(u,q)=>w0(sin((u-.5)*pi))+.127*q;
      const normal=front.clone().multiplyScalar(c).addScaledVector(up,-sign*s);
      const crimson=[0x572335,0x861731,0xaa1c38,0xba1a3a,0xd1243a,0xe54036,0xe86234,0xd8892b];
      grid(pad,segments,7,(u,q,i,j)=>{
        const shade=(i%2?.92:1.08)*(.97-.13*cos(u*tau)+.047*sin(u*11+q*4+sign));
        return [lobe(u,q),C(crimson[j]).multiplyScalar(shade),w(u,q)];
      },sign<0);
      grid(shell,segments,4,(u,q,i)=>{
        const tint=blend(0x105946,0x8dc441,q**1.33);
        tint.multiplyScalar((i%2?.88:1.11)*(.92-.17*cos(u*tau)));
        return [lobe(u,q,true),tint,w(u,q)];
      },sign>0);
      // The rolled, scalloped rim meets the outer dome and red interior.
      tube(lips,segments,6,t=>offset(lobe(t,1),normal,-.018*radius),
        t=>radius*(.055+.015*sin(t*pi)),
        (t,a)=>blend(0x64a932,0xf8da43,.44+.34*sin(a*tau)+.18*sin(t*pi)),
        t=>w(t,1));
      for(let i=0;i<teeth;i++){
        const t=(i+.5+sign*.115)/teeth,theta=pi*(t-.5),x=sin(theta),h=cos(theta);
        const start=lobe(t,1);
        const dir=along.clone().multiplyScalar(.92*x).addScaledVector(up,h*sign*c).addScaledVector(front,h*s);
        const L=radius*(.27+.2*h)*rand(.88,1.12);
        const bend=radius*(.10+.046*s)*h;
        const end=offset(start,dir,L*.98).addScaledVector(normal,bend).addScaledVector(front,L*.175)
          .addScaledVector(up,-sign*L*(.04+.53*s*s));
        const spine=curve(start,offset(start,dir,L*.43),
          offset(start,dir,L*.81).addScaledVector(front,L*.19),end);
        tube(comb,4,4,q=>spine.getPoint(q),q=>radius*(.038*(1-q)**.77+.0016),
          (q,a)=>blend(0x9aaf31,0xffdf89,q*1.15).multiplyScalar(.9+.13*cos(tau*a)),
          q=>mix(w(t,1),1,q));
        if(i%2===1&&i<teeth-1){
          const v=rand(.67,.79),p=lobe(t,v),r=radius*rand(.02,.034);
          const a=delta(lobe(t+.01,v),lobe(t-.01,v)).normalize();
          const b=normal.clone().cross(a).normalize();
          // Raised amber nectar pits with darker red-orange collars.
          grid(pad,7,1,(u,q)=>{
            const q0=r*(.36+.98*q);
            const s=offset(p,a,cos(tau*u)*q0).addScaledVector(b,sin(tau*u)*q0*1.32);
            s.addScaledVector(normal,r*(.65-.56*q));
            return [s,blend(0xff9d16,0xaa2730,q),w(t,v)];
          },true,true);
          bead(offset(p,normal,r*.69),r*.76,0xffc42b,w(t,v));
        }
      }
      // Three sensory filaments per valve. Small nectar beads read as
      // individual lights without an additive material or scene lighting.
      for(const [u,q] of [[.346,.297],[.517,.542],[.658,.326]]){
        const p=lobe(u,q),tip=offset(p,normal,radius*.215).addScaledVector(up,sign*radius*.047)
          .addScaledVector(along,radius*(u-.5)*.45);
        const hair=curve(p,offset(p,normal,.064*radius),offset(tip,up,-sign*.075*radius),tip);
        tube(sensor,3,4,t=>hair.getPoint(t),t=>radius*(.014-.008*t),
          t=>blend(0x87263e,0xf48e35,t),t=>w(u,q)+.088*t);
        bead(tip,.028*radius,0xffe473,w(u,q)+.088);
      }
      // Backs of the traps are ribbed and follow the spine when closed.
      for(const u of [.2,.4,.6,.8]){
        tube(rib,4,4,t=>lobe(u,t,true),t=>radius*(.018-.012*t),
          t=>blend(0x4d8d3b,0xb5cf42,t),t=>w(u,t));
      }
    }
  }
  trap(V(.114,1.66,-.14),V(-.144,.445,1),.293,.619,.68,15,-1,
    [V(.168,.613,-.227),V(-.427,.948,-.226)],.58);
  trap(V(-.923,.755,-.111),V(-.44,.64,1),-.43,.402,.83,11,1,
    [V(-.151,.368,.149),V(-.41,.493,.21)],.49);
  trap(V(.821,.992,.012),V(.98,.75,.32),.587,.389,1.17,10,-1,
    [V(.329,.399,-.14),V(.57,.386,.174)],.475);

  for(const b of layers){
    const g=new THREE.BufferGeometry();
    for(const [k,n] of [['position',3],['color',3],['windWeight',1],['uv',2]])
      g.setAttribute(k,new THREE.Float32BufferAttribute(b[k],n));
    g.setIndex(b.indices);g.computeVertexNormals();
    const no=g.attributes.normal;
    for(const [i,j] of b.seams){
      const normal=V().fromBufferAttribute(no,i).add(V().fromBufferAttribute(no,j)).normalize();
      no.setXYZ(i,...normal);no.setXYZ(j,...normal);
    }
    const mesh=new THREE.Mesh(g,b.mat);mesh.name=b.mat.name;group.add(mesh);
  }
  return group;
}

