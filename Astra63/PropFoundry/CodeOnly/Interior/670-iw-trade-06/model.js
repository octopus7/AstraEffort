import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.405,.715,1];
const pi=Math.PI,tau=pi*2;
const V=(...p)=>new THREE.Vector3(...p);

function canvasMap(width,height,paint){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  let seed=729311;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  paint(canvas.getContext('2d'),rand);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

function saddleLeather(){
  return canvasMap(1024,512,(ctx,rand)=>{
    const base=ctx.createLinearGradient(0,0,0,512);
    [[0,'#3b2119'],[.13,'#71331f'],[.41,'#a24a29'],[.76,'#9b4627'],[1,'#592718']]
      .forEach(([a,b])=>base.addColorStop(a,b));
    ctx.fillStyle=base;ctx.fillRect(0,0,1024,512);
    for(let i=0;i<6400;i++){
      const x=rand()*1024,y=rand()*512;
      ctx.fillStyle=i%3?'rgba(76,32,18,.051)':'rgba(255,183,107,.068)';
      ctx.beginPath();ctx.ellipse(x,y,5+rand()*22,2+rand()*9,rand()*3,0,tau);ctx.fill();
    }
    for(let i=0;i<49000;i++){
      const x=rand()*1024,y=rand()*512;
      ctx.strokeStyle=i%2?'rgba(43,21,14,.20)':'rgba(241,188,127,.20)';
      ctx.lineWidth=rand()*1.7+.3;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*3,y+rand()*3);ctx.stroke();
    }
    for(let i=0;i<135;i++){
      const x=rand()*1024,y=rand()*512;
      ctx.strokeStyle='rgba(255,195,130,.24)';ctx.lineWidth=rand()*2+.65;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+7,y-4,x+rand()*25,y-rand()*25);ctx.stroke();
    }
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.roundRect(23,34,978,451,27);
    ctx.strokeStyle='#5f2d19';ctx.lineWidth=12;ctx.stroke();
    ctx.strokeStyle='#e1ac66';ctx.lineWidth=4.8;ctx.setLineDash([11,9]);ctx.stroke();ctx.setLineDash([]);
    // Shallow rolling-tool impression just inside the lock stitch.
    for(const inset of [44,54]){
      ctx.beginPath();ctx.roundRect(inset,inset+14,1024-2*inset,505-2*inset,28);
      ctx.strokeStyle='rgba(60,23,10,.61)';ctx.lineWidth=3;ctx.stroke();
    }
  });
}

// Engraved fictional harbor scrip. All denomination rosettes, broadside
// ship vignettes and engraved rules are drawn directly at print resolution.
function scrip(value,ink,tint){
  return canvasMap(1024,568,(c,rand)=>{
    const base=c.createLinearGradient(0,0,0,568);
    base.addColorStop(0,'#f8e6b9');base.addColorStop(.52,'#ffefd3');base.addColorStop(1,'#ceb183');
    c.fillStyle=base;c.fillRect(0,0,1024,568);
    c.fillStyle=tint;c.fillRect(21,21,982,526);
    function line(points,color,width){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();
      points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
    }
    function oval(x,y,rx,ry,fill,stroke,width){
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
    }
    for(let j=0;j<53;j++){
      const points=[];
      for(let i=0;i<=170;i++){
        points.push([31+i*5.65,48+j*9+10*Math.sin(i*.4+j*.43)+5*Math.cos(.29*i-j*.21)]);
      }
      line(points,ink,.85);
    }
    for(const border of [19,26,43,49,58]){
      c.lineWidth=border===26?9:2.2;c.strokeStyle=ink;
      c.strokeRect(border,border,1024-2*border,568-2*border);
    }
    c.font='bold 102px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    for(const x of [122,902])for(const y of [126,442]){
      for(let j=0;j<24;j++){
        c.save();c.translate(x,y);c.rotate(j*tau/24);
        oval(0,-60,16,42,ink,'#f4e5b9',1.7);c.restore();
      }
      oval(x,y,77,77,'#f8e7be',ink,5);oval(x,y,68,68,null,ink,2);
      c.fillStyle=ink;c.fillText(value,x,y+6,112);
    }
    for(let j=0;j<82;j++){
      const a=tau*j/82;
      c.save();c.translate(512+247*Math.cos(a),287+169*Math.sin(a));c.rotate(a);
      oval(0,0,30,13,ink,'#ece3b9',1.35);c.restore();
    }
    oval(512,287,248,173,'#fff0c7',ink,6);oval(512,287,238,163,tint,ink,2);
    c.save();c.clip();
    for(let i=0;i<80;i++){
      const y=120+4.25*i;line([[255,y],[777,y]],ink,.65);
    }
    for(let i=0;i<10;i++){
      const points=[];for(let j=0;j<100;j++)points.push([260+j*5,354+10*i+5*Math.sin(j*.45+i)]);
      line(points,ink,2.5);
    }
    // Riveted coastal packet under steam.
    c.fillStyle=ink;c.beginPath();c.moveTo(333,304);c.lineTo(704,291);c.lineTo(665,358);
    c.lineTo(379,358);c.closePath();c.fill();
    c.fillRect(412,267,206,38);c.fillRect(460,241,99,28);c.fillRect(507,187,37,63);
    c.fillRect(565,202,34,69);c.fillRect(389,183,5,122);c.fillRect(638,208,5,91);
    line([[347,306],[391,186],[474,267],[640,212],[691,293]],ink,3.1);
    for(let j=0;j<10;j++){
      c.fillStyle='#f8e6c7';c.fillRect(422+19*j,274,10,15);
      oval(409+25*j,321,4.6,4.6,'#f8e6c7');
    }
    c.fillRect(507,204,37,7);c.fillRect(565,220,34,7);c.restore();
    c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(299,51,426,56);
    c.fillStyle=ink;c.fillRect(303,54,418,49);
    c.font='bold 35px Georgia,serif';c.fillStyle='#f7e7be';c.fillText('PORT  EXCHANGE',512,81);
    c.font='bold 32px Georgia,serif';c.fillStyle='#98362d';c.fillText('E  3047'+value,513,492);
    for(let i=0;i<6600;i++){
      c.fillStyle='rgba(70,32,14,.145)';c.fillRect(1024*rand(),568*rand(),2+rand(),2);
    }
  });
}

