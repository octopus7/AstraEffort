import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.48,.437,1];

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
  out.name='Copying press with tissue letterbook';
  const blue=metal('Oil blue stove enamel',0x245468,.40,.31);
  const deep=metal('Blue black cast iron',0x152f3c,.48,.32);
  const glint=metal('Rubbed blue edges',0x447987,.44,.29);
  const iron=metal('Dark forged steel',0x343e45,.69,.37);
  const steel=metal('Machined steel faces',0x9fadb0,.77,.26);
  const gold=metal('Antique brass',0xc58a40,.72,.31);
  const gilt=metal('Gilded pinstripes',0xe9b761,.65,.30);
  const bronze=metal('Oiled bronze',0x87502a,.62,.39);
  const russet=metal('Turned rosewood',0x783620,.16,.28);
  const chestnut=metal('Polished grip ends',0x9a502c,.22,.28);
  const oxhide=metal('Oxblood book leather',0x823324,.08,.45);
  const spine=metal('Cordovan spine',0x56261f,.11,.39);
  const buff=metal('Pressed tissue signatures',0xd0aa70,0,.9);
  const paper=metal('Letterbook leaves',0xecd8ae,0,.81);
  const edge=metal('Aged deckle edges',0xb68452,0,.86);
  const silk=metal('Scarlet bookmark ribbon',0xb93b2c,.1,.51,{side:THREE.DoubleSide});
  const sides=[-1,1];
  function ring(m,x,y,z,r,t,n=40){
    add(new THREE.TorusGeometry(r,t,7,n),m,x,y,z,pi/2);
  }
  function bolt(x,y,z,r){
    link(iron,[x,y-1,z],[x,y+2,z],r*1.34,16);
    link(gold,[x,y+1,z],[x,y+7,z],r,6);
    link(steel,[x,y+7,z],[x,y+8,z],r*.54,10);
    box(iron,x,y+8.15,z,r*.8,1,1.4,0,0,.44);
  }
  // Sand-cast bed on four broad corner pads with a rebated metal platen.
  for (const s of sides)for(const t of sides){
    const x=190*s,z=129*t;
    turn(deep,x,0,z,[[0,0],[29,0],[31,3],[31,7],[28,11],[26,19],[0,19]],24);
    ring(glint,x,8,z,29.6,1.8,24);
  }
  box(deep,0,14,0,439,16,311,7.5);
  box(gold,0,22,0,435,3.6,308,1.65);
  box(blue,0,30,0,427,17,301,8);
  box(glint,0,37,0,421,5,296,2.2);
  box(deep,0,40,0,329,9,271,4.1);
  box(steel,0,45,0,324,6,266,2.8);
  for(const s of sides)for(const t of sides)bolt(190*s,39,120*t,10);
  for(const t of sides){
    box(gilt,0,30,t*150.4,374,2,1.5);
    for(const s of sides)link(gold,[s*192,30,t*149],[s*192,30,t*152],3.3,12);
  }

  // Leather-bound, dampened tissue copybook on the lower bed.
  for(const y of [51,88]){
    box(oxhide,0,y,12,282,6,246,2.7);
    box(gilt,0,y+.2,135,245,.8,.6);
    for(const s of sides)for(const t of sides){
      box(gold,s*131,y,12+114*t,21,6.7,19,2);
      link(bronze,[s*132,y-3.6,12+t*116],[s*132,y+3.7,12+t*116],2.3);
    }
  }
  box(buff,2,69,12,269,31,237,3.8);
  for(let i=0;i<12;i++){
    box(i%3?paper:buff,2.4,55+i*2.54,12+Math.sin(i*5.1)*.65,269+Math.cos(i*3.3)*1.6,2.35,239+Math.cos(i*1.5)*1.4);
  }
  for(let i=0;i<5;i++)box(edge,2,58+i*5.15,132,264,.55,.6);
  box(spine,-135,69,12,22,42,245,10);
  for(const z of [-91,-57,72,108]){
    box(oxhide,-136,69,z,24,44,9,4);
    box(gold,-148,69,z,1.1,35,1.5);
  }
  for(const t of sides){
    box(spine,-120,t*21+69,12,10,2.2,232,1);
    box(gilt,-113,t*21+69,12,1.2,2.5,225,.5);
  }
  const ribbon=new THREE.PlaneGeometry(13,1,1,5),rp=ribbon.attributes.position;
  const folds=[[73,116],[73,134],[70,141],[58,149],[47,155],[36,163]];
  for(let i=0;i<rp.count;i++){
    const j=Math.floor(i/2),[y,z]=folds[j];rp.setXYZ(i,77+rp.getX(i)-j*.93,y+(i===11?4:0),z);
  }
  ribbon.computeVertexNormals();add(ribbon,silk);

  // Parallel guide posts carry the crown. The split slide bearings attach to the upper platen.
  for(const s of sides){
    const x=s*184;
    turn(blue,x,0,0,[[0,38],[28,38],[29,41],[28,46],[24,49],[21,52],[20,58],[20,65],[22,67],[22,70],[19,73],[0,73]],32);
    turn(steel,x,0,0,[[0,64],[15.5,64],[15.5,198],[0,198]],28);
    ring(gold,x,52,0,21,2.3,28);
    ring(gilt,x,69,0,21.5,1.4,28);
    turn(deep,x,0,0,[[0,167],[20,167],[22,170],[22,178],[26,185],[28,191],[29,198],[0,198]],28);
    ring(gold,x,172,0,22,1.8,28);
    turn(blue,x,0,0,[[0,101],[18,101],[21,104],[21,126],[19,129],[0,129]],28);
    ring(gold,x,105,0,20.7,1.4,28);ring(glint,x,125,0,21,1.45,28);
    box(blue,s*162,114,0,54,21,34,5);
    link(bronze,[x,115,20],[x,115,24],7,16);
    link(gilt,[x,115,23],[x,115,28],5.2,6);
    bolt(x,231,0,12);
  }
  box(steel,0,102,0,312,8,247,3.7);
  box(deep,0,110,0,320,12,255,5);
  box(glint,0,116,0,314,5,250,2.4);
  box(blue,0,121,0,304,9,241,4);
  for(const t of sides)box(gilt,0,110,t*127.3,288,2.2,1);
  // Swept radial ribs distribute screw thrust across the iron platen.
  const gusset=new THREE.Shape();
  gusset.moveTo(21,125);gusset.lineTo(21,150);
  gusset.bezierCurveTo(59,142,61,134,139,127);
  gusset.lineTo(139,125);gusset.closePath();
  for(const a of [0,.61,pi-.61,pi,pi+.61,-.61]){
    const rib=new THREE.ExtrudeGeometry(gusset,{depth:8,curveSegments:10,bevelSize:2,bevelThickness:2,bevelSegments:2});
    rib.translate(0,0,-4);add(rib,blue,0,0,0,0,a);
  }
  turn(deep,0,0,0,[[0,124],[60,124],[61,127],[59,130],[42,135],[37,143],[35,148],[0,148]],36);
  turn(gold,0,0,0,[[0,144],[36,144],[38,147],[38,151],[33,155],[27,156],[26,161],[0,161]],32);
  ring(bronze,0,150,0,37,1.4);
  turn(steel,0,0,0,[[0,156],[23,156],[25,161],[23,166],[19,169],[0,169]],28);

  // One continuous square-cut helical thread round the wrought steel screw.
  const revolutions=18,pitch=11.5,steps=28*revolutions;
  link(iron,[0,160,0],[0,375,0],17.8,32);
  const thread=new THREE.PlaneGeometry(1,1,steps,3),p=thread.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=i%(steps+1),v=Math.floor(i/(steps+1)),angle=2*pi*u/28;
    const r=[17.45,22.5,22.5,17.45][v];
    p.setXYZ(i,r*Math.sin(angle),164+pitch*u/28+[7.4,5.8,1.65,0][v],r*Math.cos(angle));
  }
  thread.computeVertexNormals();add(thread,steel);

  // The arched yoke is cast in one piece, with a recessed rib bordered by gold pinstriping.
  const arch=new THREE.Shape();
  arch.moveTo(-210,193);arch.lineTo(-210,206);
  arch.bezierCurveTo(-210,230,-196,230,-175,233);
  arch.bezierCurveTo(-119,239,-101,299,0,299);
  arch.bezierCurveTo(101,299,119,239,175,233);
  arch.bezierCurveTo(196,230,210,230,210,206);
  arch.lineTo(210,193);arch.lineTo(160,193);
  arch.bezierCurveTo(108,195,93,239,0,239);
  arch.bezierCurveTo(-93,239,-108,195,-160,193);
  arch.closePath();
  const archGeo=new THREE.ExtrudeGeometry(arch,{depth:41,curveSegments:14,bevelSegments:3,bevelThickness:4,bevelSize:4});
  add(archGeo,blue,0,0,-20.5);
  for(const t of sides){
    const z=24.6*t;
    for(const s of sides){
      const path=[[0,270],[49,265],[93,248],[134,224],[161,214],[180,213]];
      bend(deep,path.map(([x,y])=>[s*x,y,z]),8.6,24,8);
      bend(glint,path.map(([x,y])=>[s*x,y,z+t*4.5]),5.55,24,8);
      for(const dir of sides){
        bend(gilt,path.map(([x,y])=>[s*x,y+dir*(x<112?16:11),z]),1.3,22);
      }
      link(deep,[s*184,213,t*23],[s*184,213,t*29],15,24);
      link(gold,[s*184,213,t*28],[s*184,213,t*32],11.7,22);
      link(bronze,[s*184,213,t*31],[s*184,213,t*34],7.4,6);
    }
  }
  // Replaceable threaded brass nut and twin oil holes in the cap.
  turn(deep,0,0,0,[[0,229],[34,229],[38,232],[38,239],[36,245],[36,292],[39,296],[40,303],[37,308],[0,308]],40);
  turn(gold,0,0,0,[[0,225],[31,225],[33,228],[33,234],[30,237],[0,237]],36);
  ring(gold,0,241,0,36.7,2.4);ring(gold,0,294,0,37.3,2.7);
  turn(bronze,0,0,0,[[0,305],[36,305],[38,309],[34,313],[0,313]],32);
  turn(gold,0,0,0,[[0,312],[35,312],[35,322],[30,325],[0,325]],8,0,pi/8);
  ring(gilt,0,325,0,26,2.5);
  for(const t of sides){
    link(bronze,[0,268,t*34],[0,268,t*39],13,24);
    link(gold,[0,268,t*38],[0,268,t*43],9,8);
    link(iron,[0,268,t*42],[0,268,t*44],4.8,12);
  }
  // The flywheel is hand-fed on two opposed wooden grips.
  const wh=380,radius=149;
  turn(deep,0,0,0,[[0,354],[26,354],[30,357],[31,367],[37,370],[38,384],[35,395],[29,401],[0,401]],36);
  ring(gold,0,361,0,29,2);ring(gold,0,398,0,31,2.8);
  turn(gold,0,0,0,[[0,399],[23,399],[24,403],[20,406],[0,406]],24);
  link(iron,[0,405,0],[0,413,0],14,6);
  link(steel,[0,413,0],[0,416,0],9,12);
  ring(deep,0,wh,0,radius,13,80);
  ring(glint,0,wh+10.9,0,radius,3.3,80);
  ring(gilt,0,wh-1,0,radius+12.4,1.48,80);
  for(let i=0;i<6;i++){
    const a=pi/2-.19+i*pi/3;
    const ray=(r,d=0,y=wh)=>[r*Math.sin(a+d),y,r*Math.cos(a+d)];
    const path=[ray(20,-.32,wh-2),ray(53,-.27),ray(92,-.12),ray(119,-.03),ray(radius)];
    bend(blue,path,9,17,9);
    bend(gold,path.map(([x,y,z])=>[x,y+8.3,z]),1.4,17,6);
    link(deep,ray(133),ray(150),11,16);
    if(i%3!==0)continue;
    const [x,y,z]=ray(radius);
    turn(gold,x,0,z,[[0,362],[14,362],[17,365],[17,394],[14,398],[10,398],[0,398]],24);
    ring(bronze,x,394,z,16,1.5,24);
    turn(steel,x,0,z,[[0,398],[8,398],[7,411],[0,411]],16);
    turn(russet,x,0,z,[[0,405],[11,405],[14,408],[14,413],[11,418],[10.5,426],[12.6,436],[15.2,444],[16,450],[14.7,455],[12,459],[8,461],[0,461]],26);
    ring(chestnut,x,414,z,13.6,1.2,24);
    ring(gilt,x,408,z,13.75,1.3,24);
    ring(chestnut,x,448,z,15.8,1,24);
    link(gold,[x,460,z],[x,464,z],7.3,16);
    box(iron,x,464,z,9,1.1,1.5,0,0,.5);
  }
  return finish();
}
