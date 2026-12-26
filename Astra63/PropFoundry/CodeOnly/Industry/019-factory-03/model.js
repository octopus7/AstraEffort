import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[-.77,.64,1];

// Woodcut and columns on the freshly pulled sheet.
function broadside(){
  if(typeof document==='undefined') return null;
  const c=document.createElement('canvas');
  c.width=768; c.height=1024;
  const g=c.getContext('2d');
  const ink='#332f2c',paper='#fff9e6';
  function rect(x,y,w,h,col=ink){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function poly(col,...p){g.fillStyle=col;g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.closePath();g.fill()}
  rect(0,0,768,1024,paper);
  let seed=125;
  function noise(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function copy(x,y,w,h){
    for(let j=y;j<y+h;j+=9){
      let i=x+(noise()<.12?12:0);
      while(i<x+w-4){
        const dl=Math.min(8+noise()*21,x+w-i);
        rect(i,j,dl,5+noise()); i+=dl+2+noise()*3;
      }
    }
  }
  for(const y of [44,130,164,964]){
    rect(40,y,688,5);rect(40,y+9,688,2);
  }
  for(let x=57;x<720;x+=18) poly(ink,[x,73],[x+8,90],[x,107],[x-8,90]);
  for(const x of [56,526]) copy(x,65,179,52);
  rect(241,57,281,70,paper);
  rect(252,62,260,56);rect(258,68,248,44,paper);
  for(let i=0;i<10;i++){
    rect(264+24*i,75,17,30);rect(268+24*i,82,10,5,paper);
    if(i%2)rect(272+24*i,94,14,6,paper);
  }
  copy(50,148,655,7);
  for(let j=0;j<4;j++){
    const x=40+j*175;
    if(j)rect(x-7,195,2,755);
    if(!j||j===3){rect(x,194,160,18);copy(x,223,160,717)}
    else{copy(x,547,160,393)}
  }
  rect(215,194,336,336);rect(221,199,324,325,paper);
  rect(229,209,308,269);
  g.fillStyle=paper;g.beginPath();g.arc(363,315,81,0,Math.PI*2);g.fill();
  for(let i=0;i<19;i++)rect(229,220+i*8,308,2,paper);
  for(let x=233;x<535;x+=19)rect(x,359-noise()*27,20,65);
  for(let x=235;x<523;x+=49)rect(x,310+noise()*48,10,80);
  for(let i=0;i<95;i++)rect(234+noise()*256,373+noise()*94,12+noise()*34,3,paper);
  poly(ink,[252,379],[505,379],[466,420],[287,420]);
  rect(264,375,232,7,paper);
  for(const [x,h] of [[308,271],[391,224],[464,297]]){
    rect(x,h,5,153);
    poly(ink,[x-3,h+11],[x-3,359],[x-60,359]);
    poly(paper,[x-8,h+38],[x-8,353],[x-45,353]);
  }
  copy(244,490,270,19);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4; return t;
}

export function createProp(){
  const PI=Math.PI, TAU=2*PI, {sin,cos}=Math;
  const prop=new THREE.Group(), batches=new Map();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=.1,roughness=.52,options={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...options});
  function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  // Bake transforms and share draw calls across pieces with the same finish.
  function finish(){
    for(const [m,parts] of batches){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name; prop.add(mesh);
    }
    return prop;
  }
  function box(m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
    put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
  }
  function cyl(m,x,y,z,r,l,ax='y',n=24,r2=r){
    put(new THREE.CylinderGeometry(r,r2,l,n),m,x,y,z,ax==='z'?PI/2:0,0,ax==='x'?-PI/2:0);
  }
  function ring(m,x,y,z,r,t,ax='z',n=36,k=6){
    put(new THREE.TorusGeometry(r,t,k,n),m,x,y,z,ax==='y'?PI/2:0,ax==='x'?PI/2:0);
  }
  function ball(m,x,y,z,r,sy=1,sz=1,n=12){
    put(new THREE.SphereGeometry(r,n,8).scale(1,sy,sz),m,x,y,z);
  }
  function rod(m,a,b,r,n=10,r2=r){
    const A=V(...a), B=V(...b), D=B.clone().sub(A), C=A.clone().lerp(B,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),D.clone().normalize());
    put(new THREE.CylinderGeometry(r2,r,D.length(),n).applyQuaternion(q),m,C.x,C.y,C.z);
  }
  function tube(m,pts,r,n=12,k=6){
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,k,false),m);
  }
  function slab(m,outline,z,t,b=.01){
    const s=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    put(new THREE.ExtrudeGeometry(s,{depth:t-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1}),m,0,0,z-t/2+b);
  }
  function lathe(m,x,y,z,profile,ax='y',n=36){
    const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n);
    put(g,m,x,y,z,ax==='z'?PI/2:0,0,ax==='x'?-PI/2:0);
  }

  const green=mat('Bottle green cast frame',0x216059,.27,.39);
  const deep=mat('Green japanned recesses',0x163f3e,.32,.48);
  const edge=mat('Sage enamel casting edges',0x417974,.35,.4);
  const dark=mat('Graphite iron',0x394346,.57,.42);
  const steel=mat('Brushed axle steel',0x9daca9,.72,.28);
  const gold=mat('Polished brass pinstriping',0xe6af55,.63,.31);
  const bronze=mat('Oil darkened bronze',0xa96a32,.59,.37);
  const red=mat('Vermilion wheel enamel',0xaa3928,.31,.38);
  const vermilion=mat('Worn wheel edging',0xda6641,.36,.36);
  const ink=mat('Ink black rubber',0x26272c,.09,.3);
  const oak=mat('Waxed ash delivery board',0xad6737,.04,.49);
  const vellum=mat('Cream cylinder packing',0xead4a0,.1,.56);
  const paper=mat('Stack of cut newsprint',0xeeddbc,0,.74);
  const leaf=mat('Fresh black ink on newsprint',0xfff4d4,0,.71,{map:broadside(),side:THREE.DoubleSide});

  // Twin bed frames. The broad arch leaves clearance for the return crank.
  const bed=[[-1.68,.158],[-1.53,.87],[-1.61,.96],[-1.61,1.018],[1.61,1.018],
    [1.61,.96],[1.53,.87],[1.68,.158],[1.012,.158],[.94,.485],[.84,.615],
    [.66,.683],[-.66,.683],[-.84,.615],[-.94,.485],[-1.012,.158]];
  box(deep,0,.81,0,3.08,.18,1.56,.035);
  box(dark,0,.97,0,3.35,.17,1.5,.025);
  box(steel,0,1.045,0,3.43,.046,1.45,.012);
  for(const s of [-1,1]){
    const z=.81*s;
    box(dark,0,.056,z,3.59,.112,.338,.025);
    box(green,0,.145,z,3.53,.108,.295,.023);
    box(edge,0,.188,z,3.5,.036,.309,.012);
    slab(green,bed,z,.16,.019);
    box(edge,0,.928,z,3.35,.134,.219,.018);
    box(dark,0,1.022,z,3.49,.082,.18,.009);
    box(steel,0,1.057,z,3.51,.033,.192,.006);
    for(const v of [-1,1]){
      const xp=v*1.31;
      if(s>0){
        box(green,xp,.17,0,.33,.16,1.64,.022);
        cyl(dark,xp,.41,0,.075,1.85,'z');
      }
      const inset=[[1.127,.294],[1.052,.677],[1.134,.795],[1.418,.795],[1.52,.294]].map(([x,y])=>[x*v,y]);
      slab(deep,inset,s*.899,.022,.01);
      for(let i=0;i<inset.length;i++){
        const [a,b]=inset[i],[c,d]=inset[(i+1)%inset.length];
        rod(edge,[a,b,.916*s],[c,d,.916*s],.018,7);
      }
      cyl(bronze,xp,.41,.936*s,.117,.073,'z',18);
      cyl(steel,xp,.41,.983*s,.073,.044,'z',6);
      for(const f of [-1,1]){
        cyl(gold,xp+f*.165,.928,.927*s,.033,.024,'z',6);
        cyl(dark,xp+f*.278,.126,.955*s,.044,.052,'y',6);
      }
    }
    // High arched impression bearings and the lower ink train cheek.
    slab(green,[[-.75,1.07],[-.613,1.18],[-.31,1.724],[-.21,1.824],[-.1,1.875],
      [.15,1.875],[.28,1.82],[.48,1.596],[.674,1.567],[.836,1.885],[1.013,1.901],
      [1.193,1.736],[1.46,1.736],[1.55,1.533],[1.55,1.077]],z,.164,.018);
    slab(deep,[[-.58,1.136],[-.24,1.658],[.025,1.788],[.286,1.66],[.575,1.136]],.898*s,.024,.009);
    for(const v of [-1,1])rod(edge,[.032+.176*v,1.73,.922*s],[.032+.55*v,1.14,.922*s],.028,9);
    box(green,.026,1.558,.914*s,.39,.466,.086,.042);
    box(edge,.026,1.81,.91*s,.427,.118,.125,.02);
    for(const v of [-1,1])cyl(gold,.03+.135*v,1.879,.93*s,.034,.047,'y',6);
    cyl(bronze,.03,1.595,.956*s,.175,.18,'z');
    cyl(steel,.03,1.595,1.059*s,.115,.056,'z');
    cyl(dark,.03,1.595,1.103*s,.064,.052,'z',6);
    cyl(bronze,.03,1.921,.845*s,.033,.14);
    cyl(gold,.03,1.994,.845*s,.082,.125,'y',14,.047);
    cyl(dark,.03,2.054,.845*s,.087,.025,'y',14);
    ball(gold,.03,2.082,.845*s,.026);
  }

  const rollers=[[.03,1.595,.536,vellum],[.775,1.456,.217,ink],[1.178,1.577,.203,red],[.917,1.824,.176,ink]];
  for(const [x,y,r,m] of rollers){
    cyl(steel,x,y,0,r*.3,1.92,'z',16);
    cyl(m,x,y,0,r,1.382,'z',36);
    for(const s of [-1,1]){
      cyl(dark,x,y,.706*s,r*1.008,.061,'z',32);
      cyl(gold,x,y,.666*s,r*1.006,.024,'z',32);
      if(m!==vellum){
        cyl(bronze,x,y,.923*s,.086,.095,'z',16);
        cyl(steel,x,y,.992*s,.045,.063,'z',8);
      }
    }
  }
  box(bronze,1.481,1.735,0,.258,.224,1.46,.03,0,0,-.24);
  box(ink,1.501,1.852,0,.201,.012,1.405,0,0,0,-.24);
  cyl(gold,1.622,1.829,0,.036,1.549,'z',16);

  // Spur wheels at the fountain, with a square key in each boss.
  function gear(x,y,z,r,n){
    cyl(dark,x,y,z,r-.022,.068,'z',n);
    cyl(bronze,x,y,z+.022,r*.74,.061,'z',n);
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      box(steel,x+r*cos(a),y+r*sin(a),z,.059,r*2.92/n,.064,0,0,0,a);
    }
    cyl(dark,x,y,z+.055,.066,.046,'z',12);
    cyl(gold,x,y,z+.083,.041,.028,'z',6);
  }
  gear(1.178,1.577,1.005,.203,18);
  gear(.775,1.456,1.005,.218,20);
  gear(.917,1.824,1.005,.161,14);
  for(const x of [-1.14,1.17]){
    cyl(bronze,x,.925,.966,.085,.085,'z',16);
    rod(steel,[x,.925,1.017],[x-.114,1.153,1.048],.024);
    ball(red,x-.114,1.153,1.048,.067);
  }

  // Curved spokes are cast with a gentle tangential sweep.
  const X=-.003,Y=.963,Z=1.181;
  cyl(steel,X,Y,0,.117,2.66,'z');
  for(const s of [-1,1]){
    cyl(dark,X,Y,.929*s,.265,.108,'z',28);
    cyl(bronze,X,Y,1.021*s,.192,.113,'z');
  }
  lathe(red,X,Y,Z,[[.714,-.089],[.815,-.089],[.839,-.069],[.839,.073],[.818,.094],[.717,.094],[.701,.076],[.701,-.075],[.714,-.089]],'z',52);
  cyl(dark,X,Y,-1.175,.408,.16,'z',32);
  for(const t of [-1,1])cyl(steel,X,Y,-1.175+t*.091,.436,.025,'z',32);
  cyl(bronze,X,Y,-1.302,.178,.107,'z');
  cyl(steel,X,Y,-1.365,.107,.04,'z',8);
  for(const a of [-.09,.093])ring(vermilion,X,Y,Z+a,.818,.014,'z',52);
  for(const r of [.748,.799])ring(gold,X,Y,Z+.093,r,.006,'z',52,5);
  for(let i=0;i<7;i++){
    const a=i*TAU/7+.08;
    const path=[[.105,-.085],[.24,-.066],[.414,-.087],[.579,-.157],[.715,-.246],[.741,-.13],[.586,-.067],[.42,.007],[.253,.056],[.137,.086]];
    const turn=([p,q])=>[X+p*cos(a)-q*sin(a),Y+p*sin(a)+q*cos(a)];
    slab(red,path.map(turn),Z,.115,.014);
    tube(vermilion,[[.18,-.001],[.36,-.016],[.55,-.092],[.696,-.162]].map(p=>[...turn(p),Z+.056]),.012,7,5);
    cyl(bronze,...turn([.771,0]),Z+.099,.022,.022,'z',8);
  }
  cyl(red,X,Y,Z,.206,.242,'z',32);
  cyl(gold,X,Y,Z+.13,.174,.046,'z',32);
  cyl(dark,X,Y,Z+.161,.119,.047,'z');
  cyl(steel,X,Y,Z+.196,.082,.047,'z',8);

  // Ramp and squared stack below the sheet, braced to the bed.
  for(const s of [-1,1]){
    rod(green,[-1.15,1.028,.669*s],[-1.876,1.307,.669*s],.055);
    rod(edge,[-.771,1.055,.669*s],[-.771,1.597,.669*s],.055);
    box(green,-1.358,1.414,.717*s,1.66,.121,.079,.019,0,0,.271);
    for(const x of [-1.916,-.797])cyl(gold,x,1.414+(x+1.358)*.277,.761*s,.039,.021,'z',6);
    box(bronze,-2.131,1.353,.492*s,.045,.357,.099,.01,0,0,.271);
  }
  box(oak,-1.351,1.493,0,1.681,.1,1.4,.023,0,0,.271);
  box(paper,-1.343,1.598,0,1.525,.112,1.213,.009,0,0,.271);
  for(let i=0;i<7;i++)box(vellum,-1.331-.005*i,1.551+.015*i,0,1.532,.005,1.223,0,0,0,.271);
  box(paper,-1.364,1.666,0,1.541,.014,1.267,0,0,0,.271);
  const pp=[],uv=[],idx=[];
  for(let j=0;j<=32;j++){
    const t=j/32;
    for(const s of [-1,1]){
      pp.push(-.203-1.836*t,2.098-.492*t-.065*sin(PI*t)-.074*t**6,.618*s);
      uv.push((1+s)/2,1-t);
    }
    if(j){const k=2*j;idx.push(k,k+1,k-1,k,k-1,k-2)}
  }
  const sheet=new THREE.BufferGeometry();
  sheet.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));
  sheet.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  sheet.setIndex(idx);sheet.computeVertexNormals();put(sheet,leaf);
  cyl(steel,-.518,2.018,0,.03,1.57,'z',14);
  for(const s of [-1,1]){
    rod(bronze,[-.123,1.792,.753*s],[-.518,2.018,.753*s],.04);
    cyl(gold,-.518,2.018,.752*s,.073,.099,'z',16);
    cyl(ink,-.518,2.018,.542*s,.038,.093,'z',16);
  }
  // Forme chase on the exposed return end of the sliding bed.
  for(const x of [-1.575,1.575]){
    box(bronze,x,1.086,0,.06,.038,1.348,.006);
    for(const z of [-.62,.62]) cyl(gold,x,1.105,z,.019,.008,'y',6);
  }
  for(let i=0;i<3;i++){
    const z=(i-1)*.43;
    box(dark,1.225,1.088,z,.567,.04,.407,.006);
    for(let j=0;j<19;j++){
      const w=.273+.106*Math.abs(cos(j*1.41+i*2));
      box(steel,.958+.029*j,1.109,z+w/2-.187,.018,.009,w);
    }
  }
  ring(dark,X,Y,-1.28,.33,.017,'z',32);
  for(let i=0;i<6;i++)cyl(dark,X+.254*cos(i*PI/3),Y+.254*sin(i*PI/3),-1.284,.03,.028,'z',6);
  return finish();
}
