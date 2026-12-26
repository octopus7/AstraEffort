import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m straight run on X. Butt two sections at x = +/-2 m for a
// continuous bed. Roller pitch 1/6 m, crown height .96 m, clear width .91 m.
export const view=[1.14,.725,1];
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
  const green=mat('Sea green bed enamel',0x2f6561,.37,.44);
  const sage=mat('Buffed enamel edges',0x518a7c,.4,.49);
  const teal=mat('Coach painted castings',0x245153,.35,.52);
  const shadow=mat('Channel and bearing backs',0x24393c,.54,.45);
  const iron=mat('Tempered cross shafts',0x414c56,.66,.4);
  const bronze=mat('Aged bronze sockets',0xaf7138,.61,.42);
  const brass=mat('Fresh brass oilers',0xdda551,.59,.33);
  const red=mat('Signal red brake wheel',0xba4026,.36,.4);
  const oxide=mat('Iron oxide primer',0x813d2c,.46,.51);
  const steel=mat('Cold drawn steel',0x8e9ca0,.66,.36);
  const bolt=mat('Bright zinc hardware',0xb9b9a9,.7,.32);
  const oak=mat('Satin oak guides',0xb8783a,.09,.57);
  const heart=mat('Dark oak end grain',0x80472b,.1,.63);
  const honey=mat('Rubbed oak arris',0xda9d57,.1,.54);
  const barrels=[steel,mat('Pewter roller',0xadb3b0,.68,.315),mat('Nickel roller',0x9aa6a8,.7,.33)];
  const sides=[-1,1], cy=.89;

  // Chamfered rolls turn between two inboard collars. Pairs of shallow
  // turning marks break the reflections close to the spun-over ends.
  const shape=[new T.Vector2(.001,-.451),new T.Vector2(.062,-.451),
    new T.Vector2(.07,-.444),new T.Vector2(.07,.444),
    new T.Vector2(.062,.451),new T.Vector2(.001,.451)];
  for(let i=0;i<24;i++){
    const x=(i-11.5)/6;
    const coating=barrels[(i+Math.floor(i/3))%3];
    part(new T.LatheGeometry(shape,18),coating,x,cy,0,[Math.PI/2,0,0]);
    cyl(iron,x,cy,0,.026,1.148,'z',8);
    for(const s of sides){
      const score=new T.CylinderGeometry(.0706,.0706,.015,18,1,true);
      part(score,i===0||i===23?brass:iron,x,cy,s*.43,[Math.PI/2,0,0]);
      cyl(bronze,x,cy,s*.454,.052,.03,'z',10);
      cyl(shadow,x,cy,s*.554,.052,.022,'z',10);
      cyl(i%4===0?brass:bronze,x,cy,s*.571,.037,.019,'z',10);
      cyl(bolt,x,cy,s*.586,.021,.016,'z',6);
    }
  }
  // Rolled channels with a return flange and an oak guide strip that
  // prevents parcels rubbing directly on the metal bearing blocks.
  for(const s of sides){
    box(green,0,.838,.506*s,4,.151,.079);
    box(shadow,0,.775,.542*s,4,.049,.014);
    box(brass,0,.79,.554*s,4,.008,.008);
    for(const h of [.752,.946]){
      box(teal,0,h,.513*s,4,.034,.121);
      box(sage,0,h+.011,.515*s,4,.012,.124);
    }
    box(heart,0,1.013,.503*s,4,.074,.084);
    box(oak,0,1.024,.503*s,4,.066,.089,.007);
    box(honey,0,1.049,.547*s,3.987,.007,.004);
    box(heart,0,1.013,.547*s,3.987,.006,.004);
    for(const x of [-1.74,-.79,.041,.959,1.793]){
      box(bronze,x,.988,s*.515,.058,.028,.113,.004);
      box(brass,x,1.023,s*.559,.058,.089,.024,.004);
      cyl(iron,x,1.024,s*.575,.014,.012,'z',6);
      box(bronze,x,.953,s*.546,.077,.039,.084,.004);
    }
    for(const x of [-1.993,1.993]){
      box(teal,x,.85,s*.509,.014,.162,.1);
      box(sage,x,.861,s*.51,.014,.115,.102);
    }
  }

  // Braced trestles. The splayed legs, flared shoes and steel tie rods
  // make an open, accessible frame underneath the rollers.
  for(const x of [-1.69,0,1.69]){
    box(shadow,x,.728,0,.166,.091,1.066,.006);
    box(green,x,.705,0,.173,.094,1.05,.006);
    box(teal,x,.21,0,.105,.065,1.162,.008);
    for(const s of sides){
      const lo=[x,.065,.595*s],hi=[x,.732,.49*s];
      bar(teal,lo,hi,.109,.1,.008);
      for(const t of sides) {
        bar(green,[x+.058*t,.068,.595*s],[x+.058*t,.711,.49*s],.024,.136,.004);
        plate(green,x+t*.068,0,0,[[s*.19,.664],[s*.495,.397],[s*.541,.664]],.023,.004,'x');
        for(const [h,z] of [[.628,.302],[.521,.455],[.637,.478]])cyl(bolt,x+t*.083,h,z*s,.013,.012,'x',6);
      }
      bar(sage,[x,.089,.644*s],[x,.681,.55*s],.031,.012);
      box(shadow,x,.02,s*.595,.238,.04,.211,.007);
      box(oxide,x,.059,s*.595,.174,.048,.162,.007);
      box(bronze,x,.081,s*.595,.181,.014,.167);
      for(const t of sides)cyl(bolt,x+t*.092,.048,s*.595,.018,.02,'y',6);
      box(green,x,.214,s*.571,.159,.112,.137,.008);
      cyl(bronze,x,.214,s*.645,.034,.024,'z',12);
      cyl(bolt,x,.214,s*.66,.021,.018,'z',6);
      const cheek=[[-.207,.737],[.207,.737],[.167,.671],[.063,.58],[-.063,.58],[-.167,.671]];
      plate(green,x,0,s*.556,cheek,.028,.005);
      for(const t of sides)cyl(bolt,x+t*.149,.705,s*.574,.017,.017,'z',7);
      cyl(brass,x,.626,s*.574,.023,.022,'z',7);
    }
  }
  for(const s of sides){
    box(teal,0,.208,s*.551,3.436,.058,.049);
    box(sage,0,.232,s*.551,3.45,.015,.068);
    for(const t of sides){
      bar(green,[t*1.646,.261,s*.566],[t*.986,.723,s*.483],.065,.046,.003);
      bar(teal,[t*.049,.278,s*.557],[t*.576,.713,s*.491],.065,.049,.003);
    }
  }

  // Friction brake. A hand screw advances a timber-faced shoe onto the
  // undersides of four rolls when the operator turns the red wheel.
  const bx=-.843, by=.526;
  box(iron,bx,by,0,.227,.116,1.112,.012);
  for(const s of sides) {
    box(teal,bx,.625,.494*s,.133,.256,.109,.011);
    cyl(shadow,bx,by,s*.552,.097,.088);
    cyl(bronze,bx,by,s*.602,.063,.051);
    cyl(steel,bx,by,s*.637,.038,.064,'z',10);
    box(green,bx,.772,s*.169,.654,.047,.083,.005);
    box(heart,bx,.799,s*.169,.644,.024,.079);
    bar(iron,[bx-.255,.756,s*.17],[bx,.645,s*.17],.034,.035);
    bar(iron,[bx+.255,.756,s*.17],[bx,.645,s*.17],.034,.035);
    cyl(bronze,bx,.667,s*.17,.044,.174,'y',12);
    for(let j=0;j<4;j++)cyl(iron,bx,.688+j*.019,s*.17,.048,.007,'y',10);
  }
  cyl(iron,bx,by,.676,.031,.143);
  ring(red,bx,by,.725,.205,.026,'z',36,8);
  ring(oxide,bx,by,.714,.184,.009,'z',32,5);
  for(let i=0;i<5;i++){
    const a=2*pi*i/5+.167;
    box(red,bx+.117*Math.cos(a),by+.117*Math.sin(a),.724,.153,.034,.038,.006,[0,0,a]);
  }
  cyl(oxide,bx,by,.719,.068,.084,'z',18);
  cyl(red,bx,by,.757,.059,.038,'z',18);
  cyl(brass,bx,by,.783,.039,.032,'z',8);
  cyl(steel,bx,by,.804,.022,.016,'z',6);
  const hx=bx+.184*Math.cos(.167),hy=by+.184*Math.sin(.167);
  cyl(red,hx,hy,.741,.037,.062);
  cyl(brass,hx,hy,.786,.026,.049,'z',10);
  cyl(heart,hx,hy,.849,.024,.094,'z',12,.029);
  cyl(brass,hx,hy,.895,.028,.017,'z',12,.022);
  return finish();
}
