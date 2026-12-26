import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.52, .37, 1];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'Sawmill headrig and roller feed';
  const batches = new Map();
  const tau = 2 * Math.PI;
  const mat = (name, color, metalness = .32, roughness = .48) =>
    new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
  function part(material, g, x, y, z) {
    g.translate(x,y,z);
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(g.index ? g.toNonIndexed() : g);
  }
  function box(m, x,y,z, w,h,d, r=.008, a=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    part(m,g.rotateZ(a),x,y,z);
  }
  function axis(g, dir) {
    if (dir === 'z') g.rotateX(Math.PI/2);
    if (dir === 'x') g.rotateZ(-Math.PI/2);
    return g;
  }
  function cyl(m, x,y,z, radius,len, dir='z', n=24, top=radius) {
    part(m,axis(new THREE.CylinderGeometry(top,radius,len,n),dir),x,y,z);
  }
  function turn(m, x,y,z, profile, dir='z', n=36) {
    const g = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)),n);
    part(m,axis(g,dir),x,y,z);
  }
  function rim(m, x,y,z, inner,outer,depth, dir='z', n=36, b=.004) {
    b = Math.min(b,depth*.29,(outer-inner)*.29);
    const s = depth/2;
    turn(m,x,y,z,[[inner,-s+b],[inner+b,-s],[outer-b,-s],[outer,-s+b],
      [outer,s-b],[outer-b,s],[inner+b,s],[inner,s-b],[inner,-s+b]],dir,n);
  }
  function profile(m, x,y,z, path, depth, bevel=.006, angle=0) {
    const shape = path.isShape ? path : new THREE.Shape(path.map(v => new THREE.Vector2(...v)));
    const g = new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel, bevelEnabled:!!bevel,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:6});
    g.translate(0,0,bevel-depth/2).rotateZ(angle);
    part(m,g,x,y,z);
  }
  // Saw marks and wandering latewood streaks in the stock.
  let seed = 4981;
  const noise = () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);
  function paint(m, w,h, draw) {
    if (typeof document === 'undefined') return;
    const sheet = document.createElement('canvas');
    sheet.width=w; sheet.height=h;
    const c = sheet.getContext('2d');
    c.fillStyle='white'; c.fillRect(0,0,w,h);
    draw(c);
    const tex = new THREE.CanvasTexture(sheet);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    m.map=tex;
  }
  function timber(name,color) {
    const m=mat(name,color,.03,.68);
    paint(m,512,128,c=>{
      for (let i=0;i<370;i++) {
        const y=noise()*132-2, x=noise()*640-200, l=.07+noise()**3;
        c.strokeStyle = 'rgba(93,39,11,'+(.035+noise()*.28)+')';
        c.lineWidth=.2+noise()**3*2;
        c.beginPath();
        for(let j=0;j<=32;j++) {
          const s=x+l*16*j;
          c.lineTo(s,y+1.7*Math.sin(s*.023+y*.13)+.65*Math.sin(s*.031+y*.57));
        }
        c.stroke();
      }
    });
    return m;
  }
  const oak = timber('Linseed oil on oak','#c88548');
  const aged = timber('Weathered heartwood','#9b5631');
  const metal = mat('Foundry green enamel','#236360',.37,.4);
  const edge = mat('Worn green paint','#418681',.34,.36);
  const iron = mat('Oil blackened wrought iron','#37414a',.63);
  const tin = mat('Roller steel','#90a1a6',.74,.33);
  const brass = mat('Gunmetal bronze','#e2a453',.64,.32);
  const ruby = mat('Red lead paint','#a23b27',.39,.4);
  const silver = mat('Burnished cutting edges','#e3edf3',.78,.32);
  const steel = mat('Ground saw plate','#b9c8d3',.68,.42);
  const bark = timber('Pine bark','#875034');
  const dark = timber('Inner bark fissures','#5d3423');
  const sap = mat('Fresh cut pine sapwood','#ffcf84',.04,.73);
  const heart = mat('Resin rings','#c68045',.02,.7);
  const nut=(x,y,z)=>cyl(brass,x,y,z,.024,.022,'z',6);
  // A braced timber bed, carried on two iron-shod sleepers.
  for (const s of [-1,1]) {
    const x=s*1.195;
    box(iron,x,.031,0,.38,.062,1.37,.015);
    box(aged,x,.116,0,.35,.15,1.32,.014);
    for(const t of [-1,1]){
      box(metal,x,.14,.586*t,.365,.151,.073,.009);
      cyl(brass,x,.224,.586*t,.036,.025,'y',6);
      box(oak,x,.328,t*.474,.235,.342,.215,.015);
      box(metal,x,.232,t*.474,.267,.087,.252,.008);
      box(iron,x,.415,t*.474,.25,.05,.231,.005);
      box(aged,s*.885,.285,t*.47,.59,.1,.139,.008,-s*.71);
      box(iron,x,.558,t*.582,.152,.243,.035,.007);
      for (const yy of [.50,.623]) nut(x,yy,.605*t);
    }
    box(aged,0,.156,s*.474,2.57,.135,.177,.01);
    box(oak,0,.562,s*.474,3.112,.23,.2,.014);
    box(iron,0,.679,s*.474,3.14,.037,.212,.004);
    for (const t of [-1,1]) {
      box(metal,1.483*t,.557,.474*s,.125,.247,.232,.009);
      for (const y of [.495,.618]) nut(1.483*t,y,.594*s);
    }
    // Flanged castings carry the feed rolls.
    for(const a of [-1,1]){
      const cx=a*1.236, z=.474*s;
      box(metal,cx,.72,z,.699,.063,.19);
      profile(metal,cx,.749,z,[[-.328,0],[-.328,.127],[-.292,.18],[-.188,.18],
        [-.143,.119],[-.097,.078],[.097,.078],[.143,.119],[.188,.18],[.292,.18],[.328,.127],[.328,0]],.132);
      box(edge,cx,.776,.547*s,.525,.02,.019,.004);
      for (const w of [-1,1]) {
        const xx=cx+w*.228;
        cyl(metal,xx,.878,.479*s,.115,.192);
        cyl(iron,xx,.878,.585*s,.079,.045);
        cyl(brass,xx,.878,.609*s,.057,.024);
        cyl(tin,xx,.878,.628*s,.035,.026,'z',8);
        cyl(iron,cx+w*.108,.756,z,.02,.02,'y',6);
      }
    }
    for (const X of [1.008,1.464]){
      const xx=X*s;
      cyl(iron,xx,.878,0,.046,1.17);
      cyl(tin,xx,.878,0,.112,.788,'z',32);
      for(const e of [-1,1]){
        cyl(iron,xx,.878,.372*e,.115,.035);
        cyl(metal,xx,.878,.392*e,.14,.032);
      }
    }
  }
  // A sliding guide with an oiler on the forward girt.
  const guideX=.57;
  box(iron,guideX,.702,.295,.153,.059,.53);
  box(metal,guideX,.81,.49,.132,.245,.148);
  box(edge,guideX,.934,.34,.136,.064,.436);
  cyl(brass,guideX,.95,.116,.056,.137,'z',12);
  cyl(iron,guideX,.95,.059,.039,.067);
  cyl(brass,guideX,.979,.491,.033,.062,'y',10);
  cyl(iron,guideX,1.014,.491,.042,.028,'y',16);
  nut(guideX,.81,.57);
  // Back journal and the stepped belt drum, keyed to the saw arbor.
  const sy=.959;
  for(const z of [-.48,-.194]) {
    box(metal,0,.742,z,.568,.09,.174,.015);
    profile(metal,0,.755,z,[[-.253,0],[-.147,.23],[-.106,.268],[.106,.268],[.147,.23],[.253,0]],.147,.011);
    cyl(edge,0,sy,z,.158,.188);
    box(iron,0,sy,z,.43,.047,.173);
    for(const x of [-.183,.183]) cyl(brass,x,sy+.048,z,.024,.057,'y',6);
    cyl(brass,0,1.127,z,.041,.062,'y',12,.06);
  }
  box(iron,0,.685,-.32,.481,.053,.525);
  cyl(iron,0,sy,-.399,.072,1.052);
  cyl(ruby,0,sy,-.732,.279,.243,'z',40);
  cyl(iron,0,sy,-.732,.284,.207,'z',40);
  cyl(metal,0,sy,-.866,.122,.079);
  cyl(brass,0,sy,-.909,.09,.038,'z',8);
  // A coarse 32-tooth rip plate with deep gullets and alternating set.
  paint(steel,768,768,c=>{
    const g=c.createLinearGradient(250,10,440,730);
    g.addColorStop(0,'#fff');g.addColorStop(.36,'#cbd4df');
    g.addColorStop(.56,'#faffff');g.addColorStop(1,'#9c9bad');
    c.fillStyle=g;c.fillRect(0,0,768,768);
    for(let i=0;i<650;i++) {
      c.beginPath();
      const a=noise()*tau;
      c.arc(384,384,noise()*384,a,a+.04+noise()*tau);
      c.strokeStyle=i%2?'rgba(43,51,67,.17)':'rgba(249,249,249,.36)';
      c.lineWidth=noise()*.92+.19;c.stroke();
    }
  });
  const plate=new THREE.Shape();
  const polar=(i,r)=>[Math.cos(i*tau/32)*r, Math.sin(i*tau/32)*r];
  plate.moveTo(...polar(0,.728));
  for(let i=0;i<32;i++){
    plate.lineTo(...polar(i+.42,.824));
    plate.lineTo(...polar(i+.59,.824));
    plate.lineTo(...polar(i+.49,.745));
    plate.quadraticCurveTo(...polar(i+.53,.68), ...polar(i+.8,.703));
    plate.lineTo(...polar(i+1,.728));
    profile(silver,0,sy,0,[polar(i+.348,.81),polar(i+.414,.826),polar(i+.61,.826),polar(i+.565,.805)],.023,0);
  }
  const disk=new THREE.ExtrudeGeometry(plate,{depth:.016,bevelEnabled:false,curveSegments:3});
  const uv=disk.attributes.uv, p=disk.attributes.position;
  for(let k=0;k<p.count;k++) uv.setXY(k,.5+p.getX(k)/1.66,.5+p.getY(k)/1.66);
  part(steel,disk,0,sy,-.008);
  for(const s of [-1,1]){
    cyl(iron,0,sy,.021*s,.219,.027,'z',48);
    cyl(ruby,0,sy,.047*s,.199,.035,'z',44);
    rim(brass,0,sy,.063*s,.176,.187,.011,'z',44);
    for(let k=0;k<8;k++)nut(Math.cos(k*tau/8)*.148,sy+Math.sin(k*tau/8)*.148,.07*s);
  }
  cyl(iron,0,sy,.083,.103,.058);
  cyl(brass,0,sy,.119,.083,.055,'z',6);
  cyl(tin,0,sy,.152,.051,.025);
  // Five-spoke hand feed and its turned wooden crank.
  const X=1.008,Y=.878,Z=.699;
  cyl(iron,X,Y,.665,.031,.173);
  rim(ruby,X,Y,Z,.198,.241,.054,'z',40,.009);
  rim(brass,X,Y,Z+.025,.217,.225,.008,'z',40);
  for(let i=0;i<5;i++){
    const a=tau*i/5-.83;
    box(ruby,X+.121*Math.cos(a),Y+.121*Math.sin(a),Z,.181,.031,.031,.007,a);
  }
  cyl(ruby,X,Y,Z,.069,.079);cyl(brass,X,Y,Z+.049,.043,.038,'z',6);
  const hx=X+.217*Math.cos(-.83),hy=Y+.217*Math.sin(-.83);
  cyl(iron,hx,hy,.815,.021,.208);
  cyl(aged,hx,hy,.837,.037,.153,'z',16,.044);
  cyl(brass,hx,hy,.918,.027,.019);
  // Timber on the infeed. Raised bark strips, offset pith and cut rings.
  const ly=1.282, lx=-1.272;
  cyl(bark,lx,ly,0,.296,.864,'x',28,.29);
  for(let i=0;i<28;i++){
    const a=i*tau/28, h=.013+noise()*.026;
    const ridge = new RoundedBoxGeometry(.825+noise()*.034,h,.042+noise()*.025,1,.006);
    const attr=ridge.attributes.position;
    for (let j=0;j<attr.count;j++) {
      const x=attr.getX(j), h0=attr.getY(j), t=attr.getZ(j);
      attr.setXYZ(j,x,h0-.008*x,t*(1+.8*x*Math.sin(i))+.014*Math.cos(5*x+i*.4));
    }
    part(i%4?bark:dark,ridge.rotateX(a),lx,ly+.292*Math.cos(a),.292*Math.sin(a));
    const l=.095+noise()*.29;
    const chip=new THREE.BoxGeometry(l,.021,.004+noise()*.011);
    const u=.285+h*.5;
    part(dark,chip.rotateY(.106*Math.cos(i)).rotateX(a),lx+.36*noise()-.18,ly+u*Math.cos(a),u*Math.sin(a));
  }
  for(const s of [-1,1]) {
    const x=lx+s*.433;
    cyl(sap,x,ly,0,.266,.004,'x',40);
    cyl(heart,x+.003*s,ly-.016,.016,.166,.003,'x',40);
    for(let i=1;i<=7;i++){
      const r=.031*i;
      const g=new THREE.RingGeometry(r,r+.005,36);
      part(i<6?sap:heart,g.rotateY(s*Math.PI/2),x+.005*s,ly-.016,.016);
    }
    cyl(heart,x+.005*s,ly-.016,.016,.02,.008,'x',16);
  }
  for (const [material,parts] of batches) {
    const mesh = new THREE.Mesh(mergeGeometries(parts),material);
    mesh.name = material.name;
    prop.add(mesh);
  }
  return prop;
}
