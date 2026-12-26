import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.54, .42, 1];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'Walking beam firewood splitter';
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
  function rail(m, z, coords, r, n=20) {
    const path=new THREE.CatmullRomCurve3(coords.map(([x,y])=>new THREE.Vector3(x,y,z)));
    part(m,new THREE.TubeGeometry(path,n,r,6,false),0,0,0);
  }
  const oxide=mat('Russet iron enamel','#a23928',.32,.42);
  const lip=mat('Faded vermilion','#cf5937',.29,.47);
  const shadow=mat('Deep red casting recess','#742c25',.39,.51);
  const jade=mat('Fir green lacquer','#16605b',.34,.37);
  const green=mat('Polished green ribs','#3d887f',.38,.39);
  const iron=mat('Blued cast iron','#344450',.61,.47);
  const steel=mat('Oiled carbon steel','#8b9da3',.73,.32);
  const bright=mat('Ground axe bevel','#d0ddeb',.72,.3);
  const brass=mat('Machined brass','#df9c4c',.65,.37);
  const cream=mat('Buff enamel lining','#f0cc86',.32,.43);
  const oak=timber('Old oak runners','#ad6239');
  const bark=timber('Sawn chestnut bark','#78432b');
  const ridge=timber('Chestnut bark scales','#955531');
  const split=timber('Freshly riven chestnut','#f7bd6f');
  const rings=mat('Chestnut latewood','#ad6230',.04,.68);
  const bolt=(x,y,z,r=.023)=>cyl(brass,x,y,z,r,.029,'z',6);
  const axe=-.676,stockZ=.105, wheelX=.61,wheelY=.856;
  // Bed timbers and iron-shod skids. The anvil straddles both rails.
  for(const s of [-1,1]){
    const x=s*.717;
    box(iron,x,.027,-.01,.357,.054,1.108,.013);
    box(oak,x,.097,-.01,.328,.116,1.089,.013);
    box(oak,0,.202,s*.337,2.222,.152,.206,.011);
    box(iron,0,.277,s*.337,2.247,.047,.236,.007);
    for(const t of [-1,1]){
      box(iron,1.029*t,.203,.337*s,.091,.185,.234,.006);
      bolt(1.029*t,.209,.457*s);
      box(iron,x,.201,t*.443,.211,.161,.041,.008);
      for(const dx of [-.059,.059])bolt(x+dx,.21,.474*t,.018);
    }
  }
  box(oxide,axe,.315,.022,.816,.081,.829,.02);
  cyl(iron,axe,.362,stockZ,.419,.075,'y',12);
  cyl(steel,axe,.41,stockZ,.395,.036,'y',12);
  for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8;
    cyl(brass,axe+.365*Math.cos(a),.427,stockZ+.365*Math.sin(a),.021,.014,'y',6);
  }
  // Casting behind the ram. The arched opening clears the log and the travelling maul.
  box(oxide,.044,.331,-.043,.579,.11,.799,.022);
  box(shadow,.048,.404,-.187,.471,.076,.4,.012);
  const post=new THREE.Shape();
  post.moveTo(-.189,.399);
  post.bezierCurveTo(-.09,.733,-.051,1.187,-.362,1.229);
  post.lineTo(-.762,1.269);post.lineTo(-.762,1.453);
  post.bezierCurveTo(-.453,1.468,-.109,1.46,-.098,1.791);
  post.bezierCurveTo(-.082,1.969,.196,1.959,.19,1.774);
  post.bezierCurveTo(.159,1.268,.172,.73,.302,.399);
  post.closePath();
  profile(oxide,0,0,-.207,post,.243,.017);
  for (const z of [-.328,-.088]) {
    rail(lip,z,[[.267,.43],[.176,.931],[.157,1.495],[.155,1.78],[.052,1.886],[-.054,1.801],[-.14,1.586],[-.333,1.459],[-.748,1.412]],.022,38);
    rail(lip,z,[[-.739,1.297],[-.335,1.262],[-.121,1.135],[-.083,.843],[-.155,.447]],.023,29);
    rail(cream,z,[[-.7,1.359],[-.295,1.374],[-.058,1.487],[.078,1.702],[.092,1.18],[.098,.75],[.136,.456]],.006,38);
    cyl(iron,.05,1.781,z,.138,.071,'z',32);
    bolt(.05,1.781,z+(z<-.2?-.049:.049),.065);
  }
  // Shaft bearing pedestal and rear belt pulley.
  box(oxide,.627,.331,-.064,.612,.1,.756,.023);
  box(lip,.627,.393,-.173,.567,.053,.483,.009);
  profile(oxide,0,0,-.178,[[.342,.418],[.444,.858],[.503,.955],[.713,.955],[.786,.862],[.875,.418]],.357,.012);
  box(iron,wheelX,wheelY,-.205,.536,.076,.438,.008);
  for(const x of [.389,.83])cyl(brass,x,.908,-.207,.037,.054,'y',6);
  cyl(jade,wheelX,wheelY,-.199,.177,.442,'z',36);
  cyl(steel,wheelX,wheelY,-.177,.084,.958);
  cyl(brass,wheelX,1.061,-.144,.042,.069,'y',16,.058);
  cyl(iron,wheelX,wheelY,-.547,.291,.208,'z',40);
  for(const z of [-.457,-.634])cyl(steel,wheelX,wheelY,z,.294,.022,'z',40);
  cyl(oxide,wheelX,wheelY,-.655,.218,.024,'z',36);
  cyl(iron,wheelX,wheelY,-.679,.113,.045);
  bolt(wheelX,wheelY,-.706,.065);
  // Massive six-spoke flywheel, with one thickened spoke for the crank pin.
  const wz=.148;
  rim(iron,wheelX,wheelY,wz,.391,.478,.133,'z',56,.012);
  rim(jade,wheelX,wheelY,wz,.363,.448,.147,'z',56,.009);
  for(const s of [-1,1])rim(cream,wheelX,wheelY,wz+s*.073,.402,.413,.007,'z',56);
  const bx=.397,by=1.033;
  const phi=Math.atan2(by-wheelY,bx-wheelX);
  for(let i=0;i<6;i++){
    const a=phi+tau*i/6;
    const k=i===0?1.8:1;
    profile(jade,wheelX,wheelY,wz,[[.069,-.064*k],[.168,-.037*k],[.31,-.029*k],[.384,-.06*k],
      [.384,.06*k],[.31,.029*k],[.168,.037*k],[.069,.064*k]],.088,.008,a);
    box(green,wheelX+.22*Math.cos(a),wheelY+.22*Math.sin(a),.194,.297,.026,.018,.006,a);
  }
  cyl(jade,wheelX,wheelY,wz,.134,.214,'z',32);
  cyl(green,wheelX,wheelY,.258,.12,.038,'z',32);
  cyl(iron,wheelX,wheelY,.292,.099,.052,'z',32);
  bolt(wheelX,wheelY,.331,.064);
  // A pivoted rocker turns crank motion into a vertical stroke.
  const pivotX=.05,py=1.781, end=.796,angle=.201;
  const rise=x=>py+(x-pivotX)*Math.tan(angle);
  const beam=[[-.746,-.072],[-.197,-.107],[-.078,-.139],[.078,-.139],[.197,-.107],[.763,-.072],
    [.763,.072],[.197,.107],[.078,.139],[-.078,.139],[-.197,.107],[-.746,.072]];
  profile(oxide,pivotX,py,.119,beam,.161,.014,angle);
  for(const s of [-1,1]) {
    const trim=[[.132,-.086],[.649,-.047],[.649,.047],[.132,.086]];
    for(const z of [.035,.2]){
      profile(shadow,pivotX,py,z,trim.map(([x,y])=>[s*x,y]),.018,.006,angle);
      profile(cream,pivotX,py,z,trim.map(([x,y])=>[s*(x*.89+.045),y*.16]),.027,.002,angle);
    }
  }
  cyl(iron,pivotX,py,-.051,.087,.64);
  for (const x of [axe,pivotX,end]){
    const r=x===pivotX?.151:.109;
    cyl(lip,x,rise(x),.122,r,.211,'z',32);
    if(x!==pivotX){
      cyl(iron,x,rise(x),.006,.071,.041);
      bolt(x,rise(x),-.022,.045);
    }
    cyl(iron,x,rise(x),.236,r*.81,.055);
    cyl(brass,x,rise(x),.275,r*.58,.049,'z',10);
    cyl(steel,x,rise(x),.311,r*.317,.035,'z',12);
  }
  const dist=Math.hypot(end-bx,rise(end)-by), tilt=Math.atan2(rise(end)-by,end-bx);
  box(steel,(end+bx)/2,(rise(end)+by)/2,.325,dist,.093,.064,.013,tilt);
  box(iron,(end+bx)/2,(rise(end)+by)/2,.356,dist-.149,.04,.012,.005,tilt);
  for(const [x,y] of [[end,rise(end)],[bx,by]]) {
    cyl(jade,x,y,.22,.095,.112);
    cyl(brass,x,y,.3,.069,.212);
    cyl(iron,x,y,.336,.093,.082);
    bolt(x,y,.409,.048);
    cyl(steel,x,y,.431,.024,.019);
  }
  // Adjustable crosshead and a broad forged two-bevel splitting axe.
  box(oxide,axe,1.366,-.006,.213,.182,.58,.017);
  box(steel,axe,1.424,stockZ,.124,.397,.164,.006);
  box(iron,axe,1.364,stockZ,.267,.202,.379,.018);
  box(jade,axe,1.364,.297,.238,.144,.043,.011);
  for (const s of [-1,1]){
    box(brass,axe,1.364+s*.1,stockZ,.22,.036,.266,.007);
    bolt(axe+s*.074,1.364,.328);
  }
  box(iron,axe,1.217,stockZ,.21,.109,.484,.018);
  profile(steel,axe,0,stockZ,[[-.119,1.215],[.119,1.215],[.111,1.11],[.069,1.002],
    [0,.819],[-.069,1.002],[-.111,1.11]],.617,.007);
  profile(bright,axe,0,stockZ,[[0,.813],[.076,.998],[-.076,.998]],.633,.003);
  box(iron,axe,1.206,stockZ,.252,.081,.574,.012);
  bolt(axe,1.134,.424,.037);
  // The two halves of the billet open around the entering wedge.
  const base=.428, h=.539;
  for(const s of [-1,1]){
    const pts=[], count=16;
    for(let i=0;i<=count;i++){
      const a=-Math.PI/2+Math.PI*i/count, r=.261+noise()*.014;
      pts.push([Math.cos(a)*r,-Math.sin(a)*r]);
    }
    const spread=(t)=>.003+.073*Math.pow(t,1.62);
    function sector(m,outline,lo,hi){
      const g=new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([u,v])=>new THREE.Vector2(s*u,v))),
        {depth:h*(hi-lo),bevelEnabled:false});
      g.rotateX(-Math.PI/2);
      const p=g.attributes.position,tex=g.attributes.uv;
      for(let j=0;j<p.count;j++) {
        const t=Math.max(0,lo+p.getY(j)/h);
        tex.setXY(j,t,.5+Math.atan2(p.getZ(j),Math.abs(p.getX(j)))/Math.PI);
        p.setX(j,p.getX(j)+s*spread(t));
      }
      g.computeVertexNormals();
      part(m,g,axe,base+h*lo,stockZ);
    }
    sector(split,pts,0,1);
    for(let i=0;i<count;i++){
      const p=pts[i],q=pts[i+1];
      const d=1.05+noise()*.064;
      const outline=[p.map(v=>v*.984),q.map(v=>v*.984),q.map(v=>v*d),p.map(v=>v*d)];
      sector(i%3?bark:ridge,outline,0,.976+noise()*.024);
      const mid=p.map((v,j)=>v*.6+q[j]*.4);
      sector(i%3?ridge:bark,[mid,p.map(v=>v*1.003),p.map(v=>v*(d+.018)),mid.map(v=>v*(d+.018))],noise()*.33,.75+noise()*.226);
    }
    for (let j=1;j<=7;j++){
      const r=j*.032;
      const strip=new THREE.RingGeometry(r,r+.005,20,1,s===1?-Math.PI/2:Math.PI/2,Math.PI);
      part(rings,strip.rotateX(-Math.PI/2),axe+s*spread(1),base+h+.0006,stockZ);
    }
  }
  for (const [material,parts] of batches) {
    const mesh = new THREE.Mesh(mergeGeometries(parts),material);
    mesh.name = material.name;
    prop.add(mesh);
  }
  return prop;
}
