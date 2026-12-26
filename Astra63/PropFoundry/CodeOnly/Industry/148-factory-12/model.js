import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Four-column hydraulic forging press, with a removable wheel die.
export const view=[0.491,0.278,1];
export function createProp(){
  const pi=Math.PI, tau=2*pi, V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const materials=new Map();
  function mat(name, color, metalness=.43, roughness=.46) {
    const surface=new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
    materials.set(surface,{p:[],n:[],c:[]});
    return surface;
  }
  // Bake each casting into the batch for its finish. Vary the patina in object space.
  function part(geometry,m,x,y,z,axis='z') {
    if(axis==='x') geometry.rotateY(pi/2);
    else if(axis==='y') geometry.rotateX(-pi/2);
    else if(axis.isQuaternion) geometry.applyQuaternion(axis);
    else if(Array.isArray(axis)) geometry.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...axis)));
    geometry.translate(x,y,z);
    const b=materials.get(m), {position:p,normal:n}=geometry.attributes, idx=geometry.index;
    for(let j=0;j<(idx?idx.count:p.count);j++){
      const i=idx?idx.getX(j):j, x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const nx=n.getX(i), ny=n.getY(i), nz=n.getZ(i);
      const wear= .946+.037*Math.cos(x*8+z*3)*Math.sin(y*9-z*7)+.05*ny-.19*Math.exp(-Math.abs(y)*5);
      b.p.push(x,y,z); b.n.push(nx,ny,nz); b.c.push(wear,wear*.998,wear*.988);
    }
    geometry.dispose();
  }
  function finish() {
    const group=new THREE.Group();
    for(const [surface,b] of materials){
      if(!b.p.length) continue;
      const meshData=new THREE.BufferGeometry();
      for(const [key,data] of [['position',b.p],['normal',b.n],['color',b.c]]) meshData.setAttribute(key,new THREE.Float32BufferAttribute(data,3));
      const mesh=new THREE.Mesh(meshData,surface);
      mesh.name=surface.name; group.add(mesh);
    }
    const center=new THREE.Box3().setFromObject(group,true).getCenter(V(0,0,0));
    for(const m of group.children) m.geometry.translate(-center.x,0,-center.z);
    return group;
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


  const red=mat('Hematite red press castings',0x9f3926,.32,.41);
  const lip=mat('Worn vermilion edges',0xc25234,.37,.39);
  const shade=mat('Wine red recessed webs',0x662b24,.4,.5);
  const iron=mat('Blue black frame steel',0x354453,.58,.41);
  const steel=mat('Gunmetal steel',0x617281,.64,.36);
  const chrome=mat('Ground ram and columns',0xb3c2cb,.76,.25);
  const tool=mat('Hardened tool steel',0x89959c,.71,.34);
  const brass=mat('Cast bronze fittings',0xc2843b,.64,.34);
  const yellow=mat('Brass rims and collars',0xedb857,.64,.3);
  const copper=mat('Oxidised hydraulic tubing',0xac5735,.57,.36);
  const ivory=mat('Enamel pressure dial',0xffedbd,.08,.36);
  const dark=mat('Carbon steel',0x222d36,.41,.45);
  const handle=mat('Oiled walnut grips',0x743818,.1,.43);

  // Wide eight-sided sole. The feet are part of the lower yoke.
  function slab(m,y,w,d,h,c=.14,b=.013){
    cast(m,0,y,0,[[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]],h,'y',b);
  }
  slab(iron,.079,1.546,1.044,.158,.194,.027);
  slab(steel,.17,1.525,1.02,.069,.189,.012);
  slab(red,.313,1.472,.963,.255,.197,.033);
  slab(shade,.455,1.395,.892,.064);
  slab(red,.53,1.36,.841,.136,.158,.016);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=s*1.063,z=t*.55;
      // Tension tie rods with bronze gland bushes and crown nuts.
      cyl(chrome,x,2.08,z,.116,3.16,'y',24);
      turn(iron,x,.55,z,[[.268,0],[.268,.161],[.235,.199],[.224,.288],[.19,.319],[.115,.319]],'y',20);
      cyl(brass,x,.874,z,.184,.079,'y',16,.009);
      cyl(steel,x,.934,z,.148,.046,'y',20);
      for(const y of [1.871,2.223,3.109]){
        cyl(iron,x,y,z,.203,.088,'y',20,.012);
        cyl(brass,x,y+(y===2.223?.052:-.052),z,.164,.065,'y',20);
      }
      cyl(iron,x,3.652,z,.264,.103,'y',24,.016);
      cyl(steel,x,3.763,z,.211,.164,'y',8,.01);
      cyl(tool,x,3.865,z,.143,.06,'y',16,.008);
      cyl(brass,x,3.906,z,.092,.056,'y',6,.006);
      // Foundation bolts, visible on both the infeed and discharge sides.
      for(const h of [.59,1.266]){
        cyl(iron,s*h,.453,.931*t,.083,.038,'y',12);
        cyl(tool,s*h,.499,.931*t,.06,.081,'y',6);
      }
    }
    for(const t of [-1,1])cyl(steel,s*1.174,.345,t*.981,.046,.072,'z',6);
    box(iron,0,.321,s*.955,1.645,.127,.072,.014);
    for(let j=-3;j<=3;j++)cyl(brass,j*.24,.322,.997*s,.032,.032,'z',6);
  }

  // The forged lower and upper dies key into the two crossheads.
  const bolster=[[-.827,.578],[.827,.578],[.827,.669],[.698,.737],[.629,.829],[.629,.905],[-.629,.905],[-.629,.829],[-.698,.737],[-.827,.669]];
  cast(iron,0,0,0,bolster,1.403,'z',.025);
  slab(steel,.949,.739,.719,.132,.071,.015);
  slab(dark,1.035,.641,.573,.06,.058,.011);
  slab(tool,1.115,.548,.509,.124,.053,.012);
  slab(steel,1.688,.53,.495,.158,.05,.018);
  slab(dark,1.783,.594,.564,.066,.061,.011);
  slab(iron,1.856,.698,.665,.115,.064);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      cyl(iron,s*.646,1.04,t*.478,.058,.055,'y',6);
      box(brass,s*.379,.753,t*.712,.176,.066,.045,.007);
    }
  }
  // A partially upset wheel blank on the die; cooler flanks and a hot forged rim.
  const heat=mat('Cherry heat in the workpiece',0xe64b16,.31,.52);
  heat.emissive.setHex(0xaa1c02); heat.emissiveIntensity=.45;
  const hot=mat('Orange heat at the rim',0xff9134,.29,.5);
  hot.emissive.setHex(0xed5005);hot.emissiveIntensity=.53;
  turn(heat,0,1.177,0,[[0,0],[.352,0],[.412,.032],[.434,.082],[.445,.161],[.421,.213],[.372,.218],[.317,.171],[.219,.16],[.17,.228],[.084,.24],[0,.226]],'y',32);
  turn(hot,0,1.177,0,[[.438,.11],[.448,.149],[.439,.189],[.419,.209],[.398,.217]],'y',32);

  // Thick moving platen with sloped shoulders and a central ram socket.
  slab(red,2.05,1.347,.81,.309,.199,.028);
  slab(shade,1.921,1.345,.816,.057,.201,.007);
  const neck=[[-.96,2.19],[.96,2.19],[.84,2.237],[.588,2.36],[-.588,2.36],[-.84,2.237]];
  cast(red,0,0,0,neck,1.046,'z',.027);
  for(const s of [-1,1]){
    box(lip,0,2.075,s*.823,2.143,.172,.052,.018);
    box(shade,0,2.074,s*.849,2.018,.103,.017,.007);
    for(const x of [-.929,-.65,.65,.929])cyl(yellow,x,2.075,s*.877,.042,.056,'z',6);
  }
  cyl(iron,0,2.392,0,.574,.126,'y',36,.019);
  cyl(steel,0,2.467,0,.468,.079,'y',32,.014);
  cyl(chrome,0,2.772,0,.394,.596,'y',40);
  cyl(brass,0,2.995,0,.477,.089,'y',32,.009);
  cyl(iron,0,3.073,0,.581,.109,'y',32,.019);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    cyl(tool,.51*Math.cos(a),2.999,.51*Math.sin(a),.036,.061,'y',6);
  }

  // A vaulted crown casting incorporates the single-acting hydraulic cylinder.
  const crown=[[-1.372,3.155],[1.372,3.155],[1.386,3.544],[1.279,3.614],[.983,3.631],[.729,3.739],[.484,3.853],[-.484,3.853],[-.729,3.739],[-.983,3.631],[-1.279,3.614],[-1.386,3.544]];
  cast(red,0,0,0,crown,1.662,'z',.032);
  slab(iron,3.151,1.42,.878,.084,.069,.013);
  for(const s of [-1,1]){
    const inset=crown.map(([x,y])=>[x*.925,3.446+(y-3.446)*.772]);
    cast(lip,0,0,.842*s,inset,.073,'z',.013);
    cast(shade,0,0,.88*s,inset.map(([x,y])=>[x*.958,3.413+(y-3.413)*.801]),.036,'z',.009);
    for(const t of [-1,1]){
      box(red,t*.872,3.367,s*.896,.573,.056,.021,.008);
      cyl(brass,t*1.137,3.401,s*.919,.068,.051,'z',6,.005);
      cyl(steel,t*1.137,3.401,s*.95,.031,.033,'z',10);
    }
    box(shade,1.402*s,3.394,0,.053,.242,1.313,.018);
    box(lip,1.434*s,3.394,0,.029,.133,1.205,.012);
    for(const t of [-.523,.523])cyl(brass,1.455*s,3.39,t,.044,.037,'x',6);
  }
  turn(red,0,3.718,0,[[.647,0],[.671,.154],[.614,.237],[.562,.266],[.551,.781],[.622,.833],[.624,.942],[0,.942]],'y',40);
  cyl(iron,0,3.908,0,.697,.127,'y',40,.018);
  cyl(brass,0,3.986,0,.594,.058,'y',36);
  cyl(iron,0,4.528,0,.602,.098,'y',36,.012);
  cyl(yellow,0,4.577,0,.612,.026,'y',36);
  turn(iron,0,4.655,0,[[.671,0],[.67,.107],[.633,.13],[.508,.145],[.443,.194],[.342,.238],[.17,.265],[0,.265]],'y',40);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    cyl(tool,.576*Math.sin(a),4.823,.576*Math.cos(a),.045,.069,'y',6);
  }
  cyl(brass,0,4.941,0,.176,.103,'y',8,.018);
  cyl(steel,0,5.006,0,.092,.061,'y',12);

  // Brass Bourdon gauge, readable from below the crown without lettering.
  cyl(iron,0,3.533,.978,.336,.215,'z',36,.029);
  cyl(brass,0,3.533,1.093,.311,.102,'z',36,.009);
  cyl(ivory,0,3.533,1.148,.274,.027,'z',36);
  ring(yellow,0,3.533,1.157,.264,.298,.043,'z',36);
  for(let i=-10;i<=10;i++){
    const a=i*.239;
    const p=.203-(i%5?0:.036);
    rod(i>6?red:dark,[p*Math.sin(a),3.533+p*Math.cos(a),1.167],[.238*Math.sin(a),3.533+.238*Math.cos(a),1.167],i%5?.007:.011,5);
  }
  rod(red,[-.054,3.467,1.187],[.147,3.693,1.187],.014,7);
  cyl(dark,0,3.533,1.188,.037,.028,'z',12);
  cyl(yellow,0,3.854,.991,.058,.094,'y',8);
  pipe(brass,[[0,3.883,.991],[0,4.076,.977],[0,4.186,.819],[0,4.197,.524]],.032,15);

  // Pressure line on the operator side; return line and rear equaliser on the other side.
  for(const s of [-1,1]){
    const z=s*.158, x=s*1.65;
    const y=s===1?4.304:4.145;
    cyl(iron,s*.617,y,z,.133,.218,'x',16,.011);
    cyl(brass,s*.728,y,z,.116,.082,'x',16);
    pipe(copper,[[s*.71,y,z],[s*1.37,y,z],[s*1.562,y-.043,z],[x,y-.179,z],[x,y-.394,z],[x,3.128,z],[x,1.613,z]],.067,31);
    for(const y of [3.784,3.426,2.342,1.824])cyl(brass,x,y,z,.091,.104,'y',16,.01);
    box(iron,s*1.52,3.394,z,.3,.105,.127,.014);
    cyl(iron,x,1.435,z,.134,.459,'y',18,.018);
    for(const y of [1.236,1.655])cyl(brass,x,y,z,.158,.088,'y',16,.012);
    pipe(steel,[[x,1.23,z],[x,.736,z],[x,.432,z],[s*1.561,.366,z],[s*1.435,.366,z]],.086,16);
    rod(iron,[x,1.429,z],[s*1.211,.704,-.554],.046);
    cyl(brass,x,1.448,z+.122,.103,.214,'z',20);
    if(s===1){
      cyl(steel,x,1.448,.574,.053,.61,'z',16);
      cyl(iron,x,1.448,.914,.112,.166,'z',18,.018);
      rod(brass,[x,1.444,.921],[x+.284,1.943,.921],.037);
      rod(handle,[x+.24,1.867,.921],[x+.356,2.066,.921],.06,14);
      cyl(yellow,x,1.448,1.008,.069,.035,'z',6);
    } else {
      part(new THREE.TorusGeometry(.205,.027,7,24),red,x,1.448,.137);
      for(let i=0;i<3;i++){
        const a=tau*i/3;
        rod(red,[x,1.448,.126],[x+.214*Math.cos(a),1.448+.214*Math.sin(a),.137],.02);
      }
    }
  }
  return finish();
}
