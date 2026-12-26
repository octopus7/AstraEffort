import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.62,.49,1];

// A single board-scale atlas. Each cut of oak below samples a different part.
function oak(){
  const c=document.createElement('canvas');
  c.width=2048; c.height=1024;
  const g=c.getContext('2d');
  let seed=2591;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  g.fillStyle='#efdfc9'; g.fillRect(0,0,2048,1024);
  const knots=[[188,271,25],[1552,87,38],[1298,738,28],[861,431,44],[515,947,36],[1754,587,16]];
  function flow(x,y){
    let t=y+8*Math.sin(x*.004+y*.021)+2.8*Math.cos(x*.01-y*.023)+1.7*Math.sin(x*.021+y*.03);
    for(const [a,b,r] of knots){
      const dx=(x-a)/r,dy=(y-b)/r;
      t+=r*dy*1.4*Math.exp(-.064*dx*dx-1.6*dy*dy);
    }
    return t;
  }
  for(let i=0;i<2700;i++){
    const y=rnd()*1080-26,x=rnd()*2348-300,len=rnd()**2*1060+25;
    g.lineWidth=i<240?2+rnd()*11:.55+rnd()*1.9;
    g.strokeStyle=rnd()>.36?'#865139':'#fffce0';
    g.globalAlpha=i<240?.023+rnd()*.056:.045+rnd()*.17;
    g.beginPath(); g.moveTo(x,flow(x,y));
    for(let j=10;j<len;j+=10)g.lineTo(x+j,flow(x+j,y)+.7*rnd());
    g.stroke();
  }
  for(const [x,y,r] of knots){
    g.globalAlpha=.29; g.fillStyle='#754832'; g.strokeStyle='#835031'; g.lineWidth=2;
    for(let i=0;i<4;i++){
      g.beginPath(); g.ellipse(x+i*1.2,y,(i+1)*r*.31,(i+1)*r*.125,-.075,0,2*Math.PI);
      if(i===0)g.fill(); else g.stroke();
    }
  }
  // Interrupted oil rings, bruises and fine knife marks in the work surface.
  for(const [x,y,r] of [[1480,396,86],[1514,406,85],[612,713,53]]){
    g.globalAlpha=.17; g.strokeStyle='#633520'; g.lineWidth=4;
    g.beginPath(); g.arc(x,y,r,rnd()*1.7,5.4+rnd()); g.stroke();
  }
  for(let i=0;i<175;i++){
    const x=240+1470*rnd(),y=70+820*rnd(),dx=20+rnd()**3*157,dy=(rnd()-.52)*85;
    for(let j=0;j<2;j++){
      g.globalAlpha=.14+.26*rnd(); g.lineWidth=.7+rnd()*1.7;
      g.strokeStyle=j?'#663c28':'#fffceb';
      g.beginPath(); g.moveTo(x,y-j*1.6); g.lineTo(x+dx,y+dy-j*1.6); g.stroke();
    }
  }
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4;
  return t;
}

