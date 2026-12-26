import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.68,0.36,1];
export function createProp() {
  const group = new THREE.Group();
  const tau = Math.PI*2, sin = Math.sin, cos = Math.cos;
  const point = a => new THREE.Vector3(...a);
  const finish = (name,color,metalness=.28,roughness=.42) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const paint = finish("Marine blue enamel",0x305c79);
  const edge = finish("Rubbed blue enamel",0x477e98);
  const deep = finish("Prussian blue recess",0x1d3b4e);
  const handle = finish("Vermilion lacquer",0xb54228,.17,.34);
  const leather = finish("Russet belting leather",0x82432b,.04,.7);
  const steel = finish("Honed carbon steel",0xb3bdc0,.8,.29);
  const worn = finish("Oiled steel",0x697580,.72,.35);
  const iron = finish("Graphite iron",0x323c43,.59,.48);
  const brass = finish("Worn brass",0xd39a4d,.72,.32);
  const bronze = finish("Bearing bronze",0x946136,.62,.4);
  const oil = finish("Black oil",0x1c2226,.34,.43);
  const wood = finish("Varnished mahogany",0x8a4025,.06,.32);

  function place(mat,g,x,y,z,rot) {
    const obj = new THREE.Mesh(g,mat);
    obj.position.set(x,y,z);
    if(rot) obj.rotation.set(...rot);
    group.add(obj);
    return obj;
  }
  // Bevels on the casting are cut into the specified dimensions.
  function slab(mat,x,y,z,w,h,d,b=.004,rot) {
    if(!b) return place(mat,new THREE.BoxGeometry(w,h,d),x,y,z,rot);
    b=Math.min(b,.47*Math.min(w,h,d));
    const hx=w*.5-b, hy=h*.5-b;
    const s=new THREE.Shape();
    s.moveTo(-hx,-hy); s.lineTo(hx,-hy); s.lineTo(hx,hy); s.lineTo(-hx,hy); s.closePath();
    return place(mat,shell(s,d,b),x,y,z,rot);
  }
  function shell(shape,d,b) {
    const depth=d-2*b;
    return new THREE.ExtrudeGeometry(shape,{depth,curveSegments:5,
      bevelEnabled:b>0,bevelSegments:1,bevelSize:b,bevelThickness:b}).translate(0,0,-depth/2);
  }
  // Cross sections use pairs for lines, quartets for quadratic curves.
  function profile(mat,axis,x,y,z,outline,d,b=.003,holes=[]) {
    function path(points) {
      const s=new THREE.Shape();
      s.moveTo(...points[0]);
      for(const p of points.slice(1)) p.length===2?s.lineTo(...p):s.quadraticCurveTo(...p);
      s.closePath();
      return s;
    }
    const shape=path(outline);
    shape.holes=holes.map(path);
    const g=shell(shape,d,b);
    if(axis==='x')g.rotateY(-Math.PI/2);
    if(axis==='y')g.rotateX(Math.PI/2);
    return place(mat,g,x,y,z);
  }
  function along(axis) {
    return axis==='x'?[0,0,-Math.PI/2]:axis==='z'?[Math.PI/2,0,0]:undefined;
  }
  // Each pair in the turning schedule is [distance down shaft, radius].
  function turn(mat,axis,x,y,z,points,n=24) {
    const p=points.map(([u,r])=>new THREE.Vector2(r,u));
    return place(mat,new THREE.LatheGeometry(p,n),x,y,z,along(axis));
  }
  function drum(mat,axis,x,y,z,r,l,b=.002,n=20) {
    b=Math.min(b,.42*l,.42*r);
    if(!b) return place(mat,new THREE.CylinderGeometry(r,r,l,n),x,y,z,along(axis));
    const h=l*.5;
    return turn(mat,axis,x,y,z,[[-h,0],[-h,r-b],[-h+b,r],[h-b,r],[h,r-b],[h,0]],n);
  }
  function hoop(mat,axis,x,y,z,r,t,n=32,m=7) {
    const rot=axis==='x'?[0,Math.PI/2,0]:axis==='y'?[Math.PI/2,0,0]:undefined;
    return place(mat,new THREE.TorusGeometry(r,t,m,n),x,y,z,rot);
  }
  function rod(mat,a,b,r,r2=r,n=10) {
    const u=point(a),v=point(b),delta=v.clone().sub(u),mid=u.add(v).multiplyScalar(.5);
    const o=place(mat,new THREE.CylinderGeometry(r2,r,delta.length(),n),mid.x,mid.y,mid.z);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    return o;
  }
  function bead(mat,x,y,z,r,n=12) {
    return place(mat,new THREE.SphereGeometry(r,n,8),x,y,z);
  }
  function tube(mat,points,r,n=16,m=6) {
    const curve=new THREE.CatmullRomCurve3(points.map(point));
    return place(mat,new THREE.TubeGeometry(curve,n,r,m),0,0,0);
  }
  function bolt(axis,x,y,z,r=.012,mat=steel) {
    return drum(mat,axis,x,y,z,r,r*.92,.0015,6);
  }
  group.name = "Belt driven pillar drill";
  const cx=-.258, dx=.233, rx=-.522;
  const outline=[[-.511,-.204],[-.439,-.287],[.441,-.287],[.525,-.211],[.525,.211],
    [.441,.287],[-.439,.287],[-.511,.204]];
  profile(oil,'y',0,.016,0,outline,.032,.005);
  profile(paint,'y',0,.054,0,outline,.058,.008);
  const step=outline.map(([x,z])=>[x*.958,z*.925]);
  profile(edge,'y',0,.089,0,step,.031,.006);
  // Counterbored mounting holes in the octagonal base and planed hold-down slots.
  for(const x of [-.448,.454])for(const z of [-.166,.166]){
    drum(worn,'y',x,.106,z,.032,.01,.002,14);
    drum(oil,'y',x,.112,z,.022,.005,0,14);
  }
  slab(deep,.201,.114,0,.417,.03,.452,.009);
  for(let i=0;i<4;i++)
    slab(worn,.201,.134,(i-1.5)*.115,.419,.025,.098,.004);
  turn(paint,'y',cx,0,0,[[.105,0],[.105,.212],[.146,.212],[.158,.196],[.165,.165],
    [.219,.142],[.32,.131],[.341,.114],[.355,.114],[.355,0]],32);
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    bolt('y',cx+cos(a)*.183,.163,sin(a)*.183,.018,steel);
    const rib=profile(edge,'z',cx,0,0,[[.114,.163],[.17,.159],[.139,.205,.124,.294],
      [.112,.302]],.021,.004);
    rib.rotation.y=-a-.51;
  }
  drum(edge,'y',cx,.337,0,.136,.034,.006,28);
  drum(bronze,'y',cx,.357,0,.116,.015,.002);
  drum(steel,'y',cx,.968,0,.094,1.244,.004,36);
  // Rack along the front face of the post for setting the table height.
  slab(bronze,cx,.869,.092,.058,1.002,.025,.004);
  for(let i=0;i<42;i++)slab(worn,cx,.388+i*.0234,.107,.052,.012,.022,0);
  for(const y of [.39,1.352])drum(bronze,'y',cx,y,0,.105,.022,.003);

  // The elevating collar carries the tilting trunnion and cast arm.
  drum(paint,'y',cx,.674,0,.143,.226,.006,28);
  for(const y of [.576,.77])drum(edge,'y',cx,y,0,.151,.036,.005);
  slab(deep,cx,.676,.13,.127,.166,.051,.008);
  slab(edge,cx+.048,.68,.169,.156,.135,.073,.011);
  const crankX=cx+.065;
  drum(bronze,'z',crankX,.682,.207,.051,.045,.004);
  drum(iron,'z',crankX,.682,.235,.031,.024,.004,16);
  rod(worn,[crankX,.682,.244],[crankX-.131,.607,.244],.023,.014);
  bolt('z',crankX,.682,.261,.012);
  drum(brass,'z',crankX-.131,.607,.25,.022,.038,.004,14);
  turn(wood,'z',crankX-.131,.607,.263,[[0,.013],[.024,.019],[.074,.015],[.095,.02],
    [.11,.017],[.116,0]],14);
  rod(steel,[cx,.705,-.114],[cx-.142,.805,-.224],.012);
  bead(wood,cx-.142,.805,-.224,.026);
  const arm=[[-.149,.576],[.02,.593,.159,.668],[.268,.689],[.276,.756],
    [.212,.771],[-.146,.754]];
  const hollow=[[-.102,.648],[-.072,.638],[.077,.69],[.094,.705],[.068,.718],
    [-.091,.716],[-.105,.7]];
  profile(paint,'z',0,0,0,arm,.14,.008,[hollow]);
  slab(edge,.045,.746,0,.392,.033,.181,.005);
  drum(edge,'z',dx,.714,0,.076,.185,.005);
  for(const s of [-1,1]){
    drum(bronze,'z',dx,.714,s*.094,.058,.012,.002);
    bolt('z',dx,.714,s*.107,.028);
  }

  // Circular cast table. Eight milled radial slots and an open drill clearance bore.
  const table=.837;
  turn(deep,'y',dx,table,0,[[-.094,.04],[-.094,.107],[-.054,.145],[-.038,.29],
    [-.016,.29],[-.016,.04],[-.094,.04]],40);
  drum(oil,'y',dx,table-.067,0,.04,.015,0,18);
  hoop(edge,'y',dx,.796,0,.285,.011,40,6);
  function arc(r,start,end,steps){
    return Array.from({length:steps+1},(_,i)=>{const a=start+(end-start)*i/steps;return [r*cos(a),r*sin(a)]});
  }
  turn(steel,'y',dx,table,0,[[-.018,.042],[-.018,.098],[-.002,.098],[0,.095],[0,.044],
    [-.003,.042],[-.018,.042]],32);
  for(let i=0;i<8;i++){
    const a=tau*i/8,b=tau*(i+1)/8;
    const sector=[...arc(.292,a+.042,b-.042,6),...arc(.101,b-.124,a+.124,4)];
    profile(worn,'y',dx,table-.009,0,sector,.018,.002);
    const ca=cos(a+.3927),sa=sin(a+.3927);
    rod(oil,[dx+.225*ca,.836,.225*sa],[dx+.225*ca,.838,.225*sa],.014,.014,14);
  }
  // Column cap, drooping arm and rib retained around the inset oil panel.
  drum(deep,'y',cx,1.544,0,.146,.348,.009,28);
  for(const y of [1.393,1.697]) drum(edge,'y',cx,y,0,.157,.044,.004,28);
  slab(deep,-.136,1.652,0,.785,.113,.18,.012);
  profile(paint,'z',0,0,0,[[-.384,1.421],[-.278,1.378],[-.148,1.415,.039,1.467],
    [.124,1.467],[.148,1.428],[.331,1.428],[.333,1.67],[.25,1.73],
    [-.264,1.73],[-.381,1.683]],.234,.013);
  for(const s of [-1,1]){
    profile(edge,'z',0,0,s*.122,[[-.315,1.469],[-.153,1.485,.014,1.519],[.101,1.521],
      [.101,1.657],[-.286,1.657],[-.315,1.621]],.022,.007);
    profile(deep,'z',0,0,s*.136,[[-.296,1.49],[-.15,1.505,.018,1.54],[.083,1.54],
      [.083,1.64],[-.274,1.64],[-.296,1.615]],.008,.002);
    // Polished surround and inspection door, with quarter-turn catches.
    slab(brass,-.114,1.588,s*.144,.241,.073,.012,.004);
    slab(paint,-.114,1.588,s*.15,.23,.063,.012,.003);
    for(const x of [-.21,-.018])bolt('z',x,1.588,s*.162,.009,brass);
    for(let i=0;i<4;i++)slab(iron,-.16+i*.03,1.588,s*.157,.012,.04,.007,.003,[0,0,-.19]);
  }
  slab(edge,-.033,1.712,0,.62,.044,.274,.007);
  drum(paint,'y',dx,1.526,0,.135,.427,.011,32);
  for(const y of [1.342,1.703])drum(edge,'y',dx,y,0,.15,.053,.006,28);
  drum(bronze,'y',dx,1.311,0,.106,.035,.004);
  // Plated quill, split chuck and the two helical flutes of the steel drill.
  drum(steel,'y',dx,1.277,0,.071,.095,.004,24);
  turn(iron,'y',dx,0,0,[[1.125,0],[1.125,.034],[1.18,.061],[1.223,.061],[1.238,.045],
    [1.238,0]],26);
  drum(worn,'y',dx,1.207,0,.066,.035,.003);
  drum(bronze,'y',dx,1.18,0,.063,.015,.002);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    slab(iron,dx+cos(a)*.066,1.208,sin(a)*.066,.007,.021,.009,0,[0,-a,0]);
  }
  for(let i=0;i<3;i++){
    const a=tau*i/3;
    rod(steel,[dx+.024*cos(a),1.142,.024*sin(a)],[dx+.018*cos(a),1.103,.018*sin(a)],.013,.009,6);
  }
  turn(iron,'y',dx,0,0,[[.91,0],[.924,.014],[1.113,.014],[1.113,0]],14);
  for(const sign of [-1,1]) {
    const cutter=[];
    for(let j=0;j<=39;j++){
      const a=j*.42;
      cutter.push([dx+sign*.012*cos(a),.926+.0039*j,sign*.012*sin(a)]);
    }
    tube(steel,cutter,.006,42,6);
  }

  // A mechanical stop travels on the graduated depth rod beside the spindle.
  slab(edge,.378,1.495,.014,.069,.287,.094,.006);
  slab(brass,.394,1.506,.064,.037,.227,.009,.002);
  for(let i=0;i<16;i++){
    const major=i%5===0;
    slab(iron,.404-(major?.004:0),1.408+i*.013,.07,major?.02:.011,.003,.003,0);
  }
  slab(worn,.335,1.258,0,.208,.023,.052,.003);
  drum(steel,'y',.43,1.434,.002,.013,.365,0,12);
  for(const y of [1.358,1.537])drum(bronze,'y',.43,y,.002,.026,.029,.003,12);
  bolt('y',.43,1.617,.002,.02);
  // Three-arm capstan feed.
  const hy=1.503;
  drum(paint,'z',dx,hy,.135,.104,.124,.008,28);
  drum(brass,'z',dx,hy,.198,.088,.018,.003,24);
  drum(iron,'z',dx,hy,.218,.07,.062,.006);
  drum(worn,'z',dx,hy,.252,.048,.019,.003);
  bolt('z',dx,hy,.269,.028,brass);
  for(let i=0;i<3;i++){
    const a=tau*i/3+.066;
    const v=(r,t)=>[dx+r*cos(a),hy+r*sin(a),t];
    rod(worn,v(.038,.224),v(.092,.244),.023,.016);
    rod(steel,v(.081,.241),v(.257,.296),.013,.011);
    rod(brass,v(.215,.28),v(.239,.288),.017);
    rod(handle,v(.239,.288),v(.294,.31),.018,.03,14);
    bead(handle,...v(.294,.31),.031,16);
  }
  // Countershaft casting, open belt pulleys and line drive.
  slab(edge,-.416,1.446,0,.223,.102,.176,.009);
  profile(paint,'z',0,0,0,[[-.482,1.471],[-.407,1.486,-.371,1.571],
    [-.347,1.616],[-.475,1.616]],.081,.007);
  drum(paint,'y',rx,1.568,0,.096,.323,.008,24);
  for(const y of [1.428,1.684]) drum(edge,'y',rx,y,0,.115,.041,.005);
  drum(bronze,'y',rx,1.396,0,.076,.033,.003);
  drum(steel,'y',rx,1.335,0,.039,.189,.003);
  drum(handle,'y',rx,1.254,0,.139,.121,.006,32);
  drum(worn,'y',rx,1.254,0,.144,.092,.003,32);
  drum(iron,'y',rx,1.184,0,.051,.047,.003);
  for(const x of [dx,rx]){
    drum(worn,'y',x,1.868,0,.048,.31,.006);
    drum(bronze,'y',x,1.746,0,.078,.04,.005);
    for(let i=0;i<3;i++){
      const rad=.12+(i-1)*(x===dx?-.032:.032),y=1.803+i*.076;
      drum(handle,'y',x,y,0,rad,.074,.004,32);
      drum(worn,'y',x,y,0,rad+.001,.056,.002,32);
    }
    drum(iron,'y',x,1.993,0,.062,.023,.003);
    bolt('y',x,2.015,0,.034,brass);
  }
  // Flat hide belt with a laced joint. The opposing cones share the middle step.
  const outer=[...arc(.13,-tau/4,tau/4,18).map(([x,z])=>[dx+x,z]),
    ...arc(.13,tau/4,3*tau/4,18).map(([x,z])=>[rx+x,z])];
  const inner=[...arc(.121,-tau/4,tau/4,18).map(([x,z])=>[dx+x,z]),
    ...arc(.121,tau/4,3*tau/4,18).map(([x,z])=>[rx+x,z])];
  profile(leather,'y',0,1.879,0,outer,.055,.001,[inner]);
  for(let j=0;j<5;j++){
    const y=1.859+j*.01;
    rod(brass,[-.24,y,.129],[-.217,y+.003,.13],.0026,.0026,6);
  }
  for(const x of [-.485,-.288,.055]){
    const z=x<-.4?.055:.083;
    drum(bronze,'y',x,1.75,z,.019,.05,.002,12);
    drum(brass,'y',x,1.78,z,.027,.025,.004,16);
  }
  // A quiet uneven patina follows the castings. Batch disjoint solids by finish.
  const batches = new Map();
  for (const mesh of group.children) {
    mesh.updateMatrix();
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
    g.applyMatrix4(mesh.matrix);
    const p=g.getAttribute('position'), normal=g.getAttribute('normal');
    const colors=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const tone=1+.045*sin(x*29+y*12)*cos(33*z-x*34)+.027*sin(78*y+41*z)
        +.075*normal.getY(i);
      colors.set([tone,tone,tone*.98+.02],i*3);
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    if(!batches.has(mesh.material)) batches.set(mesh.material,[]);
    batches.get(mesh.material).push(g);
  }
  group.clear();
  for (const [mat,parts] of batches) {
    const mesh = new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  return group;
}
