import * as THREE from 'three';

export const view=[.31,.64,1];

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const {sin,cos,PI}=Math, tau=PI*2, golden=2.39996323;
const ray=a=>V(cos(a),0,sin(a));
const offset=(p,d,m)=>p.clone().addScaledVector(d,m);
const blend=(a,b,t)=>a.clone().lerp(b,Math.min(1,Math.max(0,t)));
const tone=(c,k)=>c.clone().multiplyScalar(k);
function sampler(seed) {
  return (a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return a+(b-a)*seed/4294967296};
}

// Each material has a shared indexed mesh. Share vertices along a strip
// to smooth the bend, separate the two halves for a crisp folded edge.
function surface(parent,name,roughness=.86) {
  const pos=[],rgb=[],idx=[];
  function vertex(p,c) {
    pos.push(p.x,Math.max(0,p.y),p.z); rgb.push(c.r,c.g,c.b);
    return pos.length/3-1;
  }
  function strip(rows,wrap=false) {
    let prev;
    for (const row of rows) {
      const next=row.map(([p,c])=>vertex(p,c)),n=next.length;
      if(prev) for(let i=0;i<n-(wrap?0:1);i++) {
        const j=(i+1)%n;
        idx.push(prev[i],next[i],prev[j],prev[j],next[i],next[j]);
      }
      prev=next;
    }
  }
  function face(a,b,c,tint,tc=tint) {
    idx.push(vertex(a,tint),vertex(b,tint),vertex(c,tc));
  }
  function finish() {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setIndex(idx); g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m);
    mesh.name=name; parent.add(mesh);
  }
  return {strip,face,finish};
}

function axes(d) {
  const x=V().crossVectors(d,Math.abs(d.z)>.92?V(1):V(0,0,1)).normalize();
  return [x,V().crossVectors(x,d).normalize()];
}
function tube(batch,path,radius,color,sides=6) {
  const rows=[];
  for(let i=0;i<path.length;i++) {
    const p=path[i],t=i/(path.length-1);
    const d=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize();
    const [x,z]=axes(d),r=radius(t),c=color(t);
    rows.push(Array.from({length:sides},(_,k)=>{
      const a=k*tau/sides;
      return [offset(p,x,r*cos(a)).addScaledVector(z,r*sin(a)),c];
    }));
  }
  batch.strip(rows,true);
}

function radial(x,z,a) {
  return x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a));
}
function ringPoint(p,d,x,z,h,r,a) {
  return offset(p,d,h).addScaledVector(radial(x,z,a),r);
}
function cup(batch,p,d,profile,n=10) {
  const [x,z]=axes(d);
  batch.strip(profile.map(([h,r,color])=>Array.from({length:n},(_,i)=>
    [ringPoint(p,d,x,z,h,r,tau*i/n),C(color)])),true);
}