export function createProp(){
  const bench=new THREE.Group(), grain=oak(), PI=Math.PI;
  function mat(name,color,roughness=.52,metalness=.03,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const paint=mat('Deep green stove enamel',0x255958,.4,.31);
  const rib=mat('Sea green worn casting edges',0x3a7370,.43,.35);
  const steel=mat('Blued iron',0x374549,.54,.58);
  const shadow=mat('Inside the joinery',0x452e27,.83);
  const brass=mat('Old brass',0xc18742,.4,.68);
  const bright=mat('Rubbed brass edges',0xe1af5e,.33,.71);
  const pegs=mat('Walnut plugs',0x734128,.6);
  const top=[0xd39254,0xe4a564,0xd99955,0xe09c58,0xd59351].map((c,i)=>mat('Oiled oak '+(i+1),c,.57,0,grain));
  const ends=mat('Quarter sawn end caps',0xca8244,.49,0,grain);
  const shelf=mat('Aged oak',0xc57f49,.61,0,grain);
  const walnut=mat('Red chestnut stain',0x995234,.47,0,grain);
  const drawer=mat('Burnished drawer fronts',0xbc6739,.41,0,grain);
  const darkoak=mat('Oxidised oak',0x80472c,.61,0,grain);
  function mesh(geo,m,x=0,y=0,z=0,ry=0){
    const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.rotation.y=ry; bench.add(o); return o;
  }
  function woodUV(geo,off=0,scale=1){
    const {position:p,normal:n,uv}=geo.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const h=Math.abs(n.getY(i))>.61?-z:y;
      uv.setXY(i, .5+scale*(Math.abs(n.getX(i))>.8?z:x)/1.91,.5+scale*(off+h)/.955);
    }
    return geo;
  }
  function block(m,x,y,z,w,h,d,r=.004,ry=0,off=0){
    const geo=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map)woodUV(geo,off);
    return mesh(geo,m,x,y,z,ry);
  }
  function pin(m,x,y,z,r,d,axis='y',sides=12){
    const o=mesh(new THREE.CylinderGeometry(r,r,d,sides),m,x,y,z);
    if(axis==='x')o.rotation.z=PI/2;
    if(axis==='z')o.rotation.x=PI/2;
  }
  function tube(m,pts,r){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
    mesh(new THREE.TubeGeometry(curve,Math.max(5,pts.length*2),r,7),m);
  }
  function profile(s,depth,b=.004){
    return new THREE.ExtrudeGeometry(s,{depth:depth-2*b,bevelSegments:2,bevelSize:b,bevelThickness:b,curveSegments:6});
  }
  // The trestles are one-piece castings with spreading feet, arched webs and a hand opening.
  const s=new THREE.Shape();
  s.moveTo(-.315,.044); s.lineTo(-.232,.65);
  s.quadraticCurveTo(-.227,.709,-.305,.74);
  s.lineTo(-.305,.787); s.lineTo(.305,.787); s.lineTo(.305,.74);
  s.quadraticCurveTo(.227,.709,.232,.65);
  s.lineTo(.315,.044); s.lineTo(.222,.044); s.lineTo(.161,.365);
  s.bezierCurveTo(.124,.537,-.124,.537,-.161,.365);
  s.lineTo(-.222,.044); s.closePath();
  const eye=new THREE.Path();
  eye.moveTo(-.085,.568); eye.lineTo(.085,.568);
  eye.bezierCurveTo(.17,.568,.182,.706,.097,.706); eye.lineTo(-.097,.706);
  eye.bezierCurveTo(-.182,.706,-.17,.568,-.085,.568); s.holes.push(eye);
  const iron=profile(s,.077,.008);
  for(const a of [-1,1]){
    const x=a*.67;
    mesh(iron,paint,x+.0305,0,0,-PI/2);
    block(paint,x,.8,0,.128,.034,.696,.008);
    block(paint,x,.171,0,.084,.059,.55,.008);
    block(rib,x+.041*a,.17,0,.012,.024,.41,.004);
    for(const b of [-1,1]){
      const z=b*.27;
      block(steel,x,.012,z,.144,.024,.162,.009);
      block(paint,x,.035,z,.137,.042,.154,.012);
      block(rib,x,.064,z,.099,.02,.119,.006);
      block(steel,x,.767,b*.316,.086,.088,.045,.008);
      pin(brass,x,.765,b*.34,.019,.01,'z',6);
      const fluting=block(rib,x,.386,b*.276,.034,.46,.015,.007);
      fluting.rotation.x=-b*.136;
      pin(steel,x,.148,b*.308,.025,.016,'z');
      pin(brass,x,.148,b*.319,.016,.012,'z',6);
      for(const k of [-1,1])pin(steel,x+k*.049,.057,z+b*.055,.01,.011,'y',6);
      tube(rib,[[x+a*.039,.088,b*.26],[x+a*.039,.31,b*.226],[x+a*.039,.55,b*.186],[x+a*.039,.68,b*.184],[x+a*.039,.756,b*.231]],.011);
      for(const [h,u] of [[.173,.251],[.52,.192],[.752,.218]]){
        pin(steel,x+a*.041,h,b*u,.025,.012,'x');
        pin(brass,x+a*.052,h,b*u,.017,.014,'x',6);
      }
    }
    tube(rib,[[-.174,.379],[-.128,.471],[0,.521],[.128,.471],[.174,.379]].map(([z,h])=>[x+a*.04,h,z]),.009);
    // Through-stretchers, and the rails beneath the top.
    block(paint,0,.145,.216*a,1.329,.077,.048,.007);
    block(steel,0,.786,a*.282,1.34,.053,.058,.004);
  }
  for(let k=-1;k<=1;k++){
    const z=k*.153;
    block(k===0?ends:shelf,0,.218,z,1.287,.038,.15,.004,0,z+.192);
    for(const a of [-1,1]) pin(pegs,.606*a,.236,z,.008,.003);
  }
  // A stained wooden carcass hung within the castings.
  block(walnut,0,.699,-.272,1.272,.205,.055,.004,0,-.31);
  block(darkoak,0,.601,.016,1.27,.035,.587,.004,0,.1);
  for(const x of [-.611,0,.611])block(walnut,x,.699,.02,.033,.2,.574,.004,0,x);
  block(shadow,0,.704,-.228,1.2,.176,.019,0);
  for(const a of [-1,1]){
    const x=a*.305,z=a>0?.411:.316;
    block(shelf,x,.633,z-.267,.567,.02,.529,.004,0,.28);
    block(walnut,x,.693,z-.525,.567,.13,.021,.003,0,.14);
    for(const b of [-1,1])block(ends,x+b*.273,.696,z-.274,.52,.138,.02,.003,PI/2,x+b*.186);
    block(walnut,x,.704,z,.572,.17,.041,.006,0,x);
    block(drawer,x,.704,z+.021,.529,.133,.015,.007,0,x+.053);
    for(const b of [-1,1]){
      block(brass,x+.265*b,.704,z+.022,.013,.102,.005,.002);
      for(const h of [.668,.74])pin(bright,x+.265*b,h,z+.026,.004,.004,'z',9);
    }
    // Pressed brass bin pull with an open underside and a rolled lip.
    block(brass,x,.697,z+.031,.197,.061,.009,.004);
    for(const b of [-1,1])pin(bright,x+b*.083,.699,z+.037,.007,.005,'z');
    const cap=new THREE.SphereGeometry(1,16,7,0,PI,0,PI/2);
    cap.scale(.075,.046,.04);
    mesh(cap,bright,x,.684,z+.035);
    const hem=[];
    for(let k=0;k<=8;k++)hem.push([x+.075*Math.cos(k*PI/8),.684,z+.035+.04*Math.sin(k*PI/8)]);
    tube(brass,hem,.0045);
  }
  // Five heavy slabs between transverse breadboard ends. Bench dogs pass right through the front slab.
  const workY=.862;
  const dog=new THREE.Shape();
  dog.moveTo(-.781,-.071); dog.lineTo(.781,-.071);dog.lineTo(.781,.071);dog.lineTo(-.781,.071);dog.closePath();
  for(let k=-4;k<=4;k++){
    const hole=new THREE.Path(); hole.absarc(.17*k,0,.0185,0,2*PI,true); dog.holes.push(hole);
  }
  const g=profile(dog,.094,.003);
  g.rotateX(-PI/2); g.translate(0,-.044,0);
  mesh(woodUV(g,-.302),top[0],0,workY,.302);
  for(let i=1;i<5;i++){
    const z=.302-i*.151;
    block(top[i],0,workY,z,1.568,.094,.148,.004,0,-z);
  }
  for(const a of [-1,1]){
    block(ends,.84*a,workY,0,.751,.094,.109,.006,PI/2,.11*a);
    for(const k of [-1,0,1])pin(pegs,a*.82,.909,k*.255,.009,.0015);
    for(const z of [-.318,.318]){
      pin(steel,.891*a,.86,z,.014,.011,'x');
      pin(brass,.898*a,.86,z,.009,.005,'x',6);
    }
  }
  // Narrow stop at the back with shaped enamel brackets.
  block(walnut,0,.969,-.351,1.708,.125,.046,.005,0,-.41);
  block(ends,0,1.029,-.351,1.724,.018,.057,.005,0,.18);
  for(const a of [-1,1]){
    const bracket=new THREE.Shape();
    bracket.moveTo(-.374,.913); bracket.lineTo(-.374,1.032); bracket.lineTo(-.326,1.032);
    bracket.bezierCurveTo(-.317,.973,-.292,.944,-.237,.934);
    bracket.lineTo(-.237,.913);bracket.closePath();
    mesh(profile(bracket,.029,.003),paint,a*.855+.0115,0,0,-PI/2);
    for(const [h,z] of [[.999,-.35],[.932,-.28]])pin(brass,.872*a,h,z,.008,.005,'x');
    for(const z of [-.299,-.249])pin(brass,a*.855,.914,z,.008,.009);
  }
  return bench;
}
