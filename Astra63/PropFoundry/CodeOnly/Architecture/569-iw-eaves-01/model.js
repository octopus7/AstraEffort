import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m ridge bay, repeated on X at the flush cuts x=+/-2. Slopes fall 30 degrees
// toward +/-Z. Y=0 is the intersection of the two roof planes. For a pair of
// 4 m runs place this origin 2.309401 m above eaves, directly over the ridge.
export const view=[1.46,.92,1];

export function createProp(){
  const ridge=new THREE.Group(), bins=new Map(), pi=Math.PI;
  ridge.name='Saddle ridge with double-lapped Welsh slate';
  let seed=56907;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function material(name,color,roughness=.82,metalness=.06,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  // Natural cleavage planes, pale mineral flecks and rain-washed edges.
  const paper=document.createElement('canvas');paper.width=paper.height=1024;
  const ctx=paper.getContext('2d');
  ctx.fillStyle='#e6e6e6';ctx.fillRect(0,0,1024,1024);
  for(let i=0;i<1650;i++){
    const x=rnd()*1150-106,y=rnd()*1024,size=7+rnd()*133;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+.4*size,y+1+rnd()*9);ctx.lineTo(x+.7*size,y+2+rnd()*9);ctx.lineTo(x+size,y+5);
    ctx.lineTo(x+.4*size,y+rnd()*2);ctx.closePath();
    ctx.fillStyle=rnd()>.32?'#48606b0e':'#fff6e633';ctx.fill();
  }
  for(let i=0;i<17000;i++){
    ctx.fillStyle=i%3?'#ffffff52':'#45484723';
    ctx.fillRect(1024*rnd(),1024*rnd(),rnd()*3.2,rnd()*2.1);
  }
  for(let i=0;i<190;i++){
    const x=1024*rnd(),y=1024*rnd();
    for(let j=0;j<30;j++){
      ctx.fillStyle=rnd()<.5?'#ae985c34':'#f8e7be45';
      ctx.fillRect(x+rnd()*11,y+rnd()*9,1+rnd()*4,1+rnd()*3);
    }
  }
  const cleft=new THREE.CanvasTexture(paper);
  cleft.wrapS=cleft.wrapT=THREE.RepeatWrapping;cleft.colorSpace=THREE.SRGBColorSpace;cleft.anisotropy=4;
  const slate=[
    material('Blue Welsh slate',0x536985,.8,.05,cleft),
    material('Mist-grey slate',0x658096,.79,.06,cleft),
    material('Plum slate',0x5e6880,.8,.04,cleft),
    material('Sea-green slate',0x507079,.83,.05,cleft),
    material('Rain-dark slate',0x495f73,.76,.05,cleft)
  ];
  const bed=material('Graphite underslating',0x35424a),
        oak=material('Oiled oak ridge board',0x895334),
        end=material('Quarter-sawn roof battens',0xa2744b),
        roll=material('Dressed lead ridge cover',0x697e85,.53,.57,cleft),
        edge=material('Rubbed lead welts',0x839396,.41,.61),
        cleat=material('Weathered copper cleats',0x976046,.5,.59),
        pin=material('Peened copper rivets',0xcd9257,.41,.61),
        verdigris=material('Oxidised joint packing',0x42716b,.57,.43);
  function add(g,m){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g);
  }
  // Sweep a watertight transverse section down the line of the ridge.
  function extrude(points,start,stop,m){
    const face=new THREE.Shape(points.map(([z,y])=>new THREE.Vector2(-z,y)));
    const g=new THREE.ExtrudeGeometry(face,{depth:stop-start,bevelEnabled:false});
    g.rotateY(pi/2).translate(start,0,0);
    const {position,uv,normal}=g.attributes;
    for(let j=0;j<position.count;j++){
      const u=Math.abs(normal.getX(j))>.75?position.getZ(j):position.getX(j);
      uv.setXY(j,u,position.getZ(j)+position.getY(j)*.35);
    }
    add(g,m);
  }
  // In roof space x follows the bay, -y is measured down the pitch, +z is out.
  function pitch(g,m,direction){
    g.rotateX(-pi/3);
    if(direction<0)g.rotateY(pi);
    add(g,m);
  }
  function sheet(x0,x1,top,bottom,n,thickness,m,side){
    const g=new THREE.BoxGeometry(x1-x0,bottom-top,thickness);
    g.translate((x1+x0)/2,-(top+bottom)/2,n+thickness/2);
    pitch(g,m,side);
  }
  function nail(x,d,n,side){
    const g=new THREE.CylinderGeometry(.0115,.015,.008,9);
    g.rotateX(pi/2).translate(x,-d,n+.003);
    pitch(g,pin,side);
  }
  function splitShingle(x0,x1,top,bottom,n,h,side){
    const L=x0+.004,R=x1-.004,chip=.007+.015*rnd();
    const b=bottom-.012*rnd(),r=.004,W=R-L;
    const shape=new THREE.Shape([
      [L,-top],[R,-top],[R,-b+.037],[R-chip,-b+.008],
      [R-.21*W,-b+.002],[R-.26*W,-b+.007],[R-.39*W,-b],
      [L+.21*W,-b-.003],[L+.11*W,-b+.001],[L,-b+.019]
    ].map(v=>new THREE.Vector2(...v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:h-2*r,bevelSize:r*.78,bevelThickness:r,bevelSegments:1});
    g.translate(0,0,n+r);
    const {position:p,uv}=g.attributes,u=rnd(),v=rnd();
    for(let j=0;j<p.count;j++){
      uv.setXY(j,p.getX(j)*.78+u,p.getY(j)*.86+v);
    }
    pitch(g,slate[Math.floor(rnd()*slate.length)],side);
  }
  extrude([[-.068,-.203],[.068,-.203],[.076,-.195],[.076,-.042],[0,.001],[-.076,-.042],[-.076,-.195]],-2,2,oak);
  for(const side of [-1,1]){
    sheet(-2,2,.034,.56,-.013,.024,bed,side);
    for(const t of [.125,.492])sheet(-2,2,t,t+.066,-.052,.041,end,side);
    sheet(-2,2,.044,.359,.011,.021,bed,side);
    // The tails of the first course are the drip edges. Offset joints above
    // ensure there is never a straight path for rain through both courses.
    for(let i=0;i<=12;i++){
      const left=Math.max(-2,-2+(i-.5)/3),right=Math.min(2,-2+(i+.5)/3);
      splitShingle(left,right,.204,.65,.012,.027,side);
    }
    for(let i=0;i<12;i++){
      const x=-2+i/3;
      splitShingle(x,x+1/3,.027,.461,.04,.028,side);
      const mid=x+1/6;
      sheet(mid-.013,mid+.013,.387,.458,.067,.008,verdigris,side);
      sheet(mid-.012,mid+.012,.45,.462,.046,.026,cleat,side);
      nail(mid,.401,.075,side);
    }
    for(let i=0;i<8;i++){
      const x=-2+i*.5;
      splitShingle(x,x+.5,.009,.283,.068,.036,side);
    }
  }
  // The welted lead skin arches above a fillet. Copper saddles bridge every
  // other lap and turn down around the arris of the head slates.
  extrude([[-.12,.045],[.12,.045],[.061,.132],[0,.163],[-.061,.132]],-2,2,bed);
  function crown(outer,lift,width,start,stop,m){
    const half=[[width,.139-width/Math.sqrt(3)+lift],[width,.148-width/Math.sqrt(3)+lift],[outer,.118+lift]];
    for(let i=1;i<=7;i++){
      const a=i*pi/14;
      half.push([outer*Math.cos(a),.118+lift+outer*Math.sin(a)]);
    }
    const loop=[...half,...half.slice(0,-1).reverse().map(([z,y])=>[-z,y]),[-outer+.006,.107+lift]];
    for(let i=0;i<=14;i++){
      const a=pi-i*pi/14;
      loop.push([(outer-.008)*Math.cos(a),.117+lift+(outer-.008)*Math.sin(a)]);
    }
    loop.push([outer-.006,.107+lift]);
    extrude(loop,start,stop,m);
  }
  for(let i=0;i<8;i++){
    const x=-2+i*.5;
    crown(.076,0,.174,x,x+.5,roll);
    if(i===0)continue;
    crown(.083,.009,.18,x-.018,x+.018,edge);
  }
  for(let i=0;i<4;i++){
    const x=-1.75+i;
    crown(.086,.006,.246,x-.022,x+.022,cleat);
    for(const side of [-1,1]){
      sheet(side*x-.022,side*x+.022,.18,.25,.115,.009,cleat,side);
      nail(side*x,.219,.124,side);
    }
  }
  for(const [m,batch] of bins){
    const part=new THREE.Mesh(mergeGeometries(batch),m);
    part.name=m.name;ridge.add(part);
  }
  return ridge;
}
