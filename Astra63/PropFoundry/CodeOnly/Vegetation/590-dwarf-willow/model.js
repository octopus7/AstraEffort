import * as THREE from 'three';

// Salix herbacea, a low, creeping snow-bed willow. Coordinates in the sculpt
// are centimetres. The root crown is the origin and the mesh data is in metres.
export const view = [.245,.925,1];

export function createProp() {
  const plant = new THREE.Group();
  plant.name = '왜성버드나무';
  const V = THREE.Vector3, C = THREE.Color, {PI,sin,cos} = Math, TAU = 2*PI;
  let seed = 590137;
  const random = () => (seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296;
  const tone = (base,k) => new C(base).multiplyScalar(k);
  const mix = (a,b,k) => a + k*(b-a);
  const direction = t => new V(sin(t),0,cos(t));
  const batches = [];
  function surface(name,roughness,both=false) {
    const pos=[],rgb=[],uv=[],wind=[],faces=[];
    const batch = {
      vertex(p,c,w,u=0,v=0) {
        pos.push(p.x*.01,p.y*.01,p.z*.01);
        rgb.push(c.r,c.g,c.b);uv.push(u,v);wind.push(w);
        return wind.length-1;
      },
      face(a,b,c) { faces.push(a,b,c); },
      connect(a,b) {
        for(let i=0;i<a.length;i++) {
          const j=(i+1)%a.length;
          faces.push(a[i],a[j],b[j],a[i],b[j],b[i]);
        }
      },
      finish() {
        const geometry = new THREE.BufferGeometry();
        for(const [key,data,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2],['windWeight',wind,1]])
          geometry.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
        geometry.setIndex(faces);
        geometry.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
          side:both?THREE.DoubleSide:THREE.FrontSide});
        const mesh = new THREE.Mesh(geometry,mat);
        mesh.name=name;plant.add(mesh);
      }
    };
    batches.push(batch);return batch;
  }
  const bark=surface('Red willow shoots and old root wood',.76);
  const leaf=surface('Glossy crenellated willow blades',.56);
  const vein=surface('Lemon green ribs and lateral veins',.68,true);
  const flower=surface('Carmine pistillate catkins and amber styles',.69);
  const up=new V(0,1,0);
  // Parallel-transport frames keep the highlights continuous round each elbow.
  function stem(curve,r0,r1,n,sides,a,b,w0,w1,wood=false) {
    let u=new V(1,0,0),prev;
    if(Math.abs(curve.getTangent(0).x)>.9)u.set(0,0,1);
    for(let j=0;j<=n;j++) {
      const t=j/n,p=curve.getPoint(t),axis=curve.getTangent(t);
      u.addScaledVector(axis,-axis.dot(u)).normalize();
      const v=u.clone().cross(axis);
      const r=mix(r0,r1,t)*(wood?1+.095*sin(14*t+.7):1);
      const row=[];
      for(let k=0;k<sides;k++) {
        const a0=TAU*k/sides;
        const pos=p.clone().addScaledVector(u,r*cos(a0)).addScaledVector(v,r*sin(a0));
        if(wood)pos.y=Math.max(0,pos.y);
        const col=new C(a).lerp(new C(b),t).multiplyScalar(.89+.18*cos(a0)+.07*sin(3*a0+t*4));
        row.push(bark.vertex(pos,col,mix(w0,w1,t),k/sides,t));
      }
      if(prev)bark.connect(prev,row);
      if(wood&&j===0)for(let k=2;k<sides;k++)bark.face(row[0],row[k-1],row[k]);
      if(sides>4&&j===n)for(let k=2;k<sides;k++)bark.face(row[0],row[k],row[k-1]);
      prev=row;
    }
  }
  function bead(p,axis,length,radius,c0,c1,w,pointed=false) {
    const u=new V(1,0,0);
    if(Math.abs(axis.x)>.87)u.set(0,0,1);
    u.addScaledVector(axis,-u.dot(axis)).normalize();
    const v=u.clone().cross(axis);
    const a=flower.vertex(p,new C(c0),w,.5,0);
    const b=flower.vertex(p.clone().addScaledVector(axis,length),new C(c1),w,.5,1);
    if(radius<.07) {
      const row=[];
      for(let k=0;k<4;k++){
        const f=TAU*k/4;
        const q=p.clone().addScaledVector(axis,length*.54).addScaledVector(u,radius*cos(f)).addScaledVector(v,radius*sin(f));
        row.push(flower.vertex(q,new C(c1),w,k/4,.54));
      }
      for(let j=0;j<4;j++) {
        flower.face(a,row[(j+1)%4],row[j]);
        flower.face(b,row[j],row[(j+1)%4]);
      }
      return;
    }
    let prev;
    for(const t of [.32,.73]) {
      const row=[];
      for(let k=0;k<5;k++) {
        const f=TAU*k/5,r=radius*(t===.32?1:pointed?.57:.83);
        const q=p.clone().addScaledVector(axis,length*t).addScaledVector(u,r*cos(f)).addScaledVector(v,r*sin(f));
        row.push(flower.vertex(q,new C(c0).lerp(new C(c1),t).multiplyScalar(.92+.16*cos(f)),w,k/5,t));
      }
      if(prev)flower.connect(prev,row);
      for(let j=0;j<5;j++) {
        if(!prev)flower.face(a,row[(j+1)%5],row[j]);
        else flower.face(b,row[j],row[(j+1)%5]);
      }
      prev=row;
    }
  }
  // Opposed near the tips, the rounded blades are finely toothed. The leaf
  // underside is a separate cool, glaucous surface sharing the same contour.
  function blade(p,az,angle,L,w0,young) {
    const d=direction(az),x=direction(az+PI/2);
    const along=d.clone().multiplyScalar(cos(angle)).addScaledVector(up,sin(angle));
    const normal=up.clone().multiplyScalar(cos(angle)).addScaledVector(d,-sin(angle));
    const tilt=(random()-.5)*.88;
    x.applyAxisAngle(along,tilt);normal.applyAxisAngle(along,tilt);
    const half=(young?.39:.453)+random()*.067,phase=TAU*random();
    const bend=.088+random()*.11,fold=(young?.179:.094)+random()*.056;
    const base=young?0x64742a:0x103b34;
    const green=young?0x8a9d2e:[0x368637,0x306d40,0x24754c,0x547e2b][Math.floor(random()*4)];
    const light=young?0xcf9837:0x8fb047,brightness=.725+.34*random();
    const weight=t=>w0+(1-w0)*(t*.76+t*t*.24);
    function space(t,s,tooth=0) {
      const width=2*sqrtSafe(t*(1-t))*(1+.105*(.5-t));
      const vx=half*width*s*(1+tooth)+.038*sin(t*PI)*sin(phase);
      const arch=bend*sin(PI*t)+width*(fold*Math.pow(Math.abs(s),1.38)+.042*s*sin(phase+t*5));
      const vy=t+.031*width*s*s*(2*t-1)+.013*tooth*s;
      return p.clone().addScaledVector(along,L*vy).addScaledVector(x,L*vx).addScaledVector(normal,L*arch);
    }
    const sample=(j)=>.5-.5*cos(PI*j/10);
    const rows=[];
    function pair(t,s,tooth=0) {
      const q=space(t,s,tooth),edge=Math.abs(s),mid=sin(PI*t);
      const c=new C(base).lerp(new C(green),Math.min(1,t*1.7+.16*edge));
      c.lerp(new C(light),Math.pow(t,3)*.39+edge*edge*.125+(tooth?.12:0));
      c.multiplyScalar(brightness*(.91+.12*mid+.082*s+.059*sin(phase+13*t+2*edge)));
      const back=new C(0x376958).lerp(new C(0x85ad70),.32+.5*t+.1*edge).multiplyScalar(brightness*.81);
      return [leaf.vertex(q,c,weight(t),s*.5+.5,t),leaf.vertex(q,back,weight(t),s*.5+.5,t)];
    }
    for(let i=0;i<=10;i++) {
      const t=sample(i);
      if(i===0||i===10)rows.push(Array(5).fill(pair(t,0)));
      else rows.push([-1,-.5,0,.5,1].map(s=>pair(t,s)));
    }
    function panel(a,b,c) {
      if(a===b||b===c||c===a)return;
      leaf.face(a[0],b[0],c[0]);leaf.face(c[1],b[1],a[1]);
    }
    for(let j=0;j<10;j++) {
      const prev=rows[j],next=rows[j+1];
      for(let k=0;k<4;k++) {
        if(k<2) {
          panel(prev[k],next[k],prev[k+1]);panel(prev[k+1],next[k],next[k+1]);
        } else {
          panel(prev[k],next[k],next[k+1]);panel(prev[k],next[k+1],prev[k+1]);
        }
      }
      if(j>0&&j<9) {
        const t=sample(j+.69);
        panel(prev[0],pair(t,-1,.066),next[0]);
        panel(next[4],pair(t,1,.066),prev[4]);
      }
    }
    // Raised, tapered veinlets trace the diagonal folds of the blade.
    function rib(samples,radius,col) {
      let last;
      for(let j=0;j<samples.length;j++) {
        const [index,s]=samples[j],t=sample(index);
        const q=space(t,s).addScaledVector(normal,L*.0031);
        const v=j/(samples.length-1);
        const c=new C(col).lerp(new C(green),v*.77).multiplyScalar(brightness);
        const a=q.clone().addScaledVector(x,radius*(1-.96*v));
        const b=q.clone().addScaledVector(x,-radius*(1-.96*v));
        const row=[vein.vertex(a,c,weight(t),0,v),vein.vertex(b,c,weight(t),1,v)];
        if(last){vein.face(last[0],last[1],row[0]);vein.face(row[0],last[1],row[1]);}
        last=row;
      }
    }
    rib(Array.from({length:10},(_,j)=>[j,0]),L*.018,0xa9c567);
    for(const j of [2,4,6])for(const sign of [-1,1])
      rib([[j,0],[j+1,.5*sign],[j+2,sign]],.011*L,0x7cab52);
  }
  function sqrtSafe(v){return Math.sqrt(Math.max(0,v));}
  function catkin(p,angle,size,w0) {
    const d=direction(angle),axis=d.clone().multiplyScalar(.24).add(up).normalize();
    const path=new THREE.QuadraticBezierCurve3(p,p.clone().addScaledVector(up,.68*size),
      p.clone().addScaledVector(axis,1.21*size));
    stem(path,.062,.028,4,5,0x85482e,0xd65c42,w0,.94);
    for(let k=0;k<8;k++) {
      const t=.15+.108*k,pos=path.getPoint(t),d=direction(2.4*k+angle);
      const aim=d.multiplyScalar(.76-.058*k).add(up).normalize();
      const L=size*(.46-.012*k),w=mix(w0,.97,t);
      bead(pos,aim,L,.137*size,0x8e2635,k%2?0xf05547:0xed7056,w,true);
      bead(pos.clone().addScaledVector(aim,L*.91),aim,.096*size,.052*size,0xef9437,0xffdb75,w);
    }
  }
  // Attach every young shoot to a point on the meandering parent runner.
  // Each tuft stores its endpoint, broad leaf direction and flowering phase.
  function runner(knots,twigs) {
    const curve=new THREE.CatmullRomCurve3(knots.map(k=>new V(...k)));
    stem(curve,.207,.091,9,6,0x4d3529,0x963f2b,0,.135,true);
    for(const [at,x,y,z,az,size,bloom,third] of twigs) {
      const origin=curve.getPoint(at),end=new V(x,y,z);
      const lateral=new V(x-origin.x,0,z-origin.z).multiplyScalar(.35);
      const mid=origin.clone().lerp(end,.51).add(lateral);
      mid.addScaledVector(direction(az+.8),.31);
      const twig=new THREE.QuadraticBezierCurve3(origin,mid,end);
      const w0=at*.135,w1=.31+y*.032;
      stem(twig,.116,.056,5,5,0x763d29,0xc55035,w0,w1);
      const leaves=third?3:2;
      for(let j=0;j<leaves;j++) {
        const t=[.735,.886,.969][j],p=twig.getPoint(t);
        const a=az+[0,third?2.49:2.94,4.21][j]+.24*(random()-.5);
        const rise=[.05,.22,.85][j]+random()*.41;
        const q=p.clone().addScaledVector(direction(a),.38*size).addScaledVector(up,.19+.15*j);
        const c=p.clone().lerp(q,.52).addScaledVector(up,-.067);
        const w=mix(w0,w1,t),joint=w+.092;
        stem(new THREE.QuadraticBezierCurve3(p,c,q),.044,.027,2,4,0xa23d2a,0xa29d37,w,joint);
        blade(q,a,rise,size*(j===2?1.65:2.56)*(.86+.27*random()),joint,j===2);
      }
      if(bloom)catkin(end,az-.9,bloom*1.08,w1);
      else bead(end,up,.292,.085,0x872d21,0xcc6933,w1,true);
    }
  }
  const base=[0,.093,0];
  runner([base,[-2,.25,-.5],[-4,.19,.23],[-6.15,.36,.27]],[
    [.42,-2.82,2.97,.74,1.6,.99,0,1],[.72,-4.89,3.92,-.54,-.39,1.09,1.15,1],
    [.97,-6.85,2.2,.96,-1.04,.91,0,0]]);
  runner([base,[-.26,.28,-1.56],[-1.43,.2,-3.25],[-2.1,.36,-4.87]],[
    [.49,-.78,4.86,-1.71,-.85,1.07,1.22,1],[.75,-3.41,3.62,-3.56,-1.32,1.09,.92,0],
    [.99,-1.88,2.29,-5.16,-.48,.91,0,0]]);
  runner([base,[1.12,.26,-1],[2.29,.49,-2.99],[4.6,.21,-3.78]],[
    [.41,1.98,3.39,-1.34,.73,.96,0,1],[.7,2.2,3.96,-4.15,2.43,.89,1.01,0],
    [1,5.07,2.82,-4.05,1.26,1.04,0,1]]);
  runner([base,[2.34,.3,.17],[3.8,.19,-.23],[6.31,.26,.57]],[
    [.38,2.69,2.63,1.1,-.44,.91,0,0],[.71,4.82,4,-.13,1.03,1.02,1.24,1],
    [.99,6.79,2.22,1.1,1.31,.92,0,0]]);
  runner([base,[.24,.16,1.31],[-1.62,.25,2.75],[-3.83,.14,3.89]],[
    [.38,-.17,3.34,1.94,.65,1.08,1.04,1],[.74,-2.57,2.54,3.7,-.79,.91,.88,0],
    [1,-4.86,1.85,4.56,-1.06,.81,0,0]]);
  runner([base,[1.72,.35,1.61],[2.18,.23,3.5],[3.75,.36,4.06]],[
    [.6,1.86,2.05,4.5,.8,.91,0,1],[.99,4.54,2.52,3.89,1.22,.88,.84,0]]);
  runner([base,[-.96,.25,.37],[-1.84,.42,1.29]],[
    [.47,-1.7,2.05,1.37,-.41,.85,0,0],[1,-3.59,1.44,2.04,-1.95,.81,0,0]]);
  batches.forEach(m=>m.finish());
  return plant;
}
