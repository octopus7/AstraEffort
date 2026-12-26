import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.49,0.34,1];
export function createProp() {
  const group = new THREE.Group();
  const tau = Math.PI*2, sin = Math.sin, cos = Math.cos;
  const point = a => new THREE.Vector3(...a);
  const finish = (name,color,metalness=.28,roughness=.42) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const paint = finish("Bottle green stove enamel",0x286357);
  const edge = finish("Worn green cast edges",0x3c8270);
  const deep = finish("Recessed forest enamel",0x193f3e);
  const red = finish("Oxide red wheel enamel",0xad422d);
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
  group.name="Cone pulley screw cutting lathe";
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

  // Flared, pierced standards and their bolted soles.
  const legs=[[-.32,.048],[-.31,.102],[-.252,.148,-.217,.364],[-.196,.53,-.225,.565],
    [-.25,.606],[-.25,.646],[.25,.646],[.25,.606],[.225,.565],
    [.196,.53,.217,.364],[.252,.148,.31,.102],[.32,.048],[.18,.048],
    [.142,.099],[.122,.397,.077,.46],[0,.527,-.077,.46],[-.122,.397,-.142,.099],[-.18,.048]];
  for(const x of [-.85,.85]){
    profile(paint,'x',x,0,0,legs,.21,.009);
    slab(paint,x,.642,0,.346,.062,.537,.01);
    slab(edge,x,.611,0,.304,.026,.51,.006);
    for(const s of [-1,1]){
      slab(deep,x,.031,s*.265,.303,.062,.194,.012);
      slab(edge,x,.06,s*.265,.266,.028,.16,.007);
      for(const u of [-1,1]){
        bolt('y',x+u*.113,.08,s*.32,.018,worn);
        // vertical reinforcing fin rising out of each foot
        profile(edge,'x',x+u*.087,0,0,[[s*.317,.077],[s*.311,.117],[s*.23,.246,s*.234,.544],
          [s*.25,.587],[s*.194,.58],[s*.18,.395,s*.24,.082]],.035,.006);
      }
      profile(deep,'x',x,0,0,[[s*.293,.097],[s*.211,.32,s*.217,.538],[s*.194,.538],
        [s*.186,.315,s*.27,.097]],.148,.003);
      bolt('z',x,.508,s*.227,.014,brass);
      // Caps and gussets tying the ends into the longitudinal table
      profile(paint,'z',x,0,s*.14,[[-.218,.66],[-.099,.528,-.115,.371],
        [.115,.371],[.099,.528,.218,.66]],.064,.008);
      slab(edge,x,.567,s*.182,.206,.047,.022,.006);
      bolt('z',x,.565,s*.197,.015,bronze);
    }
  }
  slab(deep,0,.341,0,1.71,.119,.098,.008);
  for(const y of [.285,.397]) slab(paint,0,y,0,1.76,.03,.151,.005);

  // Shallow swarf pan, box bed and the milled, unpainted ways.
  slab(deep,0,.683,0,2.29,.039,.616,.012);
  slab(worn,0,.706,0,2.24,.012,.581,.004);
  for(const s of [-1,1]){
    slab(edge,0,.714,s*.302,2.31,.043,.024,.006);
    slab(edge,s*1.143,.714,0,.022,.043,.58,.006);
    slab(paint,0,.79,s*.124,2.231,.169,.096,.008);
    slab(deep,0,.781,s*.17,2.19,.061,.013,.003);
    slab(edge,0,.859,s*.125,2.254,.05,.118,.004);
    slab(steel,0,.895,s*.123,2.255,.033,.11,.004);
    slab(worn,0,.911,s*.123,2.253,.013,.069,.003);
  }
  for(let x=-1.05;x<=1.06;x+=.35)slab(paint,x,.78,0,.057,.14,.24,.003);
  // Short curls of bronze swarf caught inside the raised tray.
  for(const [x,z,len,phase] of [[-.4,.226,.093,1],[-.212,.251,.077,2],
    [.427,.204,.06,.4],[.5,.235,.099,2.3],[-.124,-.25,.083,-.3]]){
    const path=[];
    for(let j=0;j<=19;j++){
      const a=phase+j*.87;
      path.push([x+len*j/19,.726+.012*sin(a),z+.012*cos(a)+j*.001]);
    }
    tube(brass,path,.0033,20,4);
  }
  // Long power feed shaft and split bronze nuts.
  const feed=.811;
  drum(worn,'x',.24,feed,.236,.022,1.77,0,16);
  for(const x of [-.632,1.067]){
    slab(paint,x,feed,.212,.087,.092,.12,.012);
    drum(bronze,'x',x,feed,.235,.035,.096,.004,16);
    bolt('z',x,feed,.275,.015);
  }
  // Coarse helical witness of the lead screw, interrupted at the apron.
  for(const [start,count] of [[-.583,18],[.292,24]]){
    const coil=[];
    for(let i=0;i<=count*9;i++){
      const a=i*tau/9;
      coil.push([start+i*.03/9,feed+.022*sin(a),.236+.022*cos(a)]);
    }
    tube(steel,coil,.004,count*9,4);
  }
  drum(steel,'x',1.126,feed,.236,.029,.047,.004,12);
  bolt('x',1.154,feed,.236,.02);

  // Headstock, open belt cone and capped split bearings.
  const cy=1.143;
  slab(deep,-.789,.935,0,.683,.065,.393,.009);
  slab(paint,-.789,.964,0,.655,.064,.351,.008);
  for(const x of [-1.062,-.511]){
    profile(paint,'x',x,0,0,[[-.179,.968],[-.165,1.047,-.126,cy],[-.09,cy+.031],
      [.09,cy+.031],[.126,cy],[.165,1.047,.179,.968]],.109,.008);
    drum(edge,'x',x,cy,0,.128,.13,.007,28);
    drum(bronze,'x',x,cy,0,.094,.142,.006,24);
    slab(deep,x,cy,0,.131,.035,.306,.005);
    for(const s of [-1,1])bolt('y',x,cy+.027,s*.126,.017);
    drum(bronze,'y',x,1.278,0,.021,.034,.002,12);
    drum(brass,'y',x,1.299,0,.029,.019,.004,14);
  }
  drum(iron,'x',-.781,cy,0,.068,.777,.004,24);
  for(let i=0;i<4;i++){
    const x=-.931+i*.096,r=.14-i*.018;
    drum(red,'x',x,cy,0,r,.092,.006,26);
    drum(worn,'x',x,cy,0,r+.001,.074,.002,26);
    if(i===0)hoop(bronze,'x',x-.045,cy,0,.119,.006,28);
  }
  // Back gears and tumbler gear at the outboard end.
  drum(worn,'x',-.844,1.044,-.178,.024,.66,0,14);
  for(const x of [-1.028,-.618]){
    slab(paint,x,1.004,-.169,.068,.099,.091,.006);
    drum(edge,'x',x,1.044,-.178,.053,.093,.003,14);
  }
  function gear(x,y,z,r,num,web){
    drum(web,'x',x,y,z,r,.048,.004,26);
    drum(iron,'x',x-.025,y,z,r*.78,.006,0,26);
    hoop(bronze,'x',x-.026,y,z,r*.82,.007,28);
    for(let i=0;i<num;i++){
      const a=tau*i/num;
      slab(worn,x,y+r*cos(a),z+r*sin(a),.049,.026,r*3/num,0,[a,0,0]);
    }
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      rod(web,[x-.028,y,z],[x-.028,y+cos(a)*r*.78,z+sin(a)*r*.78],.014,.01,7);
    }
    drum(web,'x',x,y,z,r*.34,.084,.003,16);
    bolt('x',x-.048,y,z,.019,steel);
  }
  gear(-1.174,cy,0,.124,25,red);
  gear(-1.174,.944,.068,.076,16,red);
  slab(paint,-1.125,.907,.066,.064,.112,.12,.008);
  // Feed selector in a raised boss
  profile(paint,'z',-.893,0,.208,[[-.218,.799],[-.199,.929],[.174,.929],[.195,.799],
    [.138,.744],[-.127,.744]],.095,.008);
  slab(deep,-.899,.848,.259,.33,.111,.017,.008);
  for(const x of [-1.029,-.765])bolt('z',x,.853,.272,.011,brass);
  for(let i=0;i<7;i++){
    const a=i*.34-1.02;
    slab(brass,-.899+.092*sin(a),.826+.065*cos(a),.269,.005,.012,.004,0,[0,0,-a]);
  }
  drum(iron,'z',-.899,.835,.273,.057,.035,.003);
  drum(brass,'z',-.899,.835,.297,.039,.017,.003);
  rod(worn,[-.899,.835,.303],[-.811,.983,.343],.018,.01);
  bead(wood,-.811,.983,.343,.027);

  // Scroll chuck, three stepped jaws and a brass blank being turned between centres.
  drum(iron,'x',-.421,cy,0,.112,.056,.004,24);
  drum(worn,'x',-.37,cy,0,.157,.095,.006,36);
  drum(steel,'x',-.358,cy,0,.159,.031,.003,36);
  drum(iron,'x',-.319,cy,0,.135,.012,.003,28);
  hoop(steel,'x',-.313,cy,0,.113,.005,32);
  for(let i=0;i<3;i++){
    const a=tau*i/3+.19, c=cos(a), s=sin(a);
    slab(steel,-.301,cy+.097*c,.097*s,.037,.116,.042,.003,[a,0,0]);
    slab(worn,-.279,cy+.068*c,.068*s,.026,.055,.048,.002,[a,0,0]);
    bolt('x',-.281,cy+.129*c,.129*s,.01);
    rod(iron,[-.392,cy+.151*s,-.151*c],[-.392,cy+.159*s,-.159*c],.014);
  }
  turn(brass,'x',0,cy,0,[[-.329,.047],[-.106,.047],[-.096,.041],[-.086,.025],
    [-.012,.025],[.024,.041],[.031,.043],[.154,.043],[.159,.034],[.279,.034],
    [.284,.044],[.323,.044],[.329,.036],[.329,0]],30);
  for(const u of [-.14,.051,.131,.298])drum(bronze,'x',u,cy,0,.047,.007,0,24);

  // Apron, cross slide, rotating compound, cutter and steel tool clamp.
  const cx=.08;
  slab(edge,cx,.941,.026,.434,.065,.484,.008);
  profile(paint,'z',cx,0,.285,[[-.21,.933],[.21,.933],[.21,.806],[.172,.765],
    [.069,.758],[.038,.713,-.087,.716],[-.18,.718,-.209,.79]],.09,.008);
  slab(deep,cx,.852,.332,.367,.095,.015,.007);
  for(const x of [-.09,.235])bolt('z',x,.875,.343,.01,brass);
  drum(worn,'z',-.009,.79,.352,.062,.072,.004);
  handWheel('z',-.009,.79,.409,.127,3.93,5,red);
  drum(bronze,'z',.211,.808,.361,.039,.05,.003,14);
  rod(steel,[.211,.808,.387],[.285,.736,.426],.014,.01);
  bead(wood,.285,.736,.426,.023,10);
  slab(worn,cx,.979,.071,.233,.036,.49,.005);
  slab(paint,cx,1.003,.136,.272,.036,.371,.004);
  drum(bronze,'z',cx,.995,.337,.044,.058,.002);
  drum(steel,'z',cx,.995,.372,.038,.026,.002);
  for(let i=0;i<16;i++) {
    const a=tau*i/16;
    slab(iron,cx+.038*cos(a),.995+.038*sin(a),.375,.002,.003,i%4?.009:.019,0,[0,0,a]);
  }
  handWheel('z',cx,.995,.403,.063,.57,4,worn);
  drum(worn,'y',.019,1.029,.149,.124,.038,.004);
  slab(paint,.018,1.05,.155,.197,.038,.252,.003,[0,-.38,0]);
  slab(iron,-.015,1.102,.135,.114,.082,.121,.006);
  slab(steel,-.05,1.131,.094,.034,.023,.152,.002);
  slab(worn,-.015,1.155,.135,.137,.025,.132,.003);
  bolt('y',-.015,1.177,.135,.023,bronze);
  for(const x of [-.062,.031])for(const z of [.092,.178])bolt('y',x,1.174,z,.01);
  rod(steel,[-.015,1.177,.135],[.141,1.217,.212],.013,.009);
  bead(wood,.141,1.217,.212,.019);

  // Tailstock pedestal, barrel and quill lock.
  slab(deep,.805,.935,0,.393,.05,.377,.006);
  slab(edge,.805,.96,0,.363,.04,.344,.006);
  profile(paint,'z',.8,0,0,[[-.158,.975],[-.054,1.003,-.13,1.125],[.139,1.125],
    [.093,1.054,.159,.975]],.186,.009);
  for(const s of [-1,1]){
    profile(deep,'z',.8,0,.096*s,[[-.091,.994],[-.061,1.048],[-.067,1.078],
      [.09,1.078],[.108,.994]],.012,.004);
    bolt('z',.819,1.029,.109*s,.017,brass);
  }
  drum(edge,'x',.783,cy,0,.101,.402,.008,28);
  for(const x of [.599,.962]){
    drum(paint,'x',x,cy,0,.117,.056,.006,28);
    drum(bronze,'x',x,cy,0,.087,.07,.004,24);
  }
  turn(steel,'x',0,cy,0,[[.322,0],[.388,.04],[.411,.04],[.416,.053],[.576,.053]],24);
  drum(iron,'x',.441,cy,0,.056,.017,.002);
  drum(worn,'x',1.034,cy,0,.039,.13,.003,16);
  handWheel('x',1.096,cy,0,.138,1.97,5,red);
  drum(bronze,'y',.646,1.251,0,.031,.042,.003,12);
  rod(worn,[.646,1.262,0],[.768,1.357,.056],.017,.011);
  bead(wood,.768,1.357,.056,.027);
  drum(brass,'y',.899,1.242,0,.023,.029,.003,14);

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
