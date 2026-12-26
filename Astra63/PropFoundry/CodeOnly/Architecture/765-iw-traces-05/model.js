import * as THREE from 'three';

// Collapsed on two contact points, crook and rim. Local +Y follows the shaft
// from the hand to the ferrule; the wind has driven the ribs past the crown.
export const view=[-.38,.27,1];

const {cos,sin,PI}=Math,TAU=2*PI;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const offset=(p,dir,r)=>p.clone().addScaledVector(dir,r);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const tone=(c,k)=>c.clone().multiplyScalar(k);
const circle=a=>V(cos(a),0,sin(a));
const up=V(0,1,0);

function material(parent,name,roughness,metalness=0) {
  const pos=[],rgb=[],uv=[],idx=[];
  function vert(p,c,u,v) {
    pos.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);uv.push(u,v);
    return pos.length/3-1;
  }
  function grid(cols,rows,fn){
    let prev=null;
    for(let j=0;j<=rows;j++){
      const next=[];
      for(let i=0;i<=cols;i++) {
        const u=i/cols,v=j/rows;
        const [p,c,tx=u,ty=v]=fn(u,v,i,j);
        next.push(vert(p,c,tx,ty));
        if(prev&&i>0)idx.push(prev[i-1],next[i-1],prev[i],prev[i],next[i-1],next[i]);
      }
      prev=next;
    }
  }
  function cap(center,ring,color) {
    const n=ring.length,tip=vert(center,color,.5,.5),start=pos.length/3;
    ring.forEach((p,i)=>vert(p,color,(1+cos(TAU*i/n))*.5,(1+sin(TAU*i/n))*.5));
    for(let i=0;i<n;i++)idx.push(tip,start+i,start+(i+1)%n);
  }
  function finish(){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide}));
    mesh.name=name;parent.add(mesh);
  }
  return {grid,cap,finish};
}

// Parallel-transport a section along the centreline, including the bent cane.
function sweep(batch,path,radius,color,n=8,capped=true) {
  const frames=[],along=[0];let x;
  for(let j=0;j<path.length;j++) {
    const dir=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(0,j-1)]).normalize();
    if(!x)x=Math.abs(dir.x)<.9?V(1):V(0,0,1);
    x=offset(x,dir,-x.dot(dir)).normalize();
    frames.push([x,V().crossVectors(x,dir).normalize()]);
    if(j)along[j]=along[j-1]+path[j].distanceTo(path[j-1]);
  }
  const first=[],last=[];
  batch.grid(n,path.length-1,(u,v,i,j)=>{
    const t=along[j]/along[along.length-1],a=TAU*u,r=typeof radius==='number'?radius:radius(t,j);
    const [x,z]=frames[j],point=offset(path[j],x,r*cos(a)).addScaledVector(z,r*sin(a));
    if(i<n&&j===0)first.push(point);
    if(i<n&&j===path.length-1)last.push(point);
    return [point,typeof color==='function'?color(u,t,j):color,u,t];
  });
  if(capped) {
    batch.cap(path[0],first,typeof color==='function'?color(0,0,0):color);
    batch.cap(path[path.length-1],last.reverse(),typeof color==='function'?color(0,1,path.length-1):color);
  }
}
function turning(batch,p,d,profile,color,n=16) {
  sweep(batch,profile.map(([t])=>offset(p,d,t)),(_,j)=>profile[j][1],
    (u,t,j)=>tone(color,profile[j][2]??1),n);
}
function pathBetween(a,b,n,bow=V()) {
  return Array.from({length:n+1},(_,i)=>mix(a,b,i/n).addScaledVector(bow,sin(PI*i/n)));
}

