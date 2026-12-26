import * as THREE from 'three';

// Repeat in 4 m steps on X. The outer two half piers join at X = ±2.
// Solid .35 m wall, .49 m piers, .616 m wide weatherings, datum Y = 0.
export const view=[.49,.33,1];
export function createProp(){
  const {material,faces,box,rod,finish}=workshop();
  const brick=['#a7543c','#b35a40','#a85139','#bb6346','#a04f37','#aa5239','#b1583d'].map((c,i)=>material('Clamp fired brick '+(i+1),c));
  const gauged=material('Rubbed red arch brick','#933e2b');
  const arch=material('Oxide red voussoirs','#a14b30');
  const plum=material('Vitrified blue headers','#514851',.07,.69);
  const stone=material('Pale buff sandstone','#d7b78a');
  const shaded=material('Sheltered sandstone','#ac8965');
  const granite=material('Rock faced granite','#69605b');
  const mortar=material('Warm grey mortar','#9b8c80');
  const slate=material('Blue black engineering brick','#384653',.14,.58);
  const glaze=material('Storm blue glazed coping','#506271',.22,.39);
  const iron=material('Graphite painted iron','#253d42',.49,.45);
  const bolt=material('Dark rubbed bronze','#ac6c3b',.55,.46);
  const pair=[-1,1];
  let seed=7922;
  function red(){
    seed=(1664525*seed+1013904223)>>>0;
    return brick[Math.floor(7*seed/4294967296)];
  }
  // An arch segment extruded along Z. Profiles include the two drips under the coping.
  const radius=1.91,origin=1.826-radius,extent=Math.asin(.775/radius);
  function sector(m,x,a,b,profile){
    const point=(t,r,z)=>[x+(radius+r)*Math.sin(t),origin+(radius+r)*Math.cos(t),z];
    const l=profile.map(([r,z])=>point(a,r,z)),h=profile.map(([r,z])=>point(b,r,z)),p=[];
    for(let i=0;i<l.length;i++){
      const j=(i+1)%l.length;
      p.push(...l[i],...l[j],...h[j],...l[i],...h[j],...h[i]);
      if(i>0 && j>0)p.push(...l[0],...l[j],...l[i],...h[0],...h[i],...h[j]);
    }
    faces(m,p);
  }
  function course(m,x,y,w,h,d){
    if(w>.015)box(m,x,y,0,w-.007,h-.008,d,.005);
  }
  for(const x of pair){
    // Granite footing and two courses of harder brick just above the damp.
    box(granite,x,.071,0,1.584,.142,.434,.008);
    for(let i=0;i<3;i++)course(shaded,x+(i-1)*.51,.21,.51,.154,.412);
    box(mortar,x,.905,0,1.55,1.554,.327);
    for(let i=0;i<6;i++)course(slate,x+(i-2.5)*.254,.334,.254,.1,.39);
    box(stone,x,.403,0,1.577,.073,.403,.007);
    // Bonded stretchers with a nine-course diaper of blue headers.
    for(let row=0;row<12;row++){
      const y=.49+row*.101;
      const span=Math.abs(row-6), step=4-span;
      const field=(a,b)=>{
        if(b<=a)return;
        if(b===6&&a===-6&&row%2){
          course(red(),x-5.5*.127,y,.127,.101,.35);
          a++;
        }
        while(a<b){
          const n=a===-6 && (b-a)%2 ? (b-a)%2 : Math.min(2,b-a);
          course(red(),x+(a+n/2)*.127,y,.127*n,.101,.35);
          a+=n;
        }
      };
      if(step<0)field(-6,6);
      else{
        field(-6,-step-.5);field(step+.5,6);
        if(step>0)field(-step+.5,step-.5);
        for(const j of step===0?[0]:[-step,step])
          course(plum,x+j*.127,y,.127,.101,.357);
      }
    }
    const h=.49+11.5*.101;
    // Concealed core behind the two clipped spandrel courses.
    for(let k=0;k<18;k++){
      const a=-.77+1.54*k/18,b=a+1.54/18;
      const top=origin+Math.sqrt(radius**2-((a+b)/2)**2)+.025;
      box(mortar,x+(a+b)/2,(h+top)/2,0,b-a,top-h,.331);
    }
    for(let row=0;row<2;row++)for(let k=-1;k<7;k++){
      const x0=-.762+(row*.5+k)*.254;
      const a=Math.max(-.762,x0)+.0035,b=Math.min(.762,x0+.254)-.0035;
      if(a>=b)continue;
      const low=h+row*.101+.004;
      const top=t=>Math.min(low+.094,origin+Math.sqrt(radius*radius-t*t)+.009);
      if(Math.max(top(a),top(b))<low+.006)continue;
      const u=top(a),v=top(b),L=Math.max(low+.001,u),R=Math.max(low+.001,v);
      const z=.1735;
      const A=[x+a,low,z],B=[x+b,low,z],C=[x+b,R,z],D=[x+a,L,z];
      const E=[x+a,low,-z],F=[x+b,low,-z],G=[x+b,R,-z],H=[x+a,L,-z];
      const p=[],quad=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
      quad(A,B,C,D);quad(F,E,H,G);quad(A,D,H,E);quad(B,F,G,C);quad(D,C,G,H);quad(A,E,F,B);
      faces(red(),p);
    }
    for(let i=0;i<15;i++){
      const a=extent*(i*2/15-1),b=extent*((i+1)*2/15-1);
      sector(mortar,x,a,b,[[0,-.169],[.191,-.169],[.191,.169],[0,.169]]);
      const z=i===7?.205:.186;
      sector(i===7?stone:i%2?gauged:arch,x,a+.0018,b-.0018,
        [[0,-z+.005],[.006,-z],[.18,-z],[.185,-z+.005],[.185,z-.005],[.18,z],[.006,z],[0,z-.005]]);
    }
    for(let k=0;k<9;k++){
      const a=extent*(2*k/9-1),b=extent*(2*(k+1)/9-1);
      sector(shaded,x,a,b,[[.187,-.184],[.236,-.184],[.236,.184],[.187,.184]]);
      sector(stone,x,a+.0014,b-.0014,[[.19,-.21],[.195,-.219],[.239,-.219],[.239,.219],[.195,.219],[.19,.21]]);
      sector(k%3===1?slate:glaze,x,a+.001,b-.001,[[.238,-.22],[.247,-.231],[.291,-.231],[.35,-.035],[.35,.035],[.291,.231],[.247,.231],[.238,.22]]);
    }
  }

  function pier(x){
    const block=(m,y,h,w,d=w,r=.008)=>{
      const l=Math.max(x-w/2,-2),hix=Math.min(x+w/2,2);
      box(m,(l+hix)/2,y+h/2,0,hix-l,h,d,r);
    };
    block(granite,0,.134,.58);
    block(shaded,.134,.187,.525);
    block(stone,.321,.093,.572,.572,.012);
    if(x)box(mortar,x-Math.sign(x)*.126,1.298,0,.216,1.788,.469);
    else block(mortar,.404,1.788,.469);
    for(let row=0;row<17;row++){
      const y=.411+(row+.5)*.105;
      const col=row%2;
      for(const s of pair){
        if(!col){
          if(x*s>0)continue;
          box(red(),x+s*.1223,y,0,.239,.098,.49,.005);
        }else{
          box(red(),x?x-Math.sign(x)*.1225:x,y,s*.1225,x?.245:.49,.098,.238,.005);
        }
      }
    }
    block(shaded,1.903,.039,.513);
    block(stone,1.942,.077,.552);
    block(gauged,2.119,.071,.539);
    block(shaded,2.19,.041,.569);
    block(stone,2.231,.095,.616,.616,.012);
    block(slate,2.326,.048,.56);
    const ring=(y,w)=>{
      const a=Math.max(-2,x-w),b=Math.min(2,x+w);
      return [[a,y,-w],[b,y,-w],[b,y,w],[a,y,w]];
    };
    const l=ring(2.372,.272),h=ring(2.47,.11),p=[];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      p.push(...l[i],...h[i],...h[j],...l[i],...h[j],...l[j]);
    }
    p.push(...h[0],...h[2],...h[1],...h[0],...h[3],...h[2]);
    faces(glaze,p);
    block(slate,2.47,.026,.223,.223,.004);
  }
  for(const x of [-2,0,2])pier(x);
  // Tie-rod rosettes on each side of the main pier, with a live nut and washer.
  for(const s of pair){
    for(let k=0;k<4;k++){
      const t=k*Math.PI*.5+Math.PI*.25;
      const x=.119*Math.cos(t),y=1.654+.119*Math.sin(t);
      box(iron,x*.6,1.654+(y-1.654)*.6,.263*s,.16,.041,.04,.006,0,0,t);
      rod(iron,[x,y,.245*s],[x,y,.283*s],.032,10);
      rod(bolt,[x,y,.282*s],[x,y,.291*s],.012,8);
    }
    rod(iron,[0,1.654,.253*s],[0,1.654,.298*s],.073,12);
    rod(bolt,[0,1.654,.296*s],[0,1.654,.31*s],.05,12);
    rod(iron,[0,1.654,.308*s],[0,1.654,.342*s],.035,6);
  }
  return finish();
}

