import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Counterbalanced hand folder for sheet metal. Front leaf rotates about the clamping edge.
export const view=[0.80,0.315,1];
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


  const blue=mat('Prussian blue baked enamel',0x365e77,.36,.43);
  const lighter=mat('Blue enamel edge wear',0x527f94,.41,.4);
  const inset=mat('Recessed cast steel',0x213f55,.38,.49);
  const iron=mat('Lampblack ironwork',0x2c3b45,.62,.39);
  const hard=mat('Machined tool steel',0x72828c,.68,.36);
  const silver=mat('Bright steel arrises',0xbccbd2,.78,.26);
  const brass=mat('Bronze bearing shells',0xb87832,.65,.36);
  const gold=mat('Honey brass hardware',0xf0bc66,.67,.32);
  const red=mat('Red lead balance weights',0xaa4332,.42,.39);
  const wood=mat('Waxed cherry handles',0x9f4828,.1,.39);
  const copper=mat('Cold rolled copper sheet',0xd27747,.62,.32);
  const cut=mat('Fresh sheared copper edge',0xf5a467,.7,.28);
  const tilt=.831, ct=Math.cos(tilt), st=Math.sin(tilt);
  const axisY=1.095, axisZ=.209;
  const fold=(x,y,z)=>[x,axisY+y*ct+z*st,axisZ+z*ct-y*st];
  const turnAxis=(dy,dz)=>new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(0,dy,dz).normalize());
  const sec=(a)=>a.map(([z,y])=>[-z,y]);

  // Cast A-frame trestles; a clear arch lets scrap and cut lengths pass underneath.
  const foot=shape(sec([[-.654,.064],[-.617,.157],[-.438,.708],[-.461,.847],[.269,.847],[.246,.718],[.428,.161],[.454,.064],[.212,.064],[.116,.438],[.066,.517],[.005,.551],[-.194,.551],[-.264,.522],[-.31,.453],[-.422,.064]]));
  for(const s of [-1,1]){
    const x=s*1.136;
    cast(blue,x,0,0,foot,.149,'x',.017);
    cast(lighter,x+s*.075,0,0,foot,.033,'x',.005);
    cast(inset,x+s*.095,0,0,sec([[-.586,.139],[-.403,.715],[.204,.715],[.394,.139],[.286,.139],[.146,.542],[.04,.607],[-.238,.607],[-.337,.562],[-.488,.139]]),.024,'x',.004);
    for(const z of [-.54,.336]){
      box(iron,x,.023,z,.389,.046,.316,.008);
      box(blue,x,.073,z,.379,.085,.305,.015);
      for(const a of [-1,1]){
        cyl(hard,x+.14*a,.12,z,.039,.02,'y',12);
        cyl(gold,x+.14*a,.141,z,.03,.037,'y',6);
      }
    }
    for(const [z,y] of [[.337,.215],[-.511,.215],[.09,.67],[-.266,.67]]){
      cyl(brass,x+s*.124,y,z,.043,.052,'x',16);
      cyl(iron,x+s*.152,y,z,.029,.032,'x',6);
    }
    box(inset,x,.794,-.083,.287,.086,.783,.01);
    box(blue,x,.85,-.084,.314,.079,.844,.015);
  }
  for(const z of [-.511,.337]){
    cyl(iron,0,.215,z,.049,2.36,'x',16);
    for(const s of [-1,1])cyl(brass,s*1.017,.215,z,.068,.119,'x',14,.007);
  }
  box(inset,0,.894,-.09,2.65,.082,.666,.012);
  box(blue,0,.982,-.173,2.65,.146,.748,.024);
  box(hard,0,1.061,-.176,2.425,.068,.767,.012);

  // Projecting rear gauge rails with sliding stops and square-thread clamps.
  for(const s of [-1,1]){
    const x=s*.804;
    box(iron,x,1.034,-.744,.098,.089,.711,.009);
    box(hard,x,1.075,-.756,.073,.032,.676,.005);
    box(blue,x,1.062,-.931,.168,.154,.121,.02);
    cyl(brass,x,1.16,-.931,.045,.049,'y',6);
    cyl(hard,x,1.207,-.931,.021,.059,'y',12);
    cyl(gold,x,1.236,-.931,.012,.149,'x',10);
    rod(inset,[x,.887,-.235],[x,1.004,-1.048],.032,8);
  }
  box(lighter,0,1.117,-.885,1.869,.094,.064,.009);

  // Curved top clamping truss and replaceable wiping edge.
  const cheeks=(t)=>{
    const r=[[-1.209,1.153+t],[1.209,1.153+t],[1.209,1.359-t]];
    for(let i=10;i>=-10;i--){
      const x=i*.106;
      r.push([x,1.501-.109*x*x-t]);
    }
    r.push([-1.209,1.359-t]);return r;
  };
  cast(blue,0,0,-.021,cheeks(.007),.239,'z',.015);
  for(const k of [-1,1]){
    const z=-.021+k*.117;
    cast(lighter,0,0,z,cheeks(.049).map(([x,y])=>[x*.948,y]),.034,'z',.006);
    cast(inset,0,0,z+k*.021,cheeks(.077).map(([x,y])=>[x*.905,y]),.021,'z',.004);
    for(const x of [-1.002,-.722,-.397,0,.397,.722,1.002]){
      cyl(hard,x,1.308,z+k*.03,.037,.027,'z',14);
      cyl(gold,x,1.308,z+k*.048,.025,.024,'z',6);
    }
  }
  cast(hard,0,0,0,sec([[-.158,1.108],[.197,1.108],[.149,1.17],[-.158,1.17]]),2.319,'x',.005);
  box(silver,0,1.12,.191,2.306,.027,.043,.003);
  // The moving leaf is positioned at a forty-eight degree fold.
  function leaf(m,x,y,z,w,h,d,r=.009){
    box(m,...fold(x,y,z),w,h,d,r,[-tilt,0,0]);
  }
  leaf(blue,0,-.188,.13,2.308,.291,.193,.017);
  leaf(hard,0,-.026,.126,2.324,.052,.254,.006);
  leaf(silver,0,-.028,.25,2.302,.046,.014,.002);
  leaf(inset,0,-.18,.231,2.229,.179,.028,.006);
  leaf(lighter,0,-.068,.238,2.322,.033,.044,.007);
  leaf(blue,0,-.305,.233,2.36,.056,.062,.009);
  for(let j=-5;j<=5;j++){
    cyl(gold,...fold(.207*j,-.175,.258),.026,.045,turnAxis(st,ct),6);
  }
  // Two angled lifting handles with turned hardwood grips.
  for(const k of [-1,1]){
    const x=.788*k;
    leaf(blue,x,-.262,.228,.164,.235,.143,.015);
    leaf(lighter,x,-.319,.296,.116,.129,.038,.008);
    for(const a of [-.045,.045])cyl(iron,...fold(x+a,-.198,.304),.017,.036,turnAxis(st,ct),6);
    const dir=turnAxis(-ct,st);
    cyl(hard,...fold(x,-.61,.227),.03,.586,dir,16);
    for(const y of [-.381,-.674,-.934])cyl(gold,...fold(x,y,.227),.049,.044,dir,16,.005);
    turn(wood,...fold(x,-.68,.227),[[.034,0],[.045,.02],[.052,.063],[.052,.167],[.047,.19],[.057,.221],[.042,.238]],dir,18);
    cyl(iron,...fold(x,-.964,.227),.023,.021,dir,6);
  }

  // Hinges, brake-angle quadrant, eccentric closing cams and balance levers.
  for(const s of [-1,1]){
    const x=1.286*s;
    cast(blue,x,0,0,sec([[-.471,.878],[.281,.878],[.327,1.098],[.239,1.204],[.119,1.204],[.064,1.133],[-.168,1.133],[-.168,1.296],[-.086,1.348],[.103,1.348],[.11,1.464],[-.227,1.464],[-.411,1.301]]),.178,'x',.011);
    cast(inset,x+.091*s,0,0,sec([[-.409,.925],[-.111,.925],[-.193,1.059],[-.236,1.292],[-.316,1.277]]),.023,'x',.009);
    for(const [y,z] of [[.991,-.296],[1.229,-.273]])cyl(brass,x+s*.115,y,z,.038,.028,'x',6);
    cyl(hard,s*1.264,axisY,axisZ,.079,.42,'x',20);
    cyl(brass,1.29*s,axisY,axisZ,.102,.255,'x',24,.009);
    cyl(iron,1.176*s,axisY,axisZ,.115,.068,'x',24,.008);
    leaf(iron,s*1.151,-.088,.102,.085,.164,.16,.009);
    box(hard,x,1.45,-.104,.203,.057,.324,.01);
    cyl(brass,x,1.494,-.157,.058,.059,'y',8);
    cyl(iron,x,1.551,-.157,.028,.064,'y',12);
    cyl(gold,x,1.588,-.157,.021,.198,'x',12,.005);
    cyl(iron,s*1.372,1.368,.041,.094,.142,'x',22,.01);
    cyl(gold,s*1.434,1.368,.041,.064,.064,'x',6);
    rod(hard,[s*1.405,1.368,.041],[s*1.405,1.701,.348],.028,12);
    cyl(brass,s*1.405,1.665,.315,.041,.051,turnAxis(.33,.306),14,.004);
    turn(wood,s*1.405,1.67,.32,[[.031,0],[.049,.045],[.054,.156],[.047,.196],[.029,.219],[0,.223]],turnAxis(.33,.306),16);
    const qx=1.439*s;
    const arc=[];
    for(let j=0;j<=21;j++){
      const a=-1.43+.088*j;
      arc.push([.209+.322*Math.sin(a),axisY-.322*Math.cos(a)]);
    }
    for(let j=21;j>=0;j--){
      const a=-1.43+.088*j;
      arc.push([.209+.243*Math.sin(a),axisY-.243*Math.cos(a)]);
    }
    cast(brass,qx,0,0,sec(arc),.046,'x',.004);
    for(let i=0;i<=12;i++){
      const a=-1.392+.145*i;
      const start=i%3?.287:.267;
      rod(iron,[qx+s*.025,axisY-start*Math.cos(a),axisZ+start*Math.sin(a)],[qx+s*.025,axisY-.317*Math.cos(a),axisZ+.317*Math.sin(a)],.004,5);
    }
    for(const a of [-1.361,.32])rod(iron,[qx,axisY,axisZ],[qx,axisY-.281*Math.cos(a),axisZ+.281*Math.sin(a)],.022);
    const bx=s*1.509;
    const pole=turnAxis(.666,-.818);
    cyl(iron,s*1.481,axisY,axisZ,.112,.124,'x',24,.011);
    cyl(gold,s*1.554,axisY,axisZ,.075,.049,'x',20,.008);
    cyl(iron,s*1.589,axisY,axisZ,.043,.043,'x',6);
    rod(hard,[bx,axisY,axisZ],[bx,1.762,-.609],.047,12);
    cyl(brass,bx,1.222,.054,.061,.108,pole,16,.007);
    cyl(brass,bx,1.639,-.457,.068,.144,pole,16,.007);
    const sphere=[];
    for(let j=0;j<=14;j++)sphere.push([.175*Math.sin(pi*j/14),-.175*Math.cos(pi*j/14)]);
    turn(red,bx,1.762,-.609,sphere,pole,26);
    ring(brass,bx,1.762,-.609,.171,.179,.031,pole,28);
    cyl(iron,bx,1.88,-.754,.043,.067,pole,8,.006);
  }

  // The workpiece is a single gauge of copper, shown passing through the bend.
  box(copper,-.095,1.101,-.321,1.064,.012,1.06,.002);
  leaf(copper,-.095,.006,.372,1.064,.012,.746,.002);
  leaf(cut,-.095,.006,.744,1.062,.014,.012,.002);
  cyl(cut,-.095,axisY+.004,axisZ-.002,.008,1.061,'x',10);
  return finish();
}
