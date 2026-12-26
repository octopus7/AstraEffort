import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [1.06, .59, 1];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'Cast iron thickness planer';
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
    const shape = path.type === 'Shape' ? path : new THREE.Shape(path.map(v => new THREE.Vector2(...v)));
    const g = new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel, bevelEnabled:!!bevel,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:11});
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
  // Spur gears share one pitch. The mating pinion starts half a tooth out of phase.
  function spur(m,x,y,z,count,pitch,thick,phase=0,windows=0) {
    const radius=count*pitch;
    const contour = new THREE.Shape();
    for(let i=0;i<count;i++) {
      for (const [t,add] of [[-.39,-1.82],[-.153,1.37],[.153,1.37],[.39,-1.82]]) {
        const a=(i+t+phase)*tau/count, r=radius+add*pitch;
        if (i===0 && t<-.38) contour.moveTo(r*Math.cos(a),r*Math.sin(a));
        else contour.lineTo(r*Math.cos(a),r*Math.sin(a));
      }
    }
    contour.closePath();
    for (let i=0;i<windows;i++){
      const a=tau*i/windows+.071;
      const h=new THREE.Path();
      h.absarc(.575*radius*Math.cos(a),.575*radius*Math.sin(a),radius*.209,0,tau,false);
      contour.holes.push(h);
    }
    profile(m,x,y,z,contour,thick,.0014);
  }
  const body=mat('Petrol blue stove enamel','#29566c',.4,.43);
  const edge=mat('Planer casting lip','#487e8d',.41,.46);
  const iron=mat('Graphite bearing iron','#323d49',.55,.47);
  const red=mat('Vermilion cutter hood','#b43f27',.36,.39);
  const worn=mat('Burnt red enamel','#d3663b',.31,.41);
  const brass=mat('Bronze screw nuts','#e7ac5e',.66,.33);
  const yellow=mat('Aged cream pinstriping','#e8ca92',.25,.53);
  const steel=mat('Polished bed iron','#99aab0',.63,.35);
  const gear=mat('Cast steel gears','#64747d',.63,.42);
  const handle=mat('Dark pearwood','#713720',.15,.33);
  const oak=timber('Freshly planed oak','#e9ae65');
  const raw=timber('Rough sawn oak','#ce864a');
  const shaving=mat('Curled oak shavings','#eaad5e',.03,.7);
  const hex=(x,y,z,r=.021)=>cyl(brass,x,y,z,r,.023,'z',6);
  // Two flared end frames tied by arched stretchers and ribbed girders.
  for(const s of [-1,1]){
    const x=.508*s,z=.435*s;
    box(iron,x,.021,0,.322,.042,1.133,.012);
    box(body,x,.062,0,.298,.065,1.106,.014);
    box(edge,x,.097,0,.274,.027,1.085,.009);
    box(body,x,.167,0,.164,.125,.873,.011);
    box(iron,x,.202,0,.173,.03,.84,.008);
    box(body,0,.277,z,.889,.143,.117,.011);
    box(edge,0,.222,z,.859,.035,.135,.005);
    box(edge,0,.34,z,.842,.036,.137,.006);
    box(body,0,.639,z,.895,.109,.117,.011);
    box(edge,0,.69,z,.842,.03,.14,.006);
    box(iron,0,.656,z,.265,.192,.195,.023);
    box(body,0,.649,z,.215,.19,.224,.021);
    cyl(gear,0,.497,z,.04,.367,'y',18);
    for(let i=0;i<12;i++)cyl(steel,0,.372+i*.016,z,.046,.007,'y',15);
    cyl(brass,0,.355,z,.067,.073,'y',8);
    cyl(brass,0,.556,z,.065,.063,'y',8);
    for(const t of [-1,1]){
      const q=.43*t;
      for(const dx of [-.104,.104])cyl(brass,x+dx,.117,t*.511,.026,.03,'y',6);
      const leg=[[-.627,.094],[-.343,.094],[-.359,.185],[-.336,.715],
        [-.53,.731],[-.532,.455],[-.565,.261]];
      profile(body,0,0,q,leg.map(([u,v])=>[-u*s,v]),.165,.013);
      profile(iron,0,0,.516*t,[[.418,.193],[.534,.193],[.494,.387],[.479,.625],[.383,.625]]
        .map(([u,v])=>[u*s,v]),.013,.004);
      box(edge,s*.453,.157,q,.302,.074,.201,.006);
      box(edge,s*.434,.64,q,.213,.105,.189,.008);
      for(const y of [.16,.642])hex(s*.445,y,.541*t,.024);
      box(yellow,.444*s,.38,.525*t,.012,.231,.006,.002,s*.079);
      // Curved cast brackets under the bed extensions.
      const bracket=new THREE.Shape();
      bracket.moveTo(s*.472,.449);
      bracket.bezierCurveTo(s*.587,.46,s*.672,.659,s*.951,.699);
      bracket.lineTo(s*.951,.747); bracket.lineTo(s*.46,.747);bracket.closePath();
      profile(body,0,0,t*.334,bracket,.076);
      box(iron,s*.794,.753,t*.334,.614,.079,.092,.008);
    }
    // A roller let into each table end.
    cyl(gear,1.053*s,.793,0,.048,.797,'z',20);
    for(const t of [-1,1]){
      cyl(body,1.053*s,.779,.377*t,.061,.065);
      hex(1.053*s,.78,.413*t);
    }
    box(body,0,.782,.36*s,2.108,.065,.079,.009);
  }
  box(iron,0,.798,0,2.032,.051,.779);
  box(steel,0,.83,0,2.011,.031,.788,.007);
  for(const z of [-.314,.314])box(gear,0,.846,z,1.995,.003,.016,0);
  // Gib slides, press roller journals and the four spring adjusters.
  const yRoll=1.026;
  for(const s of [-1,1]){
    const z=s*.448;
    box(body,0,.733,z,1.132,.096,.196,.012);
    box(edge,0,.778,z,1.203,.04,.216,.007);
    profile(body,0,0,z,[[-.537,.782],[-.537,1.111],[-.477,1.166],[-.181,1.166],
      [-.098,1.24],[.098,1.24],[.181,1.166],[.477,1.166],[.537,1.111],[.537,.782]],.15,.012);
    box(iron,0,.826,z+.072*s,1.043,.057,.043,.005);
    box(edge,0,.868,z+.068*s,.997,.033,.04,.005);
    cyl(gear,.3*s,yRoll,0,.103,.821,'z',32);
    cyl(iron,.3*s,yRoll,0,.049,1.306,'z',20);
    for(const t of [-1,1]){
      const x=.3*t;
      box(iron,.346*t,1.169,z,.314,.064,.183,.012);
      box(edge,.346*t,1.196,z,.294,.025,.161,.006);
      box(steel,.486*t,.985,z+.08*s,.035,.304,.024,.005);
      box(body,.3*t,1.024,z+.076*s,.228,.233,.054,.015);
      cyl(iron,x,yRoll,z+.101*s,.096,.087);
      hex(.493*t,.92,z+.096*s);
      cyl(iron,x,1.235,z,.056,.101,'y',14);
      cyl(brass,x,1.222,z,.073,.039,'y',6);
      cyl(brass,x,1.283,z,.063,.045,'y',6);
      cyl(steel,x,1.313,z,.028,.024,'y',12);
      cyl(brass,.457*t,1.218,z,.018,.032,'y',6);
      cyl(steel,x,yRoll,.31*s,.106,.036,'z',28);
    }
    // Fine flutes on the infeed, a smooth outfeed roller.
    if (s<0) for (let k=0;k<22;k++) {
      const a=k*tau/22;
      box(steel,-.3+.101*Math.cos(a),yRoll+.101*Math.sin(a),0,.011,.017,.595,0,a);
    }
    cyl(iron,0,yRoll,z,.128,.205);
  }
  // Arched cutter hood with a rolled lip and raised ribs.
  const hood=new THREE.Shape();
  hood.moveTo(-.179,1.02);
  hood.lineTo(-.179,1.108);
  hood.bezierCurveTo(-.179,1.35,.174,1.35,.174,1.108);
  hood.lineTo(.174,1.02);
  hood.closePath();
  profile(red,0,0,0,hood,.785,.016);
  for (const z of [-.344,-.268,.268,.344]) {
    profile(worn,0,.021,z,hood,.041,.014);
  }
  for(const x of [-.174,.174]){
    box(worn,x,1.145,0,.058,.034,.775,.008);
    for (const z of [-.216,0,.216])cyl(brass,x,1.169,z,.017,.023,'y',6);
  }
  cyl(gear,0,yRoll,0,.101,.72,'z',32);
  cyl(steel,0,yRoll,0,.052,1.35);
  // Bronze-lined feed wheels flank the high-speed cutter pinion.
  for(const s of [-1,1]){
    const x=.3*s;
    spur(gear,x,yRoll,.607,24,.3/36,.064,0,6);
    rim(brass,x,yRoll,.637,.159,.178,.018,'z',40);
    cyl(body,x,yRoll,.649,.082,.055);
    cyl(steel,x,yRoll,.677,.06,.021);
    hex(x,yRoll,.698,.046);
    cyl(brass,x,yRoll,-.609,.068,.077);
    cyl(iron,x,yRoll,-.661,.047,.039,'z',8);
  }
  spur(brass,0,yRoll,.607,12,.3/36,.068,.5);
  cyl(iron,0,yRoll,.67,.055,.072,'z',12);
  cyl(steel,0,yRoll,.72,.035,.052,'z',6);
  // Flat belt drive and loose pulley at the back.
  cyl(iron,0,yRoll,-.684,.063,.315);
  for(const z of [-.632,-.77]) {
    cyl(body,0,yRoll,z,.221,.121,'z',36);
    cyl(gear,0,yRoll,z,.224,.098,'z',36);
  }
  cyl(red,0,yRoll,-.839,.156,.03,'z',36);
  rim(brass,0,yRoll,-.856,.12,.128,.015);
  hex(0,yRoll,-.873,.059);
  // Front handwheel for bed elevation.
  const y=.612,z=.639;
  cyl(iron,0,y,.594,.047,.226);
  cyl(brass,0,y,.56,.084,.047);
  rim(red,0,y,z,.175,.211,.05,'z',44,.01);
  rim(worn,0,y,z+.024,.184,.199,.012,'z',44);
  for (let i=0;i<4;i++){
    const a=i*tau/4-.59;
    box(red,.112*Math.cos(a),y+.112*Math.sin(a),z,.173,.036,.038,.007,a);
  }
  cyl(red,0,y,z,.066,.074);
  hex(0,y,.704,.049);
  const qx=.194*Math.cos(-.59),qy=y+.194*Math.sin(-.59);
  cyl(iron,qx,qy,.74,.018,.187);
  cyl(handle,qx,qy,.765,.028,.14,'z',16,.039);
  cyl(brass,qx,qy,.844,.022,.022);
  // Stock changes thickness through the cutter. A few long curls ride the board out.
  box(raw,-.585,.886,0,1.17,.082,.429,.004);
  box(oak,.643,.882,0,1.286,.074,.429,.004);
  for (const [cx,cz,r,tilt] of [[.517,.09,.055,.46],[.628,.148,.03,-.32],[.615,-.116,.039,.12],[.839,-.044,.045,-.6],[.882,.128,.025,1.13]]) {
    const curl=[];
    for(let k=0;k<36;k++) {
      const t=k/35,a=tau*1.73*t-tau/4;
      const u=r*(1-.73*t);
      curl.push([u*Math.cos(a),r+u*Math.sin(a)]);
    }
    for(let k=35;k>=0;k--) {
      const t=k/35,a=tau*1.73*t-tau/4;
      const u=r*(1-.73*t)-.003;
      curl.push([u*Math.cos(a),r+u*Math.sin(a)]);
    }
    const curlShape = new THREE.Shape(curl.map(([x,y])=>new THREE.Vector2(x,y)));
    const strip = new THREE.ExtrudeGeometry(curlShape,{depth:.022+noise()*.033,bevelEnabled:false});
    part(shaving,strip.rotateY(tilt),cx,.918,cz);
  }
  for (const [material,parts] of batches) {
    const mesh = new THREE.Mesh(mergeGeometries(parts),material);
    mesh.name = material.name;
    prop.add(mesh);
  }
  return prop;
}