function workshop(){
  const root=new THREE.Group(), batches=new Map(), V=THREE.Vector3;
  function material(name,color,metalness=0,roughness=.81){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index) g=g.toNonIndexed();
    if(!g.attributes.normal) g.computeVertexNormals();
    if(rx) g.rotateX(rx);
    if(ry) g.rotateY(ry);
    if(rz) g.rotateZ(rz);
    g.translate(x,y,z);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g);
  }
  function faces(m,pts,...transform){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    add(m,g,...transform);
  }
  // Four sloped arrises, with diagonal facets meeting at each corner.
  function box(m,x,y,z,w,h,d,r=0,...angles){
    if(!r) return add(m,new THREE.BoxGeometry(w,h,d),x,y,z,...angles);
    const a=w/2,b=h/2,c=d/2, e=Math.min(r,.9*a,.9*b,.9*c), u=a-e,v=b-e,t=c-e;
    const corners=[[-u,-t],[u,-t],[u,t],[-u,t]];
    const ring=[[-u,-c],[u,-c],[a,-t],[a,t],[u,c],[-u,c],[-a,t],[-a,-t]];
    const layer=(list,Y)=>list.map(([X,Z])=>[X,Y,Z]);
    const p=layer(corners,-b),q=layer(corners,b),l=layer(ring,-v),k=layer(ring,v),pts=[];
    const quad=(a,b,c,d)=>pts.push(...a,...b,...c,...a,...c,...d);
    quad(...p);quad(q[3],q[2],q[1],q[0]);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      quad(l[i],k[i],k[j],l[j]);
      const s=i>>1,n=(s+1)%4;
      if(i%2===0){quad(p[s],l[i],l[j],p[n]);quad(k[i],q[s],q[n],k[j]);}
      else pts.push(...p[n],...l[i],...l[j],...k[i],...q[n],...k[j]);
    }
    faces(m,pts,x,y,z,...angles);
  }
  function rod(m,p,q,r,sides=10){
    const a=new V(...p),b=new V(...q),dir=b.clone().sub(a),mid=a.lerp(b,.5);
    const g=new THREE.CylinderGeometry(r,r,dir.length(),sides);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
    add(m,g,...mid.toArray());
  }
  function finish(){
    for(const [m,parts] of batches){
      const geo=new THREE.BufferGeometry();
      for(const channel of ['position','normal']){
        const array=new Float32Array(parts.reduce((n,g)=>n+g.attributes.position.count*3,0));
        let offset=0;
        for(const g of parts){array.set(g.attributes[channel].array,offset);offset+=g.attributes[channel].array.length;}
        geo.setAttribute(channel,new THREE.BufferAttribute(array,3));
      }
      const obj=new THREE.Mesh(geo,m);obj.name=m.name;
      root.add(obj);
    }
    return root;
  }
  return {material,add,faces,box,rod,finish};
}
