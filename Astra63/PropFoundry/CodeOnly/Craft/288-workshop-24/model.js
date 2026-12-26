import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.435,.624,1];

// Quarter-sawn timber. Texture coordinates below follow individual boards.
function boardGrain(){
  if(typeof document==='undefined')return null;
  const sheet=document.createElement('canvas');
  sheet.width=1024; sheet.height=256;
  const ctx=sheet.getContext('2d');
  let state=288;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#f2ece4';ctx.fillRect(0,0,1024,256);
  for(let i=0;i<520;i++){
    const y=rand()*278-12, x0=rand()*1150-210, w=54+rand()*662;
    ctx.beginPath();
    for(let j=0;j<64;j++){
      const x=x0+w*j/63;
      const flow=Math.sin(.016*x+.069*y)*1.5+Math.sin(.006*x+.03*y)*3.1
        +(y-119)*.47*Math.exp(-((x-388)**2/13000+(y-119)**2/2000));
      ctx.lineTo(x,y+flow);
    }
    ctx.strokeStyle=i%3?'rgba(137,90,56,.23)':'rgba(255,255,234,.48)';
    ctx.lineWidth=.3+rand()**4*2.4;ctx.stroke();
  }
  for(let i=0;i<1200;i++){
    ctx.fillStyle='rgba(104,70,51,.19)';
    ctx.fillRect(rand()*1024,rand()*256,1+rand()*5,.68);
  }
  const tex=new THREE.CanvasTexture(sheet);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.MirroredRepeatWrapping;
  tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Machinist’s pattern and fastener chest';
  const grain=boardGrain();
  const mat=(name,color,metalness=.23,roughness=.45,map=null)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const timber=(name,color)=>mat(name,color,.035,.49,grain);
  const oak=timber('Quartersawn oak',0xcd854d),
    deep=timber('Dark walnut molding',0x753f26),
    trim=timber('Rubbed oak bevels',0xe1a568),
    bare=timber('Unstained drawer box',0xdda86a),
    boards=[oak,timber('Seasoned oak',0xbd7440),timber('Shellacked oak',0xd28a4e),timber('Aged oak',0xc17a46)],
    pine=timber('Weathered pine back',0x8b5937),
    body=mat('Bottle green case',0x294c49),
    reveal=mat('Recessed green paint',0x213d3f),
    raised=mat('Waxed green molding',0x38605b),
    voids=mat('Drawer recess',0x211b18,.02,.76),
    iron=mat('Blackened iron corner guards',0x353c40,.63,.43),
    bronze=mat('Patinated cast brass',0x855128,.52,.42),
    honey=mat('Lacquered brass',0xba7936,.62,.365),
    brass=mat('Burnished edges',0xe8af5c,.74,.29),
    zinc=mat('Machined steel',0x869397,.65,.34),
    bright=mat('Tin plated steel',0xc0c3b6,.63,.29),
    paper=mat('Ivory card slips',0xe7dbb2,0,.76);
  function mesh(g,m,x,y,z){
    const obj=new THREE.Mesh(g,m);
    obj.position.set(x,y,z);root.add(obj);
    return obj;
  }
  let seq=0;
  function box(m,x,y,z,w,h,d,r=0,axis='x'){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map){
      const p=g.attributes.position,uv=g.attributes.uv;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i),v=p.getY(i),l=p.getZ(i);
        const a=axis==='x'?u:axis==='y'?v:l;
        const b=axis==='x'?v-l:axis==='y'?u+l:v+u;
        uv.setXY(i,seq*.36+1.46*a,seq*.253+5.62*b);
      }
      seq++;
    }
    return mesh(g,m,x,y,z);
  }
  function pin(m,x,y,z,r,d,axis='z',n=10){
    const o=mesh(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z);
    if(axis==='z')o.rotation.x=Math.PI/2;
    if(axis==='x')o.rotation.z=Math.PI/2;
    return o;
  }
  function polygon(m,outline,x,y,z,d){
    const s=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    return mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,x,y,z);
  }
  // Feet, stepped base and inset back boards.
  for(const a of [-1,1])for(const b of [-1,1]){
    box(deep,a*.493,.035,b*.187,.137,.07,.112,.012);
    box(iron,a*.493,.008,b*.187,.138,.016,.114,.005);
  }
  box(body,0,.074,0,1.183,.053,.536,.009);
  box(deep,0,.104,0,1.172,.032,.528,.008);
  box(raised,0,.119,0,1.151,.018,.514,.004);
  box(voids,0,.535,-.03,1.103,.839,.419,.003);
  for(let i=0;i<8;i++){
    box(pine,(i-3.5)*.137,.535,-.236,.136,.82,.022,.003,'y');
  }
  for(const a of [-1,1]){
    box(body,0,.533+a*.388,-.25,1.142,.064,.019,.005);
    for(const x of [-.49,-.25,0,.25,.49])pin(bronze,x,.533+a*.388,-.261,.006,.007,'z',8);
  }
  // Recessed panels, bead molding and a folding bail on each side.
  for(const s of [-1,1]){
    const X=s*.556;
    box(reveal,X,.535,0,.03,.828,.5,.003);
    box(body,X+s*.015,.534,0,.013,.623,.3,.006);
    for(const k of [-1,1]){
      box(body,X+s*.011,.535,k*.211,.041,.836,.08,.005);
      box(raised,X+s*.02,.534,k*.16,.017,.662,.021,.006);
      box(body,X+s*.013,.535+k*.378,0,.034,.081,.42,.005);
      box(raised,X+s*.02,.534+k*.325,0,.018,.022,.328,.005);
      box(iron,X+s*.031,.535+k*.374,0,.01,.032,.463,.004);
      for(const a of [-1,1]){
        pin(honey,X+s*.038,.535+k*.374,a*.201,.008,.006,'x');
      }
      pin(bronze,X+s*.028,.592,k*.094,.033,.018,'x',16);
      pin(honey,X+s*.043,.592,k*.094,.018,.021,'x',12);
    }
    const arc=[[.592,-.094],[.53,-.106],[.495,-.083],[.489,0],[.495,.083],[.53,.106],[.592,.094]];
    const path=new THREE.CatmullRomCurve3(arc.map(([y,z])=>new THREE.Vector3(X+s*.049,y,z)));
    mesh(new THREE.TubeGeometry(path,18,.009,8,false),honey,0,0,0);
    pin(bronze,X+s*.05,.49,0,.015,.119,'z');
  }
  // Deep crown with a two-board oak worktop.
  box(body,0,.951,0,1.168,.033,.53,.006);
  box(deep,0,.971,0,1.19,.026,.548,.006);
  box(trim,0,.983,0,1.198,.012,.552,.004);
  box(oak,0,1.006,.1355,1.219,.044,.27,.008);
  box(boards[3],0,1.006,-.1355,1.219,.044,.27,.008);
  for(const s of [-1,1])for(const a of [-1,1]){
    box(iron,s*.577,1.007,a*.269,.065,.046,.008,.003);
    box(iron,s*.607,1.007,a*.232,.008,.046,.078,.003);
    pin(brass,s*.568,1.007,a*.275,.007,.006);
    pin(brass,s*.612,1.007,a*.215,.007,.006,'x');
  }
  for(let j=0;j<6;j++)box(body,0,.12+j*.165,.217,1.091,.015,.068,.002);
  for(let i=-1;i<=1;i++){
    const h=i?.66:.826;
    box(body,i*.27,.943-h*.5,.215,.015,h,.076,.002);
  }
  // Pressed brass bin pulls with rolled edges and slotted card holders.
  function pull(x,y,z){
    const plate=[[-.081,-.014],[-.087,-.006],[-.087,.006],[-.079,.013],[-.055,.014],[-.046,.028],[-.022,.036],[.022,.036],[.046,.028],[.055,.014],[.079,.013],[.087,.006],[.087,-.006],[.08,-.014]];
    polygon(bronze,plate,x,y,z,.006);
    for(const s of [-1,1]){
      pin(brass,x+s*.074,y,z+.007,.006,.005,'z',8);
      box(iron,x+s*.074,y,z+.01,.008,.0018,.001).rotation.z=s*.42;
    }
    const cup=mesh(new THREE.SphereGeometry(1,12,4,0,Math.PI,0,Math.PI/2),honey,x,y-.008,z+.005);
    cup.scale.set(.059,.041,.037);
    const edge=Array.from({length:11},(_,i)=>new THREE.Vector3(x+.059*Math.cos(i*Math.PI/10),y-.008,z+.005+.037*Math.sin(i*Math.PI/10)));
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),10,.003,6,false),brass,0,0,0);
    box(bronze,x,y+.065,z+.003,.131,.039,.007);
    box(honey,x,y+.065,z+.007,.126,.036,.004);
    box(iron,x,y+.065,z+.009,.111,.028,.003);
    box(paper,x,y+.065,z+.011,.105,.022,.002);
  }
  function bore(m,x,y,z,r,d,n,angle){
    const circle=(r,k)=>Array.from({length:k},(_,i)=>new THREE.Vector2(r*Math.cos(2*Math.PI*i/k),r*Math.sin(2*Math.PI*i/k)));
    const sh=new THREE.Shape(circle(r,n));
    sh.holes.push(new THREE.Path(circle(.48*r,10)));
    const o=mesh(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),m,x,y,z);
    o.rotation.set(-Math.PI/2,0,angle);
  }
  for(let row=0;row<5;row++){
    const big=row===0,y=.2025+.165*row;
    for(let i=0;i<(big?2:4);i++){
      const x=(i-(big?.5:1.5))*(big?.54:.27);
      const open=row===2&&i===2?.296:row===4&&i===0?.218:0;
      const width=big?.518:.249,z=.26+open;
      const face=boards[(i+row*2+Math.floor(row/2))%4];
      box(deep,x,y,z-.018,width,.148,.034,.004);
      box(face,x,y,z-.003,width-.006,.143,.021,.006);
      if(big){
        for(const s of [-1,1])pull(x+s*.135,y-.021,z+.008);
      }else{
        pull(x,y-.021,z+.008);
      }
      if(!open)continue;
      box(voids,x,y,.224,.247,.143,.079);
      box(bare,x,y-.059,z-.198,.225,.014,.341,.003);
      for(const s of [-1,1]){
        box(bare,x+s*.109,y-.005,z-.214,.015,.116,.363,.003,'z');
        for(const a of [-1,1])box(deep,x+s*.117,y+a*.028,z-.045,.004,.017,.024);
      }
      box(deep,x,y-.028,z-.16,.198,.061,.244);
      if(row===2){
        box(oak,x,y+.021,z-.157,.206,.067,.011,.003);
        for(let j=0;j<3;j++)for(let k=0;k<2;k++){
          const X=x+(j-1)*.064,Z=z-.066-.054*k;
          for(let h=0;h<3;h++)bore(j===1&&k===1?zinc:honey,X,y+.003+h*.016,Z,.029,.016,6,j*.64+k*.88+h*.02);
          bore(bright,X,y+.004,Z-.116,.027,.016,12,k*.5);
          bore(zinc,X,y+.02,Z-.116,.027,.013,12,k*.5);
        }
      }else{
        for(let k=0;k<5;k++){
          const X=x+(k-2)*.038;
          pin(zinc,X,y+.019,z-.127,.012,.111);
          pin(k%2?bright:honey,X,y+.019,z-.171,.019,.023,'z',6);
          for(let j=0;j<7;j++)pin(bright,X,y+.019,z-.079-j*.007,.0135,.003,'z',8);
        }
      }
    }
  }
  // Batch the many small fittings with their matching finishes.
  const pieces=new Map();
  for(const part of root.children){
    part.updateMatrix();
    const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry;
    if(!pieces.has(part.material))pieces.set(part.material,[]);
    pieces.get(part.material).push(g.applyMatrix4(part.matrix));
  }
  root.clear();
  for(const [finish,geometries] of pieces){
    const g=mergeGeometries(geometries,false);
    mesh(g,finish,0,0,0).name=finish.name;
  }
  return root;
}
