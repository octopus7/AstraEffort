import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.27,.21,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Joiner’s wall tool board';
  const metal=(name,color,metalness=.18,roughness=.48)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const plank=[0x215454,0x245756,0x245354,0x265856].map((c,i)=>metal('Pine in green lead paint '+(i+1),c));
  const shade=metal('Deep shadow at joints',0x18393d,.05,.7),
        bronze=metal('Aged fasteners',0xad7136,.57,.42),
        brass=metal('Polished brass ferrule',0xdca352,.65,.34),
        iron=metal('Fire blackened iron',0x41464b,.55,.41),
        slot=metal('Oxidized cut',0x242f34,.39),
        steel=metal('Tempered steel',0x818e95,.64,.39),
        light=metal('Honed steel',0xc8cec9,.7,.3),
        blade=metal('Spring steel',0x95a4ad,.62,.41),
        walnut=metal('Oiled walnut',0x803c23,.04),
        oak=metal('English oak frame',0xa65c32,.02),
        maple=metal('Blond maple',0xe1ad67,.01),
        hickory=metal('Waxed hickory',0xc17839,.02),
        grip=metal('Stained beech',0xb5572d,.04),
        streak=metal('Oak winter grain',0x8f4a29,.02,.57),
        wear=metal('Rubbed oak arris',0xc8844a,.02);
  function add(g,m,x,y,z){
    const mesh=new THREE.Mesh(g,m);
    mesh.position.set(x,y,z);root.add(mesh);return mesh;
  }
  function block(m,x,y,z,w,h,d,r=0){
    return add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  const points=arr=>arr.map(p=>new THREE.Vector2(...p));
  function cut(m,arr,x,y,z,d,b=0,holes=[]){
    const shape=new THREE.Shape(points(arr));
    for(const ring of holes)shape.holes.push(new THREE.Path(points(ring)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});
    return add(geo,m,x,y,z);
  }
  const ellipse=(x,y,a,b,n=16)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i*2*Math.PI/n),y+b*Math.sin(i*2*Math.PI/n)]);
  function turn(m,x,y,z,profile,axis='y',n=14){
    const shape=profile.map(([u,r])=>new THREE.Vector2(r,u));
    const part=add(new THREE.LatheGeometry(shape,n),m,x,y,z);
    if(axis==='x')part.rotation.z=-Math.PI/2;
    return part;
  }
  function pin(m,x,y,z,r,d,axis='z',sides=12){
    const part=add(new THREE.CylinderGeometry(r,r,d,sides),m,x,y,z);
    if(axis==='z')part.rotation.x=Math.PI/2;
    if(axis==='x')part.rotation.z=-Math.PI/2;
    return part;
  }
  function screw(x,y,z,r=.009){
    pin(brass,x,y,z,r,.004);
    block(slot,x,y,z+.0022,r*1.6,.0018,.0008).rotation.z=4*x-6*y;
  }
  function peg(x,y,z=.076){
    pin(bronze,x,y,.007,.016,.012);
    pin(iron,x,y,z/2,.007,z);
    pin(brass,x,y,z,.011,.012);
  }
  // Recessed tongue-and-groove back and two slotted wall hangers.
  block(shade,0,.445,-.032,1.29,.84,.028);
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.155;
    block(plank[i%4],x,.445,-.008,.154,.796,.022,.003);
    block(plank[(i+1)%4],x,.445,-.046,.152,.754,.006,.0025);
    for(const y of [.079,.811])pin(iron,x,y,.003,.005,.003,'z',8);
  }
  for(const s of [-1,1]){
    const x=s*.64;
    block(oak,x,.445,-.011,.076,.88,.083,.008);
    block(walnut,s*.601,.445,.011,.013,.76,.037,.003);
    const plate=[[-.043,-.1],[-.043,.026],[-.037,.044],[-.022,.056],[0,.06],[.022,.056],[.037,.044],[.043,.026],[.043,-.1]];
    const hole=[[-.009,.031],[-.009,.016],[-.017,.006],[-.015,-.004],[0,-.011],[.015,-.004],[.017,.006],[.009,.016],[.009,.031],[0,.037]];
    cut(iron,plate,s*.485,.894,-.064,.009,.002,[hole]);
    for(const y of [.812,.855])pin(bronze,s*.485,y,-.066,.009,.006);
    for(let i=0;i<4;i++){
      const u=(i-1.5)*.013;
      const v=.13+.054*(i%3);
      cut(streak,[[u,v],[u+.002,v+.055],[u+.0029,v+.34],[u+.0013,v+.507],[u-.001,v+.27]],x,0,.0306,.0002);
    }
    block(walnut,0,.445+s*.408,-.011,1.202,.074,.082,.007);
    block(oak,0,.445+s*.408,.021,1.205,.063,.024,.005);
    block(wear,0,.445+s*.371,.019,1.197,.01,.019,.003);
    for(let k=0;k<6;k++){
      const px=-.55+k*.168;
      const y=.445+s*(.389+.008*((k+1)%5));
      cut(streak,[[0,0],[.112,.0015],[.226,0],[.111,.004],[.018,.002]],px,y,.0331,.00015);
    }
    for(const a of [-1,1]){
      const L=[[0,0],[.137,0],[.146,.016],[.137,.036],[.068,.036],[.036,.068],[.036,.12],[.017,.13],[0,.12]];
      cut(iron,L.map(([u,v])=>[-a*u,-s*v]),a*.666,.445+s*.43,.033,.008,.0015);
      for(const [u,v] of [[.018,.018],[.119,.018],[.018,.104]])screw(a*(.666-u),.445+s*(.43-v),.042);
    }
  }
  for(const y of [.156,.725]){
    block(walnut,0,y,-.055,1.29,.045,.018,.004);
    for(let k=-3;k<=3;k++)pin(bronze,k*.194,y,-.066,.005,.004,'z',8);
  }
  // Cross-peen hammer and a turned wooden mallet, each hung by the head.
  const hy=.754;
  for(const x of [-.485,-.276]){
    turn(x<-.3?hickory:maple,x,hy,.066,[[-.378,0],[-.378,.014],[-.37,.018],[-.331,.019],[-.18,.014],[-.104,.013],[-.049,.017],[.033,.017],[.034,0]]);
    pin(walnut,x,hy-.348,.066,.0195,.008,'y');
    pin(bronze,x,hy-.071,.066,.017,.018,'y');
    for(const s of [-1,1])peg(x+s*.043,hy-(x<-.3?.039:.055),.084);
  }
  cut(iron,[[-.094,.033],[-.064,.033],[-.05,.027],[-.023,.032],[.027,.032],[.091,-.003],[.091,-.019],[.035,-.028],[.02,-.034],[-.029,-.034],[-.049,-.027],[-.065,-.033],[-.094,-.033]],-.485,hy,.042,.05,.004);
  block(steel,-.583,hy,.066,.018,.073,.063,.005);
  block(steel,-.397,hy-.012,.066,.015,.023,.061,.003);
  block(hickory,-.485,hy+.038,.066,.036,.006,.036,.003);
  block(iron,-.485,hy+.042,.065,.027,.003,.005);
  turn(hickory,-.276,hy,.067,[[-.087,0],[-.087,.039],[-.081,.047],[-.065,.048],[0,.053],[.065,.048],[.081,.047],[.087,.039],[.087,0]],'x',20);
  for(const d of [-1,1]){
    pin(iron,-.276+d*.059,hy,.067,.05,.016,'x',20);
    pin(bronze,-.276+d*.059,hy,.117,.004,.004);
  }
  // Bowed plier arms with opposed cutting jaws and a shouldered pivot.
  const px=-.078,py=.716;
  for(const s of [-1,1]){
    peg(px+s*.031,py-.021,.067);
    const arm=[[-.006,.102],[-.021,.1],[-.032,.06],[-.029,.024],[-.017,.008],[-.017,-.014],[.022,-.074],[.037,-.138],[.043,-.219],[.032,-.272],[.045,-.276],[.062,-.215],[.055,-.128],[.041,-.067],[.011,-.006],[-.007,.032],[-.005,.064]];
    cut(s<0?steel:iron,arm.map(([x,y])=>[s*x,y]),px,py,s<0?.037:.05,.012,.002);
    cut(light,[[-.005,.1],[-.014,.073],[-.005,.04]].map(([x,y])=>[s*x,y]),px,py,.066,.001);
  }
  pin(steel,px,py,.067,.03,.013,'z',16);
  pin(bronze,px,py,.076,.014,.008);
  screw(px,py,.081,.009);
  // Graduated open ended spanners. Bottom box ends are open through the metal.
  for(let i=0;i<4;i++){
    const x=[.089,.239,.376,.504][i], y=.756, f=1-i*.106;
    const length=.302*f;
    const jaw=[[-.02,-.055],[-.049,-.028],[-.06,.002],[-.058,.03],[-.04,.053],[-.027,.058],[-.027,.003],[0,-.014],[.027,.003],[.027,.058],[.042,.053],[.057,.03],[.061,.003],[.052,-.025],[.02,-.056]];
    const part=i%2?steel:blade;
    cut(part,jaw.map(([u,v])=>[u*f,v*f]),x,y,.031,.019,.002);
    const shaft=[[-.023,-.048],[-.014,-.092],[-.014,-.246],[-.026,-.276],[.026,-.276],[.014,-.246],[.014,-.092],[.023,-.048]];
    cut(part,shaft.map(([u,v])=>[u*f,v*f]),x,y,.032,.016,.0018);
    block(iron,x,y-.166*f,.051,.012*f,.174*f,.004,.002);
    cut(part,ellipse(0,0,.042*f,.041*f),x,y-length,.03,.021,.0016,[ellipse(0,0,.025*f,.025*f,6)]);
    for(const s of [-1,1])peg(x+s*.036*f,y-.05*f,.061);
  }
  // Ripsaw with through-cut handle, offset shoulder and actual saw teeth.
  const saw=[[-.476,.135],[-.481,.305],[-.406,.299],[-.374,.286],[.11,.241],[.137,.244],[.137,.165]];
  for(let k=0;k<36;k++){
    const x=.137-k*.017, y=.165-k*.00083;
    saw.push([x-.004,y-.015],[x-.017,y-.00083]);
  }
  cut(blade,saw,0,0,.043,.008);
  cut(light,[[-.47,.297],[-.405,.292],[-.37,.279],[.119,.235],[-.371,.269],[-.408,.281],[-.466,.282]],0,0,.051,.001);
  const handle=[[-.57,.32],[-.535,.329],[-.486,.31],[-.44,.313],[-.414,.282],[-.421,.249],[-.441,.222],[-.419,.154],[-.429,.137],[-.474,.144],[-.514,.119],[-.559,.113],[-.562,.129],[-.548,.145],[-.564,.261],[-.582,.288]];
  const hole=[[-.534,.278],[-.507,.278],[-.474,.248],[-.465,.194],[-.486,.168],[-.519,.169],[-.531,.205]];
  cut(walnut,handle,0,0,.028,.038,.006,[hole]);
  for(const [x,y] of [[-.459,.282],[-.464,.253],[-.45,.172]]){
    pin(iron,x,y,.073,.011,.004);
    screw(x,y,.076,.0075);
  }
  peg(-.491,.117,.079);peg(.073,.14,.06);
  // Mortising tools in a slotted rack. Brass collars fasten the tangs.
  block(walnut,.367,.226,.027,.425,.046,.043,.006);
  for(let k=0;k<5;k++){
    const x=.197+k*.085,y=.25;
    const handle=[hickory,grip,maple,grip,hickory][k];
    const top=[.135,.144,.156,.16,.164][k];
    turn(handle,x,y,.063,[[.013,0],[.013,.017],[.025,.02],[.041,.018],[.055,.016],[top-.042,.026],[top-.018,.027],[top-.007,.022],[top,.012],[top,0]]);
    pin(brass,x,y+.014,.063,.021,.034,'y');
    pin(bronze,x,y+.029,.063,.0215,.005,'y');
    pin(walnut,x,y+top-.042,.063,.027,.006,'y',14);
    const w=.008+.004*k;
    if(k<2){
      pin(steel,x,.183,.063,.007,.117,'y',8);
      cut(light,[[-.006,.138],[-w,.107],[w,.107],[.006,.138]],x,0,.058,.011,.001);
    }else{
      cut(steel,[[-.01,.252],[-w,.177],[-w,.107],[w,.107],[w,.177],[.01,.252]],x,0,.055,.016,.0015);
      cut(light,[[-w,.107],[-w,.13],[w,.13],[w,.107]],x,0,.0719,.001);
    }
  }
  for(const x of [.168,.566])block(oak,x,.226,.06,.027,.047,.078,.004);
  block(oak,.367,.226,.089,.421,.046,.031,.006);
  for(const x of [.169,.565])screw(x,.226,.105);
  // Accumulated grime in the lower corners of the backboard.
  for(const m of plank)m.vertexColors=true;
  for(const o of root.children){
    if(!o.material.vertexColors)continue;
    const p=o.geometry.attributes.position,c=[];
    for(let j=0;j<p.count;j++){
      const t=.77+(p.getY(j)+.4)*.3-.13*Math.abs(o.position.x);
      c.push(t,t,t+.02);
    }
    o.geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  }
  return root;
}
