import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Steam road locomotive, with worm steering and a side-mounted crankshaft.
export const view=[.73,.365,1];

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

  const green=mat('Brunswick green enamel',0x166053,.36,.37);
  const pine=mat('Dark green castings',0x103e38);
  const mint=mat('Raised coach moulding',0x34816b);
  const red=mat('Vermilion wheel paint',0xb03927,.28,.42);
  const oxide=mat('Red oxide frame',0x7d2d21);
  const scarlet=mat('Wheel edge highlight',0xd95d36,.28);
  const brass=mat('Polished yellow brass',0xe1a44b,.7,.31);
  const gold=mat('Pale lining enamel',0xffd97e,.4,.42);
  const copper=mat('Patinated copper',0xb05e34,.61,.41);
  const steel=mat('Polished shaft steel',0x95a3a7,.72,.32);
  const shoe=mat('Scuffed iron shoes',0x656669,.64,.49);
  const dark=mat('Graphite grey iron',0x333d45,.46,.45);
  const black=mat('Smokebox blacking',0x232b33,.34,.55);
  const soot=mat('Soot and coal',0x151b23,.12,.79);
  const wood=mat('Oiled footboards',0x955126,.04,.64);
  const cream=mat('Painted canvas',0xe4c68c,.12,.68);
  const dial=mat('Porcelain gauge',0xffedc0,.08,.32);
  function radial(x,y,z,R,a){return [x-R*sin(a),y+R*cos(a),z]}

  // Forged wheel centres, flared flat spokes, cast rings and bolted tyres.
  function roadWheel(s,rear){
    const R=rear?1.01:.558, x=rear?-1.255:1.515;
    const z=s*(rear?.942:.84), p=[x,R,z], w=rear?.405:.25, h=rear?.152:.101;
    const t=rear?R-.024:R;
    rim(dark,p,Z,t,t-.058,w,.009,rear?48:36);
    rim(red,p,Z,t-.049,t-.109,w*.82,.009);
    for(const e of [-1,1]){
      const f=z+e*(w*.41+.003);
      tor(scarlet,[x,R,f],Z,t-.082,.009,40,5);
      tor(shoe,[x,R,z+e*(w*.5-.012)],Z,t-.014,.014,40,5);
    }
    const count=rear?14:10;
    for(let i=0;i<count;i++){
      const a=tau*(i+.28)/count, u=rear?.042:.029, j=t-.098;
      plate(red,[[-u*1.66,h*.76],[-u,h+.086],[-u*.79,j-.066],[-u*1.53,j],
        [u*1.53,j],[u*.79,j-.066],[u,h+.086],[u*1.66,h*.76]],rear?.085:.063,p,[0,0,a],.007);
      box(oxide,radial(x,R,z,j-.008,a),[u*3.33,.042,w*.65],.0,[0,0,a]);
      for(const e of [-1,1]) cyl(brass,radial(x,R,z+e*w*.417,t-.08,a),Z,.015,.015,6);
    }
    cyl(oxide,p,Z,h*1.04,w+.012,24);
    cyl(red,p,Z,h*.85,w+.082,24);
    for(const e of [-1,1]){
      cyl(dark,[x,R,z+e*(w*.5+.045)],Z,h*.68,.056,20);
      tor(gold,[x,R,z+e*(w*.5+.028)],Z,h*.798,.01,20);
    }
    cyl(brass,[x,R,z+s*(w*.5+.092)],Z,h*.56,.055,8);
    cyl(steel,[x,R,z+s*(w*.5+.124)],Z,h*.32,.023,10);
    if(rear){
      // Continuous diagonal strakes give purchase without rubber tyres.
      for(let i=0;i<32;i++){
        const a=i*tau/32;
        box(shoe,radial(x,R,z,R-.016,a),[.083,.032,.425],0,[0,.365*s,a,'ZYX']);
      }
    }else{
      for(const e of [-1,0,1]) tor(shoe,[x,R,z+e*.081],Z,R-.01,.01,36,5);
    }
  }
  for(const s of [-1,1]){roadWheel(s,true);roadWheel(s,false)}
  cyl(dark,[-1.255,1.01,0],Z,.105,1.91);
  box(oxide,[1.515,.56,0],[.216,.188,1.65],.038);
  cyl(steel,[1.515,.558,0],Z,.068,1.7);
  cyl(black,[1.515,.707,0],Y,.161,.242);
  cyl(brass,[1.515,.72,0],Y,.183,.042);
  box(dark,[1.515,.866,0],[.545,.208,.632],.039);
  for(const s of [-1,1]){
    bar(oxide,[1.515,.575,s*.535],[.25,.681,s*.352],.083,.081,.014);
    for(let i=0;i<3;i++) box(shoe,[1.49,.648+i*.032,s*.348],[.653-i*.115,.029,.128]);
    box(red,[1.502,.712,s*.35],[.105,.11,.158],.009);
    cyl(brass,[1.502,.721,s*.437],Z,.033,.025,6);
  }
  // Riveted boiler, jacket hoops and smokebox saddle.
  const B=1.435;
  cyl(green,[.064,B,0],X,.532,2.365,48);
  for(const x of [-.905,-.255,.49,1.176]){
    cyl(pine,[x,B,0],X,.555,.112,44);
    cyl(brass,[x,B,0],X,.563,.052,44);
    for(const e of [-1,1]) cyl(gold,[x+e*.073,B,0],X,.535,.013,40);
  }
  cyl(black,[1.587,B,0],X,.542,.782,42);
  cyl(dark,[1.928,B,0],X,.567,.124,42);
  tor(steel,[1.989,B,0],X,.492,.023,40);
  cyl(black,[2.002,B,0],X,.44,.066,40);
  ball(dark,[2.02,B,0],[.117,.421,.421],32,14);
  tor(black,[2.094,B,0],X,.298,.012,32);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    const f=r=>[2.038,B+r*cos(a),r*sin(a)];
    cyl(shoe,f(.531),X,.026,.104,6);
    if(i%2===0){
      box(black,f(.431),[.092,.176,.055],.011,[a,0,0]);
      cyl(brass,[2.087,B+.478*cos(a),.478*sin(a)],X,.027,.04,6);
    }
  }
  cyl(brass,[2.142,B,0],X,.109,.082,24);
  cyl(black,[2.184,B,0],X,.079,.018,18);
  cyl(brass,[2.21,B,0],X,.038,.058,8);
  for(const a of [.57,2.14]) rod(steel,[2.197,B-.196*cos(a),-.196*sin(a)],[2.197,B+.196*cos(a),.196*sin(a)],.016);
  box(oxide,[2.042,.901,0],[.255,.177,1.241],.027);
  box(red,[2.171,.901,0],[.025,.131,1.18],.007);
  for(const s of [-1,1]){
    for(const z of [.228,.51]) cyl(brass,[2.198,.9,s*z],X,.031,.03,6);
    box(black,[2.232,.881,s*.111],[.178,.106,.058],.018);
  }
  cyl(steel,[2.275,.875,0],Z,.031,.347,10);
  // Chimney casting, gently tapered throat, spun brass lip and open bore.
  turn(dark,[1.604,B,0],Y,[[.476,.28],[.555,.286],[.57,.278],[.6,.202],[.67,.167],[.725,.157],[.75,.156]],32);
  turn(black,[1.604,B,0],Y,[[.687,.149],[.74,.145],[1.738,.172],[1.773,.203],[1.822,.208],[1.863,.23],[1.907,.23],[1.907,.166],[1.78,.145],[1.52,.121]],36);
  turn(brass,[1.604,B,0],Y,[[1.708,.175],[1.755,.211],[1.812,.214],[1.836,.24],[1.901,.24],[1.918,.231],[1.918,.17]],36);
  tor(copper,[1.604,3.248,0],Y,.216,.009);
  cyl(soot,[1.604,2.99,0],Y,.136,.01);
  for(const y of [2.141,2.217]) cyl(brass,[1.604,y,0],Y,.16,.042,30);
  // Running plates and steering worm with hanging chain tails.
  box(oxide,[-1.25,1.279,0],[1.359,1.119,1.128],.082);
  box(pine,[-1.268,1.7,0],[1.127,.606,1.143],.122);
  box(green,[-1.251,1.963,0],[1.203,.115,1.159],.04);
  for(const s of [-1,1]){
    box(red,[-1.48,.83,s*.527],[1.812,.178,.136],.02);
    box(dark,[-.269,1.74,s*.448],[1.974,.13,.154],.021);
    box(brass,[-.269,1.782,s*.53],[1.914,.014,.011]);
    bar(pine,[-1.23,1.015,s*.595],[-.467,1.699,s*.555],.158,.07,.014);
    rod(brass,[.064,1.591,s*.596],[1.728,1.591,s*.596],.019);
    for(const x of [.09,.507,1.12,1.704]) rod(shoe,[x,1.59,s*.489],[x,1.59,s*.603],.022,8);
    pipe(copper,[[-1.426,.891,.496*s],[-.746,.779,.518*s],[.004,.79,.492*s],[.732,.825,.474*s],[.917,1.039,.46*s],[.906,1.27,.458*s]],.031);
    for(const x of [-.36,.35]) cyl(brass,[x,.796,.49*s],X,.047,.06,10);
    pipe(shoe,[[-.218,.834,.303*s],[.233,.68,.36*s],[.987,.554,.457*s],[1.526,.543,.515*s]],.02,6,14);
    for(let i=0;i<10;i++){
      const t=i/10;
      const p=[-.11+t*1.49,.765-.219*t-.06*sin(t*PI),s*(.32+.19*t)];
      put(dark,new THREE.TorusGeometry(.044,.012,4,8).scale(1.51,.7,1),p,[i%2*PI/2,0,-.19]);
    }
  }
  cyl(dark,[-.26,.799,0],Z,.072,1.036);
  cyl(brass,[-.26,.799,.589],Z,.099,.151);
  rod(steel,[-.254,.799,.567],[-1.949,2.109,.412],.025);
  // Cylinder bed, steam chest, slide rods and crank.
  box(green,[.59,1.948,.062],[1.111,.143,.687],.052);
  cyl(pine,[.668,2.144,.164],X,.223,.771,28);
  cyl(green,[.668,2.144,.164],X,.231,.565,28);
  box(green,[.683,2.327,.166],[.582,.149,.292],.027);
  box(brass,[.676,2.412,.163],[.62,.028,.319],.01);
  for(const x of [.329,.999]){
    cyl(brass,[x,2.144,.164],X,.249,.059,28);
    for(let j=0;j<8;j++) cyl(steel,[x+(x<.7?-.034:.034),2.144+.199*cos(j*PI/4),.164+.199*sin(j*PI/4)],X,.019,.042,6);
  }
  for(const d of [-1,1]) rod(steel,[-.296,2.144+d*.109,.239],[.302,2.144+d*.109,.239],.026);
  rod(steel,[.32,2.144,.254],[-.15,2.144,.254],.047);
  box(oxide,[-.038,2.144,.266],[.15,.171,.176],.023);
  box(green,[-.593,2.032,0],[.331,.291,1.084],.048);
  cyl(dark,[-.591,2.169,0],Z,.081,1.582,20);
  for(const s of [-1,1]){
    cyl(brass,[-.591,2.169,s*.469],Z,.137,.181);
    bar(oxide,[-.591,2.169,.331*s],[-.475,2.342,.331*s],.123,.072,.02);
    bar(steel,[-.475,2.342,.385*s],[-.038,2.144,.385*s],.073,.062,.008);
    for(const [x,y] of [[-.475,2.342],[-.038,2.144]]) cyl(brass,[x,y,.381*s],Z,.063,.094,12);
  }
  const fly=[-.591,2.169,.644];
  rim(red,fly,Z,.601,.512,.154,.009,48);
  rim(steel,fly,Z,.615,.589,.127,.006,48);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    plate(red,[[-.068,.074],[-.038,.181],[-.033,.434],[-.056,.535],[.056,.535],[.033,.434],[.038,.181],[.068,.074]],.073,fly,[0,0,a],.009);
  }
  tor(gold,[-.591,2.169,.724],Z,.559,.01,40);
  cyl(red,fly,Z,.128,.185,24);
  cyl(brass,[-.591,2.169,.762],Z,.095,.09,18);
  cyl(steel,[-.591,2.169,.818],Z,.053,.043,8);
  // Reduction gears on the offside.
  for(const [x,y,R,n] of [[-1.255,1.01,.711,32],[-.971,1.803,.135,12],[-.971,1.803,.365,20],[-.591,2.169,.153,12]]){
    const z=R===.711||R===.135?-.687:-.538;
    const hub=[x,y,z];
    if(R>.2){
      rim(oxide,hub,Z,R,R-.064,.09,.007);
      for(let i=0;i<8;i++) bar(red,hub,radial(x,y,z,R-.033,i*PI/4),.071,.064);
    }else cyl(oxide,hub,Z,R,.09);
    cyl(shoe,hub,Z,.086,.166);
    for(let j=0;j<n;j++) box(shoe,radial(x,y,z,R,j*tau/n),[.034,.048,.084],0,[0,0,j*tau/n]);
  }
  // Brass safety valves and injector lines.
  cyl(pine,[.345,1.948,-.243],Y,.215,.247,24);
  turn(brass,[.346,2.008,-.245],Y,[[.01,.196],[.075,.2],[.098,.171],[.276,.166],[.326,.154],[.381,.091],[.396,0]],24);
  for(const x of [.315,.458]){
    cyl(shoe,[x,2.432,-.256],Y,.026,.156,10);
    cyl(brass,[x,2.532,-.256],Y,.066,.083,14,.051);
  }
  pipe(copper,[[.632,2.372,.236],[.791,2.284,.411],[1.139,2.107,.422],[1.42,1.786,.31]],.042);
  pipe(copper,[[.353,2.315,-.234],[.006,2.321,-.271],[-.287,2.392,-.271],[-1.316,2.264,-.229],[-1.635,2.082,-.301],[-1.858,1.657,-.322]],.028);
  // Driver's footplate, hopper, gauges and pinned drawbar.
  box(black,[-2.115,.758,0],[.746,.132,1.225],.037);
  for(let i=0;i<7;i++) box(wood,[-2.119,.838,(i-3)*.16],[.669,.055,.15],.009);
  box(pine,[-2.304,1.137,0],[.405,.632,1.137],.057);
  box(green,[-2.514,1.155,0],[.04,.478,1.009],.021);
  for(const y of [.932,1.373]) box(gold,[-2.538,y,0],[.015,.014,.983]);
  box(brass,[-2.313,1.464,0],[.414,.057,1.174],.02);
  box(soot,[-2.308,1.488,0],[.361,.04,1.057],.015);
  for(let j=0;j<15;j++) put(j%3?soot:black,new THREE.DodecahedronGeometry(.096,0),[-2.313+.064*cos(j*3),1.521+.044*sin(j*5),-.454+.066*j],[j,0,j/2]);
  for(const y of [.534,.662]) box(oxide,[-2.454,y,0],[.395,.064,.327],.021);
  box(dark,[-2.312,.679,0],[.217,.2,.269],.019);
  cyl(steel,[-2.577,.602,0],Y,.047,.305,8);
  cyl(brass,[-2.577,.763,0],Y,.074,.036,10);
  cyl(black,[-1.939,1.447,0],X,.227,.084,24);
  tor(steel,[-1.992,1.448,0],X,.197,.019,24);
  cyl(brass,[-1.983,1.463,0],X,.049,.089);
  for(const s of [-1,1]){
    rod(copper,[-1.991,1.625,s*.24],[-1.991,2.075,s*.24],.023);
    cyl(brass,[-1.996,2.076,.24*s],X,.097,.088);
    cyl(dial,[-2.045,2.076,.24*s],X,.077,.02);
    rod(black,[-2.056,2.061,.24*s],[-2.056,2.124,.24*s-.039],.008,6);
    bar(black,[-2.15,.73,s*.444],[-2.15,.419,s*.639],.047,.062);
    box(shoe,[-2.142,.435,s*.702],[.34,.061,.21],.016);
  }
  box(pine,[-1.907,1.812,0],[.251,.113,.354],.016);
  for(const z of [.039,-.098]){
    cyl(brass,[-1.992,1.853,z],Y,.039,.057,10);
    rod(steel,[-1.984,1.812,z],[-2.062,2.266,z],.017,8);
    ball(wood,[-2.062,2.27,z],[.044,.066,.044]);
  }
  const steer=[-1.971,2.133,.39];
  tor(wood,steer,[-.79,.61,0],.202,.021,24);
  for(let j=0;j<3;j++){
    const a=j*tau/3;
    rod(brass,steer,[steer[0]+.122*cos(a),steer[1]+.158*cos(a),.39+.2*sin(a)],.012,7);
  }
  // Cambered canvas canopy with coach-lined valances.
  for(const s of [-1,1]){
    for(const x of [-2.37,-.891]){
      const z=s*.505, h=x<-2?1.407:1.948;
      rod(pine,[x,h,z],[x,3.045,z],.032);
      for(const y of [h+.096,2.794,3.01]) cyl(brass,[x,y,z],Y,.046,.077,12);
      rod(green,[x,2.667,z],[x+(x<-2?.343:-.343),3.016,z],.026);
      rod(green,[x,2.688,z],[x,3.102,z*.263],.026);
    }
    box(green,[-1.642,3.026,.788*s],[2.284,.171,.076],.021);
    box(brass,[-1.642,2.976,.831*s],[2.19,.018,.015]);
    box(red,[-1.642,3.098,.829*s],[2.304,.033,.017]);
  }
  const arch=[];
  for(let i=0;i<=16;i++){const z=-.87+i*1.74/16;arch.push([z,3.257-.188*z*z])}
  const shell=arch.concat([...arch].reverse().map(([z,y])=>[z,y-.064]));
  plate(cream,shell,2.348,[-1.646,0,0],[0,-PI/2,0],.012);
  for(const x of [-2.761,-.541]){
    plate(green,arch.map(([z,y])=>[z,y-.049]).concat([[.87,2.942],[-.87,2.942]]),.072,[x,0,0],[0,-PI/2,0],.009);
    box(gold,[x,2.971,0],[.101,.016,1.519]);
  }
  return finish();
}
