import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.39,.225,1];

// The fruit can be picked as a crop or removed individually by its stem pivot.
export function setState(root,active){
  root.getObjectByName('Ripe apples').visible=!active;
}

export function createProp(){
  const root=new THREE.Group();root.name='Old orchard apple tree';
  const crop=new THREE.Group();crop.name='Ripe apples';root.add(crop);
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=hex=>new THREE.Color(hex);
  const TAU=Math.PI*2,Y=V(0,1,0);
  let seed=754079;
  function random(){seed=seed*16807%2147483647;return (seed-1)/2147483646;}
  const rand=(lo,hi)=>lo+(hi-lo)*random();
  const unit=a=>V(Math.sin(a),0,Math.cos(a));
  const finish=(name,roughness,side=THREE.FrontSide)=>
    new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,side});
  const bark=finish('Fissured umber applewood',.89),heart=finish('Healed pruning cuts',.8);
  const mass=finish('Shaded clusters of orchard foliage',.88);
  const blade=finish('Folded apple leaves',.74,THREE.DoubleSide);
  const fruit=finish('Scarlet and gold apple skin',.35);
  const batches=new Map();
  function enqueue(g,m){
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function build(list,m){
    const geo=mergeGeometries(list);geo.scale(.001,.001,.001);
    for(const name of ['position','normal','uv','color']){
      if(!geo.attributes[name].array.every(Number.isFinite))throw Error('Invalid '+name+' in '+m.name);
    }
    const mesh=new THREE.Mesh(geo,m);mesh.name=m.name;return mesh;
  }
  function geometry(){
    const p=[],uv=[],colors=[],faces=[];
    return {
      point(q,c,u,v){p.push(q.x,q.y,q.z);colors.push(c.r,c.g,c.b);uv.push(u,v);},
      tri(...ids){faces.push(...ids);},
      quad(i,k){faces.push(i,i+1,k,i+1,k+1,k);},
      done(){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.setIndex(faces);g.computeVertexNormals();return g;
      }
    };
  }
  // Form the crooks and collars from tapering, twisting rings. The root flare meets the soil at y=0.
  const wood=[0x4b2c20,0x77472e,0x895937,0x704530,0x966044,0x5f3729,0x824f32].map(C);
  function bough(points,n=9,foot=false){
    const geo=geometry(),p=points.map(a=>V(...a)),phase=rand(0,6);
    let U=V(0,0,1);
    const sides=Array.from({length:n},()=>[rand(.88,1.13),Math.floor(rand(0,wood.length))]);
    for(let i=0;i<p.length;i++){
      const t=p[Math.min(i+1,p.length-1)].clone().sub(p[Math.max(0,i-1)]).normalize();
      if(foot&&i===0)t.copy(Y);
      U.addScaledVector(t,-U.dot(t)).normalize();
      if(U.lengthSq()<.1)U.crossVectors(t,V(1,0,0)).normalize();
      const W=V().crossVectors(t,U);
      for(let j=0;j<=n;j++){
        const a=TAU*j/n+.058*i+phase;
        const [factor,k]=sides[j%n];
        const flare=foot&&i<3?Math.max(0,Math.cos(5*a))*(3-i)*.19:0;
        const r=points[i][3]*(factor+flare+.04*Math.sin(2*a-i));
        const q=p[i].clone().addScaledVector(U,r*Math.cos(a)).addScaledVector(W,r*Math.sin(a));
        const c=wood[k].clone().multiplyScalar((foot&&i===0?.60:1)*rand(.82,1.17));
        geo.point(q,c,j/n,i/(p.length-1));
        const h=i*(n+1)+j;
        if(i<p.length-1&&j<n)geo.quad(h,h+n+1);
      }
    }
    const top=(p.length-1)*(n+1);
    for(let j=1;j<n-1;j++){geo.tri(0,j+1,j);geo.tri(top,top+j,top+j+1);}
    const trunk=geo.done(),normal=trunk.attributes.normal;
    for(let j=0;j<p.length;j++){
      const i=j*(n+1),v=V().fromBufferAttribute(normal,i).add(V().fromBufferAttribute(normal,i+n)).normalize();
      normal.setXYZ(i,v.x,v.y,v.z);normal.setXYZ(i+n,v.x,v.y,v.z);
    }
    enqueue(trunk,bark);
  }
  const branches=[
    [[-78,683,-18,150],[-205,846,55,123],[-389,922,105,112],[-578,1061,85,98],[-782,1390,45,77],[-973,1500,3,64],[-1225,1540,53,49],[-1410,1764,130,27],[-1490,1860,190,13]],
    [[-598,1110,78,77],[-671,1320,288,69],[-695,1414,572,55],[-848,1545,780,39],[-878,1790,884,15]],
    [[-945,1465,8,61],[-991,1640,-118,51],[-956,1864,-316,36],[-1110,2111,-441,22]],
    [[-580,1079,92,61],[-532,1360,19,53],[-356,1744,198,49],[-464,2065,324,35],[-583,2327,388,18]],
    [[-70,755,8,119],[132,956,-49,127],[334,1040,-8,104],[550,1138,116,96],[741,1296,121,78],[938,1362,48,63],[1190,1407,117,46],[1364,1622,163,37],[1416,1832,200,15]],
    [[554,1159,108,72],[612,1310,312,57],[626,1445,573,50],[816,1625,749,39],[867,1879,841,20]],
    [[729,1300,120,62],[755,1530,-75,57],[922,1681,-288,48],[1067,1940,-394,29],[1091,2215,-390,19]],
    [[106,1020,-52,88],[292,1350,-197,72],[262,1540,-455,65],[441,1656,-688,48],[673,1830,-884,29],[738,2050,-946,17]],
    [[-53,747,-31,102],[-238,1094,-304,79],[-361,1228,-565,68],[-658,1510,-779,53],[-727,1753,-886,26]],
    [[-317,1211,-527,53],[-212,1485,-738,48],[-45,1644,-1095,36],[50,2022,-1215,24]],
    [[-19,1290,-7,79],[-208,1400,317,68],[-153,1536,578,57],[-4,1623,705,52],[45,1856,930,42],[-82,2084,1102,17]],
    [[127,1637,56,70],[418,1832,136,56],[491,2091,88,41],[632,2307,306,29],[644,2490,351,14]],
    [[70,1601,34,54],[-13,1864,-247,51],[-221,2011,-619,39],[-382,2254,-811,15]],
    [[12,1942,64,61],[120,2232,-18,42],[296,2284,-411,35],[397,2488,-528,20]]
  ];
  bough([[0,0,0,204],[21,88,-6,169],[17,229,-39,146],[-32,393,-34,125],
    [-89,620,-16,151],[-61,790,8,166],[35,950,-47,128],[56,1133,-33,118],
    [-19,1278,7,110],[13,1470,43,95],[116,1660,62,78],[35,1914,48,68],
    [-127,2110,147,49],[-120,2455,84,34],[-103,2698,26,16]],15,true);
  branches.forEach((p,i)=>bough(p,i===0||i===4?12:8));
  // Pruned fruiting wood has a pale end grain surrounded by a rolled bark collar.
  function scar(p,q,r){
    const start=V(...p),end=V(...q),t=end.clone().sub(start).normalize();
    bough([[...p,r*1.13],[...start.lerp(end,.72).toArray(),r*.79],[...q,r]],10);
    const rot=new THREE.Quaternion().setFromUnitVectors(Y,t);
    for(const [k,h,c] of [[.98,0,0x472b1d],[.83,2,0xb77640],[.64,3,0xd09650],[.39,4,0x9d6131]]){
      const g=new THREE.CircleGeometry(k*r,12);g.rotateX(-Math.PI/2);g.applyQuaternion(rot);
      const pos=end.clone().addScaledVector(t,h+1);g.translate(...pos.toArray());
      g.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:14},()=>C(c).toArray()).flat(),3));
      enqueue(g,heart);
    }
  }
  scar([-76,651,38],[-144,759,183],52);
  scar([335,1047,10],[418,1111,181],40);
  scar([-752,1367,29],[-845,1433,193],36);
  scar([-389,1292,-576],[-250,1352,-719],37);
  scar([1014,1378,80],[1075,1501,201],29);
  // The upper surfaces of the buttress roots blend back into the twisted trunk.
  for(let i=0;i<7;i++){
    const a=TAU*i/7,dir=unit(a),length=rand(220,285);
    const path=[[dir.x*length,0,dir.z*length,56],[dir.x*198,52,dir.z*198,62],
      [dir.x*148+18,135,dir.z*148-16,51],[dir.x*115+5,225,dir.z*115-35,37],
      [dir.x*78-32,354,dir.z*78-40,18]];
    bough(path,7,true);
  }

  // Compact bough tips at varying levels give the tree its wide, light-catching orchard crown.
  const clusters=[
    [-1390,1825,175,469,381,441],[-880,1770,862,523,404,435],
    [-1120,2130,-409,534,465,496],[-610,2320,475,543,464,542],
    [1380,1775,175,511,374,485],[842,1830,820,548,418,486],
    [1102,2188,-285,589,481,519],[692,1904,-964,535,466,505],
    [-766,1750,-878,607,416,525],[27,1983,-1196,526,445,442],
    [-92,2038,1079,536,402,421],[616,2423,391,561,451,507],
    [-419,2254,-741,532,451,474],[394,2459,-532,619,469,544],
    [-156,2608,-16,637,503,607]
  ].map(([x,y,z,w,h,d])=>({p:V(x,y,z),size:V(w,h,d)}));
  const olives=[0x53853e,0x698c39,0x377040,0x527e36,0x7d9837,0x39744b].map(C);
  const sun=C(0xb7b938),shadow=C(0x0d3829);
  function clusterLight(dir,p,c){
    const h=THREE.MathUtils.clamp((p.y-1300)/1940,0,1);
    const facing=.34*dir.y+.09*dir.z-.08*dir.x;
    const t=THREE.MathUtils.clamp(.25+h*.61+facing,0,1);
    return c.clone().lerp(shadow,Math.max(0,.66-t)*1.36).lerp(sun,Math.max(0,t-.53)*.77);
  }
  function cushion(p,size,c,detail){
    const g=new THREE.IcosahedronGeometry(1,detail),pos=g.attributes.position;
    const colors=[],normals=[],phase=rand(-8,8);
    for(let i=0;i<pos.count;i++){
      const v=V().fromBufferAttribute(pos,i),{x,y,z}=v;
      const b=.09*Math.sin(6*x+phase)*Math.cos(5*z+2*y)+.068*Math.cos(4*y+6*z-phase)+.037*Math.sin(10*y-6*x+5*z);
      const q=v.clone().multiply(size).multiplyScalar(1+b).add(p);
      pos.setXYZ(i,q.x,q.y,q.z);
      normals.push(v.clone().divide(size).normalize());
      colors.push(...clusterLight(v,q,c).multiplyScalar(.94+b).toArray());
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    for(let i=0;i<pos.count;i++){
      const v=V().fromBufferAttribute(g.attributes.normal,i).lerp(normals[i],.56).normalize();
      g.attributes.normal.setXYZ(i,v.x,v.y,v.z);
    }
    enqueue(g,mass);
  }
  // A blade is folded down its midrib, with a pointed tip and a shaded underside.
  function leaf(p,d,length,c){
    const mid=p.clone().addScaledVector(d,length*.43);
    const tip=p.clone().addScaledVector(d,length);tip.y-=length*.21;
    const w=V().crossVectors(d,Y).normalize().multiplyScalar(length*.26);
    w.y=length*rand(-.15,.15);
    const high=mid.clone();high.y+=length*.095;
    const g=geometry();
    g.point(p,c.clone().multiplyScalar(.56),.5,0);
    g.point(mid.clone().add(w),c,.0,.41);
    g.point(high,c.clone().multiplyScalar(1.16),.5,.41);
    g.point(mid.clone().sub(w),c.clone().multiplyScalar(.91),1,.41);
    g.point(tip,c.clone().lerp(sun,.24),.5,1);
    g.tri(0,1,2,2,1,4,0,2,3,3,2,4);
    enqueue(g.done(),blade);
  }
  for(const [i,{p,size}] of clusters.entries()){
    const base=olives[(i*5+3)%olives.length];
    cushion(p,size,base,3);
    const offset=rand(0,6);
    for(let j=0;j<8;j++){
      const a=j*2.4+offset,y=j*.216-.78;
      const d=unit(a).multiplyScalar(Math.sqrt(1-y*y));d.y=y;
      const center=p.clone().add(d.clone().multiply(size).multiplyScalar(.76));
      const ball=size.clone().multiplyScalar(rand(.43,.63));
      const c=base.clone().lerp(olives[(j+i)%6],.68);
      cushion(center,ball,c,1);
      // Fans of leaves reach beyond the rounded interior and catch a rim of light.
      for(let k=0;k<5;k++){
        const v=d.clone().add(unit(a+rand(-2.2,2.2)).multiplyScalar(.79));
        v.y+=rand(-.8,.82);v.normalize();
        const q=center.clone().add(v.clone().multiply(ball).multiplyScalar(.93));
        const fc=clusterLight(v,q,c);
        for(let f=-1;f<=1;f++){
          const dir=unit(Math.atan2(v.x,v.z)+f*.94);
          dir.y=v.y*.65+rand(-.19,.57);
          leaf(q,dir.normalize(),rand(107,183),fc.clone().multiplyScalar(rand(.81,1.35)));
        }
      }
    }
  }

  // Russet blushing, shouldered hips, stem dimples and a small persistent calyx.
  function apple(top,r,a,k){
    const g=geometry(),n=12,side=unit(a),blush=rand(0,6);
    const gold=k%13===9,base=gold?C(0xdb982b):C(k%3===0?0xb42515:0xd42819);
    const section=[[.007,-.74],[.31,-.89],[.68,-.72],[.94,-.24],[1,.20],[.90,.59],[.67,.81],[.34,.84],[.12,.68],[.01,.66]];
    for(let j=0;j<section.length;j++){
      for(let i=0;i<=n;i++){
        const u=i/n*TAU,[w,y]=section[j];
        const lobe=Math.cos(5*u)*.034;
        const q=unit(u).multiplyScalar(w*r*(1+lobe));
        q.y=r*(y+lobe*.92-1.16);
        const color=base.clone().lerp(C(gold?0xf1be37:0xfa6926),Math.max(0,.24+.32*Math.sin(u+blush)+.2*y));
        color.multiplyScalar(.85+.16*y+.07*Math.cos(u*6));
        if(j===0||j===9)color.lerp(C(0x512318),.8);
        g.point(q,color,i/n,j/9);
        if(j<9&&i<n)g.quad(j*(n+1)+i,(j+1)*(n+1)+i);
      }
    }
    const skin=g.done().toNonIndexed();
    const stem=new THREE.CylinderGeometry(4,3.6,r*.6,6);
    stem.translate(0,-r*.25,0);
    stem.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:stem.attributes.position.count},()=>C(0x4d341c).toArray()).flat(),3));
    const pivot=new THREE.Group();pivot.name='Apple stem '+(k+1);
    pivot.position.copy(top).multiplyScalar(.001);
    pivot.add(build([skin,stem.toNonIndexed()],fruit));crop.add(pivot);
    const d=side.clone().applyAxisAngle(Y,rand(-1.6,1.6));d.y=.17;
    leaf(top,d.normalize(),r*1.78,C(0x59902f));
    leaf(top,d.clone().applyAxisAngle(Y,2.6),r*1.44,C(0x599747));
    leaf(top,V(-d.z,.7,d.x).normalize(),r*1.63,C(0x82a234));
  }
  let k=0;
  for(const [index,{p,size}] of clusters.entries()){
    const heading=Math.atan2(p.x,p.z);
    const positions=index<11?[[-.81,-.47],[.03,.11],[.91,-.37]]:[[-.74,-.20],[.48,.12]];
    if(index===14) positions.push([2.81,.08]);
    for(const [da,h] of positions){
      const a=heading+da+rand(-.17,.17),d=unit(a);d.y=h;d.normalize();
      const anchor=p.clone().add(d.clone().multiply(size).multiplyScalar(1.21));
      const elbow=p.clone().lerp(anchor,.78);elbow.y+=57;
      bough([[...p.toArray(),18],[...elbow.toArray(),10],[...anchor.toArray(),5]],5);
      apple(anchor,rand(57,74),a,k++);
      if(index%3===1&&h>0){
        const other=anchor.clone().addScaledVector(unit(a+1.53),129);other.y-=59;
        bough([[...elbow.toArray(),9],[...other.toArray(),5]],5);
        apple(other,58,a+1.63,k++);
      }
    }
  }
  // Sun-exposed fruit higher up on the short spurs.
  for(const [id,x,y,z,r] of [
    [2,-1113,2303,191,64],[3,-800,2520,965,73],
    [14,-196,2757,735,70],[11,463,2529,965,67],[11,579,2584,926,61],
    [6,1213,2407,337,71],[4,1419,2106,584,62],
    [12,-511,2451,-1324,71],[13,538,2532,-1220,65],
    [14,-310,2824,-751,64],[6,1576,2300,-622,64]
  ]){
    const top=V(x,y,z),p=clusters[id].p,elbow=p.clone().lerp(top,.84);elbow.y+=60;
    bough([[...p.toArray(),17],[...elbow.toArray(),9],[x,y,z,5]],5);
    apple(top,r,Math.atan2(x,z),k++);
  }
  // New leafy shoots break up the tops of the pruned scaffolds.
  for(let i=0;i<clusters.length;i++){
    const {p,size}=clusters[i];
    for(let j=0;j<4;j++){
      const a=rand(0,TAU),direction=unit(a);direction.y=rand(.9,2.8);direction.normalize();
      const shoot=p.clone().add(direction.clone().multiply(size).multiplyScalar(rand(1.22,1.41)));
      const start=shoot.clone().lerp(p,.36);
      bough([[...start.toArray(),8],[...shoot.toArray(),3]],4);
      for(let f=0;f<6;f++){
        const pos=shoot.clone().lerp(start,f*.116);
        const d=unit(a+f*2.4);d.y=rand(.27,1.06);
        const c=clusterLight(direction,pos,olives[(i+f)%6]).multiplyScalar(rand(.95,1.22));
        leaf(pos,d.normalize(),rand(98,171),c);
      }
    }
  }
  for(const [m,gs] of batches) root.add(build(gs,m));
  return root;
}
