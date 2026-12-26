import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.24,.135,1];
const pi=Math.PI, tau=pi*2;

// Lithographic artwork for the public wall map. All routes and stops are fictional.
function chart(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=2400;canvas.height=1500;
  const c=canvas.getContext('2d');c.scale(1.5,1.5);
  let seed=51807;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const ink='#193b38',cream='#f5e4b8',gold='#d5a151',water='#84bbc0';
  const red='#bd3426',green='#27724c',blue='#1e4f91';
  function box(x,y,w,h,fill){
    c.fillStyle=fill;c.fillRect(x,y,w,h);
  }
  function rule(x,y,w,h,color,line=2){
    c.lineWidth=line;c.strokeStyle=color;c.strokeRect(x,y,w,h);
  }
  function stroke(path,color,w){
    c.lineWidth=w;c.strokeStyle=color;c.stroke(path);
  }
  function disk(x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function poly(points,fill){
    c.fillStyle=fill;c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();c.fill();
  }
  function text(str,x,y,size,color,style='bold',align='center',halo=0){
    c.font=style+' '+size+'px Georgia, serif';
    c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
    if(halo){c.strokeStyle=cream;c.lineWidth=halo;c.strokeText(str,x,y)}
    c.fillStyle=color;c.fillText(str,x,y);
  }
  box(0,0,1600,1000,cream);
  c.save();c.beginPath();c.rect(28,140,1544,715);c.clip();
  // Small land parcels and irregular crossings along the estuary.
  box(28,140,1544,715,'#f4e4bf');
  for(const [l,r,a] of [[0,431,-.15],[431,921,0],[921,1500,.21]]){
    c.save();c.beginPath();c.rect(l,140,r-l,720);c.clip();
    c.translate(l,140);c.rotate(a);
    for(let u=-180;u<850;u+=84) for(let v=-160;v<900;v+=54){
      const h=22+rand()*21,w=50+rand()*24;
      box(u,v,w,h,rand()<.65?'#e8d4ad':'#e2cda6');
      if(rand()<.5)box(u+5,v+5,w-10,h-10,'#efdeba');
    }
    c.restore();
  }
  for(const [x,y,w,h] of [[381,190,147,90],[908,173,195,126],[214,466,130,55],[717,485,122,83],[1028,480,161,94]]){
    box(x,y,w,h,'#b5c78a');rule(x,y,w,h,'#98ac74');
    for(let k=0;k<17;k++)disk(x+8+rand()*(w-16),y+8+rand()*(h-16),3+rand()*3,'#92ae73');
  }
  const river=new Path2D('M-10 610 C195 646 243 574 415 621 S697 680 883 624 Q1030 578 1218 655 L1276 655 L1276 493 L1366 493 L1366 376 L1608 376 L1608 890 L1248 890 L1248 767 Q955 668 811 730 C585 806 390 677 268 692 Q106 713 -10 690Z');
  stroke(river,'#557e78',10);stroke(river,'#cbe2c9',6);
  c.fillStyle=water;c.fill(river);
  c.save();c.clip(river);
  for(let i=0;i<260;i++)box(rand()*1600,374+495*rand(),14+rand()*75,1.8,'#a7d1c7');
  c.restore();
  for(let n=0;n<4;n++){
    rule(1277,516+n*48,114-(n%2)*36,19,'#527577',4);
    box(1275,516+n*48,115-(n%2)*36,19,'#e8d8ae');
  }
  for(const [x,y,len] of [[341,609,98],[587,633,125],[977,590,130]]){
    box(x-25,y,50,len,'#747967');box(x-21,y,42,len,cream);
    for(const i of [-1,1])for(const j of [0,len])disk(x+22*i,y+j,6,ink);
  }
  c.save();c.translate(791,683);c.rotate(-.18);
  text('R.  A L D E R',0,0,26,'#305862','italic');c.restore();
  text('OUTER',1475,501,25,'#305862','italic');
  text('HARBOUR',1475,533,25,'#305862','italic');
  // A little side-wheel harbour packet in the open water.
  c.save();c.translate(1422,763);
  poly([[-102,-12],[103,-12],[76,15],[-78,15]],ink);
  box(-62,-40,118,28,'#f6e6bb');box(-66,-42,129,7,ink);
  for(let x=-53;x<52;x+=18)box(x,-32,10,12,ink);
  box(-21,-78,22,36,red);box(-22,-82,24,9,ink);
  box(45,-99,4,64,ink);poly([[46,-98],[94,-91],[46,-81]],red);
  disk(-27,-8,18,cream);disk(-27,-8,14,red);disk(-27,-8,7,ink);
  for(const s of [-1,1])box(-87,24+s*5,167+s*17,3,'#457d83');
  c.restore();
  // Compass needle and traditional cartouche.
  disk(168,276,77,cream);disk(168,276,66,ink);disk(168,276,62,cream);
  for(let i=0;i<8;i++){
    c.save();c.translate(168,276);c.rotate(i*pi/4);
    const r=i%2?38:67;
    poly([[-10,0],[0,-r],[0,4]],i===0?red:ink);
    poly([[10,0],[0,-r],[0,4]],gold);c.restore();
  }
  disk(168,276,9,ink);text('N',168,181,31,ink);
  // Coloured lines are outlined to remain readable over masonry and water.
  c.lineCap='round';c.lineJoin='round';
  const routes=[
    [green,'M438 221 L522 221 Q587 221 587 286 L587 735 Q587 795 649 795 L1162 795'],
    [blue,'M148 564 L531 564 Q587 564 628 538 L760 452 Q800 425 800 385 L800 315 Q800 251 865 251 L1034 251 Q1098 251 1154 228 L1217 205 L1390 205'],
    [red,'M136 424 H1214 Q1264 424 1301 389 L1347 345 Q1373 317 1411 317 H1484']
  ];
  for(const [color,data] of routes){
    const p=new Path2D(data);stroke(p,cream,35);stroke(p,color,23);
  }
  function stop(x,y,color,name,tx,ty,transfer=false){
    disk(x,y,transfer?27:18,transfer?ink:color);
    disk(x,y,transfer?20:10,cream);
    if(transfer)disk(x,y,9,ink);
    text(name,tx,ty,transfer?37:32,ink,'bold','center',7);
  }
  stop(438,221,green,'North Park',438,174);
  stop(587,309,green,'Canal',505,310);
  stop(587,795,green,'Foundry',474,794);
  stop(908,795,green,'Salt Basin',908,750);
  stop(1162,795,green,'Shipyard',1162,749);
  stop(148,564,blue,'West Works',151,515);
  stop(364,564,blue,'Gas Yard',385,517);
  stop(587,564,blue,'Iron Bridge',457,615,true);
  stop(800,296,blue,'Union Hall',910,305);
  stop(1026,251,blue,'Museum',1013,204);
  stop(1390,205,blue,'Hilltop',1390,251);
  stop(136,424,red,'Mill End',143,382);
  stop(353,424,red,'Copper St.',353,380);
  stop(587,424,red,'Exchange',477,470,true);
  stop(800,424,red,'Central',903,376,true);
  stop(1027,424,red,'Chapel',1027,474);
  stop(1232,422,red,'East Quay',1190,379);
  stop(1484,317,red,'Ferry Pier',1471,362);
  c.restore();
  // Letterpress title with small electric tram elevations at each end.
  box(25,22,1550,118,ink);
  rule(33,30,1534,102,gold,2);
  text('ALDERPORT  TRAMWAYS',800,84,78,cream);
  for(const x of [162,1438]){
    c.save();c.translate(x,87);
    const trolley=new Path2D('M-65 16 H65 V-21 H-65 Z M-73 -23 H73 M-50 -32 H50 M-18 -32 L50 -45');
    stroke(trolley,gold,5);box(-64,1,128,11,gold);
    for(let i=-4;i<=4;i++)box(14*i-1,-18,3,19,gold);
    for(const s of [-1,1]){disk(40*s,22,10,gold);disk(40*s,22,5,ink)}
    c.restore();
  }
  rule(25,138,1550,720,ink,6);
  rule(13,11,1574,978,ink,5);rule(21,19,1558,962,gold,3);
  const key=[[red,'Mill End  –  Ferry Pier',80],[green,'North Park  –  Shipyard',575],[blue,'West Works  –  Hilltop',1090]];
  for(const [color,label,x] of key){
    box(x-25,910,86,16,color);disk(x+18,918,21,color);disk(x+18,918,11,cream);
    text(label,x+81,921,31,ink,'bold','left');
  }
  for(let k=0;k<14500;k++){
    box(1600*rand(),1000*rand(),.6+1.6*rand(),1.3,rand()<.6?'rgba(91,56,19,.062)':'rgba(252,225,168,.11)');
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.name='Alderport tramway network and fare lines';
  return map;
}

export function createProp(){
  const root=new THREE.Group();root.name='Alderport wall mounted tramway map';
  const batches=new Map();
  function material(name,color,metalness,roughness){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const frame=material('Bottle green baked enamel',0x225954,.43,.315);
  const shadow=material('Deep green rebate',0x163f3d,.42,.395);
  const iron=material('Oxidised wrought iron',0x455354,.62,.4);
  const bronze=material('Antique bronze trim',0xa57239,.66,.37);
  const brass=material('Burnished brass',0xe5b65f,.7,.31);
  const wood=material('Tongued oak backing',0xad7147,.15,.525);
  wood.vertexColors=true;
  if(typeof document!=='undefined'){
    const grain=document.createElement('canvas');
    grain.width=512;grain.height=768;
    const c=grain.getContext('2d');
    c.fillStyle='#f2e7dc';c.fillRect(0,0,512,768);
    for(let x=-8;x<530;x+=1.2){
      c.beginPath();
      for(let y=0;y<801;y+=10){
        c.lineTo(x+1.6*Math.cos(.033*y+.8*x)+Math.sin(.011*y+.26*x)*3.6,y);
      }
      c.strokeStyle='rgba(103,65,43,'+(.11+.09*Math.sin(53*x))+')';
      c.lineWidth=.72+.4*Math.cos(11*x);c.stroke();
    }
    wood.map=new THREE.CanvasTexture(grain);wood.map.name='Oak backing grain';
    wood.map.colorSpace=THREE.SRGBColorSpace;
  }
  const black=material('Recessed dark gasket',0x302b27,.19,.53);
  const print=material('Lithographed network plan',0xf0eadc,.01,.84);
  print.map=chart();
  function place(geo,m,x,y,z,rz=0,ry=0){
    geo.rotateZ(rz).rotateY(ry).translate(x,y,z).scale(.001,.001,.001);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  function extrusion(shape,m,x,y,z,d,b,rot=0){
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:5});
    g.translate(0,0,b-d/2);
    // Projected UV scale for the enamel faces and metal edging.
    const uv=g.attributes.uv;
    if(m===wood){
      const shades=[],tone=.85+.14*Math.cos(x*.055);
      for(let j=0;j<uv.count;j++){
        shades.push(tone,tone,tone);
        uv.setXY(j,.5+Math.sin(x*.04)*.36+uv.getX(j)/570,.5+uv.getY(j)/985);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
    }else for(let j=0;j<uv.count;j++)uv.setXY(j,.5+uv.getX(j)/1800,.5+uv.getY(j)/1800);
    place(g,m,x,y,z,rot);
  }
  function slab(m,x,y,z,w,h,d,r,b,rot=0){
    const a=w/2-b,f=h/2-b,p=new THREE.Shape();
    r=Math.min(a,f,r);
    p.moveTo(-a+r,-f);p.lineTo(a-r,-f);p.quadraticCurveTo(a,-f,a,r-f);p.lineTo(a,f-r);
    p.quadraticCurveTo(a,f,a-r,f);p.lineTo(r-a,f);p.quadraticCurveTo(-a,f,-a,f-r);
    p.lineTo(-a,r-f);p.quadraticCurveTo(-a,-f,r-a,-f);
    extrusion(p,m,x,y,z,d,b,rot);
  }
  function disc(m,x,y,z,r,d,n=24){
    place(new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),m,x,y,z);
  }
  function fixing(x,y,z,s=1){
    disc(bronze,x,y,z,11,5,16);
    disc(brass,x,y,z+3*s,8,6,16);
    place(new THREE.BoxGeometry(11,1.7,1.2),black,x,y,z+6*s,.67);
  }

  // Oak backing with flush cross straps and keyhole mounting plates.
  slab(shadow,0,530,-3,1600,1060,49,50,6);
  for(let i=-5;i<=5;i++)slab(wood,i*135,530,-31,134,982,16,4,2);
  for(const t of [-1,1]){
    const y=530+t*347;
    slab(iron,0,y,-45,1506,55,14,12,2);
    for(const x of [-704,-322,0,322,704])fixing(x,y,-53,-1);
    const x=573*t;
    slab(bronze,x,870,-56,72,142,10,20,2);
    disc(black,x,861,-62,15,3);
    slab(black,x,873,-62,12,42,3,4,1);
    for(const yy of [817,920])fixing(x,yy,-63,-1);
  }
  // Recessed print lies just inside the gasket. All bezels are separate cast steps.
  slab(bronze,0,530,19,1587,1047,18,47,3);
  slab(frame,0,530,31,1576,1036,27,45,5);
  slab(shadow,0,530,44,1495,955,18,18,3);
  slab(brass,0,530,53,1476,936,12,13,2);
  slab(black,0,530,58,1454,914,9,8,2);
  place(new THREE.PlaneGeometry(1440,900),print,0,530,63);
  for(const s of [-1,1]){
    slab(frame,767*s,530,48,34,954,13,15,3);
    slab(bronze,767*s,530,55,4,798,4,1,.8);
    slab(frame,0,530+497*s,48,1484,31,13,13,3);
    slab(bronze,0,530+497*s,55,1306,4,4,1,.8);
    fixing(766*s,530,58);
    for(const t of [-1,1]){
      const x=756*s,y=530+486*t;
      disc(bronze,x,y,51,28,14);
      disc(frame,x,y,60,23,9);
      fixing(x,y,66);
    }
  }
  // The winged wheel is cast into the pediment and picked out in gold.
  const crest=new THREE.Shape();
  crest.moveTo(-255,0);crest.lineTo(-255,28);
  crest.bezierCurveTo(-125,28,-101,135,0,135);
  crest.bezierCurveTo(101,135,125,28,255,28);
  crest.lineTo(255,0);crest.closePath();
  extrusion(crest,shadow,0,1012,4,63,6);
  extrusion(crest,frame,0,1013,39,32,4);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const length=87-j*16;
      slab(brass,s*(38+length/2),1076-j*14,59,length,9,9,3,1.5,.09*s);
    }
  }
  disc(bronze,0,1078,57,57,11,40);
  disc(shadow,0,1078,64,51,9,40);
  place(new THREE.TorusGeometry(39,4,8,36),brass,0,1078,71);
  for(let j=0;j<4;j++)slab(brass,0,1078,70,76,5,7,1,.8,j*pi/4);
  disc(brass,0,1078,74,12,10);
  disc(bronze,0,1078,80,6,5);
  for(const [m,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
