import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Four-person inspection handcar. Gauge 1.435 m, X points down the line.
// Place at the railhead (Y=.20 on a standard track module).
export const view=[-.788,.515,1];

export function createProp() {
  const car=new THREE.Group();
  car.name='Permanent way handcar';
  const pi=Math.PI,tau=pi*2,sides=[-1,1],batches=new Map();
  const finish=(name,color,metalness=.26,roughness=.5)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const teal=finish('Bottle green castings',0x1c5955,.44,.37);
  const green=finish('Exposed green enamel',0x29796c,.39,.38);
  const dark=finish('Blackened iron',0x262d36,.49,.47);
  const iron=finish('Blue steel hardware',0x455461,.62,.39);
  const steel=finish('Machined steel',0xa3b1b8,.73,.32);
  const brass=finish('Cast brass bearings',0xd9a14d,.72,.31);
  const gold=finish('Cream pin striping',0xffdc94,.25,.39);
  const red=finish('Signal red paint',0xc13923,.31,.38);
  const deep=finish('Claret frame lacquer',0x852d24,.32,.45);
  const oak=finish('Seasoned ash boards',0xc88748,.05,.67);
  const grain=finish('Deep latewood grain',0x955329,.06,.67);
  const honey=finish('Abraded wood edges',0xe4a967,.07,.63);
  const walnut=finish('Oiled hickory grips',0x9b5326,.07,.43);

  function add(g,m,x,y,z,f=1){
    g.translate(x,y,z);
    const a=g.attributes.position;
    const c=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){
      const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);
      const k=f*(.945+.04*Math.sin(9*Z+17*X)+.023*Math.cos(28*Z+4*X)-.145*Math.max(0,1-1.77*Y));
      c[3*i]=k;c[3*i+1]=k;c[3*i+2]=k*(.958+.041*Y);
    }
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=0,a=0,f=1){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(a)g.rotateZ(a);
    add(g,m,x,y,z,f);
  }
  function bar(m,a,b,z,height,width,r=0) {
    const dx=b[0]-a[0],dy=b[1]-a[1];
    block(m,(a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(dx,dy),height,width,r,Math.atan2(dy,dx));
  }
  function round(m,x,y,z,r,h,axis='z',n=14){
    const g=new THREE.CylinderGeometry(r,r,h,n);
    if(axis==='z')g.rotateX(pi/2);
    if(axis==='x')g.rotateZ(-pi/2);
    add(g,m,x,y,z);
  }
  function pin(m,x,y,z,r=.014,axis='z'){
    round(m,x,y,z,r,.9*r,axis,6);
  }
  function lathe(m,x,y,z,p,n=24){
    const g=new THREE.LatheGeometry(p.map(([r,z])=>new THREE.Vector2(r,z)),n);
    add(g.rotateX(pi/2),m,x,y,z);
  }
  function rim(m,x,y,z,r,R,d,n=32) {
    const t=d*.5;
    lathe(m,x,y,z,[[r,-t],[R-.004,-t],[R,.004-t],[R,t-.004],[R-.004,t],[r,t],[r,-t]],n);
  }
  function casting(m,shape,x,y,z,t){
    add(new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:4}),
      m,x,y,z-t*.5);
  }
  // Longitudinal timber frames and the exposed bearing blocks below each end.
  for(const s of sides){
    block(deep,0,.492,.569*s,2.12,.19,.124,.017);
    block(red,0,.535,.627*s,2.119,.094,.031,.007);
    block(gold,0,.537,.644*s,2.078,.014,.009);
    block(dark,0,.437,.631*s,2.119,.024,.032);
    block(teal,0,.534,.288*s,2.025,.153,.067,.014);
    block(deep,s*1.028,.503,0,.09,.171,1.253,.012);
    block(red,s*1.076,.519,0,.021,.115,1.203,.006);
    for(const z of [-.563,-.292,.292,.563]){
      pin(iron,1.096*s,.527,z,.022,'x');
    }
    // Forged lifting handles at each end, bound to the crossmember.
    for(const t of sides) {
      block(iron,1.115*s,.477,.179*t,.155,.062,.056,.012);
      pin(brass,1.172*s,.479,.219*t,.018);
    }
    round(dark,1.179*s,.49,0,.026,.429);
    round(walnut,1.179*s,.49,0,.033,.303,'z',16);
    for(const x of [-.398,.396]) {
      block(iron,x,.488,.642*s,.069,.175,.025,.007);
      for(const y of [.433,.548])pin(steel,x,y,.656*s,.013);
    }
  }

  const d=.776,wy=.286;
  for(const x of [-d,d]){
    round(iron,x,wy,0,.042,1.591,'z',16);
    for(const s of sides) {
      block(dark,x,.347,s*.563,.179,.154,.132,.021);
      block(iron,x,.256,s*.563,.192,.039,.144,.009);
      round(brass,x,wy,s*.616,.064,.058,'z',14);
      round(steel,x,wy,s*.671,.039,.061,'z',10);
      // Concave cast wheel centre, eight tapered spokes, bright running face.
      const z=s*.755;
      rim(iron,x,wy,z,.251,wy,.103);
      rim(steel,x,wy,z+s*.05,.248,.281,.017);
      rim(deep,x,wy,z,.208,.255,.087);
      rim(red,x,wy,z+s*.043,.214,.238,.019);
      for(let j=0;j<8;j++){
        const a=tau*j/8;
        const g=new THREE.BoxGeometry(.173,.037,.05),v=g.attributes.position;
        for(let i=0;i<v.count;i++){
          v.setY(i,v.getY(i)*(1-v.getX(i)*3.1));
        }
        g.computeVertexNormals();
        add(g.translate(.136,0,0).rotateZ(a),red,x,wy,z);
      }
      round(red,x,wy,z,.079,.124,'z',20);
      round(iron,x,wy,s*.823,.053,.053);
      pin(brass,x,wy,s*.858,.037);
      pin(steel,x,wy,s*.875,.019);
      for(let i=0;i<4;i++){
        pin(deep,x+.174*Math.cos(i*pi*.5),wy+.174*Math.sin(i*pi*.5),.783*s,.012);
      }
    }
  }

  // Deck planks run across the car. The central slot leaves the crank and gear visible.
  let seed=8853;
  function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  function plank(x,z,len,tone){
    block(oak,x,.624,z,.146,.082,len,.008,0,tone);
    block(honey,x-.061,.6651,z,.006,.001,len-.027);
    for(let i=0;i<5;i++){
      const u=x+(random()-.49)*.104,v=z+(random()-.5)*len*.58;
      const l=len*(.071+.13*random()), w=.001+.003*random();
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute([
        u,v-l,0,u+w,v+.024,0,u-w,v+.012,0,
        u-w,v+.012,0,u+w,v+.024,0,u+.006,v+l,0
      ],3));
      g.computeVertexNormals();
      g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(12),2));
      add(g.rotateX(-pi/2),i%3===0?honey:grain,0,.6654,z*2,.92);
    }
  }
  for(let i=0;i<14;i++){
    const x=.15*(i-6.5),t=.88+random()*.22;
    if(i>=2 && i<=8)for(const s of sides)plank(x,.526*s,.544,t);
    else plank(x,0,1.596,t);
    for(const s of sides)pin(iron,x,.667,.576*s,.012,'y');
  }
  for(const s of sides){
    block(iron,0,.623,.798*s,2.105,.07,.022,.006);
    block(steel,0,.653,.805*s,2.067,.009,.011);
    block(iron,-.225,.661,.259*s,1.067,.029,.034,.006);
    for(const x of [-.736,-.391,-.059,.267])pin(brass,x,.679,.264*s,.012,'y');
    for(const x of [-.954,.954]) {
      block(dark,x,.621,.81*s,.083,.076,.021,.004);
      pin(steel,x,.626,.824*s,.015);
    }
  }

  // Matched 36:12 spur gears with their pitch radii set by the shaft spacing.
  const gx=-.256,gy=.613;
  const separation=Math.hypot(gx+d,gy-wy);
  const meshAngle=Math.atan2(gy-wy,gx+d);
  function gear(x,y,z,r,teeth,phase){
    const step=tau/teeth;
    const sh=new THREE.Shape();
    for(let j=0;j<teeth;j++){
      for(const [q,h] of [[-.36,-.021],[-.153,.019],[.153,.019],[.36,-.021]]){
        const a=phase+(j+q)*step;
        const u=(r+h)*Math.cos(a),v=(r+h)*Math.sin(a);
        if(j===0&&q===-.36)sh.moveTo(u,v);else sh.lineTo(u,v);
      }
    }
    sh.closePath();
    const hole=new THREE.Path();
    hole.absarc(0,0,r-.069,0,tau,true);
    sh.holes.push(hole);
    casting(iron,sh,x,y,z,.07);
    rim(teal,x,y,z,r-.114,r-.04,.079,teeth);
    const n=teeth===36?6:4;
    for(let j=0;j<n;j++){
      const a=tau*j/n;
      block(green,x+Math.cos(a)*r*.472,y+Math.sin(a)*r*.472,z,r*.849,.066,.061,0,a);
      if(n===6)pin(brass,x+(r-.082)*Math.cos(a),y+(r-.082)*Math.sin(a),z+.044,.014);
    }
    round(teal,x,y,z,.079,.115,'z',18);
    round(brass,x,y,z,.049,.137);
  }
  gear(gx,gy,.071,.75*separation,36,meshAngle+pi);
  gear(-d,wy,.071,.25*separation,12,meshAngle+pi/12);
  round(iron,gx,gy,0,.041,.703);
  for(const s of sides){
    block(dark,gx,.583,.289*s,.157,.135,.078,.014);
    round(brass,gx,gy,.319*s,.062,.068);
    pin(iron,gx,gy,.361*s,.034);
  }
  // Rigid rocking beam on twin braced standards.
  const py=1.558,angle=.274,arm=.797;
  for(const s of sides){
    const z=.357*s;
    for(const e of sides) {
      const x=.576*e;
      block(teal,x,.693,z,.269,.061,.191,.012);
      block(green,x,.733,z,.143,.084,.118,.013);
      for(const j of sides)pin(steel,x+.1*j,.737,z,.021,'y');
      const A=[x,.725],B=[0,py];
      bar(teal,A,B,z,.089,.088,.012);
      bar(green,A,B,z+.043*s,.06,.024,.006);
      bar(gold,[x*.926,.794],[x*.117,py-.098],z+.056*s,.009,.006);
    }
    block(teal,0,1.078,z,.684,.061,.075,.009);
    for(const e of sides)pin(brass,e*.326,1.078,z+.054*s,.021);
    round(dark,0,py,z,.117,.124,'z',20);
    round(green,0,py,z+.067*s,.091,.054,'z',20);
    round(brass,0,py,z+.102*s,.059,.036);
    pin(iron,0,py,z+.129*s,.037);
    block(red,0,py,.242*s,arm*2+.012,.093,.063,.013,angle);
    block(deep,0,py,.275*s,arm*1.9,.044,.011,.004,angle);
    block(gold,0,py,.282*s,arm*1.874,.011,.006,0,angle);
  }
  round(iron,0,py,0,.065,.889,'z',16);
  for(const e of sides){
    const x=arm*e*Math.cos(angle),y=py+arm*e*Math.sin(angle);
    round(dark,x,y,0,.033,1.318);
    round(walnut,x,y,0,.043,.446,'z',16);
    for(const s of sides) {
      round(red,x,y,s*.24,.076,.096,'z',18);
      round(brass,x,y,s*.296,.057,.041);
      // Turned handles have a waisted grip between a brass ferrule and the pommel.
      const p=[[.026,.304],[.048,.312],[.052,.328],[.045,.373],[.042,.542],
        [.048,.603],[.054,.621],[.054,.648],[.046,.661],[.028,.668]];
      const cut=s===1?p:p.map(([r,t])=>[r,-t]).reverse();
      lathe(walnut,x,y,0,cut,18);
      round(brass,x,y,.647*s,.056,.018);
      round(oak,x,y,.668*s,.033,.009);
    }
  }
  // Pin behind the gear, moving link and fork coupling on the rocking beam.
  const crank=[gx-.249,gy+.086],top=[-.326*Math.cos(angle),py-.326*Math.sin(angle)];
  round(iron,top[0],top[1],0,.043,.583);
  round(iron,crank[0],crank[1],0,.042,.449);
  bar(teal,[gx,gy],crank,.161,.094,.047,.011);
  bar(teal,[gx,gy],crank,-.126,.094,.047,.011);
  for(const s of sides){
    const z=s*.191;
    bar(steel,crank,top,z,.051,.037,.007);
    for(const [x,y] of [crank,top]){
      round(iron,x,y,z,.057,.067);
      round(brass,x,y,z+.04*s,.037,.024);
      pin(steel,x,y,z+.057*s,.022);
    }
  }

  // Treadle-operated brake with twin hanging shoes on the leading wheelset.
  round(iron,.464,.49,0,.024,1.56,'z',12);
  for(const s of sides){
    bar(iron,[.464,.493],[.46,.295],.756*s,.039,.043,.007);
    block(dark,.465,.273,.755*s,.045,.134,.081,.009);
    pin(steel,.466,.316,.799*s,.016);
  }
  block(iron,.578,.712,-.066,.09,.133,.179,.015);
  bar(iron,[.465,.492],[.578,.659],-.066,.038,.052,.006);
  round(brass,.466,.49,-.066,.042,.092);
  bar(dark,[.59,.738],[.88,.823],-.067,.04,.043,.008);
  round(brass,.592,.743,-.064,.032,.196);
  for(const s of sides)pin(brass,top[0],top[1],s*.302,.025);
  block(iron,.888,.835,-.067,.137,.042,.271,.009,.164);
  for(let i=-2;i<=2;i++)block(steel,.888,.858,-.067+i*.047,.115,.009,.01,0,.164);
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);
    mesh.name=m.name; car.add(mesh);
  }
  return car;
}
