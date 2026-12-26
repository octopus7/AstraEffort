import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Both printed faces share a vertical kingpin; the reverse is a transit edition.
export const view=[.355,.193,1];
const rotorName='Revolving district and tramway plans';
export function setState(root,active){
  const panel=root.getObjectByName(rotorName);
  if(panel)panel.rotation.y=active?Math.PI:0;
}

function printSheet(name,w,h,draw) {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'));
  const map=new THREE.CanvasTexture(canvas);
  map.name=name;
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=8;
  return map;
}

function cityPlan(transit) {
  return printSheet(transit?'Electric tram routes, 1904':'Alderport Ward Survey, 1904',1600,1000,ctx=>{
    let state=634915;
    const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
    const ink='#293f3f',red='#ab3b29',paper='#f7e7bd',water='#75b4b4';
    function rect(x,y,w,h,color){
      ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
    }
    function border(x,y,w,h,line,color){
      ctx.strokeStyle=color;ctx.lineWidth=line;ctx.strokeRect(x,y,w,h);
    }
    function path(points,close=false){
      ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);if(close)ctx.closePath();
    }
    function line(points,color,w){
      path(points);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
    }
    function circle(x,y,r,color){
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    }
    function type(text,x,y,px,color,halo=0,tilt=0){
      ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+px+'px Georgia, serif';
      if(halo){ctx.strokeStyle=paper;ctx.lineWidth=halo;ctx.strokeText(text,0,0);}
      ctx.fillStyle=color;ctx.fillText(text,0,0);ctx.restore();
    }
    function road(points,size=18){
      line(points,'#917553',size+5);line(points,paper,size);
    }
    ctx.lineJoin='round';ctx.lineCap='round';
    rect(0,0,1600,1000,paper);
    ctx.save();ctx.beginPath();ctx.rect(35,35,1530,930);ctx.clip();
    // Each ward is surveyed on its own local street grid.
    function ward(outline,angle,pitch,tint,lot) {
      ctx.save();
      path(outline,true);ctx.clip();
      rect(0,0,1600,1000,transit?'#e6d9b5':tint);
      ctx.translate(800,500);ctx.rotate(angle);
      const span=pitch*1.33;
      for(let i=-10;i<=10;i++)for(let j=-12;j<=12;j++){
        const x=span*i,y=pitch*j;
        const margin=random()>.83?16:9;
        ctx.globalAlpha=.62+random()*.23;
        const color=transit?'#b6ab8c':lot;
        rect(x+margin,y+margin,span-margin*2,pitch-margin*2,color);
        border(x+margin,y+margin,span-margin*2,pitch-margin*2,2,'#816c52');
        for(let k=0;k<3;k++){
          const t=margin+4+k*(span-2*margin-6)/3;
          rect(x+t,y+margin+3,(span-2*margin-6)/3-5,random()*17+8,'#fff2d2');
        }
        if(random()>.62)rect(x+.29*span,y+.37*pitch,span*.47,pitch*.34,'#a9b879');
        ctx.globalAlpha=1;
      }
      ctx.restore();
    }
    ward([[0,0],[460,0],[536,207],[375,512],[0,460]],-.224,93,'#f4db9d','#cf9d56');
    ward([[434,0],[1002,0],[887,266],[538,305]],.144,78,'#bfd2a1','#7ba481');
    ward([[913,0],[1600,0],[1600,595],[1031,646],[841,276]],-.38,101,'#e4d8aa','#b8a46f');
    ward([[510,199],[922,260],[1094,528],[892,706],[450,594],[367,472]],.309,70,'#f5c6a0','#d28461');
    ward([[0,417],[567,518],[528,1000],[0,1000]],.263,91,'#ead1ad','#c28767');
    ward([[512,559],[1086,608],[1260,1000],[445,1000]],-.168,76,'#d4d6a3','#9da66c');
    road([[26,279],[479,187],[882,251],[1120,251],[1570,76]],23);
    road([[28,103],[246,248],[319,482],[447,706],[1289,536]],21);
    road([[459,0],[502,197],[415,413],[42,571]],20);
    road([[622,-15],[577,206],[638,419],[487,753],[426,998]],22);
    road([[82,882],[493,793],[852,729],[1016,479],[929,249],[1021,0]],19);
    road([[205,0],[344,219],[727,379],[1066,453],[1599,282]],20);
    function park(x,y,w,h,a){
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      rect(-w/2,-h/2,w,h,'#93b77a');
      border(-w/2,-h/2,w,h,4,'#607858');
      for(let i=0;i<51;i++){
        const u=(random()-.5)*(w-34),v=(random()-.5)*(h-34);
        circle(u,v,8+random()*5,'#628759');circle(u-1,v-3,8,'#b5ce87');
      }
      line([[-w/2,-h/2],[w/2,h/2]],paper,9);
      line([[-w/2,h/2],[w/2,-h/2]],paper,9);
      circle(0,0,26,paper);circle(0,0,17,water);
      ctx.restore();
    }
    park(1075,168,180,145,-.38);park(203,744,232,134,.263);
    // The estuary turns into a tidal basin with stone graving docks and piers.
    const river=new Path2D('M-5 344 C185 444 280 321 454 411 S685 530 795 508 L896 484 L998 453 L1067 435 L1096 499 L1158 476 L1139 405 L1195 385 L1243 508 L1305 484 L1260 366 L1324 344 L1368 459 L1421 439 L1390 323 L1446 304 L1489 413 L1620 370 L1620 1030 L1093 1030 L1073 918 L963 925 L948 865 L1078 848 L1057 792 L932 808 L916 752 L1036 729 L1005 650 C786 641 715 729 492 590 S226 565 -15 475 Z');
    ctx.strokeStyle=ink;ctx.lineWidth=11;ctx.stroke(river);
    ctx.strokeStyle=paper;ctx.lineWidth=6;ctx.stroke(river);
    ctx.fillStyle=water;ctx.fill(river);
    ctx.save();ctx.clip(river);
    for(let i=0;i<710;i++){
      const x=random()*1600,y=324+random()*676;
      ctx.globalAlpha=.38;
      line([[x,y],[x+5,y-2],[x+19+random()*21,y-2]],i%3?'#c9e9dd':'#357581',2);
    }
    ctx.restore();
    function bridge(x,y,w,a){
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      rect(-20,-w/2,40,w,ink);rect(-13,-w/2,26,w,paper);
      for(const s of [-1,1])rect(-24,s*w/2-8,48,16,ink);
      ctx.restore();
    }
    bridge(237,421,155,-.093);bridge(553,543,182,.465);bridge(880,568,192,-.197);
    // Station approach, sleepers, platform and goods shed.
    ctx.save();ctx.translate(143,946);ctx.rotate(-.198);
    for(let j=0;j<2;j++){
      const y=j*23;
      line([[-122,y],[586,y]],ink,10);
      line([[-122,y],[586,y]],paper,4);
      for(let i=-115;i<578;i+=11)rect(i,y-9,3,18,ink);
    }
    rect(375,-43,232,35,ink);rect(389,-37,201,19,'#a66137');
    ctx.restore();
    // A clock plaza, the exchange and municipal market.
    for(const [x,y] of [[637,417],[479,192],[241,247],[1109,252]]){
      circle(x,y,28,ink);circle(x,y,24,paper);circle(x,y,10,red);
    }
    if(transit){
      const routes=[
        ['#b3281e',[[44,278],[241,247],[479,192],[882,251],[1109,252],[1237,206],[1445,149]]],
        ['#154d68',[[237,99],[241,247],[228,349],[244,495],[387,701],[500,786],[708,749],[894,674],[854,476],[882,251],[922,82]]],
        ['#b3281e',[[479,192],[637,417],[590,476],[514,620],[500,786],[436,941]]]
      ];
      for(const [color,pts] of routes){
        line(pts,paper,33);line(pts,color,21);
        for(const p of pts){circle(...p,19,color);circle(...p,10,paper);}
      }
      ctx.setLineDash([15,14]);line([[897,611],[1067,636],[1384,553],[1570,559]],'#124e61',8);ctx.setLineDash([]);
    }
    const labels=transit?
      [['NORTH LINE',275,160,-.19],['MARKET',729,344,0],['QUAY',1259,295,-.32],['CENTRAL STATION',680,899,-.17],['PARK',213,745,.2]]:
      [['WEST END',238,141,-.19],['NORTH WARD',730,124,.15],['OLD TOWN',708,325,.25],['THE QUAYS',1223,310,-.35],['SOUTH BANK',307,626,.26],['STATION',715,887,-.17]];
    for(const [name,x,y,angle] of labels)type(name,x,y,42,ink,11,angle);
    type('A L D E R',395,443,29,'#1a5363',0,.33);
    type('H A R B O U R',transit?1198:1253,transit?686:607,transit?29:35,'#1e555d',0,-.08);
    // Eight-point compass, engraved in the open water.
    ctx.save();ctx.translate(1384,779);
    circle(0,0,103,ink);circle(0,0,99,paper);circle(0,0,92,ink);circle(0,0,88,water);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);
      const length=i%2?112:58;
      path([[-17,0],[0,-length],[17,0],[0,18]],true);ctx.fillStyle=ink;ctx.fill();
      path([[0,0],[0,-length+8],[14,0]],true);ctx.fillStyle=i===7?red:paper;ctx.fill();
    }
    circle(0,0,16,red);circle(0,0,7,paper);ctx.restore();
    type('N',1385,647,35,ink,5);
    for(let i=0;i<4;i++)rect(1114+i*84,926,84,11,i%2?paper:ink);
    border(1114,926,336,11,2,ink);
    type('0',1116,907,19,ink);type('400 YARDS',1406,908,20,ink);
    // A carmine star locates this physical board at Exchange Square.
    circle(637,417,46,paper);circle(637,417,41,red);
    ctx.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5-Math.PI/2,r=i%2?13:31;
      ctx.lineTo(637+Math.cos(a)*r,417+Math.sin(a)*r);
    }
    ctx.closePath();ctx.fillStyle=paper;ctx.fill();
    rect(1201,36,363,156,ink);rect(1210,41,346,141,paper);
    border(1219,49,328,125,3,ink);
    type(transit?'TRAMWAYS':'WARD PLAN',1382,94,47,ink);
    line([[1264,127],[1500,127]],red,3);
    type(transit?'ELECTRIC  •  1904':'SURVEY  •  1904',1382,149,23,red);
    ctx.restore();
    border(34,34,1532,932,7,ink);border(22,22,1556,956,3,'#956239');
    for(const x of [34,1566])for(const y of [34,966]){
      circle(x,y,14,ink);circle(x,y,7,paper);
    }
    for(let i=0;i<9500;i++){
      ctx.globalAlpha=.025+random()*.062;
      rect(random()*1600,random()*1000,random()*3+.5,random()*2+.3,i%2?'#854519':'#fff8de');
    }
    ctx.globalAlpha=1;
  });
}

