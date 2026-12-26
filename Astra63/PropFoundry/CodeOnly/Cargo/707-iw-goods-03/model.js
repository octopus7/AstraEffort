import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi=Math.PI, tau=2*pi;
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);

function makeGroup(name,parent,x=0,y=0,z=0) {
  const g=new THREE.Group();
  g.name=name;
  g.position.set(x,y,z);
  if(parent) parent.add(g);
  return g;
}

// Batch by finish within each rigid part. The pivots stay independent.
function batch(group){
  const bins=new Map();
  function put(g,m,x=0,y=0,z=0) {
    const buffer=g.index?g.toNonIndexed():g;
    buffer.translate(x,y,z);
    buffer.clearGroups();
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(buffer);
  }
  function finish(){
    for(const [m,list] of bins){
      const mesh=new THREE.Mesh(list.length===1?list[0]:mergeGeometries(list,false),m);
      mesh.name=group.name+' / '+m.name;
      group.add(mesh);
    }
    bins.clear();
  }
  return {put,finish};
}

function randomSequence(seed) {
  return ()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
}

// Lengthwise grain. A few oval knots deflect the lines of the adjoining
// fibres, with shorter scratches cutting across the wider growth bands.
function oakMap(seed){
  if(typeof document==='undefined') return null;
  const rand=randomSequence(seed);
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#f5e9d6'; c.fillRect(0,0,1024,512);
  const knots=Array.from({length:11},()=>[60+rand()*904,rand()*512,6+rand()*9]);
  for(let i=0;i<1450;i++){
    const start=rand()*1170-320, length=20+rand()*710, y=rand()*512;
    const width=i<120?3+rand()*12:.45+rand()*1.2;
    c.strokeStyle=rand()>.36?'rgba(99,48,14,'+(.04+.2*rand())+')':'rgba(255,255,255,.38)';
    c.lineWidth=width; c.beginPath();
    for(let x=start;x<=start+length;x+=5) {
      let v=y+1.4*Math.sin(x*.015+y*.108)+Math.sin(x*.029-y*.08)+rand()*.68;
      for(const [u,w,r] of knots) {
        const dy=(y-w)/r, dx=(x-u)/(r*2.1);
        v+=Math.sign(dy)*r*1.04*Math.exp(-dy*dy*.42-dx*dx*.63);
      }
      if(x===start) c.moveTo(x,v); else c.lineTo(x,v);
    }
    c.stroke();
  }
  for(const [x,y,r] of knots){
    for(let v=1;v>.09;v-=.19){
      c.fillStyle=v<.3?'#693717a8':v<.61?'#85532c6d':'#93623c37';
      c.beginPath();
      c.ellipse(x,y,r*1.85*v,r*v,.026,0,tau);
      c.fill();
    }
  }
  for(let i=0;i<3600;i++){
    c.fillStyle=rand()<.57?'#5d260b38':'#fffadeb3';
    c.fillRect(rand()*1024,rand()*512,rand()*8,rand()*1.3+.2);
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}

function material(name,color,metalness=.32,roughness=.49,map=null) {
  return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
}

// A wrapped cooper's mark is painted into the stave grain, never placed
// on a separate plaque. The grain and printing both vary across the seams.
function staveMap(seed){
  if(typeof document==='undefined') return null;
  const rand=randomSequence(seed);
  const sheet=document.createElement('canvas');
  sheet.width=1536;
  sheet.height=512;
  const c=sheet.getContext('2d');
  const colors=['#db954d','#c77a3e','#d99352','#c98748','#e09f60','#c47b3d','#d59250'];
  for(let i=0;i<=18;i++){
    c.fillStyle=colors[i%colors.length];
    c.fillRect((i-.5)*1536/18,0,88,512);
  }
  c.globalCompositeOperation='multiply';
  for(let i=0;i<3;i++){
    const grain=oakMap(seed+i*1027);
    c.save();c.translate(512*(i+1),0);c.rotate(pi*.5);
    c.drawImage(grain.image,-rand()*320,0,930,512);
    c.restore();
    grain.dispose();
  }
  const wash=c.createLinearGradient(0,0,0,512);
  wash.addColorStop(0,'#fff4dc');
  wash.addColorStop(.06,'#caad95');
  wash.addColorStop(.21,'#ffffff');
  wash.addColorStop(.7,'#ffffff');
  wash.addColorStop(.92,'#c7977c');
  wash.addColorStop(1,'#7c5a47');
  c.fillStyle=wash;c.fillRect(0,0,1536,512);
  c.globalCompositeOperation='source-over';
  const stamp=document.createElement('canvas');
  stamp.width=310;stamp.height=178;
  const s=stamp.getContext('2d');
  s.fillStyle='#faeac1';s.strokeStyle='#faeac1';
  s.translate(13,12);
  s.beginPath();
  s.moveTo(25,73);s.quadraticCurveTo(60,24,111,26);
  s.lineTo(131,8);s.lineTo(167,12);s.lineTo(148,31);
  s.quadraticCurveTo(189,41,212,59);
  s.lineTo(266,28);s.lineTo(250,66);s.lineTo(264,104);s.lineTo(212,77);
  s.quadraticCurveTo(170,106,114,109);s.quadraticCurveTo(59,112,25,73);
  s.fill();
  s.lineWidth=9;s.beginPath();
  for(let i=0;i<3;i++){
    s.moveTo(32+i*74,125);s.quadraticCurveTo(50+i*74,141,69+i*74,125);
    s.quadraticCurveTo(87+i*74,111,106+i*74,125);
  }
  s.stroke();
  s.globalCompositeOperation='destination-out';
  s.beginPath();s.arc(63,65,7,0,tau);s.fill();
  s.lineWidth=6;s.beginPath();s.moveTo(82,24);s.quadraticCurveTo(114,67,82,113);s.stroke();
  for(let i=0;i<1250;i++){
    s.fillRect(rand()*278,rand()*145,rand()*2,rand()*7);
  }
  c.globalAlpha=.91;
  c.drawImage(stamp,613,160,310,178);
  for(let i=0;i<18;i++){
    const x=(i+.5)*1536/18;
    c.fillStyle='#532c1880';c.fillRect(x-1.8,0,3.6,512);
    c.fillStyle='#ffc79860';c.fillRect(x+1.8,0,1.25,512);
  }
  const t=new THREE.CanvasTexture(sheet);
  t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return t;
}

// Silver skin, dark broken mackerel bars and a pale lateral line.
function scaleMap(){
  if(typeof document==='undefined') return null;
  const rand=randomSequence(7079);
  const tile=document.createElement('canvas');
  tile.width=512;tile.height=160;
  const c=tile.getContext('2d');
  const side=c.createLinearGradient(0,0,0,160);
  for(const [d,hex] of [[0,'#193e56'],[.19,'#316275'],[.33,'#619397'],
      [.47,'#9cc1bb'],[.6,'#e3e2c9'],[.8,'#ffedcc'],[1,'#dfb88e']]) side.addColorStop(d,hex);
  c.fillStyle=side;c.fillRect(0,0,512,160);
  for(let i=0;i<11;i++){
    const x=125+i*35+rand()*7,depth=38+rand()*24;
    c.fillStyle='#163746d0';
    c.beginPath();c.moveTo(x,-4);
    c.bezierCurveTo(x-16,17,x+10,28,x-2,depth);
    c.bezierCurveTo(x+24,21,x+5,17,x+22,-4);c.fill();
    c.beginPath();c.arc(x+18,depth+6,3+rand()*2,0,tau);c.fill();
  }
  for(let i=0;i<13;i++){
    for(let j=0;j<24;j++){
      c.lineWidth=1.45;c.strokeStyle=rand()>.36?'#fafce74e':'#30485020';
      c.beginPath();c.arc(115+j*18+(i%2)*9,32+i*9,8,-.8,.8);c.stroke();
    }
  }
  c.strokeStyle='#fff6be9e';c.lineWidth=3;c.beginPath();
  c.moveTo(112,78);c.bezierCurveTo(216,54,346,92,512,74);c.stroke();
  const t=new THREE.CanvasTexture(tile);
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return t;
}

function surface(position,uv,triangles){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  return geo;
}
function lathe(profile,steps=54){
  return new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),steps);
}

