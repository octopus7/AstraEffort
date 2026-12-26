import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.59,.45,1];

export function createProp() {
  const root = new THREE.Group(), V = THREE.Vector3, batches = new Map();
  const pi = Math.PI, xAxis = [0,0,-pi/2], zAxis = [pi/2,0,0];
  function surface(name,color,metalness,roughness) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const jade = surface('Bottle green cast enamel',0x23605a,.27,.36);
  const lip = surface('Rubbed green edge',0x36746a,.29,.37);
  const dark = surface('Recessed green ironwork',0x163e40,.34,.48);
  const red = surface('Vermilion scale rider',0xb84026,.31,.31);
  const iron = surface('Oil blackened steel',0x39444c,.57,.39);
  const worn = surface('Wheel tread and worn steel',0x778084,.69,.34);
  const brass = surface('Warm scale brass',0xe5ad54,.67,.28);
  const gold = surface('Fine gilding',0xf8ca78,.48,.3);
  const bronze = surface('Patinated bronze',0x956034,.56,.41);
  const ivory = surface('Enamel register',0xffe2aa,.19,.41);
  const ink = surface('Engraved divisions',0x382e25,.2,.52);
  function add(g,m,x,y,z,rot) {
    if (rot) g.applyQuaternion(Array.isArray(rot) ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) : rot);
    g.translate(x,y,z);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  const box=(m,x,y,z,w,h,d,b=0,rot)=>add(b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),m,x,y,z,rot);
  const cyl=(m,x,y,z,r,h,rot,n=20,r2=r)=>add(new THREE.CylinderGeometry(r,r2,h,n),m,x,y,z,rot);
  function turned(m,x,y,z,path,rot,n=24) {
    add(new THREE.LatheGeometry(path.map(([r,t])=>new THREE.Vector2(r,t)),n),m,x,y,z,rot);
  }
  function bar(m,a,b,r,s=r,n=10) {
    const start=new V(...a), end=new V(...b), delta=end.clone().sub(start);
    const mid=start.lerp(end,.5);
    cyl(m,mid.x,mid.y,mid.z,s,delta.length(),new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),delta.normalize()),n,r);
  }
  function plate(m,points,z,d,b=.002) {
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    add(new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1}),m,0,0,z-d/2);
  }
  const rivet=(x,y,z,rot=zAxis,r=.012,m=brass)=>cyl(m,x,y,z,r,.009,rot,8,r*1.12);
  // Fine, book-matched grain on the individual oak boards. The narrow end
  // strips and wood bolts are part of the moving platform, above the chassis.
  function boardMaterial() {
    const m=surface('Oil finished quarter sawn oak',0xffffff,.015,.61);
    if (typeof document==='undefined') {m.color.setHex(0xbe8045);return m;}
    const canvas=document.createElement('canvas');
    canvas.width=1024; canvas.height=1024;
    const c=canvas.getContext('2d');
    let seed=221;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<7;i++){
      c.fillStyle=['#b77540','#d19a60','#c78a4d','#cb9254','#bb7d46','#cb9051','#b87c49'][i];
      c.fillRect(i*146,0,148,1024);
      c.save(); c.beginPath(); c.rect(i*146,0,146,1024); c.clip();
      for(let j=0;j<190;j++){
        const x=i*146+rand()*151,y=-300+rand()*1300, w=rand()*7, f=rand()*3;
        c.beginPath(); c.moveTo(x,y);
        for(let k=0;k<=40;k++)c.lineTo(x+w*Math.sin(y*.009+k*.14+f)+3*Math.sin(k*.25+f),y+k*13);
        c.lineWidth=rand()*1.8+.35; c.strokeStyle=rand()<.55?'rgba(94,42,14,.16)':'rgba(255,222,146,.17)'; c.stroke();
      }
      c.restore();
    }
    m.map=new THREE.CanvasTexture(canvas);m.map.colorSpace=THREE.SRGBColorSpace;
    m.map.anisotropy=4;
    return m;
  }
  const oak=boardMaterial();
  // Two through axles, cast spoke wheels and conical brass hub nuts.
  for(const z of [-.375,.36]){
    cyl(iron,0,.119,z,.021,.813,xAxis);
    for(const s of [-1,1]){
      const x=s*.391;
      turned(iron,x,.119,z,[[.093,-.026],[.108,-.026],[.117,-.021],[.117,.021],[.108,.026],[.093,.026],[.093,-.026]],xAxis);
      turned(worn,x,.119,z,[[.116,-.019],[.119,-.015],[.119,.015],[.116,.019]],xAxis);
      for(let j=0;j<6;j++){
        const t=j*pi/3+.2;
        bar(iron,[x,.119,z],[x,.119+.102*Math.cos(t),z+.102*Math.sin(t)],.016,.009,7);
      }
      cyl(iron,x,.119,z,.034,.077,xAxis,16);
      cyl(bronze,x+s*.04,.119,z,.028,.014,xAxis,16);
      cyl(brass,x+s*.051,.119,z,.02,.017,xAxis,6);
    }
  }
  box(dark,0,.164,-.01,.667,.098,1.004,.029);
  box(jade,0,.194,-.01,.703,.073,1.035,.017);
  box(lip,0,.228,-.01,.729,.022,1.06,.01);
  box(bronze,0,.245,.088,.668,.02,.767,.006);
  box(dark,0,.259,.088,.808,.026,.843,.012);
  box(jade,0,.282,.088,.818,.043,.851,.013);
  box(brass,0,.294,.088,.821,.007,.854,.003);
  box(lip,0,.303,.088,.818,.014,.851,.006);
  for(let j=0;j<7;j++){
    const g=new RoundedBoxGeometry(.106,.034,.788,1,.003);
    const uv=g.attributes.uv, p=g.attributes.position;
    for(let k=0;k<p.count;k++)uv.setXY(k,(j+.5+p.getX(k)/.111)/7,.5-p.getZ(k)/.79);
    const x=(j-3)*.109;
    add(g,oak,x,.312,.088);
    for(const z of [-.271,.447])rivet(x,.3255,z,null,.0075,bronze);
  }
  for(const s of [-1,1]){
    for(const z of [-.266,.436]){
      box(jade,s*.39,.312,z,.037,.032,.15,.006);
      for(const t of [-1,1])rivet(s*.39,.326,z+t*.05,null,.01);
    }
    for(const x of [-.27,0,.27])rivet(x,.188,s*.516-.01,zAxis,.009,brass);
    for(const z of [-.36,-.05,.34])rivet(s*.354,.196,z,xAxis,.009,brass);
  }
  // A hollow, waisted casting shelters the vertical draft rod.
  const Z=-.431;
  box(dark,0,.255,Z,.549,.04,.184,.013);
  box(jade,0,.283,Z,.513,.043,.163,.014);
  box(brass,0,.306,Z,.489,.008,.15,.003);
  box(jade,0,.324,Z,.478,.033,.145,.01);
  cyl(worn,0,.695,Z,.013,.751);
  for(const y of [.374,.839]) {
    cyl(bronze,0,y,Z,.023,.069);
    cyl(gold,0,y+.026,Z,.027,.013);
    cyl(brass,0,y-.03,Z,.027,.013);
  }
  for(const s of [-1,1]) {
    for(const t of [-1,1])rivet(s*.232,.279,Z+t*.057,null,.016);
    const edge=[[.22,.335],[.21,.378],[.176,.411],[.154,.466],[.125,.623],[.093,.896],[.091,1.016],[.099,1.081]];
    const inner=[[.052,1.064],[.04,.973],[.055,.908],[.086,.609],[.108,.472],[.118,.416],[.112,.377],[.086,.335]];
    plate(jade,[...edge,...inner].map(([x,y])=>[x*s,y]),Z,.103,.007);
    for(const f of [-1,1]){
      const pts=[[.176,.353],[.143,.414],[.124,.483],[.098,.64],[.066,.931],[.067,1.011]];
      for(let j=1;j<pts.length;j++)bar(brass,[s*pts[j-1][0],pts[j-1][1],Z+f*.058],[s*pts[j][0],pts[j][1],Z+f*.058],.0036);
      rivet(s*.16,.378,Z+f*.058,zAxis,.012);
    }
  }
  for(const f of [-1,1]) {
    cyl(jade,0,1.017,Z+f*.042,.096,.066,zAxis,32);
    cyl(brass,0,1.017,Z+f*.078,.072,.012,zAxis,32);
    cyl(dark,0,1.017,Z+f*.087,.06,.01,zAxis,28);
    cyl(bronze,0,1.017,Z+f*.094,.034,.018,zAxis);
    cyl(gold,0,1.017,Z+f*.104,.023,.02,zAxis,6);
  }
  box(jade,0,1.106,Z,.225,.053,.151,.014);
  box(brass,0,1.128,Z,.233,.009,.155,.004);
  box(dark,0,1.144,Z,.21,.03,.137,.01);
  // Beam support, check bow and the two accessible poises.
  plate(jade,[[-.094,1.146],[.102,1.145],[.315,1.16],[.4,1.183],[.4,1.2],[.015,1.197],[-.094,1.18]],Z,.072,.006);
  for(const f of [-1,1]){
    plate(jade,[[-.084,1.145],[.025,1.145],[.015,1.254],[-.014,1.295],[-.048,1.295],[-.079,1.258]],Z+f*.043,.025,.004);
    cyl(brass,-.033,1.256,Z+f*.063,.036,.02,zAxis);
    cyl(iron,-.033,1.256,Z+f*.076,.021,.009,zAxis,8);
    rivet(-.033,1.256,Z+f*.084,zAxis,.011);
    box(bronze,.389,1.279,Z+f*.043,.018,.168,.015,.005);
  }
  box(brass,.389,1.36,Z,.033,.021,.112,.006);
  cyl(brass,.389,1.382,Z,.01,.037);
  cyl(bronze,.389,1.407,Z,.023,.018,null,16);
  box(brass,-.015,1.256,Z,.974,.059,.044,.007);
  box(iron,-.257,1.256,Z,.32,.037,.049,.006);
  for(const f of [-1,1]){
    box(ivory,.198,1.257,Z+f*.0225,.346,.038,.002);
    for(let j=0;j<=40;j++){
      const h=j%5===0?.031:(j%2===0?.021:.013);
      box(j%10?ink:red,.033+j*.00825,1.275-h/2,Z+f*.0245,j%5?.0023:.0037,h,.002);
    }
    bar(gold,[-.394,1.255,Z+f*.025],[-.12,1.255,Z+f*.025],.003);
  }
  for(const x of [.015,.361]){
    box(bronze,x,1.302,Z,.017,.063,.023,.004);
  }
  cyl(brass,.187,1.32,Z,.008,.349,xAxis,12);
  box(red,.214,1.257,Z,.071,.082,.078,.009);
  box(brass,.214,1.22,Z,.084,.013,.087,.005);
  for(const f of [-1,1]){
    cyl(bronze,.214,1.259,Z+f*.041,.025,.013,zAxis);
    rivet(.214,1.259,Z+f*.052,zAxis,.016,gold);
  }
  cyl(iron,.094,1.32,Z,.021,.055,xAxis);
  for(const x of [.068,.12])cyl(gold,x,1.32,Z,.022,.005,xAxis,12);
  box(red,.464,1.255,Z,.027,.073,.057,.006);
  cyl(brass,-.504,1.256,Z,.045,.043,xAxis,20);
  // Removable iron discs suspended from the fork at the short end.
  const X=-.441;
  for(const f of [-1,1]){
    box(bronze,X,1.226,Z+f*.034,.032,.103,.02,.007);
    rivet(X,1.255,Z+f*.047,zAxis,.019);
  }
  box(brass,X,1.18,Z,.046,.028,.089,.008);
  cyl(brass,X,.986,Z,.011,.39);
  cyl(bronze,X,1.138,Z,.02,.056);
  cyl(brass,X,.78,Z,.129,.023);
  cyl(bronze,X,.762,Z,.058,.02);
  for(let j=0;j<4;j++){
    const r=.119-.008*j;
    turned(iron,X,.79+j*.042,Z,[[.013,.001],[r-.007,.001],[r,.007],[r,.034],[r-.006,.04],[.013,.04],[.013,.001]]);
    cyl(j===3?red:worn,X,.802+j*.042,Z,r+.001,.006);
  }
  cyl(brass,X,.973,Z,.034,.037,null,12,.042);
  cyl(bronze,X,.997,Z,.021,.016,null,8);
  for (const [mat,geos] of batches) root.add(new THREE.Mesh(mergeGeometries(geos),mat));
  const bounds=new THREE.Box3().setFromObject(root,true),center=bounds.getCenter(new V());
  for(const mesh of root.children)mesh.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return root;
}
