import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.455,.285,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Brass mounted counting house safe';
  const pi = Math.PI, tau = pi*2;
  function mat(name,color,metalness,roughness) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const teal = mat('Marine green stoved enamel',0x175754,.38,.33);
  const panel = mat('Peacock inset enamel',0x206764,.36,.31);
  const iron = mat('Blue black cast iron',0x1d333b,.64,.39);
  const edge = mat('Worn black nickel',0x40535b,.69,.3);
  const shadow = mat('Door seal and recesses',0x0e1c21,.22,.58);
  const gold = mat('Hand polished brass',0xe8ad50,.76,.25);
  const bronze = mat('Old brass castings',0x996130,.71,.41);
  const foil = mat('Gilt striping',0xe9b867,.56,.35);
  const bone = mat('Warm porcelain dial',0xffe7b1,.12,.31);
  const wood = mat('Oxblood mahogany grips',0x8b3b23,.13,.31);
  function group(p,x,y,z,ry=0,rz=0){
    const g=new THREE.Group();p.add(g);g.position.set(x,y,z);g.rotation.set(0,ry,rz,'YXZ');return g;
  }
  function mesh(p,geo,m,x,y,z,rx=0,ry=0,rz=0){
    const a=new THREE.Mesh(geo,m);a.position.set(x,y,z);a.rotation.set(rx,ry,rz);p.add(a);return a;
  }
  function box(p,m,x,y,z,w,h,d,r=0){
    return mesh(p,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function cyl(p,m,x,y,z,r,h,axis='z',n=24){
    return mesh(p,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0);
  }
  function turned(p,m,x,y,z,profile,n=20,up=false){
    const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    g.normalizeNormals();
    return mesh(p,g,m,x,y,z,up?0:pi/2);
  }
  function ring(p,m,x,y,z,r,b,n=36){
    return mesh(p,new THREE.TorusGeometry(r,b,5,n),m,x,y,z);
  }
  function stud(p,m,x,y,z,r){
    turned(p,m,x,y,z,[[r,0],[r,.22*r],[.68*r,.52*r],[0,.6*r]],8);
  }
  // A flat ribbon following a drawn centreline keeps gilt curves fine and crisp.
  function gilt(p,points,width,z,m=foil) {
    const v=[], idx=[];
    points.forEach((a,i)=>{
      const b=points[Math.min(i+1,points.length-1)],c=points[Math.max(i-1,0)];
      const dx=b.x-c.x,dy=b.y-c.y,f=width*.5/(Math.hypot(dx,dy)||1);
      v.push(a.x+dy*f,a.y-dx*f,z,a.x-dy*f,a.y+dx*f,z);
      const j=i*2;if(j)idx.push(j-2,j,j-1,j-1,j,j+1);
    });
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();
    mesh(p,g,m,0,0,0);
  }
  function outline(p,w,h,z,b,r=.035,m=foil){
    const x=w/2,y=h/2, path=new THREE.Path();
    path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x-r,-y+r,x,-y+r);
    path.lineTo(x,y-r);path.quadraticCurveTo(x-r,y-r,x-r,y);
    path.lineTo(-x+r,y);path.quadraticCurveTo(-x+r,y-r,-x,y-r);
    path.lineTo(-x,-y+r);path.quadraticCurveTo(-x+r,-y+r,-x+r,-y);
    gilt(p,path.getPoints(6),b,z,m);
  }
  function relief(p,m,s,z,depth,bev=.001){
    const g = depth?new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:1,bevelSize:bev,bevelThickness:bev,curveSegments:5}):new THREE.ShapeGeometry(s,7);
    return mesh(p,g,m,0,0,z);
  }
  function lozenge(p,x,y,z,w,h,m=foil){
    const s=new THREE.Shape();s.moveTo(x-w,y);s.lineTo(x,y+h);s.lineTo(x+w,y);s.lineTo(x,y-h);s.closePath();relief(p,m,s,z,0);
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=sx*.333,z=sz*.251;
    cyl(root,iron,x,.058,z,.058,.084,'x',20);
    cyl(root,edge,x+sx*.043,.058,z,.04,.006,'x',16);
    cyl(root,bronze,x+sx*.052,.058,z,.02,.023,'x',10);
    box(root,iron,x,.104,z,.119,.05,.134,.013);
    box(root,teal,x,.129,z,.144,.041,.166,.011);
  }
  box(root,teal,0,.663,0,.868,.929,.676,.035);
  // Sand-cast ogee crown and foot with a continuous exposed brass bead.
  for(const sy of [-1,1]){
    const y=.663+sy*.465;
    box(root,iron,0,y-sy*.031,0,.882,.039,.698,.012);
    box(root,bronze,0,y-sy*.01,0,.901,.021,.709,.007);
    box(root,gold,0,y-sy*.009,0,.906,.011,.714,.005);
    box(root,teal,0,y+sy*.012,0,.917,.038,.731,.012);
    box(root,iron,0,y+sy*.041,0,.951,.049,.762,.014);
    box(root,edge,0,y+sy*.035,0,.952,.007,.764,.003);
  }
  box(root,teal,0,1.197,0,.891,.027,.708,.013);
  box(root,panel,0,1.211,0,.814,.009,.636,.004);
  const lid = group(root,0,1.216,0);lid.rotation.x=-pi/2;
  outline(lid,.784,.604,0,.004,.038,bronze);
  // Fold-down carrying bails, one on each flank.
  for(const sign of [-1,1]){
    const side=group(root,sign*.434,.663,0,sign*pi/2);
    box(side,iron,0,0,0,.562,.801,.022,.011);
    box(side,edge,0,0,.01,.548,.787,.014,.006);
    box(side,teal,0,0,.017,.53,.77,.018,.009);
    outline(side,.478,.714,.0266,.0045,.061);
    outline(side,.454,.69,.0267,.0025,.061);
    for(const a of [-1,1]){
      lozenge(side,0,a*.31,.027,.026,.013);
      for(const b of [-1,1])stud(side,bronze,a*.213,b*.33,.026,.012);
      const x=a*.125;
      box(side,bronze,x,.077,.036,.064,.106,.022,.01);
      for(const b of [-1,1])stud(side,gold,x,.077+b*.038,.047,.008);
      cyl(side,iron,x,.077,.059,.027,.081,'x',14);
      cyl(side,gold,x,.077,.059,.019,.092,'x',14);
    }
    const bail=new THREE.CurvePath();
    const V=(x,y,z)=>new THREE.Vector3(x,y,z);
    bail.add(new THREE.LineCurve3(V(-.092,.077,.059),V(-.092,.006,.079)));
    bail.add(new THREE.QuadraticBezierCurve3(V(-.092,.006,.079),V(-.092,-.029,.089),V(-.057,-.029,.089)));
    bail.add(new THREE.LineCurve3(V(-.057,-.029,.089),V(.057,-.029,.089)));
    bail.add(new THREE.QuadraticBezierCurve3(V(.057,-.029,.089),V(.092,-.029,.089),V(.092,.006,.079)));
    bail.add(new THREE.LineCurve3(V(.092,.006,.079),V(.092,.077,.059)));
    mesh(side,new THREE.TubeGeometry(bail,22,.013,8,false),edge,0,0,0);
    cyl(side,bronze,0,-.029,.089,.018,.123,'x',16);
    for(const a of [-1,1])cyl(side,gold,a*.052,-.029,.089,.02,.011,'x',12);
  }
  const back=group(root,0,.663,-.338,pi);
  box(back,iron,0,0,0,.774,.8,.02,.009);
  box(back,teal,0,0,.01,.746,.772,.02,.009);
  outline(back,.682,.709,.0205,.004,.056,bronze);
  for(const a of [-1,1])for(const b of [-1,0,1]){
    stud(back,edge,a*.352,b*.36,.02,.011);
    if(!b) stud(back,edge,0,a*.365,.02,.011);
  }
  const door=group(root,0,.663,.338);
  box(door,shadow,0,0,0,.768,.846,.025,.012);
  box(door,iron,0,0,.024,.744,.825,.056,.022);
  box(door,bronze,0,0,.049,.705,.783,.02,.009);
  box(door,gold,0,0,.054,.704,.78,.014,.006);
  box(door,teal,0,0,.061,.687,.766,.028,.013);
  outline(door,.613,.694,.0756,.006,.047);
  outline(door,.59,.671,.0758,.0027,.045);
  // Hand-painted corner leaves, swept into a double pinstripe.
  for(const a of [-1,1])for(const b of [-1,1]){
    const paint=(u,v)=>new THREE.Vector2(a*(.288-u),b*(.328-v));
    const line=(row,wide)=>{
      const p=row.map(([x,y])=>paint(x,y));
      gilt(door,new THREE.CubicBezierCurve(...p).getPoints(12),wide,.076);
    };
    line([[.026,.026],[.078,.086],[.12,.002],[.212,.03]],.0044);
    line([[.026,.026],[.085,.074],[.017,.098],[.029,.196]],.0044);
    for(const swap of [true,false]) {
      const pts=[[.045,.055],[.1,.046],[.116,.091],[.162,.063],[.137,.11],[.088,.07],[.045,.055]].map(([u,v])=>swap?paint(v,u):paint(u,v));
      const leaf=new THREE.Shape();
      leaf.moveTo(pts[0].x,pts[0].y);leaf.bezierCurveTo(...pts.slice(1,4).flatMap(p=>[p.x,p.y]));
      leaf.bezierCurveTo(...pts.slice(4).flatMap(p=>[p.x,p.y]));relief(door,foil,leaf,.0763,0);
    }
    lozenge(door,a*.192,b*.232,.076,.012,.012);
    const x=a*.302,y=b*.343;
    cyl(door,bronze,x,y,.077,.019,.008,'z',8);stud(door,gold,x,y,.081,.014);
  }
  // Two interleaved barrel hinges with tapered mounts and brass finials.
  for(const y of [-.234,.234]){
    const h=group(door,.388,y,0);
    box(h,iron,.006,0,.022,.074,.18,.075,.012);
    for(const s of [-1,1]){
      cyl(h,bronze,0,s*.068,.067,.035,.044,'y');
      cyl(h,gold,0,s*.088,.067,.039,.011,'y');
      cyl(h,gold,0,s*.042,.067,.036,.006,'y');
      cyl(h,iron,0,s*.101,.067,.027,.017,'y');
      cyl(h,gold,0,s*.111,.067,.02,.008,'y');
    }
    const tab=new THREE.Shape();
    tab.moveTo(0,-.034);tab.lineTo(-.043,-.034);tab.quadraticCurveTo(-.09,-.01,-.116,-.019);
    tab.lineTo(-.142,0);tab.lineTo(-.116,.019);tab.quadraticCurveTo(-.09,.01,-.043,.034);tab.lineTo(0,.034);tab.closePath();
    relief(h,bronze,tab,.074,.013,.0025);
    cyl(h,gold,0,0,.067,.038,.074,'y');
    for(const x of [-.105,-.058])stud(h,gold,x,0,.088,.01);
  }
  const lock=group(door,0,.14,.076);
  turned(lock,bronze,0,0,0,[[.133,0],[.133,.01],[.12,.019],[0,.019]],40);
  ring(lock,gold,0,0,.016,.121,.007);
  cyl(lock,iron,0,0,.022,.114,.014,'z',48);
  cyl(lock,bone,0,0,.03,.103,.005,'z',48);
  for(let i=0;i<48;i++) {
    const angle=i*tau/48,major=i%4===0;
    box(lock,iron,-Math.sin(angle)*(major?.089:.094),Math.cos(angle)*(major?.089:.094),.033,major?.0055:.0026,major?.02:.01,.0016).rotation.z=angle;
  }
  ring(lock,bronze,0,0,.035,.071,.004);
  turned(lock,iron,0,0,.033,[[.065,0],[.065,.016],[.048,.026],[.048,.053],[.04,.06],[0,.06]],32);
  for(let i=0;i<18;i++){
    const ang=i*tau/18;
    cyl(lock,edge,.047*Math.sin(ang),.047*Math.cos(ang),.072,.0035,.028,'z',6);
  }
  cyl(lock,gold,0,0,.091,.038,.009,'z',24);
  cyl(lock,bronze,0,0,.095,.028,.009,'z',24);
  stud(lock,gold,0,0,.1,.018);
  lozenge(lock,0,.122,.025,.012,.023,bone);
  // Locking spider with three turned hardwood grips.
  const hub=group(door,0,-.155,.076);
  turned(hub,bronze,0,0,0,[[.091,0],[.091,.009],[.077,.02],[.045,.027],[.036,.044],[.036,.065],[0,.065]],32);
  ring(hub,gold,0,0,.013,.083,.006);
  cyl(hub,iron,0,0,.082,.056,.054,'z');
  for(let i=0;i<3;i++){
    const arm=group(hub,0,0,.083,0,(i+.5)*tau/3);
    turned(arm,gold,0,0,0,[[.02,.042],[.02,.064],[.014,.07],[.014,.104],[.021,.112],[.021,.124],[0,.124]],14,true);
    turned(arm,wood,0,0,0,[[.019,.123],[.023,.13],[.024,.154],[.029,.183],[.025,.201],[.019,.206]],16,true);
    turned(arm,gold,0,0,0,[[.019,.205],[.022,.208],[.022,.214],[.015,.219],[0,.22]],14,true);
  }
  turned(hub,gold,0,0,.107,[[.056,0],[.056,.011],[.046,.019],[0,.019]],24);
  cyl(hub,teal,0,0,.126,.036,.005,'z');
  stud(hub,gold,0,0,.13,.025);
  return root;
}
