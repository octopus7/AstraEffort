import * as THREE from 'three';

// 당근 이랑 • one raised ridge. Plant on a 1.58 m pitch along X, 0.55 m
// between rows on Z. The bottom of the earth sits at y=0.
export const view = [.54,.51,1];
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const color=c=>new THREE.Color(c);
const tau=2*Math.PI;
const radial=a=>vec(Math.cos(a),0,Math.sin(a));
const up=vec(0,1,0);

function batch() {
  const p=[],rgb=[],uv=[],f=[];
  function put(v,c,u,t) {
    p.push(v.x,v.y,v.z); rgb.push(c.r,c.g,c.b); uv.push(u,t);
    return p.length/3-1;
  }
  function bridge(a,n,closed=true){
    for(let i=0;i<(closed?n:n-1);i++) {
      const j=(i+1)%n;
      f.push(a+i,a+i+n,a+j,a+j,a+i+n,a+j+n);
    }
  }
  function bake(group,name,roughness,side=THREE.FrontSide){
    const geo=new THREE.BufferGeometry();
    for(const [key,arr,size] of [['position',p,3],['uv',uv,2],['color',rgb,3]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,size));
    geo.setIndex(f);
    geo.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side});
    group.add(new THREE.Mesh(geo,m));
  }
  return {put,bridge,bake,f};
}