export function createProp() {
  const group=new THREE.Group(),random=sampler(253322);
  group.name='Dandelion meadow • flowering and dispersal';
  const turf=surface(group,'Spring grass');
  const leaves=surface(group,'Cut dandelion rosettes',.74);
  const scapes=surface(group,'Hollow flower stalks and sepals',.73);
  const rays=surface(group,'Golden ray florets',.81);
  const seeds=surface(group,'Ochre achenes');
  const down=surface(group,'Silky white pappus',.92);

  // Small staggered fans fill an irregular patch; shorter blades at the edge.
  for(let i=0;i<61;i++) {
    const a=i*golden,dist=Math.sqrt(i/61);
    const origin=V(cos(a)*dist*.235,0,sin(a)*dist*.192);
    const s=(1-.31*dist)*random(.63,1.16);
    const green=C([0x408338,0x81ac38,0x448051,0x549438,0x357545][i%5]);
    for(let k=0;k<10;k++){
      const angle=a+k*golden,dir=ray(angle),v=ray(angle-PI*.5);
      const p=offset(origin,dir,random(.001,.022)),h=random(.065,.154)*s,b=random(.042,.099)*s;
      const w=random(.0031,.0063)*s,sun=tone(green,random(.74,1.26));
      const rows=[];
      for(let j=0;j<=5;j++){
        const t=j/5,width=w*(1.03-.99*t**2);
        const point=offset(p,dir,b*t**1.53).add(V(-.012*t*t,h*(1.95*t-1.12*t*t),0));
        const tint=blend(blend(C(0x1c5037),sun,t*1.49),C(0xd2e668),t**3*.67);
        rows.push([[offset(point,v,-width),tone(tint,.85)],
          [offset(point,dir,-.72*width),tone(tint,1.18)],[offset(point,v,width),tint]]);
      }
      turf.strip(rows);
    }
  }

  // Notched, backward-pointing lobes are paired along a pale midrib.
  function rosette(p,size,phase) {
    for(let j=0;j<10;j++) {
      const a=phase+j*golden,u=ray(a),v=ray(a-PI/2);
      const span=random(.118,.195)*size*(1-j*.044),ht=(.067+.0065*j)*size;
      const curl=random(.014,.058)*size,turn=random(-.022,.02)*size;
      const w=random(.021,.034)*size;
      const center=t=>offset(p,u,span*t).addScaledVector(v,turn*t*t)
        .add(V(0,ht*(t+.34*sin(t*PI))-curl*t**3,0));
      const toneA=C([0x287046,0x4a8728,0x298548,0x326a36][j%4]);
      const rib=[],left=[],right=[];
      const outline=[[0,.041,0],[.086,.06,0]];
      for(let n=0;n<5;n++){
        const t=.14+n*.14;
        outline.push([t,.19,0],[t+.05,.64+.09*n,-.116],[t+.113,.53+.05*n,-.032]);
      }
      outline.push([.849,.38,0],[.88,.97,-.046],[.936,.62,-.004],[1,.035,0]);
      for(const [t,width,recur] of outline) {
        const mid=center(t),limb=.0016*size*(1.05-.98*t**2);
        const leafColor=blend(C(0x244f30),toneA,t*1.57);
        const pale=blend(C(0x829e48),C(0xcdd765),t);
        const l=offset(mid,v,-limb),r=offset(mid,v,limb);
        rib.push([[l,pale],[r,pale]]);
        for(const sign of [-1,1]) {
          const inner=sign===-1?l:r;
          const outer=offset(center(t+recur),v,width*w*sign*(1+.09*sin(t*12+sign)));
          outer.y+=width*w*(.21+.27*sin(t*13+sign));
          const edge=blend(leafColor,C(0x95c244),.17+.21*t);
          const row=[[inner,leafColor],[outer,edge]];
          (sign<0?left:right).push(sign<0?row.reverse():row);
        }
      }
      leaves.strip(left);leaves.strip(right);leaves.strip(rib);
    }
  }
  const roots=[V(-.063,0,-.058),V(-.143,0,.041),V(.126,0,.014),V(.02,0,.114)];
  roots.forEach((p,i)=>rosette(p,[1.13,.89,1,.88][i],i*.8));

  function stem(base,p,aim,r) {
    const path=[],d=aim.clone().normalize();
    const bend=offset(p,d,-Math.min(.069,p.y*.38)),q=blend(base,p,.36);
    q.x+=random(-.053,.055);q.z+=random(-.038,.034);
    for(let k=0;k<=8;k++) {
      const t=k/8;
      path.push(base.clone().multiplyScalar((1-t)**3).addScaledVector(q,3*t*(1-t)**2)
        .addScaledVector(bend,3*t*t*(1-t)).addScaledVector(p,t**3));
    }
    tube(scapes,path,t=>r*(1.19-.29*t),t=>blend(C(0x567829),C(0xbdce55),t),7);
    return d;
  }

  function involucre(p,d,s) {
    const [x,z]=axes(d);
    cup(scapes,p,d,[[-.016*s,.0028*s,0x7b9a3b],[-.009*s,.012*s,0x44853b],
      [.001*s,.015*s,0x86a93c],[.003*s,.001*s,0x9ab146]],12);
    for(let k=0;k<13;k++) {
      const a=tau*k/13;
      const q=(h,r,t=0)=>ringPoint(p,d,x,z,h*s,r*s,a+t);
      const c=C(k%2?0x68a039:0x44883a);
      scapes.strip([[[q(-.014,.003,-.25),c],[q(-.014,.003,.25),c]],
        [[q(-.008,.014,-.21),c],[q(-.008,.014,.21),c]],
        [[q(-.015,.023,-.018),C(0xabc63f)],[q(-.015,.023,.018),C(0xabc63f)]]]);
    }
  }

  function flower(base,p,axis,s,bud=false) {
    const d=stem(base,p,axis,.00365*s),[x,z]=axes(d);
    involucre(p,d,s);
    if(bud) {
      cup(scapes,p,d,[[-.011,.007,0x44752f],[.002,.014,0x598931],[.015,.008,0x99ba4c],
        [.016,.006,0xf0a32b],[.019,.004,0xffd342],[.02,.0001,0xffe55e]],11);
      for(let k=0;k<9;k++) {
        const a=tau*k/9;
        scapes.face(ringPoint(p,d,x,z,.001,.014,a-.33),ringPoint(p,d,x,z,.001,.014,a+.33),
          ringPoint(p,d,x,z,.017,.008,a),C(0x628836),C(0xbeca41));
      }
      return;
    }
    cup(rays,p,d,[[0,.014*s,0xd9800f],[.008*s,.012*s,0xf0930b],
      [.014*s,.008*s,0xffb40a],[.016*s,.0001,0xf8950b]],13);
    const phase=random(0,tau);
    for(let layer=0;layer<5;layer++) {
      const count=[23,20,17,14,10][layer];
      for(let k=0;k<count;k++) {
        const a=phase+tau*k/count+.43*layer+random(-.028,.028);
        const f=radial(x,z,a),v=radial(x,z,a+PI*.5);
        const r=s*[.045,.04,.033,.026,.017][layer]*random(.91,1.085);
        const h=s*[.006,.012,.015,.019,.021][layer]*random(.76,1.15);
        const w=s*(.0067-layer*.00065)*random(.87,1.12);
        const root=offset(p,f,(.013-layer*.0025)*s).addScaledVector(d,.001*layer*s);
        const arc=t=>blend(root,offset(p,f,r),t).addScaledVector(d,h*t+.003*sin(t*PI)*s);
        const outer=blend(C(0xf1b20b),C(0xffdb4d),random(.08,.93)-layer*.129);
        const start=blend(C(0xe67307),C(0xcd4203),layer*.18);
        const tip=arc(1),mid=arc(.62),q=arc(.936);
        rays.strip([[[offset(root,v,-w*.35),start],[offset(root,v,w*.35),start]],
          [[offset(mid,v,-w*.81),C(0xe88808)],[offset(mid,v,w*.81),C(0xffad09)]],
          [[offset(q,v,-w),outer],[offset(q,v,w),outer]]]);
        // Shallow three-toothed outer edges on each ligule.
        for(let i=-1;i<=1;i++)rays.face(offset(q,v,(2*i-1)*w/3),offset(q,v,(2*i+1)*w/3),offset(tip,v,2*i*w/3),outer);
      }
    }
    for(let k=0;k<29;k++){
      const a=k*golden,r=.011*Math.sqrt(k/29);
      const tip=ringPoint(p,d,x,z,random(.016,.022)*s,r*s,a);
      rays.face(ringPoint(p,d,x,z,.008*s,r*s,a-.34),ringPoint(p,d,x,z,.008*s,.003+r*s,a+.34),
        tip,C(0xe47c0b),C(0xffed50));
    }
  }

  // A pale spherical clock and a second, half-dispersed seed head.
  function clock(base,p,aim,s,open) {
    const d=stem(base,p,aim,.0033*s);
    involucre(offset(p,d,-.009*s),d,s*.72);
    cup(seeds,p,d,[[-.012*s,.004*s,0x85602a],[-.004*s,.012*s,0xb58e55],
      [.005*s,.011*s,0xb08648],[.01*s,.006*s,0xe6c47b],[.011*s,.0001,0xd69e55]],11);
    const [x,z]=axes(d);
    for(let k=0;k<108;k++){
      const cosine=1-1.84*(k+.5)/108,rad=Math.sqrt(1-cosine*cosine);
      const f=radial(x,z,k*golden).multiplyScalar(rad).addScaledVector(d,cosine);
      if(open&&f.x+f.z*.34>random(-.21,.16))continue;
      const [u,v]=axes(f);
      const q=offset(p,f,.009*s),nut=offset(p,f,.016*s);
      const point=offset(p,f,random(.032,.038)*s);
      const cream=C(0xe3d8b3),pale=C(0xb8a982);
      seeds.face(offset(q,u,-.0019*s),offset(q,u,.0019*s),nut,C(0x9c5c23),C(0xc7a260));
      down.face(offset(nut,v,-.0008*s),offset(nut,v,.0008*s),point,pale,cream);
      down.face(offset(nut,u,-.00072*s),offset(nut,u,.00072*s),point,pale,cream);
      for(let j=0;j<13;j++){
        const a=j*tau/13;
        const side=radial(u,v,a+PI/2);
        const tip=ringPoint(point,f,u,v,random(.003,.007)*s,random(.005,.009)*s,a);
        down.face(offset(point,side,-.00135*s),offset(point,side,.00135*s),tip,cream,C(0xffffff));
      }
    }
  }

  clock(roots[0],V(-.142,.274,-.062),V(-.22,1,.08),1.07,false);
  clock(roots[2],V(.197,.222,-.022),V(.43,1,.07),.85,true);
  flower(roots[0],V(-.017,.219,-.089),V(.12,1,.56),1.14);
  flower(roots[0],V(.07,.162,-.11),V(.67,1,.14),.86);
  flower(roots[1],V(-.192,.131,.066),V(-.58,1,.47),.92);
  flower(roots[1],V(-.096,.168,.065),V(.21,1,.77),1.02);
  flower(roots[2],V(.138,.157,.042),V(.49,1,.54),1.12);
  flower(roots[2],V(.216,.102,.109),V(.48,1,.41),.76);
  flower(roots[3],V(.028,.133,.162),V(-.08,1,.6),1.01);
  flower(roots[3],V(.076,.148,.08),V(.18,1,.29),.85,true);
  flower(roots[1],V(-.224,.177,-.008),V(-.31,1,.18),.86,true);
  for(const m of [turf,leaves,scapes,rays,seeds,down])m.finish();
  return group;
}