const staveWidth=tau/18;
const radiusAt=y=>.286+.041*Math.sin(pi*y/.516);

function stave(i,extra){
  const outer=[[0,-.005],[.006,0],[.055,0],[.122,0],[.193,0],[.258,0],[.327,0],
    [.393,0],[.461,0],[.509+extra,0],[.515+extra,-.004]];
  const inner=outer.map(([y,offset])=>[y,-.024-offset]);
  const points=[],tex=[],indices=[];
  const angles=[-.497,-.455,-.24,0,.24,.455,.497];
  for(const profile of [outer,inner]){
    for(const [y,offset] of profile){
      for(const f of angles){
        const a=(i+f)*staveWidth;
        const edge=Math.abs(f)>.49?.0046:0;
        const r=radiusAt(y)+offset+(profile===outer?-edge:edge);
        points.push(r*Math.sin(a),y,r*Math.cos(a));
        tex.push(.5+a/tau,y/.518);
      }
    }
  }
  const n=angles.length, count=n*outer.length;
  for(let side=0;side<2;side++) {
    for(let level=0;level<outer.length-1;level++){
      for(let j=0;j<n-1;j++) {
        const k=side*count+level*n+j;
        if(side) indices.push(k,k+n,k+1,k+1,k+n,k+n+1);
        else indices.push(k,k+1,k+n,k+1,k+n+1,k+n);
      }
    }
  }

  // Duplicate vertices at the joints to keep each sawn edge crisp.
  function join(a,b,u){
    const k=points.length/3;
    for(const j of [a,b,a+count,b+count]){
      points.push(...points.slice(j*3,j*3+3));
      const inset=j>=count?.016:0;
      tex.push(tex[2*j]+(u?inset:0),tex[2*j+1]+(u?0:inset));
    }
    indices.push(k,k+1,k+2,k+2,k+1,k+3);
  }
  for(let j=0;j<n-1;j++){
    join(j+1,j,false);join(count-n+j,count-n+j+1,false);
  }
  for(let j=0;j<outer.length-1;j++){
    join(j*n,(j+1)*n,true);join((j+2)*n-1,(j+1)*n-1,true);
  }
  return surface(points,tex,indices);
}

