import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.385,.14,1];

// Curved-top vitreous enamel warning board. Coordinates on the painter's
// pattern are in mm, measured down from the crown of the plate.
function enamelPattern(){
  const c=document.createElement('canvas');c.width=1775;c.height=1450;
  const g=c.getContext('2d');
  g.scale(1.25,1.25);g.translate(710,0);
  let seed=73693;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const ink='#18363b',oxide='#ad3829',cream='#f8e9bf',gold='#c78a42';
  function surround(margin,col) {
    const r=1260-margin,x=710-margin,corner=93-margin*.53;
    g.fillStyle=col;g.beginPath();
    g.arc(0,1260,r,-Math.PI/2-Math.asin(x/r),-Math.PI/2+Math.asin(x/r));
    g.lineTo(x,1160-margin-corner);g.lineTo(x-corner,1160-margin);
    g.lineTo(-x+corner,1160-margin);g.lineTo(-x,1160-margin-corner);
    g.closePath();g.fill();
  }
  g.fillStyle=oxide;g.fillRect(-710,0,1420,1160);
  surround(50,gold);surround(61,cream);surround(80,ink);
  const wash=g.createLinearGradient(0,0,0,1090);
  wash.addColorStop(0,'#ecd4a1');wash.addColorStop(.46,'#fff1ca');wash.addColorStop(1,'#f5e2ae');
  surround(88,wash);
  const rect=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  function polygon(col,points){
    g.fillStyle=col;g.beginPath();for(const p of points)g.lineTo(...p);
    g.closePath();g.fill();
  }
  // Bridge soffit, voussoirs and contrasting clearance arrows.
  rect(ink,-484,284,968,39);
  rect(ink,-456,310,912,296);
  rect(ink,-494,592,988,30);
  for(let i=-5;i<=5;i++)rect(ink,i*89-14,235,28,63);
  rect(ink,-475,226,950,22);
  rect(cream,-450,320,900,8);
  for(const side of [-1,1]){
    g.save();g.scale(side,1);
    for(let i=0;i<4;i++){
      rect('#64827a',312,372+58*i,140,7);
      rect('#64827a',335+(i%2)*67,330+58*i,6,43);
    }
    rect(ink,284,511,188,16);rect(cream,284,527,163,7);
    g.restore();
  }
  function arch(radius,ht,col){
    g.fillStyle=col;g.beginPath();
    g.moveTo(-radius,627);g.lineTo(-radius,531);
    g.ellipse(0,531,radius,ht,0,Math.PI,2*Math.PI);
    g.lineTo(radius,627);g.fill();
  }
  arch(318,195,cream);arch(304,183,oxide);
  for(let i=1;i<13;i++){
    const a=Math.PI*i/13;
    g.beginPath();g.moveTo(310*Math.cos(a),531-186*Math.sin(a));
    g.lineTo(224*Math.cos(a),531-106*Math.sin(a));
    g.strokeStyle=cream;g.lineWidth=8;g.stroke();
  }
  arch(256,136,cream);
  rect(ink,-246,605,492,17);
  for(const s of [-1,1]){
    g.save();g.translate(0,501);g.scale(1,s);
    polygon(oxide,[[-22,-97],[22,-97],[22,-67],[58,-67],[0,-9],[-58,-67],[-22,-67]]);
    g.restore();
  }
  // Imperial headroom. The prime marks are drawn separately so their
  // proportions are stable regardless of the installed serif typeface.
  function mark(x,y) {
    polygon(ink,[[x-17,y],[x+33,y],[x+6,y+108],[x-20,y+108]]);
  }
  g.fillStyle=ink;g.font='bold 441px Georgia, "Times New Roman", serif';
  g.textAlign='center';g.textBaseline='alphabetic';
  g.fillText('12',-294,987,427);g.fillText('6',230,987,238);
  mark(-24,689);mark(391,689);mark(461,689);
  // Fired-in pinholes and chips concentrated along the turned edges.
  for(let i=0;i<4250;i++){
    const x=rand()*1420-710,y=rand()*1160;
    g.fillStyle=rand()<.61?'#744125':'#fffad9';g.globalAlpha=.04+rand()*.17;
    g.fillRect(x,y,.6+rand()**4*4,1+rand()*1.8);
  }
  for(let i=0;i<650;i++){
    const side=rand()>.5?-1:1;
    const x=(710-rand()**3*58)*side,y=1160-rand()**3*53;
    const bx=i%2?x:rand()*1420-710,by=i%2?rand()*1160:y;
    g.globalAlpha=.14+rand()*.43;
    g.fillStyle=rand()>.45?'#633722':'#e0c090';
    g.fillRect(bx,by,.5+rand()*10,1+rand()**2*7);
  }
  g.globalAlpha=1;
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=8;return tex;
}

