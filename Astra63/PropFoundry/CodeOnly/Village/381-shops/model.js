import * as THREE from 'three';

// 재단사 간판. Set the iron wall plate (the -X end) against masonry,
// and raise the local origin to the desired pedestrian clearance.
export const view=[.39,.18,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='재단사 간판';
  const {sin,cos,PI}=Math;
  const v=(...p)=>new THREE.Vector3(...p);
  const col=c=>new THREE.Color(c);
  const mat=(name,metalness,roughness)=>({name,metalness,roughness,p:[],n:[],c:[],uv:[]});
  const oak=mat('Hand-rubbed oak moulding',0,.69);
  const paint=mat('Peacock enamel on the signboard',.05,.61);
  const metal=mat('Oil-blackened wrought iron',.59,.49);
  const brass=mat('Satin gilt brass',.56,.42);
  const steel=mat('Ground silver steel',.66,.36);
  const linen=mat('Cream saddle stitches',.04,.76);
  const blue='#39434a',navy='#262f31',brushed='#586367';
  const gold='#d59541',light='#f4be66',patina='#9a5d28',champagne='#ffdb94';
  const center=.37;
  let emblem=false;
  // Collapse the fittings by finish, retaining the original normals on the
  // swept iron sections, turned fasteners, and the thin gilt scissor relief.
  function add(b,g,c,side=1) {
    const a=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    const color=typeof c==='string'?col(c):null;
    for(let i=0;i<(g.index?.count??a.count);i++){
      const j=g.index?g.index.getX(i):i;
      const k=emblem?.906:1;
      const x=a.getX(j)*side*k,y=center+(a.getY(j)-center)*k,z=(.036+(a.getZ(j)-.036)*k)*side;
      b.p.push(x,y,z); b.n.push(n.getX(j)*side,n.getY(j),n.getZ(j)*side);
      b.uv.push(uv?uv.getX(j):x,uv?uv.getY(j):y);
      const q=color??c(x,y,z);
      const f=emblem?1+.48*(y-center)+.097*cos(x*15-y*5):1;
      b.c.push(q.r*f,q.g*f,q.b*f);
    }
    g.dispose();
  }
  function pin(b,xyz,dir,r,R,l,c,n=12,s=1){
    const g=new THREE.CylinderGeometry(R,r,l,n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0,1,0),v(...dir).normalize()));
    g.translate(...xyz);
    add(b,g,c,s);
  }
  function rod(b,a,t,r,c,n=10,s=1) {
    const d=v(...t).sub(v(...a)), o=v(...a).lerp(v(...t),.5);
    pin(b,o.toArray(),d.toArray(),r,r,d.length(),c,n,s);
  }
  function sweep(b,path,r,c,steps=18,n=8,s=1){
    const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(p=>v(...p))),steps,r,n);
    add(b,g,c,s);
  }
  function bead(b,p,sc,c,s=1){
    const g=new THREE.SphereGeometry(1,12,7);
    g.scale(...sc);g.translate(...p);
    add(b,g,c,s);
  }
  function relief(b,path,z,t,round,c,s=1,sideMount=false) {
    const g=new THREE.ExtrudeGeometry(path,{depth:t,bevelEnabled:true,bevelSize:round,bevelThickness:round,
      bevelSegments:2,steps:1,curveSegments:12});
    g.translate(0,sideMount?0:center,z);
    if(sideMount)g.rotateY(PI/2);
    add(b,g,c,s);
  }
  // Four compass-matched quarters of a routed board, with sunk corners.
  const outline=new THREE.Path();
  outline.moveTo(.568,0);
  outline.bezierCurveTo(.568,.068,.562,.132,.544,.167);
  outline.bezierCurveTo(.493,.175,.467,.21,.462,.27);
  outline.bezierCurveTo(.318,.272,.211,.37,0,.37);
  const q=outline.getPoints(9).map(p=>[p.x,p.y]);
  const u=[...q,...q.slice(0,-1).reverse().map(([x,y])=>[-x,y])];
  const path=[...u,...u.slice(1,-1).reverse().map(([x,y])=>[x,-y])];
  function loop(inset,z=0) {
    return path.map(([x,y])=>[x*(1-inset/.568),center+y*(1-inset/.37),z]);
  }
  function strip(b,a,d,c,s=1) {
    const x=loop(...a),y=loop(...d),pts=[],uv=[];
    for(let i=0;i<x.length;i++){
      const j=(i+1)%x.length;
      for(const point of [x[i],x[j],y[j],x[i],y[j],y[i]]){
        pts.push(...point);uv.push(point[0]+.5,point[1]+point[2]*.4);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    add(b,g,c,s);
  }
  const oakTone=(x,y,z)=>col('#814629').multiplyScalar(.79+.11*sin(39*x+52*y)+.19*sin(16*x+11*y+63*z));
  strip(oak,[0,-.024],[0,.024],oakTone);
  for(const s of [-1,1]){
    strip(oak,[0,.024],[.006,.032],'#935332',s);
    strip(oak,[.006,.032],[.015,.041],'#bd7844',s);
    strip(oak,[.015,.041],[.027,.042],oakTone,s);
    strip(oak,[.027,.042],[.034,.037],'#4e2920',s);
    strip(brass,[.034,.037],[.039,.047],patina,s);
    strip(brass,[.039,.047],[.047,.048],light,s);
    strip(brass,[.047,.048],[.052,.041],gold,s);
    strip(paint,[.052,.041],[.06,.036],'#10282a',s);
    const rim=loop(.06,.036),p=[],uv=[];
    for(let i=0;i<rim.length;i++){
      for(const pt of [[0,center,.036],rim[i],rim[(i+1)%rim.length]]){
        p.push(...pt);uv.push(pt[0]+.5,pt[1]);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    add(paint,g,(x,y)=>col('#104c50').multiplyScalar(1.1+.74*(y-center)-.99*x*x),s);
    const seam=loop(.084,.0366).map(pt=>v(...pt));
    const line=new THREE.CatmullRomCurve3(seam,true);
    for(let j=0;j<56;j++){
      const a=line.getPointAt((j+.15)/56),b=line.getPointAt((j+.77)/56);
      rod(linen,a.toArray(),b.toArray(),.0033,'#e8c682',5,s);
    }
  }
  // One longer bow and one round thumb ring, cut through to the enamel.
  function bow(isLower) {
    const p=new THREE.Shape();
    if(!isLower){
      p.moveTo(-.02,.038);
      p.bezierCurveTo(-.094,.049,-.129,.055,-.164,.122);
      p.bezierCurveTo(-.229,.236,-.376,.209,-.378,.107);
      p.bezierCurveTo(-.38,.027,-.292,.002,-.212,.03);
      p.bezierCurveTo(-.148,.05,-.114,-.006,-.06,-.033);
      p.lineTo(-.02,.038);
    }else{
      p.moveTo(-.025,-.036);
      p.bezierCurveTo(-.142,-.054,-.135,-.143,-.254,-.18);
      p.bezierCurveTo(-.356,-.215,-.421,-.174,-.415,-.103);
      p.bezierCurveTo(-.408,-.023,-.284,-.014,-.219,-.027);
      p.bezierCurveTo(-.165,-.037,-.127,.008,-.055,.036);
      p.lineTo(-.025,-.036);
    }
    const hole=new THREE.Path();
    if(isLower) hole.absellipse(-.302,-.109,.081,.043,0,2*PI,false,.184);
    else hole.absellipse(-.272,.109,.066,.045,0,2*PI,false,-.16);
    p.holes.push(hole);
    return p;
  }
  function blade(isUpper){
    const p=new THREE.Shape();
    if(isUpper){
      p.moveTo(-.068,.022);
      p.bezierCurveTo(.062,.096,.273,.151,.421,.139);
      p.lineTo(-.022,-.03);
      p.lineTo(-.068,.022);
    }else{
      p.moveTo(-.069,-.029);
      p.bezierCurveTo(.093,-.101,.276,-.147,.421,-.138);
      p.lineTo(-.026,.034);
      p.lineTo(-.069,-.029);
    }
    return p;
  }
  function smallPoly(points){
    return new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  }
  emblem=true;
  for(const s of [-1,1]){
    for(const high of [false,true]) {
      const y=high?1:-1,z=high?.065:.046;
      relief(steel,blade(high),z,.009,.0036,high?'#d0cfc2':'#aab3b4',s);
      const shine=smallPoly([[-.021,-.025*y],[.40,.135*y],[.081,.039*y]]);
      relief(steel,shine,z+.013,.0006,.00035,'#f1e4c8',s);
      relief(brass,bow(high),z-.002,.013,.006,high?light:gold,s);
    }
    sweep(brass,[[-.373,center-.144,.067],[-.404,center-.154,.067],[-.432,center-.136,.067],
      [-.435,center-.114,.067]],.011,light,9,8,s);
    bead(brass,[-.435,center-.114,.067],[.015,.015,.015],light,s);
    pin(metal,[-.047,center,.083],[0,0,1],.057,.052,.012,navy,20,s);
    pin(brass,[-.047,center,.094],[0,0,1],.048,.043,.015,gold,20,s);
    pin(brass,[-.047,center,.104],[0,0,1],.039,.032,.006,champagne,20,s);
    rod(metal,[-.065,center-.013,.107],[-.029,center+.013,.107],.0036,navy,6,s);
  }
  emblem=false;
  // Blacksmith's wall plate, heavy projecting arm, and a forged curved brace.
  const wall=smallPoly([[-.082,.849],[-.055,.802],[.055,.802],[.082,.849],
    [.082,1.156],[.042,1.207],[-.042,1.207],[-.082,1.156]]);
  relief(metal,wall,-.704,.028,.008,blue,1,true);
  const xAxis=[1,0,0];
  for(const y of [.872,1.134])for(const z of [-.045,.045]){
    pin(metal,[-.66,y,z],xAxis,.021,.016,.016,brushed,6);
    pin(brass,[-.65,y,z],xAxis,.011,.01,.009,patina,6);
  }
  const arm=1.005;
  pin(metal,[-.015,arm,0],xAxis,.034,.027,1.313,blue,8);
  for(const x of [-.639,-.565,.535,.592]){
    pin(metal,[x,arm,0],xAxis,.043,.043,.04,navy,10);
    pin(brass,[x,arm,0],xAxis,.045,.045,.022,gold,10);
  }
  pin(metal,[.643,arm,0],xAxis,.036,.02,.065,brushed);
  bead(brass,[.684,arm,0],[.028,.038,.038],light);
  sweep(metal,[[-.679,1.155,0],[-.577,1.15,0],[-.483,1.116,0],
    [-.326,1.045,0],[-.232,1.02,0],[-.108,1.018,0]],.018,brushed,22,8);
  pin(brass,[-.654,1.155,0],xAxis,.031,.03,.031,gold,10);
  for(const x of [-.298,.298]){
    pin(metal,[x,arm,0],xAxis,.046,.046,.054,blue,10);
    pin(brass,[x,arm,0],xAxis,.047,.047,.028,light,10);
    // Elliptical, alternating-plane chain links. The end eyes are sunk into
    // iron sockets at the arm and through the top rail of the board.
    for(let j=0;j<5;j++){
      const g=new THREE.TorusGeometry(.024,.0072,7,18);
      g.scale(1,1.405,1);
      g.rotateY(j%2?1.23:-.2);
      g.translate(x,.944-.051*j,0);
      add(j%2?metal:brass,g,j%2?brushed:gold);
    }
    pin(metal,[x,.699,0],[0,1,0],.027,.026,.055,blue,10);
    pin(brass,[x,.72,0],[0,1,0],.031,.027,.013,gold,10);
  }
  for(const b of [oak,paint,metal,brass,steel,linen]){
    const g=new THREE.BufferGeometry();
    for(const [key,arr,n] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
    }
    const m=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,metalness:b.metalness,roughness:b.roughness});
    const mesh=new THREE.Mesh(g,m);
    mesh.name=b.name;group.add(mesh);
  }
  return group;
}