export function createProp() {
  const row=new THREE.Group(); row.name='당근 이랑';
  const dirt=batch(),veg=batch(),leaf=batch();
  let seed=322691;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+rnd()*(b-a);
  const crops=[
    [-.582,.021,.94,-.024],[-.348,-.029,1.04,.018],[-.126,.044,.88,-.016],
    [.106,-.006,1.11,.013],[.34,.019,.81,-.016],[.567,-.015,.99,.012]
  ];
  // Pressed soil is cooler and darker against the vegetable shoulders.
  function soilHeight(x,z){
    const e=Math.max(0,Math.abs(x)-.535)/.235;
    const q=z/.199;
    const dome=Math.max(0,1-q*q-e*e);
    return .125*dome**.75*(1+.079*Math.sin(27*x+z*12)+.039*Math.sin(x*54-z*19));
  }
  function soilColor(x,z,y) {
    const tint=color('#432c2b').lerp(color('#99512e'),Math.min(1,y*7.6));
    const near=Math.min(...crops.map(([u,v])=>Math.hypot(x-u,z-v)));
    return tint.lerp(color('#4d2824'),Math.max(0,1-near/.12)*.93)
      .multiplyScalar(range(.7,1.12));
  }
  // An asymmetric continuous mound with a flat closed bed underneath.
  const sections=34, cols=14;
  for(let i=0;i<=sections;i++){
    const x0=(i/sections-.5)*1.53;
    const radius=.195*Math.sqrt(1-(Math.max(0,Math.abs(x0)-.535)/.235)**2);
    const section=[];
    for(let j=0;j<=cols;j++){
      const edge=j===0||j===cols||i===0||i===sections;
      const x=x0+(i===0||i===sections?0:range(-.011,.011));
      const z=radius*((2*j/cols-1)*range(.96,1.04)+range(-.038,.038));
      const y=edge?0:Math.max(.012,soilHeight(x,z)+range(-.017,.017));
      section.push(dirt.put(vec(x,y,z),soilColor(x,z,y),i/sections,j/cols));
    }
    if(i>0) {
      const a=section[0],b=a-cols-1;
      for(let j=0;j<cols;j++){
        dirt.f.push(b+j,b+j+1,a+j,b+j+1,a+j+1,a+j);
      }
      dirt.f.push(b,a,b+cols,b+cols,a,a+cols);
    }
  }
  // Crumbly clods and occasional river gravel, with shared low-poly topology.
  const rock=new THREE.IcosahedronGeometry(1,0).getAttribute('position');
  function clod(x,y,z,w,h,d,tint) {
    const angle=rnd()*tau, sin=Math.sin(angle),cos=Math.cos(angle);
    const pos=new Map();
    for(let i=0;i<rock.count;i++){
      const u=rock.getX(i),v=rock.getY(i),o=rock.getZ(i);
      const key=u+','+v+','+o;
      if(!pos.has(key)){
        const r=range(.84,1.12);
        const a=(u*cos-o*sin)*r,b=(o*cos+u*sin)*r;
        const c=color(tint).multiplyScalar(.88+.24*v+.15*a);
        pos.set(key,dirt.put(vec(x+w*a,Math.max(0,y+h*(v*r+.16*a)),z+d*b),c,u*.5+.5,v*.5+.5));
      }
      dirt.f.push(pos.get(key));
    }
  }
  for(let i=0;i<90;i++){
    const x=range(-.719,.719),z=range(.052,.183)*(rnd()<.5?1:-1)*
      Math.sqrt(1-(Math.max(0,Math.abs(x)-.535)/.235)**2);
    const size=range(.013,.048), y=soilHeight(x,z);
    const tone=i%13===0?'#8a755f':color('#724035').lerp(color('#ac663d'),rnd());
    clod(x,y-.012,z,size*1.19,size*range(.63,.9),size*.96,tone);
    if(i%4===0){
      const u=x+.032,v=z+.013;
      clod(u,soilHeight(u,v)-.009,v,.018,.014,.013,'#805035');
    }
  }
  for(const [x,z,size] of crops){
    for(let i=0;i<8;i++){
      const a=tau*i/8+range(-.22,.22),r=range(.062,.084)*size;
      const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      const w=range(.017,.041);
      clod(u,soilHeight(u,v),v,w,w*.58,w*.91,color('#593127').lerp(color('#95513a'),rnd()));
    }
  }
  // Every frond carries pairs of serrated, folded pinnae on a curved stalk.
  function frond(base,az,h,reach,turn,k,scale){
    const out=radial(az),across=radial(az+tau/4);
    const tip=base.clone().addScaledVector(out,reach).addScaledVector(up,h);
    const bend=new THREE.CubicBezierCurve3(base,
      base.clone().addScaledVector(up,h*.63).addScaledVector(out,.017),
      tip.clone().addScaledVector(out,-reach*.49).addScaledVector(up,h*.04)
        .addScaledVector(across,turn),tip);
    const pale=color('#9fbe40'),mid=color('#22673b').lerp(color('#67952d'),k);
    const light=color('#65ae48').lerp(color('#bed44a'),k);
    const twist=range(-.56,.56);
    let last;
    for(let i=0;i<=8;i++){
      const t=i/8, pos=bend.getPoint(t), tangent=bend.getTangent(t);
      const axis=tangent.clone().cross(across).normalize(),r=scale*(.0059-.0053*t);
      const c=color('#6a842d').lerp(pale,t);
      for(let j=0;j<5;j++) {
        const n=axis.clone().applyAxisAngle(tangent,-j*tau/5);
        last=leaf.put(pos.clone().addScaledVector(n,r),c.clone().multiplyScalar(1+.16*n.y),j/5,t);
      }
      if(i)leaf.bridge(last-9,5);
    }
    function leaflet(t,side,size,end) {
      const base=bend.getPoint(t), tangent=bend.getTangent(t);
      const wide=across.clone().addScaledVector(tangent,-across.dot(tangent)).normalize()
        .applyAxisAngle(tangent,twist+t*.4);
      const axis=tangent.clone().multiplyScalar(end?1:range(.51,.8)).addScaledVector(wide,side).normalize();
      const norm=tangent.clone().cross(wide).normalize();
      const dir=axis.clone().cross(norm).normalize();
      const len=scale*size*range(.91,1.12);
      const shade=mid.clone().lerp(light,t*.29).multiplyScalar(range(.85,1.08));
      const ts=[0,.25,.44,.5,.73,.77,.92,1];
      const radii=[.024,.152,.284,.136,.247,.143,.119,.007];
      for(let j=0;j<ts.length;j++){
        const u=ts[j], center=base.clone().addScaledVector(axis,len*u)
          .addScaledVector(norm,len*(.18*u*u-.23*u)).addScaledVector(up,-.009*u*u);
        const w=len*radii[j];
        const c=shade.clone().lerp(light,u*u*.78);
        const a=leaf.put(center.clone().addScaledVector(dir,-w).addScaledVector(axis,w*.31),
          c.clone().multiplyScalar(.88),0,u);
        leaf.put(center.clone().addScaledVector(norm,-w*.28),c.clone().multiplyScalar(1.16),.5,u);
        leaf.put(center.clone().addScaledVector(dir,w*.91).addScaledVector(axis,w*.14),
          c,1,u);
        if(j)leaf.bridge(a-3,3,false);
      }
    }
    for(let i=0;i<4;i++) for(const side of [-1,1]){
      leaflet(.345+i*.148+side*.014,side,[.065,.07,.056,.043][i],false);
    }
    leaflet(.83,0,.059,true);
  }
  function carrot(x,z,s,lean,i) {
    const height=soilHeight(x,z)+.126*s;
    const base=.018;
    const top=vec(x+lean,height,z+range(-.012,.017));
    const phase=rnd()*tau;
    const tone=color(['#f07a23','#ed691e','#e86a1b','#ff7e23','#ef5d11','#f78225'][i]);
    function skin(t,a,r) {
      const radius=.061*s*r*(1+.04*Math.sin(3*a+phase)+.027*Math.sin(5*a-.6));
      return vec(x+lean*t*t+radius*Math.cos(a),
        base+t*(height-base)+r*(Math.sin(a*2+phase)*.0017+Math.cos(a)*.0022),
        z+(top.z-z)*t+radius*Math.sin(a));
    }
    const profile=[[0,.08],[.23,.30],[.49,.60],[.60,.73],[.69,.825],[.76,.902],
      [.84,.966],[.90,1],[.95,.923],[.988,.68],[1,.37],[.989,.12],[.98,.006]];
    const ring=16;
    let prev;
    for(let j=0;j<profile.length;j++) {
      const [t,r]=profile[j], baseColor=t<.76?
        color('#982f18').lerp(tone,Math.max(0,(t-.44)/.32)):
        tone.clone().lerp(color('#ffae3e'),(t-.76)*2.92);
      if(j>9)baseColor.lerp(color('#80511f'),.28*(j-9));
      for(let l=0;l<ring;l++){
        const a=tau*l/ring;
        prev=veg.put(skin(t,a,r),baseColor.clone().multiplyScalar(1+.048*Math.sin(l*3+phase)),l/ring,t);
      }
      if(j)veg.bridge(prev-2*ring+1,ring);
    }
    // Tapered lateral root scars sit on the actual polygonal skin.
    function sample(t,a) {
      const n=profile.findIndex(([h])=>h>=t);
      const [b,r0]=profile[n-1], [e,r1]=profile[n];
      const r=THREE.MathUtils.lerp(r0,r1,(t-b)/(e-b))+.009;
      const q=a*ring/tau, m=Math.floor(q);
      return skin(t,m*tau/ring,r).lerp(skin(t,(m+1)*tau/ring,r),q-m);
    }
    for(let j=0;j<10;j++) {
      const a=phase+j*2.36,span=range(.31,.88),level=.596+(j%4)*.088+range(-.01,.01);
      let ix;
      for(let l=0;l<=5;l++){
        const u=l/5,w=Math.sin(u*Math.PI)*.012+.0008;
        const t=level+.015*Math.sin(a)*(u-.5)-.004*Math.sin(u*Math.PI);
        ix=veg.put(sample(t+w,a+span*u),color('#bd4216'),u,1);
        veg.put(sample(t-w*.21,a+span*u),color('#ce5115'),u,.4);
        veg.put(sample(t-w,a+span*u),color('#ffb447'),u,0);
        if(l)veg.bridge(ix-3,3,false);
      }
    }
    top.y-=.007;
    const spin=rnd()*tau;
    for(let j=0;j<6;j++){
      const y=[.144,.231,.158,.263,.179,.291][j];
      const r=[.193,.123,.169,.081,.145,.046][j];
      const az=spin+j*tau/6+range(-.27,.27);
      frond(top.clone().addScaledVector(radial(az),.005),az,(y+(i===2?.042:0))*s*range(.85,1.13),
        r*s,range(-.044,.044),range(.11,.95),s);
    }
  }
  crops.forEach((args,i)=>carrot(...args,i));
  dirt.bake(row,'Raised bed • warm loam and gravel',.98);
  veg.bake(row,'Carrot • sunlit orange peel and root scars',.69);
  leaf.bake(row,'Carrot foliage • lime petioles and fern green',.84,THREE.DoubleSide);
  return row;
}
