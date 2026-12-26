import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.57,.368,1];

// Both finishes use a tileable, deterministic grain. Local board coordinates
// keep the long grain running along each rail, stile, panel and turned leg.
function workshopTexture(stone) {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  const n=stone ? 384 : 512;
  canvas.width=n;
  canvas.height=n;
  const ctx=canvas.getContext('2d'), image=ctx.createImageData(n,n);
  let seed=stone ? 1872 : 1901;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const field=Float32Array.from({length:65536},()=>random()-.5);
  function noise(x,y,w,h) {
    const a=x*w,b=y*h,i=Math.floor(a),j=Math.floor(b);
    const u=(a-i)**2*(3-2*(a-i)),v=(b-j)**2*(3-2*(b-j));
    const p=i&(w-1),q=(i+1)&(w-1),r=(j&(h-1))*256,s=((j+1)&(h-1))*256;
    return (field[p+r]*(1-u)+field[q+r]*u)*(1-v)+(field[p+s]*(1-u)+field[q+s]*u)*v;
  }
  for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
    const x=i/n,y=j/n,k=4*(i+n*j);
    let color,warm;
    if(stone) {
      const cloud=noise(x,y,4,4), grit=noise(x,y,64,64);
      const crimp=cloud*.46+noise(x,y,16,16)*.14+grit*.05+noise(x,y,128,128)*.017;
      const seam=Math.abs(noise(x+crimp,y+crimp*.38,4,4)-.08);
      const marble=23*Math.exp(-seam*15)+52*Math.exp(-seam*210);
      color=233+cloud*22+grit*9-marble+(random()-.5)*5;
      warm=-marble*.11;
    } else {
      const drift=noise(x,y,8,2),crown=noise(x,y,4,4);
      const grain=x+.075*drift+.022*crown+.004*noise(x,y,16,8);
      const heart=Math.sin(6.2831853*(grain*27+drift+.7*crown));
      const pore=noise(grain,y,256,16),tiger=noise(grain,y,128,4);
      const streak=noise(grain,y,32,4);
      const dark=23*(.5+.5*heart)**8+35*Math.max(0,-pore*2)**3;
      color=220+streak*44+drift*24+tiger*26+pore*14-dark+8*(random()-.5);
      warm=(240-color)*.27;
    }
    image.data[k]=color;
    image.data[k+1]=color-warm;
    image.data[k+2]=color-1.6*warm;
    image.data[k+3]=255;
  }
  ctx.putImageData(image,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.name=stone ? 'Buff marble with warm fissures' : 'Quarter-sawn oak and dark pores';
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

export function createProp() {
  const table=new THREE.Group();
  table.name='Edwardian bedside cabinet with marble slab';
  table.scale.setScalar(.001);
  const grain=workshopTexture(false), stone=workshopTexture(true);
  const V=(...p)=>new THREE.Vector3(...p);
  const Y=V(0,1,0),Z=V(0,0,1);
  function finish(name,color,metalness,roughness,map=null) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const oak=finish('Hearth brown varnished oak',0xb76e40,.03,.42,grain);
  const honey=finish('Honey oak drawer fronts',0xd58c50,.04,.36,grain);
  const rubbed=finish('Thumb-worn oak corners',0xe89e5c,.025,.38,grain);
  const walnut=finish('Smoked oak moulding',0x80432a,.025,.43,grain);
  const heart=finish('Brown oak end grain',0x945331,.025,.45,grain);
  const back=finish('Matt cedar lining',0x986042,.01,.67,grain);
  const gap=finish('Dark recess under joinery',0x422923,.04,.72);
  const marble=finish('Cream veined marble slab',0xe7d7bd,.035,.285,stone);
  const bronze=finish('Dark patinated hardware',0x92603b,.73,.4);
  const brass=finish('Period polished brass',0xeab358,.81,.275);
  const china=finish('Bottle green porcelain',0x155554,.2,.23);

  function put(g,m,p,axis=Y) {
    const mesh=new THREE.Mesh(g,m);
    mesh.position.fromArray(p);
    mesh.quaternion.setFromUnitVectors(Y,axis);
    table.add(mesh);
    return mesh;
  }
  let boardIndex=0;
  function uv(g,direction) {
    const p=g.attributes.position,uv=g.attributes.uv;
    const offset=boardIndex++*.293;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      let a,b;
      if(direction==='x') { a=y+z*.89; b=x; }
      else if(direction==='z') { a=x+y*.92; b=z; }
      else if(direction==='stone') { a=x+y*.68; b=z+y*.67; }
      else { a=x+z*.91; b=y; }
      uv.setXY(i,offset+a/347,offset*1.91+b/584);
    }
    return g;
  }
  function board(m,x,y,z,w,h,d,r=3,dir='y') {
    const geo=new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.485,h*.485,d*.485));
    if(m.map) uv(geo,dir);
    return put(geo,m,[x,y,z]);
  }
  function course(m,y,w,h,d,r=3,z=0) {
    return board(m,0,y,z,w,h,d,r,'x');
  }
  function turn(m,profile,x,y,z,n=16,axis=Y) {
    const geo=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n);
    if(m.map) {
      const uv=geo.attributes.uv, p=geo.attributes.position;
      for(let i=0;i<p.count;i++) uv.setXY(i,uv.getX(i)+.028*x,p.getY(i)/485);
    }
    return put(geo,m,[x,y,z],axis);
  }
  function relief(m,shape,x,y,z,d,r,dir='y') {
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d,curveSegments:8,bevelEnabled:true,
      bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1});
    if(m.map) uv(geo,dir);
    return put(geo,m,[x,y,z]);
  }
  function cast(m,points,r,divisions=22,sides=8) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    return put(new THREE.TubeGeometry(curve,divisions,r,sides,false),m,[0,0,0]);
  }
  function button(m,x,y,z,rx,ry=rx,rz=rx) {
    const b=put(new THREE.SphereGeometry(1,12,8),m,[x,y,z]);
    b.scale.set(rx,ry,rz);
    return b;
  }

  // Millimetres. Turned bun feet are mortised into the stepped skirt.
  for(const x of [-186,186]) for(const z of [-147,147]) {
    turn(walnut,[[0,0],[20,0],[23,3],[23,9],[20,12],[17,19],[17,24],[26,28],
      [30,36],[31,43],[29,51],[25,57],[16,62],[16,70],[24,75],[28,80],[28,99],[0,99]],x,0,z,20);
    turn(honey,[[21,72],[26,73],[29,76],[29,81],[25,84]],x,0,z,20);
    turn(brass,[[20,7],[24,8],[24,12],[20,13]],x,0,z);
  }
  course(walnut,100,453,23,375,6);
  course(rubbed,113,456,9,379,4);
  course(oak,125,441,21,365,5);
  course(walnut,137,429,9,354,3);

  // Deep, framed cupboard. The rear is built up from tongue-and-groove boards.
  for(let i=0;i<6;i++) {
    board(i%2 ? heart : oak,-171+i*68.4,411,-166,68.4,553,16,2);
  }
  for(const s of [-1,1]) {
    board(oak,191*s,262,151,46,247,50,4);
    board(heart,191*s,262,-152,46,247,48,4);
    board(oak,s*197,262,0,23,248,272,3);
    board(honey,s*208,262,0,10,199,213,4);
    for(const z of [-116,116]) board(walnut,s*209,262,z,13,223,10,3);
    for(const y of [153,371]) board(oak,s*203,y,0,24,29,263,3,'z');
    for(const dx of [-11,0,11]) board(heart,s*191+dx,262,176,5,178,4,2);
    for(const y of [156,369]) board(honey,s*191,y,176,44,18,9,3,'x');
  }
  board(gap,0,262,156,340,245,31,2);
  board(oak,0,262,173,330,234,18,4);
  // Recessed, arched field cut with a thumbnail bevel and a dark reveal.
  function panel(w,h,rise) {
    const path=new THREE.Shape();
    path.moveTo(-w,-h);
    path.lineTo(-w,h-rise);
    path.bezierCurveTo(-w*.62,h-rise,-w*.63,h,0,h);
    path.bezierCurveTo(w*.63,h,w*.62,h-rise,w,h-rise);
    path.lineTo(w,-h);
    path.closePath();
    return path;
  }
  relief(walnut,panel(118,92,34),0,262,182,4,3);
  relief(rubbed,panel(109,83,33),0,262,186,3,5);
  relief(honey,panel(103,77,31),0,262,191,3,3);
  // Fan-shaped walnut marquetry inlaid into the door. A few narrow
  // quartered pieces of figured oak catch the light inside the dark veneer.
  function fan(y,z,scale) {
    const petal=new THREE.Shape();
    petal.moveTo(0,0);
    petal.bezierCurveTo(-3,13,-17,34,0,56);
    petal.bezierCurveTo(17,34,3,13,0,0);
    for(const side of [-2,-1,0,1,2]) {
      const angle=side*.48, length=1-.105*Math.abs(side);
      const x=-side*2.8*scale;
      const piece=relief(walnut,petal,x,y,z,.5,.45);
      piece.rotation.z=angle;
      piece.scale.set(scale,scale*length,1);
      const heartwood=relief(rubbed,petal,x-9*scale*Math.sin(angle),
        y+9*scale*Math.cos(angle),z+.83,.3,.25);
      heartwood.rotation.z=angle;
      heartwood.scale.set(.32*scale,.66*scale*length,1);
    }
    button(heart,0,y+2*scale,z+.2,11*scale,6*scale,2);
  }
  fan(245,197,1.1);
  for(const y of [191,331]) {
    board(bronze,-160,y,184,30,31,4,1.6);
    turn(brass,[[0,-23],[5,-23],[6,-20],[4,-16],[5,-14],[5,14],[4,16],[6,20],[5,23],[0,23]],
      -166,y,187,12);
    for(const dy of [-7,7]) button(brass,-152,y+dy,186,2.65,2.65,1.65);
  }
  // Ceramic cupboard knob on a stamped oval backplate.
  button(bronze,143,264,183,18,28,5);
  button(brass,143,264,186,16,25,4);
  turn(brass,[[0,0],[11,0],[14,2],[14,5],[10,8],[7,13],[9,18],[15,22],[13,25],[0,25]],
    143,264,188,18,Z);
  button(china,143,264,214,18,18,14);
  turn(brass,[[14,0],[16,1],[16,4],[13,5]],143,264,217,20,Z);

  // Open bedside shelf with turned supports. Its front lip sits below the
  // writing surface so that a book can slide out without catching.
  course(walnut,386,442,14,365,3);
  course(honey,400,455,18,379,5);
  course(rubbed,409,449,8,374,3);
  for(const x of [-188,188]) {
    board(heart,x,492,-149,44,166,52);
    for(const h of [422,564]) board(oak,x,h,152,48,26,48,4);
    turn(oak,[[0,431],[23,431],[23,438],[19,443],[14,446],[14,453],
      [19,458],[22,466],[22,474],[17,483],[12,493],[10,521],[12,533],[18,542],
      [21,546],[21,556],[0,556]],x,0,152,20);
    turn(rubbed,[[13,445],[18,446],[18,452],[14,453]],x,0,152);
    turn(walnut,[[12,526],[15,529],[15,534],[12,535]],x,0,152);
    board(heart,x,423,-5,24,25,271,4,'z');
    board(honey,x,436,-5,25,7,271,3,'z');
  }
  course(heart,571,438,18,362,5);
  course(rubbed,582,446,9,371,3);
  // Front drawer in a separate case, with worn banding.
  course(walnut,644,427,119,350,4);
  for(const s of [-1,1]) {
    board(oak,193*s,644,158,42,116,42,3);
    board(heart,s*213,644,0,8,85,267,3,'z');
    board(oak,s*216,644,0,8,71,251,3,'z');
  }
  board(gap,0,644,176,348,111,6,1.6,'x');
  board(oak,0,644,182,338,104,13,3,'x');
  board(rubbed,0,644,189,317,85,11,5,'x');
  board(honey,0,644,195,297,66,8,3,'x');
  // Drop bail and key escutcheon, both mounted to real studs.
  for(const x of [-78,78]) {
    turn(bronze,[[0,-3],[22,-3],[22,1],[19,5],[0,5]],x,650,199,20,Z);
    turn(brass,[[0,3],[18,3],[20,5],[18,7],[12,10],[9,13],[8,22],[0,22]],x,650,199,20,Z);
    button(brass,x,650,221,10.5,10.5,9);
  }
  cast(brass,[[-78,650,222],[-74,633,226],[-58,619,229],[-35,617,230],[0,619,230],
    [35,617,230],[58,619,229],[74,633,226],[78,650,222]],5.4,28,9);
  button(china,0,618,230,39,8.7,8.7);
  button(bronze,0,653,199,17,19,4);
  button(brass,0,653,202,14,17,3);
  button(gap,0,658,205,5.1,5.1,1.4);
  board(gap,0,650,205,6.2,12,2,1);
  // Ogee bed beneath a bull-nosed marble top.
  course(walnut,705,442,14,365,3);
  course(honey,718,461,17,385,5);
  course(heart,730,478,13,402,4);
  board(marble,0,748,0,492,28,415,10,'stone');
  // The low shaped gallery keeps small bedside items away from the wall.
  const crest=new THREE.Shape();
  crest.moveTo(-219,0);
  crest.lineTo(-219,34);
  crest.bezierCurveTo(-143,34,-136,52,-95,56);
  crest.bezierCurveTo(-40,61,-54,82,0,82);
  crest.bezierCurveTo(54,82,40,61,95,56);
  crest.bezierCurveTo(136,52,143,34,219,34);
  crest.lineTo(219,0);
  crest.closePath();
  relief(oak,crest,0,762,-192,15,4,'x');
  fan(788,-173,.81);
  board(heart,0,769,-171,440,13,12,4,'x');
  const end=new THREE.Shape();
  end.moveTo(-5,0);
  end.lineTo(-5,33);
  end.bezierCurveTo(42,36,41,6,119,6);
  end.lineTo(119,0);
  end.closePath();
  for(const s of [-1,1]) {
    const moulding=relief(oak,end,s*219-7,762,-178,14,3,'x');
    moulding.rotation.y=-Math.PI*.5;
    moulding.position.x+=14;
  }
  return table;
}
