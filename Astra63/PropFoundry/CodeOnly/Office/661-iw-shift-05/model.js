import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.385,.19,1];

// Pressing in for the afternoon moves card 04 to the other bank. Its pivot
// travels with the lower edge of the card so it can also be lifted separately.
export function setState(root,active){
  const card=root.getObjectByName('Clock card 04');
  if(card)card.position.x=(active?.077:-.077)+.001;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Oak works attendance card rack';
  const fixed=new THREE.Group();
  fixed.name='Case with paired in and out pockets';root.add(fixed);
  const pi=Math.PI;
  let seed=1643;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const material=(name,color,metalness=.02,roughness=.54,opt={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...opt});
  function texture(w,h,draw,name){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d');draw(c,w,h);
    const t=new THREE.CanvasTexture(canvas);
    t.name=name;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }
  const oakMap=texture(512,512,(c,w,h)=>{
    const img=c.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=4*(y*w+x),u=2*pi*x/w,v=2*pi*y/h;
      const a=u*13+1.8*Math.sin(v+Math.sin(4*u))+1.2*Math.sin(u*5+v*.8)+.8*Math.sin(2*v+u);
      const k=220+12*Math.sin(a)+9*Math.sin(a*3)+19*(rand()-.5)-36*Math.pow(Math.max(0,Math.sin(a*.51)),10);
      img.data[i]=k;img.data[i+1]=k;img.data[i+2]=k;img.data[i+3]=255;
    }
    c.putImageData(img,0,0);
  },'Quarter sawn oak figure');
  if(oakMap)oakMap.wrapS=oakMap.wrapT=THREE.RepeatWrapping;
  // Print one atlas of eight cut-corner time sheets, vitreous enamel headers
  // and the corresponding small stencilled pocket numerals.
  const atlas=texture(2048,2048,(c,w,h)=>{
    c.fillStyle='#edddbc';c.fillRect(0,0,w,h);
    const line=(x0,y0,x1,y1,size,col)=>{
      c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.strokeStyle=col;c.lineWidth=size;c.stroke();
    };
    for(let i=0;i<8;i++){
      c.save();c.translate(i%4*512,Math.floor(i/4)*720);
      const paper=['#ffe6b3','#eac590','#ecc29e','#fff2c7','#f8d593','#ffdcba','#f8ecc9','#ffedbf'][i];
      c.fillStyle=paper;c.fillRect(0,0,512,720);
      for(let k=0;k<4300;k++){
        c.fillStyle=rand()<.5?'rgba(94,59,28,.075)':'rgba(255,255,255,.15)';
        c.fillRect(rand()*512,rand()*720,2,1.5);
      }
      const ink='#394344', stamp='#ae4b2e';
      c.fillStyle=ink;c.font='bold 70px Georgia,serif';c.fillText('Nº  0'+(i+1),38,79);
      c.font='bold 21px Georgia,serif';c.fillText('WEEK',327,46);
      c.font='bold 40px Georgia,serif';c.fillStyle=stamp;c.fillText('21',413,57);
      line(31,93,480,93,4,stamp);line(31,101,480,101,1.8,stamp);
      for(let j=0;j<9;j++)line(31,142+j*61,480,142+j*61,2.2,'#60868e');
      for(const x of [31,112,202,292,382,480])line(x,102,x,632,2,'#60868e');
      c.font='bold 19px Georgia,serif';c.fillStyle=ink;
      for(const [x,s] of [[40,'DAY'],[140,'IN'],[227,'OUT'],[319,'IN'],[407,'OUT']])c.fillText(s,x,129);
      c.font='bold 20px Georgia,serif';
      for(let j=0;j<6;j++){
        c.fillText(['MON','TUE','WED','THU','FRI','SAT'][j],41,180+j*61);
        c.fillStyle=stamp;c.fillText('6.5'+(j+1),139,180+j*61);c.fillStyle=ink;
      }
      c.restore();
    }
    for(let i=0;i<2;i++){
      c.save();c.translate(i*1024,1440);
      c.fillStyle=i?'#863f2c':'#1c514b';c.fillRect(0,0,1024,352);
      c.strokeStyle='#e4ba6b';c.lineWidth=8;c.strokeRect(20,20,984,312);
      c.fillStyle='#fff2ce';c.textAlign='center';c.font='bold 254px Georgia,serif';
      c.fillText(i?'OUT':'IN',512,263);c.restore();
    }
    for(let i=0;i<8;i++){
      c.fillStyle='#244a47';c.fillRect(256*i,1792,256,256);
      c.fillStyle='#f8d08a';c.textAlign='center';c.font='bold 166px Georgia,serif';
      c.fillText('0'+(i+1),256*i+128,1989);
    }
  },'Time sheets and bank inscriptions');
  const oak=material('Varnished honey oak',0xc27a3f,.06,.45,{map:oakMap});
  const walnut=material('Dark fumed oak',0x804021,.04,.57,{map:oakMap});
  const moulding=material('Polished bullnose trim',0xab602c,.11,.41);
  const brass=material('Worn brass edging',0xd49a4b,.69,.36);
  const aged=material('Aged brass fasteners',0xa46d34,.65,.44);
  const steel=material('Dark wall hanger steel',0x354247,.57,.48);
  const enamel=material('Bottle green pocket fronts',0x255653,.42,.46);
  const shade=material('Dark pocket interiors',0x162d2d,.18,.86);
  const paper=material('Buff card stock edges',0xe1bf86,.01,.87);
  const printed=material('Printed time sheets',0xffffff,0,.89,{map:atlas});
  const marking=material('Enamel direction signs',0xffffff,.11,.44,{map:atlas});
  function mesh(geometry,m,x=0,y=0,z=0,parent=fixed){
    const o=new THREE.Mesh(geometry,m);o.position.set(x,y,z);o.name=m.name;parent.add(o);return o;
  }
  function box(m,x,y,z,w,h,d,r=.0016){
    return mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function screw(x,y,z,r=.003,m=brass,back=false){
    const o=mesh(new THREE.CylinderGeometry(.8*r,r,.0025,10),m,x,y,z);
    o.rotation.x=back?-pi/2:pi/2;return o;
  }
  function sheet(geo,x,y,w,h,u,v,du,dv){
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){
      const a=(p.getX(i)-x)/w,b=(p.getY(i)-y)/h;
      uv.setXY(i,(u+3+(du-6)*a)/2048,1-(v+3+(dv-6)*(1-b))/2048);
    }
    return geo;
  }
  const label=(w,h,u,v,du,dv)=>sheet(new THREE.PlaneGeometry(w,h),-w/2,-h/2,w,h,u,v,du,dv);
  function panel(s,m,d,z,b=.001){
    const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:8});
    return mesh(geo,m,0,0,z);
  }
  // Rear panel, bookmatched stiles and a stepped arched crown.
  box(walnut,0,.288,.016,.343,.539,.03,.004);
  for(const s of [-1,1]){
    box(shade,s*.077,.285,.038,.141,.487,.018,.003);
    box(oak,s*.163,.284,.05,.036,.53,.1,.003);
    box(moulding,s*.163,.285,.1,.027,.474,.009,.003);
    box(walnut,s*.163,.285,.105,.012,.456,.003,.001);
    box(oak,s*.163,.285,.107,.006,.443,.0025,.001);
    for(const y of [.047,.525]){
      box(moulding,s*.163,y,.054,.044,.026,.114,.003);
      box(brass,s*.163,y,.111,.036,.014,.003,.001);
      screw(s*.163,y,.113,.003,aged);
    }
    for(const y of [.098,.475]){
      box(steel,s*.129,y,.001,.032,.066,.004,.0015);
      screw(s*.129,y+.019,-.0016,.005,aged,true);
      screw(s*.129,y-.022,-.0016,.005,aged,true);
      screw(s*.129,y-.005,-.0017,.007,shade,true);
      box(shade,s*.129,y+.001,-.0028,.006,.015,.001,0);
    }
  }
  box(oak,0,.287,.069,.014,.502,.08,.002);
  box(brass,0,.287,.11,.004,.47,.002,0);
  box(walnut,0,.01,.057,.389,.02,.119,.003);
  box(oak,0,.026,.057,.377,.018,.117,.002);
  box(brass,0,.02,.114,.371,.003,.003,0);
  function arch(w,base,peak){
    const s=new THREE.Shape();s.moveTo(-w,.533);s.lineTo(-w,base);s.lineTo(-.136,base);
    s.bezierCurveTo(-.086,base,-.091,peak,0,peak);
    s.bezierCurveTo(.091,peak,.086,base,.136,base);
    s.lineTo(w,base);s.lineTo(w,.533);s.closePath();return s;
  }
  panel(arch(.186,.604,.64),walnut,.099,.003,.0024);
  panel(arch(.178,.595,.629),oak,.008,.104,.0015);
  box(moulding,0,.54,.06,.383,.018,.12,.003);
  box(brass,0,.549,.118,.366,.003,.003,0);
  for(const s of [-1,1]){
    const x=s*.081;
    box(brass,x,.575,.114,.121,.044,.006,.0025);
    mesh(label(.114,.038,s<0?0:1024,1440,1024,352),marking,x,.575,.1174);
    for(const t of [-1,1])screw(x+t*.052,.575,.1187,.0028,brass);
  }
  screw(0,.613,.114,.011,brass);
  screw(0,.613,.116,.0065,aged);
  for(const s of [-1,1])box(brass,s*.036,.611,.113,.034,.0024,.002,0);
  // Rolled green pockets overlap the lower invisible portions of the cards.
  const slope=.33, angle=Math.atan(slope), cs=Math.cos(angle), sn=Math.sin(angle);
  const lip=.084, pitch=.053;
  const slotFront=new THREE.Shape();
  slotFront.moveTo(-.066,-.089);slotFront.lineTo(.066,-.089);
  slotFront.lineTo(.066,0);slotFront.lineTo(.017,0);
  slotFront.absarc(0,0,.017,0,pi,true);
  slotFront.lineTo(-.066,0);slotFront.closePath();
  function pocket(x,y,n){
    const front=panel(slotFront,enamel,.002,0,.0008);front.position.set(x,y,lip);
    front.rotation.x=angle;
    box(shade,x,y-.011,.053,.131,.041,.012,0);
    for(const side of [-1,1]){
      box(enamel,x+side*.064,y-.018,.065,.004,.042,.041,.001);
      box(brass,x+side*.0415,y,lip+.001,.049,.003,.003,0);
      screw(x+side*.057,y-.014,lip-.001,.0026,aged);
    }
    const ring=mesh(new THREE.TorusGeometry(.017,.0015,6,14,pi),brass,x,y,lip+.001);
    ring.rotation.set(angle,0,pi);
    const plate=mesh(label(.018,.014,256*n,1792,256,256),marking,x-.041,y-.0115,lip-.0005);
    plate.rotation.x=angle;
  }
  const cardShape=new THREE.Shape();
  cardShape.moveTo(-.057,0);cardShape.lineTo(.057,0);cardShape.lineTo(.057,.145);
  cardShape.lineTo(.049,.153);cardShape.lineTo(-.052,.153);
  cardShape.lineTo(-.057,.148);cardShape.closePath();
  for(let i=0;i<8;i++){
    const y=.119+(7-i)*pitch;
    for(const s of [-1,1])pocket(s*.077,y,i);
    const dx=[-.002,.001,-.003,.001,.002,-.002,0,.002][i];
    const dy=[0,.002,.003,.009,.002,-.001,.004,.001][i];
    const card=new THREE.Group();card.name='Clock card 0'+(i+1);
    root.add(card);
    card.position.set(([-1,1,1,-1,1,-1,-1,1][i])*.077+dx,y-.11+dy,.079-slope*(.11-dy));
    card.scale.y=.931;
    card.rotation.set(angle,0,[-.021,.01,.009,-.012,.024,-.008,-.012,.017][i]);
    const stock=new THREE.ExtrudeGeometry(cardShape,{depth:.0013,bevelEnabled:false});
    mesh(stock,paper,0,0,0,card);
    const form=sheet(new THREE.ShapeGeometry(cardShape),-.057,0,.114,.153,(i%4)*512,Math.floor(i/4)*720,512,720);
    mesh(form,printed,0,0,.0014,card);
  }
  const batches=new Map();
  for(const o of [...fixed.children]){
    o.updateMatrix();
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    geo.applyMatrix4(o.matrix);
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(geo);fixed.remove(o);
  }
  for(const [m,list] of batches)mesh(mergeGeometries(list),m);
  for(const o of root.children)o.position.z-=.058;
  setState(root,false);
  return root;
}
