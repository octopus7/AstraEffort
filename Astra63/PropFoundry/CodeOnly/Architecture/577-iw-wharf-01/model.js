import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[1,.397,.665];

export function createProp(){
  const root=new THREE.Group();
  const buckets=new Map();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=.21,roughness=.64)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  let seed=25998167;
  const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const pi=Math.PI;
  function add(material,g){
    if(!buckets.has(material)) buckets.set(material,[]);
    buckets.get(material).push(g.index?g.toNonIndexed():g);
  }
  function flush(parent=root){
    for(const [m,parts] of buckets){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name; parent.add(mesh);
    }
    buckets.clear();
  }
  // Long grain follows the length of the beam and the knee across every arris.
  function paintOak(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'); c.width=1024;c.height=256;
    const p=c.getContext('2d');
    const knots=[[265,87],[737,149],[550,224]];
    p.fillStyle='#edc48f';p.fillRect(0,0,1024,256);
    for(let i=0;i<355;i++){
      const start=next()*1120-175,span=64+367*next(),h=next()*256;
      p.beginPath();
      p.strokeStyle=['#6028122a','#7c401530','#ffe6a87c','#b070353b','#f7d99d44'][i%5];
      p.lineWidth=.33+next()**3*5.1;
      for(let k=0;k<=25;k++){
        const x=start+span*k/25;
        let y=h+Math.sin(.026*x+h*.068)*2.3+Math.sin(.011*x)*2.9;
        for(const [u,v] of knots)y+= (h-v)*1.95*Math.exp(-(((x-u)/48)**2+((h-v)/19)**2));
        p.lineTo(x,y);
      }
      p.stroke();
    }
    for(const [x,y] of knots)for(let k=0;k<3;k++){
      p.fillStyle=k===1?'#c9874a':'#64371d99';
      p.beginPath();p.ellipse(x,y,18-k*6,6-k*2,-.037,0,2*pi);p.fill();
    }
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.name='Adzed oak grain and knots';
    return tex;
  }
  const oak=mat('Waxed beam oak',0xdb9d63,.02,.82);
  oak.map=paintOak();
  const end=mat('Cut oak end grain',0xaf7145,.02,.81);
  const split=mat('Old wood checks',0x6f3d2b,.04,.89);
  const green=mat('Deep marine enamel',0x255052,.48,.53);
  const teal=mat('Worn bottle green',0x38736a,.46,.5);
  const highlight=mat('Weathered strap edges',0x628d7d,.47,.52);
  const iron=mat('Waxed black iron',0x344247,.61,.56);
  const steel=mat('Pewter grey pins',0x97a3a0,.65,.4);
  const rust=mat('Brick red primer',0x9c4832,.38,.71);
  const wheel=mat('Red lead sheave',0xb85635,.47,.51);
  const brass=mat('Burnished bronze',0xd9a150,.66,.43);
  const shadow=mat('Verdigris and oil',0x172e2d,.42,.62);
  const flax=mat('Golden manila rope',0xc69a61,.036,.84);
  const fiber=mat('Twisted hemp filaments',0xead19b,.01,.9);

  function box(m,x,y,z,w,h,d,r=0,angle=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    add(m,g.rotateX(angle).translate(x,y,z));
  }
  function timber(x,y,z,w,h,d,tilt=0) {
    const g=new RoundedBoxGeometry(w,h,d,1,.016);
    const {position:p,uv}=g.attributes;
    const a=V(),b=V(),c=V();
    for(let i=0;i<p.count;i+=3){
      a.fromBufferAttribute(p,i);
      b.fromBufferAttribute(p,i+1).sub(a);
      c.fromBufferAttribute(p,i+2).sub(a);
      const n=b.cross(c),nx=Math.abs(n.x),ny=Math.abs(n.y),nz=Math.abs(n.z);
      const endFace=nz>Math.max(nx,ny);
      for(let j=i;j<i+3;j++) uv.setXY(j,(endFace?p.getX(j)/w:p.getZ(j)/d)+.5,
        (!endFace&&ny>nx?p.getX(j)/w:p.getY(j)/h)+.5);
    }
    add(oak,g.rotateX(tilt).translate(x,y,z));
  }
  function disk(m,x,y,z,r,d,axis='x',n=16,r1=r){
    const g=new THREE.CylinderGeometry(r1,r,d,n);
    if(axis==='x')g.rotateZ(-pi/2);
    if(axis==='z')g.rotateX(pi/2);
    add(m,g.translate(x,y,z));
  }
  function ring(m,x,y,z,r,t){
    add(m,new THREE.TorusGeometry(r,t,6,22).rotateY(pi/2).translate(x,y,z));
  }
  function side(m,x,zy,thick,b=.002){
    const poly=new THREE.Shape(zy.map(([z,y])=>new THREE.Vector2(-z,y)));
    const g=new THREE.ExtrudeGeometry(poly,{steps:1,depth:thick-2*b,bevelThickness:b,bevelSize:b,
      bevelEnabled:b!==0,bevelSegments:1});
    add(m,g.rotateY(pi/2).translate(x-thick/2+b,0,0));
  }
  function bolt(s,x,y,z,r){
    disk(iron,s*x,y,z,r*1.36,.012);
    disk(brass,s*(x+.012),y,z,r,.023,'x',6);
    disk(steel,s*(x+.026),y,z,.56*r,.009,'x',8);
  }
  root.name='Pier shed | wall mounted cargo beam';
  // Bolt the heel flat against the wall at z=0. +Z reaches 2.6 m over the
  // loading door. y=0 is the foot of the wall shoe, beam axis at y=1.95 m.
  const rear=new THREE.Shape([[-.254,.006],[.254,.006],[.333,.081],[.333,.49],[.261,.589],[.261,1.625],
    [.333,1.737],[.333,2.135],[.254,2.223],[-.254,2.223],[-.333,2.135],[-.333,1.737],
    [-.261,1.625],[-.261,.589],[-.333,.49],[-.333,.081]].map(v=>new THREE.Vector2(...v)));
  add(green,new THREE.ExtrudeGeometry(rear,{bevelThickness:.006,bevelSize:.006,bevelSegments:1,
    depth:.049,steps:1}).translate(0,0,.006));
  box(iron,0,1.116,.072,.383,2.1,.035,.009);
  box(teal,0,1.133,.117,.293,2.06,.112,.016);
  for(const y of [.071,.582,1.593,2.166])
    box(highlight,0,y,.132,.367,.036,.129,.007);
  for(const s of [-1,1]){
    box(green,s*.114,1.086,.193,.034,.974,.061,.007);
    for(const y of [.122,.413,.818,1.392,1.831,2.096]){
      const x=s*(y<.55||y>1.61?.254:.212);
      disk(iron,x,y,.071,.052,.021,'z',12);
      disk(brass,x,y,.091,.041,.035,'z',6);
      disk(steel,x,y,.113,.019,.018,'z',8);
    }
  }
  // Timber spar and a scarfed knee. Cheeks clamp both into wrought iron shoes.
  timber(0,1.95,1.36,.292,.311,2.456);
  const angle=-Math.atan2(1.523,1.472);
  timber(0,1.055,.898,.206,.218,2.119,angle);
  box(iron,0,.311,.22,.276,.389,.149,.021);
  box(green,0,.181,.229,.366,.093,.274,.014);
  box(teal,0,1.75,.298,.36,.12,.401,.013);
  for(const s of [-1,1]){
    side(teal,.121*s,[[.133,.2],[.285,.2],[.561,.502],[.395,.68],[.157,.512]],.041,.008);
    side(highlight,.144*s,[[.149,.226],[.258,.226],[.537,.517],[.513,.542],[.161,.365]],.012);
    for(const [z,y] of [[.247,.339],[.383,.492]])bolt(s,.152,y,z,.034);
    side(green,.124*s,[[1.139,1.799],[1.653,1.799],[1.585,1.69],[1.326,1.472],
      [1.177,1.565],[1.247,1.705]],.046,.005);
    for(const [z,y]of [[1.323,1.596],[1.486,1.742]])bolt(s,.149,y,z,.029);
    side(teal,.157*s,[[.117,1.742],[.575,1.742],[.893,1.946],[.571,2.117],[.117,2.117]],.039,.004);
    side(green,.179*s,[[.169,1.797],[.557,1.797],[.773,1.949],[.553,2.064],[.169,2.064]],.01,0);
    for(const [z,y] of [[.256,1.893],[.455,1.995],[.66,1.939]])bolt(s,.185,y,z,.032);
  }
  for(const t of [.35,.741]){
    const y=.293+t*1.523, z=.162+1.472*t;
    box(iron,0,y,z,.242,.248,.143,.009,angle);
    box(teal,0,y,z,.257,.261,.106,.007,angle);
    for(const s of [-1,1])bolt(s,.131,y,z,.023);
  }
  box(iron,0,2.11,1.343,.161,.024,2.469,.006);
  for(const [i,z] of [.186,1.522,1.94,2.326,2.562].entries()){
    const t=i===4?.071:i===0?.158:.116;
    box(iron,0,1.95,z,.325,.353,t,.008);
    box(teal,0,1.95,z,.352,.37,t*.77,.012);
    for(const s of [-1,1]){
      bolt(s,.18,1.939,z,i===4?.022:.03);
      disk(brass,s*.104,2.142,z,.021,.019,'y',6);
    }
  }
  // Small checks on the cut end, just proud of its steel protector.
  box(end,0,1.948,2.598,.271,.286,.01,.004);
  for(const [x,y,w,h,a] of [[-.075,2.05,.008,.082,-.27],[.061,1.856,.007,.101,-.23],
      [.071,1.891,.006,.047,.74],[-.09,1.834,.006,.043,.13]])
    add(split,new THREE.BoxGeometry(w,h,.002).rotateZ(a).translate(x,y,2.604));
  for(const s of [-1,1]){
    side(rust,s*.147,[[1.455,2.101],[1.48,2.09],[1.43,2.016],[1.443,2.067]],.003,0);
    side(split,s*.147,[[.902,1.871],[1.116,1.886],[1.056,1.874]],.003,0);
  }
  // A double purchase. The standing end belays under the spar, runs around
  // the moving sheave, over the large fixed one and descends as the hauling end.
  const zg=2.043,yg=.797,zt=2.32,yt=1.513;
  function sheave(z,y,r,m){
    ring(m,0,y,z,r-.027,.014);
    for(const s of [-1,1])ring(m,s*.025,y,z,r-.01,.014);
    for(let i=0;i<4;i++)
      box(m,0,y,z,.041,.022,2*(r-.021),0,i*pi/4);
    disk(iron,0,y,z,.054,.098);
    disk(brass,0,y,z,.041,.173);
  }
  sheave(zt,yt,.168,wheel);
  sheave(zg,yg,.109,brass);
  box(green,0,1.741,zt,.247,.084,.203,.011);
  for(const s of [-1,1]){
    side(teal,s*.075,[[2.205,1.774],[2.239,1.613],[2.244,1.477],[2.285,1.435],
      [2.36,1.435],[2.401,1.478],[2.421,1.767]],.041,.006);
    side(highlight,s*.098,[[2.253,1.728],[2.281,1.613],[2.354,1.613],[2.388,1.728]],.012);
    bolt(s,.105,yt,zt,.045);
    bolt(s,.112,1.697,zt,.023);
    // Pear-shaped cheeks enclosing the smaller travelling block.
    side(end,s*.067,[[zg-.105,yg-.019],[zg-.071,yg-.12],[zg-.047,yg-.165],[zg+.047,yg-.165],
      [zg+.071,yg-.12],[zg+.104,yg-.019],[zg+.096,yg+.052],[zg+.041,yg+.103],
      [zg-.041,yg+.103],[zg-.096,yg+.052]],.043,.008);
    side(green,s*.097,[[zg-.035,yg+.087],[zg-.042,yg-.046],[zg-.028,yg-.178],
      [zg+.028,yg-.178],[zg+.042,yg-.046],[zg+.035,yg+.087]],.018,.004);
    bolt(s,.109,yg,zg,.036);
  }
  box(iron,0,.615,zg,.218,.048,.083,.013);
  disk(brass,0,.59,zg,.055,.059,'y',14);
  disk(iron,0,1.736,1.934,.038,.101,'y',12);
  ring(brass,0,1.659,1.934,.044,.012);
  const pts=[V(0,1.638,1.934),V(0,1.36,1.934),V(0,.959,1.934),V(0,.827,1.934)];
  for(let i=0;i<=14;i++){
    const a=i*pi/14;pts.push(V(0,yg-.109*Math.sin(a),zg-.109*Math.cos(a)));
  }
  pts.push(V(0,.824,2.152),V(0,1.111,2.152),V(0,1.49,2.152));
  for(let i=0;i<=18;i++){
    const a=i*pi/18;pts.push(V(0,yt+.168*Math.sin(a),zt-.168*Math.cos(a)));
  }
  pts.push(V(0,1.48,2.488),V(0,1.244,2.488),V(0,.929,2.488),V(0,.567,2.488));
  const line=new THREE.CatmullRomCurve3(pts);
  add(flax,new THREE.TubeGeometry(line,86,.018,7,false));
  // Helically laid strands make the purchase legible at close range.
  const lay=new Array(222).fill(0).map((_,i)=>{
    const t=i/221;
    const p=line.getPointAt(t),v=line.getTangentAt(t),a=t*59*pi;
    return p.addScaledVector(V(Math.sin(a),v.z*Math.cos(a),-v.y*Math.cos(a)),.017);
  });
  add(fiber,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lay),224,.0035,4,false));
  for(const [z,y] of [[1.934,1.588],[2.488,.655]]){
    for(let i=0;i<5;i++)
      disk(i%2?split:iron,0,y+i*.009,z,.023,.009,'y',10);
    for(const d of [-.012,.012])
      add(flax,new THREE.TorusGeometry(.023,.012,6,11)
        .rotateX(pi/2+d*26).translate(0,y-.03+d,z));
  }
  disk(flax,0,.556,2.488,.027,.048,'y',9,.017);
  flush();

  const hook=new THREE.Group();
  hook.name='Swivel cargo hook';
  hook.position.set(0,.573,zg);
  hook.rotation.y=-.39;root.add(hook);
  disk(steel,0,-.028,0,.034,.107,'y',12);
  disk(brass,0,-.072,0,.056,.043,'y',10);
  const path=new THREE.CatmullRomCurve3([
    V(0,-.081,0),V(0,-.126,-.024),V(0,-.165,-.094),V(0,-.225,-.127),
    V(0,-.301,-.105),V(0,-.345,-.046),V(0,-.344,.032),
    V(0,-.305,.095),V(0,-.233,.117),V(0,-.18,.112)]);
  const g=new THREE.TubeGeometry(path,30,1,10,false);
  const p=g.attributes.position;
  for(let i=0;i<=30;i++){
    const t=i/30,c=path.getPointAt(t);
    const radius=.039+.011*Math.sin(t*pi)-.032*t**3;
    for(let j=0;j<=10;j++){
      const k=i*11+j,q=V().fromBufferAttribute(p,k).sub(c).multiplyScalar(radius);
      q.x*=.801;q.add(c);p.setXYZ(k,q.x,q.y,q.z);
    }
  }
  g.computeVertexNormals();add(iron,g);
  add(steel,new THREE.SphereGeometry(.0086,8,5).translate(0,-.18,.112));
  flush(hook);
  return root;
}
