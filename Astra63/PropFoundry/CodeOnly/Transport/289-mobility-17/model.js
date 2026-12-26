import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Short-wheelbase overtype steam lorry, with hinged oak dropsides.
export const view=[.76,.415,1];

export function createProp(){
  const PI=Math.PI, tau=2*PI, sin=Math.sin, cos=Math.cos;
  const V=p=>new THREE.Vector3(...p), X=[1,0,0], Y=[0,1,0], Z=[0,0,1];
  const batches=new Map();
  function finish(){
    const root=new THREE.Group();
    for(const [m,parts] of batches){
      const mesh=new THREE.Mesh(mergeGeometries(parts,false),m);
      mesh.name=m.name;
      root.add(mesh);
    }
    root.updateMatrixWorld();
    const b=new THREE.Box3().setFromObject(root,true);
    for(const o of root.children) o.geometry.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);
    return root;
  }
  const mat=(name,color,metalness=.35,roughness=.44)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  function put(m,g,p=[0,0,0],r){
    if(r) g.applyQuaternion(r.isQuaternion?r:new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)));
    g.translate(...p);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  const align=(from,to)=>new THREE.Quaternion().setFromUnitVectors(V(from),V(to).normalize());
  const box=(m,p,d,b=0,r)=>put(m,b?new RoundedBoxGeometry(...d,1,b):new THREE.BoxGeometry(...d),p,r);
  const cyl=(m,p,a,R,h,n=18,t=R)=>put(m,new THREE.CylinderGeometry(t,R,h,n),p,align(Y,a));
  const tor=(m,p,a,R,t,n=28,k=6)=>put(m,new THREE.TorusGeometry(R,t,k,n),p,align(Z,a));
  const ball=(m,p,d,n=12,k=8)=>put(m,new THREE.SphereGeometry(1,n,k).scale(...d),p);
  const mid=(p,q)=>p.map((v,i)=>(v+q[i])/2);
  const delta=(p,q)=>V(q).sub(V(p));
  function rod(m,p,q,R,n=10,T=R){
    const d=delta(p,q);
    cyl(m,mid(p,q),d.toArray(),R,d.length(),n,T);
  }
  function bar(m,p,q,w,t,b=0){
    const d=delta(p,q);
    box(m,mid(p,q),[d.length(),w,t],b,align(X,d.toArray()));
  }
  function pipe(m,P,r,n=7,k=18){
    const curve=new THREE.CatmullRomCurve3(P.map(V));
    put(m,new THREE.TubeGeometry(curve,k,r,n,false));
  }
  // Cross sections are written as [axial distance, radius].
  function turn(m,p,a,section,n=32){
    put(m,new THREE.LatheGeometry(section.map(([h,r])=>new THREE.Vector2(r,h)),n),p,align(Y,a));
  }
  function rim(m,p,a,R,i,h,b=.008,n=40){
    const w=h/2;
    turn(m,p,a,[[-w,i+b],[-w,R-b],[-w+b,R],[w-b,R],[w,R-b],[w,i+b],[w-b,i],[-w+b,i],[-w,i+b]],n);
  }
  function plate(m,pts,thick,p,rot,b=0){
    const shape=new THREE.Shape(pts.map(v=>new THREE.Vector2(...v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1});
    put(m,g.translate(0,0,-thick/2),p,rot);
  }

  const blue=mat('Prussian blue coach paint',0x184661,.37,.36);
  const cyan=mat('Lake blue edge enamel',0x2b6881,.4,.37);
  const navy=mat('Dark blue chassis',0x192f40,.47,.4);
  const ivory=mat('Coach lining',0xf0ca84,.26,.41);
  const red=mat('Indian red wheel paint',0x9c3828,.31,.4);
  const bright=mat('Vermilion trim',0xd05231,.34,.42);
  const brass=mat('Lamp brass',0xe6a747,.7,.31);
  const copper=mat('Copper pipework',0xb66534,.62,.38);
  const steel=mat('Ground steel',0x899799,.71,.35);
  const iron=mat('Blue black iron',0x333b43,.53,.47);
  const rubber=mat('Solid rubber tyres',0x23242a,.03,.81);
  const dark=mat('Carbonized flue',0x101722,.15,.75);
  const roof=mat('Tarred cab roof',0x2b3944,.1,.65);
  const seat=mat('Ox leather seat',0x603321,.04,.58);
  const oak=mat('Weathered oak',0xa45b2b,.08,.6);
  const honey=mat('Oiled oak',0xc47b3e,.08,.57);
  const end=mat('End grain and knots',0x784122,.08,.69);
  const lamp=mat('Lamp reflectors',0xffe1a0,.29,.27);
  const ruby=mat('Ruby stop lamp',0xba2921,.19,.26);
  const pane=mat('Old window glass',0x89b3b7,.19,.17);
  pane.transparent=true; pane.opacity=.24; pane.depthWrite=false;
  const radial=(x,y,z,r,a)=>[x-r*sin(a),y+r*cos(a),z];
  function wheel(front,s){
    const x=front?2.118:-1.832,R=front?.502:.61,z=(front?.92:.884)*s;
    const p=[x,R,z],w=front?.201:.368;
    if(front)rim(rubber,p,Z,R,R-.081,w,.026,40);
    else for(const o of [-.097,.097])rim(rubber,[x,R,z+o],Z,R,R-.081,.17,.023,40);
    rim(iron,p,Z,R-.072,R-.112,w-.016,.008,40);
    rim(red,p,Z,R-.104,R-.161,w-.054,.009,36);
    tor(ivory,[x,R,z+s*(w/2-.022)],Z,R-.137,.008,36,5);
    const h=front?.118:.156;
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      plate(red,[[-.071,h*.64],[-.042,h*1.34],[-.025,R-.203],[-.052,R-.148],[.052,R-.148],[.025,R-.203],[.042,h*1.34],[.071,h*.64]],.093,p,[0,0,a],.005);
      cyl(steel,radial(x,R,z+s*(w/2-.014),R-.136,a),Z,.014,.019,6);
    }
    cyl(red,p,Z,h,w+.036,20);
    cyl(bright,[x,R,z+s*(w/2+.023)],Z,h*1.02,.054,20);
    for(let j=0;j<6;j++)cyl(brass,radial(x,R,z+s*(w/2+.06),h*.78,j*PI/3),Z,.015,.026,6);
    cyl(navy,[x,R,z+s*(w/2+.072)],Z,h*.583,.076,18);
    cyl(brass,[x,R,z+s*(w/2+.114)],Z,h*.425,.042,8);
  }
  for(const s of [-1,1]){wheel(false,s);wheel(true,s)}
  // Channel chassis, springs, chain case and axle boxes.
  for(const s of [-1,1]){
    const z=s*.562;
    box(navy,[-.044,.872,z],[5.764,.259,.187],.023);
    for(const y of [.77,.978])box(blue,[-.041,y,z],[5.749,.045,.206],.008);
    for(const x of [-2.712,-2.48,-1.021,-.248,.036,.418,1.062,1.39,2.543,2.724])cyl(steel,[x,.88,z+s*.104],Z,.022,.025,6);
    for(const [x,y] of [[-1.832,.61],[2.118,.502]]){
      for(let j=0;j<4;j++){
        const len=.626-.108*j;
        for(const sign of [-1,1])bar(iron,[x,y+.069+j*.028,z],[x+len*sign,y+.235+j*.009,z],.026,.106);
      }
      box(blue,[x,y+.09,z],[.15,.234,.158],.017);
      for(const sign of [-1,1])cyl(steel,[x+sign*.62,y+.23,z],Z,.043,.151,8);
    }
    const chain=[[-1.866,.375],[-2.016,.437],[-2.082,.596],[-2.016,.759],[-1.862,.844],[-.356,.935],[-.214,.84],[-.233,.667],[-.352,.578]];
    plate(iron,chain,.082,[0,0,z+s*.106],null,.019);
    for(const [x,y,r] of [[-1.832,.61,.197],[-.36,.758,.119]])cyl(blue,[x,y,z+s*.15],Z,r,.043);
    rod(steel,[-1.842,.418,z+s*.161],[-.355,.615,z+s*.161],.018,7);
  }
  for(const [x,y] of [[-1.832,.611],[2.118,.503]])cyl(iron,[x,y,0],Z,.091,1.875);
  for(const x of [-2.807,-1.776,-.72,.271,1.529,2.592])box(navy,[x,.865,0],[.162,.207,1.295],.014);
  box(iron,[-1.817,.641,0],[.488,.395,.627],.142);
  box(iron,[2.118,.547,0],[.195,.168,1.635],.024);
  box(blue,[-.679,.823,0],[1.005,.627,1.476],.096);
  for(const s of [-1,1]){
    box(cyan,[-.666,.822,s*.744],[.888,.424,.045],.021);
    box(blue,[-.666,.822,s*.771],[.766,.319,.024],.011);
    for(const x of [-1.006,-.327]){
      box(navy,[x,.813,.765*s],[.062,.551,.052],.012);
      for(const y of [.632,.958])cyl(brass,[x,y,.8*s],Z,.022,.024,6);
    }
    cyl(brass,[-.674,.659,s*.805],Z,.053,.072,8);
  }
  // Full plank load bed on cross bearers, reinforced tailboard and hinges.
  for(const x of [-2.863,-2.19,-1.343,-.657,.119])box(iron,[x,1.147,0],[.135,.18,2.104],.018);
  for(const s of [-1,1])box(navy,[-1.387,1.088,s*.518],[3.143,.21,.188],.018);
  for(let j=0;j<11;j++)box([oak,honey,oak,end,honey][j%5],[-1.381,1.291,.182*(j-5)],[3.113,.118,.175],.01);
  for(const s of [-1,1]){
    const z=1.038*s;
    box(blue,[-1.391,1.279,z],[3.249,.166,.116],.018);
    box(ivory,[-1.385,1.312,z+s*.061],[3.164,.018,.012]);
    for(let j=0;j<3;j++){
      const y=1.449+.184*j;
      box(j===1?oak:honey,[-1.391,y,z],[3.091,.174,.085],.012);
      // Slight interrupted checks in the grain along each long board.
      for(let k=0;k<3;k++){
        const x=-2.684+.954*k+.136*cos(5*k+j);
        box(j===1?end:oak,[x+.14,y+.039*sin(6*j-k),z+s*.044],[.312+.123*cos(j+k),.009,.006],0,[0,0,.024*sin(3*j+k)]);
      }
    }
    box(blue,[-1.391,1.942,z],[3.247,.073,.116],.014);
    box(cyan,[-1.391,1.974,z],[3.251,.021,.122],.005);
    for(const x of [-2.937,-2.164,-1.391,-.618,.155]){
      box(blue,[x,1.626,z+s*.056],[.084,.659,.041],.012);
      for(const y of [1.423,1.636,1.839])cyl(steel,[x,y,z+s*.087],Z,.02,.024,6);
      box(iron,[x,1.27,z+s*.067],[.096,.146,.05],.009);
      cyl(steel,[x,1.366,z+s*.089],X,.037,.176,10);
      for(const e of [-1,1])cyl(iron,[x+e*.052,1.366,z+s*.089],X,.041,.042,10);
    }
    for(const x of [-2.901,.122]){
      box(iron,[x,1.891,z+s*.098],[.193,.066,.059],.012);
      cyl(brass,[x,1.89,z+s*.142],Z,.027,.038,6);
      rod(steel,[x,1.879,z+s*.142],[x+.075*(x<0?1:-1),1.726,z+s*.138],.017,8);
    }
  }
  for(const [x,d] of [[-2.971,-1],[.191,1]]){
    for(let i=0;i<3;i++)box(i===2?honey:oak,[x,1.449+.184*i,0],[.082,.174,2.042],.01);
    box(blue,[x,1.941,0],[.109,.072,2.094],.012);
    box(blue,[x,1.282,0],[.119,.166,2.139],.012);
    for(const z of [-.981,-.573,.573,.981]){
      box(blue,[x+.061*d,1.618,z],[.052,.683,.118],.012);
      for(const y of [1.439,1.811])cyl(steel,[x+.097*d,y,z],X,.024,.028,6);
      cyl(iron,[x+.091*d,1.357,z],Z,.044,.199,10);
    }
  }
  box(navy,[-2.949,.912,0],[.164,.216,1.93],.019);
  for(const s of [-1,1]){
    cyl(brass,[-3.053,.924,s*.765],X,.092,.088,16);
    cyl(ruby,[-3.107,.924,s*.765],X,.072,.039,16);
  }
  box(iron,[-3.069,.826,0],[.212,.147,.211],.034);
  rim(steel,[-3.202,.812,0],Y,.122,.075,.083,.009,20);
  // Oak cab with radiused side openings and raised door panels.
  box(navy,[.981,1.02,0],[1.411,.178,1.927],.042);
  for(let j=0;j<7;j++)box(oak,[.962,1.128,(j-3)*.256],[1.309,.065,.237],.008);
  box(blue,[.329,1.57,0],[.115,.966,1.886],.012);
  box(blue,[.329,2.651,0],[.115,.388,1.886],.012);
  for(const s of [-1,1]){
    box(blue,[.329,2.255,.74*s],[.115,.429,.406],.01);
    box(cyan,[.265,2.255,.565*s],[.047,.515,.067],.01);
    box(cyan,[.265,2.255+.233*s,0],[.047,.057,1.13],.01);
  }
  box(pane,[.306,2.255,0],[.021,.434,1.103]);
  box(blue,[1.611,1.539,0],[.178,.923,1.943],.056);
  box(ivory,[1.694,1.947,0],[.06,.059,1.839],.012);
  box(blue,[1.635,2.364,0],[.109,.83,.094],.019);
  for(const s of [-1,1]){
    const z=s*.915;
    box(blue,[.989,1.414,z],[1.387,.697,.115],.031);
    box(navy,[.909,1.431,z+s*.064],[.91,.617,.028],.013);
    box(blue,[.907,1.437,z+s*.083],[.879,.584,.031],.013);
    box(cyan,[.906,1.421,z+s*.103],[.749,.42,.027],.012);
    box(ivory,[.906,1.421,z+s*.121],[.702,.376,.012],.005);
    box(blue,[.906,1.421,z+s*.129],[.665,.34,.012],.005);
    box(blue,[.991,1.732,z],[1.406,.098,.158],.021);
    box(ivory,[.99,1.746,z+s*.08],[1.311,.021,.013]);
    for(const x of [.388,1.567]){
      box(blue,[x,2.22,z],[.163,1.027,.126],.018);
      box(cyan,[x,2.243,z+s*.069],[.078,.984,.023],.01);
    }
    const arch=[[.348,2.416],[.348,2.806],[1.631,2.806],[1.631,2.416],[1.488,2.416],[1.416,2.551],[1.303,2.609],[.671,2.609],[.552,2.551],[.47,2.416]];
    plate(blue,arch,.151,[0,0,z],null,.011);
    pipe(ivory,[[.471,1.777,z+s*.077],[.471,2.412,z+s*.077],[.553,2.551,z+s*.077],[.677,2.607,z+s*.077],[1.3,2.607,z+s*.077],[1.418,2.55,z+s*.077],[1.485,2.412,z+s*.077],[1.485,1.778,z+s*.077]],.015,6,26);
    box(pane,[1.627,2.307,s*.462],[.022,.693,.807]);
    box(blue,[1.643,2.674,s*.459],[.128,.102,.907],.017);
    for(const y of [1.263,1.608])cyl(brass,[.465,y,z+s*.095],Y,.026,.125,10);
    cyl(brass,[1.246,1.653,z+s*.118],Z,.029,.082,10);
    bar(brass,[1.246,1.653,z+s*.153],[1.11,1.634,z+s*.153],.032,.033,.009);
    pipe(brass,[[.359,1.416,z],[.359,1.435,z+s*.158],[.359,1.54,z+s*.18],[.359,2.038,z+s*.18],[.359,2.118,z+s*.14],[.359,2.138,z]],.022,8,16);
    for(const x of [.529,1.19])bar(iron,[x,.966,z*.651],[x,.605,z*1.105],.063,.082);
    box(iron,[.869,.618,z*1.11],[1.001,.091,.377],.021);
    for(const d of [-1,0,1])box(steel,[.865,.669,z*1.109+.094*d],[.895,.019,.028]);
  }
  // Rolled metal roof over a painted bead.
  const arch=[];
  for(let i=0;i<=16;i++){const z=-1.113+i*2.226/16;arch.push([z,2.922-.092*z*z])}
  for(const [material,offset,t,l] of [[blue,-.093,.08,1.524],[ivory,-.07,.034,1.693],[roof,0,.084,1.827]]){
    const pts=arch.map(([z,y])=>[z,y+offset]);
    plate(material,pts.concat([...pts].reverse().map(([z,y])=>[z,y-t])),l,[.973,0,0],[0,-PI/2,0],.009);
  }
  for(const x of [.124,.954,1.82])pipe(iron,arch.map(([z,y])=>[x,y+.009,z]),.014,6,16);
  // Driving controls.
  box(end,[.584,1.237,0],[.392,.227,1.636],.032);
  box(seat,[.604,1.391,0],[.466,.152,1.63],.072);
  box(seat,[.426,1.6,0],[.116,.421,1.615],.049,[0,0,.071]);
  const p=[1.119,1.934,.466];
  rod(steel,[1.544,1.069,.466],p,.033);
  tor(oak,p,[-.44,.9,0],.217,.022,24);
  for(let j=0;j<3;j++)rod(brass,p,[1.119+.195*cos(j*tau/3),1.934+.095*cos(j*tau/3),.466+.217*sin(j*tau/3)],.013,7);
  for(const s of [-1,1]){
    cyl(brass,[1.506,1.794,.286*s],X,.091,.121,14);
    cyl(lamp,[1.442,1.794,.286*s],X,.071,.018,14);
    rod(iron,[1.066,1.148,.129*s],[.946,1.668,.129*s],.021);
    ball(oak,[.946,1.668,.129*s],[.045,.055,.045],10,6);
  }
  // Horizontal overtype boiler and bolted smokebox door.
  const B=1.478;
  cyl(blue,[2.056,B,0],X,.451,.941,40);
  cyl(iron,[2.631,B,0],X,.463,.474,40);
  for(const x of [1.791,2.208,2.398]){
    cyl(navy,[x,B,0],X,.469,.105,36);
    cyl(brass,[x,B,0],X,.474,.048,36);
  }
  cyl(navy,[2.864,B,0],X,.485,.102,36);
  tor(steel,[2.921,B,0],X,.411,.023,32);
  ball(iron,[2.927,B,0],[.099,.376,.376],24,12);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    cyl(steel,[2.923,B+.452*sin(a),.452*cos(a)],X,.022,.032,6);
  }
  for(const e of [-1,1]){
    box(navy,[2.998,B+e*.168,-.243],[.083,.06,.282],.013);
    cyl(steel,[2.984,B+e*.168,-.382],Y,.032,.125,10);
    cyl(brass,[3.048,B+e*.168,-.129],X,.019,.024,6);
    box(navy,[2.997,B+e*.096,.377],[.115,.054,.118],.015);
  }
  cyl(brass,[3.042,B,0],X,.062,.139,8);
  tor(brass,[3.109,B,0],X,.137,.021,20);
  for(let i=0;i<3;i++)rod(brass,[3.102,B,0],[3.109,B+.14*cos(i*tau/3),.14*sin(i*tau/3)],.014,7);
  box(navy,[2.85,.914,0],[.219,.186,1.911],.034);
  box(red,[2.966,.914,0],[.048,.137,1.815],.012);
  for(const s of [-1,1])for(const z of [.428,.798])cyl(steel,[3.007,.914,z*s],X,.031,.04,6);
  // Flared rim, spark-arrester base and cylinder covers.
  turn(iron,[2.577,B,0],Y,[[.38,.224],[.487,.234],[.509,.213],[.54,.161],[.613,.137],[1.301,.164],[1.378,.211],[1.461,.218],[1.461,.15],[1.33,.125],[1.09,.111]],28);
  for(const y of [2.064,2.773])cyl(brass,[2.577,y,0],Y,y>2.2?.172:.146,.035,24);
  rim(brass,[2.577,2.919,0],Y,.232,.145,.082,.01,28);
  cyl(dark,[2.577,2.69,0],Y,.134,.03);
  box(navy,[1.979,1.914,0],[.538,.142,.594],.052);
  box(blue,[1.979,2.007,0],[.452,.149,.518],.042);
  box(brass,[1.979,2.091,0],[.502,.046,.534],.012);
  for(const s of [-1,1]){
    cyl(brass,[1.726,1.569,s*.741],X,.059,.082,10);
    pipe(copper,[[1.735,1.569,s*.741],[1.807,1.569,s*.741],[1.932,1.571,s*.539],[2.176,1.575,s*.51],[2.499,1.575,s*.52],[2.56,1.646,s*.378]],.026);
    pipe(copper,[[1.94,2.017,s*.224],[2.074,1.984,s*.395],[2.304,1.874,s*.394],[2.436,1.747,s*.328]],.034);
    // Curved pressed guards and kerosene lamps.
    const profile=[[1.431,.705],[1.516,1.014],[1.678,1.143],[1.932,1.209],[2.356,1.209],[2.557,1.136],[2.717,.961]];
    plate(blue,profile.concat([...profile].reverse().map(([x,y])=>[x,y-.066])),.409,[0,0,s*.889],null,.013);
    pipe(cyan,profile.map(([x,y])=>[x,y-.017,s*1.094]),.019,6,17);
    for(const x of [1.786,2.518])bar(iron,[x,.895,s*.612],[x,1.114,s*.951],.071,.072);
    const z=s*.744;
    rod(iron,[2.574,.944,z],[2.682,1.378,z],.051);
    cyl(navy,[2.68,1.451,z],X,.163,.235,20);
    cyl(brass,[2.801,1.451,z],X,.176,.073,24);
    cyl(lamp,[2.849,1.451,z],X,.144,.031,24);
    tor(brass,[2.868,1.451,z],X,.148,.019,24);
    cyl(brass,[2.667,1.623,z],Y,.072,.054,12);
    cyl(iron,[2.667,1.661,z],Y,.084,.028,14);
  }
  return finish();
}