// Three hand-laid strands share the end pivots on each side of the tub.
function ropeBail(parent,sign,light,dark,knot) {
  const g=makeGroup(sign>0?'Starboard rope bail':'Port rope bail',parent,sign*.357,.439,0);
  const b=batch(g);
  const centre=new THREE.CatmullRomCurve3([[-.089,.021],[-.089,-.051],[-.076,-.124],
    [0,-.166],[.076,-.124],[.089,-.051],[.089,.021]].map(([z,y])=>vec(-y*sign*.08,y,z)));
  const frames=centre.computeFrenetFrames(66,false);
  for(let j=0;j<3;j++) {
    const path=[];
    for(let i=0;i<=66;i++){
      const t=i/66,a=tau*(t*8+j/3);
      const p=centre.getPointAt(t);
      p.addScaledVector(frames.normals[i],.0065*Math.cos(a));
      p.addScaledVector(frames.binormals[i],.0065*Math.sin(a));
      path.push(p);
    }
    b.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),66,.008,5,false),j===1?dark:light);
  }
  for(const z of [-.089,.089]){
    b.put(new THREE.CylinderGeometry(.018,.014,.016,12),knot,0,-.019,z);
    b.put(new THREE.SphereGeometry(.021,10,6).scale(1,.67,1),dark,0,.018,z);
    b.put(new THREE.TorusGeometry(.016,.005,5,10).rotateX(1.18),light,0,.019,z);
  }
  b.finish();
}

const sections=[[-.211,.003,.003],[-.204,.01,.013],[-.188,.017,.027],
    [-.165,.023,.04],[-.133,.029,.049],[-.108,.033,.053],[-.074,.035,.056],
    [-.023,.036,.056],[.031,.032,.05],[.081,.025,.036],[.123,.017,.022],
    [.155,.01,.013],[.167,.006,.013],[.169,.001,.001]];

