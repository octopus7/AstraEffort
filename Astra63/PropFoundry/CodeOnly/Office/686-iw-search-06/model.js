import * as THREE from 'three';

export const view=[.29,1.75,1];
const PI=Math.PI, tau=PI*2;
const V=(...p)=>new THREE.Vector3(...p);
const w=170,d=106;

// The stationer's press, the manuscript and the postman's handstamp are
// drawn directly onto the laid paper. Coordinates throughout are millimetres.
function stationery(kind,random){
  if(typeof document==='undefined')return null;
  const image=document.createElement('canvas');
  const k=8;image.width=w*k;image.height=d*k;
  const c=image.getContext('2d');
  c.scale(k,k);
  const paper=c.createLinearGradient(0,0,34,d);
  paper.addColorStop(0,'#e2cb9d');paper.addColorStop(.25,'#f8e7c5');paper.addColorStop(.75,'#efdbb4');paper.addColorStop(1,'#e3c394');
  c.fillStyle=paper;c.fillRect(0,0,w,d);
  const ink='#365655', brass='#a57441';
  const line=(x0,y0,x1,y1,r,color)=>{
    c.strokeStyle=color;c.lineWidth=r;
    c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
  };
  const rule=(x,y,a,b,width,color)=>{
    c.lineWidth=width;c.strokeStyle=color;c.strokeRect(x,y,a,b);
  };
  const orbit=(x,y,r,l,color)=>{
    c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=l;c.stroke();
  };
  const type=(text,x,y,font,color,align='center')=>{
    c.font=font;c.fillStyle=color;c.textAlign=align;c.fillText(text,x,y);
  };
  function postmark(x,y,angle,colour) {
    c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=.69;
    orbit(0,0,14.2,.48,colour);orbit(0,0,12.9,.18,colour);
    for(const [str,arc,sign] of [['BELLHAVEN',1.97,1],['DOCKS',1.19,-1]]){
      [...str].forEach((ch,i)=>{
        c.save();c.rotate((i/(str.length-1)-.5)*arc*sign);
        type(ch,0,sign===1?-9:11.35,'bold 3.05px Georgia, serif',colour);
        c.restore();
      });
    }
    line(-11,-4.4,11,-4.4,.36,colour);line(-11,4.5,11,4.5,.36,colour);
    type('18 JUN',0,-.4,'bold 3.8px Georgia, serif',colour);
    type('1 9 0 4',0,3.3,'bold 3.2px Georgia, serif',colour);
    for(let j=0;j<4;j++){
      const y0=-4.5+j*3;
      c.beginPath();c.moveTo(12,y0);
      for(let i=0;i<2;i++)c.bezierCurveTo(18+i*13,y0-3,20+i*13,y0+3,25+i*13,y0);
      c.lineWidth=.39;c.strokeStyle=colour;c.stroke();
    }
    c.restore();
  }
  function engravedShip(x,y){
    c.save();c.translate(x,y);
    const path=(a,b,hue)=>{c.fillStyle=hue;c.beginPath();c.moveTo(...a);b.forEach(v=>c.lineTo(...v));c.closePath();c.fill()};
    path([-13,3],[[-9,4],[11,4],[13,2.8],[10,6.1],[-9,6.1]],ink);
    line(-.65,-10,-.65,4,.44,ink);line(-8,-6.7,-8,4,.34,ink);line(6,-6,6,4,.34,ink);
    const sail=(x,y,a,b)=>{
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-a*.82,y+1,x-a,y+b-2,x-a*.88,y+b);
      c.quadraticCurveTo(x-1.5,y+b-1,x,y+b+.2);
      c.closePath();c.strokeStyle=ink;c.lineWidth=.3;c.stroke();c.fillStyle='#52746b44';c.fill();
      for(let i=1;i<6;i++)line(x-i*.46,y+b-.9,x-i*.46,y+b-.2,.11,ink);
    };
    sail(-1.1,-7.7,6.4,4.8);sail(-1.1,-2.4,7.1,5.4);sail(5.5,-5,5.7,7.7);sail(-8.3,-4.8,5.3,7.4);
    path([-.45,-9.8],[[4.6,-8.5],[-.45,-7.4]],brass);
    line(-8,-6.4,-13,3.6,.23,ink);line(6,-5.6,12.6,3,.23,ink);
    line(-.65,-8.1,-8,-6,.22,ink);line(-.65,-8.1,6,-5.6,.22,ink);
    for(let j=0;j<3;j++) for(let i=0;i<7-j;i++){
      const x0=(j-6)*2+i*4;line(x0-1.8,6.9+j,x0+1.5,6.9+j,.32-j*.05,ink);
    }
    for(const s of [-1,1]){
      line(16*s,3.8,28*s,3.8,.27,brass);
      line(17*s,4.8,24*s,4.8,.18,brass);
      path([31*s,3.8],[[29*s,3],[27*s,3.8],[29*s,4.6]],ink);
    }
    c.restore();
  }
  if(kind==='lining'){
    c.fillStyle='#395b58';c.fillRect(0,0,w,d);
    for(let j=-20;j<=42;j++){
      line(j*5,0,j*5+106,106,.18,'#9ab7a977');
      line(j*5,0,j*5-106,106,.18,'#9ab7a977');
    }
    for(let y=0;y<85;y+=5)for(let x=0;x<=170;x+=5){
      c.fillStyle='#c9bc8e86';c.beginPath();c.arc(x,y,.34,0,tau);c.fill();
    }
  }
  if(kind==='flap'||kind==='pocket'){
    rule(3.2,3.2,163.6,99.6,.52,ink);rule(4.65,4.65,160.7,96.7,.22,brass);
    for(const x of [7.65,162.35])for(const y of [7.65,98.35]){
      orbit(x,y,2.85,.27,ink);orbit(x,y,1.8,.22,brass);
      c.fillStyle=ink;c.beginPath();c.arc(x,y,.68,0,tau);c.fill();
    }
  }
  if(kind==='flap'){
    // Fine double rules run parallel to the curved cutting die.
    for(const t of [0,1.25]){
      c.strokeStyle=t===0?ink:brass;c.lineWidth=t===0?.65:.27;
      c.beginPath();c.moveTo(3,2.8-t);
      c.bezierCurveTo(29,19-t,60,44-t,77,56.6-t);
      c.quadraticCurveTo(85,62-t,93,56.6-t);
      c.bezierCurveTo(110,44-t,141,19-t,167,2.8-t);c.stroke();
    }
    engravedShip(85,18.8);
    type('B E L L H A V E N',85,33,'bold 4.5px Georgia, serif',ink);
    type('MARINE  OFFICE',85,37.1,'bold 2.35px Georgia, serif',brass);
    for(const s of [-1,1])line(85+s*12.6,36.4,85+s*17,36.4,.22,brass);
  }
  if(kind==='pocket'){
    // Printed on the inside of the fold, the dark line below the
    // overlap fades into a narrow polished edge on the bottom panel.
    const seam=(offset,color,width)=>{
      c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';
      c.beginPath();c.moveTo(.58,103.02+offset);
      for(const [x,y] of [[51,67.37],[70,54.98],[80,50.98],[85,50.33],
        [90,50.98],[100,54.98],[119,67.37],[169.42,103.02]])c.lineTo(x,y+offset);
      c.stroke();
    };
    seam(-.72,'#65432424',2.2);seam(-.28,'#78523280',.56);seam(.42,'#fffcea',.58);
    c.lineWidth=1.35;c.strokeStyle='#653f2531';
    c.beginPath();c.moveTo(.55,3.14);c.lineTo(56,43.38);c.lineTo(86,64);
    c.lineTo(114,43.38);c.lineTo(169.45,3.14);c.stroke();
    postmark(27,78,-.205,'#40312c');
    // A little absorbed wax in the fold beneath the die.
    const halo=c.createRadialGradient(85,64,10,85,64,24);
    halo.addColorStop(0,'#85281870');halo.addColorStop(1,'#94442000');
    c.fillStyle=halo;c.fillRect(58,38,53,51);
  }
  if(kind==='address'){
    c.save();c.translate(145,20);c.rotate(.058);
    c.fillStyle='#eee3c6';c.fillRect(-11,-13.5,22,27);
    for(let i=-10;i<=10;i+=2)for(const j of [-1,1]){c.beginPath();c.arc(i,j*13.5,.7,0,tau);c.fill()}
    c.fillStyle='#407065';c.fillRect(-9.9,-12.4,19.8,24.8);
    rule(-8.9,-11.35,17.8,22.7,.32,'#f4e4c7');
    c.save();c.scale(.49,.56);engravedShip(0,0);c.restore();
    type('POSTAGE',0,-7.3,'bold 2.84px Georgia, serif','#fff2c8');
    type('TWO PENCE',0,9.1,'bold 2.35px Georgia, serif','#fff2c8');c.restore();
    postmark(117,23,-.15,'#363a36');
    type('Mr. Arthur Bell',77,49,'italic 10px Georgia, serif','#3b3937');
    type('27  North Quay',87,66,'italic 8px Georgia, serif','#3b3937');
    type('Port   St.  Anne',102,82,'italic 8.5px Georgia, serif','#3b3937');
    c.strokeStyle='#3b3937';c.lineWidth=.31;c.beginPath();
    c.moveTo(70,86);c.bezierCurveTo(91,82,121,88,138,81);c.stroke();
  }
  if(kind==='letter'){
    engravedShip(84,18);
    type('18th June, 1904',121,31,'italic 4.3px Georgia, serif','#42403b');
    const lines=['Dear Mr. Bell,','The packet is due on the evening tide. I shall be','at the end of the east pier to take delivery of the','manifest and the master’s papers.','Yours faithfully,       W.  Hill'];
    lines.forEach((line,i)=>type(line,13,39+i*11,'italic 5.1px Georgia, serif','#373830','left'));
  }
  // Fibres and tiny worn spots, applied after printing for broken ink.
  for(let i=0;i<23500;i++){
    const x=random()*w,y=random()*d;
    line(x,y,x+.075+random()**3*.74,y+random()*.4-.2,.05+random()*.14,i%2?'#7c47282b':'#fff8d77a');
  }
  const map=new THREE.CanvasTexture(image);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  return map;
}

