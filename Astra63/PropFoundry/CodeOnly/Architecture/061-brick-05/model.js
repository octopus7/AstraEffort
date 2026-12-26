import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.46,.32,1];

export function createProp() {
  const tower = new THREE.Group();
  tower.name = 'Quayside water tower';
  const V = THREE.Vector3, pi = Math.PI, tau = 2*pi;
  let seed = 1898;
  function rand() {
    seed = Math.imul(seed,1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  const mat = (name,color,roughness=.7,metalness=.03,map=null) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  function texture(width,height,draw) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = width; c.height = height;
    draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }
  // Two metres of running bond. Embedded in both cylindrical and planar masonry.
  const bond = texture(768,768,c=>{
    c.fillStyle='#928375'; c.fillRect(0,0,768,768);
    const clay=['#a7543c','#a45239','#ae5b40','#b35c43','#994938','#a3533f','#b06246'];
    for (let j=0;j<16;j++) for(let i=-1;i<8;i++) {
      const x=i*96+(j%2)*48, y=j*48;
      c.fillStyle='#754234'; c.fillRect(x+1,y+2,94,44);
      c.fillStyle=clay[Math.floor(rand()*clay.length)];
      c.fillRect(x+2,y+3,92,40);
      c.fillStyle='#f8af7938'; c.fillRect(x+3,y+3,90,3);
      c.fillStyle='#56281b30'; c.fillRect(x+2,y+36,91,7);
      for(let n=0;n<21;n++) {
        c.fillStyle=rand()<.5?'#38160b11':'#ffe4b60f';
        c.fillRect(x+rand()*86+3,y+rand()*37+3,rand()*8+2,rand()*3+1);
      }
    }
  });
  const enameling = texture(512,1024,c=>{
    const shade=c.createLinearGradient(0,0,0,1024);
    ['#274e4c','#447976','#356b68','#2b625f','#1d4949'].forEach((v,i)=>shade.addColorStop(i/4,v));
    c.fillStyle=shade; c.fillRect(0,0,512,1024);
    for(let i=0;i<340;i++) {
      const y=rand()*1024,w=rand()*15+1;
      const g=c.createLinearGradient(0,y,0,y+300);
      g.addColorStop(0,rand()<.5?'#aed3a812':'#163e3c16'); g.addColorStop(1,'#18332600');
      c.fillStyle=g; c.fillRect(rand()*512,y,w,300);
    }
    for(const y of [0,342,684,1010]) for(let i=0;i<12;i++){
      const x=rand()*506;
      const g=c.createLinearGradient(0,y,0,y+125);
      g.addColorStop(0,'#84422b8c'); g.addColorStop(1,'#462c2000');
      c.fillStyle=g; c.fillRect(x,y,rand()*4+1,125);
    }
  });
  const brick=mat('Hand pressed red brick',bond?'#ffffff':'#a7543c',.88,0,bond);
  const red=mat('Moulded brick','#9e4733');
  const brickLight=mat('Fired arch headers','#bc6646');
  const buff=mat('Sandstone dressings','#d4b388',.83);
  const stone=mat('Cut foundation stone','#9c8b79',.9);
  const inset=mat('Deep recesses','#2b3434');
  const slate=mat('Gallery ironwork','#344343',.48,.48);
  const edge=mat('Iron edges','#596b67',.43,.42);
  const frame=mat('Bottle green sash paint','#255052',.47,.26);
  const tank=mat('Weathered water tank enamel',enameling?'#ffffff':'#366e69',.5,.32,enameling);
  const seam=mat('Tank lap joints','#234946',.49,.38);
  const heads=mat('Hammered rivets','#70928a',.44,.45);
  const cap=mat('Patinated sheet copper','#467976',.56,.34);
  const rib=mat('Roof folds','#749993',.46,.4);
  const copper=mat('Aged copper pipe','#aa5a34',.43,.55);
  const gild=mat('Worn brass fittings','#d69c4e',.4,.56);
  const cream=mat('Ivory enamel','#ecdbaf',.55,.15);
  const cinnabar=mat('Vermilion float marker','#c84725',.49,.22);
  const glass=mat('Sky in rippled glass','#739caa',.19,.48);
  const oak=mat('Oiled oak boards','#99552d');
  const oakLight=mat('Oak edge grain','#b86e3c');
  const batches=new Map();
  let a=0;
  function place(g,m,x=0,y=0,z=0) {
    g.translate(x,y,z);
    if(a) g.rotateY(a);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d) {
    const g=new THREE.BoxGeometry(w,h,d);
    if(m===brick) {
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++) {
        const f=Math.floor(i/4);
        uv.setXY(i,(uv.getX(i)-.5)*(f<2?d:w)/2+.5,((uv.getY(i)-.5)*(f===2||f===3?d:h)+y)/2);
      }
    }
    place(g,m,x,y,z);
  }
  function rod(m,p,q,r,n=8) {
    const v=new V(...p), w=new V(...q), axis=w.clone().sub(v);
    const g=new THREE.CylinderGeometry(r,r,axis.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
    place(g,m,...v.lerp(w,.5).toArray());
  }
  function tube(m,points,r,n=12,s=8) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    place(new THREE.TubeGeometry(path,n,r,s,false),m);
  }
  function lathe(m,profile,n=64) {
    const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),n);
    place(g,m);
  }
  function lip(m,r,y,h,b=.024,inner=r-.19,n=64) {
    lathe(m,[[inner,y],[r-b,y],[r,y+b],[r,y+h-b],[r-b,y+h],[inner,y+h],[inner,y]],n);
  }
  function barrel(m,r,y,h,reps=1,n=64) {
    const g=new THREE.CylinderGeometry(r,r,h,n);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*reps,uv.getY(i)*(m===brick?h/2:1));
    place(g,m,0,y+h/2,0);
  }
  function face(m,pts,z,d) {
    const s=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
    place(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,0,0,z);
  }
  function arch(m,bottom,spring,r,z,d) {
    const pts=[[-r,bottom],[r,bottom]];
    for(let i=0;i<=13;i++) pts.push([r*Math.cos(i*pi/13),spring+r*Math.sin(i*pi/13)]);
    face(m,pts,z,d);
  }

  // Heavy plinth and tapering offsets under the corbelled head.
  barrel(stone,2.045,0,.36);
  lip(buff,2.09,.32,.15,.035,1.7);
  barrel(brick,1.8,.43,6.94,6);
  lip(red,1.88,.49,.14);
  lip(brickLight,1.87,3.36,.1);
  lip(buff,1.94,3.46,.115);
  lip(red,1.91,6.7,.15);
  lip(brickLight,1.99,6.85,.135);
  lip(red,2.07,7.11,.13,.02,1.77);
  lip(buff,2.17,7.24,.15,.04,1.78);
  lip(stone,2.22,7.39,.105,.016,1.8);
  for(let j=0;j<40;j++) {
    a=j*tau/40;
    box(brickLight,0,7.05,1.94,.17,.18,.22);
  }
  for(let j=0;j<8;j++) {
    a=(j+.5)*tau/8;
    box(brick,0,3.69,1.856,.31,6.35,.215);
    box(stone,0,.24,1.946,.46,.48,.32);
    box(buff,0,.53,1.95,.46,.16,.32);
    for(const y of [3.52,6.75]) box(buff,0,y,1.886,.4,.14,.28);
    box(red,0,6.881,1.894,.43,.13,.31);
  }
  function opening(bottom,spring,r,door=false) {
    const w=door?.23:.168;
    arch(inset,bottom-.04,spring,r+w-.014,1.49,.332);
    arch(frame,bottom,spring,r,1.81,.042);
    arch(glass,door?spring-.05:bottom+.05,spring,r-.057,1.837,.022);
    for(const side of [-1,1]) {
      box(brick,side*(r+w/2),(bottom+spring)/2,1.774,w,spring-bottom,.27);
      box(buff,side*(r+w/2),spring,1.8,w+.081,.108,.302);
    }
    for(let j=0;j<13;j++) {
      const begin=j*pi/13+.008,end=(j+1)*pi/13-.008;
      const outer=r+w+(j===6?.064:0);
      const pts=[[r,begin],[outer,begin],[outer,end],[r,end]].map(([R,t])=>[R*Math.cos(t),spring+R*Math.sin(t)]);
      face(j===6?buff:(j%3?brickLight:red),pts,1.681,j===6?.287:.24);
    }
    box(buff,0,bottom,1.8,2*r+2*w+.135,.13,.376);
    box(frame,0,spring,1.876,2*r,.065,.044);
    for(let j=1;j<4;j++){
      const t=j*pi/4;
      rod(frame,[0,spring,1.874],[Math.cos(t)*(r-.025),spring+Math.sin(t)*(r-.025),1.874],.021);
    }
    if(door) {
      const H=spring-bottom-.09;
      for(let j=0;j<10;j++) box(j%3?oak:oakLight,(j-4.5)*(2*r-.072)/10,spring-.04-H/2,1.871,(2*r-.072)/10-.009,H,.052);
      box(oakLight,0,(spring+bottom)/2,1.903,.049,H,.032);
      for(const s of [-1,1]) {
        for(const y of [bottom+.3,spring-.32]) {
          box(slate,s*.38,y,1.907,.49,.073,.045);
          rod(gild,[s*.194,y,1.922],[s*.194,y,1.945],.026);
        }
        box(slate,s*.11,bottom+.92,1.902,.085,.234,.035);
        rod(gild,[s*.11,bottom+.92,1.91],[s*.11,bottom+.92,1.988],.039);
      }
    } else {
      box(frame,0,(bottom+spring)/2,1.87,.045,spring-bottom,.038);
      for(let j=1;j<=2;j++) box(frame,0,bottom+(spring-bottom)*j/3,1.87,2*r,.044,.035);
    }
  }
  for(let j=0;j<8;j++) {
    a=j*pi/4;
    if(j===1) continue;
    opening(4.125,5.76,.437);
    if(j===0) opening(.31,2.285,.683,true);
    else if(j%2===0) opening(1.04,2.15,.36);
    else {
      box(inset,0,1.986,1.791,.67,.873,.093);
      for(let k=0;k<7;k++) box(frame,0,1.64+k*.109,1.86,.63,.072,.083);
      for(const y of [1.525,2.45]) box(buff,0,y,1.825,.85,.105,.208);
    }
  }
  a=0;
  box(stone,0,.069,2.082,1.84,.138,.667);
  box(buff,0,.195,2.01,1.7,.125,.447);
  box(stone,0,.306,1.921,1.576,.103,.367);

  // A riveted steel reservoir supported by a bracketed maintenance walk.
  barrel(slate,2.86,7.50,.135);
  lip(edge,2.902,7.47,.19,.029);
  lip(gild,2.912,7.634,.043,.009);
  barrel(tank,2.353,7.62,3.765,12);
  lip(seam,2.431,7.66,.156,.03);
  for(const y of [8.87,10.115,11.286]) {
    lip(seam,2.397,y,.103,.018);
    lip(heads,2.403,y+.081,.021,.006);
  }
  for(let j=0;j<16;j++) {
    a=j*tau/16;
    rod(slate,[0,6.68,1.835],[0,7.51,2.726],.076,6);
    rod(edge,[0,7.076,2.048],[0,7.513,2.175],.055,6);
    box(slate,0,7.461,2.526,.17,.092,.625);
    a+=pi/16;
    rod(slate,[0,7.631,2.796],[0,8.589,2.796],.034);
    rod(gild,[0,7.654,2.796],[0,7.797,2.796],.058);
    rod(gild,[0,8.48,2.796],[0,8.602,2.796],.045);
    if(j!==14) {
      for(const y of [8.056,8.55]) {
        rod(y>8.2?gild:edge,[0,y,2.796],[2.796*Math.sin(pi/8),y,2.796*Math.cos(pi/8)],y>8.2?.035:.024);
      }
    }
  }
  for(let j=0;j<12;j++) {
    a=(j+.5)*tau/12;
    box(seam,0,9.553,2.358,.084,3.615,.041);
    for(let i=0;i<16;i++) rod(heads,[0,7.921+i*.216,2.369],[0,7.921+i*.216,2.402],.025,6);
  }
  for(let j=0;j<60;j++) {
    a=j*tau/60;
    for(const y of [7.743,8.919,10.165,11.335]) {
      const z=y<8?2.416:2.389;
      rod(heads,[0,y,z],[0,y,z+.029],.026,6);
    }
  }

  // Float gauge with open brass rails, porcelain scale and sliding indicator.
  a=.109;
  box(slate,0,9.827,2.42,.368,2.96,.1);
  box(cream,0,9.831,2.476,.279,2.828,.032);
  for(const x of [-.176,.176]) rod(gild,[x,8.347,2.5],[x,11.28,2.5],.025);
  for(let k=0;k<24;k++) box(k%4===0?cinnabar:slate,-.052,8.518+k*.114,2.499,k%4===0?.168:.084,k%4===0?.046:.022,.021);
  face(cinnabar,[[-.177,10.485],[.223,10.354],[.223,10.61]],2.509,.077);
  for(const y of [8.354,11.27]) box(gild,0,y,2.417,.46,.092,.202);

  // Gooseneck overflow and a flanged isolation valve.
  a=pi/4;
  rod(copper,[0,.1,2.09],[0,6.76,2.09],.133,16);
  tube(copper,[[0,6.73,2.09],[0,6.934,2.089],[0,7.075,2.179],[0,7.17,2.352],[0,7.35,2.431],[0,7.64,2.431]],.133,16,12);
  rod(copper,[0,7.634,2.431],[0,10.689,2.431],.133,16);
  tube(copper,[[0,10.663,2.431],[0,10.82,2.417],[0,10.931,2.365],[0,10.981,2.181]],.133,12,12);
  for(const y of [.196,1.07,1.694,3.557,5.595,6.707,7.822,9.298,10.52]) {
    const z=y<7?2.09:2.431;
    rod(slate,[0,y-.069,z],[0,y+.069,z],.166,12);
    rod(gild,[0,y-.027,z],[0,y+.027,z],.176,12);
    if(y<7) box(slate,0,y,1.914,.184,.148,.336);
  }
  rod(gild,[0,1.384,2.025],[0,1.384,2.33],.147,12);
  rod(slate,[0,1.384,2.325],[0,1.384,2.508],.049);
  place(new THREE.TorusGeometry(.221,.026,6,20),cinnabar,0,1.384,2.502);
  for(let j=0;j<3;j++) rod(cinnabar,[0,1.384,2.5],[.22*Math.cos(j*tau/3),1.384+.22*Math.sin(j*tau/3),2.5],.022);
  rod(gild,[0,1.384,2.48],[0,1.384,2.535],.057);
  rod(slate,[0,0,2.09],[0,.148,2.09],.208,12);

  // Galvanized access ladder tied back to the piers.
  a=-pi/8;
  for(const x of [-.265,.265]) {
    rod(edge,[x,.508,2.935],[x,8.333,2.935],.038);
    tube(edge,[[x,8.326,2.935],[x,8.516,2.879],[x,8.565,2.77],[x,8.537,2.689],[x,8.403,2.656],[x,7.639,2.656]],.038);
    for(const y of [1.053,3.487,5.741,7.571]) rod(slate,[x*.42,y,1.891],[x,y,2.935],.041);
  }
  for(let j=0;j<24;j++) rod(gild,[-.262,.64+j*.296,2.933],[.262,.64+j*.296,2.933],.026);

  a=0;
  lip(cream,2.461,11.386,.11,.019);
  lip(slate,2.564,11.489,.133,.023,0);
  lathe(cap,[[2.577,11.597],[2.617,11.671],[2.343,11.805],[.537,12.689],[0,12.689]]);
  lip(copper,2.637,11.61,.07,.012);
  for(let j=0;j<24;j++){
    a=j*tau/24;
    rod(rib,[0,11.658,2.622],[0,12.692,.537],.024,6);
  }
  a=0;
  barrel(slate,.53,12.655,.643,1,24);
  lip(gild,.638,12.644,.092,.018,.426,32);
  for(let j=0;j<4;j++) lip(edge,.566,12.784+j*.118,.064,.014,.47,24);
  for(let j=0;j<8;j++) {
    a=j*pi/4;
    box(buff,0,13.007,.555,.081,.575,.061);
  }
  a=0;
  lip(copper,.694,13.26,.075,.012,0,32);
  lathe(cap,[[.694,13.335],[.228,13.665],[.072,13.836],[0,13.836]],32);
  rod(gild,[0,13.699,0],[0,13.993,0],.049,10);
  place(new THREE.SphereGeometry(.098,12,8),gild,0,13.929,0);
  for(const [m,geometries] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(geometries),m);
    mesh.name=m.name;
    tower.add(mesh);
  }
  return tower;
}