// Shallow die shading, dotted rim, denomination and two branches of laurel.
function coinFace(n){
  return canvasMap(384,384,(c,rand)=>{
    c.translate(192,192);c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#dbcfb8';c.fillRect(-192,-192,384,384);
    for(let i=0;i<5200;i++){
      c.fillStyle=i%2?'rgba(58,32,11,.18)':'rgba(255,252,213,.58)';
      c.fillRect(rand()*384-192,rand()*384-192,2.5,1.5);
    }
    c.shadowOffsetX=2;c.shadowOffsetY=3;c.shadowColor='#533c20';
    c.strokeStyle='#fff9df';c.fillStyle='#fffbee';c.lineWidth=4;
    c.beginPath();c.arc(0,0,151,0,tau);c.stroke();
    for(let i=0;i<56;i++){
      c.beginPath();c.arc(0,163,4,0,tau);c.fill();c.rotate(tau/56);
    }
    c.font='bold 166px Georgia,serif';
    c.fillText(n,0,-6,163);c.font='bold 34px Georgia,serif';c.fillText('1901',0,86);
    for(const s of [-1,1]){
      for(let i=0;i<10;i++){
        const a=.39+.207*i;
        c.beginPath();c.ellipse(s*123*Math.sin(a),123*Math.cos(a),15,6,s*(-a+.46),0,tau);c.fill();
      }
    }
    c.fillStyle='#69513d';c.shadowColor='transparent';c.font='bold 166px Georgia,serif';
    c.fillText(n,-3,-11,163);
  });
}

