import * as THREE from 'three';

const PI = Math.PI, TAU = PI * 2;
const V = (x,y,z) => new THREE.Vector3(x,y,z);

function workshop(root) {
  function metal(name, color, metalness=.45, roughness=.42) {
    return new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
  }
  function part(mat, geom, x,y,z, axis='y') {
    const o = new THREE.Mesh(geom,mat);
    o.position.set(x,y,z);
    if(axis==='x') o.rotation.z=-PI/2;
    if(axis==='z') o.rotation.x=PI/2;
    if(axis==='-x') o.rotation.z=PI/2;
    if(axis==='-z') o.rotation.x=-PI/2;
    root.add(o);
    return o;
  }
  function turn(mat, profile,x,y,z,axis='y',n=32) {
    return part(mat,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n),x,y,z,axis);
  }
  function cyl(mat,r,h,x,y,z,axis='y',n=24,r2=r) {
    return part(mat,new THREE.CylinderGeometry(r2,r,h,n),x,y,z,axis);
  }
  function shape(mat,s,depth,b,x,y,z) {
    const geo=new THREE.ExtrudeGeometry(s,{depth:depth-2*b,bevelEnabled:b>0,
      bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:4});
    geo.translate(0,0,-depth/2+b);
    return part(mat,geo,x,y,z);
  }
  function plate(mat,poly,depth,b,x,y,z) {
    const s = new THREE.Shape(poly.map(p=>new THREE.Vector2(...p)));
    return shape(mat,s,depth,b,x,y,z);
  }
  function block(mat,w,h,d,b,x,y,z) {
    const a=w/2-b, c=h/2-b;
    return plate(mat,[[-a,-c],[a,-c],[a,c],[-a,c]],d,b,x,y,z);
  }
  function rod(mat,r,a,b,n=12,r2=r) {
    const from=V(...a), to=V(...b), t=to.clone().sub(from);
    const center=from.clone().add(to).multiplyScalar(.5);
    const o=cyl(mat,r,t.length(),...center.toArray(),'y',n,r2);
    o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());
    return o;
  }
  function pipe(mat,r,path,steps=18,sides=9) {
    const line=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    return part(mat,new THREE.TubeGeometry(line,steps,r,sides,false),0,0,0);
  }
  function ring(mat,r,t,x,y,z,axis='z',n=32) {
    const o=part(mat,new THREE.TorusGeometry(r,t,6,n),x,y,z);
    if(axis==='x') o.rotation.y=PI/2;
    if(axis==='y') o.rotation.x=PI/2;
    return o;
  }
  function bolt(mat,r,x,y,z,axis='y') {
    cyl(mat,r,r*.82,x,y,z,axis,6);
  }
  return {metal,part,turn,cyl,shape,plate,block,rod,pipe,ring,bolt};
}

export const view=[.85,.46,1];

