import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.484, .285, 1];

export function createProp() {
  const prop = new THREE.Group();
  const batches = new Map();
  const v = (x,y,z=0) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi, {cos,sin} = Math;
  const mat = (name,color,metalness=.04,roughness=.46) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  function part(m,geo,p=v(),rot) {
    if(rot) geo.applyQuaternion(rot);
    geo.translate(...p.toArray());
    if (!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish() {
    for (const [m,geos] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name = m.name;
      prop.add(mesh);
    }
    const bounds = new THREE.Box3().setFromObject(prop,true);
    const centre = bounds.getCenter(v());
    for (const mesh of prop.children) mesh.geometry.translate(-centre.x,-bounds.min.y,-centre.z);
    return prop;
  }
  const axis = d => new THREE.Quaternion().setFromUnitVectors(v(0,1),d.clone().normalize());
  function rod(m,a,b,r,t=r,n=10,open=false) {
    part(m,new THREE.CylinderGeometry(t,r,a.distanceTo(b),n,1,open),a.clone().lerp(b,.5),axis(b.clone().sub(a)));
  }
  function band(m,a,b,start,end,r,t=r,n=12) {
    rod(m,a.clone().lerp(b,start),a.clone().lerp(b,end),r,t,n);
  }
  function tube(m,points,r,n=16,sides=8) {
    part(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,sides,false));
  }
  function bead(m,p,x,y=x,z=x,n=12) {
    part(m,new THREE.SphereGeometry(1,n,6).scale(x,y,z),p);
  }
  function block(m,p,x,y,z,r=.004,rz=0) {
    part(m,new RoundedBoxGeometry(x,y,z,1,r).rotateZ(rz),p);
  }
  function hoop(m,p,r,t,n=48,s=8,start=0,end=tau) {
    part(m,new THREE.TorusGeometry(r,t,s,n,end-start).rotateZ(start),p);
  }
  // Revolve a closed cross section around the axle. Positive angle goes up from +X.
  function rim(m,p,profile,n=64,a=0,b=tau) {
    const xyz=[],uv=[],idx=[],k=profile.length;
    for(let i=0;i<=n;i++) {
      const th=a+(b-a)*i/n;
      profile.forEach(([r,z],j)=>{
        xyz.push(r*cos(th),r*sin(th),z);
        uv.push(i/n,j/k);
        if(i<n) {
          const u=i*k+j,w=i*k+(j+1)%k;
          idx.push(u,u+k,w+k,u,w+k,w);
        }
      });
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    g.computeVertexNormals();
    part(m,g,p);
  }
  function at(c,r,a,z=0) {return c.clone().add(v(r*cos(a),r*sin(a),z));}
  function axle(m,c,z1,z2,r,t=r,n=16) {
    rod(m,c.clone().add(v(0,0,z1)),c.clone().add(v(0,0,z2)),r,t,n);
  }
  // Longitudinal sections for the petrol tank and saddle.
  function loft(m,rows,power=1) {
    const pos=[],uv=[],faces=[],n=16;
    rows.forEach(([x,y,w,h],i)=>{
      for(let j=0;j<n;j++) {
        const a=tau*j/n;
        const f=q=>Math.sign(q)*Math.pow(Math.abs(q),power);
        pos.push(x,y+h*f(cos(a)),w*f(sin(a)));
        uv.push(i/(rows.length-1),j/n);
        if (i) {
          const a=i*n+j,b=i*n+(j+1)%n;
          faces.push(a-n,b-n,b,a-n,b,a);
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(faces);
    g.computeVertexNormals();
    part(m,g);
  }
  function coil(m,base,r,h,turns,t) {
    const pts=[];
    for(let i=0;i<=turns*9;i++) {
      const a=tau*i/9;
      pts.push(base.clone().add(v(r*cos(a),h*i/(turns*9),r*sin(a))));
    }
    tube(m,pts,t,turns*9,6);
  }

  const blue=mat('Prussian blue coach enamel',0x1c4962,.34,.29),
    navy=mat('Dark blue frame enamel',0x182f3c,.39,.29),
    gold=mat('Lining gold',0xe6b158,.68,.25),
    cream=mat('Parchment coach enamel',0xf1d299,.23,.32),
    brass=mat('Petrol brass',0xba7834,.72,.29),
    copper=mat('Heat darkened copper',0xa35632,.61,.34),
    nickel=mat('Nickel plate',0xd4d2be,.8,.23),
    steel=mat('Machined steel',0x849599,.68,.35),
    iron=mat('Finned iron castings',0x384043,.54,.47),
    black=mat('Carbon and cable housings',0x211f1b,.06,.64),
    tire=mat('Vulcanized rubber',0x393633,.03,.7),
    gum=mat('Ochre rubber sidewall',0xc99457,.04,.67),
    leather=mat('Tanned harness leather',0x964722,.01,.54),
    tan=mat('Saddle welt',0xd48645,.04,.51),
    umber=mat('Oil soaked leather',0x542d20,.03,.56),
    glass=mat('Silvered lamp lens',0xffedc2,.26,.15),
    ruby=mat('Ruby glass',0xb32e1b,.24,.2);
  const rear=v(-.691,.37),front=v(.691,.37);
  const crank=v(-.015,.398),ped=v(-.254,.288),seat=v(-.342,.895),
    neck=v(.431,.939),crown=v(.513,.768);
  function collar(m,a,b,k,l,r,n=12){
    const h=l/(2*a.distanceTo(b));
    band(m,a,b,k-h,k+h,r,r,n);
  }

  // Clincher wheels with alternating spoke lacing, spoke nipples and service valves.
  for(const c of [rear,front]){
    hoop(tire,c,.331,.039,64,12);
    rim(nickel,c,[[.274,-.017],[.286,-.025],[.305,-.028],[.305,.028],[.286,.025],[.274,.017]],64);
    axle(steel,c,-.097,.097,.027);
    rim(gum,c,[[.3,-.024],[.314,-.038],[.333,-.041],[.34,-.0395],[.34,.0395],[.333,.041],[.314,.038],[.3,.024]],64);
    for(const s of [-1,1]) {
      hoop(cream,c.clone().add(v(0,0,s*.0407)),.324,.0036,64,5);
      hoop(brass,c.clone().add(v(0,0,s*.026)),.295,.004,64,5);
      axle(navy,c,s*.024,s*.046,.043,.052);
      axle(nickel,c,s*.045,s*.052,.054);
      axle(brass,c,s*.052,s*.065,.039,.03);
      axle(iron,c,s*.091,s*.104,.023);
      axle(gold,c,s*.101,s*.117,.016,.015,6);
    }
    for(let i=0;i<36;i++){
      const a=i*tau/36,s=i%2?1:-1;
      const start=at(c,.047,a+(i%4<2?.72:-.72),s*.05);
      const end=at(c,.277,a,s*.009);
      rod(steel,start,end,.002,.002,5,true);
      rod(brass,start.clone().lerp(end,.942),end,.0032,.004,5,true);
    }
    rod(brass,at(c,.25,.93),at(c,.279,.93),.004);
    const a0=pi*(c===front?.227:.164),a1=pi*(c===front?1.158:1.103);
    rim(blue,c,[[.384,-.052],[.401,-.052],[.414,-.037],[.417,0],[.414,.037],[.401,.052],[.384,.052],[.389,.047],[.407,.032],[.41,0],[.407,-.032],[.389,-.047]],38,a0,a1);
    for (const s of [-1,1]) {
      hoop(gold,c.clone().add(v(0,0,s*.045)),.41,.0035,38,5,a0,a1);
      for(const t of c===front?[.254,1.101]:[.826,1.051]){
        const p=at(c,.401,t*pi,s*.053);
        rod(steel,c.clone().add(v(0,0,s*.083)),p,.005);
        bead(nickel,p,.008,.008,.006,8);
      }
    }
  }
  // Rigid rear triangle and loop cradle. The tank sits between the top rails.
  function frame(a,b,r) {
    rod(blue,a,b,r,r,14);
    for(const [p,q] of [[a,b],[b,a]]){
      const k=1/a.distanceTo(b);
      band(navy,p,q,0,k*.049,r+.005,r+.002);
      band(gold,p,q,k*.042,k*.051,r+.003);
    }
  }
  frame(seat,neck,.02);
  frame(seat,ped,.023);
  frame(crown,neck,.032);
  frame(v(-.321,.743),v(.496,.784),.017);
  for(const s of [-1,1]){
    const back=rear.clone().add(v(0,0,s*.083)),end=ped.clone().add(v(0,0,s*.078));
    frame(back,end,.015);
    frame(back,seat.clone().add(v(0,0,s*.028)),.0135);
    tube(blue,[end,v(-.176,.239,s*.069),v(.096,.238,s*.061),v(.179,.284,s*.056),
      v(.271,.508,s*.044),v(.427,.727,s*.024),crown],.021,26,10);
    axle(navy,rear,s*.067,s*.092,.029);
    axle(steel,ped,0,s*.115,.031);
  }
  // Flanged petrol and oil tank with inset ivory side panels and two filler caps.
  const tank=[[-.314,.822,.001,.001],[-.305,.822,.062,.054],[-.282,.822,.095,.065],
              [-.216,.824,.11,.072],[-.114,.828,.113,.077],[.187,.841,.113,.08],
              [.279,.847,.111,.077],[.346,.856,.093,.072],[.38,.863,.068,.06],[.399,.87,.001,.001]];
  loft(blue,tank,.58);
  for (const s of [-1,1]) {
    const panel=[[-.259,.822,.101,.004],[-.233,.823,.108,.035],[-.176,.824,.111,.043],
      [.191,.84,.113,.051],[.26,.845,.112,.046],[.3,.85,.107,.032],[.315,.851,.104,.003]];
    const upper=panel.map(([x,y,z,h])=>v(x,y+h,s*z)),lower=panel.map(([x,y,z,h])=>v(x,y-h,s*z));
    const pos=[],uv=[],idx=[];
    for (let i=0;i<panel.length;i++) {
      for (const [j,pt] of [upper[i],lower[i]].entries()){
        pos.push(...pt.clone().add(v(0,0,s*.002)).toArray());
        uv.push(i/(panel.length-1),j);
      }
      const k=i*2;
      if(i) s>0?idx.push(k-2,k-1,k,k-1,k+1,k):idx.push(k-2,k,k-1,k-1,k,k+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    part(cream,g);
    for(const row of [upper,lower])tube(gold,row,.0048,24,6);
    // Central maker's rosette, no modern lettering.
    const p=v(.074,.835,s*.116);
    axle(brass,p,-s*.002,s*.005,.042,.04,24);
    axle(navy,p,s*.005,s*.008,.034,.033,24);
    block(gold,v(.074,.835,s*.125),.031,.031,.005,.002,pi*.264);
    for(const k of [-1,1])
      block(blue,v(.074+.085*k,.835+.0036*k,s*.117),.085,.008,.005,.002,.043);
  }
  for(const [x,y] of [[-.176,.904],[.266,.926]]) {
    rod(brass,v(x,y-.025),v(x,y+.019),.023);
    rod(gold,v(x,y+.015),v(x,y+.032),.032,.032,12);
    bead(nickel,v(x,y+.032),.025,.005,.025);
  }
  // Engine castings. The crankcase is shouldered on both sides.
  axle(iron,crank,-.096,.096,.134,.134,32);
  for(const s of [-1,1]){
    axle(steel,crank,s*.092,s*.119,.134,.12,32);
    axle(nickel,crank,s*.117,s*.124,.12,.116,32);
    axle(iron,crank,s*.124,s*.13,.084,.072,24);
    axle(brass,crank,s*.13,s*.145,.067,.055,24);
    axle(nickel,crank,s*.145,s*.159,.035,.032,16);
    for(let j=0;j<10;j++){
      const bolt=at(crank,.105,tau*j/10,s*.124);
      axle(iron,bolt,0,s*.008,.009,.008,6);
    }
  }
  const pipes=[];
  for(const k of [-1,1]) {
    const dir=v(k*.444,.896);
    const barrel=(d,z=0,off=0)=>crank.clone().addScaledVector(dir,d).add(v(.896*off,-k*.444*off,z));
    rod(iron,barrel(.075),barrel(.335),.071,.064,20);
    rod(steel,barrel(.102),barrel(.135),.079,.075,16);
    for(let j=0;j<10;j++) {
      const d=.143+.0175*j,r=j>7?.089:.081;
      rod(j%3===1?steel:iron,barrel(d),barrel(d+.008),r,r+.002,20);
      rod(steel,barrel(d+.007),barrel(d+.009),r+.002,r-.001,20,true);
    }
    rod(nickel,barrel(.315),barrel(.336),.083,.074,20);
    rod(brass,barrel(.332),barrel(.351),.055,.045,16);
    for(const s of [-1,1]) {
      rod(nickel,barrel(.1,s*.081,k*.046),barrel(.337,s*.081,k*.046),.007);
      rod(steel,barrel(.334,s*.081,k*.046),barrel(.334,s*.037),.011);
      rod(brass,barrel(.111,s*.081,k*.046),barrel(.153,s*.081,k*.046),.012,.009);
    }
    const port=barrel(.279,.068,k*.028);
    axle(copper,port,-.027,.042,.03);
    pipes.push(port.clone().add(v(0,0,.042)));
    tube(copper,[barrel(.26,-.055),barrel(.236,-.111),v(-.017,.61,-.113)],.022,10);
  }
  // Atmospheric inlet manifold, carburettor cup and hand oil lines.
  rod(brass,v(-.017,.527,-.113),v(-.017,.634,-.113),.032,.029);
  axle(iron,v(-.017,.584),-.112,-.166,.024,.051);
  axle(brass,v(-.017,.584),-.164,-.17,.052);
  axle(black,v(-.017,.584),-.17,-.173,.041);
  tube(copper,[v(-.214,.749,-.054),v(-.174,.707,-.147),v(-.024,.66,-.159),v(-.017,.612,-.127)],.006);
  rod(brass,v(-.217,.715,.04),v(-.217,.777,.04),.017);
  tube(copper,[v(-.217,.719,.04),v(-.239,.665,.055),v(-.22,.482,.076),v(-.095,.385,.116)],.005);

  // Rawhide belt runs on a large split pulley fixed to the rear spokes.
  function drive(a,b,ra,rb,z,m,r) {
    const A=a.clone().add(v(0,0,z)),B=b.clone().add(v(0,0,z));
    const phi=Math.atan2(b.y-a.y,b.x-a.x),ang=Math.acos((ra-rb)/a.distanceTo(b));
    for(const f of [phi-ang,phi+ang]) rod(m,at(A,ra,f),at(B,rb,f),r,r,8,true);
    hoop(m,A,ra,r,34,8,phi+ang,phi-ang+tau);
    hoop(m,B,rb,r,20,8,phi-ang,phi+ang);
  }
  const pulley=rear.clone().add(v(0,0,.161));
  hoop(brass,pulley,.247,.012,56,8);
  hoop(nickel,pulley,.235,.005,56,6);
  for (let j=0;j<8;j++) {
    const a=tau*j/8;
    const index=Math.round((j*36/8-1)/2)*2+1, theta=tau*index/36;
    const wireStart=at(rear,.047,theta+(index%4<2?.72:-.72),.05);
    const wireEnd=at(rear,.277,theta,.009);
    rod(steel,wireStart.lerp(wireEnd,.884),at(pulley,.24,a),.0065);
    bead(nickel,at(pulley,.243,a,.01),.008,.008,.005,8);
  }
  axle(brass,crank,.146,.179,.054,.054,20);
  axle(nickel,crank,.178,.19,.024,.02,6);
  drive(rear,crank,.256,.058,.163,umber,.009);
  drive(rear,ped,.05,.093,-.126,iron,.0075);
  axle(brass,rear,-.116,-.135,.05);
  const gear=ped.clone().add(v(0,0,-.126));
  hoop(nickel,gear,.084,.011,36);
  for(let j=0;j<5;j++)rod(nickel,gear,at(gear,.084,tau*j/5),.011,.009);
  for(const s of [-1,1]) {
    const z=s>0?.225:-.154;
    axle(steel,ped,s*.095,z,.017);
    const p=ped.clone().add(v(0,0,z)),q=at(p,.156,s>0?-.84:pi-.84);
    rod(nickel,p,q,.016,.011);
    axle(brass,p,-.013,.013,.023,.023,8);
    axle(iron,q,-s*.012,s*.116,.012);
    for(const x of [-.024,.024]) {
      const mid=q.clone().add(v(x,0,s*.067));
      block(tire,mid,.032,.023,.093,.006);
    }
    for(const u of [.018,.115])block(brass,q.clone().add(v(0,0,s*u)),.08,.021,.01);
  }
  // Swept exhaust headers and rolled silencer below the belt.
  const collector=v(-.302,.163,.105);
  tube(nickel,[pipes[0],v(-.229,.577,.133),v(-.26,.469,.134),v(-.281,.28,.127),collector],.018,22,10);
  tube(nickel,[pipes[1],v(.211,.591,.13),v(.232,.405,.135),v(.17,.208,.139),v(.051,.162,.139),collector],.021,27,10);
  const exhaust=v(-.823,.163,.105);
  rod(steel,collector,exhaust,.038,.04,18);
  for(const j of [0,.08,.795,.95])collar(brass,collector,exhaust,j,.014,.043,16);
  rod(nickel,exhaust,v(-.906,.163,.105),.04,.025);
  rod(black,v(-.905,.163,.105),v(-.908,.163,.105),.022);
  rod(steel,v(-.72,.165,.105),rear.clone().add(v(0,0,.086)),.009);
  // Leading link fork, nickelled spring and hand controls.
  const post=v(.398,1.025),bar=v(.435,1.083);
  rod(nickel,neck,post,.021);
  rod(blue,post,bar,.021);
  axle(brass,bar,-.05,.05,.028);
  const upper=v(.524,.996),lower=v(.563,.854);
  rod(navy,post,upper,.018);
  rod(steel,lower,upper,.011);
  const spring=[];
  for(let i=0;i<=54;i++) {
    const a=tau*i/9;
    spring.push(lower.clone().lerp(upper,i/54).add(v(.028*cos(a),.007*cos(a),.028*sin(a))));
  }
  tube(brass,spring,.0055,54,6);
  for(const s of [-1,1]){
    const tip=front.clone().add(v(0,0,s*.087)),joint=tip.clone().add(v(-.075,.004));
    const top=neck.clone().add(v(0,0,s*.079)),forkTop=lower.clone().add(v(0,0,s*.086));
    frame(joint,top,.019);
    rod(nickel,tip,forkTop,.011,.014);
    rod(brass,joint,tip,.019);
    axle(iron,joint,-.022,.022,.024);
    axle(nickel,joint,-.026,.026,.013,.013,6);
    rod(blue,top,forkTop,.017,.013);
    rod(navy,crown,v(.484,.778,s*.079),.021);
    rod(blue,neck,top,.024);
    rod(steel,lower,forkTop,.016);
    const h=v(.345,1.132,s*.318),end=v(.21,1.124,s*.343);
    tube(nickel,[bar,v(.475,1.099,s*.167),v(.459,1.145,s*.257),h,end],.014,24,10);
    rod(umber,h,end,.022,.023);
    for(let j=0;j<7;j++) collar(j===0||j===6?brass:leather,h,end,.157*j,.01,.0245);
    bead(brass,end,.008,.021,.021);
    tube(nickel,[v(.381,1.135,s*.301),v(.388,1.092,s*.31),v(.272,1.062,s*.32)],.006,12,6);
    tube(black,[v(.371,1.128,s*.301),v(.475,1.06,s*.274),v(.505,.932,s*.174),v(.299,.734,s*.101),v(.118,.646,s*.052)],.004,21,5);
  }
  // Brass acetylene lantern with convex glass and crowned vent.
  rod(iron,v(.456,.895),v(.616,.919),.018);
  const lamp=v(.661,.947);
  rod(navy,v(.547,.947),lamp,.041,.089,24);
  rod(brass,v(.628,.947),v(.695,.947),.087,.092,28);
  rod(gold,v(.686,.947),v(.704,.947),.099,.096,32);
  rod(iron,v(.702,.947),v(.71,.947),.087,.086,32);
  bead(glass,v(.709,.947),.023,.079,.079,22);
  rod(brass,v(.631,1.022),v(.631,1.063),.026,.024);
  bead(navy,v(.631,1.066),.035,.011,.035);
  bead(gold,v(.631,1.074),.012,.006,.012);
  // Sprung leather solo seat. A buckled tool case is strapped to the rear carrier.
  const support=v(-.368,.963);
  rod(nickel,seat,support,.018);
  const top=[[-.538,1.052,.001,.001],[-.528,1.059,.079,.017],[-.467,1.057,.124,.035],
             [-.384,1.04,.115,.032],[-.319,1.029,.076,.028],[-.237,1.029,.047,.024],
             [-.195,1.033,.037,.022],[-.18,1.029,.001,.001]];
  loft(leather,top);
  for(const s of [-1,1]) {
    tube(tan,top.map(([x,y,w])=>v(x,y-.004,s*w)),.004,24,6);
    for (const j of [1,2,3,6]){
      const [x,y,w]=top[j];
      bead(brass,v(x,y+.006,s*w),.007,.007,.005,8);
    }
    tube(iron,[v(-.469,.964,s*.072),support,v(-.217,1.02,s*.016)],.008);
    coil(steel,v(-.464,.967,s*.071),.025,.064,3,.005);
    const p=v(-.89,.827,s*.091);
    rod(navy,p,seat.clone().add(v(0,0,s*.025)),.01);
    rod(steel,p,rear.clone().add(v(0,0,s*.073)),.008);
  }
  block(blue,v(-.728,.833),.355,.025,.213,.011);
  block(umber,v(-.73,.919),.288,.151,.222,.027);
  block(leather,v(-.73,.966),.302,.076,.234,.024);
  for (const x of [-.819,-.645]){
    block(tan,v(x,.925),.024,.169,.243,.011);
    for(const s of [-1,1]){
      block(brass,v(x,.933,s*.123),.04,.038,.007,.003);
      block(umber,v(x,.933,s*.128),.022,.021,.005,.002);
      bead(gold,v(x,.905,s*.122),.005,.005,.004,8);
    }
  }
  bead(iron,at(rear,.409,pi*.973),.023,.032,.033);
  bead(ruby,at(rear,.429,pi*.973),.012,.026,.026);
  return finish();
}