export function createProp() {
  const root=new THREE.Group(),batches=new Map(),P=Math.PI;
  root.name='Arched bridge clearance warning • 12 ft 6 in';
  const mat=(name,color,metalness,roughness,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const iron=mat('Deep green cast standard',0x1b514d,.41,.4);
  const worn=mat('Weathered verdigris arrises',0x356e65,.35,.42);
  const dark=mat('Blackened iron fastenings',0x293f42,.54,.42);
  const brass=mat('Antique brass binding',0xc38940,.67,.315);
  const bright=mat('Burnished finial and bosses',0xefbb60,.74,.265);
  const bronze=mat('Dark bronze collars',0x88532b,.63,.48);
  const cream=mat('Old ivory hazard bands',0xeddaae,.22,.42);
  const red=mat('Oxide red edge enamel',0xa73826,.25,.37);
  const plate=mat('Hand stencilled bridge pictogram',0xebebea,.075,.4,enamelPattern());
  function add(geo,m,x=0,y=0,z=0,ax=0,ay=0,az=0){
    if(geo.index)geo=geo.toNonIndexed();
    if(ax)geo.rotateX(ax);if(ay)geo.rotateY(ay);if(az)geo.rotateZ(az);
    geo.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(geo);
  }
  function box(m,x,y,z,w,h,d,b=.005,angle=0){
    add(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z,0,0,angle);
  }
  function post(m,pairs,n=28) {
    add(new THREE.LatheGeometry(pairs.map(p=>new THREE.Vector2(...p)),n),m);
  }
  function pin(m,x,y,z,r,len,n=16,axis='z'){
    add(new THREE.CylinderGeometry(r,r,len,n),m,x,y,z,axis==='z'?P/2:0,0,axis==='x'?P/2:0);
  }
  // Bolt flange, battered fluted pedestal and striped visibility section.
  post(dark,[[0,0],[.185,0],[.19,.008],[.19,.037],[.182,.048],[0,.048]],36);
  for(let i=0;i<6;i++){
    const x=.162*Math.cos(i*P/3),z=.162*Math.sin(i*P/3);
    pin(bronze,x,.05,z,.017,.009,12,'y');
    pin(brass,x,.06,z,.012,.015,6,'y');
  }
  post(iron,[[.141,.036],[.142,.068],[.132,.081],[.131,.106],[.104,.162],
    [.091,.492],[.103,.521],[.103,.549],[.082,.573],[.068,.612],[.064,.635],
    [.063,1.566],[.056,1.588],[.056,2.644],[0,2.644]],32);
  post(worn,[[.131,.08],[.14,.091],[.139,.105],[.127,.117]]);
  post(brass,[[.105,.158],[.111,.168],[.11,.182],[.101,.19]]);
  for(let i=0;i<14;i++){
    const a=i*P/7;
    add(new THREE.CylinderGeometry(.008,.01,.291,8),worn,Math.sin(a)*.097,.337,Math.cos(a)*.097);
  }
  post(brass,[[.097,.504],[.112,.518],[.112,.544],[.102,.553]],32);
  for(let i=0;i<5;i++)pin(i%2?red:cream,0,.675+.112*i,0,.065,.112,28,'y');
  for(const y of [.615,1.18,1.251,1.477]){
    post(brass,[[.063,y-.015],[.078,y-.011],[.078,y+.011],[.063,y+.015]]);
  }
  // A pair of wrought scrolls joins the lower rail to the pole.
  for(const s of [-1,1]){
    const points=[[.061,1.235],[.183,1.262],[.31,1.347],[.433,1.451],
      [.521,1.47],[.572,1.427],[.56,1.369],[.509,1.358],[.489,1.397]];
    const spline=new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(s*x,y,0)));
    add(new THREE.TubeGeometry(spline,38,.021,8),iron);
    add(new THREE.TubeGeometry(spline,38,.004,6),worn,0,0,.021);
    pin(brass,.489*s,1.397,0,.026,.046);
    pin(bright,.489*s,1.397,.025,.014,.008);
    box(iron,s*.461,1.493,.02,.102,.086,.062,.009);
    pin(brass,.461*s,1.461,.05,.019,.014,8);
    const brace=new THREE.CatmullRomCurve3([[.06,1.301],[.114,1.405],
      [.224,1.469],[.335,1.504]].map(([x,y])=>new THREE.Vector3(s*x,y,0)));
    add(new THREE.TubeGeometry(brace,17,.014,8),iron);
  }
  // Three formed edge returns retain the enamelled sheet.
  const sill=1.512;
  function outline(grow=0){
    const r=1.26+grow,x=.71+grow,arc=Math.asin(x/r);
    const points=[[-.617-grow,-grow],[.617+grow,-grow],[x,.093-grow]];
    for(let i=0;i<=48;i++){
      const a=arc*(1-i/24);
      points.push([r*Math.sin(a),r*Math.cos(a)-.1]);
    }
    points.push([-x,.093-grow]);
    return new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
  }
  for(const [m,grow,z,d,b] of [[iron,.031,.045,.044,.008],
    [brass,.018,.091,.012,.005],[red,.005,.105,.014,.004]]){
    add(new THREE.ExtrudeGeometry(outline(grow),{depth:d,bevelSize:b,bevelThickness:b,
      bevelSegments:2}),m,0,sill,z);
  }
  const sign=new THREE.ShapeGeometry(outline());
  const {position,uv}=sign.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/1.42,position.getY(i)/1.16);
  add(sign,plate,0,sill,.124);
  for(const s of [-1,1]){
    for(const h of [.166,.48,.84]){
      pin(bronze,s*.68,sill+h,.124,.019,.009);
      pin(bright,s*.68,sill+h,.13,.011,.008,6);
    }
    for(const x of [.24,.52]){
      pin(bronze,x*s,sill+.028,.125,.017,.009);
      pin(bright,x*s,sill+.028,.13,.01,.009,6);
    }
  }
  // Back straps, split clamps and long square-ended carriage bolts.
  for(const h of [1.671,2.333]){
    box(dark,0,h,.012,1.334,.081,.056,.009);
    box(worn,0,h,-.014,1.275,.038,.017,.006);
    pin(iron,0,h,0,.084,.112,24,'y');
    box(bronze,0,h,-.072,.207,.068,.028,.006);
    for(const x of [-.085,.085]){
      pin(brass,x,h,-.092,.018,.024,6);
      pin(dark,x,h,-.062,.012,.095,12);
    }
    for(const s of [-1,1]){
      for(const x of [.362,.61]){
        pin(bronze,s*x,h,-.023,.024,.014,16);
        pin(brass,s*x,h,-.036,.017,.018,6);
      }
    }
  }
  post(iron,[[.056,2.593],[.056,2.723],[.07,2.728],[.069,2.762],[0,2.762]]);
  post(brass,[[.065,2.716],[.078,2.727],[.078,2.739],[.067,2.744]]);
  post(bright,[[.024,2.752],[.035,2.774],[.062,2.798],[.067,2.827],[.063,2.849],
    [.049,2.869],[.024,2.886],[.012,2.895],[0,2.904]]);
  for(const [m,geos] of batches){
    const g=mergeGeometries(geos);
    for(const a of Object.values(g.attributes))
      if(!a.array.every(Number.isFinite))throw new Error('Invalid warning board vertex');
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