export function createProp(){
  const root=new THREE.Group();root.name='Kiss lock coin and banknote purse';
  // Pattern measurements are in millimeters, including the hinge centers.
  const purse=new THREE.Group();purse.name='Purse assembly';purse.scale.setScalar(.001);root.add(purse);
  const mat=(name,color,metalness,roughness,map=null,side=THREE.FrontSide)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,side});
  const cowhide=mat('Burnished oxblood hide',0xf4e3d7,.05,.49,saddleLeather(),THREE.DoubleSide);
  const wine=mat('Plum cotton lining',0x582b2c,0,.84,null,THREE.DoubleSide);
  const welt=mat('Dark oak leather piping',0x552d20,.08,.55);
  const inner=mat('Buff suede pocket',0x975638,0,.7,null,THREE.DoubleSide);
  const brass=mat('Worn yellow brass',0xd09b54,.75,.29);
  const shine=mat('Polished brass high spots',0xeec17a,.79,.25);
  const antique=mat('Blackened brass channels',0x805128,.63,.45);
  const ebony=mat('Burnt umber recessed slots',0x352323,.21,.5);
  const batches=new Map();
  function group(name,p){
    const g=new THREE.Group();g.name=name;g.position.copy(p);purse.add(g);return g;
  }
  function add(g,m,geo,origin=V(0,0,0)){
    if(!batches.has(g))batches.set(g,new Map());
    const batch=batches.get(g);
    if(!batch.has(m))batch.set(m,[]);
    geo.translate(...origin.toArray());batch.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  function surface(g,m,nx,ny,f,flip=false,mirror=false){
    const geo=new THREE.BufferGeometry(),pos=[],uv=[],tri=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny;
      pos.push(...f(u,v).toArray());uv.push(mirror?1-u:u,v);
      if(i<nx&&j<ny){
        const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;
        if(flip)tri.push(a,d,b,b,d,e);else tri.push(a,b,d,b,e,d);
      }
    }
    geo.setIndex(tri);geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    add(g,m,geo);
  }
  const sweep=(g,m,path,r,n=34,k=7)=>add(g,m,new THREE.TubeGeometry(path,n,r,k,false));
  const tube=(g,m,pts,r,n,k)=>sweep(g,m,new THREE.CatmullRomCurve3(pts),r,n,k);
  function disc(g,m,x,y,z,r,h,axis='y',n=22){
    const geo=new THREE.CylinderGeometry(r,r,h,n);
    if(axis==='z')geo.rotateX(pi/2);
    if(axis==='x')geo.rotateZ(-pi/2);
    add(g,m,geo,V(x,y,z));
  }

  // Both kiss-lock rails share the axle through the side bosses. The
  // gathered panels meet along two piped seams, widening toward the foot.
  const rail=new THREE.CatmullRomCurve3([[-80,0],[-79,21],[-76,40],[-69,52],[-56,58],
    [-25,59],[0,59],[25,59],[56,58],[69,52],[76,40],[79,21],[80,0]].map(([x,y])=>V(x,y,0)));
  const hinge=45,open=.88;
  function shell(u,v,s){
    const theta=(u-.5)*pi, q=Math.max(0,Math.cos(theta)), p=rail.getPointAt(u);
    const t=v*v*(3-2*v), bulge=Math.sin(v*pi)**.78;
    const pleat=2.8*Math.sin(10*pi*u+v*.9)+1.6*Math.sin(18*pi*u-v*1.9)+1.2*Math.cos(24*pi*u);
    const x=74*Math.sin(theta)*(1-t)+t*p.x+Math.sin(theta)*(14*bulge);
    const y=(hinge+p.y*Math.cos(open))*v**1.36;
    const z=s*(24*q*(1-v)+p.y*Math.sin(open)*v+
      (14*bulge+pleat*bulge*(.8+v))*q**.4);
    return V(x,y,z);
  }
  for(const s of [-1,1]){
    surface(purse,cowhide,52,18,(u,v)=>shell(u,v,s),s<0);
    surface(purse,wine,38,10,(u,v)=>{
      const p=shell(u,v,s);p.x*=.978;p.z*=.96;p.y+=1.6*(1-v);return p;
    },s>0);
    tube(purse,welt,Array.from({length:31},(_,i)=>shell(i/30,.012,s)),1.16,36);
    const jaw=group(s===1?'Front clasp rail':'Rear clasp rail',V(0,hinge,0));
    jaw.rotation.x=s*open;
    sweep(jaw,brass,rail,3.5,52,10);
    const channel=rail.points.map(p=>p.clone().add(V(0,-2.8,s*2.55)));
    tube(jaw,antique,channel,2.3,48,7);
    tube(jaw,shine,rail.points.map(p=>p.clone().add(V(0,.64,s*2.51))),1.15,48,6);
    for(const u of [.13,.29,.71,.87]){
      const p=rail.getPointAt(u);disc(jaw,shine,p.x,p.y-1,s*4.1,1.85,1.4,'z',14);
    }
    const x=-s*7.1;
    disc(jaw,antique,x,62,0,6,4);
    disc(jaw,shine,x,65,0,4.8,3);
    disc(jaw,brass,x,70,0,3.5,9);
    add(jaw,brass,new THREE.SphereGeometry(7.6,24,14),V(x,77,0));
    add(jaw,shine,new THREE.TorusGeometry(4.75,.86,6,20).rotateX(pi/2),V(x,71,0));
  }
  for(const s of [-1,1]){
    tube(purse,welt,Array.from({length:13},(_,i)=>shell((s+1)/2,i/12,1)),1.24,18);
    disc(purse,antique,s*80,hinge,0,8.5,8.8,'x',24);
    disc(purse,brass,s*84.5,hinge,0,7.2,3,'x',24);
    disc(purse,shine,s*86.2,hinge,0,4.3,1.6,'x',24);
    add(purse,ebony,new THREE.BoxGeometry(.6,1.3,6.8).rotateX(.55),V(s*87,hinge,0));
  }
  add(purse,welt,new THREE.CylinderGeometry(1,1,1.3,52).scale(74,1,24),V(0,.65,0));

  // Divided interior. A turned-over suede lip supports the coins; the
  // hand-printed notes sit in their own slip behind the coin compartment.
  const lip=(u,v)=>{
    const a=u*2-1;
    return V(66*a,32+v*(48+3*a*a),17+v*15-4*a*a);
  };
  surface(purse,inner,24,4,lip);
  tube(purse,welt,Array.from({length:13},(_,i)=>lip(i/12,1)),1.35,26);
  const slip=(u,v)=>V(132*u-66,24+v*55,-2+2*Math.cos(tau*u));
  surface(purse,wine,20,4,slip);
  tube(purse,inner,[V(-66,79,0),V(0,79,-4),V(66,79,0)],1.4,20);
  for(const end of [0,1]){
    surface(purse,wine,8,4,(u,v)=>lip(end,v).lerp(slip(end,v),u));
    tube(purse,welt,[lip(end,1),slip(end,1)],1.35,8);
  }
  surface(purse,wine,16,4,(u,v)=>lip(u,.711).lerp(slip(u,.762),v));

  const bills=[
    [10,'#313f66','#d0d6cd',-14,77,-24,.24],
    [1,'#8d392c','#e9c3a0',14,72,-15,-.29],
    [5,'#1e5548','#c7d2ad',-2,62,-7,-.035]
  ];
  for(const [value,ink,tint,x,y,z,angle] of bills){
    const g=group('Loose '+value+' harbor note',V(x,y,z));
    g.rotation.set(-.29,angle*.13,angle);
    const front=mat('Engraved '+value+' currency paper',0xddd8cf,0,.72,scrip(value,ink,tint));
    const paper=(u,v,d)=>V((u-.5)*95,59*v+.8*v*Math.sin(u*8+angle),
      d-4.2*(2*u-1)**2+1.6*Math.sin(u*9+angle*5)*v+.85*Math.sin(pi*v));
    surface(g,front,18,6,(u,v)=>paper(u,v,.19));
    surface(g,front,18,6,(u,v)=>paper(u,v,-.19),true,true);
    for(const edge of [0,1]){
      surface(g,inner,18,1,(u,v)=>paper(u,edge,.19-.38*v));
      surface(g,inner,1,6,(u,v)=>paper(edge,v,.19-.38*u));
    }
  }
  const metals=[
    [1,0xc07a46,'Copper'],[5,0xe0a841,'Gold brass'],[10,0xb2c0c4,'Silver']
  ].map(([n,color,name])=>({
    edge:mat(name+' rolled coin edges',color,.76,.29),
    face:mat(name+' laurel die',color,.63,.43,coinFace(n)),n
  }));
  for(const [kind,x,y,z,r,angle] of [
    [1,-33,87,7,15,-.39],[0,29,85,7,14.4,.34],
    [2,-47,81,19,15.1,-.23],[1,-16,82,19,15.5,.28],
    [0,13.8,79,20,14.2,-.18],[1,43.8,82,19,15.7,.18]
  ]){
    const metal=metals[kind],g=group('Loose '+metal.n+' coin',V(x,y,z));
    g.rotation.set(-.41+angle*.24,.06+angle*.49,angle);
    const blank=[[r*.88,-1.5],[r*.96,-1.5],[r,-1.04],[r,1.04],
      [r*.96,1.5],[r*.88,1.5]].map(p=>new THREE.Vector2(...p));
    add(g,metal.edge,new THREE.LatheGeometry(blank,40).rotateX(pi/2));
    for(const side of [-1,1]) {
      const face=new THREE.CircleGeometry(r*.94,40);
      if(side<0)face.rotateY(pi);
      add(g,metal.face,face,V(0,0,side*1.39));
    }
  }
  for(const [parent,bin] of batches)for(const [finish,pieces] of bin) {
    const obj=new THREE.Mesh(mergeGeometries(pieces,false),finish);
    obj.name=finish.name;parent.add(obj);
  }
  const box=new THREE.Box3().setFromObject(root,true);
  purse.position.y=-box.min.y;
  return root;
}
