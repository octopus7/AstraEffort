import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.43,.6,1];

export function createProp() {
  // Machine-shop dimensions below are in millimetres. Batch the finished castings by finish.
  const out = new THREE.Group(), byFinish = new Map();
  const pi = Math.PI, V = (x,y,z)=>new THREE.Vector3(x,y,z), Y = V(0,1,0);
  const metal = (name,color,metalness=.55,roughness=.36,props={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...props});
  function add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index) g=g.toNonIndexed();
    if(rx.isQuaternion) g.applyQuaternion(rx);
    else if(rx||ry||rz) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    if(!byFinish.has(m)) byFinish.set(m,[]);
    byFinish.get(m).push(g);
  }
  function finish(){
    for(const [m,all] of byFinish){
      const batch=mergeGeometries(all);
      batch.scale(.001,.001,.001);
      const obj=new THREE.Mesh(batch,m); obj.name=m.name;
      out.add(obj);
    }
    return out;
  }
  function box(m,x,y,z,w,h,d,r=0,...rot){
    add(r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d),m,x,y,z,...rot);
  }
  function turn(m,x,y,z,profile,n=24,...rot){
    add(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),m,x,y,z,...rot);
  }
  function link(m,a,b,r,n=10,rect=0){
    const p=V(...a), v=V(...b).sub(p), len=v.length(); p.addScaledVector(v,.5);
    add(rect ? new THREE.BoxGeometry(r,len,rect) : new THREE.CylinderGeometry(r,r,len,n),
        m,p.x,p.y,p.z,new THREE.Quaternion().setFromUnitVectors(Y,v.normalize()));
  }
  function bend(m,path,r,segments=16,sides=7){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(a=>V(...a))),segments,r,sides,false),m);
  }
  function canvas(w,h,draw){
    const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'));
    const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4; return tex;
  }
  out.name='Front-strike four-bank typewriter';
  const green=metal('Fired bottle-green enamel',0x174943,.38,.28);
  const dark=metal('Black japanned iron',0x16272b,.38,.32);
  const lip=metal('Worn enamel ridges',0x377064,.34,.33);
  const rubber=metal('Hard rubber',0x211f22,.02,.64);
  const brass=metal('Aged carriage brass',0xbe813c,.72,.32);
  const gild=metal('Brushed gold fillets',0xe4ae5a,.67,.26);
  const nickel=metal('Nickel alloy',0xcac5b4,.82,.25);
  const steel=metal('Blued steel levers',0x53616a,.76,.31);
  const ribbon=metal('Crimson ribbon silk',0xa3312a,.07,.62);
  const red=metal('Oxblood shift keys',0x8f3025,.26,.32);
  const oak=metal('Polished walnut',0x77371d,.14,.34);
  const parchment=metal('Bond paper reverse',0xead7ac,0,.9);
  const sides=[-1,1];

  // Splayed rubber feet with stepped sockets. The lower rail surrounds an open key bed.
  for(const s of sides) for(const t of sides){
    const x=s*115,z=t*112;
    turn(rubber,x,0,z,[[0,0],[15,0],[17,2],[16,9],[14,12],[0,12]],18);
    link(brass,[x,9,z],[x,14,z],16,18);
  }
  box(dark,0,17,2,282,14,280,6);
  box(brass,0,24,2,286,3,284,1.4);
  box(green,0,30,2,290,11,288,5);
  box(dark,0,35,65,266,6,153,2);
  box(green,0,38,141,284,10,12,4);
  box(gild,0,40,146.9,263,1.8,1);
  box(dark,0,90,-80,257,110,107,4);
  box(green,0,82,-130,268,96,15,6);
  box(green,0,138,-81,287,14,121,5);
  box(lip,0,144,-83,285,3,115,1.4);

  // Swept side cheeks. Pierced inspection windows give a view onto the gear train.
  const cheek=new THREE.Shape();
  cheek.moveTo(-140,34); cheek.lineTo(-140,40);
  cheek.bezierCurveTo(-133,58,-42,75,-25,105);
  cheek.bezierCurveTo(-13,126,-21,140,6,140);
  cheek.lineTo(125,140); cheek.quadraticCurveTo(138,140,138,126);
  cheek.lineTo(138,34); cheek.closePath();
  const win=new THREE.Path();
  win.moveTo(32,54); win.lineTo(103,54); win.quadraticCurveTo(118,54,118,69);
  win.lineTo(118,105); win.quadraticCurveTo(118,120,103,120);
  win.lineTo(28,120); win.quadraticCurveTo(11,120,11,102);
  win.lineTo(11,75); win.quadraticCurveTo(11,54,32,54); cheek.holes.push(win);
  for(const s of sides){
    add(new THREE.ExtrudeGeometry(cheek,{depth:9,curveSegments:7,bevelSegments:2,bevelSize:2,bevelThickness:2}),
        green,136*s-4.5,0,0,0,pi/2);
    bend(brass,[[142.8*s,43,131],[142.8*s,65,83],[142.8*s,90,33],[142.8*s,127,4],[142.8*s,132,-35],[142.8*s,131,-122],[142.8*s,108,-130],[142.8*s,43,-130]],1.25,30);
    for (let i=0;i<3;i++) {
      const y=69+17*i;
      link(steel,[131*s,y,-125],[131*s,y,-6],3);
    }
    for(const [z,y,r] of [[-83,86,24],[-39,87,17]]){
      link(steel,[s*128,y,z],[s*135,y,z],r,20);
      link(dark,[s*135,y,z],[s*136,y,z],r-4,20);
      link(brass,[s*136,y,z],[s*139,y,z],6,14);
      for(let i=0;i<3;i++) box(brass,s*136,y,z,2,3,2*r-5,0,i*pi/3);
    }
    for(const z of [-126,-3,101]) link(gild,[s*142,44,z],[s*145,44,z],3.5);
    box(green,111*s,86,-13,48,99,24,6);
    for(let i=0;i<3;i++) box(brass,110*s,111-i*6,0,30-i*7,2,1);
  }
  // Back access cover, catch and parallel vent slots.
  box(dark,0,87,-138,226,69,4,1.8);
  box(green,0,87,-140,221,64,4,1.8);
  for(let i=-5;i<=5;i++) box(dark,16*i,88,-142,6,38,2,.9);
  for (const s of sides) for(const y of [63,111]) link(brass,[s*101,y,-142],[s*101,y,-145],3);

  // Key legends share one ivory-and-red celluloid sheet.
  const keys=['234567890-/','QWERTYUIOP:','ASDFGHJKL;\'','⇧ZXCVBNM,.⇧'];
  const caps=metal('Celluloid key legends',0xffffff,.05,.44,{map:canvas(1024,512,ctx=>{
    keys.forEach((row,j)=>[...row].forEach((c,i)=>{
      const shift=c==='⇧',x=80*i+40,y=j*120+60;
      ctx.fillStyle=shift?'#a93526':(i+3*j)%4?'#ffedbd':'#ead19d';
      ctx.fillRect(x-40,y-40,80,80);
      ctx.fillStyle=shift?'#fff1cb':'#182121';ctx.font='bold 50px Georgia,serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(c,x,y+4);
    }));
  })});
  keys.forEach((row,j)=>{
    const z=27+j*25.5,y=101-j*13.8;
    link(steel,[-132,y-20,z],[132,y-20,z],2);
    [...row].forEach((c,i)=>{
      const x=(i-5)*22.7+[-4,1,5,-2][j],shift=c==='⇧';
      link(steel,[x,37,z-49],[x,y-12,z],4,0,5);
      link(brass,[x,y-19,z],[x,y-3,z],3.3);
      turn(shift?red:brass,x,y,z,[[0,-8],[7,-8],[10,-4],[10,-1],[9,0],[0,0]],16);
      turn(nickel,x,y,z,[[10.2,-3.5],[10.2,-1],[9.4,.45],[8.3,.45]],16);
      const disk=new THREE.CircleGeometry(8.45,16),uv=disk.attributes.uv;
      for(let k=0;k<uv.count;k++) uv.setXY(k,(i*80+4+uv.getX(k)*72)/1024,1-(j*120+96-uv.getY(k)*72)/512);
      add(disk,caps,x,y+.22,z,-pi/2);
    });
  });
  for (const s of sides) {
    link(nickel,[s*73,35,111],[s*73,51,128],7,0,5);
    box(brass,s*81,49,128,7,10,13,2);
  }
  box(oak,0,52,128,160,11,16,5);
  box(brass,0,51,135.8,145,1.2,1.1);

  // Each typebar pivots about the outer arc of the segment. A twin type slug sits on its free end.
  const radial=(a,r,d=0)=>[r*Math.sin(a),179-r*.91*Math.cos(a)+d,-44+r*.57*Math.cos(a)+d];
  for(const [r,thick,m] of [[97,4.8,dark],[94,2.7,brass],[89,2.1,gild],[40,3,steel]]){
    bend(m,Array.from({length:17},(_,i)=>radial((i-8)*.142,r)),thick,36);
  }
  for(let i=-20;i<=20;i++){
    const a=i*.055;
    link(i%4===0?nickel:steel,radial(a,87),radial(a,37),2.35,0,4);
    link(brass,radial(a,94,3),radial(a,89,3),2.4,0,2);
    link(i%3?nickel:brass,radial(a,44,2),radial(a,36,2),1.65,0,4.3);
  }
  // Bichrome ribbon and the two pierced metal spool flanges.
  for(const s of sides){
    const x=s*111,z=-37;
    link(dark,[x,144,z],[x,148,z],28,30);
    link(ribbon,[x,148,z],[x,157,z],24,32);
    link(rubber,[x,155,z],[x,164,z],24.5,32);
    turn(brass,x,0,z,[[5,162],[28,162],[28,164],[26.5,165],[5,165]],36);
    for(let i=0;i<6;i++){
      const a=pi*i/3;
      link(dark,[x+17*Math.cos(a),164.9,z+17*Math.sin(a)],[x+17*Math.cos(a),165.4,z+17*Math.sin(a)],6.1,12);
    }
    turn(gild,x,0,z,[[0,164],[9,164],[8,168],[5,170],[0,170]],18);
    box(steel,x,170,z,7,1.1,1.5);
    for(let j=0;j<2;j++){
      link(j?rubber:ribbon,[x,151+j*6,z+23],[s*39,166+j*6,-64],6,0,1.2);
      link(j?rubber:ribbon,[s*39,166+j*6,-64],[s*8,173+j*6,-72],6,0,1.2);
    }
    link(nickel,[s*37,144,-63],[s*37,180,-63],2.2);
    link(brass,[s*8,151,-70],[s*8,183,-70],2.6);
  }
  box(ribbon,0,174,-71,16,7,2);
  box(rubber,0,180,-71,16,6,2);

  // Traveling carriage, toothed stops and a knurled platen wheel on each end.
  link(nickel,[-165,150,-116],[165,150,-116],5,16);
  link(steel,[-173,150,-90],[173,150,-90],5,16);
  box(dark,0,155,-101,314,10,73,4);
  box(green,0,158,-66,317,12,12,3);
  box(gild,0,159,-59.6,307,8,1);
  for(let i=-36;i<=36;i++) box(dark,i*4,162-(i%4?1.6:3),-58.8,.74,i%4?3:6,1);
  link(rubber,[-148,183,-103],[148,183,-103],23,40);
  link(nickel,[-188,183,-103],[188,183,-103],6,16);
  for(const s of sides){
    box(green,s*151,178,-100,12,48,57,5);
    link(brass,[s*156,183,-103],[s*163,183,-103],17,22);
    turn(dark,181*s,183,-103,[[0,-11],[15,-11],[18,-9],[18,9],[15,11],[0,11]],28,0,0,-s*pi/2);
    for(let i=0;i<20;i++)box(steel,s*181,183+18*Math.cos(i*pi/10),-103+18*Math.sin(i*pi/10),15,1.3,2,0,i*pi/10);
    link(brass,[s*192,183,-103],[s*194,183,-103],10,20);
    link(nickel,[s*194,183,-103],[s*196,183,-103],4);
    box(brass,s*85,159,-59,9,14,6,1.6);
    link(brass,[s*145,186,-87],[s*145,199,-73],3.4);
  }
  link(nickel,[-148,199,-73],[148,199,-73],2.4,12);
  for(const x of [-78,61]){
    link(rubber,[x-10,199,-73],[x+10,199,-73],6.6,18);
    link(gild,[x-2,199,-73],[x+2,199,-73],6.9,16);
  }
  box(green,0,201,-132,226,50,5,2,-.3);
  box(brass,0,224,-139,222,5,6,2,-.3);
  bend(nickel,[[-152,194,-87],[-157,210,-78],[-176,213,-57],[-206,212,-19]],4.1,12,10);
  box(oak,-207,213,-14,20,12,43,5,0,-.52);
  link(gild,[-200,212,-33],[-204,212,-27],7.4,12);

  // A lightly curled, half-typed dispatch. The reverse is warm unprinted bond paper.
  const page=metal('Carbon ink on buff bond',0xdacdb2,0,.84,{map:canvas(1024,768,ctx=>{
    ctx.fillStyle='#eddfc8';ctx.fillRect(0,0,1024,768);
    ctx.fillStyle='#b87250';ctx.fillRect(100,142,824,3);ctx.fillRect(100,150,824,1);
    ctx.fillStyle='#171e21';ctx.font='bold 26px "Courier New",monospace';
    const lines=['PORT OF CALL                                1905','',
      '    32 cases of brass fittings','    16 bundles of oiled canvas','     8 crates of instruments','',
      '    Received in good order.','    For delivery by rail'];
    lines.forEach((line,i)=>ctx.fillText(line,100,124+i*46));
    for(let i=0;i<800;i++){
      ctx.fillStyle='rgba(96,60,25,.05)';ctx.fillRect((i*353)%1024,(i*i*37)%768,3,1);
    }
  })});
  const sheet=new THREE.PlaneGeometry(207,128,22,18),p=sheet.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),v=p.getY(i)+64;
    const z=v<20?-78.5-.017*(20-v)**2:-78.5-.355*(v-20)+4*Math.sin(x*.045)*(v/128)**3;
    p.setXYZ(i,x-4,165+v+.012*x,z);
  }
  sheet.computeVertexNormals();add(sheet,page);
  parchment.side=THREE.BackSide;add(sheet.clone(),parchment,0,0,-.25);

  return finish();
}
