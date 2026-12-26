import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A vertical-boiler quarry shunter. 600 mm tramway gauge. X running axis,
// forward cylinders towards +X, wheel treads on the Y=0 railhead plane.
export const view=[.84,.417,1];

export function createProp(){
  const engine=new THREE.Group();
  engine.name='Quarry shunter • vertical twin';
  const pi=Math.PI,pair=[-1,1], V=THREE.Vector3, parts=new Map();
  const coat=(name,color,metalness=.35,roughness=.44)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const ochre=coat('Ochre boiler jacket',0xc5812c,.34,.38);
  const ochreHi=coat('Golden oxide flange',0xecac4c,.36,.39);
  const shade=coat('Warm brown backing coat',0x773d21);
  const red=coat('Oxide red underframe',0x913423);
  const orange=coat('Vermilion coach paint',0xc34629);
  const wine=coat('Dark red wheel iron',0x732825);
  const black=coat('Smokebox blacking',0x262b30,.53,.51);
  const iron=coat('Blue black cast iron',0x374550,.57,.39);
  const grey=coat('Machined iron',0x6e7a82,.65,.42);
  const brass=coat('Brass valve bodies',0xe7ae51,.71,.32);
  const bronze=coat('Aged bell metal',0xae7539,.68,.41);
  const copper=coat('Annealed copper',0xcc7541,.71,.33);
  const silver=coat('Cold rolled steel',0xb0bbbd,.73,.3);
  const wood=coat('Smoked oak planking',0x875332,.1,.65);
  const lining=coat('Ivory coach lining',0xffdf9c,.24,.39);
  const soot=coat('Coal and firebox ash',0x17191e,.13,.88);
  const roof=coat('Weathered iron canopy',0x354751,.49,.49);

  function put(g,m,x,y,z,k=1) {
    g.translate(x,y,z);
    // Smoke haze above the firebox, ochre dust suspended around the running gear.
    const a=g.attributes.position,c=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){
      const u=a.getX(i),v=a.getY(i),w=a.getZ(i),f=Math.max(0,1-1.23*v);
      const k1=k*(.976-.16*f+.027*Math.sin(21*u-13*v+3*w)+.017*Math.cos(7*u+14*w+v));
      c[3*i]=k1; c[3*i+1]=k1*(1-.035*f); c[3*i+2]=k1*(1-.12*f);
    }
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=0,tilt=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(tilt)g.rotateZ(tilt);
    put(g,m,x,y,z);
  }
  function post(m,x,y,z,r,h,axis='y',n=16,rTop=r){
    const g=new THREE.CylinderGeometry(rTop,r,h,n);
    if(axis==='x')g.rotateZ(-pi/2);
    if(axis==='z')g.rotateX(pi/2);
    put(g,m,x,y,z);
  }
  function rivet(m,x,y,z,axis='z',r=.014){post(m,x,y,z,r,r*.84,axis,6);}
  function profile(m,x,y,z,points,n=32,axis='y'){
    const g=new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),n);
    if(axis==='z')g.rotateX(pi/2);
    if(axis==='x')g.rotateZ(-pi/2);
    put(g,m,x,y,z);
  }
  function ferrule(m,x,y,z,r,R,h,axis='y',n=28) {
    const a=h*.5,b=Math.min(h*.19,(R-r)*.3,.008);
    profile(m,x,y,z,[[r,-a],[R-b,-a],[R,b-a],[R,a-b],[R-b,a],[r,a],[r,-a]],n,axis);
  }
  function curve(m,points,r,n=14){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    put(new THREE.TubeGeometry(path,n,r,8),m,0,0,0);
  }
  function rod(m,p1,p2,r,n=8){
    const a=new V(...p1),b=new V(...p2),d=b.clone().sub(a);
    const mid=a.add(b).multiplyScalar(.5);
    const q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize());
    put(new THREE.CylinderGeometry(r,r,d.length(),n).applyQuaternion(q),m,...mid.toArray());
  }
  // A deep well tank between the plate frames, with cutouts for the vertical slides.
  block(black,0,.45,0,2.739,.418,.451,.021);
  block(black,-.425,.676,0,2.016,.078,1.253,.013);
  block(iron,1.248,.676,0,.399,.078,1.254,.012);
  block(black,.812,.676,0,.494,.078,.411);
  for(const s of pair) {
    block(wine,0,.39,.222*s,2.759,.394,.055,.009);
    block(red,-.44,.641,.621*s,1.988,.098,.048,.011);
    block(red,.799,.638,.591*s,.653,.079,.092);
    block(red,1.234,.638,.619*s,.416,.096,.04,.008);
    block(ochreHi,-.433,.665,.647*s,1.954,.011,.011);
    block(iron,0,.463,.261*s,.698,.216,.058,.014);
    for(const x of [-.283,0,.283])rivet(grey,x,.489,.291*s,'z',.02);
  }
  const R=.307;
  for(const x of [-.778,.778]){
    post(grey,x,R,0,.061,.767,'z');
    for(const s of pair) {
      const z=.327*s;
      ferrule(grey,x,R,z,.267,R,.105,'z',32);
      ferrule(silver,x,R,.378*s,.258,.298,.018,'z',32);
      ferrule(red,x,R,z,.219,.271,.094,'z',32);
      for(let j=0;j<8;j++){
        const a=j*pi/4;
        block(orange,x+.151*Math.cos(a),R+.151*Math.sin(a),z,.177,.043,.058,0,a);
      }
      post(red,x,R,z,.088,.132,'z');
      post(black,x,R,.399*s,.056,.027,'z');
      rivet(grey,x,R,.42*s,'z',.033);
      // Crank webs and large offset pins, quartered across the common axle.
      const a=s===1?-2.37:-2.37+pi/2;
      const u=x+.132*Math.cos(a),v=R+.132*Math.sin(a);
      block(red,(u+x)/2,(v+R)/2,s*.379,.163,.069,.045,.011,a);
      post(iron,u,v,s*.411,.056,.114,'z');
      post(silver,u,v,s*.458,.064,.056,'z');
      rivet(brass,u,v,s*.492,'z',.036);
      block(iron,x-.358,.365,s*.337,.053,.203,.084,.011,.024);
      block(grey,x-.382,.49,s*.373,.033,.274,.041,0,.162);
      rivet(black,x-.366,.391,s*.395,'z',.018);
    }
  }
  for(const s of pair) {
    const a=s===1?-2.37:-2.37+pi/2;
    const dx=.132*Math.cos(a),y=R+.132*Math.sin(a);
    block(silver,dx,y,s*.45,1.556,.061,.039,.009);
    block(red,dx,y,s*.474,1.381,.023,.013);
    const px=.778+dx, cy=.853+.132*Math.sin(a);
    const angle=Math.atan2(cy-y,.778-px);
    block(silver,(.778+px)/2,(cy+y)/2,s*.533,Math.hypot(.778-px,cy-y),.058,.039,.009,angle);
    post(iron,px,y,s*.528,.07,.098,'z');
    post(brass,px,y,s*.586,.039,.033,'z',12);
    rivet(black,px,y,s*.607,'z',.024);
    post(iron,.778,cy,s*.49,.058,.14,'z');
    rivet(brass,.778,cy,.571*s,'z',.034);
    // Tall guide bars, exposed piston rods and a pair of lagged cylinders.
    block(iron,.778,cy,s*.389,.177,.119,.151,.014);
    post(silver,.778,(cy+1.28)/2,s*.394,.034,1.28-cy);
    for(const q of pair){
      block(iron,.778+.116*q,.937,s*.384,.054,.553,.115,.008);
      block(grey,.778+.116*q,.931,s*.446,.033,.529,.013);
    }
    block(black,.778,1.206,s*.374,.373,.11,.399,.024);
    post(iron,.778,1.422,s*.383,.176,.409,'y',24);
    post(black,.778,1.421,s*.383,.183,.248,'y',24);
    for(const y of [1.281,1.572])ferrule(bronze,.778,y,s*.383,.166,.19,.039,'y',24);
    post(iron,.778,1.644,s*.383,.193,.059,'y',24);
    post(grey,.778,1.679,s*.383,.128,.03);
    for(let j=0;j<8;j++){
      rivet(silver,.778+.161*Math.cos(j*pi/4),1.682,s*.383+.161*Math.sin(j*pi/4),'y',.018);
    }
    post(brass,.778,1.721,s*.383,.034,.087,'y',8);
    post(copper,.778,1.766,s*.383,.048,.043,'y',10);
    block(iron,.951,1.411,.333*s,.143,.316,.217,.029);
    block(ochre,.999,1.411,.333*s,.076,.277,.17,.018);
    for(const y of [1.314,1.504])rivet(bronze,1.041,y,.333*s,'x',.021);
    post(grey,.97,.995,.331*s,.02,.51);
    for(const y of [.853,1.129])post(brass,.97,y,.331*s,.034,.055,'y',10);
    // The steam supply loops above the cylinder and a smaller lubricator line below.
    curve(copper,[[.197,1.895,s*.301],[.528,1.895,s*.301],[.578,1.731,s*.301],
      [.578,1.469,s*.301],[.682,1.469,s*.301]],.039,18);
    post(brass,.448,1.895,s*.301,.063,.088,'x',10);
    curve(bronze,[[.98,1.392,.397*s],[1.076,1.392,.483*s],[1.071,1.216,.497*s],[.959,1.136,.497*s],
      [.959,.867,.497*s]],.014,16);
  }
  // Pin-and-link buffers and wooden packers for short quarry wagons.
  for(const e of pair){
    block(red,1.365*e,.491,0,.153,.35,1.183,.024);
    block(orange,1.445*e,.518,0,.049,.256,1.157,.012);
    block(black,1.492*e,.476,0,.083,.221,.378,.023);
    for(const height of [.419,.544]){
      block(iron,1.574*e,height,0,.204,.061,.27,.024);
    }
    post(grey,1.617*e,.471,0,.031,.254,'y',10);
    post(brass,1.617*e,.603,0,.046,.032,'y',10);
    for(const s of pair){
      block(wood,1.502*e,.464,.392*s,.12,.216,.238,.019);
      block(black,1.576*e,.465,.392*s,.063,.235,.246,.025);
      for(const z of [.215,.539])for(const y of [.436,.588])rivet(iron,1.48*e,y,z*s,'x',.019);
      block(iron,1.232*e,.249,.324*s,.074,.306,.061,.008,.21*e);
      block(grey,1.26*e,.104,.324*s,.105,.047,.099,.009);
    }
  }
  block(ochre,1.252,.84,0,.366,.247,1.01,.023);
  block(shade,1.252,.959,0,.385,.036,1.035,.011);
  block(ochreHi,1.252,.992,0,.391,.041,1.049,.013);
  for(const s of pair){
    post(iron,1.238,1.029,s*.316,.118,.044);
    post(grey,1.238,1.061,s*.316,.099,.022);
    block(brass,1.239,1.08,s*.316,.113,.025,.023,.005);
    for(const z of [.1,.433])rivet(shade,1.444,.834,z*s,'x',.018);
    curve(black,[[1.237,.841,s*.476],[1.169,.841,s*.573],[1.132,.684,s*.573],
      [1.122,.391,s*.521],[1.019,.168,s*.333]],.022,12);
  }

  // Upright fire-tube boiler and bolted inspection covers.
  const bx=-.018;
  post(black,bx,.886,0,.474,.372,'y',40);
  post(ochre,bx,1.451,0,.469,.844,'y',48);
  post(iron,bx,1.968,0,.476,.267,'y',40);
  ferrule(iron,bx,.746,0,.441,.502,.074,'y',36);
  ferrule(black,bx,2.091,0,.442,.501,.059,'y',40);
  for(const y of [1.051,1.838]){
    ferrule(shade,bx,y,0,.454,.478,.09,'y',40);
    ferrule(brass,bx,y,0,.466,.487,.043,'y',40);
    ferrule(ochreHi,bx,y+(y<1.2?.071:-.071),0,.458,.474,.014,'y',40);
  }
  for(let i=0;i<20;i++){
    const a=i*pi/10;
    rivet(grey,bx+.441*Math.cos(a),2.127,.441*Math.sin(a),'y',.021);
  }
  for(const s of pair){
    post(shade,bx,1.452,.458*s,.176,.072,'z',24);
    post(iron,bx,1.452,.493*s,.152,.066,'z',24);
    post(black,bx,1.452,.532*s,.11,.027,'z',20);
    block(grey,bx,1.452,.554*s,.219,.056,.039,.011);
    rivet(brass,bx,1.452,.588*s,'z',.041);
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      rivet(brass,bx+.133*Math.cos(a),1.454+.133*Math.sin(a),.529*s,'z',.016);
    }
    curve(copper,[[.245,.85,.339*s],[.245,.847,.557*s],[.163,.789,.591*s],
      [-.308,.789,.591*s],[-.345,.869,.591*s],[-.345,1.212,.591*s],[-.361,1.212,.268*s]],.023,18);
    post(brass,-.348,1.04,.589*s,.04,.079,'y',8);
    post(bronze,.245,.849,.474*s,.041,.071,'z',8);
    post(black,.175,1.994,.445*s,.058,.082,'z',12);
    rivet(grey,.175,1.994,.493*s,'z',.039);
  }
  // Flared spark arrester with a recessed wire gauze.
  profile(black,bx,2.093,0,[[.29,0],[.292,.05],[.264,.073],[.182,.11],[.143,.179],
    [.146,.441],[.247,.547],[.27,.593],[.256,.669],[.188,.792],[.182,.828],[.142,.828],[.107,.531]],32);
  ferrule(bronze,bx,2.261,0,.143,.169,.039);
  ferrule(iron,bx,2.706,0,.233,.283,.043);
  ferrule(brass,bx,2.918,0,.138,.202,.044);
  post(soot,bx,2.863,0,.164,.019,'y',28);
  for(let j=-3;j<=3;j++){
    const x=j*.039;
    post(grey,bx+x,2.886,0,.005,Math.sqrt(.023-x*x)*2,'z',5);
  }
  for(const s of pair){
    post(bronze,bx-.258,2.156,s*.244,.071,.123);
    post(brass,bx-.258,2.25,s*.244,.048,.14);
    post(black,bx-.258,2.335,s*.244,.064,.039);
  }
  post(brass,.296,2.258,0,.039,.313);
  post(copper,.296,2.397,0,.064,.186);
  post(brass,.296,2.498,0,.071,.029);

  // Open-sided cab with a broad rolled canopy supported by gusseted uprights.
  for(let i=0;i<8;i++)block(wood,-.515-i*.117,.741,0,.112,.057,1.172,.005);
  block(ochre,-1.249,1.075,0,.385,.719,1.155,.036);
  block(shade,-1.249,1.403,0,.403,.085,1.188,.013);
  block(ochreHi,-1.249,1.454,0,.407,.049,1.195,.013);
  block(soot,-1.249,1.481,0,.337,.038,1.096,.014);
  for(let j=0;j<29;j++){
    const g=new THREE.DodecahedronGeometry(.077+.016*Math.sin(j*3.49));
    g.rotateY(j*3.185).rotateX(j*1.69).scale(.85,.83,1.25);
    put(g,j%3 ? black : soot,-1.247+.088*Math.sin(j*1.77),1.505+.031*Math.cos(j*.734),.461*Math.sin(j*2.87));
  }
  for(const s of pair){
    for(const x of [-1.39,-.462]){
      block(iron,x,1.615,.58*s,.053,1.838,.049,.009);
      for(const y of [1.392,2.29])post(brass,x,y,.58*s,.043,.047,'y',10);
      block(iron,x,2.441,.58*s,.087,.196,.081,.012);
      const dx=x<-.8?1:-1;
      rod(iron,[x,2.27,.58*s],[x+dx*.245,2.501,.58*s],.022);
      rod(iron,[x,2.299,.58*s],[x,2.581,.334*s],.022);
    }
    for(const x of [-1.04,-.533]){
      block(iron,x,.583,s*.628,.046,.359,.049,.006);
      curve(brass,[[x,.777,.602*s],[x,.807,.67*s],[x,1.467,.67*s],
        [x,1.527,.643*s],[x<-.8?-1.401:-.442,1.527,.573*s]],.021,14);
    }
    block(iron,-.785,.404,.651*s,.618,.06,.222,.009);
    block(grey,-.785,.413,.764*s,.566,.027,.021);
    block(iron,-.925,2.501,.579*s,1.225,.097,.074,.011);
    block(ochreHi,-.925,2.478,.621*s,1.197,.017,.017);
    block(iron,-1.445,1.024,.447*s,.036,.528,.067,.008);
    for(const y of [.828,1.226])rivet(brass,-1.466,y,.447*s,'x',.019);
  }
  const sh=new THREE.Shape().moveTo(-.727,2.479).quadraticCurveTo(0,2.781,.727,2.479)
    .lineTo(.727,2.535).quadraticCurveTo(0,2.842,-.727,2.535).closePath();
  const sheet=new THREE.ExtrudeGeometry(sh,{depth:1.214,bevelEnabled:true,bevelSize:.011,bevelThickness:.012,bevelSegments:1,curveSegments:12});
  put(sheet.rotateY(pi/2),roof,-1.542,0,0);
  const seam=new THREE.Shape().moveTo(-.714,2.538).quadraticCurveTo(0,2.841,.714,2.538)
    .lineTo(.714,2.558).quadraticCurveTo(0,2.876,-.714,2.558).closePath();
  for(const x of [-1.443,-.46]){
    const rib=new THREE.ExtrudeGeometry(seam,{depth:.039,bevelEnabled:false,curveSegments:12});
    put(rib.rotateY(pi/2),iron,x,0,0);
  }
  for(const s of pair)block(black,-.936,2.512,.721*s,1.256,.065,.059,.017);
  // A hand brake, pressure gauge and opening firedoor face the footplate.
  post(black,-.5,1.018,0,.21,.204,'x');
  post(iron,-.61,1.018,0,.158,.047,'x');
  block(grey,-.644,1.017,0,.047,.046,.38,.007);
  rivet(brass,-.674,1.015,.137,'x',.029);
  post(brass,-.488,1.714,.123,.103,.106,'x',24);
  post(lining,-.55,1.714,.123,.084,.018,'x',20);
  rod(black,[-.565,1.714,.123],[-.565,1.768,.094],.009);
  post(iron,-.933,1.157,-.356,.031,.801);
  post(black,-.933,1.576,-.356,.041,.296,'z');
  post(wood,-.933,1.632,-.237,.034,.134);
  curve(copper,[[-.388,1.421,-.167],[-.639,1.421,-.167],[-.639,.842,-.167],[-.639,.766,-.167]],.027,11);
  ferrule(orange,-.694,1.409,-.167,.084,.105,.023,'x',16);
  for(const a of [0,pi/2])rod(orange,[-.694,1.409+.09*Math.sin(a),-.167+.09*Math.cos(a)],
    [-.694,1.409-.09*Math.sin(a),-.167-.09*Math.cos(a)],.011,6);
  post(grey,-.667,1.409,-.167,.029,.081,'x');
  for(const [m,gs] of parts) {
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);
    mesh.name=m.name;
    engine.add(mesh);
  }
  return engine;
}