export function createProp() {
  const root=new THREE.Group(),frame=new THREE.Group(),cloth=new THREE.Group();
  root.name='Umbrella caught inside out';
  frame.name='Bent ribs and ash crook';
  cloth.name='Turned silk and torn pocket';
  root.add(frame);frame.add(cloth);
  const brass=material(frame,'Rubbed spun brass',.32,.68);
  const bronze=material(frame,'Tarnished hinge brass',.39,.63);
  const steel=material(frame,'Blued spring steel',.32,.66);
  const wood=material(frame,'Varnished bent ash',.35);
  const black=material(frame,'Ebony ferrules',.29,.12);
  const fabric=material(cloth,'Wet oxblood shot silk',.53);
  const braid=material(cloth,'Corded edges and piping',.59);
  const thread=material(cloth,'Honey coloured topstitching',.67);
  const gold=C(0xcb9048),old=C(0x956236),iron=C(0x4c5860),ebony=C(0x30262a);
  const burgundy=C(0x702035),wire=C(0x52616a);
  const O=V();
  function ferrule(batch,profile,color,n=18) {turning(batch,O,up,profile,color,n)}
  function grain(u,t){
    const streak=sin(u*TAU*6+.46*sin(16*t)+.3*sin(31*t));
    const fine=sin(u*TAU*12+.62*sin(t*36));
    return tone(C(0x9e5027),.87+.16*streak+.06*fine+.09*sin(PI*t));
  }

  // Fixed hardwood shaft and broad steam-bent J handle, with turned sleeves.
  sweep(wood,pathBetween(V(0,-.724,0),V(0,.048,0),12),.0105,grain,18);
  const cane=[V(0,-.665,0),V(0,-.681,0),V(0,-.696,0),V(0,-.734,0),V(0,-.77,0)];
  const hook=V(-.965,0,.262).normalize(),bend=V(0,-.799,0),rad=.066;
  for(let i=0;i<=28;i++) {
    const a=PI*i/28;
    cane.push(offset(bend,hook,rad*(1-cos(a))).addScaledVector(up,-rad*sin(a)));
  }
  const tip=cane[cane.length-1].clone();
  cane.push(offset(tip,up,.029),offset(tip,up,.049),offset(tip,up,.053));
  sweep(wood,cane,t=>.0162+.0019*sin(t*PI)+.002*Math.exp(-((t-.075)**2)/.001),
    (u,t)=>tone(grain(u,t),1.14+.12*sin(t*4*PI)),24);
  ferrule(brass,[[-.698,.0164],[-.695,.019],[-.69,.019],[-.688,.0175],[-.67,.0175],
    [-.666,.0188],[-.662,.0188],[-.661,.014],[-.655,.012]],gold);
  ferrule(black,[[-.684,.0177],[-.682,.018],[-.674,.018],[-.672,.0177]],ebony);
  ferrule(black,[[-.657,.0124],[-.655,.014],[-.65,.014],[-.647,.012]],ebony);
  turning(brass,tip,up,[[.041,.0165],[.043,.0174],[.047,.0174],[.05,.0167]],gold);
  turning(black,tip,up,[[.049,.0168],[.057,.0174],[.064,.012],[.067,.004]],ebony);
  turning(brass,tip,up,[[.063,.009],[.067,.008],[.068,.003]],gold,12);

  // Turned runner, spring release, hinge ring and water-tight crown.
  ferrule(black,[[-.26,.012],[-.256,.015],[-.215,.015],[-.212,.017],[-.186,.017]],ebony);
  ferrule(brass,[[-.254,.0157],[-.251,.0167],[-.245,.0167],[-.244,.0156]],gold);
  ferrule(bronze,[[-.22,.0152],[-.217,.02],[-.21,.02],[-.201,.024],[-.183,.024],
    [-.177,.019],[-.173,.012]],old);
  ferrule(brass,[[-.209,.021],[-.207,.025],[-.203,.025],[-.201,.024]],gold);
  ferrule(brass,[[-.186,.024],[-.184,.025],[-.179,.025],[-.177,.017]],gold);
  sweep(steel,[V(0,-.349,.01),V(0,-.335,.016),V(0,-.32,.018),V(0,-.307,.01)],.0038,iron,8);
  ferrule(black,[[-.049,.011],[-.046,.015],[-.031,.016],[-.014,.024],[.004,.022]],ebony);
  ferrule(brass,[[-.036,.016],[-.033,.019],[-.021,.021],[-.018,.026],[-.009,.026],[-.007,.019]],gold);
  ferrule(bronze,[[-.003,.021],[.003,.041],[.011,.034],[.018,.021],[.026,.015]],old);
  ferrule(brass,[[.008,.038],[.011,.038],[.014,.032]],gold);
  ferrule(black,[[.021,.016],[.029,.016],[.041,.012],[.06,.01]],ebony);
  ferrule(brass,[[.055,.0107],[.06,.012],[.066,.011],[.108,.006],[.116,.004]],gold);
  ferrule(steel,[[.109,.0057],[.116,.005],[.119,.003]],iron);

  // Each rib took a different set. The near one tore its silk pocket open.
  const lengths=[.523,.478,.438,.427,.447,.497,.553,.54];
  const lifts=[.197,.305,.34,.396,.36,.253,.079,.134];
  const twist=[-.024,.061,.079,.124,.051,-.074,-.086,-.06];
  const angle=k=>(k-.5)*TAU/8;
  function rib(k,t) {
    k=(k+8)%8;
    const warp=sin(PI*t);
    const r=.014+(lengths[k]-.014)*t+(.036+.014*sin(angle(k)))*warp;
    const h=t*lifts[k]-.083*warp+.014*sin(TAU*t+angle(k))*warp;
    const a=angle(k)+twist[k]*t*t;
    return circle(a).multiplyScalar(r).add(V(0,h,0));
  }
  function clothPoint(k,u,t) {
    const end=(k+1)%8;
    const loose=k===2?1-u:end===2?u:0;
    const shorten=.285*loose**5*Math.max(0,(t-.52)/.48)**1.55;
    const v=t-shorten;
    const a=angle(k)+u*TAU/8;
    const p=mix(rib(k,v),rib(end,v),u);
    const crest=sin(u*PI),billow=crest*sin(v*PI);
    const flutter=(.32+.52*sin(PI*v))*(.007*sin(5*PI*u+2*v+k)+.0026*sin(9*PI*u-4*v))*crest;
    const ripple=sin(2*PI*v+k)*.007*crest*v;
    p.addScaledVector(circle(a),.024*billow-.031*crest*v**6+flutter*v);
    p.y+=.034*billow-.015*crest*v**5+flutter+ripple;
    // A folded, fraying selvage lifts off the detached steel on one side.
    if(k===2||end===2) {
      const sign=k===2?1:-1,gap=Math.max(0,t-.54)**1.3*loose**5;
      p.addScaledVector(circle(angle(2)+PI/2),sign*.107*gap);
      p.y+=sign*.098*gap;
    }
    return p;
  }
  const stations=[.009,.036,.079,.133,.211,.293,.37,.449,.524,.6,.67,.739,.802,.855,.899,.914,.923,.942,.965,.981,1];
  const dyed=[0x891b30,0x9b2539,0x802138,0xa12e3f,0x962034,0x82283a,0x972539,0xa43142];
  for(let k=0;k<8;k++){
    const hue=C(dyed[k]);
    fabric.grid(18,stations.length-1,(u,v,i,j)=>{
      const t=stations[j],p=clothPoint(k,u,t);
      const f=.69+.34*Math.sin(PI*u)**.53+.032*sin(14*u+2*k+t*9);
      const c=tone(hue,f*(.77+.27*t+.083*sin(t*6+k)));
      return [p,c,u,t];
    });
    // A double woven edge follows the hem including the torn corner.
    for(const [start,finish,color] of [[.914,.923,0xf0ba65],[.942,.965,0xe4ad66],[.981,.999,0x592738]]){
      for(const side of [-1,1])braid.grid(18,1,(u,v)=>{
        const t=v?finish:start;
        const p=clothPoint(k,u,t);
        // Offset along the actual cloth normal to keep the binding visible
        // on the outer face as well as the inverted lining.
        const du=clothPoint(k,u+.001,t).sub(clothPoint(k,u-.001,t));
        const dt=clothPoint(k,u,t+.001).sub(clothPoint(k,u,t-.001));
        const n=V().crossVectors(du,dt).normalize();
        return [offset(p,n,side*.00062),tone(C(color),.82+.16*sin(PI*u))];
      });
    }
    sweep(braid,Array.from({length:19},(_,j)=>clothPoint(k,j/18,1)),.00253,burgundy,6);
    // Lapped and topstitched seams on the inner side of the canopy.
    for(const side of k===2?[0,1]:[0]){
      const panel=side===0?k:1;
      const path=stations.map(t=>offset(clothPoint(panel,side,t),up,.0013));
      sweep(braid,path,.00245,C(0x622438),6);
      for(let j=0;j<18;j++){
        const v=.085+j*.047;
        thread.grid(1,1,(u,t)=>{
          const a=side===0?.017+.008*u:.975+.008*u;
          const p=clothPoint(panel,a,v+t*.021);
          return [offset(p,up,.0017),C(0xde9c64)];
        });
      }
    }
    const arm=Array.from({length:15},(_,j)=>{
      const t=j/14;
      const p=rib(k,t);
      if(k===2&&t>.714) {
        const loss=(t-.714)/.286;
        p.y-=.179*loss;
        p.addScaledVector(circle(angle(2)+PI/2),-.073*loss);
        p.addScaledVector(circle(angle(2)),.08*loss);
      }
      return offset(p,up,-.0064);
    });
    sweep(steel,arm,t=>.0049-.00185*t,wire,7);
    // Silk bridles bind the canopy to the wire at two stations.
    for(const station of [4,9]) {
      const t=station/14,pt=arm[station];
      const tangent=arm[station+1].clone().sub(arm[station-1]).normalize();
      const across=circle(angle(k)+PI/2);
      const l=offset(clothPoint(k,0,t),across,-.008);
      const r=offset(clothPoint(k,0,t),across,.008);
      const underside=offset(pt,up,-.0048);
      const rows=[l,offset(pt,across,-.006),offset(underside,across,-.003),
        offset(underside,across,.003),offset(pt,across,.006),r];
      braid.grid(1,rows.length-1,(u,v,i,j)=>[offset(rows[j],tangent,(u-.5)*.011),C(0x87263a)]);
      for(const s of [-1,1])sweep(thread,rows.map(p=>offset(p,tangent,s*.0055)),.0009,C(0xc89360),4);
    }
    const tip=arm[arm.length-1],nose=tip.clone().sub(arm[arm.length-2]).normalize();
    turning(brass,tip,nose,[[-.019,.0043],[-.015,.006],[-.006,.006],[-.004,.0075],
      [.004,.0075],[.009,.005],[.01,.0025]],gold,10);
    const hinge=offset(rib(k,.388),up,-.0067);
    const a=angle(k),radial=circle(a),across=circle(a+PI/2);
    const pin=offset(V(0,-.195,0),radial,.022);
    const brace=pathBetween(pin,hinge,6,offset(V(0,.011,0),across,k===2?.031:.007));
    sweep(steel,brace,.00345,iron,6);
    const dir=hinge.clone().sub(brace[5]).normalize();
    turning(bronze,hinge,dir,[[-.022,.004],[-.018,.0064],[-.011,.0064],[-.002,.008],[.004,.006]],old,8);
    for(const p of [pin,hinge]){
      turning(brass,p,across,[[-.009,.0043],[-.007,.006],[.006,.006],[.009,.0045]],gold,8);
      turning(steel,p,across,[[.0085,.0026],[.01,.003],[.011,.002]],iron,7);
    }
  }

  // Torn threads at the mouth of the loose pocket.
  for(let j=0;j<9;j++) {
    const a=j%2?1:0,point=clothPoint(a?1:2,a,.74+j*.029);
    const loose=point.clone().add(V(.021+.016*sin(j*3),-.005+.006*cos(j),.012));
    sweep(thread,pathBetween(point,loose,4,V(.004,.004,.002)),.00078,C(0xd18769),4);
  }

  // The fastening tab falls away from the canopy. Its turned brass snap
  // sits on a folded strip with stitching along both edges.
  const anchor=clothPoint(2,.63,.778);
  function tab(t,u) {
    return anchor.clone().add(V(.161*t,-.045*t-.046*sin(t*PI),.036*sin(t*PI)+.049*t))
      .addScaledVector(V(0,.94,.342),(u-.5)*.029);
  }
  braid.grid(3,14,(u,t)=>[tab(t,u),C(0x7c2132)]);
  for(const u of [0,1])sweep(braid,Array.from({length:15},(_,j)=>tab(j/14,u)),.0017,C(0xbb6948),5);
  turning(brass,tab(.91,.5),V(0,-.3,1).normalize(),[[-.002,.007],[.001,.008],[.003,.007],[.005,.004]],gold,12);
  for(const b of [wood,steel,black,bronze,brass,fabric,braid,thread])b.finish();

  // Roll the umbrella onto the street, solving for simultaneous cane and
  // canopy contact. No arbitrary clipping or balancing on the metal point.
  const vertices=[];
  frame.traverse(node=>{
    if(!node.isMesh)return;
    const a=node.geometry.attributes.position;
    for(let i=0;i<a.count;i++)vertices.push([a.getX(i),a.getY(i)]);
  });
  let lo=.5,hi=1.56;
  for(let step=0;step<25;step++){
    const t=(lo+hi)/2;
    let rim=1,handle=1;
    for(const [x,y] of vertices){
      const h=y*cos(t)-x*sin(t);
      if(y<-.56)handle=Math.min(h,handle);else rim=Math.min(rim,h);
    }
    if(handle<rim)lo=t;else hi=t;
  }
  frame.rotation.z=-(lo+hi)/2;
  const bounds=new THREE.Box3().setFromObject(frame,true),center=bounds.getCenter(V());
  frame.position.set(-center.x,-bounds.min.y,-center.z);
  return root;
}
