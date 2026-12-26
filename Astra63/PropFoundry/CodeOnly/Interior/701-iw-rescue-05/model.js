import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.58,.44,1];
const pitch=.224;
const hingeName='Sand chest lid at rear hinge';

export function setState(root,active) {
  const lid=root.getObjectByName(hingeName);
  lid.rotation.x=active?-1.674:pitch;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='Emergency fire sand chest';
  const V=THREE.Vector3, pi=Math.PI;
  const hingeY=.771,hingeZ=-.312;
  const top=z=>hingeY-.027-(z-hingeZ)*Math.tan(pitch);
  let seed=1906;
  function rnd(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function paint(w,h,draw) {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=6;return t;
  }
  function enamel(c,w,h) {
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#a73324');g.addColorStop(.21,'#c1452d');
    g.addColorStop(.8,'#b53625');g.addColorStop(1,'#922618');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<260;i++) {
      const x=rnd()*w;
      c.fillStyle=rnd()<.5?'#44271409':'#fdb36d0c';
      c.fillRect(x,0,rnd()*10+.4,h*rnd());
    }
    for(let i=0;i<8800;i++) {
      c.fillStyle=i%2?'#67391c1e':'#ffce8e15';
      c.fillRect(rnd()*w,rnd()*h,1+rnd()*3,.4+2*rnd());
    }
  }
  // Hand-drawn slab lettering, following the face of the bin rather than
  // a separate sign. All the lettering and lining wear with the enamel.
  const frontMap=paint(1024,480,(c,w,h)=>{
    enamel(c,w,h);
    const ivory='#ffe4af', gold='#dda15a', shade='#6e241d';
    function border(x,y,width,height,r,color,weight) {
      c.beginPath();c.moveTo(x+r,y);c.lineTo(x+width-r,y);
      c.quadraticCurveTo(x+width-r,y+r,x+width,y+r);c.lineTo(x+width,y+height-r);
      c.quadraticCurveTo(x+width-r,y+height-r,x+width-r,y+height);
      c.lineTo(x+r,y+height);c.quadraticCurveTo(x+r,y+height-r,x,y+height-r);
      c.lineTo(x,y+r);c.quadraticCurveTo(x+r,y+r,x+r,y);
      c.closePath();c.strokeStyle=color;c.lineWidth=weight;c.stroke();
    }
    border(18,18,988,444,29,gold,6);
    border(32,32,960,416,27,'#ffe2a3',2.6);
    const letters={
      F:'M1 0H87V35H70L64 19H33V50H49L53 40H65V80H53L49 69H33V102H50V120H1V102H11V18H1Z',
      I:'M18 0H72V18H56V102H72V120H18V102H34V18H18Z',
      R:'M0 0H59Q85 0 85 25V41Q85 60 65 64L81 101H91V120H60L39 69H33V102H43V120H0V102H10V18H0Z M33 19V50H53Q62 50 62 42V28Q62 19 53 19Z',
      E:'M1 0H87V34H70L64 19H33V50H48L52 40H65V80H52L48 69H33V101H66L71 84H88V120H1V102H10V18H1Z',
      S:'M81 5V37H64L60 21Q50 16 33 19Q23 21 24 32Q25 40 39 45L63 54Q86 63 86 84V93Q86 121 45 121Q20 121 4 113V80H22L26 98Q35 104 53 101Q64 99 63 88Q62 78 45 73L22 64Q3 56 3 34V25Q3 -1 45 -1Q67 -1 81 5Z',
      A:'M-3 120V102H5L30 0H60L86 102H94V120H54V102H63L59 84H31L27 102H36V120Z M35 65H55L45 21Z',
      N:'M0 0H33L67 73V18H58V0H96V18H87V120H64L29 46V102H39V120H0V102H9V18H0Z',
      D:'M1 0H53Q89 0 89 34V86Q89 120 53 120H1V102H10V18H1Z M33 19V101H49Q66 101 66 84V36Q66 19 49 19Z'
    };
    function word(text,y,scale,gap) {
      const x=w/2-((text.length-1)*gap+90)*scale/2;
      for(const [dy,color] of [[4,shade],[0,ivory]]) {
        c.save(); c.translate(x,y+dy);c.scale(scale,scale);c.fillStyle=color;
        for(const ch of text){ c.fill(new Path2D(letters[ch]),'evenodd');c.translate(gap,0); }
        c.restore();
      }
    }
    word('FIRE',66,.79,123);word('SAND',196,1.77,112);
    for(const s of [-1,1]){
      c.save();c.translate(512+s*306,116); c.scale(s,1);
      c.fillStyle=gold;
      c.beginPath(); c.moveTo(-91,-7);c.lineTo(128,-3);c.lineTo(128,3);c.lineTo(-91,7);c.closePath();c.fill();
      c.translate(-96,0);c.rotate(pi/4);c.fillStyle=ivory;c.fillRect(-10,-10,20,20);c.restore();
    }
    for(let i=0;i<2500;i++){
      c.fillStyle=i%3?'#ac332844':'#99291b82';
      c.fillRect(rnd()*w,rnd()*h,.3+rnd()*4,.4+rnd()*3);
    }
    for(let k=0;k<150;k++) {
      const x=rnd()*w,y=(k%2?h:0)+(k%2?-1:1)*rnd()*10;
      c.fillStyle=k%2?'#81503b':'#d68a50'; c.fillRect(x,y,1+rnd()*11,1+rnd()*4);
    }
  });
  const lidMap=paint(1024,640,(c,w,h)=>{
    enamel(c,w,h);
    c.strokeStyle='#f5bd75'; c.lineWidth=5;c.strokeRect(28,27,w-56,h-54);
    c.strokeStyle='#8c2519'; c.lineWidth=7;c.strokeRect(14,13,w-28,h-26);
    // A simple fire brigade device on the lid.
    c.translate(w/2,h/2-21);
    for(const r of [145,135]){
      c.beginPath();c.arc(0,0,r,0,2*pi);c.strokeStyle='#f2be77';c.lineWidth=r===145?5:2;c.stroke();
    }
    c.fillStyle='#ffe6b1';
    c.fill(new Path2D('M-3 105 C-80 93 -100 27 -62 -26 Q-62 1 -42 6 C-60 -52 5 -61 -16 -116 C52 -83 17 -38 52 -27 Q62 -42 57 -58 C118 9 83 96 17 104 C62 66 16 34 23 5 Q3 19 4 47 Q-20 31 -16 6 C-45 44 -39 75 -3 105Z'));
    for(let i=0;i<490;i++){
      c.fillStyle='#a92e2275';c.fillRect(rnd()*320-160,rnd()*320-160,1+rnd()*4,1+rnd()*2);
    }
  });
  const sandMap=paint(768,384,(c,w,h)=>{
    c.fillStyle='#dcb779';c.fillRect(0,0,w,h);
    const colors=['#f8da9e','#e8c285','#a7794a','#c6955d','#f0d690'];
    for(let i=0;i<46000;i++){
      c.fillStyle=colors[Math.floor(rnd()*5)];c.fillRect(rnd()*w,rnd()*h,rnd()*2.3+.5,rnd()*2+.6);
    }
  });

  function mat(name,color,roughness=.58,metalness=.23,map=null) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const vermilion=mat('Fire brigade vermilion','#b83d27',.53,.27);
  const red=mat('Stoved scarlet enamel','#c3462e',.49,.32);
  const ox=mat('Oxide undercoat','#872d20',.69,.17);
  const lidPaint=mat('Painted flame device',lidMap?'#ffffff':'#ba3927',.56,.18,lidMap);
  const stencil=mat('Lettered fire sand enamel',frontMap?'#ffffff':'#b73925',.6,.18,frontMap);
  const rust=mat('Oxidized corners','#8d5031',.7,.25);
  const steel=mat('Oiled dark steel','#344348',.46,.57);
  const steelEdge=mat('Rubbed iron edges','#637477',.42,.54);
  const brass=mat('Cast bronze fittings','#c48b42',.41,.61);
  const gold=mat('Polished brass caps','#e3b966',.36,.58);
  const zinc=mat('Galvanized scoop','#8c9fa3',.51,.51);
  const interior=mat('Galvanized lining','#60757b',.57,.42);
  const sand=mat('Dry fire sand',sandMap?'#ffffff':'#dbad65',.93,0,sandMap);
  const ash=mat('Waxed ash handle','#c38649',.71,.01);
  const walnut=mat('Oiled wooden grips','#86502c',.69,.01);
  const shadow=mat('Tarred lid seal','#3a312e',.84,.04);

  const body=new THREE.Group(),lid=new THREE.Group(),scoop=new THREE.Group();
  body.name='Sand hopper and fixed hardware';lid.name=hingeName;scoop.name='Removable fire scoop at grip';
  lid.position.set(0,hingeY,hingeZ);
  scoop.position.set(.636,.85,.054);
  root.add(body,lid,scoop);
  const bins=new Map();
  let current=body;
  function add(g,m,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(!bins.has(current)) bins.set(current,new Map());
    const store=bins.get(current);
    if(!store.has(m))store.set(m,[]);
    store.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=.004){
    add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function rod(m,a,b,r,n=10,rEnd=r) {
    const p=new V(...a),q=new V(...b);
    const g=new THREE.CylinderGeometry(rEnd,r,p.distanceTo(q),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),q.clone().sub(p).normalize()));
    add(g,m,...p.lerp(q,.5).toArray());
  }
  function tube(m,path,r,n=16,steps=8) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(p=>new V(...p))),n,r,steps,false),m);
  }
  function skin(m,pts,z0,z1) {
    const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    add(new THREE.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false}),m,0,0,z0);
  }
  function sidePanel(m,x,d,y0,y1,z0,z1,r) {
    const g=r?new RoundedBoxGeometry(d,y1-y0,z1-z0,1,r):new THREE.BoxGeometry(d,y1-y0,z1-z0);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const z=p.getZ(i)+(z0+z1)/2;
      const k=p.getY(i)/(y1-y0)+.5;
      p.setY(i,y0+k*(top(z)-(top(0)-y1)-y0));
    }
    g.computeVertexNormals();add(g,m,x,0,(z0+z1)/2);
  }
  function faceBolt(x,y,z,s=1,r=.011){
    rod(steel,[x,y,z-s*.002],[x,y,z+s*.004],r*1.27,10);
    rod(brass,[x,y,z+s*.003],[x,y,z+s*.011],r,6);
  }

  // Riveted sheet bin with a sloped mouth and broad splayed feet.
  block(steel,0,.121,0,1.052,.057,.593,.012);
  block(ox,0,.154,0,1.036,.043,.589,.009);
  for(const sx of [-1,1])for(const sz of [-1,1]) {
    const x=.447*sx,z=.227*sz;
    block(steel,x,.014,z,.15,.028,.128,.006);
    block(steelEdge,x,.031,z,.138,.014,.118,.003);
    block(steel,x,.065,z,.107,.075,.092,.008);
    block(brass,x,.089,z,.116,.015,.102,.003);
  }
  for(const s of [-1,1]){
    const z=.281*s;
    const t=top(z);
    block(vermilion,0,(t+.142)/2,z,.998,t-.142,.022,.005);
    block(interior,0,(t+.15)/2,.268*s,.986,t-.15,.005,0);
    block(steel,0,t-.008,.287*s,1.057,.029,.044,.005);
    block(steelEdge,0,t+.003,.292*s,1.061,.013,.041,.003);
    block(red,0,.186,.295*s,1.032,.044,.023,.006);
    block(rust,0,.162,.299*s,.972,.009,.014,.002);
    sidePanel(vermilion,s*.504,.024,.141,top(0),-.288,.288,.006);
    sidePanel(interior,s*.491,.006,.152,top(0)-.003,-.267,.267,0);
    block(red,s*.52,.182,0,.022,.052,.586,.006);
    const rail=new RoundedBoxGeometry(.039,.036,.626,1,.005);
    rail.rotateX(pitch);add(rail,steel,s*.515,top(0)-.006,0);
    const rim=new RoundedBoxGeometry(.044,.014,.631,1,.003);
    rim.rotateX(pitch);add(rim,steelEdge,s*.517,top(0)+.005,0);
    for(const end of [-1,1]) {
      const Z=end*.28,Y=top(Z)-.025;
      block(ox,.487*s,(Y+.149)/2,.301*end,.066,Y-.149,.02,.005);
      block(red,.509*s,(Y+.145)/2,.29*end,.028,Y-.145,.052,.004);
      block(red,.521*s,(Y+.143)/2,.269*end,.019,Y-.143,.061,.004);
      for(let i=0;i<4;i++) {
        const y=.194+(Y-.228)*i/3;
        faceBolt(.478*s,y,.31*end,end);
        rod(brass,[.527*s,y,.255*end],[.539*s,y,.255*end],.01,8);
      }
    }
  }
  // The front is painted directly over a pressed sheet panel.
  block(ox,0,.396,.293,.907,.393,.021,.01);
  block(vermilion,0,.396,.301,.891,.386,.016,.008);
  add(new THREE.PlaneGeometry(.884,.378),stencil,0,.396,.3096);
  block(ox,0,.446,-.294,.908,.475,.024,.012);
  block(vermilion,0,.446,-.304,.887,.457,.018,.009);
  for(const x of [-.279,.279]) {
    block(red,x,.45,-.318,.042,.398,.02,.009);
    for(const y of [.284,.599])faceBolt(x,y,-.327,-1,.009);
  }
  // Fixed lifting bow on the side opposite the shovel.
  for(const z of [-.117,.117]) {
    block(steel,-.525,.461,z,.028,.116,.061,.007);
    for(const y of [.421,.5])rod(brass,[-.536,y,z],[-.546,y,z],.01,6);
  }
  tube(brass,[[-.533,.464,-.117],[-.579,.46,-.117],[-.608,.435,-.091],
    [-.609,.435,0],[-.608,.435,.091],[-.579,.46,.117],[-.533,.464,.117]],.014,20);
  rod(walnut,[-.61,.435,-.074],[-.61,.435,.074],.021,14);

  // A continuous sand surface with a scoop hollow and a low heap at the back.
  const bed=new THREE.PlaneGeometry(.981,.54,38,21);
  bed.rotateX(-pi/2);
  const bp=bed.attributes.position;
  for(let i=0;i<bp.count;i++) {
    const x=bp.getX(i),z=bp.getZ(i);
    const mound=.06*Math.exp(-((x+.23)**2/.069+(z+.079)**2/.03));
    const dip=.054*Math.exp(-((x-.193)**2/.018+(z-.08)**2/.024));
    const ripple=.004*Math.sin(22*x+9*z)+.003*Math.sin(37*z-12*x);
    bp.setY(i,.559-z*.073+mound-dip+ripple+(rnd()-.5)*.006);
  }
  bed.computeVertexNormals();add(bed,sand);

  // Knuckles alternate between body and lid, about the same physical hinge.
  for(const sx of [-1,1]) {
    const x=sx*.34;
    block(steel,x,.711,-.307,.081,.107,.032,.008);
    faceBolt(x,.674,-.324,-1,.013);
    for(const dir of [-1,1]){
      rod(steel,[x+.043*dir,hingeY,hingeZ],[x+.093*dir,hingeY,hingeZ],.029,14);
      rod(brass,[x+.093*dir,hingeY,hingeZ],[x+.103*dir,hingeY,hingeZ],.023,10);
      block(steel,x+.066*dir,.745,-.31,.044,.047,.033,.005);
    }
  }
  // The lid is built in hinge coordinates. The brass bow lifts the entire lid.
  current=lid;
  block(shadow,0,-.02,.325,1.049,.017,.618,.004);
  block(ox,0,-.005,.333,1.102,.036,.678,.009);
  block(red,0,.013,.333,1.099,.028,.679,.009);
  block(interior,0,-.026,.319,.969,.01,.543,.004);
  add(new THREE.PlaneGeometry(1.074,.654).rotateX(-pi/2),lidPaint,0,.0275,.332);
  block(red,0,-.017,.671,1.102,.072,.025,.006);
  block(brass,0,-.038,.684,1.081,.01,.007,.002);
  for(const s of [-1,1]) {
    block(red,s*.543,-.012,.348,.022,.062,.655,.005);
    block(ox,s*.543,-.038,.346,.025,.012,.636,.003);
    const x=s*.34;
    rod(steelEdge,[x-.043,0,0],[x+.043,0,0],.029,16);
    for(const t of [-.033,.033])rod(brass,[x+t-.005,0,0],[x+t+.005,0,0],.031,12);
    block(steel,x,.032,.123,.066,.016,.219,.006);
    rod(steel,[x,.025,.23],[x,.042,.23],.032,14);
    for(const z of [.076,.226])rod(gold,[x,.037,z],[x,.049,z],.011,6);
    block(red,x,.032,.421,.046,.023,.306,.01);
    block(steelEdge,x,-.04,.319,.033,.018,.497,.006);
    block(steel,s*.124,.033,.548,.067,.016,.091,.008);
    for(const z of [.52,.576])rod(gold,[s*.124,.039,z],[s*.124,.047,z],.009,6);
    rod(brass,[s*.124,.039,.548],[s*.124,.067,.548],.021,12);
  }
  tube(brass,[[-.124,.043,.548],[-.123,.093,.548],[-.098,.108,.548],
    [0,.108,.548],[.098,.108,.548],[.123,.093,.548],[.124,.043,.548]],.013,20);
  rod(walnut,[-.082,.108,.548],[.082,.108,.548],.023,16);
  for(const s of [-1,1])rod(gold,[.076*s,.108,.548],[.092*s,.108,.548],.024,12);

  // Spring clips leave a clear outward path to remove the scoop.
  current=body;
  for(const y of [.402,.561]){
    block(steel,.526,y,.054,.029,.072,.129,.007);
    for(const z of [.009,.099])rod(gold,[.534,y,z],[.548,y,z],.009,6);
    block(steelEdge,.57,y,.054,.087,.032,.054,.006);
    const clip=new THREE.TorusGeometry(.028,.006,7,18,pi*1.52);
    clip.rotateZ(.24*pi);clip.rotateX(pi/2);
    add(clip,brass,.636,y,.054);
  }
  // Shovel local origin is the centre of the hand grip.
  current=scoop;
  rod(ash,[0,-.551,0],[0,-.132,0],.021,16,.024);
  rod(steel,[0,-.555,0],[0,-.488,0],.03,12,.024);
  rod(brass,[0,-.499,0],[0,-.479,0],.027,12);
  rod(steel,[0,-.161,0],[0,-.112,0],.026,12);
  rod(brass,[0,-.166,0],[0,-.15,0],.028,12);
  for(const s of [-1,1]){
    tube(steel,[[0,-.119,0],[s*.031,-.096,0],[s*.063,-.059,0],[s*.067,0,0]],.011,10);
    rod(brass,[s*.06,0,0],[s*.079,0,0],.019,10);
    rod(steel,[s*.06,0,0],[s*.084,0,0],.01,8);
  }
  rod(ash,[-.061,0,0],[.061,0,0],.019,14);
  skin(zinc,[[-.089,-.766],[-.089,-.585],[-.057,-.55],[.057,-.55],[.089,-.585],[.089,-.766]],-.014,.001);
  for(const s of [-1,1]){
    const profile=new THREE.Shape();
    profile.moveTo(-.011,-.764);profile.lineTo(.079,-.667);
    profile.lineTo(.078,-.605);profile.lineTo(.01,-.581);profile.lineTo(-.011,-.581);
    profile.closePath();
    const lip=new THREE.ExtrudeGeometry(profile,{depth:.009,bevelEnabled:false});
    lip.rotateY(-pi/2);add(lip,zinc,s*.086+.0045,0,0);
    rod(steelEdge,[s*.086,-.764,-.006],[s*.086,-.665,.079],.005,8);
    rod(steelEdge,[s*.086,-.665,.079],[s*.086,-.601,.079],.005,8);
    rod(brass,[s*.045,-.588,.002],[s*.045,-.588,.013],.008,8);
  }
  block(steelEdge,0,-.761,-.005,.189,.017,.023,.004);
  skin(steel,[[-.022,-.528],[-.036,-.59],[0,-.649],[.036,-.59],[.022,-.528]],-.003,.012);
  for(const y of [-.57,-.615])rod(brass,[0,y,.009],[0,y,.018],.009,8);

  for(const [part,bucket] of bins)for(const [m,geometries] of bucket) {
    const mesh=new THREE.Mesh(mergeGeometries(geometries),m);
    mesh.name=m.name;part.add(mesh);
  }
  setState(root,false);
  return root;
}
