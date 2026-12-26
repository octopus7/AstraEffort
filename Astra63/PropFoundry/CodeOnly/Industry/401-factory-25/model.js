import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.61,0.33,1];
export function createProp() {
  const group = new THREE.Group();
  const tau = Math.PI*2, sin = Math.sin, cos = Math.cos;
  const point = a => new THREE.Vector3(...a);
  const finish = (name,color,metalness=.28,roughness=.42) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const paint = finish("Old turquoise machine enamel",0x33736f);
  const edge = finish("Sea green cast rims",0x569388);
  const deep = finish("Deep petrol enamel",0x1f4649);
  const red = finish("Vermilion fibre washer",0xbd482c);
  const china = finish("Warm ivory porcelain",0xe4d7b5,.01,.25);
  const fine = finish("Fine grey emery",0xd7cec0,.04,.86);
  const coarse = finish("Coarse emery stone",0x929499,.04,.89);
  const water = finish("Steel tinted cooling water",0x3d6272,.19,.18);
  const steel = finish("Honed carbon steel",0xb3bdc0,.8,.29);
  const worn = finish("Oiled steel",0x697580,.72,.35);
  const iron = finish("Graphite iron",0x323c43,.59,.48);
  const brass = finish("Worn brass",0xd39a4d,.72,.32);
  const bronze = finish("Bearing bronze",0x946136,.62,.4);
  const oil = finish("Black oil",0x1c2226,.34,.43);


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
  group.name="Twin emery wheel pedestal grinder";
  // Granular emery. Seeded fine and coarse grains share one small repeating map.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');
    c.width=c.height=256;
    const ctx=c.getContext('2d');
    const pixels=ctx.createImageData(256,256);
    let seed=7261;
    const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){
      const k=(j*256+i)*4;
      const band=8*cos(j*.63)+7*sin(j*.24);
      const v=201+band+73*(rng()-.5)+25*(rng()-.5);
      pixels.data.set([v,v,v,255],k);
    }
    ctx.putImageData(pixels,0,0);
    const grain=new THREE.CanvasTexture(c);
    grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
    grain.repeat.set(3,1);
    grain.colorSpace=THREE.SRGBColorSpace;
    coarse.map=fine.map=grain;
  }
  const center=1.053;
  // Eight-sided flared pedestal, turned edges and large anchor lugs.
  function oct(w,d,c){
    return [[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]];
  }
  function casting(mat,rings) {
    const pos=[],uv=[];
    for(let j=1;j<rings.length;j++){
      const points=([y,w,d,c])=>oct(w,d,c).map(([x,z])=>[x,y,z]);
      const lo=points(rings[j-1]),hi=points(rings[j]);
      for(let i=0;i<8;i++){
        const k=(i+1)%8;
        pos.push(...lo[i],...hi[i],...hi[k],...lo[i],...hi[k],...lo[k]);
        uv.push(0,0,0,1,1,1,0,0,1,1,1,0);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    place(mat,g,0,0,0);
  }
  profile(iron,'y',0,.024,0,oct(.307,.299,.074),.048,.006);
  profile(deep,'y',0,.059,0,oct(.311,.303,.076),.037,.006);
  profile(edge,'y',0,.084,0,oct(.271,.26,.079),.032,.006);
  casting(paint,[[.093,.247,.227,.068],[.128,.238,.215,.068],[.184,.196,.186,.053],
    [.228,.182,.171,.052],[.644,.147,.141,.046],[.683,.161,.151,.047],[.745,.223,.19,.06]]);
  profile(deep,'y',0,.13,0,oct(.235,.214,.068),.025,.004);
  profile(edge,'y',0,.191,0,oct(.199,.19,.057),.018,.003);
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      const x=s*.252,z=side*.207;
      drum(iron,'y',x,.094,z,.034,.029,.003,14);
      bolt('y',x,.118,z,.024,steel);
      // Fluted fillets bridge the narrow skirt.
      const low=[s*.129,.2,side*.173],high=[s*.101,.659,side*.14];
      rod(edge,low,high,.014,.01,8);
    }
    // Louvered access on each sloping side.
    const at=y=>s*(.182-.084*(y-.228));
    slab(deep,at(.426),.426,0,.019,.334,.174,.007,[0,0,.084*s]);
    slab(paint,at(.426)+s*.009,.426,0,.018,.312,.152,.006,[0,0,.084*s]);
    for(let n=0;n<5;n++){
      const y=.337+n*.042;
      slab(iron,at(y)+s*.02,y,0,.013,.013,.11,.005,[0,0,.084*s]);
      slab(edge,at(y)+s*.026,y+.013,0,.023,.017,.121,.005,[0,0,-.27*s]);
    }
    for(const y of [.297,.547])bolt('x',at(y)+s*.023,y,0,.011,brass);
  }
  // Knife switch in a brass housing with a porcelain block.
  const front=profile(deep,'z',0,.431,.157,[[-.107,-.162],[-.081,-.197],[.081,-.197],
    [.107,-.162],[.087,.156],[.052,.19],[-.052,.19],[-.087,.156]],.025,.005);
  front.rotation.x=-.072;
  const door=profile(paint,'z',0,.431,.173,[[-.092,-.153],[-.073,-.18],[.073,-.18],
    [.092,-.153],[.073,.149],[.048,.175],[-.048,.175],[-.073,.149]],.016,.003);
  door.rotation.x=-.072;
  for(const y of [.287,.57])bolt('z',0,y,.187-(y-.431)*.072,.013,brass);
  slab(bronze,0,.442,.193,.137,.193,.041,.009);
  slab(china,0,.442,.218,.108,.165,.02,.008);
  for(const y of [.392,.489]){
    slab(brass,0,y,.241,.085,.033,.037,.004);
    for(const s of [-1,1])bolt('z',s*.028,y,.262,.009,iron);
  }
  slab(bronze,0,.453,.267,.031,.134,.014,.003,[.24,0,0]);
  rod(iron,[0,.51,.281],[0,.546,.303],.012);
  bead(red,0,.553,.307,.027,16);
  // Pedestal cap and rigid bearing supports.
  profile(deep,'y',0,.731,0,oct(.231,.193,.062),.049,.006);
  profile(edge,'y',0,.761,0,oct(.297,.201,.044),.042,.006);
  profile(paint,'y',0,.792,0,oct(.35,.209,.054),.042,.006);
  for(const s of [-1,1]){
    profile(paint,'x',s*.288,0,0,[[-.151,.804],[-.078,.892,-.087,1.041],
      [.087,1.041],[.078,.892,.151,.804]],.084,.008);
    drum(edge,'x',s*.289,center,0,.103,.111,.008,28);
    drum(bronze,'x',s*.295,center,0,.071,.129,.007,26);
    slab(deep,s*.289,center,0,.106,.026,.254,.004);
    for(const z of [-.109,.109])bolt('y',s*.289,center+.024,z,.014);
    drum(brass,'y',s*.289,1.18,0,.024,.067,.004,16);
    drum(bronze,'y',s*.289,1.218,0,.033,.024,.003,16);
    hoop(brass,'y',s*.289,1.227,0,.03,.004,16,6);
    for(const z of [-.161,.161])bolt('y',s*.29,.824,z,.018,steel);
  }
  slab(deep,0,.839,0,.416,.066,.291,.009);
  slab(paint,0,.875,0,.339,.092,.242,.009);
  // Electric field case, parallel cooling fins, brass retaining bands.
  drum(iron,'x',0,center,0,.046,1.243,.003,24);
  drum(paint,'x',0,center,0,.19,.335,.007,40);
  for(let i=0;i<20;i++){
    const a=i*tau/20;
    slab(edge,0,center+.198*cos(a),.198*sin(a),.285,.033,.019,.005,[a,0,0]);
  }
  for(const s of [-1,1]){
    drum(deep,'x',s*.161,center,0,.214,.035,.006,40);
    drum(brass,'x',s*.169,center,0,.215,.012,.002,40);
    drum(paint,'x',s*.192,center,0,.185,.047,.012,32);
    drum(worn,'x',s*.221,center,0,.116,.03,.005,24);
    for(let j=0;j<8;j++){
      const a=j*tau/8;
      bolt('x',s*.22,center+.154*cos(a),.154*sin(a),.014,worn);
    }
  }
  // Flexible supply conduit enters the cast terminal cover at the rear.
  slab(deep,0,.954,-.172,.166,.105,.111,.014);
  slab(edge,0,.954,-.234,.179,.111,.03,.008);
  for(const x of [-.064,.064])bolt('z',x,.954,-.255,.012,brass);
  slab(deep,0,.524,-.15,.102,.106,.064,.008);
  tube(iron,[[0,.943,-.237],[.061,.871,-.286],[.077,.758,-.279],
    [.032,.616,-.236],[0,.529,-.176]],.017,24,9);
  for(const [y,z] of [[.943,-.253],[.529,-.185]])
    drum(brass,'z',0,y,z,.027,.042,.004,14);

  // Curved wheel hoods expose just the working face of the coarse and fine stones.
  function sector(x,mat,outer,inner,depth,start,end,steps,b=.003){
    const arc=(r,a,b)=>Array.from({length:steps+1},(_,i)=>{
      const t=a+i*(b-a)/steps;
      return [r*cos(t),r*sin(t)];
    });
    profile(mat,'x',x,center,0,[...arc(outer,start,end),...arc(inner,end,start)],depth,b);
  }
  for(const s of [-1,1]){
    const w=s*.502;
    drum(worn,'x',s*.386,center,0,.057,.103,.004,20);
    drum(iron,'x',s*.431,center,0,.09,.044,.004,26);
    drum(s>0?coarse:fine,'x',w,center,0,.205,.102,.005,56);
    drum(red,'x',s*.555,center,0,.105,.012,.002,32);
    drum(worn,'x',s*.569,center,0,.093,.024,.005,28);
    drum(iron,'x',s*.584,center,0,.058,.017,.003,20);
    bolt('x',s*.605,center,0,.046,brass);
    drum(worn,'x',s*.627,center,0,.023,.013,.002,14);
    // Mounting plate, web, side flanges, rolled edge and bright wear stripe.
    sector(s*.409,deep,.236,.058,.025,.692,5.56,28);
    sector(s*.503,paint,.239,.225,.17,.692,5.56,32);
    sector(s*.589,edge,.244,.182,.026,.692,5.56,30);
    sector(s*.607,deep,.233,.194,.013,.723,5.532,30);
    sector(s*.614,brass,.225,.219,.005,.857,5.39,30,.001);
    for(let j=0;j<5;j++){
      const a=.824+j*1.137;
      bolt('x',s*.619,center+.21*sin(a),.21*cos(a),.015,steel);
    }
    slab(edge,s*.392,.917,-.067,.102,.058,.171,.006);
    slab(deep,s*.331,.885,-.091,.09,.115,.078,.007);
    // Adjustable spark tongue above the exposed face.
    slab(worn,w,1.202,.188,.176,.025,.084,.004,[.41,0,0]);
    slab(iron,w,1.218,.182,.103,.022,.047,.005,[.41,0,0]);
    bolt('y',w,1.237,.181,.017,brass);
    // The grinding rest pivots on the inboard lug, clear of the stone.
    profile(edge,'x',s*.392,0,0,[[.045,.831],[.067,.896],[.157,.905],
      [.257,.996],[.294,.996],[.294,.932],[.173,.84]],.039,.007);
    drum(deep,'x',s*.401,.886,.127,.047,.076,.005,18);
    bolt('x',s*.447,.886,.127,.026,brass);
    drum(iron,'x',s*.469,.982,.267,.032,.222,.004,16);
    slab(paint,w,1.001,.267,.171,.037,.071,.005);
    slab(worn,w,1.025,.267,.216,.027,.108,.005);
    slab(steel,w,1.041,.273,.211,.008,.093,.002);
    drum(bronze,'x',s*.589,.982,.267,.028,.032,.003,14);
    bolt('x',s*.613,.982,.267,.019);
    // Sloped clean-out at the bottom of each guard.
    slab(deep,w,.847,-.129,.129,.064,.094,.008,[.49,0,0]);
    slab(edge,w,.814,-.153,.137,.021,.094,.005,[.49,0,0]);
  }

  // A small cooling pot on a swinging arm beside the operator.
  const px=-.249,pz=.341;
  slab(deep,-.165,.741,.133,.065,.069,.083,.006);
  drum(brass,'y',-.165,.702,.138,.025,.094,.003,14);
  rod(iron,[-.165,.672,.138],[px,.672,pz],.02,.025,10);
  drum(paint,'y',px,.681,pz,.075,.035,.004,24);
  turn(bronze,'y',px,.69,pz,[[0,0],[0,.073],[.009,.079],[.1,.104],[.112,.104],
    [.112,.092],[.01,.064],[.01,0]],30);
  hoop(brass,'y',px,.796,pz,.099,.009,32,7);
  drum(water,'y',px,.777,pz,.09,.004,0,30);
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
