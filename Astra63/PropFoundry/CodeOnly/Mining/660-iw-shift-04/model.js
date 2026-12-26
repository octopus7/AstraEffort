import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// One brass check per collier. A call sends four more down in the cage.
// The hooks, not the tag bodies, are the origins of the moving checks.
const issued=[1,4,8,11];
const inPit=[2,5,6,9,10,12];
const pitch=.666;
export const view=[.337,.186,1];
export function setState(root,active){
  const down=!!active;
  for(const n of issued){
    const check=root.getObjectByName('Collier '+n);
    check.position.x=check.userData.bankX+(down?pitch:0);
  }
  const count=inPit.length+(down?issued.length:0);
  root.getObjectByName('Tens drum').rotation.x=-Math.floor(count/10)*Math.PI/5;
  root.getObjectByName('Units drum').rotation.x=-(count%10)*Math.PI/5;
  root.getObjectByName('Count ratchet').rotation.x=down?-.95:-.15;
  root.userData.menBelow=count;
  root.userData.active=down;
}
export function createProp(){

  const pi=Math.PI, tau=2*pi, V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const root=new THREE.Group();
  root.name='Colliery tally board';
  const rack=new THREE.Group();
  rack.name='Oak and slate check rack';
  root.add(rack);
  const materials=new Map();
  let target=rack;
  function pivot(name,x=0,y=0,z=0) {
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);
    root.add(g);return g;
  }
  function mat(name, color, metalness=.43, roughness=.46) {
    const surface=new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
    return surface;
  }
  // Bake each casting into the batch for its finish. Vary the patina in object space.
  function part(geometry,m,x,y,z,axis='z') {
    if(axis==='x') geometry.rotateY(pi/2);
    else if(axis==='y') geometry.rotateX(-pi/2);
    else if(axis.isQuaternion) geometry.applyQuaternion(axis);
    else if(Array.isArray(axis)) geometry.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...axis)));
    geometry.translate(x,y,z);
    if(!materials.has(target))materials.set(target,new Map());
    const bucket=materials.get(target);
    if(!bucket.has(m))bucket.set(m,{p:[],n:[],c:[],uv:[]});
    const b=bucket.get(m), {position:p,normal:n}=geometry.attributes, idx=geometry.index;
    const a=V(),u=V(),v=V(),at=j=>idx?idx.getX(j):j;
    for(let j=0;j<(idx?idx.count:p.count);j++){
      const i=idx?idx.getX(j):j, x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const nx=n.getX(i), ny=n.getY(i), nz=n.getZ(i);
      if(j%3===0){
        a.fromBufferAttribute(p,at(j));u.fromBufferAttribute(p,at(j+1)).sub(a);
        v.fromBufferAttribute(p,at(j+2)).sub(a);u.cross(v);
      }
      if(Math.abs(u.y)>Math.max(Math.abs(u.x),Math.abs(u.z)))b.uv.push(x,-z);
      else if(Math.abs(u.x)>Math.abs(u.z))b.uv.push(-Math.sign(u.x)*z,y);
      else b.uv.push(Math.sign(u.z)*x,y);
      const wear=.974+.039*Math.cos(x*17.5+z*12)*Math.sin(y*16-z*13)+.043*ny-.089*Math.exp(-Math.abs(y)*6);
      b.p.push(x,y,z); b.n.push(nx,ny,nz); b.c.push(wear,wear*.998,wear*.988);
    }
    geometry.dispose();
  }
  function finish() {
    for(const [group,bucket] of materials)for(const [surface,b] of bucket){
      if(!b.p.length) continue;
      const meshData=new THREE.BufferGeometry();
      for(const [key,data] of [['position',b.p],['normal',b.n],['color',b.c]]) meshData.setAttribute(key,new THREE.Float32BufferAttribute(data,3));
      meshData.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      const mesh=new THREE.Mesh(meshData,surface);
      mesh.name=surface.name; group.add(mesh);
    }
    for(const group of root.children)group.position.z-=.096;
    setState(root,false);
    return root;
  }
  function box(m,x,y,z,w,h,d,bevel=.012,orientation='z'){
    part(bevel?new RoundedBoxGeometry(w,h,d,1,Math.min(bevel,.46*Math.min(w,h,d))):new THREE.BoxGeometry(w,h,d),m,x,y,z,orientation);
  }
  function shape(points) {
    const s=new THREE.Shape();
    for(const [i,[x,y]] of points.entries()) i?s.lineTo(x,y):s.moveTo(x,y);
    s.closePath();
    return s;
  }
  function cast(m,x,y,z,points,depth,axis='z',edge=.01) {
    const s=Array.isArray(points)?shape(points):points;
    const g=new THREE.ExtrudeGeometry(s,{depth:depth-2*edge,bevelEnabled:!!edge,bevelSegments:1,bevelThickness:edge,bevelSize:edge,curveSegments:5});
    part(g.translate(0,0,-depth*.5+edge),m,x,y,z,axis);
  }
  // Turned profile [radius, station] with crisp shoulders and smooth circular faces.
  function turn(m,x,y,z,path,axis='y',count=24) {
    const p=[], n=[], idx=[];
    for(let j=1;j<path.length;j++){
      const [r0,h0]=path[j-1], [r1,h1]=path[j],dh=h1-h0,dr=r0-r1,l=Math.hypot(dh,dr);
      if(l===0)continue;
      for(let i=0;i<=count;i++){
        const a=tau*i/count, c=Math.cos(a), s=Math.sin(a), k=p.length/3;
        p.push(r0*c,r0*s,h0,r1*c,r1*s,h1);
        for(let v=0;v<2;v++)n.push(c*dh/l,s*dh/l,dr/l);
        if(i<count){ if(r0)idx.push(k,k+2,k+1); if(r1)idx.push(k+1,k+2,k+3); }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(idx);
    part(g,m,x,y,z,axis);
  }
  function cyl(m,x,y,z,r,length,axis='y',count=24,chamfer=0) {
    const h=length/2, b=Math.min(h*.8,chamfer,r*.4);
    turn(m,x,y,z, b?[[0,-h],[r-b,-h],[r,-h+b],[r,h-b],[r-b,h],[0,h]]:[[0,-h],[r,-h],[r,h],[0,h]],axis,count);
  }
  function ring(m,x,y,z,inner,outer,width,axis='y',count=28) {
    const h=width/2;
    turn(m,x,y,z,[[inner,-h],[outer,-h],[outer,h],[inner,h],[inner,-h]],axis,count);
  }
  function rod(m,a,b,r,sides=10) {
    const start=V(...a),end=V(...b), mid=start.clone().lerp(end,.5);
    cyl(m,mid.x,mid.y,mid.z,r,start.distanceTo(end),new THREE.Quaternion().setFromUnitVectors(V(0,0,1),end.sub(start).normalize()),sides);
  }
  function pipe(m,points,r,resolution=20) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal');
    part(new THREE.TubeGeometry(curve,resolution,r,8,false),m,0,0,0);
  }

  const oak=mat('Quartersawn oak',0xa16135,.09,.54);
  const grain=mat('Honey oak end grain',0xc5874c,.1,.47);
  const walnut=mat('Oiled dark oak mouldings',0x74422a,.12,.51);
  const green=mat('Deep bottle enamel',0x20594f,.37,.41);
  const red=mat('Vermilion enamel',0xa73529,.33,.39);
  const slate=mat('Riven slate',0x293f46,.13,.76);
  const tin=mat('Tinned hook steel',0x88979e,.61,.38);
  const iron=mat('Blackened iron',0x26313a,.51,.46);
  const bronze=mat('Cast phosphor bronze',0xb9773f,.65,.38);
  const brass=mat('Warm polished brass',0xe3a44b,.64,.34);
  const pale=mat('Pale struck brass',0xefbf6a,.64,.29);
  const bone=mat('Ivory enamel inlay',0xffeab4,.09,.45);
  const faded=mat('Chalked check numbers',0x94a39a,.08,.67);
  const ink=mat('Black stamped lettering',0x2f221d,.06,.7);
  const reel=mat('Black number drum',0x19232a,.23,.55);
  // A small set of shop-cut lettering punches. The artwork is actual, exportable geometry.
  const glyphs={
    '0':[[[1,0],[5,0],[6,1],[6,9],[5,10],[1,10],[0,9],[0,1],[1,0]]],
    '1':[[[.5,8],[3,10],[3,0]],[[.5,0],[5.5,0]]],
    '2':[[[0,8],[1.2,10],[4.8,10],[6,8.6],[6,6.5],[0,1],[0,0],[6,0]]],
    '3':[[[0,9.5],[1,10],[5,10],[6,9],[6,6.5],[4.6,5],[1.7,5]],[[4.6,5],[6,3.7],[6,1],[5,0],[1,0],[0,.6]]],
    '4':[[[4.9,0],[4.9,10],[0,3.3],[6.4,3.3]]],
    '5':[[[6,10],[0,10],[0,5.4],[4.6,5.4],[6,4],[6,1.3],[4.6,0],[1,0],[0,1]]],
    '6':[[[5.3,10],[2,10],[0,7.7],[0,1.3],[1.4,0],[4.6,0],[6,1.3],[6,4],[4.6,5.5],[1.4,5.5],[0,4.4]]],
    '7':[[[0,9],[0,10],[6,10],[2.1,0]]],
    '8':[[[1.4,5],[0,6.4],[0,8.7],[1.4,10],[4.6,10],[6,8.7],[6,6.4],[4.6,5],[1.4,5],[0,3.8],[0,1.3],[1.4,0],[4.6,0],[6,1.3],[6,3.8],[4.6,5]]],
    '9':[[[.7,0],[4,0],[6,2.3],[6,8.7],[4.6,10],[1.4,10],[0,8.7],[0,6],[1.4,4.5],[4.6,4.5],[6,5.6]]],
    A:[[[0,0],[2.65,10],[3.35,10],[6,0]],[[1,3.6],[5,3.6]]],
    B:[[[0,0],[0,10],[4.4,10],[6,8.5],[6,6.6],[4.4,5],[0,5]],[[4.4,5],[6,3.5],[6,1.5],[4.4,0],[0,0]]],
    E:[[[6,0],[0,0],[0,10],[6,10]],[[0,5],[4.6,5]]],
    I:[[[.5,10],[5.5,10]],[[3,10],[3,0]],[[.5,0],[5.5,0]]],
    K:[[[0,0],[0,10]],[[0,4.3],[5.8,10]],[[1.5,5.7],[6,0]]],
    L:[[[0,10],[0,0],[6,0]]], N:[[[0,0],[0,10],[6,0],[6,10]]],
    P:[[[0,0],[0,10],[4.4,10],[6,8.4],[6,6.1],[4.4,4.5],[0,4.5]]],
    T:[[[0,10],[6,10]],[[3,10],[3,0]]],
    W:[[[0,10],[1,0],[3,6.4],[5,0],[6,10]]]
  };
  glyphs.O=glyphs['0'];
  function text(m,word,x,y,z,h,th=1.45,space=10,angle=0){
    const sz=h/10,sy=Math.sin(angle),cy=Math.cos(angle);
    for(let j=0;j<word.length;j++){
      const dx=(j-(word.length-1)/2)*space;
      for(const path of glyphs[word[j]])for(let k=1;k<path.length;k++){
        const [x1,y1]=path[k-1],[x2,y2]=path[k];
        const px=x+((x1+x2)/2-3+dx)*sz,py=((y1+y2)/2-5)*sz;
        const g=new THREE.PlaneGeometry((Math.hypot(x2-x1,y2-y1)+th*.81)*sz,th*sz);
        part(g,m,px,y+py*cy-z*sy,py*sy+z*cy,[angle,0,Math.atan2(y2-y1,x2-x1)]);
      }
    }
  }
  function pin(x,y,z,r=.012){
    cyl(brass,x,y,z,r,.008,'z',10,.001);
    box(iron,x,y,z+.004,r*1.29,r*.242,.001,0,[0,0,x*7+y*21]);
  }
  function plate(m,x,y,z,w,h,d,c=.015,b=.002){
    const p=w/2,q=h/2;
    cast(m,x,y,z,[[-p+c,-q],[p-c,-q],[p,-q+c],[p,q-c],[p-c,q],[-p+c,q],[-p,q-c],[-p,-q+c]],d,'z',b);
  }

  // Nine tongue-and-groove boards between the stiles and the riveted back straps.
  for(let j=-4;j<=4;j++){
    const x=.142*j;
    box(j%3?oak:grain,x,.492,.003,.141,.895,.048,.004);
    const streak=[[x-.029,.126,-.0217],[x-.033,.325,-.0217],[x-.027,.529,-.0217],[x-.026,.824,-.0217],[x-.025,.39,-.0217]];
    const s=new THREE.ShapeGeometry(shape(streak.map(([x,y])=>[x,y])));
    part(s,walnut,0,0,-.0218,[0,pi,0]);
  }
  for(const y of [.17,.824]){
    box(iron,0,y,-.025,1.353,.067,.014,.005);
    for(const x of [-.637,-.281,.281,.637])cyl(bronze,x,y,-.04,.017,.018,'z',6);
  }
  for(const s of [-1,1]){
    const x=s*.663;
    box(walnut,x,.522,.028,.095,.911,.125,.009);
    box(oak,x,.525,.091,.078,.914,.026,.006);
    box(grain,x-s*.032,.525,.106,.009,.847,.009,.002);
    box(iron,x,.874,-.03,.067,.17,.02,.006);
    ring(iron,x,.972,-.03,.018,.033,.021,'z',20);
    for(const y of [.206,.739,.905])pin(x,y,.108,.013);
    // Iron straps wrap the sides and terminate beneath the enamel headers.
    for(const y of [.135,.935]){
      box(iron,x,y,.107,.096,.048,.014,.003);
      box(iron,s*.713,y,.031,.014,.048,.156,.003);
      pin(x,y,.119,.011);
    }
  }
  box(walnut,0,.537,.062,.066,.836,.098,.005);
  box(grain,0,.529,.114,.033,.792,.012,.004);
  for(const y of [.225,.513,.75,.863])pin(0,y,.123,.009);
  for(const side of [-1,1]){
    const x=pitch*side/2;
    plate(iron,x,.476,.033,.599,.68,.023,.012,.005);
    plate(slate,x,.474,.046,.579,.644,.021,.008,.003);
    // Brass rules separate the three shifts of pegs.
    for(const y of [.191,.389,.589,.786])box(bronze,x,y,.057,.563,.006,.006,0);
    for(const j of [-1,0,1])box(iron,x+j*.138,.49,.057,.004,.591,.004,0);
    plate(bronze,x,.869,.063,.602,.141,.034,.023,.004);
    plate(side<0?green:red,x,.869,.084,.576,.122,.019,.015,.003);
    text(bone,side<0?'BANK':'PIT',x+.036,.869,.094,.066,1.51,10.9);
    const arrow=[[-.01,-.035],[.01,-.035],[.01,.001],[.035,.001],[0,.039],[-.035,.001],[-.01,.001]];
    cast(bone,x-.173,.869,.095,arrow.map(([u,v])=>[u,-side*v]),.004,'z',0);
    for(const j of [-1,1])pin(x+.26*j,.869,.097,.01);
  }
  // Open catch tray, brass lip and dark felt bottom.
  box(walnut,0,.052,.063,1.444,.104,.185,.012);
  box(grain,0,.077,.116,1.494,.041,.209,.007);
  box(green,0,.1,.155,1.411,.01,.116,.002);
  box(oak,0,.119,.215,1.489,.072,.029,.006);
  box(brass,0,.156,.217,1.497,.013,.035,.003);
  for(const s of [-1,1]){
    box(walnut,s*.724,.113,.14,.043,.08,.156,.006);
    plate(iron,s*.669,.091,.233,.094,.112,.011,.011,.002);
    for(const y of [.062,.119])pin(.669*s,y,.242,.01);
  }

  // Curved pediment, rubbed brass fillet and crossed mining tools.
  const arch=[[-.69,.963],[.69,.963],[.69,1.036],[.587,1.059],[.537,1.121],[.44,1.159],[.331,1.164],[.264,1.195],[.16,1.258],[.113,1.275],[-.113,1.275],[-.16,1.258],[-.264,1.195],[-.331,1.164],[-.44,1.159],[-.537,1.121],[-.587,1.059],[-.69,1.036]];
  function archBand(m,s,z,d,b){
    cast(m,0,0,z,arch.map(([x,y])=>[s*x,1.006+(y-1.006)*s]),d,'z',b);
  }
  archBand(walnut,1.018,.026,.101,.008);
  archBand(grain,.985,.08,.02,.006);
  archBand(bronze,.933,.094,.019,.004);
  archBand(green,.896,.104,.016,.003);
  box(walnut,0,.964,.054,1.461,.058,.148,.009);
  box(grain,0,.991,.059,1.474,.021,.155,.004);
  for(const s of [-1,1]){
    const x=.395*s;
    for(const a of [-.733,.733]){
      const z=a>0?.135:.121;
      box(grain,x,1.073,z,.014,.167,.013,.003,[0,0,a]);
      cast(brass,x,1.073,z+.008,[[-.066,.056],[-.041,.079],[.013,.083],[.053,.069],[.067,.05],[.025,.061],[-.025,.064]],.009,[0,0,a],.001);
    }
    cyl(brass,x,1.073,.144,.012,.019,'z',10);
    cyl(bronze,s*.582,1.023,.117,.013,.012,'z',8);
  }

  // Brass-framed mechanical counter. Both decagonal drums can be turned in place.
  const axleY=1.125, axleZ=.119;
  plate(iron,0,axleY,.116,.315,.243,.102,.026,.004);
  plate(bronze,0,axleY,.155,.3,.225,.081,.017,.004);
  const bezel=shape([[-.15,-.093],[-.133,-.111],[.133,-.111],[.15,-.093],[.15,.093],[.133,.111],[-.133,.111],[-.15,.093]]);
  bezel.holes.push(shape([[-.103,-.035],[-.103,.035],[.103,.035],[.103,-.035]]));
  cast(bronze,0,axleY,.212,bezel,.038,'z',.002);
  box(brass,0,1.205,.236,.219,.05,.012,.003);
  text(ink,'BELOW',0,1.205,.243,.028,1.4,11.4);
  for(const s of [-1,1]){
    box(brass,0,axleY+s*.04,.233,.221,.011,.012,.002);
    box(brass,s*.107,axleY,.233,.011,.083,.013,.002);
    for(const j of [-1,1])pin(s*.128,axleY+j*.076,.235,.009);
    target=pivot(s<0?'Tens drum':'Units drum',s*.057,axleY,axleZ);
    const apothem=.105;
    for(let i=0;i<10;i++){
      const a=i*pi/5;
      part(new THREE.PlaneGeometry(.106,2*apothem*Math.tan(pi/10)),reel,0,-Math.sin(a)*apothem,Math.cos(a)*apothem,[a,0,0]);
      text(bone,String(i),0,0,apothem+.0009,.052,1.71,10,a);
    }
    target=rack;
  }
  box(brass,0,axleY,.232,.018,.073,.016,.002);
  cyl(iron,.177,axleY,.135,.038,.073,'x',14);
  cyl(brass,.211,axleY,.135,.031,.032,'x',14,.003);
  target=pivot('Count ratchet',.208,axleY,.135);
  rod(brass,[0,0,0],[0,-.138,0],.013,10);
  cyl(iron,.013,-.138,0,.018,.072,'x',12);
  cyl(red,.048,-.138,0,.024,.073,'x',14,.005);
  target=rack;

  // The empty check outline is chalked on each side. Hooks go through the punched tabs.
  for(let n=1;n<=12;n++){
    const bankX=(n-1)%4*.138-.54;
    const y=.676-Math.floor((n-1)/4)*.2, hole=y+.05;
    for(const x of [bankX,bankX+pitch]){
      text(faded,String(n),x,y-.013,.058,.038,1.31,9.4);
      cyl(bronze,x,hole,.063,.016,.018,'z',10);
      pipe(tin,[[x,hole,.065],[x,hole-.003,.086],[x,hole-.004,.111],[x,hole+.002,.124],[x,hole+.021,.128]],.0055,7);
    }
    const check=pivot('Collier '+n,bankX+(inPit.includes(n)?pitch:0),hole,.097);
    check.userData.bankX=bankX;
    target=check;
    const tab=shape([[-.054,-.093],[-.054,-.033],[-.028,.012],[-.015,.021],[.015,.021],[.028,.012],[.054,-.033],[.054,-.093],[.038,-.11],[-.038,-.11]]);
    tab.holes.push(shape(Array.from({length:10},(_,j)=>[.014*Math.sin(tau*j/10),.014*Math.cos(tau*j/10)])));
    cast(n%3?brass:pale,0,0,0,tab,.009,'z',.0017);
    plate(bronze,0,-.064,.005,.096,.078,.002,.012,0);
    plate(n%3?pale:brass,0,-.064,.006,.089,.071,.002,.011,0);
    text(ink,String(n),0,-.064,.0077,n<10?.047:.041,1.68,9.75);
    target=rack;
  }
  return finish();
}
