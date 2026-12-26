import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.66,.84,1];

export function createProp(){
  const root=new THREE.Group(),pi=Math.PI,V=THREE.Vector3;
  let seed=101875;
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function painted(w,h,f){
    const cn=document.createElement('canvas');cn.width=w;cn.height=h;
    f(cn.getContext('2d'),w,h);
    const map=new THREE.CanvasTexture(cn);map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=8;map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  }
  const hide=painted(768,512,(c,w,h)=>{
    c.fillStyle='#decbb8';c.fillRect(0,0,w,h);
    for(let i=0;i<580;i++){
      const x=rand()*w,y=rand()*h,d=5+rand()*60;
      const g=c.createRadialGradient(x,y,0,x,y,d);
      g.addColorStop(0,rand()>.5?'#6a34132d':'#fff1bc5b');g.addColorStop(1,'#d1ab8000');
      c.fillStyle=g;c.fillRect(x-d,y-d,d*2,d*2);
    }
    for(let i=0;i<73000;i++){
      const x=w*rand(),y=h*rand();
      c.fillStyle=rand()<.4?'#491e0f25':'#ffe2aa55';c.fillRect(x,y,rand()*3,rand()*2);
    }
    for(let i=0;i<200;i++){
      const x=w*rand(),y=h*rand();c.strokeStyle='#ffe4bf66';
      c.lineWidth=.3+rand()*.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*30-15,y+rand()*19-9);c.stroke();
    }
  });
  const edge=painted(1024,192,(c,w,h)=>{
    c.fillStyle='#d1b586';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=2+rand()*3){
      c.fillStyle=rand()>.35?'#a6855f':'#e8d8ad';c.fillRect(0,y,w,1+rand());
      for(let j=0;j<22;j++){
        c.fillStyle=rand()>.4?'#eedbaf':'#c4ac89';c.fillRect(w*rand(),y-1,15+rand()*130,1.2);
      }
    }
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#47270f96');g.addColorStop(.12,'#66301200');
    g.addColorStop(.83,'#66301200');g.addColorStop(1,'#47270f96');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<11500;i++){c.fillStyle=rand()>.5?'#993f2877':'#4037325a';c.fillRect(rand()*w,rand()*h,rand()*2,rand()*2)}
  });
  // Blocking die for the upper board, worked in gold leaf.
  const die=painted(1024,704,(c,w,h)=>{
    c.strokeStyle=c.fillStyle='#ffe5a9';c.lineJoin='round';
    for (const [i,l] of [[21,5],[33,2],[55,3],[62,1.5]]){
      c.lineWidth=l;c.strokeRect(i,i,w-2*i,h-2*i);
    }
    function diamond(x,y,d){
      c.save();c.translate(x,y);c.rotate(pi*.25);c.fillRect(-d/2,-d/2,d,d);c.restore();
    }
    function oval(x,y,rx,ry,l){
      c.lineWidth=l;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*pi);c.stroke();
    }
    for(const x of [0,1])for(const y of [0,1]){
      c.save();c.translate(w*x,h*y);c.scale(1-2*x,1-2*y);
      c.lineWidth=3;c.beginPath();c.moveTo(64,230);
      c.bezierCurveTo(79,169,115,189,119,140);c.quadraticCurveTo(119,98,158,97);
      c.quadraticCurveTo(171,95,220,63);c.stroke();
      diamond(86,86,23);diamond(102,103,7);diamond(79,142,12);diamond(149,79,12);
      c.restore();
    }
    for(let i=0;i<=47;i++)diamond(86+18*i,44,4);
    c.save();c.translate(384,352);
    for(const [r,l] of [[124,6],[115,2],[95,2],[89,4]])oval(0,0,r,r,l);
    for(let j=0;j<32;j++){
      c.rotate(pi/16);diamond(0,105,5);
      if(j%8===0){diamond(0,144,15);diamond(0,164,6)}
    }
    // A fouled anchor inside the merchant's seal.
    c.lineWidth=8;c.beginPath();c.moveTo(0,-35);c.lineTo(0,62);
    c.moveTo(-44,-23);c.lineTo(44,-23);c.moveTo(-57,13);c.quadraticCurveTo(-51,50,0,62);c.quadraticCurveTo(52,50,57,13);c.stroke();
    oval(0,-49,13,13,7);
    for(const d of [-1,1]){
      c.beginPath();c.moveTo(59*d,1);c.lineTo(34*d,21);c.lineTo(66*d,26);c.fill();
    }
    c.lineWidth=3;c.beginPath();c.moveTo(-2,-42);
    c.bezierCurveTo(81,-3,-62,5,-19,29);c.quadraticCurveTo(0,49,34,43);c.stroke();
    c.restore();
    c.globalCompositeOperation='destination-out';
    for(let j=0;j<16000;j++)c.fillRect(rand()*w,rand()*h,rand()*3,rand()*2);
  });
  const spines=painted(1024,576,(c,w,h)=>{
    for (let i=0;i<3;i++){
      c.save();c.translate(0,i*192);c.strokeStyle=c.fillStyle='#ffdfa1';
      c.lineWidth=3;
      for(const x of [16,26,124,177,397,441,837,891,985,994])c.fillRect(x,7,3,177);
      c.textAlign='center';c.font='bold 81px Georgia, serif';
      c.fillText(['I','II','III'][i],286,125);
      c.lineWidth=3;c.beginPath();c.roundRect(197,30,180,132,15);c.stroke();
      c.lineWidth=2;c.beginPath();c.roundRect(204,38,166,116,11);c.stroke();
      for(const x of [77,500,939]){
        c.save();c.translate(x,96);c.rotate(pi/4);c.fillRect(-12,-12,24,24);c.lineWidth=3;c.strokeRect(-22,-22,44,44);c.restore();
        c.beginPath();c.arc(x,96,39,0,2*pi);c.stroke();
      }
      c.restore();
    }
  });
  const ledger=painted(512,512,(c,w,h)=>{
    c.fillStyle='#ddcda5';c.fillRect(0,0,w,h);
    for(let i=18;i<=500;i+=28){
      c.fillStyle='#829da4';c.fillRect(0,i,w,1.4);
      for(let x=19;x<490;x+=81){
        c.strokeStyle='#64533b';c.lineWidth=2;c.beginPath();c.moveTo(x,i-4);
        for(let p=0;p<6;p++)c.bezierCurveTo(x+6+p*7,i-3-rand()*16,x+14+p*7,i-18,x+8+p*7,i-4);
        c.stroke();
      }
    }
    c.fillStyle='#a74835';for(let x=6;x<510;x+=81)c.fillRect(x,0,2,h);
    c.fillRect(w-19,0,2,h);
  });
  const stitching=painted(128,512,(c,w,h)=>{
    c.fillStyle='#c27b3a';c.fillRect(0,0,w,h);
    for(let j=0;j<12000;j++){
      c.fillStyle=rand()<.52?'#4b1f0e20':'#e6c68a33';c.fillRect(rand()*w,rand()*h,1.5,2);
    }
    for(const x of [0,116]){
      c.fillStyle='#86411e';c.fillRect(x,0,12,h);c.fillStyle='#e1b168';c.fillRect(x+4,0,2,h);
      for(let y=0;y<h;y+=16){
        c.fillStyle='#743515';c.fillRect(x?x-9:x+14,y,6,14);
        c.fillStyle='#f0c078';c.fillRect(x?x-8:x+15,y,4,11);
      }
    }
  });
  const mat=(name,color,roughness=.5,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  function leather(name,color){
    const m=mat(name,color,.5,0,hide);m.bumpMap=hide;m.bumpScale=.00019;return m;
  }
  const boards=[
    leather('Chestnut calfskin',0x99512b),leather('Verdigris morocco leather',0x20635b),leather('Oxblood goatskin',0x9c3022)
  ],bands=[
    leather('Umber spine cords',0x6d321f),leather('Bottle green cords',0x12473e),leather('Claret spine cords',0x752117)
  ];
  const heel=leather('Edge of leather strap',0x784426),belt=mat('Saddle stitched bridle leather',0xffffff,.55,0,stitching),
    bronze=mat('Age darkened brass',0xae7531,.37,.6),brass=mat('Buckle highlights',0xf4bd5a,.27,.74),
    core=mat('Flecked paper edges',0xe9ddcc,.88,0,edge),cut=mat('Ruled bookkeeping slip',0xffffff,.94,0,ledger),
    lacing=mat('Carmine silk ribbon',0xa5302d,.56),linen=mat('Oversewn headband',0xb78f52,.75),
    green=mat('Verdigris green ribbon',0x19665b,.6),inside=mat('Punched holes',0x472310,.86);
  const gilding=mat('Gold leaf on the front board',0xffd474,.36,.62,die),
    numbers=mat('Gilt volume marks',0xffda81,.36,.54,spines);
  gilding.alphaTest=numbers.alphaTest=.45;
  function add(parent,geo,m,x=0,y=0,z=0){
    const obj=new THREE.Mesh(geo,m);obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function block(p,x,y,z,w,h,d,m,r=.001){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    return add(p,g,m,x,y,z);
  }
  function rod(p,x,y,z,r,l,m,axis='x'){
    const obj=add(p,new THREE.CylinderGeometry(r,r,l,16),m,x,y,z);
    if(axis==='x')obj.rotation.z=pi/2;
    if(axis==='z')obj.rotation.x=pi/2;
    return obj;
  }
  function skin(p,A,B,point,m,tx=(u,v)=>[u,v],flip=false){
    const pos=[],tex=[],ix=[];
    for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){
      const a=i/A,b=j/B,k=j*(A+1)+i,t=k+A+1;
      pos.push(...point(a,b));tex.push(...tx(a,b));
      if(i<A&&j<B)ix.push(...(flip?[k,t,k+1,k+1,t,t+1]:[k,k+1,t,k+1,t+1,t]));
    }
    const g=new THREE.BufferGeometry();g.setIndex(ix);
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));g.computeVertexNormals();return add(p,g,m);
  }
  function piping(p,points,r,m,s=28){
    const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(a=>new V(...a))),s,r,8);
    add(p,g,m);
  }
  function tip(p,x,y,z,sign,m){
    const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(.045*sign,0);shape.lineTo(0,-.045);shape.closePath();
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.001,bevelThickness:.0006,bevelSize:.0006,bevelSegments:1});
    const o=add(p,geo,m,x,y,z);o.rotation.x=-pi/2;
    rod(p,x+.011*sign,y+.0018,z+.011,.0027,.001,brass,'y');
    block(p,x+sign*.021,y-.002,z,.043,.006,.0023,m);
    block(p,x,y-.002,z+.021,.0023,.006,.043,m);
  }
  let base=.0043;
  for(const [i,w,h,d,tilt,dx,dz] of [
    [0,.398,.078,.276,-.038,.002,0],
    [1,.386,.066,.272,.067,-.009,.005],
    [2,.375,.075,.264,-.019,.003,.006]
  ]){
    const book=new THREE.Group();root.add(book);book.position.set(dx,base+h/2,dz);book.rotation.y=tilt;
    const a=w/2,b=h/2,c=d/2,r=.024,z=c-.007;
    block(book,0,0,-.002,w-.013,h-.013,d-.012,core,.003);
    for(const t of [-1,1]){
      block(book,0,t*(b-.0036),-.003,w,.0072,d-.006,boards[i],.0024);
      block(book,0,t*(b-.002),z-.018,w-.004,.0046,.01,bands[i],.002);
      block(book,0,t*(b-.003),-c+.004,w-.004,.0047,.009,bands[i],.002);
      tip(book,-t*(a-.001),b,-c+.001,t,bronze);
    }
    if(i===2){
      const g=add(book,new THREE.PlaneGeometry(w-.008,d-.046),gilding,0,b+.00018,-.014);g.rotation.x=-pi/2;
    }
    // A flattened rolled back, with raised cords, headbands and paired gilt fillets.
    const back=(x,yPad,zPad,angle)=>[x,(b+yPad)*Math.sin(angle),z+(r+zPad)*Math.cos(angle)];
    skin(book,1,22,(u,v)=>back((u-.5)*w,0,0,pi*(v-.5)),boards[i]);
    skin(book,1,18,(u,v)=>back((u-.5)*w,.0002,.0002,1.64*(v-.5)),numbers,(u,v)=>[u,1-(i+1-v)/3]);
    for(const s of [-1,1]){
      const plug=rod(book,s*(a-.001),0,z,b-.001,.002,bands[i]);plug.scale.z=r/(b-.001);
      const cap=rod(book,s*a,0,z,.024,.001,linen);cap.scale.z=.67;
      const tab=rod(book,s*(a+.0005),0,z,.022,.001,bands[i]);tab.scale.z=.67;
      for(const x of [s*w*.35,s*w*.09]){
        skin(book,6,20,(u,v)=>back(x+(u-.5)*.014,.0019*Math.sin(pi*u),.0034*Math.sin(pi*u),pi*(v-.5)),bands[i]);
        for(const off of [-.0041,.0041]){
          const pts=Array.from({length:15},(_,k)=>back(x+off,.0013,.0021,pi*(k/14-.5)));
          piping(book,pts,.00073,brass,16);
        }
      }
    }
    // Old balance sheets and silk markers between sections.
    for(const s of [-1,1]){
      const note=block(book,s*(a-.024),s*b*.29,-.071+i*.041,.101,.0016,.083,cut,0);
      note.rotation.y=(.13-i*.085)*s;
      if(s===1||i===1){
        const end=block(book,-.084+i*.032,.003*s,-c+.014,.061,.0013,.073,cut,0);end.rotation.y=.18*s;
      }
    }
    const x0=a-.002,rz=[.024,.07,.049][i];
    const ribbon=new THREE.CatmullRomCurve3([
      new V(x0-.018,.006,rz),new V(x0+.011,.004,rz-.001),
      new V(x0+.024,-.011,rz-.004),new V(x0+[.032,.041,.049][i],-.025,rz-.012)
    ]);
    skin(book,6,12,(u,v)=>{
      const q=ribbon.getPoint(v*(1-.12*Math.abs(Math.sin(pi*u))));
      return [q.x,q.y+.001*Math.sin(u*pi),q.z+(u-.5)*.018];
    },i===1?lacing:green);
    base+=h;
  }

  // The harness is made in one closed loop, compressed by the buckle at its front.
  const x=.059,y=base+.0023,bw=.04;
  const path=[
    [y,.061],[y+.002,.026],[y,-.009],[y,-.079],[y,-.123],
    [y-.003,-.13],[y-.014,-.133],[.106,-.139],[.025,-.141],[.008,-.14],
    [.0022,-.132],[.0022,-.08],[.0022,.035],[.0022,.122],[.004,.138],
    [.014,.149],[.034,.157],[.053,.16],[.139,.16],[.188,.159],[.208,.155],
    [.219,.147],[y,.132],[y,.096]
  ];
  const loop=new THREE.CatmullRomCurve3(path.map(([y,z])=>new V(x,y,z)),true);
  function ribbonPoint(u,v,d){
    const pos=loop.getPoint(v),dir=loop.getTangent(v);
    return [x+(u-.5)*bw,pos.y-dir.z*d,pos.z+dir.y*d];
  }
  skin(root,1,130,(u,v)=>ribbonPoint(u,v,.0019),belt,(u,v)=>[u,v*7]);
  skin(root,1,130,(u,v)=>ribbonPoint(u,v,-.0019),heel,undefined,true);
  for(const k of [0,1])skin(root,1,130,(u,v)=>ribbonPoint(k,v,.0038*(u-.5)),heel,undefined,k===1);
  // Brass roller, leather overlap and the stitched keeper loop.
  const bz=.041,by=y+.007;
  for(const s of [-1,1]){
    block(root,x+s*.024,by,bz,.006,.006,.062,brass,.0027);
    rod(root,x,by,bz+s*.029,.0034,.047,brass);
    rod(root,x+s*.025,by,bz+.029,.0045,.005,bronze);
  }
  rod(root,x,by,bz+.029,.0041,.042,bronze);
  rod(root,x,by-.0008,bz-.029,.0055,.036,heel);
  block(root,x,by+.001,bz-.002,.004,.004,.064,brass,.0018).rotation.x=.015;
  const flap=new THREE.CatmullRomCurve3([new V(x,y+.002,-.023),new V(x,y+.004,-.071),new V(x,y+.006,-.107)]);
  skin(root,8,8,(u,v)=>{
    const p=flap.getPoint(v);return [x+(u-.5)*.038,p.y,p.z+v**5*Math.abs(u-.5)*.023];
  },belt,(u,v)=>[u,v*.65]);
  for(let i=0;i<4;i++){
    const dy=y+.003+i*.001;
    rod(root,x,dy,-.026-.02*i,.0032,.0028,bronze,'y');
    rod(root,x,dy+.0016,-.026-.02*i,.0022,.001,inside,'y');
  }
  block(root,x,y+.0065,-.055,.047,.004,.014,heel,.0015);
  for(const s of [-1,1])block(root,x+s*.022,y+.002,-.055,.004,.011,.014,heel);
  for(const s of [-1,1])rod(root,x+s*.012,y+.0028,bz+.05,.0031,.0023,brass,'y');
  const coords=new THREE.Box3().setFromObject(root,true);for(const child of root.children)child.position.y-=coords.min.y;
  return root;
}
