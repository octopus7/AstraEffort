import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.59,.56,1];

export function createProp() {
  const group = new THREE.Group();
  group.name='Riveted ore pail';
  let state=310;
  function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const pi=Math.PI,V=(...a)=>new THREE.Vector3(...a),up=V(0,1,0);
  const mat=(name,color,metalness=.42,roughness=.49)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const shell=mat('Red oxide japan paint',0xa5422b,.36,.54),
    fresh=mat('Vermilion lacquer',0xb34b30,.33,.53),
    cream=mat('Ochre cream identification bands',0xf3c978,.26,.54),
    red=mat('Raised red seam',0x903724),
    rust=mat('Pitted oxide',0x703728,.31,.71),
    dark=mat('Blued iron straps',0x313d48,.58),
    iron=mat('Tempered iron',0x586672,.64,.42),
    zinc=mat('Scoured zinc',0x95a1a7,.71,.34),
    pin=mat('Old bronze',0xcb883b,.7,.39),
    oak=mat('Beech grip',0xad5f2d,.06,.67),
    heart=mat('Beech end grain',0x6e3924,.08,.73),
    black=mat('Coal dust',0x34333a,.1,.93),
    host=[mat('Weathered slate',0x535461,.21,.82),mat('Magnetite',0x3c4652,.34,.68),
      mat('Chalcopyrite host',0x646879,.24,.81), mat('Blue copper stain',0x3e7174,.2,.8)],
    vein=mat('Brassy chalcopyrite',0xd88b39,.67,.45),
    lode=mat('Crystalline sulphide',0xffc967,.56,.32);
  const pieces=new Map();
  function add(m,g,p,q){
    if(g.index) g=g.toNonIndexed();
    if(!g.attributes.normal) g.computeVertexNormals();
    g.deleteAttribute('uv');
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(!pieces.has(m))pieces.set(m,[]);
    pieces.get(m).push(g);
  }
  function surface(m,triangles){
    if(!triangles.length)return;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(triangles,3));
    add(m,g);
  }
  function spindle(m,profile,n=48,axis=up,p){
    const g=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n);
    add(m,g,p,new THREE.Quaternion().setFromUnitVectors(up,axis));
  }
  function pinBetween(m,a,b,r,n=16,small=r){
    const axis=V(...b).sub(V(...a)),p=a.map((u,i)=>(u+b[i])/2);
    add(m,new THREE.CylinderGeometry(small,r,axis.length(),n),p,new THREE.Quaternion().setFromUnitVectors(up,axis.normalize()));
  }
  function bead(m,y,r,d){
    add(m,new THREE.TorusGeometry(r,d,8,56).rotateX(pi/2),[0,y,0]);
  }
  const R=y=>.164+.146*y;
  const radial=(a,y,d=0)=>[(R(y)+d)*Math.sin(a),y,(R(y)+d)*Math.cos(a)];
  function band(m,lo,hi,d){
    spindle(m,[[R(lo)-.002,lo],[R(lo)+d-.001,lo],[R(lo)+d,lo+.001],
      [R(hi)+d,hi-.001],[R(hi)+d-.001,hi],[R(hi)-.002,hi]]);
  }
  function stud(a,y,d,r,m=zinc){
    const axis=V(Math.sin(a),0,Math.cos(a));
    spindle(m,[[r,-.001],[r,.0005],[r*.86,r*.42],[r*.51,r*.65],[0,r*.74]],9,axis,radial(a,y,d));
  }
  // Fitted sole, tapered sheet, rolled wire rim and two swaged hoops.
  pinBetween(iron,[0,.004,0],[0,.016,0],.168,48);
  spindle(dark,[[.154,.014],[.153,.004],[.155,0],[.169,0],[.175,.004],[.176,.011],[.175,.016],[.164,.021]]);
  spindle(shell,[[R(.011),.011],[R(.103),.103],[R(.317),.317],[R(.35),.35]]);
  spindle(iron,[[R(.347)-.002,.347],[R(.298)-.004,.298],[R(.019)-.004,.019]]);
  band(fresh,.117,.316,.0006);
  band(cream,.213,.246,.001);
  band(cream,.253,.259,.0011);
  band(dark,.012,.055,.006);
  band(iron,.019,.048,.007);
  bead(zinc,.051,R(.051)+.006,.0024);
  band(dark,.079,.097,.002);
  band(iron,.081,.096,.004);
  bead(zinc,.094,R(.094)+.003,.0018);
  band(dark,.299,.339,.006);
  band(iron,.303,.334,.007);
  bead(zinc,.338,.214,.009);
  bead(iron,.346,.211,.0045);
  bead(zinc,.301,R(.301)+.005,.002);
  for(let i=0;i<18;i++){
    const a=(i+.3)*2*pi/18;
    stud(a,.033,.007,.0065);
    if(Math.abs(Math.cos(a))>.21)stud(a,.318,.007,.007);
  }

  // The two laps and pivot ears are curved around the cone, not flat plates.
  function strap(m,a,rows,thickness){
    const faces=[];
    const P=(k,j,level=0)=>{
      const [y,w,d]=rows[k];
      return radial(a+w*(j/3-1),y,d-level);
    };
    function quad(a,b,c,d){faces.push(...a,...b,...c,...a,...c,...d)}
    for(let k=0;k<rows.length-1;k++){
      for(let j=0;j<6;j++){
        quad(P(k,j),P(k,j+1),P(k+1,j+1),P(k+1,j));
        if(!k)quad(P(k,j,thickness),P(k,j+1,thickness),P(k,j+1),P(k,j));
        if(k===rows.length-2)quad(P(k+1,j),P(k+1,j+1),P(k+1,j+1,thickness),P(k+1,j,thickness));
      }
      quad(P(k,0),P(k+1,0),P(k+1,0,thickness),P(k,0,thickness));
      quad(P(k,6),P(k,6,thickness),P(k+1,6,thickness),P(k+1,6));
    }
    surface(m,faces);
  }
  for(const a of [-.438,pi-.438]){
    strap(red,a,[[.044,.073,.003],[.299,.073,.003]],.004);
    strap(cream,a,[[.213,.074,.0033],[.246,.074,.0033]],.001);
    strap(cream,a,[[.253,.074,.0033],[.259,.074,.0033]],.001);
    for(const y of [.063,.117,.16,.202,.244,.286])stud(a,y,.003,.0052,iron);
  }
  for(const s of [-1,1]){
    const a=s*pi/2;
    strap(dark,a,[[.046,.105,.009],[.107,.083,.008],[.165,.085,.006],[.233,.112,.006],
      [.27,.184,.009],[.315,.205,.011],[.338,.119,.012]],.012);
    strap(iron,a,[[.153,.054,.007],[.238,.091,.008],[.281,.15,.011],[.319,.15,.012]],.006);
    for(const y of [.073,.126,.177,.223])stud(a,y,.008,.0066);
    for(const f of [-1,1])stud(a+.108*f,.278,.011,.0063,pin);
    pinBetween(iron,[s*.211,.307,0],[s*.232,.307,0],.038,24,.034);
    pinBetween(pin,[s*.23,.307,0],[s*.257,.307,0],.019,24);
    pinBetween(dark,[s*.252,.307,0],[s*.259,.307,0],.029,20);
    pinBetween(zinc,[s*.259,.307,0],[s*.267,.307,0],.023,8,.02);
    pinBetween(iron,[s*.267,.307,0],[s*.27,.307,0],.012,8);
  }

  // Chip edges and scores are split into short arcs that hug the tapered shell.
  function scrape(m,a,y,w,h,d,skew){
    const faces=[];
    let prev;
    for(let k=0;k<=7;k++){
      const t=k/7,phi=a+(t-.5)*w, mid=y+(t-.5)*skew;
      const amp=Math.sin(t*pi)*h*(.48+.49*random());
      const pair=[radial(phi,mid-amp,d),radial(phi,mid+.8*amp,d)];
      if(prev){
        if(k>1)faces.push(...prev[0],...pair[0],...prev[1]);
        if(k<7)faces.push(...pair[0],...pair[1],...prev[1]);
      }
      prev=pair;
    }
    surface(m,faces);
  }
  for(let i=0;i<55;i++){
    const a=random()*2*pi, y=.108+random()*.18;
    scrape(i%6===1?iron:rust,a,y,.022+.152*random(),.0007+.0026*random(),.00145,(random()-.4)*.019);
  }
  for(const y of [.101,.211,.247,.294]){
    for(let i=0;i<14;i++){
      const a=random()*pi*2;
      scrape(y<.15||y>.27?rust:shell,a,y,.037+random()*.181,.001+.004*random(),.00172,.001);
    }
  }
  for(let i=0;i<22;i++){
    const a=random()*pi*2;
    scrape(i%5===1?rust:zinc,a,.018+random()*.029,.025+random()*.153,.0007+.002*random(),.00742,.002);
  }

  // Forged wire bail with integral knuckles and a turned two-ferrule grip.
  const tilt=-.213;
  const point=(x,y)=>V(x,.307+y*Math.cos(tilt),y*Math.sin(tilt));
  for(const s of [-1,1]){
    add(iron,new THREE.TorusGeometry(.023,.0095,8,24).rotateY(pi/2),[s*.243,.307,0]);
    const curve=new THREE.CurvePath();
    curve.add(new THREE.LineCurve3(point(s*.243,.019),point(s*.243,.084)));
    curve.add(new THREE.CubicBezierCurve3(point(s*.243,.084),point(s*.243,.188),point(s*.17,.286),point(s*.085,.286)));
    add(iron,new THREE.TubeGeometry(curve,23,.0092,10,false));
  }
  const middle=point(0,.286).toArray(),across=V(1,0,0);
  spindle(oak,[[.008,-.087],[.018,-.086],[.021,-.082],[.021,-.073],[.019,-.069],
    [.017,-.061],[.021,-.027],[.022,0],[.021,.027],[.017,.061],[.019,.069],
    [.021,.073],[.021,.082],[.018,.086],[.008,.087]],32,across,middle);
  for(const s of [-1,1]){
    const offset=(x)=>[x*s,middle[1],middle[2]];
    pinBetween(pin,offset(.079),offset(.091),.021,24,.016);
    pinBetween(heart,offset(.069),offset(.0725),.0205,24,.021);
    pinBetween(heart,offset(.05),offset(.0525),.0189,24);
  }
  for(let j=0;j<14;j++){
    const a=j*2.4,shift=.019*Math.cos(j*5.21),len=.011+.015*(1+Math.cos(3.72*j))*.5;
    const grip=(x,t)=>{
      const r=.02206-.037*Math.min(Math.abs(x),.027)-.118*Math.max(Math.abs(x)-.027,0);
      return [x,middle[1]+r*Math.sin(t),middle[2]+r*Math.cos(t)];
    };
    const A=grip(shift-len,a),B=grip(shift,a-.021),C=grip(shift+len,a+.048),D=grip(shift,a+.033);
    surface(heart,[...A,...B,...D,...B,...C,...D]);
  }
  // Fresh fractures with a mineral seam cut through adjacent facets.
  pinBetween(black,[0,.314,0],[0,.328,0],.205,48);
  function rock(x,y,z,r,main=false) {
    const pts=[],phase=random()*pi*2;
    for(let j=0;j<3;j++){
      const n=j===1?7:5;
      for(let i=0;i<n;i++){
        const a=i*2*pi/n+phase+.38*j;
        const t=(j===1?1:.672)*(.818+random()*.28);
        pts.push(V(t*Math.sin(a),(j-1)*.691+random()*.262-.11,t*Math.cos(a)*.847));
      }
    }
    const hull=new ConvexGeometry(pts);
    const pos=hull.attributes.position;
    const basalt=host[Math.floor(random()*4)];
    const normal=V(Math.sin(phase),(random()-.41)*2.13,Math.cos(phase));
    const active=main||random()<.48;
    const groups=[[],[],[],[]];
    const width=.057+random()*.139;
    function split(face,edge,side){
      const out=[];
      for(let i=0;i<face.length;i++){
        const a=face[i],b=face[(i+1)%face.length];
        if((a.h-edge)*side>=0)out.push(a);
        if((a.h-edge)*(b.h-edge)<0)out.push({h:edge,p:a.p.clone().lerp(b.p,(edge-a.h)/(b.h-a.h))});
      }
      return out;
    }
    function fan(poly,bin){
      for(let i=1;i<poly.length-1;i++)for(const k of [0,i,i+1])groups[bin].push(...poly[k].p.toArray());
    }
    for(let j=0;j<pos.count;j+=3){
      let face=[];
      for(let i=0;i<3;i++){
        const p=V().fromBufferAttribute(pos,j+i),h=(p.dot(normal)+.217*Math.sin(p.x*6+p.y*2+p.z*4)+.131)*(1.28+.72*Math.sin(phase+p.z*5-p.y*6+p.x*7));
        p.multiplyScalar(r).add(V(x,y,z));face.push({p,h});
      }
      if(active){
        for(const [stop,bin] of [[0,0],[width*.59,1],[width,2],[width*1.28,3]]){
          fan(split(face,stop,-1),bin);face=split(face,stop,1);
        }
      }
      fan(face,0);
    }
    [basalt,vein,lode,vein].forEach((m,k)=>surface(m,groups[k]));
  }
  for(let j=0;j<16;j++){
    const a=j*pi/8,r=.154+.009*random();
    rock(r*Math.sin(a),.337+random()*.009,r*Math.cos(a),.035+random()*.016);
  }
  for(let j=0;j<8;j++){
    const a=j*pi/4+.286;
    rock(.097*Math.sin(a),.356+.023*random(),.097*Math.cos(a),.047+random()*.025,j%3===0);
  }
  rock(.008,.38,.013,.078,true);
  rock(-.038,.39,-.052,.052,true);
  for(let i=0;i<13;i++){
    const a=(i+.294)*2*pi/13;
    rock(Math.sin(a)*.133,.367+.008*random(),Math.cos(a)*.133,.016+.011*random());
  }
  for(const [m,list] of pieces){
    const item=new THREE.Mesh(mergeGeometries(list),m);
    item.name=m.name;
    group.add(item);
  }
  return group;
}
