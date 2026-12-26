import * as THREE from 'three';

export const view = [.73,.49,1];

// 2 m x 2 brick courses, bedded through the .35 m wall. Origin at
// the centre of the 1.60 m sash seat. The weather face projects to +Z.
// The two consoles bear on the exposed wall below the sill at z=.175.
const PI=Math.PI;
const V=(...p)=>new THREE.Vector3(...p);

// Local, repeatable split-granite grain with small mica flecks, open pores
// and shallow horizontal tooling marks. One tile represents half a metre.
function stoneMap(random){
  if (typeof document==='undefined') return null;
  const tile=document.createElement('canvas');
  tile.width=tile.height=512;
  const ctx=tile.getContext('2d');
  ctx.fillStyle='#eeeae4';
  ctx.fillRect(0,0,512,512);
  for(let i=0;i<400;i++){
    const x=random()*512,y=random()*512;
    const g=ctx.createRadialGradient(x,y,0,x,y,18+random()*15);
    const c=i%2?'115,91,67':'255,252,238';
    g.addColorStop(0,'rgba('+c+',.10)');g.addColorStop(1,'rgba('+c+',0)');
    ctx.fillStyle=g;ctx.fillRect(x-34,y-34,68,68);
  }
  for(let i=0;i<23200;i++){
    const x=random()*512,y=random()*512,r=.48+random()**3*2.4;
    ctx.fillStyle=['#65524936','#9684714a','#fffbedaa','#74645736','#ffffffa1'][i%5];
    ctx.beginPath();ctx.ellipse(x,y,r,r*(.27+random()*.68),random()*PI,0,2*PI);ctx.fill();
  }
  for(let i=0;i<415;i++){
    const x=random()*512,y=random()*512;
    ctx.strokeStyle=i%3?'#89766625':'#ffffff5c';
    ctx.lineWidth=.4+random();
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+random()*18,y+random()*3-1);ctx.stroke();
  }
  const tex=new THREE.CanvasTexture(tile);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();root.name='Dressed granite window sill';
  let seed=55806;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const pores=stoneMap(random);
  const granite=(name,color,roughness=.83)=>new THREE.MeshStandardMaterial({
    name,color,roughness,map:pores,vertexColors:true
  });
  const stone=granite('Warm granite sill stone',0x998f80);
  const polish=granite('Rubbed granite wash and fillets',0xb3a794,.71);
  const cut=granite('Chisel finished stone margins',0xaa9b87);
  const shadow=granite('Recessed granite tooling',0x786c5b,.91);
  const nosing=granite('Pale honed nosing',0xc4b7a1,.69);
  const seam=granite('Hydraulic lime joints',0x655d51,.96);
  const batches=new Map();
  function add(m,g,center,rot=[0,0,0],tint=1) {
    if(g.index) g=g.toNonIndexed();
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(...center));
    const p=g.attributes.position,n=g.attributes.normal;
    if(!batches.has(m)) batches.set(m,{position:[],normal:[],uv:[],color:[]});
    const bucket=batches.get(m);
    for(let i=0;i<p.count;i+=3){
      const unit=new THREE.Triangle(...[0,1,2].map(k=>V().fromBufferAttribute(p,i+k))).getNormal(V());
      const X=Math.abs(unit.x),Y=Math.abs(unit.y),Z=Math.abs(unit.z);
      if(unit.lengthSq()<.8)continue;
      for(let k=i;k<i+3;k++){
        const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
        const nx=n.getX(k),ny=n.getY(k),nz=n.getZ(k);
        const foot=1-.16*Math.max(0,Math.min(1,(-y-.04)/.42));
        const damp=1-.09*Math.cos(6.2*x+2*z)*Math.min(1,Math.max(0,(-y-.07)*9));
        const t=foot*damp*tint;
        bucket.position.push(x,y,z);bucket.normal.push(nx,ny,nz);
        bucket.uv.push(2*(X>Y&&X>Z?z:x),2*(Y>X&&Y>Z?z:y));
        bucket.color.push(t,t*(1-.025*Math.cos(x*5)),t*(1-.038*Math.cos(x*7)));
      }
    }
    g.dispose();
  }
  function section(m,coords,x,width,b=.003,tint=1){
    // A single cross-section runs through the full stone, including the drip.
    const path=new THREE.Shape(coords.map(([z,y])=>new THREE.Vector2(-z,y)));
    const g=new THREE.ExtrudeGeometry(path,{depth:width-2*b,bevelThickness:b,bevelSize:b,bevelSegments:1});
    add(m,g,[x-width/2+b,0,0],[0,PI/2,0],tint);
  }
  function course(m,x,y,z,w,h,d,b=.003,tint=1){
    section(m,[[z-d/2+b,y-h/2+b],[z+d/2-b,y-h/2+b],[z+d/2-b,y+h/2-b],[z-d/2+b,y+h/2-b]],x,w,b,tint);
  }
  function stud(m,x,y,z,r1,r2,d,n=24){
    add(m,new THREE.CylinderGeometry(r2,r1,d,n),[x,y,z],[PI/2,0,0]);
  }
  // The sash rests on an uninterrupted level seat. Beyond the rebate,
  // the water table falls 46 mm and ends in a rounded, undercut lip.
  section(polish,[[-.171,-.004],[.107,-.004],[.112,-.010],[.119,-.012],[.152,-.012],
    [.336,-.047],[.351,-.052],[.359,-.061],[.362,-.073],[.359,-.085],[.351,-.094],
    [.338,-.098],[.324,-.098],[.321,-.084],[.31,-.084],[.307,-.098],[-.171,-.098]],0,2,.004);
  // Return stools beneath the jambs continue the level bed past the wash.
  for(const s of [-1,1]){
    section(polish,[[.109,-.021],[.109,-.003],[.24,-.003],[.257,-.009],[.268,-.02],[.268,-.042]],
      s*.90,.2,.003,.98);
  }
  section(stone,[[-.171,-.106],[.305,-.106],[.305,-.119],[.293,-.126],
    [.283,-.135],[.276,-.147],[.274,-.159],[.269,-.169],[.253,-.18],
    [.223,-.18],[.223,-.226],[.231,-.233],[.231,-.246],[-.171,-.246]],0,2,.004);
  course(nosing,0,-.108,.301,1.995,.014,.027,.002);
  course(cut,0,-.178,.247,1.988,.023,.064,.0035);
  course(shadow,0,-.194,.224,1.968,.009,.014,.0015);
  course(cut,0,-.241,.221,1.994,.018,.044,.003);
  // Underside throating is darkened where the stone stays wet.
  course(shadow,0,-.089,.3155,1.982,.009,.008,.001);
  // Shallow drafted margins on the apron's frieze. The central field is
  // interrupted by smooth bands at the two springing points.
  for(const s of [-1,1]){
    const x=s*.782;
    course(cut,x,-.211,.231,.286,.056,.025,.004);
    course(seam,x,-.253,.237,.268,.008,.136,.0015);
    // The brackets are backed flat against the masonry. A double curve
    // carries the projecting shelf into the vertical bearing face.
    section(stone,[[.179,-.275],[.328,-.275],[.328,-.346],[.32,-.366],
      [.304,-.386],[.282,-.399],[.257,-.409],[.238,-.423],[.225,-.442],
      [.22,-.465],[.22,-.5],[.179,-.5]],x,.22,.0045);
    course(cut,x,-.266,.262,.284,.027,.176,.004);
    course(nosing,x,-.289,.261,.252,.024,.172,.004);
    course(cut,x,-.492,.206,.231,.032,.062,.0035);
    course(polish,x,-.516,.207,.197,.024,.064,.0035);
    // Subtle panel relief on the cheeks follows the scroll of each corbel.
    for(const j of [-1,1]){
      section(cut,[[.194,-.309],[.313,-.309],[.313,-.342],[.301,-.367],
        [.278,-.387],[.243,-.399],[.218,-.424],[.208,-.449],[.194,-.449]],
        x+j*.111,.009,.002);
    }
    course(shadow,x,-.337,.333,.181,.064,.009,.003);
    course(cut,x,-.337,.34,.168,.055,.012,.003);
    stud(stone,x,-.337,.35,.035,.031,.014);
    stud(nosing,x,-.337,.36,.028,.021,.011);
    stud(polish,x,-.337,.367,.015,.009,.008,8);
    for(const d of [-1,1]){
      course(polish,x+d*.056,-.337,.348,.023,.025,.009,.003);
    }
  }
  for(const [m,data] of batches){
    const g=new THREE.BufferGeometry();
    for(const [key,a] of Object.entries(data))g.setAttribute(key,new THREE.Float32BufferAttribute(a,key==='uv'?2:3));
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}

