import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[1.64,.45,1];

// Hand-cranked 35 mm travelling cinematograph. Both spool cheeks are pierced
// sheet metal. The film, belts and gate are stationary, threaded for projection.
export function createProp(){
  const model=new THREE.Group(), pieces=new Map(), pi=Math.PI, tau=2*pi;
  function finish(name,color,roughness=.42,metalness=.5){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const enamel=finish('Oxide red stove enamel',0x983e2b,.37,.3),
    red=finish('Vermilion casing beads',0xc25b37,.35,.27),
    blue=finish('Blue black cast iron',0x283942,.44,.54),
    cast=finish('Worn cast iron edges',0x41545b,.39,.54),
    black=finish('Black japan',0x152326,.38,.42),
    slate=finish('Blued steel spool flanges',0x677e88,.35,.65),
    steel=finish('Burnished cool steel',0xb4c3be,.28,.79),
    brass=finish('Satin gold brass',0xd89940,.33,.76),
    polish=finish('Polished brass',0xf2c26a,.25,.76),
    old=finish('Tarnished brass',0x966234,.44,.66),
    leather=finish('Waxed leather drive belt',0x5f3526,.58,0),
    stock=finish('Wound celluloid film',0x38292b,.32,.17),
    winding=finish('Thin brown celluloid edges',0x7d5135,.37,.23),
    wood=finish('Turned rosewood grips',0x643021,.35,0),
    lightWood=finish('Shellacked mahogany',0x9e4e29,.4,0),
    optical=finish('Projecting lens bevel',0x2f8190,.15,.53),
    lens=finish('Heavy flint glass',0x143751,.12,.48),
    shine=finish('Glints on convex glass',0x98cdd0,.19,.25);
  function add(g,m,x=0,y=0,z=0,a=0,b=0,c=0){
    if(a)g.rotateX(a);if(b)g.rotateY(b);if(c)g.rotateZ(c);
    g.translate(x,y,z);
    if(!pieces.has(m))pieces.set(m,[]);
    pieces.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=1.5,a=0,b=0,c=0){
    const geo=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    add(geo,m,x,y,z,a,b,c);
  }
  function cyl(m,x,y,z,r,d,axis='x',segments=20){
    add(new THREE.CylinderGeometry(r,r,d,segments),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0);
  }
  function turned(m,x,y,z,profile,axis='x',segments=32,start=0,arc=tau){
    const lathe=new THREE.LatheGeometry(profile.map(([r,t])=>new THREE.Vector2(r,t)),segments,start,arc);
    add(lathe,m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0);
  }
  function plate(m,x,y,z,p,d,b=0,n=4){
    const g=new THREE.ExtrudeGeometry(p,{depth:d-2*b,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:n});
    g.translate(0,0,-d/2+b);add(g,m,x,y,z,0,pi/2);
  }
  function screw(x,y,z,s=1,r=4){
    cyl(old,x,y,z,r+1,2,'x',12);
    cyl(polish,x+s*1.5,y,z,r,2.5,'x',12);
    box(black,x+s*2.8,y,z,.3,r*1.45,1,0,.63);
  }
  function link(m,x,y,z,y1,z1,w,d,r=1.5){
    box(m,x,(y+y1)/2,(z+z1)/2,d,Math.hypot(y1-y,z1-z),w,r,Math.atan2(z1-z,y1-y));
  }
  // Bed casting, brass levelling screws and the lamp's travelling carriage.
  for(const x of [-91,91])for(const z of [-250,178]){
    cyl(black,x,5,z,23,10,'y');
    cyl(old,x,11,z,20,6,'y');
    cyl(brass,x,18,z,12,11,'y',12);
  }
  box(blue,0,30,-36,241,20,502,7);
  box(cast,0,41,-36,232,10,494,3);
  box(old,0,47,-36,229,5,489,2);
  box(blue,0,53,-36,215,12,478,4);
  for(const s of [-1,1]){
    box(cast,82*s,65,-151,29,16,245,3);
    box(brass,82*s,73,-151,22,4,244,1);
    box(steel,s*91,60,87,10,7,205,1.7);
    for(const z of [-241,-87,53,173])cyl(old,s*102,59,z,7.5,5,'y',6);
  }
  // Hinged lamp housing with heat shields and rolled louvres.
  box(black,0,87,-156,213,28,229,5.5);
  box(enamel,0,203,-156,206,209,220,9);
  box(red,0,103,-156,212,9,227,3.5);
  box(brass,0,110,-156,210,4,225,1.5);
  box(blue,0,306,-156,216,19,231,6);
  box(old,0,316,-156,207,5,220,2);
  box(cast,0,323,-156,179,12,193,4);
  box(black,0,341,-156,135,25,135,5);
  box(blue,0,354,-156,156,10,154,4);
  box(cast,0,360,-156,140,7,139,3);
  for(const s of [-1,1]){
    for(let i=-3;i<=3;i++)box(cast,s*69,340,-156+i*17,6,19,7,0);
    box(blue,104*s,206,-156,6,159,191,2.5);
    box(red,108*s,206,-156,6,150,183,2.4);
    box(enamel,112*s,206,-156,5,138,172,2);
    for(const y of [150,263]){
      box(old,116*s,y,-239,6,19,36,2);
      cyl(brass,s*119,y,-247,5.5,31,'y',14);
      screw(119*s,y,-228,s,2.8);
    }
    for(let j=0;j<5;j++){
      const y=170+j*20;
      box(black,s*115,y,-164,3,11,103,0);
      box(red,s*119,y+4,-164,11,9,106,3,0,0,-s*.32);
    }
    box(old,s*116,205,-72,5,36,23,2);
    cyl(brass,s*124,205,-72,8,18);
    cyl(wood,s*136,205,-72,11,12);
    screw(s*143,205,-72,s);
    for(let k=0;k<12;k++)box(black,107*s,87,-244+k*16,3,15,8,0);
  }
  // Rear reflector access, brass reflector screw and wood pull.
  box(blue,0,208,-268,161,140,8,4);
  box(red,0,208,-273,150,130,6,3);
  box(enamel,0,208,-276,140,121,5,2);
  for(const x of [-41,41]){
    cyl(old,x,235,-280,13,6,'z');
    cyl(brass,x,235,-292,7,27,'z');
    cyl(brass,x,235,-306,10,12,'x');
  }
  cyl(wood,0,235,-306,10,72);
  cyl(brass,0,179,-286,12,18,'z');
  cyl(blue,0,179,-296,17,9,'z');
  cyl(old,0,179,-302,10,5,'z');
  // The iron movement and its two cheek plates stand clear of the lamp box.
  box(blue,0,76,81,171,36,210,6);
  box(cast,0,96,81,151,12,190,4);
  box(black,0,218,71,91,226,112,5);
  cyl(old,0,246,-17,59,68,'z',32);
  cyl(brass,0,246,-30,62,10,'z',32);
  cyl(blue,0,246,6,62,20,'z',32);
  const casting=new THREE.Shape();
  casting.moveTo(-157,100);casting.lineTo(9,100);casting.lineTo(1,292);
  casting.quadraticCurveTo(-2,326,-37,332);casting.lineTo(-120,332);
  casting.quadraticCurveTo(-144,332,-144,304);casting.lineTo(-144,162);
  casting.closePath();
  for(const s of [-1,1]){
    plate(blue,51*s,0,0,casting,17,3);
    link(cast,61*s,109,0,304,11,12,6);
    link(cast,61*s,307,11,307,116,12,6);
    link(cast,61*s,109,135,305,129,12,6);
    for(const [y,z] of [[113,0],[307,11],[310,124],[116,132]])screw(64*s,y,z,s,5);
  }
  // Raised forks support the reel shafts and the upper feed sprockets.
  for(const s of [-1,1]){
    const z=s*157;
    link(blue,-39,300,55,560,z,31,19,4);
    link(cast,-50,300,55,560,z,15,6);
    link(old,-54,325,55+(z-55)*.095,535,z-(z-55)*.095,4,2,.8);
    cyl(blue,-39,560,z,30,28);
    cyl(old,-52,560,z,23,11);
    cyl(steel,-14,560,z,12,117);
    link(blue,-38,301,s===1?123:19,378,s===1?166:-20,26,14,3.3);
    link(blue,37,301,s===1?123:19,378,s===1?166:-20,19,12,3);
    const k=s===1?166:-20;
    cyl(black,0,378,k,20,79);
    for(const i of [-1,1]){
      cyl(old,i*28,378,k,25,7);
      cyl(brass,i*41,378,k,18,9);
      cyl(blue,i*47,378,k,11,7);
      screw(i*51,378,k,i,4.5);
    }
  }
  // Six rounded lightening apertures cut right through each spun steel cheek.
  function spool(y,z,r,rotation){
    const p=new THREE.Shape();
    for(let i=0;i<6;i++){
      const q=new THREE.Path(),t=i*pi/3+rotation;
      const pt=(a,d)=>[d*Math.cos(t+a),d*Math.sin(t+a)];
      q.moveTo(...pt(-.18,44));
      q.quadraticCurveTo(...pt(-.32,44),...pt(-.36,56));
      q.lineTo(...pt(-.42,106));
      q.quadraticCurveTo(...pt(-.42,120),...pt(-.31,122));
      q.quadraticCurveTo(...pt(0,128),...pt(.31,122));
      q.quadraticCurveTo(...pt(.42,120),...pt(.42,106));
      q.lineTo(...pt(.36,56));
      q.quadraticCurveTo(...pt(.32,44),...pt(.18,44));
      q.quadraticCurveTo(...pt(0,47),...pt(-.18,44));
      p.holes.push(q);
    }
    // More segments on the outer circular edge than on the punched corners.
    for(let j=0;j<64;j++){
      const a=tau*j/64,x=143*Math.cos(a),b=143*Math.sin(a);
      if(j===0)p.moveTo(x,b);else p.lineTo(x,b);
    }
    p.closePath();
    cyl(stock,0,y,z,r,38,'x',64);
    cyl(black,0,y,z,40,47,'x',32);
    for(const s of [-1,1]){
      const f=s*23;
      plate(slate,f,y,z,p,5,1.15,3);
      const lip=[[138,-3],[144,-3],[146,-1],[146,2],[144,4],[137,4],[136,3]];
      turned(steel,f,y,z,s===1?lip:lip.map(([a,b])=>[a,-b]).reverse(),'x',64);
      for(const R of [r-3,r-9,r-19]){
        if(R>45)turned(winding,0,y,z,s===1?[[R,19.25],[R-1.6,19.25]]:[[R-1.6,-19.25],[R,-19.25]],'x',48);
      }
      cyl(blue,s*27,y,z,35,7,'x',32);
      cyl(old,s*31,y,z,29,6,'x',32);
      cyl(brass,s*35,y,z,24,6,'x',32);
      cyl(blue,s*40,y,z,14,9,'x',20);
      cyl(polish,s*46,y,z,11,6,'x',6);
      for(let j=0;j<3;j++){
        const t=rotation+tau*j/3;
        cyl(polish,s*34,y+26*Math.sin(t),z+26*Math.cos(t),2.4,4,'x',8);
      }
    }
  }
  spool(560,157,121,.17);
  spool(560,-157,79,.43);
  // Woven belt runs on the far side of the machine, from the take-up pinion
  // to the narrow pulley keyed to the rear spindle.
  for(const [y,z,r] of [[560,-157,32],[152,50,51]]){
    cyl(steel,-91,y,z,10,78,'x',16);
    cyl(blue,-70,y,z,17,24,'x',16);
    cyl(old,-123,y,z,r,13,'x',30);
    cyl(brass,-130,y,z,r+2,4,'x',30);
    cyl(blue,-134,y,z,r*.48,7,'x',20);
    screw(-138,y,z,-1,6);
  }
  for(const s of [-1,1])link(leather,-122,560+14*s,-157+28*s,152+23*s,50+45*s,6,9,1.5);
  // Perforated film ribbon. Arc length sets the pitch of all printed frames.
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=64;
  const c=canvas.getContext('2d');
  c.fillStyle='#69452e';c.fillRect(0,0,128,64);
  c.fillStyle='#2d2421';c.fillRect(18,2,92,59);
  c.fillStyle='#4b3323';c.fillRect(20,4,88,54);
  for(const u of [5,115])for(let v=3;v<64;v+=16){
    c.fillStyle='#e1ba79';c.fillRect(u,v,8,9);
  }
  const strip=finish('Perforated amber film stock',0xffffff,.44,.16);
  strip.map=new THREE.CanvasTexture(canvas);
  strip.map.colorSpace=THREE.SRGBColorSpace;
  strip.map.wrapT=THREE.RepeatWrapping;
  strip.map.anisotropy=4;strip.side=THREE.DoubleSide;
  function ribbon(yz){
    const curve=new THREE.CatmullRomCurve3(yz.map(([y,z])=>new THREE.Vector3(0,y,z)));
    const verts=[],uv=[],idx=[];
    const pts=curve.getSpacedPoints(54);
    let len=0;
    pts.forEach((p,i)=>{
      if(i)len+=p.distanceTo(pts[i-1]);
      verts.push(-17.5,p.y,p.z,17.5,p.y,p.z);uv.push(0,len/19,1,len/19);
      if(i){const j=i*2;idx.push(j-2,j-1,j,j,j-1,j+1);}
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();add(g,strip);
  }
  ribbon([[513,268],[494,259],[400,203],[368,184],[357,163],[362,145],[376,107],[353,84],[321,91]]);
  ribbon([[511,-218],[494,-202],[396,-79],[361,-34],[357,-17],[368,2],[354,33],[322,48]]);
  // Mating brass gears with open spoke webs. One tooth spans 15 degrees.
  function gear(y,z,n,r,phase){
    const p=new THREE.Shape();
    for(let j=0;j<n;j++)for(const [q,k] of [[0,-3.5],[.14,4],[.48,4],[.62,-3.5]]){
      const t=(j+q)*tau/n+phase;
      const a=(r+k)*Math.cos(t),b=(r+k)*Math.sin(t);
      if(!q&&!j)p.moveTo(a,b);else p.lineTo(a,b);
    }
    p.closePath();
    const hole=new THREE.Path();hole.absarc(0,0,r-13,0,tau,true);p.holes.push(hole);
    plate(brass,77,y,z,p,13,.65,16);
    for(let k=0;k<3;k++){
      const t=k*pi/3+phase,v=(r-9)*Math.cos(t),w=(r-9)*Math.sin(t);
      link(old,76,y+v,z+w,y-v,z-w,10,10,1.5);
    }
    cyl(blue,71,y,z,17,28);
    cyl(polish,87,y,z,15,7);
    cyl(old,92,y,z,10,8,'x',6);
  }
  gear(152,50,24,64,.2);
  gear(227,110,12,32,.51);
  // Quadrant and lever for fine adjustment of the film framing.
  cyl(black,62,264,41,21,8);
  cyl(old,67,264,41,16,6);
  cyl(polish,71,264,41,11,6);
  turned(steel,59,264,41,[[40,0],[40,7],[33,7],[33,0]],'x',16,-1.29,1.37);
  link(brass,77,264,41,290,74,9,7,1.5);
  cyl(wood,83,290,74,9,20);
  screw(94,290,74,1,3.7);
  screw(81,264,41,1,5);
  // Winding crank with an offset palm grip.
  link(polish,101,152,50,83,-19,18,14,3.5);
  cyl(brass,102,152,50,17,16);
  screw(111,152,50,1,7);
  cyl(old,114,83,-19,12,38);
  turned(wood,0,83,-19,[[11,127],[16,130],[17,141],[14,156],[14,168],[17,187],[17,198],[14,203],[0,203]],'x',20);
  cyl(polish,133,83,-19,17.2,5);
  cyl(lightWood,196,83,-19,17.5,4);
  screw(204,83,-19,1,6);
  // Film gate, lens mounting casting and telescoping objective.
  box(enamel,0,242,155,136,132,33,6);
  box(red,0,243,171,140,139,10,4);
  box(blue,0,246,179,120,117,10,3);
  for(const x of [-50,50])for(const y of [197,294]){
    cyl(brass,x,y,185,5,6,'z',12);
    box(blue,x,y,188,7,1.3,.35,0,0,0,.74);
  }
  cyl(old,0,246,190,55,16,'z',40);
  cyl(polish,0,246,199,54,7,'z',40);
  const objective=(m,p)=>turned(m,0,246,0,p,'z',40);
  objective(blue,[[50,201],[50,211],[47,215],[47,243],[48,246],[48,251],[43,254]]);
  objective(brass,[[44,252],[44,256],[42,259],[42,312],[45,315],[45,321],[43,323],[40,323]]);
  objective(polish,[[44,261],[44,265],[42,266]]);
  objective(black,[[41,321],[41,338],[43,341],[43,346],[40,348],[35,348],[34,346],[33,335]]);
  objective(polish,[[43,342],[44,344],[43,347],[40,348],[37,348]]);
  objective(optical,[[34,334],[30,337],[24,339.7],[19,341]]);
  objective(lens,[[19,341],[12,342],[0,342.8]]);
  turned(shine,0,246,0,[[29,338],[25,340]],'z',10,-2.99,.83);
  cyl(shine,-11,258,342,2.9,1,'z',12);
  box(old,0,200,268,19,11,90,2);
  box(blue,0,193,236,38,21,30,5);
  cyl(old,29,193,236,7,82);
  cyl(brass,73,193,236,16,15);
  cyl(polish,80,193,236,15,4);
  cyl(blue,83,193,236,10,4);
  screw(85,193,236,1,4);
  for(const [mat,geoms] of pieces){
    const mesh=new THREE.Mesh(mergeGeometries(geoms),mat);
    mesh.name=mat.name;model.add(mesh);
  }
  model.scale.setScalar(.001);
  return model;
}
