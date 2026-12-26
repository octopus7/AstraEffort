import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.91,0.43,1];
export function createProp() {
  const group = new THREE.Group();
  const tau = Math.PI*2, sin = Math.sin, cos = Math.cos;
  const point = a => new THREE.Vector3(...a);
  const finish = (name,color,metalness=.28,roughness=.42) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const paint = finish("Oxblood machine enamel",0x903f31);
  const edge = finish("Red oxide casting",0xb75139);
  const deep = finish("Dark garnet enamel",0x612f2a);
  const line = finish("Buff pinstripe",0xe9c58a,.22,.45);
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
  group.name="Universal horizontal hand mill";
  function handWheel(axis,x,y,z,r,ang,spokes=5,mat=iron,handle=true) {
    const pos=(a,d,u=0)=>axis==='x'?[x+u,y+d*sin(a),z+d*cos(a)]:
      axis==='z'?[x+d*cos(a),y+d*sin(a),z+u]:[x+d*cos(a),y+u,z+d*sin(a)];
    const t=.095*r;
    hoop(mat,axis,x,y,z,r,t,32,7);
    for(let i=0;i<spokes;i++) {
      const a=ang+tau*i/spokes;
      rod(mat,pos(a,r*.15,-t),pos(a,r),t,t*.68,8);
    }
    drum(mat,axis,x,y,z,r*.23,r*.45,.003,14);
    drum(brass,axis,...pos(0,0,r*.23),r*.16,r*.08,.001,12);
    bolt(axis,...pos(0,0,r*.3),r*.094);
    if(handle) {
      drum(brass,axis,...pos(ang,r,t),t*1.45,t*3,0,12);
      turn(wood,axis,...pos(ang,r,t*1.6),[[0,t],[t*2,t*1.2],[t*5,t*.99],
        [t*7,t*1.46],[t*8,t*1.2],[t*8.3,0]],12);
    }
  }

  // Reservoir foot. The front step catches oil beneath the travelling knee.
  const sole=[[-.41,-.566],[-.337,-.639],[.337,-.639],[.41,-.566],[.41,.438],
    [.343,.505],[-.343,.505],[-.41,.438]];
  profile(iron,'y',0,.036,0,sole,.072,.009);
  profile(paint,'y',0,.078,0,sole.map(([x,z])=>[x*.968,z*.969]),.048,.008);
  slab(deep,0,.101,.247,.68,.013,.4,.005);
  for(const s of [-1,1]){
    slab(edge,.348*s,.109,.239,.03,.048,.483,.005);
    for(const z of [-.528,.38]) {
      drum(iron,'y',.348*s,.125,z,.036,.026,.003,12);
      bolt('y',.348*s,.144,z,.026,worn);
    }
  }
  slab(edge,0,.109,.465,.699,.048,.03,.005);

  // Bell-bottom standard with a hollow waist, side inspection doors and lock dogs.
  const tower=[[-.574,.136],[-.574,.213],[-.422,.446,-.511,.88],
    [-.562,1.015],[-.56,1.227],[-.479,1.308],[-.178,1.308],
    [-.081,1.224],[-.081,.193],[-.038,.136]];
  const border=[[-.492,.186],[-.394,.417,-.434,.718],[-.395,.807],
    [-.221,.807],[-.165,.732],[-.165,.186]];
  const panel=[[-.464,.209],[-.37,.424,-.411,.715],[-.38,.78],
    [-.236,.78],[-.193,.716],[-.193,.209]];
  profile(paint,'x',0,0,0,tower,.464,.014);
  slab(deep,0,.139,-.303,.593,.07,.587,.01);
  slab(edge,0,.179,-.304,.542,.032,.547,.007);
  slab(bronze,0,.161,-.304,.555,.009,.562,.002);
  for(const s of [-1,1]){
    profile(edge,'x',.233*s,0,0,border,.026,.006);
    profile(deep,'x',.247*s,0,0,panel,.017,.003);
    slab(bronze,.26*s,.449,-.306,.022,.329,.203,.009);
    slab(paint,.276*s,.449,-.306,.027,.31,.19,.007);
    for(let j=0;j<4;j++){
      slab(iron,.29*s,.421+j*.041,-.306,.012,.014,.121,.005);
      slab(edge,.303*s,.434+j*.041,-.306,.024,.016,.132,.004,[0,0,-.22*s]);
    }
    for(const y of [.344,.558])drum(bronze,'y',.286*s,y,-.399,.016,.061,.003,12);
    bolt('x',.298*s,.354,-.235,.016,brass);
  }
  // Rear cover with strapped hinges.
  profile(deep,'z',0,.0,-.519,[[-.172,1.018],[-.172,1.152],[-.126,1.233],
    [.126,1.233],[.172,1.152],[.172,1.018]],.116,.006);
  for(const x of [-.128,.128]){
    slab(edge,x,1.118,-.58,.045,.204,.015,.006);
    for(const y of [1.053,1.19])bolt('z',x,y,-.597,.016);
  }
  slab(paint,0,1.115,-.581,.167,.13,.022,.008);
  for(let i=0;i<3;i++)slab(iron,0,1.08+i*.031,-.597,.126,.013,.01,.004);

  // Knee slide, rack and jack screw.
  slab(deep,0,.588,-.069,.508,.852,.069,.007);
  for(const s of [-1,1]) {
    slab(worn,.191*s,.593,-.025,.088,.812,.038,.005);
    slab(steel,.19*s,.595,-.008,.039,.794,.014,.003);
  }
  drum(paint,'y',0,.188,.273,.101,.163,.007,26);
  drum(edge,'y',0,.125,.273,.136,.045,.007);
  drum(bronze,'y',0,.274,.273,.076,.043,.005);
  drum(iron,'y',0,.361,.273,.049,.166,0);
  for(let i=0;i<7;i++)drum(steel,'y',0,.303+i*.014,.273,.053,.008,0,16);
  profile(paint,'x',0,0,0,[[-.033,.285],[.048,.285],[.122,.372,.352,.413],
    [.456,.464],[.456,.609],[-.033,.609]],.374,.011);
  for(const s of [-1,1]){
    slab(edge,.192*s,.443,.01,.086,.339,.096,.008);
    profile(deep,'x',s*.194,0,0,[[.069,.377],[.239,.453,.379,.475],
      [.411,.5],[.411,.564],[.069,.564]],.018,.005);
    for(const z of [.115,.358])bolt('x',s*.211,.52,z,.015,brass);
  }
  slab(edge,0,.614,.21,.445,.066,.501,.008);
  slab(worn,0,.649,.21,.368,.035,.498,.005);

  // Three feeds. Graduated collars and cast spoke wheels are all hand operated.
  function dial(axis,x,y,z,r) {
    drum(iron,axis,x,y,z,r,.054,.003,24);
    drum(brass,axis,x,y,z,r+.002,.036,.003,24);
    for(let j=0;j<24;j++){
      const a=j*tau/24, l=j%6?.014:.028;
      if(axis==='z')slab(iron,x+(r+.002)*cos(a),y+(r+.002)*sin(a),z,.003,.004,l,0,[0,0,a]);
      else slab(iron,x,y+(r+.002)*cos(a),z+(r+.002)*sin(a),l,.003,.004,0,[a,0,0]);
    }
  }
  drum(paint,'z',0,.529,.458,.097,.079,.007);
  dial('z',0,.529,.521,.073);
  drum(steel,'z',0,.529,.564,.028,.064,.002,14);
  handWheel('z',0,.529,.605,.143,3.7,5,worn);
  // Elevating crank in a projecting boss
  drum(paint,'x',.231,.449,.083,.071,.095,.005);
  drum(worn,'x',.287,.449,.083,.048,.064,.004);
  rod(steel,[.32,.449,.083],[.32,.311,.173],.027,.016);
  drum(brass,'x',.329,.449,.083,.029,.032,.004,16);
  drum(bronze,'x',.329,.311,.173,.022,.046,.003,14);
  turn(wood,'x',.351,.311,.173,[[0,.017],[.03,.021],[.071,.017],[.106,.022],
    [.123,.017],[.128,0]],14);

  // Swivel saddle, polished cross travel guides and four T-slots.
  slab(paint,0,.69,.207,.492,.06,.409,.008);
  drum(worn,'y',0,.722,.207,.215,.031,.004,28);
  slab(edge,0,.763,.207,.547,.066,.36,.008);
  slab(iron,.037,.8,.207,1.191,.043,.296,.005);
  slab(paint,.037,.837,.207,1.212,.056,.372,.006);
  slab(iron,.037,.861,.207,1.22,.022,.378,.002);
  for(let i=0;i<5;i++)
    slab(steel,.037,.882,.207+(i-2)*.079,1.222,.028,.063,.004);
  slab(bronze,.034,.833,.397,1.127,.028,.014,.003);
  for(let i=0;i<41;i++){
    const x=-.487+i*.026;
    slab(steel,x,.831,.405,.003,i%5?.009:.019,.004,0);
  }
  for(const x of [-.272,.389]){
    slab(deep,x,.797,.407,.068,.084,.041,.004);
    bolt('z',x,.81,.438,.016);
  }
  for(const x of [-.57,.643]){
    slab(edge,x,.795,.207,.056,.131,.159,.006);
    drum(worn,'x',x,.781,.207,.06,.103,.004,20);
  }
  dial('x',.715,.781,.207,.059);
  drum(steel,'x',.763,.781,.207,.031,.054,.003,14);
  handWheel('x',.803,.781,.207,.143,-1.18,5,worn);
  drum(bronze,'x',-.642,.781,.207,.044,.056,.005,14);
  bolt('x',-.677,.781,.207,.023,worn);
  // Flat bar and paired stepped clamps. A slot is being cut along its length.
  slab(bronze,0,.911,.204,.622,.031,.155,.003);
  // Milled channel runs out on the right of the partially cut stock.
  slab(brass,-.177,.931,.204,.26,.013,.151,.002);
  for(const z of [.145,.263])slab(brass,.13,.931,z,.354,.013,.033,.001);
  slab(brass,.13,.927,.204,.354,.003,.084,.001);
  for(const s of [-1,1]){
    slab(iron,.392*s,.917,.204,.064,.043,.085,.004);
    slab(worn,.331*s,.949,.204,.162,.025,.065,.004);
    drum(iron,'y',.341*s,.946,.204,.018,.106,0,12);
    bolt('y',.341*s,.973,.204,.027);
  }

  // Cone pulley and large back-gear wheel attached to the through shaft.
  const gy=1.025,gz=-.327;
  drum(iron,'x',-.051,gy,gz,.069,1.005,.005,20);
  for(const x of [-.241,.241]){
    drum(edge,'x',x,gy,gz,.148,.057,.007);
    drum(bronze,'x',x,gy,gz,.101,.097,.007);
  }
  for(let i=0;i<3;i++){
    const r=.193-.041*i,x=-.349-.09*i;
    drum(deep,'x',x,gy,gz,r,.09,.006,28);
    drum(worn,'x',x,gy,gz,r+.001,.073,.002,28);
  }
  bolt('x',-.58,gy,gz,.045,brass);
  const gx=.359;
  drum(deep,'x',gx,gy,gz,.077,.155,.008,24);
  drum(brass,'x',gx,gy,gz,.058,.174,.005,18);
  bolt('x',.46,gy,gz,.038,worn);
  turn(worn,'x',gx,gy,gz,[[-.047,.201],[-.047,.228],[-.04,.236],[.04,.236],[.047,.228],
    [.047,.201],[.04,.192],[-.04,.192],[-.047,.201]],40);
  hoop(line,'x',gx+.044,gy,gz,.208,.006,40,6);
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    const spoke=[[.058,0],[.118,.029],[.163,.025],[.20,.004]].map(([r,t])=>
      [gx,gy+sin(a)*r+cos(a)*t,gz+cos(a)*r-sin(a)*t]);
    tube(edge,spoke,.024,8,8);
  }

  // Overarm, split clamp and drop bracket with an adjustable bronze bushing.
  const ram=1.401, sy=1.077;
  slab(deep,0,1.289,-.334,.46,.083,.484,.009);
  slab(edge,0,1.333,-.334,.408,.037,.446,.005);
  slab(line,0,1.318,-.334,.464,.007,.488,.002);
  drum(paint,'z',0,ram,-.34,.127,.461,.006,28);
  for(const z of [-.523,-.138]){
    drum(edge,'z',0,ram,z,.143,.07,.006,28);
    slab(deep,0,ram,z,.346,.038,.077,.005);
    for(const s of [-1,1])bolt('y',.151*s,ram+.026,z,.016,brass);
    drum(bronze,'y',0,ram+.149,z,.022,.031,.002,12);
    drum(brass,'y',0,ram+.168,z,.03,.014,.003,14);
  }
  drum(worn,'z',0,ram,-.034,.081,1.293,.004,32);
  for(const z of [-.68,.621])drum(steel,'z',0,ram,z,.086,.025,.004,28);
  drum(iron,'z',0,ram,.638,.056,.014,.001);
  drum(paint,'z',0,ram,.477,.126,.106,.009,28);
  profile(paint,'z',0,0,.475,[[-.102,1.394],[-.055,1.231,-.089,1.091],
    [.089,1.091],[.055,1.231,.102,1.394]],.088,.008);
  profile(deep,'z',0,0,.52,[[-.055,1.324],[-.032,1.221,-.049,1.146],
    [.049,1.146],[.032,1.221,.055,1.324]],.013,.003);
  slab(edge,0,1.227,.528,.027,.159,.017,.004);
  drum(edge,'z',0,sy,.475,.105,.118,.006,28);
  drum(bronze,'z',0,sy,.482,.077,.131,.006,26);
  drum(worn,'z',0,sy,.541,.058,.043,.005,24);
  bolt('z',0,sy,.572,.034,brass);
  slab(edge,.124,ram,.473,.075,.074,.104,.006);
  bolt('y',.131,ram+.044,.473,.026,iron);
  rod(worn,[.131,ram+.056,.473],[.24,ram+.115,.472],.016,.011);
  bead(wood,.24,ram+.115,.472,.026);
  // Horizontal spindle and compression spacers.
  drum(paint,'z',0,sy,-.037,.161,.135,.008,32);
  drum(bronze,'z',0,sy,.033,.101,.034,.006,28);
  drum(steel,'z',0,sy,.245,.043,.442,.004,24);
  for(const z of [.091,.322])drum(worn,'z',0,sy,z,.061,.08,.003,24);
  for(const z of [.146,.263,.38])drum(bronze,'z',0,sy,z,.065,.03,.003,24);
  // Side-and-face cutter with skewed flutes, each tooth swept across the blank.
  drum(iron,'z',0,sy,.205,.132,.079,.004,36);
  for(let i=0;i<20;i++){
    const a=tau*i/20;
    const tooth=slab(steel,0,sy,.205,.026,.032,.083,.002);
    const p=tooth.geometry.getAttribute('position');
    for(let j=0;j<p.count;j++){
      const u=p.getX(j),v=p.getY(j)+.133,w=p.getZ(j),t=a+w*2;
      p.setXYZ(j,u*cos(t)-v*sin(t),v*cos(t)+u*sin(t),w);
    }
    tooth.geometry.computeVertexNormals();
  }
  drum(steel,'z',0,sy,.25,.084,.012,.002);
  // Copper drip oiler serving the arbor bushing.
  drum(bronze,'y',-.089,1.285,.477,.018,.057,.003,12);
  turn(brass,'y',-.089,1.318,.477,[[-.018,0],[-.018,.013],[-.003,.028],
    [.024,.028],[.027,0]],14);
  tube(bronze,[[-.089,1.275,.477],[-.114,1.25,.477],[-.09,1.177,.477],[-.055,1.149,.477]],.005);
  // Longitudinal feed engagement on the front left of the saddle.
  drum(bronze,'z',-.156,.704,.421,.042,.069,.003,16);
  rod(worn,[-.156,.704,.446],[-.267,.613,.521],.018,.01);
  bead(wood,-.267,.613,.521,.028);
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
