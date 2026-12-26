import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Terraced house bay, 4 x 3 m, 250 mm wall. Flush ends x=±2, pavement y=0,
// centre line z=0, street +Z. Door 1.20 x 2.30, window 1.60 square, sill y=.70.
export const view=[.34,.155,1];

export function createProp(){
  const house=new THREE.Group();
  house.name='Cream lime render terraced house frontage';
  const pi=Math.PI,tau=pi*2,doorX=-1.04,winX=.85;
  let state=595;
  function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
  function group(name,x=0,y=0,z=0){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);house.add(g);return g;
  }
  const shell=group('Rendered masonry and stone dressings');
  const casing=group('Fixed fanlight and external joinery');
  const door=group('Inward opening door on left pintles',doorX-.6,0,-.003);
  const window=group('Paired sash window',winX,.7,0);
  const curtains=group('Tied linen curtains and rail',winX,.7,0);
  function mat(name,color,roughness=.66,metalness=0,map){
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness});if(map)m.map=map;
    return m;
  }
  function canvas(w,h){
    const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d');
  }
  function texture(c){
    const t=new THREE.CanvasTexture(c.canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  }
  const ctx=canvas(1024,768);
  ctx.fillStyle='#e3cda9';ctx.fillRect(0,0,1024,768);
  for(let i=0;i<380;i++){
    const r=7+70*rnd(),x=1024*rnd(),y=768*rnd();
    const w=ctx.createRadialGradient(x,y,0,x,y,r);
    w.addColorStop(0,i%3?'#ffedcc2b':'#b5794b18');w.addColorStop(1,'#fff4cf00');
    ctx.fillStyle=w;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let j=0;j<32000;j++){
    ctx.fillStyle=j%2?'#87553531':'#fffbcd55';
    ctx.fillRect(1024*rnd(),768*rnd(),rnd()*2.1,.6+rnd());
  }
  for(let j=0;j<50;j++){
    const x=j%2?8+rnd()*100:505+rnd()*400,y=j%2?68:584;
    const h=15+rnd()*101,w=3+rnd()*8;
    const stain=ctx.createLinearGradient(0,y,0,y+h);
    stain.addColorStop(0,'#86593c30');stain.addColorStop(1,'#8c684000');
    ctx.fillStyle=stain;ctx.fillRect(x,y,w,h);
  }
  const stucco=mat('Hand trowelled ivory lime plaster',0xffffff,.87,0,texture(ctx));
  const trim=mat('Warm cream limestone trim',0xe1cfb2,.78);
  const sandstone=mat('Honey coloured cut stone',0xc3ab87,.82);
  const granite=mat('Warm granite foundation',0x998f80,.88);
  const seam=mat('Stone joint shadow',0x786b57,.83);
  const teal=mat('Dark teal joinery',0x255052,.42,.12);
  const light=mat('Waxed raised teal mouldings',0x427870,.35,.12);
  const deep=mat('Deep green recessed panels',0x113637,.5,.07);
  const fill=mat('Painted door rails',0x2c655d,.41,.13);
  const brass=mat('Burnished brass hardware',0xdda34b,.29,.72);
  const old=mat('Bronze fittings in shade',0x87613a,.39,.6);
  const lead=mat('Aged bronze flashing',0x467267,.44,.5);
  const flax=mat('Gathered pale linen',0xf9e4b8,.9);
  flax.side=THREE.DoubleSide;
  const gl=canvas(512,512);
  const sky=gl.createLinearGradient(0,0,0,512);
  sky.addColorStop(0,'#a1c3c8');sky.addColorStop(.58,'#558390');sky.addColorStop(1,'#264c5d');
  gl.fillStyle=sky;gl.fillRect(0,0,512,512);
  for(let j=0;j<10;j++){
    const x=66*j-42,y=267+rnd()*65;
    gl.fillStyle='#17344659';gl.fillRect(x,y,66,512-y);gl.fillRect(x+12,y-40,14,48);
    gl.beginPath();gl.moveTo(x,y);gl.lineTo(x+33,y-33);gl.lineTo(x+66,y);gl.fill();
  }
  for(const [x,w] of [[210,18],[249,76],[578,35]]){
    gl.fillStyle='#fff9dd38';gl.beginPath();gl.moveTo(x,0);gl.lineTo(x+w,0);
    gl.lineTo(x-330+w,512);gl.lineTo(x-330,512);gl.fill();
  }
  const glass=mat('Mouth blown blue grey window glass',0xe1f0fa,.18,.19,texture(gl));
  glass.transparent=true;glass.opacity=.69;glass.side=THREE.DoubleSide;glass.depthWrite=false;
  const skyglass=mat('Fanlight rippled blue glass',0xb0cdd9,.22,.18,glass.map);
  skyglass.side=THREE.DoubleSide;

  function put(g,geo,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;
  }
  function box(g,m,x,y,z,w,h,d,r=.006){
    const geo=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    return put(g,geo,m,x,y,z);
  }
  function round(g,m,x,y,z,r,h,n=16){
    return put(g,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
  }
  function cap(g,m,x,y,z,rx,ry=rx,rz=rx){
    const o=put(g,new THREE.SphereGeometry(1,14,8),m,x,y,z);o.scale.set(rx,ry,rz);return o;
  }
  function stone(s,m,z,t,b=.003,g=shell){
    return put(g,new THREE.ExtrudeGeometry(s,{depth:t,bevelSize:b,bevelThickness:b,
      bevelEnabled:b>0,bevelSegments:1,curveSegments:14}),m,0,0,z);
  }
  function panelUV(geo,x,y,w,h){
    const {position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-x)/w,(p.getY(i)-y)/h);
  }
  // True apertures in the wall. The arched fanlight sits over the full door clear height.
  const facade=new THREE.Shape();
  facade.moveTo(-2,0);facade.lineTo(doorX-.6,0);facade.lineTo(doorX-.6,2.3);
  facade.absellipse(doorX,2.3,.6,.321,pi,0,true);
  facade.lineTo(doorX+.6,0);facade.lineTo(2,0);facade.lineTo(2,3);facade.lineTo(-2,3);facade.closePath();
  const opening=new THREE.Path();
  opening.moveTo(.05,.7);opening.lineTo(.05,2.3);opening.lineTo(1.65,2.3);
  opening.lineTo(1.65,.7);opening.closePath();facade.holes.push(opening);
  const wall=stone(facade,stucco,-.125,.25,0);
  const wa=wall.geometry.attributes;
  for(let i=0;i<wa.position.count;i++){
    const p=wa.position,n=wa.normal,x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    wa.uv.setXY(i,Math.abs(n.getX(i))>.7?z*.25:(x+2)/4,n.getZ(i)<-.99?.48+y*.1:Math.abs(n.getY(i))>.7?z/3:y/3);
  }
  // Modular granite plinth and the small recessed panel under the window.
  for(const [x,w,count] of [[-1.891,.218,1],[.856,2.288,5]]){
    box(shell,seam,x,.119,.138,w,.238,.032,0);
    for(let j=0;j<count;j++){
      const u=x-w/2+(j+.5)*w/count;
      box(shell,granite,u,.116,.16,w/count-.006,.232,.085,.008);
    }
    box(shell,sandstone,x,.249,.168,w,.045,.113,.007);
    box(shell,trim,x,.285,.155,w,.04,.084,.005);
  }
  box(shell,sandstone,winX,.447,.136,1.285,.214,.04,.012);
  box(shell,trim,winX,.447,.155,1.245,.176,.036,.008);
  box(shell,sandstone,winX,.447,.174,1.13,.104,.012,.005);
  box(shell,trim,winX,.447,.18,1.1,.082,.021,.005);
  // Deep modillion cornice below the next storey. All ends remain flush.
  box(shell,sandstone,0,2.806,.15,4,.038,.062,.005);
  box(shell,trim,0,2.837,.172,4,.04,.104,.006);
  box(shell,sandstone,0,2.895,.147,4,.082,.064,0);
  for(let i=0;i<20;i++)box(shell,trim,(i-9.5)*.2,2.89,.201,.097,.08,.079,.005);
  box(shell,trim,0,2.949,.191,4,.066,.169,.009);
  box(shell,lead,0,2.987,.207,4,.026,.197,.006);
  // Quoin blocks frame the stucco panels without protruding into the next bay.
  for(const sign of [-1,1]){
    for(let j=0;j<8;j++){
      const w=j%2?.125:.163;
      box(shell,j%3===0?sandstone:trim,sign*(2-w/2),.462+j*.305,.136,w,.295,.047,.006);
    }
    for(const [x,w] of [[doorX+sign*.672,.144],[winX+sign*.844,.088]]){
      const bottom=x<0?.013:.735;
      box(shell,sandstone,x,(bottom+2.3)/2,.154,w,2.3-bottom,.083,.009);
      box(shell,trim,x,(bottom+2.3)/2,.189,w-.03,2.3-bottom,.058,.008);
      box(shell,trim,x,2.273,.19,w+.06,.097,.145,.008);
      box(shell,sandstone,x,2.219,.177,w+.044,.025,.121,.004);
      if(x<0){
        box(shell,granite,x,.157,.177,.187,.314,.147,.01);
        box(shell,trim,x,.323,.168,.194,.047,.143,.008);
      }
    }
  }
  // The voussoirs follow two concentric elliptical arcs.
  function arch(rx,ry,outer,outerY,a,b,steps){
    const s=new THREE.Shape();
    s.moveTo(doorX+rx*Math.cos(a),2.3+ry*Math.sin(a));
    for(let i=1;i<=steps;i++){
      const t=a+(b-a)*i/steps;s.lineTo(doorX+rx*Math.cos(t),2.3+ry*Math.sin(t));
    }
    for(let i=steps;i>=0;i--){
      const t=a+(b-a)*i/steps;s.lineTo(doorX+outer*Math.cos(t),2.3+outerY*Math.sin(t));
    }
    s.closePath();return s;
  }
  stone(arch(.603,.32,.741,.44,0,pi,32),sandstone,.123,.048,0);
  for(let i=0;i<11;i++){
    const key=i===5;
    const piece=arch(key?.56:.603,key?.293:.325,key?.77:.738,key?.485:.442,i*pi/11+.011,(i+1)*pi/11-.011,4);
    stone(piece,key?sandstone:trim,.163,key?.093:.052,.004);
  }
  stone(arch(.598,.32,.635,.363,0,pi,35),trim,.188,.04,.003);
  stone(arch(.545,.27,.604,.325,0,pi,30),teal,-.018,.117,.002,casing);
  const fan=new THREE.Shape();fan.absellipse(doorX,2.3,.584,.305,0,pi,false);fan.closePath();
  const fanGeo=new THREE.ShapeGeometry(fan,16);panelUV(fanGeo,doorX-.6,2.23,1.2,.4);
  put(casing,fanGeo,skyglass,0,0,.039);
  for(let j=1;j<6;j++){
    const a=j*pi/6,x=Math.cos(a)*.564,y=Math.sin(a)*.286;
    box(casing,light,doorX+x/2,2.3+y/2,.064,Math.hypot(x,y),.019,.044,.003).rotation.z=Math.atan2(y,x);
  }
  box(casing,teal,doorX,2.321,.045,1.23,.046,.137);
  cap(casing,brass,doorX,2.335,.092,.073,.064,.029);
  for(const s of [-1,1]){
    box(casing,teal,doorX+s*.618,1.148,.077,.038,2.296,.103);
    box(casing,light,doorX+s*.606,1.148,.126,.022,2.296,.026,.003);
    box(casing,teal,doorX+s*.628,1.159,-.129,.075,2.318,.048);
    box(casing,teal,doorX+s*.607,1.148,-.04,.02,2.296,.166,.004);
    box(casing,trim,winX+s*.831,1.5,-.132,.07,1.693,.048);
  }
  box(casing,teal,doorX,2.337,-.129,1.329,.075,.048);
  box(casing,teal,doorX,2.307,-.038,1.201,.046,.169,.003);
  box(casing,granite,doorX,.018,.067,1.216,.036,.35,.006);
  // The four recessed panels, brass knocker, key escutcheon and letter slot
  // all move with the leaf about its left edge.
  box(door,teal,.6,1.162,.044,1.19,2.248,.093,.007);
  for(const x of [.335,.865])for(const [y,h] of [[.438,.523],[1.616,1.061]]){
    box(door,deep,x,y,.096,.438,h,.018,.005);
    box(door,light,x,y,.105,.409,h-.037,.029,.012);
    box(door,deep,x,y,.119,.367,h-.082,.012,.004);
    box(door,fill,x,y,.125,.334,h-.117,.024,.011);
    box(door,light,x,y,-.005,.406,h-.032,.018,.007);
    box(door,teal,x,y,-.014,.362,h-.089,.018,.006);
  }
  box(door,old,.6,.096,.095,1.144,.079,.019,.004);
  box(door,brass,.6,.914,.101,.415,.119,.037,.016);
  box(door,deep,.6,.914,.122,.343,.06,.011,.005);
  box(door,old,.6,.927,.132,.332,.043,.014,.004);
  box(door,brass,.6,.944,.144,.348,.018,.013,.005);
  box(door,old,.603,.92,-.014,.376,.086,.025,.006);
  cap(door,old,.6,1.66,.113,.089,.11,.028);
  cap(door,brass,.6,1.668,.138,.065,.061,.05);
  cap(door,old,.6,1.43,.117,.052,.052,.038);
  put(door,new THREE.TorusGeometry(.105,.02,9,28),brass,.6,1.547,.169);
  round(door,brass,.6,1.651,.17,.023,.125).rotation.z=pi/2;
  for(const side of [1,-1]){
    const z=side===1?.112:-.023;
    box(door,old,1.122,1.021,z,.079,.22,.031,.012);
    cap(door,brass,1.122,1.07,z+side*.04,.049,.049,.05);
    cap(door,deep,1.122,.963,z+side*.017,.011,.019,.004);
  }
  for(const y of [.29,1.144,2.02])round(door,old,.004,y,-.02,.015,.138,10);

  // Window cornice, cill and brackets.
  box(shell,sandstone,winX,2.396,.16,1.786,.177,.094,.007);
  box(shell,trim,winX,2.399,.193,1.758,.143,.084,.009);
  box(shell,sandstone,winX,2.407,.231,1.57,.054,.014,.005);
  box(shell,trim,winX,2.501,.193,1.884,.052,.16,.009);
  box(shell,sandstone,winX,2.536,.207,1.947,.037,.201,.007);
  box(shell,trim,winX,2.414,.242,.169,.186,.068,.011);
  box(shell,sandstone,winX,.608,.176,1.76,.086,.141,.006);
  box(shell,trim,winX,.662,.187,1.89,.076,.228,.009);
  for(const s of [-1,1]){
    box(shell,sandstone,winX+.739*s,.49,.166,.174,.189,.09,.011);
    box(shell,trim,winX+.739*s,.545,.187,.204,.073,.16,.009);
  }
  for(const h of [.667,2.332])box(casing,trim,winX,h,-.135,1.734,.074,.072,.005);
  for(const h of [.042,1.558])box(window,teal,0,h,.03,1.6,.084,.159);
  for(const x of [-.761,0,.761])box(window,teal,x,.8,.033,.08,1.46,.155);
  for(const s of [-1,1]){
    const x=s*.381;
    for(const v of [-1,1])box(window,light,x+v*.321,.8,.093,.032,1.452,.053,.004);
    for(const h of [.109,.802,1.496])box(window,light,x,h,.093,.644,h===.802?.063:.039,.058,.004);
    box(window,teal,x,1.152,.077,.031,.66,.059,.003);
    box(window,teal,x,1.158,.08,.647,.032,.062,.003);
    box(window,old,x,.79,-.049,.126,.047,.022,.004);
    cap(window,brass,x,.789,-.066,.032,.018,.026);
  }
  put(window,new THREE.PlaneGeometry(1.538,1.522),glass,0,.8,.033);
  // Pleats are actual cloth geometry behind the glass, also visible indoors.
  round(curtains,old,0,1.698,-.2,.014,1.957,12).rotation.z=pi/2;
  for(const sign of [-1,1]){
    cap(curtains,brass,sign*.979,1.698,-.2,.033);
    box(curtains,old,sign*.88,1.674,-.161,.042,.067,.094,.005);
    const cloth=new THREE.PlaneGeometry(1,1,32,14);
    const {position:p,uv}=cloth.attributes;
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i);
      const width=v<.31?.474-.183*v/.31:.291+.452*((v-.31)/.69)**1.36;
      const wave=Math.sin(u*tau*5.5);
      p.setXYZ(i,sign*(.863-width*u),-.038+1.728*v+.015*wave*(1-v),-.208+.031*wave-.01*Math.sin(4*v));
    }
    p.needsUpdate=true;cloth.computeVertexNormals();put(curtains,cloth,flax);
    box(curtains,old,sign*.713,.498,-.212,.309,.06,.087,.014);
  }

  // Keep moving assemblies separate, combining like materials within each one.
  for(const section of house.children){
    const byMaterial=new Map();
    for(const o of section.children){
      o.updateMatrix();
      const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      geo.applyMatrix4(o.matrix);geo.clearGroups();
      if(!byMaterial.has(o.material))byMaterial.set(o.material,[]);
      byMaterial.get(o.material).push(geo);
    }
    section.clear();
    for(const [material,pieces] of byMaterial){
      const geo=pieces.length===1?pieces[0]:mergeGeometries(pieces);
      for(const attr of Object.values(geo.attributes))if(!attr.array.every(Number.isFinite))throw Error(material.name);
      put(section,geo,material).name=material.name;
    }
  }
  return house;
}
