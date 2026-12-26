import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.177,1,.478];

export function setState(root,active){
  // The upper thumb rest descends as the toothed edge lifts off the sheets.
  root.getObjectByName('Spring clip lever').rotation.x=active?-.26:0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Dock foreman work order clipboard';
  // Workshop dimensions below in millimetres. The board lies flat on a desk.
  const desk=new THREE.Group(); desk.name='Writing board';
  desk.rotation.x=-Math.PI/2; desk.scale.setScalar(.001); root.add(desk);
  const clamp=new THREE.Group(); clamp.name='Spring clip lever';
  clamp.position.set(-10,143,21.1);desk.add(clamp);
  const pencil=new THREE.Group();pencil.name='Removable carpenter pencil';
  pencil.position.set(111,-9,18.1);desk.add(pencil);
  const tau=2*Math.PI;
  let seed=2018;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function paint(w,h,draw){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    return t;
  }
  function stationery(ctx,W,H){
    ctx.fillStyle='#fff4d9';ctx.fillRect(0,0,W,H);
    const ink='#244f54', light='#658584', pen='#203f5a', red='#ad3c29';
    for(let j=0;j<22000;j++){
      ctx.fillStyle='rgba(130,71,27,'+rand()*.12+')';
      ctx.fillRect(rand()*W,rand()*H,rand()*3,rand()*2);
    }
    const shade=ctx.createLinearGradient(0,0,W,H);
    for(const [p,col] of [[0,'#d3994a58'],[.18,'#ffe5b200'],[.4,'#95531809'],[.78,'#ffedbb00'],[1,'#ac6b3037']])shade.addColorStop(p,col);
    ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
    const cast=ctx.createLinearGradient(0,0,0,204);
    cast.addColorStop(0,'#72502e55');cast.addColorStop(1,'#594b3300');
    ctx.fillStyle=cast;ctx.fillRect(271,0,678,204);
    function type(s,x,y,n,style='bold',col=ink,align='left',family='Georgia,serif'){
      ctx.font=style+' '+n+'px '+family;ctx.textAlign=align;ctx.fillStyle=col;ctx.fillText(s,x,y);
    }
    function line(x1,y1,x2,y2,d=3,col=ink){
      ctx.strokeStyle=col;ctx.lineWidth=d;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    }
    function border(x,y,w,h,d=3,col=ink){
      ctx.lineWidth=d;ctx.strokeStyle=col;ctx.strokeRect(x,y,w,h);
    }
    function disk(x,y,r,d=3,col=ink,fill=null){
      ctx.beginPath();ctx.arc(x,y,r,0,tau);
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      ctx.lineWidth=d;ctx.strokeStyle=col;ctx.stroke();
    }
    function arrow(x,y,sign){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+22*sign,y+6);ctx.lineTo(x+22*sign,y-6);ctx.closePath();
      ctx.fillStyle=pen;ctx.fill();
    }
    function size(x1,x2,y,label){
      line(x1,y,x2,y,2,pen);arrow(x1,y,1);arrow(x2,y,-1);
      type(label,(x1+x2)/2,y-11,33,'italic bold',pen,'center');
    }
    // Letterpress heading and the yard's crossed hawser and anchor device.
    border(49,64,W-98,H-117,5);
    border(59,74,W-118,H-137,2);
    disk(161,239,79,6);disk(161,239,68,2);disk(161,195,10,7);
    line(161,206,161,286,10);line(128,217,194,217,10);
    ctx.beginPath();ctx.moveTo(118,245);ctx.bezierCurveTo(127,292,195,292,204,245);ctx.stroke();
    for(const x of [118,204]){
      ctx.beginPath();ctx.moveTo(x,231);ctx.lineTo(x-14,255);ctx.lineTo(x+14,255);ctx.fillStyle=ink;ctx.fill();
    }
    type('R I V E R G A T E   D O C K   W O R K S',612,208,31,'bold',ink,'center');
    type('WORK ORDER',612,306,86,'bold',ink,'center');
    type('No.',1065,218,35,'italic bold',ink,'center');
    type('0427',1065,282,62,'bold',red,'center');
    line(59,349,1165,349,7);line(59,359,1165,359,2);
    line(59,456,1165,456);line(59,559,1165,559,5);
    line(764,361,764,558);
    type('YARD',87,415,27);type('DATE',787,415,27);
    type('JOB',87,518,27);type('BAY',787,518,27);
    function script(text,x,y,n) {
      ctx.save();ctx.translate(x,y);ctx.rotate(-.024);
      type(text,0,0,n,'italic',pen,'left','Georgia,serif');ctx.restore();
    }
    script('East Pump House',212,431,54);
    script('14 Apr. 1904',886,427,43);
    script('Steam pipe renewal',212,531,52);
    script('No. 3',901,530,47);
    // Workshop elevation with a hatched section and a six-hole flange end view.
    ctx.fillStyle='#63837e12';ctx.fillRect(60,561,1104,575);
    type('FIG.  7',89,612,32);
    type('F L A N G E D    S P O O L',613,613,27,'bold',ink,'center');
    type('N.T.S.',1038,612,25);
    for(const x of [161,621]){
      line(x,693,x,790,2,light);
      border(x===161?161:574,746,47,259,7,pen);
      border(x===161?143:621,768,18,215,4,pen);
      const x0=x===161?163:576;
      for(let y=751;y<869;y+=13)line(x0,y+6,x0+39,y-4,2,light);
    }
    size(161,621,710,'18 IN.');
    border(209,798,364,151,7,pen);
    for(let x=211;x<543;x+=19)line(x,825,x+25,799,2,light);
    line(209,829,574,829,4,pen);
    line(144,914,642,914,3,light);
    for(const x of [162,575]){
      border(x,771,45,17,3,pen);border(x,956,45,17,3,pen);
    }
    line(250,949,312,966,3,pen);line(312,966,445,966,3,pen);
    type('CAST IRON',358,1006,29,'italic',pen,'center');
    for(const r of [153,143,87,65])disk(921,869,r,r===153?7:4,pen);
    ctx.setLineDash([15,8,3,8]);
    disk(921,869,118,2,light);line(92,875,693,875,3,pen);
    line(720,869,1120,869,3,pen);line(921,671,921,1055,3,pen);
    ctx.setLineDash([]);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      disk(921+118*Math.cos(a),869+118*Math.sin(a),15,4,pen,'#fff4d9');
    }
    type('SECTION  A – A',390,1092,29,'bold',ink,'center');
    type('END  VIEW',921,1092,29,'bold',ink,'center');
    // Inked job routing and tally columns.
    line(59,1137,1165,1137,5);line(59,1205,1165,1205,3);
    for (const y of [1306,1407,1508])line(60,y,1165,y,y===1508?4:2,ink);
    for (const x of [197,752])line(x,1139,x,1508);
    type('QTY.',88,1182,30);type('DESCRIPTION',238,1182,30);type('SHOP',810,1182,30);
    for(const [y,qty,desc,shop] of [[1274,'2','Cast and face flanges','Foundry'],[1375,'12','Fit bolts and nuts','Fitting'],[1476,'2','Test for leaks','Yard']]){
      script(qty,105,y,51);script(desc,227,y,50);script(shop,798,y,47);
    }
    type('FOREMAN',84,1560,25);
    line(256,1622,673,1622,2,light);
    ctx.save();ctx.translate(277,1614);ctx.rotate(-.13);
    type('J.  Harrow',0,0,73,'italic',pen);
    ctx.strokeStyle=pen;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-47,13);
    ctx.bezierCurveTo(169,-6,424,-15,369,5);ctx.bezierCurveTo(366,11,196,26,133,27);ctx.stroke();
    ctx.restore();
    // A worn vermilion inspector's rubber stamp.
    ctx.save();ctx.translate(917,1512);ctx.rotate(-.232);ctx.globalAlpha=.87;
    border(-206,-61,412,122,9,red);border(-195,-50,390,100,3,red);
    type('APPROVED',0,26,69,'bold',red,'center','Georgia,serif');
    for(let k=0;k<480;k++){
      ctx.fillStyle='#fff0d4a0';ctx.fillRect(rand()*420-210,rand()*124-62,rand()*5,rand()*3);
    }
    ctx.restore();
  }
  function veneer(ctx,w,h){
    ctx.fillStyle='#c6844e';ctx.fillRect(0,0,w,h);
    for(let k=0;k<2400;k++){
      const x=rand()*w,y=rand()*1.33*h-h*.42,l=10+rand()**3*h;
      ctx.strokeStyle=k%3?'rgba(81,33,8,'+(rand()*.34)+')':'rgba(255,226,146,'+(rand()*.55)+')';
      ctx.lineWidth=.5+rand()**3*4;ctx.beginPath();
      for(let j=0;j<32;j++){
        const t=y+l*j/31, u=x+4*Math.sin(t*.017+x*.12)+7*Math.sin(t*.005+x*.03);
        ctx.lineTo(u,t);
      }
      ctx.stroke();
    }
    for(let i=0;i<4;i++){
      const x=rand()*w,y=rand()*h;
      ctx.strokeStyle='#64280e43';
      for(let k=1;k<10;k++) {
        ctx.beginPath();ctx.ellipse(x,y,k*1.2,k*3,.12,0,tau);ctx.stroke();
      }
    }
  }
  const mat=(name,color,metalness=.42,roughness=.4,map=null)=>new THREE.MeshStandardMaterial(
    {name,color,metalness,roughness,map});
  const walnut=mat('Oiled quarter sawn oak','#dbbfb6',.05,.53,paint(768,1024,veneer));
  const ply=mat('End grain walnut laminate','#784129',.1,.61);
  const ebony=mat('Ebony stringing','#482513',.08,.57);
  const hide=mat('Saddle brown leather wear pads','#603622',.07,.8);
  const green=mat('Brunswick green enamel','#155950',.29,.37);
  const brass=mat('Brushed yellow brass','#d79643',.66,.34);
  const amber=mat('Tarnished bronze','#a56732',.68,.46);
  const buff=mat('Polished brass edges','#ecc169',.69,.29);
  const gun=mat('Gun blued spring steel','#354147',.63,.4);
  const plate=mat('Tempered hinge wire','#899493',.73,.31);
  const manila=mat('Manila backing slip','#cc985b',.02,.76);
  const blue=mat('Blue duplicate slip','#92bcc0',.03,.82);
  const writing=mat('Printed yard requisition','#e1dacd',0,.81,paint(1224,1752,stationery));
  const bond=mat('Unprinted linen paper','#efe4c4',0,.8);
  const cedar=mat('Exposed pencil cedar','#e1aa69',.01,.69);
  const maroon=mat('Red sealing lacquer','#a33c27',.21,.37);
  // Keep the pivoting jaw and the pencil independent of the backing.
  const batches=new Map();
  let assembly=desk;
  function part(m,g,x,y,z){
    if(!batches.has(assembly))batches.set(assembly,new Map());
    const bin=batches.get(assembly);
    if(!bin.has(m))bin.set(m,[]);
    g.translate(x,y,z);
    bin.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=.6,a=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    part(m,g.rotateZ(a),x,y,z);
  }
  function cyl(m,x,y,z,r,len,axis='z',n=20,t=r){
    const g=new THREE.CylinderGeometry(t,r,len,n);
    if(axis==='z')g.rotateX(Math.PI/2);
    if(axis==='x')g.rotateZ(-Math.PI/2);
    part(m,g,x,y,z);
  }
  function roundRect(w,h,r){
    const x=w*.5,y=h*.5;
    const shape=new THREE.Shape();
    shape.moveTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);shape.lineTo(x,y-r);
    shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);
    shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);shape.closePath();
    return shape;
  }
  function shapeMesh(shape,d,b,segments=6){
    const g=new THREE.ExtrudeGeometry(shape,{bevelEnabled:b>0,depth:d-2*b,
      bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:segments});
    return g.translate(0,0,b-d/2);
  }
  function ring(m,x,y,z,r,wire,axis='z',n=24){
    const g=new THREE.TorusGeometry(r,wire,7,n);
    if(axis==='x')g.rotateY(Math.PI/2);
    if(axis==='y')g.rotateX(Math.PI/2);
    part(m,g,x,y,z);
  }
  function screw(x,y,z,r=2.35,up=1,a=.41){
    cyl(amber,x,y,z,r+.8,.6,'z',16);
    cyl(buff,x,y,z+.36*up,r,.84,'z',16);
    box(gun,x,y,z+.798*up,1.42*r,.51,.095,0,a);
  }
  // Rounded laminate with leather skids, metal corner shoes and brass tacks.
  for(const s of [-1,1]){
    part(hide,shapeMesh(roundRect(220,13,4),1.9,.53),0,153*s,.95);
  }
  for(const [m,w,h,d,z] of [[ply,264,360,6,4.65],[ebony,264,360,1.23,8.125],[walnut,264,360,3.2,10.2]]){
    const slab=shapeMesh(roundRect(w,h,12),d,Math.min(.58,d*.4));
    const a=slab.attributes.position,uv=slab.attributes.uv;
    for(let i=0;i<a.count;i++)uv.setXY(i,a.getX(i)/266+.5,a.getY(i)/362+.5);
    part(m,slab,0,0,z);
  }
  const back=shapeMesh(roundRect(257,354,11),.81,.26);
  for(let i=0;i<back.attributes.position.count;i++){
    const p=back.attributes.position;
    back.attributes.uv.setXY(i,p.getX(i)/266+.5,p.getY(i)/362+.5);
  }
  part(walnut,back,0,0,1.41);
  const corner=new THREE.Shape();
  corner.moveTo(0,0);corner.lineTo(31,0);corner.quadraticCurveTo(45,0,45,14);
  corner.lineTo(45,39);corner.lineTo(40,39);corner.quadraticCurveTo(38,9,0,5);corner.closePath();
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const pinX=s*118,pinY=t*169;
      // A cast quarter round wraps around each board corner.
      for(const z of [1.43,12.24]){
        const patch=shapeMesh(corner,1.36,.42);
        if(s<0)patch.rotateY(Math.PI);
        if(t>0)patch.rotateX(Math.PI);
        part(brass,patch,s*88,t*180.6,z);
      }
      box(amber,132.3*s,153.5*t,6.81,1.85,26.4,10.62,.61);
      box(amber,104*s,180.4*t,6.81,31.5,1.85,10.62,.61);
      const curved=new THREE.CylinderGeometry(13.56,13.56,10.9,9,1,true,0,Math.PI/2);
      curved.rotateX(Math.PI/2);
      if(s<0)curved.rotateY(Math.PI);
      if(t>0)curved.rotateX(Math.PI);
      part(brass,curved,119.85*s,167.98*t,6.86);
      screw(pinX,pinY,13.06,2.14,1,.32*s*t);
      screw(pinX,pinY,.93,1.96,-1,-.72*s);
      cyl(amber,pinX,pinY,6.5,1.7,12.21);
    }
  }
  for(const s of [-1,1]) {
    box(ebony,-124*s,0,11.83,1.8,278,.19,0);
    box(brass,-121.9*s,0,11.81,.71,273,.12,0);
    box(ebony,0,166*s,1,153,1.3,.14,0);
  }
  // Three staggered yellow, blue and fine linen copies.
  for(const [m,x,y,w,h,z,a] of [[manila,-11,-9,212,302,12.29,-.023],[blue,-8,-11,209,297,13.12,.019],
    [bond,-10,-9,206,292,13.72,-.006]]){
    const slip=shapeMesh(roundRect(w,h,1.7),m===bond?.48:.89,.18);
    part(m,slip.rotateZ(a),x,y,z);
  }
  // A turned-up edge and a gentle curl in the lower right corner.
  const leaf=new THREE.PlaneGeometry(204,292,22,33);
  const pos=leaf.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)/102, y=pos.getY(i)/146;
    const curl=Math.max(0,(x-y-1.45)/.55);
    pos.setZ(i,.1+8.8*curl*curl+.62*Math.pow(Math.abs(x),8)*(.61-.36*y));
  }
  leaf.computeVertexNormals();
  const reverse=leaf.toNonIndexed();
  for(const attr of Object.values(reverse.attributes)){
    for(let i=0;i<attr.count;i+=3){
      for(let j=0;j<attr.itemSize;j++){
        const a=i*attr.itemSize+j,b=a+attr.itemSize,t=attr.array[a];
        attr.array[a]=attr.array[b];attr.array[b]=t;
      }
    }
  }
  reverse.computeVertexNormals();
  part(writing,leaf,-10,-9,13.99);
  part(bond,reverse,-10,-9,13.9);
  // Brass spine and pivot ears, riveted all the way through the board.
  part(amber,shapeMesh(roundRect(120,31,5),2,.55),-10,153,12.71);
  part(gun,shapeMesh(roundRect(111,23,5),.87,.31),-10,146,1.09);
  for (const s of [-1,1]){
    const x=-10+46*s;
    box(brass,x,144.5,17.51,8,12,9,1.12);
    cyl(brass,x,143,21.1,6,8,'x',24);
    screw(x,160,13.91,3,1,.83*s);
    screw(x,146,.898,2.35,-1,.53*s);
  }
  cyl(gun,-10,143,21.1,2.75,108,'x');
  for(const s of [-1,1]){
    cyl(buff,-10+53*s,143,21.1,4.3,3.4,'x');
    cyl(brass,-10+31*s,143,21.1,4.99,17,'x');
    cyl(amber,-10+40*s,143,21.1,5.21,2.3,'x');
    // Exposed torsion spring wound on the steel pin.
    const pts=[];
    for(let i=0;i<=64;i++){
      const angle=i*tau/12;
      pts.push(new THREE.Vector3(s*(7+.205*i),4.22*Math.sin(angle),4.22*Math.cos(angle)));
    }
    const path=new THREE.CatmullRomCurve3(pts);
    part(plate,new THREE.TubeGeometry(path,70,1.07,7,false),-10,143,21.1);
  }
  cyl(amber,-10,143,21.1,5.41,11,'x');
  assembly=clamp;
  const jaw=new THREE.Shape();
  jaw.moveTo(-39,0);jaw.lineTo(39,0);jaw.lineTo(42,-10);
  jaw.quadraticCurveTo(43,-14,53,-18);jaw.lineTo(53,-25);
  jaw.quadraticCurveTo(53,-26.8,50,-26.8);jaw.lineTo(-50,-26.8);
  jaw.quadraticCurveTo(-53,-26.8,-53,-25);jaw.lineTo(-53,-18);
  jaw.quadraticCurveTo(-43,-14,-42,-10);jaw.closePath();
  part(brass,shapeMesh(jaw,2.07,.47).rotateX(.184),0,0,0);
  box(amber,0,-25.55,-5.58,105,3.49,2.84,1.02);
  box(buff,0,-24.31,-3.72,104,1.26,1.34,.52);
  part(green,new RoundedBoxGeometry(72,10.4,.99,1,.44).rotateX(.184),0,-13.64,-1.15);
  box(buff,0,-14.04,-.61,54,1.12,.34,.14);
  for(const s of [-1,1])cyl(buff,31*s,-13.8,-.34,1.74,.86);
  for(let k=0;k<23;k++)box(gun,-48.4+4.4*k,-26.8,-6.22,2.9,1.47,1.09,.34);
  const thumb=new THREE.Shape();
  thumb.moveTo(-38.5,0);thumb.lineTo(38.5,0);thumb.lineTo(37.6,12);
  thumb.bezierCurveTo(31,17,33,34,20,35);thumb.lineTo(-20,35);
  thumb.bezierCurveTo(-33,34,-31,17,-37.6,12);thumb.closePath();
  const slot=new THREE.Path();slot.absellipse(0,20,14.3,7.6,0,tau,false,0);
  thumb.holes.push(slot);
  part(brass,shapeMesh(thumb,3.2,.69,10).rotateX(.394),0,0,0);
  for(const t of [-1,1]) {
    for(let k=0;k<4;k++){
      const v=12+k*3.4;
      const g=new RoundedBoxGeometry(13-k*1.85,1.37,1.15,1,.4);
      part(buff,g.rotateX(.394),23.35*t,v*Math.cos(.394)-.65,v*Math.sin(.394)+1.65);
    }
  }
  // Two spring loops retain an octagonal painted pencil beside the paper.
  assembly=desk;
  for(const s of [-1,1]){
    const y=s*65-9;
    box(amber,111,y,12.97,13.5,12.2,2.3,1.03);
    for(const d of [-1,1])ring(brass,111,y+d*4.1,18.1,5.72,.95,'y',22);
    box(brass,111,y,24.02,5.82,8.74,1.23,.53);
    box(buff,111,y,24.66,1.34,7.32,.53,.21);
  }
  assembly=pencil;
  cyl(green,0,0,0,5.21,212,'y',8);
  cyl(cedar,0,-114,0,1.12,16,'y',8,5.23);
  cyl(gun,0,-124,0,.16,4,'y',8,1.15);
  cyl(brass,0,109.3,0,5.27,10.2,'y',22);
  for(const y of [104.6,107.4,113.2])cyl(amber,0,y,0,5.47,1.1,'y');
  cyl(maroon,0,118.5,0,5.03,8.45,'y');
  cyl(buff,0,96.3,0,5.25,1.92,'y',8);
  for(const [parent,materials] of batches)for(const [material,parts] of materials){
    const mesh=new THREE.Mesh(mergeGeometries(parts),material);
    mesh.name=material.name;parent.add(mesh);
  }
  return root;
}
