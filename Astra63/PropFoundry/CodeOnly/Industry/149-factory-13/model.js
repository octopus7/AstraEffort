import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.51,1.18,1];

export function createProp(){
  const g=new THREE.Group(), pi=Math.PI, tau=2*pi;
  let seed=51981;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  // Generate the fine moulding sand and saw-cut grain at object scale.
  function grain(wood){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const c=canvas.getContext('2d'), img=c.createImageData(512,512);
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const i=4*(512*y+x), u=x*tau/512, v=y*tau/512;
      const ray=v*11+3*Math.sin(u+Math.sin(2*v))+1.3*Math.cos(u*3+v)*Math.cos(v*4)+.83*Math.sin(v*7+u);
      const dust=13*Math.sin(2*u+Math.sin(v*3))+8*Math.cos(v*9+Math.cos(u*6));
      const col=wood?219+10*Math.sin(ray)+10*Math.cos(ray*3.1)-25*Math.pow(Math.abs(Math.cos(ray/2)),26)+24*(rand()-.5)
        :206+dust+59*(rand()-.5)+46*(rand()-.5)-(rand()<.039?65:0);
      img.data[i]=img.data[i+1]=img.data[i+2]=col;img.data[i+3]=255;
    }
    c.putImageData(img,0,0);
    const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.name=wood?'Rip sawn oak fibres':'Silica grain and powdered coal';
    tex.colorSpace=THREE.SRGBColorSpace;
    if(!wood)tex.repeat.set(1.5,1.5);
    tex.anisotropy=4;return tex;
  }
  const fibres=grain(true), speckle=grain(false);
  const mat=(name,color,metalness=.01,roughness=.84,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const top=mat('Rammed yellow casting sand',0xeac07b,0,.95,speckle);
  const draft=mat('Soot on drafted faces',0x9d633c,0,.98,speckle);
  const cavity=mat('Graphite dressed wheel recess',0x8a5131,0,.9,speckle);
  const deep=mat('Deep gate and hub impression',0x552f21,0,.95,speckle);
  const board=mat('Golden oak flask',0xc5783e,.01,.67,fibres), sill=mat('Smoked oak bottom board',0x8d4928,.02,.77,fibres);
  const plank=mat('Rift sawn oak',0xb26436,.02,.73,fibres);
  const iron=mat('Deep green corner irons',0x285956,.49,.48);
  const steel=mat('Cleaned grey steel',0x899795,.66,.36), bolt=mat('Black iron pins',0x37444a,.59,.48);
  const brass=mat('Worn brass bushes',0xc48c45,.66,.38);
  const mesh=(geo,m,x=0,y=0,z=0)=>{
    const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;
  };
  const box=(m,x,y,z,a,b,c,r=.004)=>mesh(new RoundedBoxGeometry(a,b,c,1,r),m,x,y,z);
  function pin(m,x,y,z,r,len,axis='y',n=16,r2=r){
    const o=mesh(new THREE.CylinderGeometry(r2,r,len,n),m,x,y,z);
    if(axis==='z')o.rotation.x=pi/2;
    if(axis==='x')o.rotation.z=-pi/2;
    return o;
  }
  function layer(m,s,y,h,bevel=.003){
    const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:10});
    const meshLayer=mesh(geo,m,0,y,0);meshLayer.rotation.x=-pi/2;
    return meshLayer;
  }
  const C=-.139, E=.392;
  function rectangle(w,d){
    const s=new THREE.Shape();
    s.moveTo(-w,-d);s.lineTo(w,-d);s.lineTo(w,d);s.lineTo(-w,d);s.closePath();
    return s;
  }
  // Continuous negative for the rim, feed runner and pouring cup.
  function perimeter(r,b,t){
    const p=new THREE.Path(), a=Math.asin(t/r), a2=Math.asin(t/b);
    p.moveTo(C+r*Math.cos(a),t);
    p.lineTo(E-b*Math.cos(a2),t);
    p.absarc(E,0,b,pi-a2,-pi+a2,true);
    p.lineTo(C+r*Math.cos(a),-t);
    p.absarc(C,0,r,-a,-tau+a,true);
    p.closePath();return p;
  }
  function disk(x,y,r){
    const p=new THREE.Path();p.absarc(x,y,r,0,tau,true);return p;
  }
  function punch(p,r,b,t){
    p.holes.push(perimeter(r,b,t));
    for(const sign of [-1,1])p.holes.push(disk(.315,sign*.224,.027));
    return p;
  }
  box(deep,0,.077,0,1.127,.116,.777);
  layer(draft,punch(rectangle(.562,.386),.336,.087,.026),.139,.101);
  layer(top,punch(rectangle(.561,.384),.341,.092,.031),.234,.022,.005);
  // A deeper hub, a recessed rim and a shallow spoke bed.
  const spokes=new THREE.Shape();
  spokes.absarc(C,0,.287,0,tau,false);
  spokes.holes.push(disk(C,0,.105));
  layer(cavity,spokes,.134,.037);
  const runner=rectangle(.073,.022);
  const feed=layer(cavity,runner,.133,.026);feed.position.x=.260;
  pin(cavity,E,.145,0,.076,.021,'y',48,.083);
  pin(deep,E,.157,0,.053,.006,'y',36);
  pin(draft,C,.155,0,.057,.064,'y',48,.052);
  const centre=new THREE.Shape();centre.absarc(C,0,.049,0,tau,false);
  layer(top,centre,.185,.006,.003);
  for(const sign of [-1,1])pin(deep,.315,.15,sign*.224,.026,.03);
  // Rounded sand islands of a six-spoke flywheel pattern.
  function pocket(r1,r2,extra){
    const a=.25+extra, b=pi/3-a, c=.094+extra*.5, d=pi/3-c;
    const p=new THREE.Shape();
    const pt=(r,th)=>[r*Math.cos(th),r*Math.sin(th)];
    p.moveTo(...pt(r1,a+.125));p.absarc(0,0,r1,a+.125,b-.125,false);
    p.quadraticCurveTo(...pt(r1,b),...pt(r1+.027,b+.032));
    p.lineTo(...pt(r2-.03,d-.021));
    p.quadraticCurveTo(...pt(r2,d),...pt(r2,d-.085));
    p.absarc(0,0,r2,d-.085,c+.085,true);
    p.quadraticCurveTo(...pt(r2,c),...pt(r2-.03,c+.021));
    p.lineTo(...pt(r1+.027,a-.032));
    p.quadraticCurveTo(...pt(r1,a),...pt(r1,a+.125));p.closePath();return p;
  }
  for(let i=0;i<6;i++){
    const lower=layer(draft,pocket(.108,.275,0),.17,.072,.004);
    const upper=layer(top,pocket(.113,.27,.027),.234,.022,.005);
    for(const o of [lower,upper]){o.position.x=C;o.rotateZ(i*tau/6+pi/6)}
  }
  // Bottom board, two rows of timber sides, steel wraparound corner straps.
  for(let i=-2;i<=2;i++)box(i%2?sill:plank,0,.016,i*.175,1.221,.032,.174);
  for(const s of [-1,1]){
    box(sill,0,.051,s*.405,1.203,.046,.048);
    box(board,0,.165,s*.405,1.206,.183,.048,.006);
    box(sill,s*.58,.051,0,.044,.046,.769);
    box(plank,s*.58,.165,0,.044,.183,.769,.006);
    box(iron,0,.25,s*.427,1.208,.022,.013,.003);
    box(iron,s*.601,.25,0,.013,.022,.82,.003);
    for(const t of [-1,1]){
      box(iron,s*.548,.143,t*.431,.121,.254,.017,.005);
      box(iron,s*.604,.143,t*.376,.018,.254,.117,.005);
      box(iron,s*.553,.263,t*.376,.119,.016,.124,.006);
      for(const y of [.065,.203]){
        pin(steel,s*.535,y,t*.445,.016,.012,'z',8);
        pin(steel,s*.618,y,t*.366,.016,.012,'x',8);
      }
      // Locating pins key the cope onto the drag.
      pin(brass,s*.553,.273,t*.376,.036,.016,'y',24);
      pin(steel,s*.553,.313,t*.376,.021,.075,'y',24,.018);
      pin(steel,s*.553,.355,t*.376,.018,.009,'y',24,.013);
    }
    // Side grips riveted through broad reinforcing pads.
    for(const t of [-1,1]){
      box(iron,s*.607,.156,t*.148,.026,.153,.08,.009);
      pin(bolt,s*.654,.149,t*.148,.024,.102,'x');
      pin(brass,s*.623,.149,t*.148,.031,.022,'x');
      for(const y of [.105,.212])pin(steel,s*.623,y,t*.148,.011,.012,'x',8);
      box(iron,s*.692,.149,t*.148,.05,.059,.05,.01);
      pin(brass,s*.692,.149,t*.111,.028,.026,'z',20);
    }
    pin(bolt,s*.692,.149,0,.021,.358,'z',20);
    pin(board,s*.692,.149,0,.029,.211,'z',24);
    // Flush through-bolts retain the top plank.
    for(const x of [-.328,.328]){
      pin(bolt,x,.16,s*.431,.022,.009,'z');
      pin(steel,x,.16,s*.442,.014,.015,'z',6);
    }
  }
  // A few broken crumbs at the cup and near the pin seats.
  for(let i=0;i<42;i++){
    const s=i%2?1:-1, x=rand()*.91-.455, z=s*(.345+rand()*.027);
    const o=mesh(new THREE.DodecahedronGeometry(.002+rand()*.006),top,x,.261,z);
    o.scale.y=.45+rand()*.48;o.rotation.y=rand()*5;
  }
  const batches=new Map();
  for(const o of [...g.children]){
    o.updateMatrix();
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    geo.applyMatrix4(o.matrix);
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(geo);g.remove(o);
  }
  for(const [m,list] of batches)mesh(mergeGeometries(list),m);
  return g;
}
