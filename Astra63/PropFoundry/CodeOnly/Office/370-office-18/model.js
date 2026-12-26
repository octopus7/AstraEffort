import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.31,.62,1];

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
  out.name='Lever filler and hinged crystal inkstand';
  const bronze=metal('Oxidised brass foot',0x78502d,.70,.4);
  const gold=metal('Rolled gold',0xd69944,.72,.25);
  const bright=metal('Burnished gold edges',0xffcc6b,.72,.21);
  const dark=metal('Black hard rubber',0x212126,.08,.31);
  const channel=metal('Engraved linework',0x42261c,.31,.46);
  const evergreen=metal('Green felt and baize',0x123636,0,.83);
  const jet=metal('Carved serpentine rim',0x254443,.26,.25);
  const ink=metal('Blue-black manuscript ink',0x101b48,.08,.21);
  const litInk=metal('Ink pool reflections',0x182754,.21,.15);
  const thickGlass=metal('Sea-blue ground crystal',0x487f9e,.34,.16);
  const glass=metal('Blown blue crystal',0x426aa8,.14,.16,{transparent:true,opacity:.21,depthWrite:false,side:THREE.DoubleSide,flatShading:true});
  const glassEdge=metal('Polished facets',0x6391bb,.23,.16,{transparent:true,opacity:.48,depthWrite:false,flatShading:true});
  const stone=metal('Veined green serpentine',0xffffff,.14,.33,{map:canvas(768,512,c=>{
    c.fillStyle='#1e4540';c.fillRect(0,0,768,512);
    for(let i=0;i<430;i++){
      c.strokeStyle=i%8?'rgba(86,139,111,.09)':'rgba(200,189,139,.22)';
      c.lineWidth=.5+4*(Math.sin(i*8.3)*.5+.5)**3;
      c.beginPath();
      for(let j=-1;j<80;j++){
        const x=j*10,y=i*2.21-375;
        c.lineTo(x,y+.5*x+20*Math.sin(y*.034+x*.029)+16*Math.sin(i*.126+j*.12)+4*Math.cos(i*.172+j)+2*Math.sin(i*9+j*9));
      }
      c.stroke();
    }
  })});
  const ripple=metal('Red and black ripple ebonite',0xffffff,.12,.24,{map:canvas(512,768,c=>{
    c.fillStyle='#471d19';c.fillRect(0,0,512,768);
    for(let i=-10;i<112;i++){
      c.strokeStyle=['#913921','#b9522c','#67271b','#2c1816','#793724'][((i*7)%5+5)%5];
      c.lineWidth=2.5+4*(.5+.5*Math.cos(i*5.9));
      c.beginPath();
      for(let x=0;x<=512;x+=2){
        const u=x*pi/256;
        c.lineTo(x,8*i+24*Math.sin(3*u+.1*i)+8*Math.cos(5*u-.27*i)+11*Math.sin(u+i*.05));
      }
      c.stroke();
    }
  })});
  function orb(m,x,y,z,r,sy=1){
    add(new THREE.SphereGeometry(r,14,9).scale(1,sy,1),m,x,y,z);
  }
  function ring(m,x,y,z,r,t,n=56){
    add(new THREE.TorusGeometry(r,t,7,n),m,x,y,z,pi/2);
  }
  // A low, arched writing stand with an integral recess and two ram's-horn pen rests.
  const outline=new THREE.Shape();
  outline.moveTo(-77,-51);
  outline.lineTo(77,-51);outline.bezierCurveTo(97,-51,101,-23,87,-11);
  outline.bezierCurveTo(65,5,53,27,39,43);
  outline.bezierCurveTo(24,60,-24,60,-39,43);
  outline.bezierCurveTo(-53,27,-65,5,-87,-11);
  outline.bezierCurveTo(-101,-23,-97,-51,-77,-51);
  function plinth(m,y,h,k,b){
    const g=new THREE.ExtrudeGeometry(outline,{depth:h,curveSegments:11,bevelSegments:2,bevelSize:b,bevelThickness:b});
    g.scale(k,k,1);
    const uv=g.attributes.uv,p=g.attributes.position;
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+p.getX(i)/202,.5+p.getY(i)/124);
    add(g,m,0,y,0,-pi/2);
  }
  for(const [x,z] of [[-76,32],[76,32],[-22,-33],[22,-33]]){
    turn(bronze,x,0,z,[[0,0],[7,0],[9,1.6],[8,3],[6,5],[0,5]],16);
  }
  plinth(bronze,4,2,1,1.25);
  plinth(gold,6,1.8,1.005,.6);
  plinth(jet,9,2,.978,2.1);
  plinth(bright,12,1,.96,.6);
  plinth(stone,13.2,.75,.94,.5);
  // Recessed pen tray, inset green velvet and a rolled metal lip.
  function tray(m,w,h,y,bevel){
    const p=new THREE.Shape();
    p.moveTo(-w,-h);p.lineTo(w,-h);p.absarc(w,0,h,-pi/2,pi/2,false);
    p.lineTo(-w,h);p.absarc(-w,0,h,pi/2,1.5*pi,false);
    add(new THREE.ExtrudeGeometry(p,{depth:.8,curveSegments:8,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel}),m,0,y,31,-pi/2);
  }
  tray(gold,70,12.9,14.45,.7);tray(evergreen,70,11.3,15.28,.27);
  const incline=.098;
  for(const x of [-31,34]){
    const h=35+Math.tan(incline)*x,r=x<0?8.1:9.8;
    turn(gold,x,0,31,[[0,16],[8,16],[8,18],[6,19],[4,20],[3.7,h-r-1],[5.4,h-r],[0,h-r]],20);
    ring(bronze,x,19.1,31,5.8,.85,20);
    const curve=[];
    for(let i=0;i<=14;i++){
      const a=(i-7)*.244;
      curve.push([x,h-(r+1.45)*Math.cos(a),31+(r+1.45)*Math.sin(a)]);
    }
    bend(gold,curve,1.9,18,9);orb(bright,...curve[0],2.6);orb(bright,...curve[14],2.6);
  }
  // Faceted ink reservoir, with a solid foot, liquid meniscus and clear shoulders.
  const z0=-17;
  turn(bronze,0,0,z0,[[0,14],[34,14],[35,15],[35,18],[34,20],[31,20],[30,17],[0,17]],48);
  ring(bright,0,18.8,z0,34.5,1.15);
  turn(thickGlass,0,0,z0,[[0,17],[28,17],[31.5,19],[31.5,22],[30.5,24],[0,24]],16,0,pi/16);
  turn(ink,0,0,z0,[[0,23],[25,23],[27,26],[27.5,48],[26,52],[23.5,54],[0,54]],16,0,pi/16);
  turn(litInk,0,0,z0,[[0,53.8],[24,53.8],[24,54.5],[19,54.1],[0,54.2]],32);
  turn(glass,0,0,z0,[[28,21],[31,25],[31,51],[29.5,55],[21,62],[19,64],[19,70],[16,70],[16,63],[25.7,55],[28.2,50],[28.2,25],[28,21]],16,0,pi/16);
  // Hand-cut flutes and diamond facets refract the blue-black ink below.
  for(let i=0;i<16;i++){
    const a=2*pi*i/16+pi/16;
    const cut=new THREE.OctahedronGeometry(1);
    cut.scale(3.9,16.25,2.8);
    add(cut,glassEdge,30.6*Math.sin(a),38.8,z0+30.6*Math.cos(a),0,a);
    const facet=new THREE.OctahedronGeometry(1);
    facet.scale(3.5,2.75,1.8);
    facet.rotateX(-.7);
    add(facet,glassEdge,26.1*Math.sin(a),58.2,z0+26.1*Math.cos(a),0,a);
  }
  ring(glassEdge,0,24,z0,30.7,.92,32);
  ring(glassEdge,0,53,z0,29.7,1.12,32);
  ring(gold,0,21.4,z0,31.3,.7,32);
  turn(gold,0,0,z0,[[16,62],[19.8,62],[20.8,63.2],[20.8,65],[19.1,66],[19.1,68.7],[21,69.3],[21,72],[19.5,73.2],[15.5,73.2],[14.6,71.7],[14.6,63],[16,62]],48);
  ring(bright,0,70.4,z0,21,.7);
  ring(bronze,0,66.6,z0,19,.72);
  ring(bronze,0,68,z0,19,.72);
  turn(ink,0,0,z0,[[12,55],[15.5,61],[15,72],[13.8,72],[13,70],[13,62],[12,55]],32);
  // Hinge inclines the open cap back over the inkwell.
  const ha=.49,hinge=V(-20.6*Math.sin(ha),72,z0-20.6*Math.cos(ha));
  const hx=V(Math.cos(ha),0,-Math.sin(ha));
  function pin(u){return hinge.clone().addScaledVector(hx,u).toArray()}
  link(bronze,pin(-10),pin(10),3.2,18);
  link(bright,pin(-5),pin(5),3.8,18);
  for(const s of [-1,1])orb(gold,...pin(10*s),3.25);
  const lidTilt=-2.05;
  const lidQ=new THREE.Quaternion().setFromAxisAngle(Y,ha).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),lidTilt));
  const pivot=hinge.clone().add(V(0,0,19.6).applyQuaternion(lidQ));
  turn(gold,...pivot.toArray(),[[0,-1],[18,-1],[19.5,-1.4],[21,-.4],[21,2.4],[20,3.3],[17,3.6],[16,5],[12,6.7],[5,7.7],[0,7.7]],48,lidQ);
  turn(bronze,...pivot.toArray(),[[0,-1.8],[13.5,-1.8],[14.6,-2.5],[16.4,-2.4],[16.7,-.6],[0,-.6]],44,lidQ);
  turn(evergreen,...pivot.toArray(),[[0,-3.1],[13.6,-3.1],[13.9,-2],[13.2,-1.2],[0,-1.2]],44,lidQ);
  turn(jet,...pivot.toArray(),[[9.7,-3.0],[10.1,-3.52],[10.6,-3.52],[11,-3.0]],44,lidQ);
  turn(bright,...pivot.toArray(),[[0,7],[5.5,7],[6,8],[5,9],[3,10],[3,13],[6,14],[6.3,16],[4,18],[0,18]],22,lidQ);

  // Build the fountain pen on the X axis. Rotate it as a single unit to rest on the brackets.
  const penLengths=new Map([...byFinish].map(([m,list])=>[m,list.length]));
  function shaft(m,profile,n=36){ turn(m,0,0,0,profile,n,0,0,-pi/2); }
  function band(m,x0,x1,r){
    shaft(m,[[0,x0],[r-.4,x0],[r,x0+.2],[r,x1-.2],[r-.4,x1],[0,x1]]);
  }
  shaft(dark,[[0,-59],[6.3,-59],[6.7,-58],[6.5,-56],[5.6,-53],[5.5,-49],[6.8,-42],[7.8,-40],[8,-37],[7.9,53],[0,54]]);
  shaft(ripple,[[7.4,-37],[8,-36],[8.2,-33],[8.2,29],[8,31],[7.4,35]]);
  shaft(ripple,[[0,30],[9.3,30],[9.75,31],[9.9,34],[9.8,69],[9.2,80],[8.8,82],[0,82]]);
  band(gold,-58.8,-57.6,6.9);band(gold,-39,-36.4,8.15);
  band(bright,-34.6,-33.4,8.45);band(gold,30,34.1,10);
  band(bright,35.5,36.45,10);band(gold,38.4,39.5,10);
  band(gold,76,78,9.95);band(bright,80.4,82.6,9.5);
  shaft(dark,[[0,82],[9,82],[9.2,83],[8.6,85],[6,86],[0,86]]);
  band(gold,85.6,86.8,5.7);
  // Filling lever with a round lift tab and the curved clip on the posted cap.
  box(channel,-2,8.12,0,43,.8,4,.35);
  box(bright,-2,8.69,0,40,1.1,2.6,.45);
  orb(gold,-21,8.9,0,2.5,.55);
  box(channel,-21,10.27,0,3,.12,.46);
  bend(bright,[[77,9,0],[76,12,0],[72,13,0],[62,12.6,0],[47,11.8,0]],1.65,17,10);
  orb(gold,46.5,11.4,0,2.7,.88);
  // Feed comb, domed nib shoulders, split tines, breather hole and chevron chasing.
  shaft(dark,[[0,-77],[1.4,-76],[3.3,-68],[4.6,-57],[0,-57]],18);
  for(let i=0;i<8;i++)band(dark,-70+i*1.3,-69.25+i*1.3,3.75+i*.15);
  const sections=[[-87,.5,.5,.09],[-85,1,1,.2],[-81,2.3,2.1,.73],[-77,4.7,3.3,1.92],[-73,7.9,4.3,3.8],[-69,7.5,4.75,4.6],[-63,6.1,5.2,4.25],[-58,5.1,5.6,3.6]];
  const sheet=new THREE.PlaneGeometry(1,1,12,sections.length-1),pos=sheet.attributes.position;
  for(let i=0;i<pos.count;i++){
    const [x,w,h,cup]=sections[Math.floor(i/13)],u=i%13/6-1;
    pos.setXYZ(i,x,h-u*u*cup,-u*w);
  }
  sheet.computeVertexNormals();
  const nib=metal('Fourteen carat nib',0xffc75d,.76,.23,{side:THREE.DoubleSide});
  add(sheet,nib);orb(bright,-87,.55,0,.72);
  bend(channel,sections.slice(0,6).map(([x,w,h])=>[x,h+.08,0]),.23,14,6);
  orb(channel,-71,4.65,0,1.14,.32);
  for(const s of [-1,1]){
    bend(bright,sections.map(([x,w,h,c])=>[x,h-c,w*s]),.39,22);
    bend(bronze,[[-74,2.7,4.4*s],[-71,2.8,4.6*s],[-67,3.5,4*s],[-62,5.4,.1*s]],.24,16);
    bend(channel,[[-69,4.24,2.8*s],[-67,4.65,2*s],[-65,5.16,.1*s]],.18,9);
  }
  const roll=.79;
  for(const [m,list] of byFinish)for(let i=penLengths.get(m)||0;i<list.length;i++){
    list[i].rotateX(roll).rotateZ(incline).translate(0,35,31);
  }
  return finish();
}