// A flattened, tapered cross-section keeps the fish naturally laid on
// their sides. The salt covers most of the bottom flank and the gill edges.
function herring(batch,mat,x,y,z,heading,size,roll,skin){
  function add(geom,finish,dx=0,dy=0,dz=0){
    geom.translate(dx,dy,dz);
    const p=geom.attributes.position;
    for(let i=0;i<p.count;i++){
      const tip=Math.max(0,Math.abs(p.getX(i))-.137);
      p.setY(i,p.getY(i)-tip*.215);
    }
    geom.scale(size,size,size).rotateX(roll).rotateY(heading);
    batch.put(geom,finish,x,y,z);
  }
  const p=[],tex=[],indices=[];
  const steps=16;
  for(const [u,h,w] of sections){
    for(let j=0;j<=steps;j++){
      const a=j*tau/steps-pi*.5;
      const k=p.length/3;
      p.push(u,h*Math.cos(a),w*Math.sin(a));
      tex.push((u+.211)/.38,.5-.499*Math.sin(a));
      if(k>=steps+1&&j<steps) {
        const b=k-steps-1;
        indices.push(b,b+1,k,k,b+1,k+1);
      }
    }
  }
  add(surface(p,tex,indices),skin);

  function fin(points,height,color,t=.003,tilt=0){
    const shape=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false});
    g.translate(0,0,-t/2).rotateX(pi/2+tilt);
    add(g,color,0,height);
  }
  fin([[.148,-.006],[.168,-.016],[.216,-.049],[.215,-.027],[.191,0],
    [.218,.032],[.218,.043],[.162,.014],[.148,.006]],0,mat.fin,.006);
  fin([[-.055,-.051],[-.031,-.075],[.007,-.06],[.043,-.05],[-.031,-.044]],.001,mat.fin,.005);
  fin([[.074,.031],[.119,.041],[.111,.023]],.001,mat.fin,.004);
  fin([[.158,-.007],[.21,-.037],[.184,-.016]],.0032,mat.ray,.001);
  fin([[.158,.007],[.212,.034],[.183,.016]],.0032,mat.ray,.001);
  fin([[-.108,.006],[-.078,.002],[-.025,.028],[-.066,.03],[-.098,.014]],.035,mat.fin,.003,.15);
  const eyeX=-.164,eyeZ=-.008;
  add(new THREE.SphereGeometry(1,10,6).scale(.014,.006,.014),mat.iris,eyeX,.023,eyeZ);
  add(new THREE.SphereGeometry(1,10,5).scale(.009,.005,.009),mat.eye,eyeX,.027,eyeZ);
  add(new THREE.SphereGeometry(.0028,6,4),mat.glimmer,eyeX-.003,.0315,eyeZ-.002);
  const arc=new THREE.CatmullRomCurve3([
    vec(-.133,.013,-.044),vec(-.109,.03,-.026),vec(-.103,.034,0),
    vec(-.108,.028,.031),vec(-.127,.012,.047)]);
  add(new THREE.TubeGeometry(arc,10,.0019,5,false),mat.gill);
  const jaw=new THREE.CatmullRomCurve3([vec(-.21,.005,.003),vec(-.194,.014,.009),vec(-.175,.018,.017)]);
  add(new THREE.TubeGeometry(jaw,5,.0014,4,false),mat.gill);
}

// Open cured-fish tub, about 66 cm across by 52 cm high without its load.
// Pivot at the underside of the tub. The ropes swing clear for carrying.
export const view=[.39,1.00,1];

export function setState(root,active) {
  root.getObjectByName('Starboard rope bail').rotation.z=active?2.14:0;
  root.getObjectByName('Port rope bail').rotation.z=active?-2.14:0;
}