export function createProp(){
  let seed=68606;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const root=new THREE.Group();root.name='Sealed harbour correspondence';
  const parts=new Map();
  function group(name,x=0,y=0,z=0){
    const node=new THREE.Group();node.name=name;
    node.position.set(x/1000,y/1000,z/1000);root.add(node);parts.set(node,new Map());return node;
  }
  const pocket=group('Folded envelope'),note=group('Enclosed letter'),flap=group('Hinged flap with seal',0,3.11,-52.2);
  const mat=(name,color,roughness=.81,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,map,vertexColors:true});
  const paper=(name,type)=>mat(name,0xdac9b8,.87,stationery(type,random));
  const outer=paper('Laid paper and receiver address','address');
  const inner=paper('Manuscript in iron gall ink','letter');
  const card=paper('Stamped pocket and folded corners','pocket');
  const cover=paper('Engraved stationery flap','flap');
  const dark=mat('Burnished oxblood impression',0x851421,.46);
  const wax=mat('Vermilion sealing wax',0x991521,.34);
  const raised=mat('High points of the wax die',0xd13b31,.32);
  const fold=mat('Raw paper at folds',0xd5b481,.78);
  const lining=paper('Crosshatched security lining','lining');
  const shade=mat('Shadow in folded packet',0x8c694a,.94);
  const blend=(n)=>[n,n,n];
  function add(node,m,geometry,at=[0,0,0],rot=[0,0,0],tint=1,face=null) {
    const g=geometry.index?geometry.toNonIndexed():geometry;
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(...at));
    const {position:p,normal:n,uv}=g.attributes;
    const buckets=parts.get(node),o=node.position;
    for(let start=0;start<p.count;start+=3){
      const normalY=n.getY(start);
      const chosen=face&&normalY<-.95?face:m;
      if(!buckets.has(chosen)) buckets.set(chosen,{position:[],normal:[],uv:[],color:[]});
      const dest=buckets.get(chosen);
      for(let i=start;i<start+3;i++) {
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        dest.position.push(x*.001-o.x,y*.001-o.y,z*.001-o.z);
        dest.normal.push(n.getX(i),n.getY(i),n.getZ(i));
        const t=typeof tint==='function'?tint(x,y,z):tint;
        const col=typeof t==='number'?blend(t):t;
        dest.color.push(...col);
        if(chosen.map)dest.uv.push(x/w+.5,chosen===outer?.5+z/d:.5-z/d);
        else if(uv)dest.uv.push(uv.getX(i),uv.getY(i));
        else dest.uv.push(x/w+.5,.5-z/d);
      }
    }
    g.dispose();
    if(geometry!==g)geometry.dispose();
  }
  function cut(path,y,h,r=.12){
    const shape=new THREE.Shape(path.map(([x,z])=>new THREE.Vector2(x,-z)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:h-2*r,bevelEnabled:r>0,bevelSize:r,bevelThickness:r,bevelSegments:2});
    g.rotateX(-PI/2);g.translate(0,y+r,0);return g;
  }
  function sheet(node,m,path,y,h,tint=1,under=null,b=.12) {
    add(node,m,cut(path,y,h,b),[0,0,0],[0,0,0],tint,under);
  }
  function outline(x,z,r){
    const pts=[];
    for(const [a,b,rot] of [[1,1,0],[-1,1,.5],[-1,-1,1],[1,-1,1.5]]){
      for(let i=0;i<=5;i++){
        const t=PI*(rot+.5*i/5);
        pts.push([a*(x-r)+Math.cos(t)*r,b*(z-r)+Math.sin(t)*r]);
      }
    }
    return pts;
  }
  sheet(pocket,outer,outline(84.78,52.74,1.87),0,.51);
  sheet(pocket,shade,outline(84.2,51.96,2.14),.52,.24,.98,null,.06);
  sheet(note,inner,outline(81.35,49.5,.84),.767,.88);
  sheet(note,inner,outline(81.07,49.3,.78),1.65,.33);
  // Round the creases along the lower and side folds.
  for(const s of [-1,1]){
    add(pocket,fold,new THREE.CylinderGeometry(.921,.921,101.7,10),[s*83.97,1.34,0],[PI/2,0,0]);
    const side=[[-84.49,-50.86],[-82.4,-50.4],[-37,-19],[-5,3],[-4,6],[-20,21],[-81.9,51.76],[-84.35,51.18]];
    sheet(pocket,card,side.map(([x,z])=>[x*s,z]),2.005,.464,(x,y,z)=>{
      const q=.843-.14*Math.exp(-Math.abs(z-(.65*Math.abs(x)-49))*.4);
      return [q,q*.967,q*.92];
    });
  }
  add(pocket,fold,new THREE.CylinderGeometry(1.06,1.06,164.8,10),[0,1.53,51.76],[0,0,PI/2]);
  const lip=[[-84.38,51.82],[-84.42,50.02],[-34,14.37],[-15,1.98],[-5,-2.02],[0,-2.67],
    [5,-2.02],[15,1.98],[34,14.37],[84.42,50.02],[84.38,51.82],[82.7,52.75],[-82.7,52.75]];
  sheet(pocket,card,lip,2.52,.526,(x,y,z)=>{
    const t=.991-.145*Math.exp(-Math.abs(z-15+Math.abs(x)*.754)*.185);
    return [t,t*.997,t*.98];
  });
  const triangular=[[-83.66,-52.18],[83.66,-52.18],[84.48,-51.53],[84.45,-50.37],
    [63.5,-35.9],[29,-10.33],[8,6.49],[4.6,8.63],[2.24,9.9],[0,10.28],
    [-2.24,9.9],[-4.6,8.63],[-8,6.49],[-29,-10.33],[-63.5,-35.9],[-84.45,-50.37],[-84.48,-51.53]];
  sheet(flap,cover,triangular,3.11,.55,1,lining);
  add(flap,fold,new THREE.CylinderGeometry(.69,.69,166.7,12),[0,2.944,-52.1],[0,0,PI/2]);
  // The remnant beneath the broken seal stays on the pocket when opened.
  const waxZ=11.7;
  const scar=Array.from({length:34},(_,i)=>{
    const a=i*PI/33,r=15+2*Math.sin(a*5)+random()*1.1;
    return [r*Math.cos(a),waxZ+r*Math.sin(a)];
  });
  for(let i=0;i<12;i++)scar.push([-13+i*2.27,waxZ-1+random()*4.5]);
  sheet(pocket,dark,scar,3.055,.589,.84,null,.07);
  sheet(pocket,wax,[[-10,12.44],[-10,15.23],[-6.5,16.64],[-4,14.77],[-5.44,13.91]],
    3.15,.27,1,null,.065);

  // Radial wax flow. The outside is uneven, while the brass die leaves
  // a sharply circular channel and an inner field for the raised device.
  const cross=[
    [.01,3.644,0],[18.44,3.644,.94],[20.23,3.82,.99],[21.15,4.09,1],
    [21.59,4.56,1],[21.35,5.15,.98],[20.87,5.84,.94],
    [19.71,6.26,.76],[18.14,6.42,.33],[17.25,6.12,.07],
    [16.82,5.73,.01],[16.26,5.17,0],[.12,5.17,0]
  ];
  const shell=new THREE.BufferGeometry(),vertices=[],tex=[],indices=[];
  const count=92;
  for(let j=0;j<cross.length;j++)for(let i=0;i<count;i++){
    const a=tau*i/count;
    const [r,y,flow]=cross[j];
    const surge=1.47*Math.sin(3*a+1.08)+.79*Math.cos(5*a)+.65*Math.sin(9*a+1.3)+.36*Math.sin(13*a);
    const R=r+flow*surge;
    const wobble=flow*Math.min(1,Math.max(0,(j-1)/4))*(.45*Math.sin(5*a+1)+.25*Math.cos(7*a));
    vertices.push(R*Math.cos(a),y+wobble,waxZ+R*Math.sin(a));
    tex.push(.5+R*Math.cos(a)/50,.5+R*Math.sin(a)/50);
    if(j>0){
      const a0=(j-1)*count+i,a1=(j-1)*count+(i+1)%count;
      indices.push(a0,a0+count,a1,a1,a0+count,a1+count);
    }
  }
  shell.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  shell.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
  shell.setIndex(indices);shell.computeVertexNormals();
  add(flap,wax,shell,[0,0,0],[0,0,0],(x,y,z)=>y<3.67?.53:.9+.055*(y-4)+x*.004);
  function stampCircle(m,r,y,minor,n=60,z=0){
    add(flap,m,new THREE.TorusGeometry(r,minor,7,n),[0,y,waxZ+z],[PI/2,0,0]);
  }
  add(flap,dark,new THREE.CylinderGeometry(16.54,16.5,.494,64),[0,5.247,waxZ]);
  stampCircle(raised,15.96,5.709,.51);
  stampCircle(wax,13.47,5.68,.38);
  function bead(m,x,z,y,rx,ry,rz,angle=0,sides=10,part=flap){
    const g=new THREE.SphereGeometry(1,sides,6);g.scale(rx,ry,rz);
    add(part,m,g,[x,y,z],[0,angle,0]);
  }
  for(let i=0;i<40;i++){
    const a=tau*i/40;
    bead(raised,14.719*Math.cos(a),waxZ+14.719*Math.sin(a),5.48,.536,.436,.536,0,7);
  }
  // Admiralty pattern anchor with a raised stock, ring, flukes and laurel.
  function embossed(points,m=raised,lo=5.442,h=.92,b=.17){
    sheet(flap,m,points.map(([x,z])=>[x,z+waxZ]),lo,h,1,null,b);
  }
  stampCircle(raised,1.96,5.97,.659,24,-8.46);
  embossed([[-.59,-6.96],[.59,-6.96],[.78,6.22],[0,8.38],[-.78,6.22]]);
  embossed([[-5.69,-4.74],[-5.34,-5.16],[5.34,-5.16],[5.69,-4.74],[5.32,-4.03],[-5.32,-4.03]]);
  for(const s of [-1,1]){
    const arm=[[0,6.5],[1.92,6.15],[3.79,5.34],[5.18,3.91],[5.72,2.78],[4.25,2.55],
      [7.38,-.42],[8.13,3.96],[6.99,3.54],[5.93,5.28],[4.53,6.55],[2.45,7.59],[0,8.49]];
    embossed(arm.map(([x,z])=>[s*x,z]));
    for(let j=0;j<7;j++){
      const a=-.518+.256*j;
      const x=s*10.95*Math.cos(a),z=waxZ+10.95*Math.sin(a);
      bead(wax,x,z,5.59,.73,.48,1.63,s*(.366-a),10);
    }
    bead(raised,s*5.54,waxZ-4.64,6.01,.74,.62,.86);
  }
  // A few cooled drips beyond the impression.
  for(const [x,z,r] of [[-23,18,1.32],[14.4,32.1,1.15],[17.2,31.5,.55],[-18,29,.72]]){
    bead(wax,x,z,3.28,r,.43*r+.15,r*.86,.4,12,pocket);
  }
  for(const [node,buckets] of parts){
    for(const [m,data] of buckets){
      const g=new THREE.BufferGeometry();
      for(const [name,array] of Object.entries(data))g.setAttribute(name,new THREE.Float32BufferAttribute(array,name==='uv'?2:3));
      const mesh=new THREE.Mesh(g,m);mesh.name=m.name;node.add(mesh);
    }
  }
  setState(root,false);
  return root;
}

export function setState(root,active){
  const cover=root.getObjectByName('Hinged flap with seal');
  const note=root.getObjectByName('Enclosed letter');
  cover.rotation.x=active?-2.03:0;
  note.position.z=active?-.031:0;
}