export function createProp() {
  const pump=new THREE.Group();
  pump.name="End suction centrifugal water pump";
  const {metal,part,turn,cyl,shape,plate,block,rod,pipe,ring,bolt}=workshop(pump);
  const enamel=metal('Peacock blue pump enamel',0x237276,.34,.39);
  const dark=metal('Aged deep marine enamel',0x1b5157,.38,.46);
  const highlight=metal('Polished edges on cast iron',0x488c8b,.38,.4);
  const iron=metal('Blued cast iron',0x37434b,.64,.4);
  const black=metal('Oil and graphite packing',0x1e252a,.28,.68);
  const steel=metal('Lathe finished steel',0x9eaaa6,.78,.32);
  const nut=metal('Heat tinted steel nuts',0x6f7778,.68,.37);
  const red=metal('Red oxide belt wheel',0xaa4934,.36,.44);
  const bronze=metal('Old bronze fittings',0xaf6a36,.69,.38);
  const brass=metal('Burnished gunmetal',0xe2ad59,.68,.31);
  const ivory=metal('Warm ivory enamel',0xffe9bc,.09,.38);
  const H=.555, Z=.19;

  // The foundation is a hollow-webbed casting with two mounting pads.
  for(const side of [-1,1]) {
    const x=side*.292;
    block(iron,.16,.034,.97,.008,x,.017,-.04);
    block(dark,.122,.069,.914,.01,x,.057,-.04);
    block(enamel,.137,.029,.91,.007,x,.098,-.04);
    for(const z of [-.449,.37]){
      cyl(nut,.036,.007,x,.116,z,'y',12);
      bolt(iron,.027,x,.129,z);
      cyl(steel,.013,.009,x,.142,z,'y',12);
    }
  }
  for(const z of [Z,-.307]){
    block(dark,.585,.074,.198,.008,0,.062,z);
    block(enamel,.555,.044,.22,.008,0,.112,z);
    for(const side of [-1,1]) {
      const x=.234*side;
      bolt(nut,.023,x,.14,z);
      for(const t of [-1,1]) {
        const foot=plate(enamel,[[.095,.125],[.221,.125],[.203,.17],[.103,.358],[.085,.35]],.026,.004,0,0,z+t*.067);
        if(side<0) foot.rotation.y=PI;
      }
    }
  }
  // Increasing spiral section, ending in a tangent delivery neck.
  const spiral=[],indices=[],tint=[];
  const cross=[[1,0],[.965,.63],[.83,.87],[.58,.99],[-.6,1],[-.87,.87],[-1,.48],[-1,-.51],
    [-.85,-.88],[-.53,-1],[.54,-1],[.84,-.86],[.962,-.62]];
  const N=cross.length;
  function section(x,y,nx,ny,rad,deep){
    const i=spiral.length/3;
    cross.forEach(([u,v],k)=>{
      spiral.push(x+nx*u*rad,y+ny*u*rad,Z+deep*v);
      const tone=.945+.042*v+.065*ny+.014*Math.sin(x*18+y*25);
      tint.push(tone,tone,tone);
      if(i>0){
        const a=i+k,b=i+(k+1)%N;
        indices.push(a-N,b-N,a,b-N,b,a);
      }
    });
  }
  for(let i=0;i<=68;i++){
    const t=i/68, a=PI-t*TAU, r=.277+.064*t;
    const c=Math.cos(a),s=Math.sin(a);
    section(c*r,H+s*r,c,s,.058+.061*t,.071+.046*t);
  }
  for(let j=1;j<=12;j++){
    const k=j/12;
    section(-.341,H+.52*k,-1,0,.119-.022*k,.117-.019*k);
  }
  const volute=new THREE.BufferGeometry();
  volute.setAttribute('position',new THREE.Float32BufferAttribute(spiral,3));
  volute.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
  volute.setIndex(indices);
  volute.computeVertexNormals();
  const cast=enamel.clone();cast.name="Worn peacock volute";cast.vertexColors=true;
  part(cast,volute,0,0,0);

  turn(dark,[[0,-.157],[.166,-.157],[.252,-.13],[.293,-.09],[.302,-.065],[.302,.108],[.289,.119],[0,.119]],0,H,Z,'z',48);
  turn(iron,[[.213,.105],[.294,.105],[.295,.129],[.213,.129]],0,H,Z,'z',48);
  turn(enamel,[[0,.122],[.291,.122],[.302,.132],[.302,.157],[.293,.166],[.231,.166],[.22,.177],
    [.205,.198],[.176,.211],[.145,.226],[.125,.245],[.114,.265],[.114,.324],[0,.324]],0,H,Z,'z',48);
  ring(highlight,.278,.005,0,H,Z+.165,'z',48);
  ring(brass,.227,.004,0,H,Z+.171,'z',48);
  for(let i=0;i<12;i++){
    const a=TAU*(i+.5)/12, c=Math.cos(a),s=Math.sin(a);
    const x=.256*c,y=H+.256*s;
    cyl(iron,.021,.008,x,y,Z+.168,'z',12);
    bolt(i%3===1?brass:nut,.017,x,y,Z+.179,'z');
    if(i%2===0) {
      const rib=plate(enamel,[[.106,.209],[.21,.182],[.218,.183],[.142,.262],[.11,.297]],.026,.003,0,H,Z);
      rib.rotation.order='ZXY';rib.rotation.x=PI/2;rib.rotation.z=a+PI/12;
    }
  }
  // Both flanges have open machined bolt holes and a recessed pipe bore.
  function flange(x,y,z,axis,r) {
    const R=r*1.69, bore=r*.765;
    turn(enamel,[[r*.91,-.108],[r,-.108],[r,-.051],[r*1.04,-.035],[r*1.23,-.017],[r*.91,-.017]],x,y,z,axis,36);
    const face=new THREE.Shape();
    face.absarc(0,0,R,0,TAU,false);
    const hole=(u,v,h)=>{const cut=new THREE.Path();cut.absarc(u,v,h,0,TAU,true);face.holes.push(cut)};
    hole(0,0,bore);
    for(let i=0;i<8;i++){
      const a=TAU*(i+.5)/8;
      hole(R*.795*Math.cos(a),R*.795*Math.sin(a),r*.137);
    }
    const geo=new THREE.ExtrudeGeometry(face,{depth:.036,curveSegments:20,bevelEnabled:false});
    geo.translate(0,0,-.018);
    const disk=part(enamel,geo,x,y,z);
    if(axis==='y')disk.rotation.x=-PI/2;
    ring(highlight,R-.003,.004,x,y,z,axis,48);
    const p=distance=>[x,y+(axis==='y'?distance:0),z+(axis==='z'?distance:0)];
    turn(steel,[[bore,.017],[r*1.15,.017],[r*1.11,.026],[bore,.026],[bore,.016]],x,y,z,axis,40);
    turn(black,[[bore,-.093],[bore,.019],[bore-.004,.019],[bore-.004,-.088],[0,-.088]],x,y,z,axis,40);
    cyl(black,bore,.004,...p(-.088),axis,36);
    ring(dark,r,.009,...p(-.044),axis);
  }
  flange(0,H,Z+.42,'z',.114);
  flange(-.341,H+.55,Z,'y',.101);

  // Integral rear feet, stuffing box and exposed coupling.
  plate(dark,[[-.171,.128],[.171,.128],[.127,.218],[.094,.283],[-.105,.309],[-.15,.25]],.175,.011,0,0,Z);
  turn(enamel,[[0,-.244],[.102,-.244],[.121,-.231],[.121,-.195],[.153,-.17],[.196,-.147],[.217,-.136],[0,-.115]],0,H,Z,'z',36);
  turn(bronze,[[0,-.13],[.078,-.13],[.087,-.123],[.087,-.09],[.117,-.086],[.117,-.065],[0,-.065]],0,H,0,'z');
  cyl(steel,.049,.597,0,H,-.344,'z',28);
  for(const s of [-1,1]) {
    rod(nut,.012,[s*.093,H,-.118],[s*.093,H,.03]);
    bolt(brass,.019,s*.093,H,-.11,'z');
  }
  const B=-.301;
  plate(dark,[[-.19,.141],[.19,.141],[.19,.172],[.104,.389],[.102,.515],[-.102,.515],[-.104,.389],[-.19,.172]],.149,.01,0,0,B);
  for(const sign of [-1,1]) {
    const web=plate(enamel,[[.092,.129],[.214,.129],[.103,.49],[.077,.491]],.047,.006,0,0,B);
    if(sign<0)web.rotation.y=PI;
    block(enamel,.05,.269,.175,.007,sign*.081,.29,B).rotation.z=sign*.24;
  }
  block(enamel,.342,.069,.205,.01,0,H-.043,B);
  block(iron,.342,.009,.204,.003,0,H-.006,B);
  block(highlight,.339,.035,.202,.007,0,H+.014,B);
  cyl(enamel,.116,.187,0,H,B,'z',32);
  for (const sign of [-1,1]){
    const z=B+.098*sign;
    cyl(bronze,.084,.026,0,H,z,'z',28);
    ring(brass,.065,.006,0,H,z,'z');
    cyl(steel,.014,.12,.14*sign,H-.019,B,'y',12);
    bolt(nut,.025,.14*sign,H+.041,B);
  }
  turn(brass,[[.013,0],[.013,.038],[.033,.045],[.034,.087],[.039,.09],[.039,.099],[.032,.106],[0,.106]],0,H+.11,B,'y',20);
  cyl(bronze,.035,.028,0,H+.173,B,'y',20);
  cyl(brass,.01,.014,0,H+.219,B,'y',12);
  // Crowned flat-belt wheel, ribbed hub and six swept spokes.
  const P=-.584;
  turn(red,[[.243,-.104],[.259,-.104],[.267,-.098],[.267,.095],[.259,.104],[.243,.104],[.238,.094],[.238,-.094],[.243,-.104]],0,H,P,'z',48);
  turn(steel,[[.263,-.089],[.27,-.088],[.274,-.02],[.274,.02],[.27,.088],[.263,.089]],0,H,P,'z',48);
  for(let i=0;i<6;i++){
    const spoke=new THREE.Shape();
    spoke.moveTo(.049,-.029);
    spoke.bezierCurveTo(.139,-.046,.161,.055,.244,.054);
    spoke.lineTo(.244,.086);
    spoke.bezierCurveTo(.137,.086,.139,.009,.048,.027);
    spoke.closePath();
    shape(red,spoke,.055,.005,0,H,P).rotation.z=TAU*i/6;
  }
  turn(red,[[0,-.098],[.064,-.098],[.08,-.088],[.08,.085],[.063,.094],[0,.094]],0,H,P,'z');
  cyl(iron,.054,.033,0,H,P-.104,'z');
  bolt(brass,.037,0,H,P-.127,'z');
  // Discharge gauge and its elbow branch, oil return and drain cock.
  const gx=-.167,gy=1.006;
  pipe(bronze,.013,[[-.29,.826,Z],[-.217,.826,Z],[gx,.842,Z],[gx,.926,Z]]);
  cyl(brass,.029,.046,-.239,.826,Z,'x',6);
  cyl(brass,.021,.064,gx,.918,Z,'y',8);
  cyl(iron,.09,.059,gx,gy,Z,'z',40);
  ring(brass,.081,.01,gx,gy,Z+.031);
  cyl(ivory,.074,.005,gx,gy,Z+.032,'z',40);
  for(let i=0;i<=16;i++){
    const a=-PI*.78+i*PI*1.56/16;
    const t=i%4===0?.014:.007;
    block(i>13?red:black,.0035,t,.002,0,gx+Math.sin(a)*(.064-t/2),gy+Math.cos(a)*(.064-t/2),Z+.036).rotation.z=-a;
  }
  rod(iron,.004,[gx+.012,gy-.012,Z+.039],[gx-.032,gy+.038,Z+.039],6,.002);
  cyl(brass,.009,.007,gx,gy,Z+.041,'z',12);
  pipe(bronze,.009,[[.065,H+.065,-.09],[.103,H+.087,-.088],[.151,H+.055,-.051],[.151,H+.011,.056]],16,8);
  cyl(brass,.021,.037,.064,H+.064,-.089,'y',6);
  cyl(bronze,.023,.069,.212,.249,.314,'z',8);
  bolt(brass,.026,.212,.249,.352,'z');
  for(const mesh of pump.children) mesh.position.z+=.035;
  return pump;
}
