import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Double fall differential chain hoist. Chain pitch, wheel radii and
// guide openings are in metres. The two chains sit on separate sprockets.
export const view=[.19,.105,1];
export function createProp(){
  const pi = Math.PI, V = (x,y,z)=>new T.Vector3(x,y,z);
  const pieces = new Map();
  function mat(name, color, metalness=.32, roughness=.52) {
    return new T.MeshStandardMaterial({name,color,metalness,roughness});
  }
  function part(g,m,x,y,z,rot) {
    if (rot) {
      if (rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)));
    }
    g.translate(x,y,z);
    if (!pieces.has(m)) pieces.set(m,[]);
    pieces.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    const root=new T.Group();
    for(const [m,parts] of pieces){
      const mesh=new T.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name;
      root.add(mesh);
    }
    const bounds = new T.Box3().setFromObject(root,true);
    const center = bounds.getCenter(new T.Vector3());
    for (const child of root.children) child.geometry.translate(-center.x,-bounds.min.y,-center.z);
    return root;
  }
  function box(m,x,y,z,w,h,d,r=0,rot) {
    part(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,rot);
  }
  function bar(m,a,b,w,d,r=0) {
    const start=V(...a), v=V(...b).sub(start), c=start.addScaledVector(v,.5);
    const len=v.length(), q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize());
    box(m,c.x,c.y,c.z,w,len,d,r,q);
  }
  function cyl(m,x,y,z,r,h,axis='z',n=16,r2=r) {
    const rot=axis==='z'?[pi/2,0,0]:axis==='x'?[0,0,-pi/2]:null;
    part(new T.CylinderGeometry(r2,r,h,n),m,x,y,z,rot);
  }
  function ring(m,x,y,z,r,t,axis='z',n=24,s=6) {
    const rot=axis==='y'?[pi/2,0,0]:axis==='x'?[0,pi/2,0]:null;
    part(new T.TorusGeometry(r,t,s,n),m,x,y,z,rot);
  }
  function plate(m,x,y,z,pts,depth,r=.007,axis='z'){
    const path=new T.Shape(pts.map(([u,v])=>new T.Vector2(axis==='x'?-u:u,v)));
    const g=new T.ExtrudeGeometry(path,{depth:depth-2*r, bevelEnabled:!!r,bevelSize:r,bevelThickness:r,bevelSegments:1,steps:1});
    g.translate(0,0,-depth/2+r);
    part(g,m,x,y,z,axis==='x'?[0,pi/2,0]:null);
  }
  function sweep(m,coords,radii,steps=28,sides=9) {
    const curve=new T.CatmullRomCurve3(coords.map(p=>V(...p)));
    const g=new T.TubeGeometry(curve,steps,1,sides,false);
    const p=g.attributes.position;
    for(let i=0;i<=steps;i++){
      const c=curve.getPointAt(i/steps), t=curve.getUtoTmapping(i/steps)*(radii.length-1);
      const j=Math.min(Math.floor(t),radii.length-2);
      const r=T.MathUtils.lerp(radii[j],radii[j+1],t-j);
      for(let k=0;k<=sides;k++){
        const l=i*(sides+1)+k, q=V().fromBufferAttribute(p,l).sub(c).multiplyScalar(r).add(c);
        p.setXYZ(l,q.x,q.y,q.z);
      }
    }
    g.computeVertexNormals();
    part(g,m,0,0,0);
  }
  const red=mat('Vermilion stove enamel',0xb84226,.34,.39);
  const ox=mat('Red oxide return lip',0x772e21,.49,.47);
  const ice=mat('Fired ivory striping',0xf8dc9c,.28,.44);
  const olive=mat('Blue spruce gearbox',0x25575a,.36,.43);
  const jade=mat('Raised foundry ribs',0x40716b,.39,.45);
  const graphite=mat('Blued steel recesses',0x232f36,.49,.45);
  const bronze=mat('Cast phosphor bronze',0xb07339,.68,.36);
  const brass=mat('Turned brass',0xe4ac54,.66,.28);
  const nickel=mat('Nickel steel drive pins',0xb6b3a5,.78,.28);
  const steel=mat('Forged steel drop hook',0x9da6a9,.73,.31);
  const gun=mat('Oil tempered lifting chain',0x536270,.72,.37);
  const hand=mat('Galvanised chain',0xacaba1,.66,.35);
  const patina=mat('Darkened zinc links',0x89867e,.65,.44);
  const signs=[-1,1], y=.708, low=.240, loadZ=-.035, handZ=.097;

  // Swept oval links with straight shanks and half-round ends.
  function link(m,x,y,z,w,h,t,tilt,i,extra=0) {
    const points=[];
    for (const dir of signs) for(let j=0;j<=5;j++) {
      let a=pi*j/5;
      points.push(V(dir*w*Math.cos(a),dir*(h-w+w*Math.sin(a)),0));
    }
    const underHood = z===handZ && y>.702;
    const g=new T.TubeGeometry(new T.CatmullRomCurve3(points,true),underHood?8:12,t,5,true);
    g.rotateY((i%2?-.88:.69)+extra);
    g.rotateZ(tilt);
    part(g,m,x,y,z);
  }
  function handLink(x,y,angle,i) {
    link(i%9===4||i%7===1?patina:hand,x,y,handZ,.0078,.0146,.0031,angle,i);
  }
  // Free-hanging hand loop allowed to narrow gently toward the return bend.
  const hR=.151, bR=.117, bY=.118, count=26;
  for(let i=0;i<count;i++) {
    const u=i/count;
    for(const s of signs){
      const angle=-s*Math.atan((hR-bR)*2*u/(y-bY));
      handLink(s*(bR+(hR-bR)*u*u),bY+(y-bY)*u,angle,i);
    }
  }
  for(let i=1;i<16;i++){
    const a=pi*i/16;
    handLink(bR*Math.cos(a),bY-bR*Math.sin(a),-a,i);
  }
  for(let i=0;i<=20;i++){
    const a=pi*i/20;
    handLink(hR*Math.cos(a),y+hR*Math.sin(a),a,i);
  }
  const lr=.047;
  for(const s of signs) {
    for(let i=0;i<15;i++)
      link(i%5===0?steel:gun,lr*s,low+i*.0304,loadZ,.0118,.0204,.0051,0,i);
  }
  for(let i=1;i<5;i++){
    const a=pi*i/5;
    link(gun,lr*Math.cos(a),low-lr*Math.sin(a),loadZ,.0118,.0204,.0051,-a,i);
  }

  // A flattened forging with a heavy bow and a gradually drawn point.
  function hook(py,up,dir) {
    const pts=[[0,0],[0,.026],[-.018,.04],[-.047,.061],[-.051,.098],
      [-.028,.123],[.011,.129],[.044,.107],[.052,.079],[.058,.067]];
    const sizes=[.017,.018,.02,.022,.023,.023,.02,.015,.009,.0024];
    const yaw=up===1?-.31:.15;
    sweep(steel,pts.map(([x,q])=>[dir*x*Math.cos(yaw),py+up*q,loadZ+dir*x*Math.sin(yaw)]),sizes,45,12);
    cyl(graphite,0,py,loadZ,.026,.028,'y',20);
    cyl(brass,0,py+up*.012,loadZ,.024,.009,'y',22);
    cyl(bronze,0,py-up*.015,loadZ,.034,.015,'y',12);
    ring(brass,0,py-up*.012,loadZ,.032,.0035,'y');
    cyl(gun,0,py-up*.023,loadZ,.031,.012,'y',16);
  }
  hook(.901,1,-1);
  hook(.160,-1,1);
  // Upper suspension stirrup.
  for(const s of signs){
    plate(olive,0,y,loadZ+s*.041,[[-.081,.083],[.081,.083],[.046,.156],[.021,.177],[-.021,.177],[-.046,.156]],.033,.0045);
    cyl(jade,0,y+.145,loadZ+s*.054,.027,.013);
    cyl(brass,0,y+.145,loadZ+s*.063,.021,.013,'z',16);
    cyl(graphite,0,y+.145,loadZ+s*.075,.012,.012,'z',6);
  }
  cyl(gun,0,y+.144,loadZ,.027,.088);
  // Lower wheel and cheeks with reinforcing bosses.
  cyl(graphite,0,low,loadZ,.04,.027);
  for(const s of signs){
    const z=loadZ+s*.023;
    plate(red,0,low,z,[[-.064,.012],[-.055,.039],[-.037,.053],[.037,.053],[.055,.039],[.064,.012],[.052,-.03],[.027,-.06],[-.027,-.06],[-.052,-.03]],.018,.003);
    cyl(ox,0,low,z+s*.011,.044,.008,'z',24);
    ring(brass,0,low,z+s*.017,.034,.004);
    cyl(graphite,0,low,z+s*.019,.025,.011,'z',16);
    cyl(nickel,0,low,z+s*.027,.0175,.014,'z',6);
    for(const t of signs)cyl(brass,t*.046,low+.025,z+s*.01,.0055,.006,'z',8);
  }
  box(olive,0,low-.056,loadZ,.064,.025,.064,.005);

  // Ribbed reduction case, two bearing lands, and the load guide.
  cyl(graphite,0,y,-.017,.124,.174,'z',32);
  cyl(olive,0,y,-.048,.138,.094,'z',36);
  for(const z of [-.097,.002]) {
    cyl(jade,0,y,z,.146,.012,'z',36);
    ring(olive,0,y,z,.143,.006,'z',36);
  }
  for(let i=0;i<12;i++){
    const a=(i+.5)*pi/6;
    box(jade,.14*Math.sin(a),y+.14*Math.cos(a),-.047,.011,.012,.088,.0018,[0,0,-a]);
  }
  for(const s of signs) {
    box(olive,s*.05,y-.124,loadZ,.061,.056,.087,.009);
    for(const t of signs){
      box(bronze,s*.05,y-.154,loadZ+t*.026,.061,.012,.022,.002);
      box(bronze,s*.05+t*.023,y-.154,loadZ,.016,.012,.032,.002);
    }
  }
  cyl(olive,0,y,-.123,.112,.046,'z',36,.136);
  ring(brass,0,y,-.147,.101,.003,'z',36);
  for(let i=0;i<6;i++){
    const a=i*pi/3;
    box(jade,.068*Math.cos(a),y+.068*Math.sin(a),-.147,.065,.012,.012,.0025,[0,0,a]);
    cyl(bronze,.12*Math.cos(a),y+.12*Math.sin(a),-.133,.013,.022,'z',12);
    cyl(nickel,.12*Math.cos(a),y+.12*Math.sin(a),-.146,.008,.012,'z',6);
  }
  cyl(graphite,0,y,-.154,.046,.017,'z',20);
  ring(brass,0,y,-.165,.038,.005);
  cyl(nickel,0,y,-.17,.026,.016,'z',6);

  // Hand wheel, annular guard and cast spokes. Open pockets show the
  // underlying black iron wheel rather than painted shadows.
  cyl(ox,0,y,.044,.14,.078,'z',40,.154);
  cyl(bronze,0,y,.071,.16,.011,'z',40);
  cyl(graphite,0,y,.096,.142,.041,'z',40);
  cyl(ox,0,y,.119,.158,.014,'z',40);
  cyl(red,0,y,.129,.152,.014,'z',40);
  ring(red,0,y,.134,.147,.01,'z',40,8);
  ring(ice,0,y,.138,.133,.0029,'z',44);
  ring(brass,0,y,.138,.113,.005,'z',40);
  cyl(graphite,0,y,.14,.108,.009,'z',40);
  for(let i=0;i<5;i++){
    const a=2*pi*i/5, c=Math.cos(a), s=Math.sin(a);
    const spoke=[[.039,-.018],[.089,-.012],[.109,-.029],[.109,.027],[.088,.016],[.049,.024]];
    plate(red,0,y,.149,spoke.map(([u,v])=>[u*c-v*s,v*c+u*s]),.021,.0035);
    cyl(bronze,.122*c,y+.122*s,.14,.009,.011,'z',10);
    cyl(nickel,.122*c,y+.122*s,.149,.006,.01,'z',6);
  }
  cyl(red,0,y,.15,.064,.029,'z',28,.052);
  ring(brass,0,y,.167,.048,.006,'z',28);
  cyl(ox,0,y,.17,.04,.012,'z',24);
  cyl(brass,0,y,.179,.027,.02,'z',6);
  cyl(nickel,0,y,.191,.014,.009,'z',12);

  // Rolled half hood. The open underside lets both falls leave the wheel.
  const hood=new T.CylinderGeometry(.169,.169,.078,30,1,true,-pi*.59,pi*1.18);
  hood.rotateX(pi/2);
  hood.rotateZ(pi);
  const liner=hood.clone();
  for(const [g,m] of [[hood,red],[liner,ox]]) {
    m.side=T.DoubleSide;
    if(g===liner)g.scale(.972,.972,1);
    part(g,m,0,y,handZ);
  }
  for(const z of [.059,.135]){
    const lip=new T.TorusGeometry(.166,.006,6,30,pi*1.18);
    lip.rotateZ(-pi*.09);
    part(lip,red,0,y,z);
  }
  for(const s of signs) {
    box(ox,s*.157,y-.043,.096,.027,.035,.085,.006);
    box(red,s*.148,y-.046,.14,.052,.041,.02,.005);
    cyl(brass,s*.147,y-.046,.154,.011,.012,'z',6);
  }
  return finish();
}
