import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Works lift with a concertina gate, timber kick panels, overhead sheaves
// and an outboard counterweight. Rail shoes land on the zero plane.
export const view=[.55,.30,1];
export function createProp() {
  const pi = Math.PI, V = (x,y,z)=>new T.Vector3(x,y,z);
  const pieces = new Map();
  function mat(name, color, metalness=.32, roughness=.52) {
    return new T.MeshStandardMaterial({name,color,metalness,roughness});
  }
  function part(g,m,x,y,z,rot) {
    if (rot) {
      if (rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)));
    }
    g.translate(x,y,z);
    if (!pieces.has(m)) pieces.set(m,[]);
    pieces.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    const root=new T.Group();
    for(const [m,parts] of pieces){
      const mesh=new T.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name;
      root.add(mesh);
    }
    const center=new T.Box3().setFromObject(root,true).getCenter(new T.Vector3());
    for(const obj of root.children) obj.geometry.translate(-center.x,0,-center.z);
    return root;
  }
  function box(m,x,y,z,w,h,d,r=0,rot) {
    part(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,rot);
  }
  function bar(m,a,b,w,d,r=0) {
    const start=V(...a), v=V(...b).sub(start), c=start.addScaledVector(v,.5);
    const len=v.length(), q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize());
    box(m,c.x,c.y,c.z,w,len,d,r,q);
  }
  function cyl(m,x,y,z,r,h,axis='z',n=16,r2=r) {
    const rot=axis==='z'?[pi/2,0,0]:axis==='x'?[0,0,-pi/2]:null;
    part(new T.CylinderGeometry(r2,r,h,n),m,x,y,z,rot);
  }
  function ring(m,x,y,z,r,t,axis='z',n=24,s=6) {
    const rot=axis==='y'?[pi/2,0,0]:axis==='x'?[0,pi/2,0]:null;
    part(new T.TorusGeometry(r,t,s,n),m,x,y,z,rot);
  }
  function plate(m,x,y,z,pts,depth,r=.007,axis='z'){
    const path=new T.Shape(pts.map(([u,v])=>new T.Vector2(axis==='x'?-u:u,v)));
    const g=new T.ExtrudeGeometry(path,{depth:depth-2*r, bevelEnabled:!!r,bevelSize:r,bevelThickness:r,bevelSegments:1,steps:1});
    g.translate(0,0,-depth/2+r);
    part(g,m,x,y,z,axis==='x'?[0,pi/2,0]:null);
  }
  const green=mat('Bottle green enamel',0x215355,.3,.48);
  const jade=mat('Worn rib highlights',0x4a8279,.35,.51);
  const teal=mat('Enamelled cabin frame',0x2b6c6a);
  const well=mat('Rails in shadow',0x263941,.47,.5);
  const steel=mat('Machined rail tracks',0x899496,.71,.32);
  const rope=mat('Drawn steel wire',0x444c52,.65,.39);
  const guard=mat('Woven steel guards',0x52615f,.51,.49);
  const red=mat('Vermilion gate',0xb8452c,.4,.39);
  const ox=mat('Red oxide reverse',0x78311e,.43,.45);
  const yellow=mat('Butterscotch lining',0xf2cc80,.25,.51);
  const bronze=mat('Old bronze castings',0xbb7838,.6,.42);
  const brass=mat('Burnished brass fittings',0xe6a757,.68,.31);
  const nuts=mat('Pewter bolt heads',0xb9b09a,.66,.38);
  const oak=[mat('Oiled quarter sawn oak',0xa66639,.09,.62),
    mat('Honey oak',0xc5874b,.08,.64), mat('Umber heartwood',0x93552d,.1,.58),
    mat('Bleached oak boards',0xb87742,.09,.61)];
  const dark=mat('End grain',0x633e2b,.06,.65);
  const sides=[-1,1];

  // Guide stanchions with cast feet, polished tongues and top brackets.
  for(const s of sides){
    const x=s*1.308;
    box(well,x,.035,0,.399,.07,1.015,.012);
    box(green,x,.114,0,.314,.11,.733,.013);
    box(jade,x,.178,0,.34,.034,.758);
    box(green,x,1.912,0,.182,3.48,.174,.009);
    for(const t of sides) {
      box(well,x,1.895,t*.103,.242,3.48,.041,.005);
      box(jade,x,1.894,t*.128,.22,3.455,.016);
      box(green,x,1.899,t*.14,.151,3.461,.014);
      for(const w of sides)cyl(nuts,x+w*.134,.085,t*.423,.033,.042,'y',6);
      plate(green,x,0,0,[[t*.314,.199],[t*.116,.585],[t*.116,.199]],.166,.009,'x');
      plate(teal,x,0,0,[[t*.316,3.452],[t*.126,3.075],[t*.126,3.452]],.132,.007,'x');
      for(const yy of [.254,3.38])cyl(bronze,x+s*.083,yy,t*.2,.027,.035,'x',8);
      box(bronze,x,1.261,t*.15,.035,1.79,.009);
      for(const yy of [.314,2.24,3.258])cyl(nuts,x,yy,t*.156,.025,.022,'z',7);
    }
    box(steel,x-s*.113,1.835,0,.073,3.267,.115,.006);
    for(const h of [.405,2.836]){
      box(well,s*1.18,h,0,.149,.228,.223,.012);
      box(steel,s*1.205,h,0,.095,.162,.245,.01);
      for(const t of sides) cyl(bronze,s*1.205,h,t*.132,.04,.025,'z',8);
    }
    box(well,x,3.463,0,.334,.066,.764,.007);
    // Spring bumpers below the platform.
    for(const t of sides){
      cyl(well,s*1.115,.111,t*.347,.088,.145,'y',12);
      for(let i=0;i<4;i++) cyl(steel,s*1.115,.138+i*.037,t*.347,.072,.019,'y',12);
      cyl(ox,s*1.115,.262,t*.347,.087,.039,'y',12);
    }
  }

  // Long planed stock, with chamfers only along the grain.
  function timber(m,origin,w,d,len,rot){
    const a=w/2,b=d/2,v=.005;
    const path=new T.Shape([[-a+v,b],[a-v,b],[a,b-v],[a,-b+v],[a-v,-b],
      [-a+v,-b],[-a,-b+v],[-a,b-v]].map(([x,y])=>new T.Vector2(x,y)));
    const g=new T.ExtrudeGeometry(path,{depth:len,bevelEnabled:false,steps:1});
    g.translate(0,0,-len/2);
    part(g,m,...origin,rot);
  }
  // A plank deck carried by the cage sling.
  for(const z of [-.84,-.43,0,.43,.84])box(well,0,.335,z,2.31,.11,.126);
  box(dark,0,.438,0,2.236,.106,1.803);
  for(let i=0;i<13;i++){
    const x=(i-6)*.163;
    timber(oak[(i*3+Math.floor(i/3))%4],[x,.492,0],.16,.054,1.804);
    for(const s of sides) cyl(guard,x,.519,s*.769,.009,.004,'y',6);
  }
  for(const s of sides) {
    box(teal,s*1.111,.409,0,.119,.209,1.819,.009);
    box(steel,s*1.118,.503,0,.125,.024,1.842);
    box(teal,0,.41,s*.917,2.335,.215,.124,.009);
    box(well,0,.407,s*.984,2.244,.106,.014);
    box(jade,0,.359,s*.999,2.247,.018,.02);
    for(let i=-5;i<=5;i++)cyl(nuts,i*.203,.416,s*.995,.017,.021,'z',7);
    box(steel,0,.511,s*.927,2.35,.034,.164,.005);
  }

  // The corner sections extend from the deck to the roof rail.
  for(const s of sides)for(const t of sides) {
    const x=s*1.083,z=t*.873;
    box(green,x,1.642,z,.12,2.268,.126,.009);
    box(jade,x+s*.065,1.655,z,.023,2.243,.126);
    box(teal,x,1.652,z+t*.062,.14,2.23,.03);
    box(yellow,x,1.656,z+t*.079,.019,1.786,.006);
    for(const h of [.62,2.589]){
      box(well,x,h,z,.168,.168,.177,.008);
      box(teal,x,h,z+t*.09,.156,.142,.016);
      for(const k of sides)cyl(nuts,x+.044*k,h,z+t*.103,.018,.022,'z',7);
    }
  }

  // Clip crossed wire rods to the inside of each window. The strips
  // physically overlap at the seams; there is no alpha cutout.
  function panels(span,side){
    const point=(u,h,offset=0)=>side?[side*(1.075+offset),h,u]:[u,h,-.866-offset];
    const board=(m,u,h,w,b,d,offset=0,r=0)=>box(m,...point(u,h,offset),side?d:w,b,side?w:d,r);
    const n=side?10:12, p=2*span/n;
    board(dark,0,.852,2*span,.69,.031);
    for(let i=0;i<n;i++){
      const a=-span+(i+.5)*p;
      timber(oak[(i*3+(side||3)+Math.floor(i/4)+4)%4],point(a,.856),p-.004,.066,.673,[-pi/2,side?pi/2:0,0,'YXZ']);
      board(dark,a+.033,.897,.003,.412,.002,.033);
      if(i%3===0)board(oak[1],a-.039,.733,.005,.245,.003,-.033);
    }
    board(green,0,.57,2*span,.073,.094);
    board(teal,0,1.231,2*span,.123,.105,0,.008);
    board(yellow,0,1.225,2*span,.017,.009,.055);
    board(oak[2],0,1.302,2*span,.041,.127,0,.008);
    const start=1.319,end=2.63,H=end-start, pitch=.278;
    for(const k of sides) {
      for(let i=-11;i<12;i++){
        const c=i*pitch;
        const l=Math.max(-span,-H*.5+c),r=Math.min(span,H*.5+c);
        if(r-l<.025)continue;
        bar(guard,point(l,(end+start)*.5+k*(l-c),k*.008),point(r,(end+start)*.5+k*(r-c),k*.008),.017,.017);
      }
    }
    for(const u of [-span+.024,0,span-.024]) {
      board(green,u,1.599,.061,2.086,.088);
      board(jade,u,1.936,.023,1.288,.011,.049);
      for(const h of [.615,1.208,2.554]) cyl(brass,...point(u,h,.066),.018,.021,side?'x':'z',7);
    }
  }
  panels(1.033,0); panels(.822,1); panels(.822,-1);

  // Crown, cage transom and suspension yoke.
  for(const s of sides){
    box(green,s*1.092,2.707,0,.143,.184,1.85,.01);
    box(teal,0,2.707,s*.871,2.312,.176,.156,.012);
    box(jade,0,2.802,s*.878,2.349,.036,.185,.005);
    box(yellow,0,2.722,s*.954,2.176,.024,.009);
    box(jade,s*1.1,2.808,0,.156,.041,1.908,.005);
    box(yellow,s*1.167,2.722,0,.007,.024,1.764);
    for(const t of sides) {
      plate(green,0,0,s*.969,[[1.144*t,2.794],[1.144*t,2.49],[1.028*t,2.49],[.895*t,2.608],[.693*t,2.691],[.693*t,2.794]],.035,.006);
      for(const a of [.782,.96,1.083])cyl(brass,t*a,2.742,s*.99,.018,.019,'z',8);
    }
    bar(green,[s*1.122,2.872,0],[s*.309,3.011,0],.089,.105);
  }
  for(let i=-5;i<=5;i++)box(guard,i*.18,2.774,0,.052,.053,1.697);
  box(well,0,2.844,0,2.36,.109,.309,.012);
  box(green,0,2.898,0,2.38,.036,.343,.004);
  box(teal,0,2.986,0,.633,.152,.306,.011);
  box(well,0,3.067,0,.652,.033,.34);
  for(const s of sides) {
    cyl(bronze,0,3.137,s*.061,.059,.127,'y',12);
    cyl(steel,0,3.223,s*.061,.04,.067,'y',10);
    for(const t of sides)cyl(nuts,t*.184,2.992,s*.163,.028,.027,'z',6);
  }

  // A partly gathered, articulated lattice gate with shoe rollers.
  const gate=.014, pitch=.202;
  box(well,.0,2.626,.911,2.1,.06,.089);
  box(brass,0,.537,.936,2.07,.019,.028);
  for(let i=0;i<=5;i++){
    const x=gate+i*pitch;
    box(ox,x,1.583,.91,.036,2.052,.042);
    for(const h of [.563,2.576]){
      cyl(well,x,h,.925,.036,.052,'z',12);
      cyl(brass,x,h,.956,.018,.019,'z',8);
    }
    for(let j=0;j<=3;j++) {
      const h=.598+j*.646;
      cyl(brass,x,h,.966,.02,.024,'z',8);
      if(i===5||j===3)continue;
      bar(red,[x,h,.957],[x+pitch,h+.646,.957],.043,.017);
      bar(ox,[x,h+.646,.939],[x+pitch,h,.939],.041,.017);
      cyl(brass,x+.5*pitch,h+.323,.972,.021,.023,'z',8);
    }
  }
  box(red,gate,1.566,.949,.089,2.068,.109,.011);
  for(const h of [1.259,1.702]){
    box(ox,gate,h,.95,.105,.123,.126,.01);
    cyl(bronze,gate,h,1.019,.047,.024,'z',12);
    cyl(brass,gate,h,1.073,.026,.099);
  }
  cyl(brass,gate,1.484,1.117,.026,.486,'y',16);
  // Operator's reversing lever on the opposite jamb.
  box(well,-1.069,1.36,.974,.19,.435,.082,.012);
  box(bronze,-1.069,1.36,1.022,.159,.401,.032,.008);
  box(green,-1.069,1.36,1.044,.127,.354,.02,.005);
  cyl(brass,-1.069,1.315,1.074,.063,.049);
  bar(steel,[-1.069,1.315,1.103],[-.977,1.451,1.138],.029,.031,.006);
  cyl(red,-.977,1.451,1.15,.037,.057,'z',12);

  // Paired overhead beams carry two return wheels and flanged bearings.
  const R=.393, cy=3.839;
  for(const t of sides){
    box(green,.119,3.597,t*.273,3.258,.193,.111,.009);
    for(const y of [3.517,3.674])box(jade,.119,y,t*.273,3.294,.04,.168,.005);
    box(yellow,.119,3.61,t*.332,3.184,.016,.008);
    for(const x of [-1.414,-1.275,-.465,.245,.533,1.046,1.301,1.625])
      cyl(nuts,x,3.571,t*.336,.023,.021,'z',7);
    box(well,-.812,3.59,0,.148,.141,.525);
  }
  for(const x of [R,1.205]){
    for(let i=0;i<8;i++){
      const a=pi*i/4;
      box(red,x+.206*Math.cos(a),cy+.206*Math.sin(a),0,.305,.062,.131,.01,[0,0,a]);
    }
    for(const t of sides){
      ring(ox,x,cy,t*.052,.355,.047,'z',36,6);
      ring(red,x,cy,t*.093,.372,.026,'z',36,6);
      const z=t*.273;
      plate(green,x,cy,z,[[-.208,-.159],[.208,-.159],[.107,.039],[.068,.081],[-.068,.081],[-.107,.039]],.084,.007);
      box(well,x,3.705,z,.423,.036,.15,.005);
      cyl(ox,x,cy,t*.33,.084,.079,'z',18);
      cyl(brass,x,cy,t*.373,.061,.034,'z',14);
      cyl(steel,x,cy,t*.4,.034,.042,'z',6);
    }
    cyl(ox,x,cy,0,.132,.184,'z',20);
    cyl(bronze,x,cy,0,.099,.249,'z',20);
    cyl(steel,x,cy,0,.061,.616);
  }

  // Two uninterrupted suspension ropes, each tangent to both wheels.
  const cx=1.598;
  for(const s of sides) {
    const z=s*.061;
    cyl(rope,0,(3.218+cy)/2,z,.019,cy-3.218,'y',8);
    cyl(rope,cx,(2.733+cy)/2,z,.019,cy-2.733,'y',8);
    cyl(rope,(R+1.205)/2,cy+R,z,.019,1.205-R,'x',8);
    for(const [x,angle] of [[R,pi/2],[1.205,0]]) {
      const turn=new T.TorusGeometry(R,.019,6,12,pi/2);
      turn.rotateZ(angle);
      part(turn,rope,x,cy,z);
    }
    box(green,cx,1.775,.29*s,.074,3.442,.059,.006);
    box(steel,cx,1.772,.251*s,.032,3.41,.031);
    box(well,cx,.04,.29*s,.243,.08,.183,.009);
    cyl(brass,cx,2.732,z,.039,.162,'y',12);
  }
  for(let i=0;i<8;i++){
    timber(i%2?well:guard,[cx,1.942+i*.087,0],.218,.082,.488);
  }
  for(const y of [1.864,2.637]){
    box(ox,cx,y,0,.261,.104,.531,.011);
    for(const t of sides)cyl(nuts,cx+t*.135,y,0,.024,.022,'x',6);
  }
  for(const t of sides)box(bronze,cx+.112,2.247,t*.15,.021,.762,.039);
  return finish();
}