export function createProp(){
  const root=makeGroup('Salted fish cask');
  const rand=randomSequence(70703);
  const cask=makeGroup('Coopered tub',root);
  const packing=makeGroup('Salt pack and cured fish',root);
  const oak=material('Salt bleached oak with dockside stencil',0xffffff,.02,.69,staveMap(1707));
  const oakEnd=material('Waxed oak heads',0x966139,.04,.71,oakMap(217));
  const hoop=material('Blue black wrought hoops',0x354956,.49,.5);
  const edge=material('Tin grey rubbed edges',0x738587,.63,.39);
  const gold=material('Hammered copper rivets',0xc67d43,.66,.42);
  const rope=material('Flax rope light strands',0xd7a467,.04,.82);
  const shade=material('Tarred flax fibres',0x986336,.03,.78);
  const salt=material('Granular preserving salt',0xc8c1b3,.01,.89);
  const saltBright=material('Pale rock salt',0xe0dece,.015,.75);
  const saltCool=material('Sea salt in shadow',0xada89e,.04,.81);
  const fishSkin=scaleMap();
  const fish={
    blue:material('Blue silver mackerel skin',0xd1e5f5,.35,.34,fishSkin),
    green:material('Green silver mackerel skin',0xd4dcbe,.33,.36,fishSkin),
    fin:material('Slate blue fins',0x476578,.19,.49),
    ray:material('Faded fin rays',0x9dadaf,.29,.48),
    gill:material('Gill and jaw crease',0x805750,.06,.54),
    iris:material('Pale gold iris',0xecd18a,.24,.39),
    eye:material('Deep blue pupil',0x132836,.16,.28),
    glimmer:material('Pearl glint',0xfff9e6,.08,.29)
  };

  let b=batch(cask);
  for(let i=-9;i<9;i++) b.put(stave(i,.0035*rand()),oak);
  b.put(new THREE.CylinderGeometry(.266,.266,.033,54),oakEnd,0,.029,0);
  for(const [y,w] of [[.064,.055],[.137,.019],[.446,.056]]){
    const a=y-w/2,h=y+w/2,l=radiusAt(a),u=radiusAt(h);
    b.put(lathe([[l-.003,a],[l+.006,a],[l+.01,a+.003],[u+.01,h-.003],[u+.006,h],[u-.003,h]]),hoop);
    const r=radiusAt(h-.007);
    b.put(lathe([[r+.006,h-.009],[r+.011,h-.008],[r+.011,h-.005],[r+.006,h-.004]]),edge);
    if(w>.04){
      for(let i=0;i<12;i++){
        const a=tau*(i+.5)/12;
        const g=new THREE.SphereGeometry(.01,8,5).scale(1,1,.59).rotateY(a);
        b.put(g,gold,(radiusAt(y)+.01)*Math.sin(a),y,(radiusAt(y)+.01)*Math.cos(a));
      }
    }
  }
  for(const s of [-1,1]){
    for(const z of [-.089,.089]){
      const g=new THREE.CylinderGeometry(.013,.013,.062,10).rotateZ(pi/2);
      b.put(g,hoop,s*.317,.439,z);
      const washer=new THREE.CylinderGeometry(.023,.023,.012,12).rotateZ(pi/2);
      b.put(washer,gold,s*.307,.439,z);
      b.put(new THREE.TorusGeometry(.019,.006,6,14).rotateX(pi/2),hoop,s*.357,.439,z);
    }
    ropeBail(root,s,rope,shade,gold);
  }
  b.finish();

  b=batch(packing);
  const positions=[],uv=[],faces=[];
  const n=54;
  for(let i=0;i<=10;i++){
    const t=i/10;
    for(let j=0;j<n;j++){
      const a=j*tau/n, r=Math.max(t,.001)*.271;
      const k=positions.length/3;
      positions.push(r*Math.sin(a),.535-.023*t*t+(.013*rand()-.006)*t-.014*t**15,r*Math.cos(a));
      uv.push(.5+.48*t*Math.sin(a),.5+.48*t*Math.cos(a));
      if(i>0){
        const k1=j===n-1?k-n+1:k+1;
        faces.push(k-n,k,k1,k-n,k1,k1-n);
      }
    }
  }
  b.put(surface(positions,uv,faces),salt);
  b.put(new THREE.CylinderGeometry(.267,.27,.054,54),saltCool,0,.465,0);

  // Pack in alternating directions to nest tails between the wider heads.
  const catchOfDay=[
    [.008,.527,-.166,pi-.076,.775,.07,fish.green],
    [-.01,.533,-.059,.087,1.035,-.12,fish.blue],
    [.009,.539,.054,pi+.019,1.06,.155,fish.green],
    [-.014,.528,.158,-.087,.81,-.08,fish.blue]
  ];
  for(const row of catchOfDay) herring(b,fish,...row);

  outer: for(let i=0;i<514;i++) {
    const a=rand()*tau,r=Math.sqrt(rand())*.251,x=r*Math.sin(a),z=r*Math.cos(a);
    let h=.535-.023*(r/.271)**2-.014*(r/.271)**15;
    const scale=.005+.010*rand()**1.5;
    for(const [fx,fy,fz,yaw,size,roll] of catchOfDay){
      const u=((x-fx)*Math.cos(yaw)-(z-fz)*Math.sin(yaw))/size;
      const v=((x-fx)*Math.sin(yaw)+(z-fz)*Math.cos(yaw))/size;
      if(u<sections[0][0] || u>=sections[sections.length-1][0]) continue;
      const index=sections.findIndex(([px])=>px>u);
      const [x1,h1,w1]=sections[index-1], [x2,h2,w2]=sections[index];
      const f=(u-x1)/(x2-x1);
      const a=h1+(h2-h1)*f, b=w1+(w2-w1)*f;
      const sn=Math.sin(roll),cs=Math.cos(roll),width2=(a*sn)**2+(b*cs)**2;
      if(v*v>width2) continue;
      if(u<-.115 && Math.abs(v)<.032) continue outer;
      // Conform the salt to the tilted cross-section of the top flank.
      const top=((a*a-b*b)*sn*cs*v+a*b*Math.sqrt(width2-v*v))/width2;
      h=Math.max(h,fy+size*(top-.215*Math.max(0,Math.abs(u)-.137))-.24*scale-.001);
    }
    const crystal=i%3===2?new THREE.OctahedronGeometry(scale*.72):new THREE.BoxGeometry(scale,scale*.71,scale*.85);
    crystal.rotateY(rand()*tau).rotateX(rand()*.99).rotateZ(rand()*.7);
    b.put(crystal,[salt,saltCool,saltBright][i%3],x,h,z);
  }
  b.finish();
  return root;
}