export function createProp(){
  const group=new THREE.Group(),rotor=new THREE.Group();
  group.name='Alderport municipal guide board';rotor.name=rotorName;
  rotor.position.y=1.298;
  group.add(rotor);
  const pi=Math.PI,pair=[-1,1], groups=new Map(),V=THREE.Vector3;
  const paint=(name,color,metalness=.37,roughness=.42,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true});
  const dark=paint('Deep bottle green iron',0x123c3a,.48,.45);
  const teal=paint('Municipal teal enamel',0x20625a,.41,.35);
  const edge=paint('Worn green cresting',0x3c8071,.39,.42);
  const black=paint('Charcoal cast iron',0x2e363b,.53,.49);
  const gold=paint('Coach gold edging',0xf5c16b,.58,.33);
  const brass=paint('Aged brass spindle',0xc28a41,.73,.37);
  const copper=paint('Copper bead',0xa96037,.73,.36);
  const enamel=paint('Red enamel seal',0xa73725,.33,.33);
  const walnut=paint('Varnished teak moulding',0x874626,.17,.49);
  const amber=paint('Teak outer lip',0xb77039,.14,.47);
  const print=paint('Ivory lithographic district plan',0xfff9ec,.04,.56,cityPlan(false));
  const route=paint('Ivory lithographic tram plan',0xfff9ec,.04,.56,cityPlan(true));
  const title=paint('Gold leaf town name',0xffffff,.29,.45,printSheet('Alderport nameplate',1536,192,ctx=>{
    ctx.fillStyle='#134740';ctx.fillRect(0,0,1536,192);
    ctx.strokeStyle='#b58b51';ctx.lineWidth=6;
    ctx.strokeRect(4,4,1528,184);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 142px Georgia, serif';
    const letters='ALDERPORT';
    for(let i=0;i<letters.length;i++){
      const x=768+(i-4)*124;
      ctx.fillStyle='#0a302d';ctx.fillText(letters[i],x+4,111);
      ctx.fillStyle='#ffda83';ctx.fillText(letters[i],x,104);
    }
    for(const s of pair){
      ctx.fillStyle='#edb96a';ctx.fillRect(768+638*s-72,96,144,5);
      ctx.save();ctx.translate(768+s*650,98);ctx.rotate(Math.PI/4);
      ctx.fillRect(-16,-16,32,32);ctx.restore();
    }
  }));
  let target=group;
  function put(g,m,x=0,y=0,z=0){
    g.translate(x,y,z);
    const p=g.attributes.position,c=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const X=p.getX(i),Y=p.getY(i)+(target===rotor?rotor.position.y:0),Z=p.getZ(i);
      const k=m===print||m===route||m===title ? 1 :
        .953+.042*Math.sin(X*6+Y*14-Z*9)+.041*Math.cos(X*22-Y*7)-.18*Math.max(0,1-Y*2.3);
      c[i*3]=k;c[i*3+1]=k;c[i*3+2]=k;
    }
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!groups.has(target))groups.set(target,new Map());
    const map=groups.get(target);
    if(!map.has(m))map.set(m,[]);
    map.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=0){
    put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function cylinder(m,x,y,z,r,h,axis='y',n=16,rTop=r){
    const g=new THREE.CylinderGeometry(rTop,r,h,n);
    if(axis==='z')g.rotateX(pi/2);
    if(axis==='x')g.rotateZ(pi/2);
    put(g,m,x,y,z);
  }
  function cast(m,x,y,z,p,n=20){
    put(new THREE.LatheGeometry(p.map(([r,h])=>new THREE.Vector2(r,h)),n),m,x,y,z);
  }
  function scroll(m,points,z,r,n=14){
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y])=>new V(x,y,z)));
    put(new THREE.TubeGeometry(curve,n,r,8),m);
  }
  function plate(m,shape,z,t,b=.006){
    const g=new THREE.ExtrudeGeometry(shape,{depth:t-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,
      bevelSegments:1,curveSegments:7});
    put(g,m,0,0,z-t/2+b);
  }
  function pin(m,x,y,z,r=.013){
    cylinder(m,x,y,z,r,r*.85,'z',8);
  }
  // Octagonal pedestals and turned lamp-post style capitals.
  for(const s of pair){
    const x=1.034*s;
    box(black,x,.027,0,.281,.054,.363,.016);
    box(teal,x,.069,0,.23,.056,.291,.015);
    for(const u of pair)for(const w of pair)cylinder(brass,x+u*.093,.105,w*.117,.014,.017,'y',6);
    cast(dark,x,0,0,[[.115,.094],[.12,.124],[.111,.144],[.097,.153],[.084,.396],
      [.097,.431],[.103,.446],[.103,.468],[.09,.489],[.074,.503]],10);
    for(let i=0;i<10;i++){
      const a=pi*2*i/10;
      cylinder(teal,x+Math.sin(a)*.084,.286,.084*Math.cos(a),.012,.246,'y',7,.0075);
    }
    cylinder(brass,x,.152,0,.103,.018,'y',10);
    cylinder(brass,x,.456,0,.106,.019,'y',10);
    cylinder(teal,x,1.262,0,.064,1.568,'y',20,.056);
    for(const y of [.548,.659,1.922,2.06]){
      cylinder(dark,x,y,0,.077,.055);
      cylinder(brass,x,y+.009,0,.078,.013);
    }
    for(const sign of pair){
      box(edge,x,1.294,sign*.059,.021,1.183,.011,.005);
      box(gold,x,1.291,sign*.065,.009,.982,.005);
    }
    cast(teal,x,2.04,0,[[.064,0],[.073,.037],[.091,.05],[.102,.071],[.103,.098],
      [.066,.124],[.054,.158],[.076,.177],[.077,.192],[.058,.204]]);
    cylinder(brass,x,2.136,0,.104,.018);
    cast(brass,x,2.226,0,[[.04,0],[.061,.032],[.062,.069],[.047,.089],[.019,.113],[.011,.139]],16);
    cylinder(gold,x,2.363,0,.011,.008);
    cylinder(teal,x,2.273,0,.066,.027);
  }

  // Fixed crossmembers and a pierced lower apron beneath the revolving case.
  box(dark,0,.582,0,2.081,.109,.128,.014);
  box(edge,0,.638,0,2.09,.028,.154,.009);
  box(dark,0,1.997,0,2.105,.079,.143,.015);
  box(brass,0,1.971,0,2.08,.021,.151,.007);
  for(const s of pair){
    const gusset=new THREE.Shape().moveTo(1.007*s,.304).lineTo(1.007*s,.567)
      .lineTo(.649*s,.567).quadraticCurveTo(.926*s,.5,1.007*s,.304).closePath();
    plate(teal,gusset,0,.064,.009);
    scroll(teal,[[.043*s,.551],[.32*s,.44],[.659*s,.411],[.85*s,.492],[.948*s,.437],
      [.914*s,.36],[.842*s,.359],[.839*s,.397]],0,.023,24);
    scroll(brass,[[.336*s,.442],[.457*s,.505],[.55*s,.501],[.544*s,.461],[.51*s,.47]],0,.012,16);
    for(const face of pair){
      box(gold,.516*s,.58,.068*face,.855,.014,.009);
      pin(brass,.919*s,.493,.041*face,.022);
    }
  }
  for(const y of [.665,1.936]){
    cylinder(black,0,y,0,.053,.076);
    cylinder(brass,0,y,0,.071,.039);
  }
  cylinder(brass,0,.577,0,.065,.163,'z',20);
  cylinder(teal,0,.577,0,.043,.184,'z',18);
  for(const s of pair)pin(gold,0,.577,s*.094,.02);
  // Curved sign crown. The same raised anchor and title finish both approaches.
  const crown=new THREE.Shape().moveTo(-1.02,2.015).lineTo(1.02,2.015).lineTo(1.02,2.195)
    .bezierCurveTo(.789,2.197,.61,2.265,.452,2.294).quadraticCurveTo(0,2.386,-.452,2.294)
    .bezierCurveTo(-.61,2.265,-.789,2.197,-1.02,2.195).closePath();
  plate(teal,crown,0,.134,.009);
  const moulding=[[-1.042,2.193],[-.764,2.222],[-.414,2.306],[0,2.343],[.414,2.306],[.764,2.222],[1.042,2.193]];
  for(const s of pair){
    scroll(dark,moulding,s*.057,.032,30);
    scroll(gold,moulding.map(([x,y])=>[x,y-.009]),s*.089,.009,30);
    const titlePlane=new THREE.PlaneGeometry(1.662,.199);
    if(s<0)titlePlane.rotateY(pi);
    put(titlePlane,title,0,2.117,s*.069);
    for(const q of pair){
      for(const t of pair)pin(gold,q*.813,2.117+t*.082,.073*s,.008);
      cylinder(brass,q*.917,2.104,.078*s,.032,.026,'z',12);
      pin(gold,q*.917,2.104,.097*s,.016);
    }
  }
  cylinder(dark,0,2.352,0,.156,.175,'z',36);
  cylinder(brass,0,2.352,0,.141,.194,'z',36);
  cylinder(enamel,0,2.352,0,.119,.206,'z',36);
  for(const s of pair){
    put(new THREE.TorusGeometry(.021,.007,6,16),gold,0,2.412,s*.109);
    box(gold,0,2.346,.108*s,.014,.108,.013,.004);
    box(gold,0,2.371,.108*s,.089,.013,.013,.004);
    scroll(gold,[[-.078,2.337],[-.055,2.311],[0,2.286],[.055,2.311],[.078,2.337]],s*.109,.009);
    for(const q of pair){
      const tip=new THREE.Shape().moveTo(.086*q,2.352).lineTo(.052*q,2.335).lineTo(.08*q,2.318).closePath();
      plate(gold,tip,.109*s,.014,.002);
    }
  }

  // The complete timber-framed case rotates as one about the fixed kingpins.
  target=rotor;
  box(dark,0,0,0,1.882,1.224,.104,.024);
  for(const s of pair){
    const sheet=new THREE.PlaneGeometry(1.712,1.07);
    if(s<0)sheet.rotateY(pi);
    put(sheet,s>0?print:route,0,0,.058*s);
    for(const q of pair){
      box(walnut,.887*q,0,.059*s,.072,1.167,.048,.012);
      box(amber,.862*q,0,.079*s,.017,1.097,.021,.006);
      box(gold,.851*q,0,.079*s,.011,1.07,.014,.004);
      box(teal,.925*q,0,.056*s,.032,1.177,.038,.008);
      box(walnut,0,.565*q,.059*s,1.828,.067,.047,.011);
      box(amber,0,.543*q,.08*s,1.725,.017,.02,.006);
      box(gold,0,.532*q,.079*s,1.709,.01,.013,.004);
      box(teal,0,.596*q,.056*s,1.84,.034,.039,.009);
      for(const sign of pair){
        const corner=new THREE.Shape().moveTo(.921*q,.591*sign).lineTo(.803*q,.591*sign)
          .lineTo(.803*q,.563*sign).lineTo(.856*q,.563*sign).lineTo(.892*q,.531*sign)
          .lineTo(.892*q,.462*sign).lineTo(.921*q,.462*sign).closePath();
        plate(brass,corner,.087*s,.015,.003);
        for(const [x,y] of [[.821,.578],[.907,.482],[.904,.577]])pin(gold,x*q,y*sign,.097*s,.009);
      }
      // Low-profile pulls leave the spindle clear through the half turn.
      for(const t of pair)cylinder(brass,.896*q,.109*t,.102*s,.021,.063,'z',12);
      cylinder(brass,.896*q,0,.132*s,.014,.238,'y',12);
      cylinder(dark,.896*q,0,.132*s,.017,.134,'y',12);
    }
  }
  for(const [part,byMaterial] of groups)for(const [m,gs] of byMaterial){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);
    mesh.name=m.name;part.add(mesh);
  }
  setState(group,false);
  return group;
}
