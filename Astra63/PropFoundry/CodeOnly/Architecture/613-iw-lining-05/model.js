import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Residential bay, 4 x 3 m on a 1 m grid. The wall occupies z = ±0.125 m,
// finished floor y = 0. Room side +Z, chimney breast projects 0.60 m.
// Abut either flush end at x = ±2. Mantel front z = 0.95, hearth z = 1.15.
export const view=[.55,.255,1];

export function createProp(){
  const room=new THREE.Group();
  room.name='Chimney breast with tiled register grate';
  const pi=Math.PI, batches=new Map();
  function image(w,h,draw,repeats){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    if(repeats){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(...repeats)}
    return tex;
  }
  function surface(name,color,metalness=0,roughness=.67,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  function grain(c,w,h,amount){
    let seed=277;
    const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<amount;i++){
      c.fillStyle=rnd()>.5?'rgba(255,242,197,.1)':'rgba(45,31,16,.07)';
      c.fillRect(rnd()*w,rnd()*h,.8+rnd()*1.8,.9+rnd()*1.6);
    }
  }
  const paper=image(256,384,(c,w,h)=>{
    c.fillStyle='#628888';c.fillRect(0,0,w,h);
    for(let i=-1;i<4;i++)for(let j=-1;j<4;j++){
      c.save();c.translate(i*128+(j%2)*64,192*j);
      c.strokeStyle='#7c9a94';c.lineWidth=1.9;
      c.beginPath();c.moveTo(-64,-96);c.bezierCurveTo(-69,-50,-5,-30,0,0);
      c.bezierCurveTo(5,-30,69,-50,64,-96);c.stroke();
      c.beginPath();c.moveTo(-64,96);c.bezierCurveTo(-69,50,-5,30,0,0);
      c.bezierCurveTo(5,30,69,50,64,96);c.stroke();
      c.fillStyle='#82a49c';
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);
        c.beginPath();c.moveTo(0,8);c.bezierCurveTo(10,-16,32,-7,35,-26);
        c.bezierCurveTo(45,-9,27,9,0,8);c.fill();
        c.beginPath();c.moveTo(0,13);c.bezierCurveTo(11,19,21,15,20,37);
        c.bezierCurveTo(17,26,2,33,0,13);c.fill();c.restore();
      }
      c.beginPath();c.ellipse(0,-19,6,14,0,0,pi*2);c.fill();
      c.fillStyle='#afaf8d';c.beginPath();c.arc(0,6,4,0,pi*2);c.fill();c.restore();
    }
    grain(c,w,h,8200);
  },[2,2.5]);
  const tiles=image(256,256,(c,w,h)=>{
    const field=c.createRadialGradient(116,120,30,128,128,171);
    field.addColorStop(0,'#427d70');field.addColorStop(1,'#12423e');
    c.fillStyle=field;c.fillRect(0,0,w,h);
    c.strokeStyle='#98b39a';c.lineWidth=3;c.strokeRect(10,10,236,236);
    c.strokeStyle='#e3bd72';c.lineWidth=3;c.strokeRect(19,19,218,218);
    c.translate(128,128);
    for(let i=0;i<4;i++){
      c.rotate(pi/2);
      c.fillStyle='#d9ad52';c.beginPath();c.arc(92,92,7,0,pi*2);c.fill();
      c.fillStyle='#92ac71';c.beginPath();c.moveTo(27,27);
      c.bezierCurveTo(10,55,65,56,74,75);c.bezierCurveTo(58,49,62,27,27,27);c.fill();
      c.fillStyle='#f1dcac';c.beginPath();c.moveTo(0,-15);
      c.bezierCurveTo(-47,-40,-33,-71,0,-96);c.bezierCurveTo(33,-71,47,-40,0,-15);c.fill();
      c.fillStyle='#b67039';c.beginPath();c.ellipse(0,-46,7,20,0,0,2*pi);c.fill();
    }
    c.fillStyle='#e8af48';c.beginPath();c.arc(0,0,18,0,pi*2);c.fill();
    c.translate(-128,-128);grain(c,w,h,4200);
  });
  const fireclay=image(512,640,(c,w,h)=>{
    c.fillStyle='#352421';c.fillRect(0,0,w,h);
    for(let j=0;j<13;j++)for(let i=-1;i<6;i++){
      c.fillStyle=['#914831','#733928','#a45838','#7c4238','#99573a'][(j*7+i+2)%5];
      c.fillRect(i*105+(j%2)*53,j*51,100,46);
    }
    const patina=c.createLinearGradient(0,0,0,h);
    patina.addColorStop(0,'rgba(17,23,27,.99)');patina.addColorStop(.43,'rgba(23,23,25,.69)');
    patina.addColorStop(.73,'rgba(23,24,26,.32)');patina.addColorStop(1,'rgba(24,23,21,.71)');
    c.fillStyle=patina;c.fillRect(0,0,w,h);grain(c,w,h,22000);
  });
  const plaster=surface('Limewash on the chimney',0xd4bb92);
  const cream=surface('Old ivory cornice paint',0xead9b8);
  const paperM=surface('Verdigris vine wallpaper',paper?0xffffff:0x638989,0,.84,paper);
  const dado=surface('Oiled walnut wainscot',0x79442e,.03,.52);
  const trim=surface('Caramel oak mouldings',0xad6e42,.04,.43);
  const brown=surface('Dark walnut bolections',0x4a2920,.02,.51);
  const mantel=surface('Burnished chestnut mantel',0x914b2d,.05,.38);
  const leaf=surface('Aged gilt fillets',0xd4a157,.59,.39);
  const brass=surface('Polished brass fender',0xecaf50,.76,.28);
  const grate=surface('Blacklead cast iron',0x283641,.65,.36);
  const edges=surface('Brushed iron highlights',0x49575a,.67,.32);
  const soot=surface('Smoke blackened iron',0x181f26,.17,.76);
  const ceramic=surface('Moss glazed tile',0x245c55,.18,.27);
  const blossom=surface('Slip painted flower tiles',tiles?0xffffff:0x397160,.12,.26,tiles);
  const brick=surface('Smoke stained firebrick',fireclay?0xffffff:0x69382c,.01,.84,fireclay);
  const slate=surface('Riven black slate',0x394544,.18,.57);
  function put(g,m,x,y,z,rx=0,ry=0,rz=0){
    if(!batches.has(m))batches.set(m,[]);
    if(g.index)g=g.toNonIndexed();
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    batches.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,r=0){
    put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function cylinder(m,x,y,z,r,h,axis='y',n=16){
    put(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0);
  }
  function casting(shape,depth,bevel=0){
    return new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:16});
  }
  // The returned cornice is a single folded profile, flush through the party walls.
  function crown(y,h,extension,m){
    const z=.125+extension,x=.916+extension,s=new THREE.Shape();
    s.moveTo(-2,-.125);s.lineTo(2,-.125);s.lineTo(2,-z);s.lineTo(x,-z);
    s.lineTo(x,-z-.6);s.lineTo(-x,-z-.6);s.lineTo(-x,-z);s.lineTo(-2,-z);s.closePath();
    put(casting(s,h),m,0,y,0,-pi/2);
  }
  box(plaster,0,1.42,0,4,2.84,.25);
  crown(2.84,.037,.027,cream);crown(2.877,.022,.042,plaster);crown(2.899,.04,.065,cream);
  crown(2.939,.025,.078,plaster);crown(2.964,.036,.103,cream);
  // A genuine recess. The plaster mass continues around the opening to the ceiling.
  const chimney=new THREE.Shape();
  chimney.moveTo(-.916,0);chimney.lineTo(-.407,0);chimney.lineTo(-.407,.611);
  chimney.absarc(0,.611,.407,pi,0,true);chimney.lineTo(.407,0);chimney.lineTo(.916,0);
  chimney.lineTo(.916,2.84);chimney.lineTo(-.916,2.84);chimney.closePath();
  put(casting(chimney,.6),plaster,0,0,.125);
  for(const sign of [-1,1]){
    const cx=sign*1.458;
    put(new THREE.PlaneGeometry(1.084,1.98),paperM,cx,1.851,.1256);
    box(dado,cx,.428,.149,1.084,.856,.046);
    for(const offset of [-.267,.267]){
      box(brown,cx+offset,.456,.173,.45,.614,.018,.006);
      box(trim,cx+offset,.456,.182,.426,.588,.017,.006);
      box(dado,cx+offset,.456,.194,.391,.55,.018,.008);
    }
    for(const [y,h,d,m] of [[.055,.11,.1,brown],[.115,.025,.086,trim],[.806,.032,.07,brown],[.846,.055,.096,dado],[.88,.023,.108,trim]]){
      box(m,cx,y,.125+d/2,1.084,h,d);
      box(m,sign*(.916+d/2),y,.425,d,h,.6);
    }
    box(dado,sign*.93,.448,.426,.035,.675,.597);
    box(brown,sign*.951,.456,.447,.018,.606,.43,.006);
    box(trim,sign*.96,.456,.447,.014,.581,.4,.005);
    box(dado,sign*.972,.456,.447,.015,.543,.365,.005);
    box(cream,sign*.897,2.085,.728,.039,1.51,.027,.005);
  }
  // The plain room on the other side of the wall is usable as well.
  box(dado,0,.426,-.143,4,.852,.036);
  for(let i=0;i<8;i++){
    const x=-1.75+i*.5;
    box(brown,x,.456,-.16,.412,.61,.02,.008);
    box(trim,x,.456,-.17,.39,.578,.018,.006);
    box(dado,x,.456,-.179,.356,.544,.018,.006);
  }
  for(const [y,h,d,m] of [[.054,.108,.083,brown],[.116,.018,.069,trim],[.831,.072,.07,dado],[.874,.022,.094,trim],[2.875,.065,.04,cream],[2.941,.062,.074,cream],[2.985,.03,.095,plaster]])
    box(m,0,y,-.125-d/2,4,h,d);
  function frame(m,w,h,y,z,thick,d){
    for(const sign of [-1,1]){
      box(m,sign*(w-thick)*.5,y,z,thick,h,d,.003);
      box(m,0,y+sign*(h-thick)*.5,z,w-2*thick,thick,d,.003);
    }
  }
  frame(cream,1.552,1.167,2.119,.739,.033,.029);
  frame(cream,1.441,1.056,2.119,.732,.011,.015);

  // Hearth slab and the staggered brick lining run all the way to the throat.
  box(slate,0,.028,.6375,2.028,.056,1.025,.012);
  box(grate,0,.02,1.139,2.017,.018,.02,.005);
  for(let i=0;i<12;i++)for(let j=0;j<2;j++){
    const x=(i-5.5)*.163;
    box((i+j)%3?ceramic:slate,x,.064,.831+j*.177,.159,.018,.173,.004);
  }
  box(soot,0,.068,.436,.822,.027,.621);
  put(new THREE.PlaneGeometry(.813,.958),brick,0,.559,.151);
  for(const sign of [-1,1])put(new THREE.PlaneGeometry(.591,.566),brick,sign*.405,.364,.434,0,-sign*pi/2);
  const throat=new THREE.Shape();
  throat.moveTo(-.411,.611);throat.absarc(0,.611,.411,pi,0,true);
  throat.lineTo(.4,.611);throat.absarc(0,.611,.4,0,pi,false);throat.closePath();
  put(casting(throat,.588),soot,0,0,.146);
  const corners=new THREE.Shape();
  corners.moveTo(-.524,.611);corners.lineTo(-.49,.611);
  corners.absarc(0,.611,.49,pi,0,true);corners.lineTo(.524,.611);
  corners.lineTo(.524,1.132);corners.lineTo(-.524,1.132);corners.closePath();
  put(casting(corners,.03),grate,0,0,.726);
  for(const sign of [-1,1]){
    cylinder(edges,sign*.421,1.029,.758,.061,.016,'z',24);
    cylinder(leaf,sign*.421,1.029,.769,.043,.011,'z',8);
    cylinder(grate,sign*.421,1.029,.777,.032,.012,'z',8);
    cylinder(brass,sign*.421,1.029,.786,.013,.009,'z',10);
  }
  function arch(r1,r2,z,d,m){
    const s=new THREE.Shape();
    s.moveTo(-r2,.075);s.lineTo(-r2,.611);s.absarc(0,.611,r2,pi,0,true);s.lineTo(r2,.075);
    s.lineTo(r1,.075);s.lineTo(r1,.611);s.absarc(0,.611,r1,0,pi,false);s.lineTo(-r1,.075);s.closePath();
    put(casting(s,d,.003),m,0,0,z);
  }
  arch(.396,.521,.726,.048,grate);
  arch(.395,.414,.768,.021,edges);
  arch(.425,.44,.774,.014,brass);
  arch(.476,.503,.773,.019,edges);
  arch(.507,.519,.767,.014,leaf);
  for(let i=-7;i<=7;i++){
    const a=i*pi/15;
    cylinder(leaf,.457*Math.sin(a),.611+.457*Math.cos(a),.78,.008,.012,'z',8);
  }
  for(const sign of [-1,1]){
    const x=sign*.788;
    box(grate,sign*.61,.593,.759,.182,1.036,.067,.006);
    for(let j=0;j<6;j++){
      const y=.165+.17*j;
      box(ceramic,sign*.61,y,.791,.157,.163,.026,.005);
      put(new THREE.PlaneGeometry(.151,.156),blossom,sign*.61,y,.8046);
    }
    box(brown,x,.607,.794,.193,1.068,.143,.008);
    box(mantel,x,.596,.87,.169,.976,.07,.012);
    box(trim,x,.607,.907,.127,.74,.019,.007);
    box(dado,x,.607,.913,.109,.718,.016,.004);
    for(const dx of [-.031,0,.031])cylinder(trim,x+dx,.609,.921,.009,.682,'y',10);
    for(const [y,h,w,m] of [[.121,.103,.215,brown],[.195,.061,.204,mantel],[.232,.024,.19,trim],[.984,.032,.193,trim],[1.046,.095,.212,mantel],[1.108,.036,.227,trim]])
      box(m,x,y,.819,w,h,.23,.007);
    cylinder(leaf,x,1.044,.94,.033,.009,'z',18);
    cylinder(brown,x,1.044,.946,.021,.008,'z',16);
    cylinder(brass,x,1.044,.95,.013,.011,'z',12);
  }
  box(brown,0,1.183,.788,1.808,.109,.143,.009);
  box(mantel,0,1.189,.866,1.794,.095,.059,.009);
  box(trim,0,1.194,.899,1.645,.056,.017,.005);
  box(mantel,0,1.194,.906,1.595,.038,.017,.005);
  box(leaf,0,1.243,.829,1.841,.016,.218,.006);
  box(brown,0,1.265,.815,1.875,.039,.253,.009);
  box(mantel,0,1.305,.812,1.964,.055,.277,.013);
  // Ribbed ash drawer below a shallow bow-front basket.
  box(grate,0,.156,.637,.757,.17,.266,.012);
  box(edges,0,.153,.771,.655,.113,.028,.006);
  for(let j=-5;j<=5;j++)box(soot,j*.05,.157,.788,.022,.073,.009,.004);
  box(brass,0,.155,.81,.134,.024,.031,.008);
  for(let i=-4;i<=4;i++){
    const x=i*.076;
    put(new THREE.BoxGeometry(.02,.031,.348),grate,x,.253,.592,-.08,0);
  }
  for(let i=0;i<3;i++){
    const y=.278+i*.068;
    const rail=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.36,y,.709),new THREE.Vector3(0,y,.907),new THREE.Vector3(.36,y,.709));
    put(new THREE.TubeGeometry(rail,15,.014,8),i===2?edges:grate,0,0,0);
  }
  for(const sign of [-1,1]){
    cylinder(edges,.352*sign,.263,.718,.024,.374);
    cylinder(brass,.352*sign,.433,.718,.028,.024);
    put(new THREE.SphereGeometry(.035,14,9),brass,.352*sign,.467,.718);
    cylinder(brass,.84*sign,.101,1.085,.023,.057);
    cylinder(brass,.84*sign,.125,.994,.011,.185,'z');
  }
  cylinder(brass,0,.126,1.085,.011,1.71,'x');
  for(const [m,geos] of batches){
    const obj=new THREE.Mesh(mergeGeometries(geos,false),m);
    obj.name=m.name;room.add(obj);
  }
  return room;
}
