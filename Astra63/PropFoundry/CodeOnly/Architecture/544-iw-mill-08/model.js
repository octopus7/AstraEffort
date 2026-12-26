import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.65,.34,1];

// Inter-mill gallery portal. 4 x 4 x .35 m factory wall, centered in XZ.
// Passage axis X=0, gallery starter reaches Z=+1. Deck datum Y=0.
// 2 m masonry opening, 1.70 m minimum clear width between steel columns.
export function createProp(){
  const root=new THREE.Group();
  root.name='Inter-mill connecting gallery entrance';
  const finish=(name,color,metalness=.02,roughness=.78)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const brick=[0xa7543c,0xae573e,0x9e503b,0xa6533c,0xb05e42,0x9e4a36].map((c,i)=>finish('Fired clay '+(i+1),c));
  const mortar=finish('Warm lime mortar',0xac9f8f),
    stone=finish('Warm granite',0x998f80),
    pale=finish('Dressed sandstone',0xc5ac88),
    face=finish('Honed keystone',0xd4bd97),
    shadow=finish('Weathered stone haunches',0x857665),
    iron=finish('Oiled blue iron',0x394850,.57,.45),
    tread=finish('Worn iron treads',0x65706e,.48,.54),
    frame=finish('Dark teal structural steel',0x255052,.33,.48),
    ridge=finish('Rubbed enamel flanges',0x43716e,.28,.41),
    old=finish('Deep green ironwork',0x1b353a,.38,.51),
    red=finish('Oxide guard rails',0x99422b,.29,.48),
    redEdge=finish('Lacquered handrails',0xca6338,.32,.41),
    gold=finish('Dulled brass rivets',0xd59d53,.64,.41),
    slate=finish('Standing seam zinc',0x77999a,.46,.43),
    paleZinc=finish('Faded zinc roofing',0x8ca6a3,.42,.41);
  const batches=new Map();
  function place(g,m,x=0,y=0,z=0,q=null){
    if(g.index)g=g.toNonIndexed();
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,r=0){
    place(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function plate(m,pts,z,d,b=0){
    const shape=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    place(new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1}),m,0,0,z);
  }
  const V=(...a)=>new THREE.Vector3(...a);
  function pin(m,x,y,z,r,d,axis='z'){
    const g=new THREE.CylinderGeometry(r*.87,r,d,8);
    if(axis==='z')g.rotateX(Math.PI/2);
    if(axis==='x')g.rotateZ(Math.PI/2);
    place(g,m,x,y,z);
  }
  function bar(m,a,b,w,d=w){
    const p=V(...a),q=V(...b),mid=p.clone().lerp(q,.5);
    const g=new THREE.BoxGeometry(w,p.distanceTo(q),d);
    place(g,m,...mid.toArray(),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),q.sub(p).normalize()));
  }
  const spring=1.625,alpha=Math.atan2(1,.75);
  const curve=(r,a)=>[r*Math.sin(a),spring+r*Math.cos(a)];
  function arch(m,r1,r2,start,stop,steps,z,d,b=0){
    const pts=[];
    for(let j=0;j<=steps;j++)pts.push(curve(r2,start+(stop-start)*j/steps));
    for(let j=steps;j>=0;j--)pts.push(curve(r1,start+(stop-start)*j/steps));
    plate(m,pts,z,d,b);
  }
  // Continuous jamb and arch returns under a running bond with cut closers.
  const mass=[[-1.99,0],[-1,0]];
  for(let k=0;k<=32;k++)mass.push(curve(1.25,alpha*(k/16-1)));
  mass.push([1,0],[1.99,0],[1.99,4],[-1.99,4]);
  plate(mortar,mass,-.162,.324);
  const edge=y=>y<2.5?1.25:y>=3.125?0:Math.sqrt(Math.max(0,2.25-(y-spring)**2));
  let seed=544;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let j=0;j<32;j++){
    const lo=j*.125+.006,hi=(j+1)*.125-.006;
    const x0=edge(lo),x1=edge(hi);
    for(let col=0;col<17;col++){
      let l=-2+col*.25-(j%2)*.125+.006;
      const r=l+.238>1.99?1.997:l+.238;
      l=l< -1.99?-1.997:l;
      if(l>=r)continue;
      for(const s of (x0===0?[1]:[-1,1])){
        const L=s===1?l:-r, R=s===1?r:-l;
        if(x0&&R<=x1+.009)continue;
        let a=[[L,lo],[R,lo],[R,hi],[L,hi]];
        if(x0){
          const clipped=[];
          const dist=([x,y])=>x-x0-(x1-x0)*(y-lo)/(hi-lo);
          for(let k=0;k<4;k++){
            const p=a[k],q=a[(k+1)%4],u=dist(p),v=dist(q);
            if(u>=0)clipped.push(p);
            if((u<0)!==(v<0))clipped.push([p[0]+u*(q[0]-p[0])/(u-v),p[1]+u*(q[1]-p[1])/(u-v)]);
          }
          a=clipped;
        }
        if(a.length<3)continue;
        const mat=brick[Math.floor(rand()*brick.length)];
        const d=.338+rand()*.005;
        plate(mat,a.map(([x,y])=>[s*x,y]),-d/2,d,.003);
      }
    }
  }
  for(const s of [-1,1]){
    // Rusticated stone bases and imposts.
    for(let k=0;k<3;k++){
      box(stone,s*(1.376+.25*k),.122,0,.241,.232,.366,.009);
    }
    box(shadow,s*1.125,1.19,0,.241,2.38,.357);
    for(let k=0;k<9;k++){
      box(k%3===0?stone:pale,s*1.121,.125+k*.25,0,.236,.241,k%2?.393:.378,.01);
    }
    box(stone,s*1.119,.135,0,.296,.262,.439,.013);
    box(pale,s*1.119,.278,0,.309,.057,.454,.009);
    box(face,s*1.122,2.334,0,.312,.16,.451,.013);
    box(stone,s*1.135,2.429,0,.34,.055,.469,.009);
    box(pale,s*1.686,3.39,0,.164,.205,.395,.016);
    for(const a of [-1,1]){
      box(iron,s*1.686,3.39,a*.205,.091,.304,.026,.011);
      pin(gold,s*1.686,3.39,a*.224,.027,.025);
      box(iron,s*1.682,.682,a*.18,.18,.114,.024,.012);
      for(const u of [-1,1])pin(gold,s*1.682+u*.051,.682,a*.194,.015,.021);
    }
  }
  arch(shadow,1.246,1.503,-alpha,alpha,30,-.181,.362);
  for(let i=0;i<15;i++){
    const center=i===7;
    arch(center?face:(i%3? pale:stone),center?1.217:1.249,center?1.583:1.499,
      -alpha+i*alpha*2/15+.009,-alpha+(i+1)*alpha*2/15-.009,2,
      center?-.242:-.207,center?.484:.414,.006);
  }
  // Projecting gallery: panelled barrel roof between riveted steel hoops.
  const a=.918;
  for(let k=0;k<8;k++){
    arch(k%2?slate:paleZinc,1.178,1.204,-a+k*a/4,-a+(k+1)*a/4,4,.107,.826);
  }
  for(let j=0;j<=8;j++){
    const angle=-a+j*a/4;
    arch(ridge,1.202,1.229,angle-.012,angle+.012,1,.123,.807);
  }
  for(const z of [-.161,.203,.91]){
    const outer=z>.8;
    arch(frame,1.108,1.25,-a,a,28,z-.064,.128);
    for(const side of [-1,1]){
      const Z=z+side*.065;
      arch(ridge,1.228,1.259,-a,a,28,Z-.011,.022);
      arch(old,1.098,1.132,-a,a,28,Z-.012,.024);
    }
    for(let k=0;k<=14;k++){
      const [x,y]=curve(1.183,a*(k/7-1));
      pin(outer?gold:ridge,x,y,z+(z<0?-.074:.074),.017,.022);
    }
    for(const s of [-1,1]){
      const x=s*.934;
      box(frame,x,1.183,z,.122,2.365,.113,.006);
      for(const t of [-1,1])box(ridge,x,1.182,z+t*.057,.167,2.364,.02);
      for(const y of [.122,2.288]){
        box(old,x,y,z,.173,.232,.155,.008);
        box(ridge,x,y+(y<1?.124:-.124),z,.188,.044,.178,.006);
      }
      for(const y of [.07,.165,.518,1.038,1.61,2.228,2.326]){
        pin(outer?gold:iron,x,y,z+(z<0?-.078:.078),.017,.023);
      }
      if(z!==.203){
        const gusset=[[.857,2.095],[.868,2.381],[.634,2.551],[.626,2.499],[.708,2.399],[.786,2.284],[.834,2.096]];
        plate(frame,gusset.map(([u,v])=>[s*u,v]),z-.055,.11,.004);
        pin(gold,s*.824,2.351,z+(z<0?-.061:.061),.013,.02);
      }
    }
  }
  for(const s of [-1,1]){
    const x=s*.934;
    box(frame,x,2.35,.549,.159,.119,.805,.01);
    box(ridge,x,2.294,.55,.178,.028,.824,.004);
    box(red,x,.203,.555,.057,.065,.639,.007);
    box(red,x,1.017,.555,.058,.1,.64,.006);
    box(redEdge,x,1.084,.555,.089,.047,.644,.013);
    for(const t of [-1,1]){
      const u=x+.013*t;
      bar(red,[u,.222,.553-.289*t],[u,1.003,.553+.289*t],.024,.048);
    }
    pin(iron,x,.611,.553,.057,.062,'x');
    pin(gold,x+s*.039,.611,.553,.032,.026,'x');
  }
  // Flush tread plates at the module break, with a riveted channel below.
  box(iron,0,-.073,.4125,2.028,.124,1.14,.006);
  box(iron,0,-.023,.988,2.028,.046,.024,.003);
  for(let k=0;k<12;k++){
    box(k%2?tread:iron,0,-.017,-.126+k*.0975,1.734,.034,.09,.005);
  }
  for(const x of [-.966,-.48,0,.48,.966])box(old,x,-.145,.419,.085,.092,1.135,.006);
  for(const z of [-.121,.941]){
    box(frame,0,-.109,z,2.048,.156,.096,.006);
    box(ridge,0,-.18,z,2.058,.032,.117,.005);
    for(let k=-5;k<=5;k++)pin(gold,k*.18,-.111,z+(z<0?-.048:.048),.018,.021);
  }
  for(const [m,geometries] of batches){
    const part=new THREE.Mesh(mergeGeometries(geometries,false),m);
    part.name=m.name;root.add(part);
  }
  return root;
}
