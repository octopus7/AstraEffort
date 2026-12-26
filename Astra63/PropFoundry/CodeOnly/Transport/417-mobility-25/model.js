import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Portable belt-power engine on a four-wheel limber with a hinged chimney.
export const view=[.613,.318,1];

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

  const petrol=mat('Peacock green machine enamel',0x1c6261,.38,.38);
  const green=mat('Light green edge paint',0x38817a,.31,.42);
  const deep=mat('Deep teal castings',0x163c40,.47,.44);
  const red=mat('Oxide red flywheel',0xab3624,.32,.42);
  const amber=mat('Vermilion turned edge',0xe05d38,.31,.4);
  const brass=mat('Burnished brass',0xe1a345,.71,.32);
  const gold=mat('Pale brass edge',0xf6ce79,.49,.31);
  const copper=mat('Annealed pipework',0xc07040,.63,.39);
  const steel=mat('Machined steel',0x9ca8ac,.72,.31);
  const iron=mat('Weathered cast iron',0x3b454c,.56,.49);
  const shoe=mat('Scuffed iron band',0x656866,.58,.54);
  const black=mat('Black oxide',0x252e36,.39,.52);
  const soot=mat('Coal dust',0x141e24,.18,.81);
  const azure=mat('Blue sight glass',0x70959a,.29,.29);
  const cream=mat('Ivory pressure dial',0xffe8b6,.13,.35);
  const oak=mat('Varnished oak battens',0xb46731,.08,.57);
  const walnut=mat('Chestnut lagging',0x914821,.07,.6);
  const honey=mat('Ash sapwood',0xc77e41,.08,.56);
  const radial=(x,y,z,r,a)=>[x-r*sin(a),y+r*cos(a),z];

  // Narrow unpowered wheels. No drive linkage to the flywheel.
  for(const s of [-1,1]){
    for(const [x,y,z] of [[-1.267,.546,s*.814],[1.216,.448,s*.762]]){
      const c=[x,y,z];
      rim(shoe,c,Z,y,y-.035,.134,.007,36);
      rim(petrol,c,Z,y-.033,y-.099,.108,.009,36);
      tor(gold,[x,y,z+.058*s],Z,y-.061,.007,32,5);
      for(let j=0;j<10;j++){
        const a=(j+.279)*PI/5;
        const r=y-.083;
        rod(green,radial(x,y,z,.064,a),radial(x,y,z,r,a),.037,8,.021);
        box(petrol,radial(x,y,z,r-.012,a),[.067,.051,.066],0,[0,0,a]);
        cyl(iron,radial(x,y,z+.058*s,y-.069,a),Z,.013,.019,6);
      }
      cyl(deep,c,Z,.101,.207,18);
      cyl(petrol,[x,y,z+.079*s],Z,.121,.059,18);
      cyl(brass,[x,y,z+.119*s],Z,.075,.04,14);
      cyl(steel,[x,y,z+.153*s],Z,.042,.049,6);
    }
    box(deep,[-.176,.676,s*.449],[2.824,.161,.129],.019);
    box(green,[-.171,.692,s*.511],[2.807,.028,.028],.004);
    for(const x of [-1.31,-.694,.256,.798,1.064])cyl(shoe,[x,.658,s*.522],Z,.018,.031,6);
    box(black,[-1.267,.566,s*.499],[.252,.172,.169],.026);
    for(const x of [-1.341,-1.193])cyl(steel,[x,.556,s*.594],Z,.022,.037,6);
    bar(iron,[-1.256,.507,s*.439],[.554,.569,s*.268],.076,.046);
  }
  cyl(iron,[-1.267,.546,0],Z,.075,1.697);
  cyl(steel,[1.216,.448,0],Z,.061,1.531);
  box(deep,[1.216,.448,0],[.16,.14,1.423],.02);
  cyl(iron,[1.216,.565,0],Y,.268,.126,24);
  cyl(brass,[1.216,.549,0],Y,.276,.028,24);
  box(petrol,[1.235,.676,0],[.716,.16,.856],.033);
  // Clevis-mounted A-frame and forged eye.
  for(const s of [-1,1]){
    bar(iron,[1.219,.427,s*.521],[2.197,.457,s*.054],.086,.089,.01);
    box(petrol,[1.287,.45,s*.492],[.197,.195,.108],.027);
    cyl(brass,[1.279,.447,s*.559],Z,.049,.049,8);
  }
  box(deep,[2.125,.458,0],[.283,.104,.194],.016);
  rim(shoe,[2.304,.458,0],Y,.132,.073,.083,.01,20);
  for(const x of [2.043,2.17])cyl(steel,[x,.521,0],Y,.031,.044,6);
  // Stave-clad boiler, with iron underjacket and individual retaining hoops.
  const B=1.177;
  cyl(black,[-.034,B,0],X,.491,2.248,40);
  for(let j=0;j<24;j++){
    const a=j*tau/24;
    box([oak,walnut,oak,honey,oak,walnut][j%6],[-.043,B+.491*cos(a),.491*sin(a)],[2.22,.041,.127],0,[a,0,0]);
  }
  for(const x of [-1.048,-.421,.283,.947]){
    cyl(iron,[x,B,0],X,.53,.08,40);
    cyl(brass,[x,B,0],X,.536,.042,40);
    for(const s of [-1,1]){
      box(iron,[x,B-.093,s*.527],[.089,.135,.028],.009);
      cyl(brass,[x,B-.093,s*.549],Z,.024,.028,6);
    }
  }
  box(deep,[-1.435,.88,0],[.724,.824,1.028],.109);
  box(petrol,[-1.428,1.302,0],[.77,.828,1.053],.121);
  box(green,[-1.428,1.667,0],[.852,.102,1.084],.034);
  box(black,[-1.442,.537,0],[.782,.151,.986],.035);
  box(iron,[-1.791,.976,0],[.089,.741,.937],.036);
  box(black,[-1.829,.874,0],[.073,.42,.729],.032);
  box(iron,[-1.894,.915,0],[.085,.291,.589],.032);
  for(let i=0;i<6;i++)box(soot,[-1.942,.912,(i-2.5)*.083],[.016,.179,.036],.007,[0,0,0]);
  for(const y of [.789,1.069]){
    box(black,[-1.936,y,0],[.062,.047,.73],.013);
    cyl(steel,[-1.961,y,.352],Y,.033,.128,10);
    cyl(brass,[-1.982,y,-.253],X,.026,.045,6);
  }
  rod(black,[-1.941,1.051,-.308],[-2.048,1.181,-.362],.023);
  cyl(walnut,[-2.034,1.16,-.36],[-.71,.71,0],.034,.133,12);
  // Rear pressure instruments, water gauge and fire-door controls.
  cyl(black,[-1.821,1.461,0],X,.16,.14,24);
  cyl(brass,[-1.896,1.461,0],X,.15,.054,24);
  cyl(cream,[-1.932,1.461,0],X,.122,.034,24);
  for(let j=-4;j<=4;j++){
    const a=j*.523;
    rod(iron,[-1.949,1.461+.084*cos(a),.084*sin(a)],[-1.949,1.461+.104*cos(a),.104*sin(a)],.006,5);
  }
  rod(black,[-1.968,1.431,-.013],[-1.968,1.531,.058],.008,6);
  cyl(brass,[-1.963,1.461,0],X,.017,.043,8);
  for(const s of [-1,1]){
    cyl(azure,[-1.886,1.453,s*.347],Y,.029,.357,10);
    for(const y of [1.284,1.619]){
      cyl(brass,[-1.89,y,s*.347],Y,.055,.075,10);
      cyl(copper,[-1.841,y,s*.347],X,.039,.149,10);
    }
    box(green,[-1.412,1.309,s*.529],[.628,.427,.037],.018);
    box(deep,[-1.412,1.309,s*.551],[.543,.343,.022],.011);
    box(petrol,[-1.412,1.309,s*.566],[.48,.282,.019],.008);
    for(const x of [-1.683,-1.148])for(const y of [1.146,1.477])cyl(brass,[x,y,s*.572],Z,.02,.027,6);
  }
  // Smokebox, hinges and central latch.
  cyl(iron,[1.35,B,0],X,.518,.749,40);
  cyl(deep,[1.693,B,0],X,.542,.103,40);
  cyl(black,[1.761,B,0],X,.483,.088,40);
  tor(shoe,[1.809,B,0],X,.425,.022,36);
  cyl(iron,[1.811,B,0],X,.382,.061,36);
  tor(black,[1.845,B,0],X,.348,.013,36);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    cyl(steel,[1.759,B+.502*cos(a),.502*sin(a)],X,.022,.044,6);
  }
  for(const t of [-1,1]){
    box(black,[1.852,B+.138*t,-.216],[.057,.053,.506],.009);
    cyl(steel,[1.851,B+.138*t,-.425],Y,.033,.129,12);
    cyl(brass,[1.884,B+.138*t,-.094],X,.019,.028,6);
  }
  cyl(black,[1.857,B,0],X,.099,.11,18);
  cyl(brass,[1.93,B,0],X,.063,.08,8);
  rod(steel,[1.948,B-.122,-.096],[1.948,B+.122,.096],.023,8);
  // Stack hinge opens backwards for travel. Wire stays brace the tall upper tube.
  const K=1.378;
  turn(black,[K,B,0],Y,[[.45,.248],[.557,.255],[.58,.195],[.613,.157],[.744,.157]],28);
  for(const y of [1.889,1.949])cyl(iron,[K,y,0],Y,.201,.049,24);
  cyl(brass,[K,1.916,0],Y,.205,.019,24);
  cyl(steel,[1.188,1.918,0],Z,.058,.307,12);
  for(const s of [-1,1])cyl(brass,[1.188,1.918,s*.16],Z,.047,.055,8);
  turn(black,[K,1.953,0],Y,[[0,.142],[.076,.136],[.968,.126],[1.126,.227],[1.171,.23],[1.171,.183],[1.112,.18],[.986,.102],[.875,.1]],28);
  cyl(soot,[K,2.953,0],Y,.116,.014);
  turn(brass,[K,3.073,0],Y,[[-.054,.203],[-.02,.228],[.016,.239],[.074,.239],[.086,.231],[.086,.181]],28);
  for(const y of [1.999,2.845])cyl(shoe,[K,y,0],Y,.158,.048,24);
  cyl(brass,[K,2.844,0],Y,.161,.021,24);
  for(const s of [-1,1]){
    rod(shoe,[K,2.843,s*.151],[.587,1.665,s*.375],.012,7);
    box(iron,[.586,1.66,s*.375],[.117,.086,.09],.013);
    cyl(brass,[K,2.841,s*.164],Z,.028,.041,8);
  }
  // Cast engine bed, valve chest, connecting rod and keyed crank.
  box(deep,[-.514,1.71,0],[2.371,.13,.782],.047);
  box(petrol,[-.518,1.776,0],[2.341,.068,.761],.023);
  cyl(petrol,[-1.198,1.997,0],X,.251,.851,28);
  for(const x of [-1.576,-.824]){
    cyl(deep,[x,1.997,0],X,.273,.087,28);
    cyl(brass,[x,1.997,0],X,.275,.03,28);
    for(let k=0;k<8;k++)cyl(steel,[x+(x>-1?.052:-.052),1.997+.212*cos(k*PI/4),.212*sin(k*PI/4)],X,.019,.04,6);
  }
  box(green,[-1.194,2.169,.142],[.557,.187,.333],.027);
  box(brass,[-1.194,2.271,.144],[.592,.047,.362],.013);
  for(const x of [-1.43,-.975])for(const z of [0,.283])cyl(steel,[x,2.307,z],Y,.018,.031,6);
  const C=.232,D=2.013;
  for(const s of [-1,1]){
    box(petrol,[C,1.924,s*.328],[.325,.284,.233],.057);
    cyl(deep,[C,D,s*.333],Z,.154,.288,20);
    cyl(brass,[C,D,s*.382],Z,.139,.191,20);
    box(iron,[-.589,2.017,s*.163],[.408,.074,.051],.01);
    bar(red,[C,D,s*.165],[.087,2.159,s*.165],.113,.062,.014);
    cyl(iron,[.087,2.159,s*.165],Z,.074,.104,14);
  }
  cyl(steel,[C,D,0],Z,.069,1.888);
  cyl(steel,[-.594,1.997,0],X,.05,.521);
  box(iron,[-.421,1.997,0],[.191,.184,.273],.022);
  bar(steel,[-.426,1.997,0],[.087,2.159,0],.081,.114,.012);
  for(const [x,y] of [[-.426,1.997],[.087,2.159]])cyl(brass,[x,y,0],Z,.067,.318,14);
  // Six curved cast spokes and a machined flat belt rim.
  const f=[C,D,.739];
  rim(red,f,Z,.79,.676,.211,.013,52);
  rim(steel,f,Z,.809,.782,.189,.009,52);
  for(const z of [.631,.847])tor(gold,[C,D,z],Z,.744,.009,44,5);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    plate(red,[[-.082,.115],[-.057,.229],[-.009,.37],[.073,.51],[.123,.604],[.104,.69],[.241,.65],[.186,.548],[.11,.421],[.057,.297],[.052,.201],[.095,.092]],.093,f,[0,0,a],.011);
    cyl(amber,radial(C,D,.837,.722,a-.235),Z,.028,.035,8);
  }
  cyl(red,f,Z,.166,.284,24);
  tor(amber,[C,D,.883],Z,.142,.018,24);
  cyl(black,[C,D,.899],Z,.097,.057);
  cyl(brass,[C,D,.943],Z,.077,.054,8);
  cyl(steel,[C,D,.986],Z,.046,.042,8);
  rim(steel,[C,D,-.751],Z,.394,.343,.422,.01,36);
  for(let i=0;i<5;i++)bar(deep,[C,D,-.831],radial(C,D,-.831,.367,i*tau/5),.076,.082,.012);
  cyl(deep,[C,D,-.804],Z,.126,.324);
  cyl(brass,[C,D,-.984],Z,.08,.057,10);
  for(const z of [-.559,-.943])tor(shoe,[C,D,z],Z,.39,.011,32,5);
  // Flyball speed governor, paired whistle and feed lines.
  const g=-1.206;
  cyl(iron,[g,2.353,.099],Y,.101,.119,20);
  cyl(brass,[g,2.552,.099],Y,.033,.394,12);
  for(const y of [2.424,2.663])cyl(brass,[g,y,.099],Y,.072,.062,16);
  for(const s of [-1,1]){
    const q=[g+s*.184,2.478,.099];
    rod(steel,[g,2.665,.099],q,.016,8);
    rod(steel,[g,2.42,.099],[g+s*.148,2.521,.099],.012,8);
    ball(brass,q,[.069,.069,.069]);
  }
  ball(gold,[g,2.756,.099],[.043,.047,.043]);
  rod(copper,[-1.209,2.349,.168],[-.692,2.273,.242],.016,8);
  rod(shoe,[-.692,2.273,.242],[-.564,2.041,.204],.014,8);
  cyl(deep,[-1.484,2.148,-.226],Y,.067,.173,12);
  cyl(brass,[-1.484,2.309,-.226],Y,.038,.277,12);
  cyl(brass,[-1.484,2.471,-.226],Y,.069,.163,16);
  cyl(iron,[-1.484,2.395,-.226],Y,.068,.02,12);
  pipe(copper,[[-1.199,2.125,-.175],[-.688,2.277,-.316],[-.004,2.31,-.307],[.801,2.106,-.308],[1.244,1.726,-.234]],.044,9,27);
  for(const s of [-1,1]){
    pipe(copper,[[-1.484,1.437,s*.513],[-1.43,1.601,s*.59],[-.983,1.596,s*.573],[-.74,1.396,s*.513],[-.274,.893,s*.526],[.364,.852,s*.486],[.7,.913,s*.448],[.772,1.112,s*.474]],.025,8,27);
    cyl(brass,[-1.484,1.437,s*.565],Z,.051,.128,10);
    cyl(brass,[.772,1.112,s*.516],Z,.06,.107,10);
    cyl(petrol,[-.296,.838,s*.506],X,.074,.326,16);
    for(const x of [-.431,-.161])cyl(brass,[x,.838,s*.506],X,.082,.049,12);
    rod(copper,[-.282,.848,s*.52],[-.248,1.124,s*.552],.016,8);
    cyl(brass,[-.248,1.124,s*.562],Z,.021,.063,8);
    tor(red,[-.248,1.124,s*.582],Z,.073,.013,16,5);
    for(const a of [0,PI/2])rod(brass,radial(-.248,1.124,s*.582,.074,a),radial(-.248,1.124,s*.582,.074,a+PI),.01,6);
  }
  return finish();
}
