import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.445,.196,1];

export function createProp(){
  const root=new THREE.Group(), pi=Math.PI;
  root.name='The Moon and Pillow • two-sided iron inn sign';
  let frame=root;
  const mat=(name,color,roughness=.46,metalness=.25)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const iron=mat('Black lead wrought iron',0x2a3b42,.55,.54),
    steel=mat('Gunmetal high edges',0x526367,.43,.56),
    enamel=mat('Midnight teal vitreous enamel',0x175050,.38,.13),
    edge=mat('Bottle green iron edging',0x286c62,.37,.32),
    shadow=mat('Deep blue underpainting',0x18363a,.58,.14),
    gold=mat('Gilt relief',0xeab352,.32,.59),
    bronze=mat('Weathered bronze ferrules',0x955731,.45,.63),
    polished=mat('Burnished brass',0xffd17b,.3,.67),
    cream=mat('Old ivory enamel',0xffe5ae,.39,.06),
    amber=mat('Yellow ochre enamel',0xe59a3e,.43,.09),
    claret=mat('Oxblood enamel',0x853429,.39,.09),
    red=mat('Vermilion enamel',0xc34a31,.37,.07);
  const place=(g,m,x=0,y=0,z=0)=>{
    const o=new THREE.Mesh(g,m);frame.add(o);o.position.set(x,y,z);return o;
  };
  function turn(angle,draw){
    const parent=frame;frame=new THREE.Group();parent.add(frame);frame.rotation.y=angle;
    draw();frame=parent;
  }
  const box=(m,x,y,z,w,h,d,r=0)=>place(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function pin(m,x,y,z,r,d,axis='z',n=12){
    const o=place(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z);
    if(axis==='z')o.rotation.x=pi/2;
    if(axis==='x')o.rotation.z=pi/2;
    return o;
  }
  function emboss(m,shape,z,d,b=.002,n=6){
    const sh=Array.isArray(shape)?new THREE.Shape(shape.map(p=>new THREE.Vector2(...p))):shape;
    const g=new THREE.ExtrudeGeometry(sh,{depth:d,curveSegments:n,bevelEnabled:b>0,
      bevelSize:b,bevelThickness:b,bevelSegments:1});
    return place(g,m,0,0,z-d/2);
  }
  function globe(m,x,y,z,r){return place(new THREE.SphereGeometry(r,10,6),m,x,y,z);}
  function star(m,x,y,z,r,s=.75){
    const pts=[[0,r],[.23*r,.26*r],[r*s,0],[.23*r,-.26*r],[0,-r],[-.23*r,-.26*r],[-r*s,0],[-.23*r,.26*r]];
    return emboss(m,pts.map(([u,v])=>[x+u,y+v]),z,.009,.001);
  }
  function bar(m,points,w,d,z=0,n=22){
    // A flat forged strip follows each scroll, with a small rolled highlight on both edges.
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,0)));
    const a=[],b=[];
    for(let i=0;i<=n;i++){
      const t=i/n,p=curve.getPoint(t),v=curve.getTangent(t);
      a.push([p.x-v.y*w*.5,p.y+v.x*w*.5]);b.push([p.x+v.y*w*.5,p.y-v.x*w*.5]);
    }
    return emboss(m,[...a,...b.reverse()],z,d,.002);
  }

  // Scalloped forged wall plate. The two rows of anchors are driven along the X axis.
  turn(pi/2,()=>{
    const right=[[.046,.72],[.074,.76],[.074,.793],[.108,.824],[.108,.992],[.08,1.022],
      [.08,1.441],[.124,1.48],[.124,1.719],[.084,1.758],[.084,1.795],[.045,1.836]];
    const outline=[[0,.706],...right,[0,1.85],...right.slice().reverse().map(([x,y])=>[-x,y])];
    emboss(iron,outline,-1.079,.041,.006);
    emboss(steel,outline.map(([x,y])=>[.82*x,1.28+(y-1.28)*.949]),-1.052,.017,.003);
    emboss(iron,outline.map(([x,y])=>[.73*x,1.28+(y-1.28)*.926]),-1.042,.013,.002);
    for(const y of [.854,1.681])for(const s of [-1,1]){
      pin(bronze,.058*s,y,-1.031,.022,.016);pin(polished,.058*s,y,-1.018,.014,.02,'z',6);
    }
  });
  box(iron,-.091,1.545,0,1.937,.071,.079,.008);
  for(const s of [-1,1])box(steel,-.064,1.569,s*.038,1.883,.011,.006);
  bar(iron,[[-1.052,.946],[-.978,1.035],[-.922,1.186],[-.85,1.306],[-.738,1.397],[-.536,1.476],[-.422,1.522]],.049,.055);
  bar(iron,[[-1.04,1.634],[-.964,1.619],[-.872,1.677],[-.768,1.765],[-.61,1.808],
    [-.43,1.788],[-.192,1.682],[.09,1.608],[.332,1.583],[.526,1.613],
    [.708,1.711],[.845,1.721],[.909,1.677],[.895,1.611],[.839,1.601],[.813,1.637]],.035,.046,0,42);
  bar(steel,[[-.74,1.759],[-.649,1.666],[-.63,1.608],[-.707,1.58],[-.773,1.617],[-.76,1.677],[-.718,1.674]],.025,.04,0,14);
  bar(iron,[[-.913,1.192],[-.961,1.31],[-.94,1.425],[-.858,1.464],[-.791,1.424],
    [-.807,1.378],[-.848,1.38],[-.853,1.399]],.029,.05,0,15);
  for(const [x,y,r] of [[-.719,1.674,.018],[-.852,1.4,.022],[.811,1.637,.023]])
    pin(gold,x,y,0,r,.061);
  for(const x of [-.956,.803]){
    box(bronze,x,1.545,0,.068,.096,.102,.007);
    for(const d of [-1,1])box(gold,x+.027*d,1.545,0,.012,.104,.109,.004);
  }
  for(const [x,r,len,m] of [[.892,.047,.128,iron],[.919,.059,.043,gold],[.97,.04,.077,bronze]])
    pin(m,x,1.545,0,r,len,'x',16);
  globe(gold,.996,1.545,0,.066);
  pin(iron,1.063,1.545,0,.028,.039,'x',12);

  // Interlocking links between the saddle clamps and the eyes riveted into the sign.
  for(const s of [-1,1]){
    const x=s*.432;
    box(iron,x,1.542,0,.096,.101,.099,.011);
    pin(bronze,x,1.548,0,.032,.113);
    pin(gold,x,1.548,0,.022,.124,'z',6);
    for(let j=0;j<5;j++){
      const eye=(j===0||j===4);
      const ring=place(new THREE.TorusGeometry(.038,.0115,7,16),eye?bronze:steel,x,1.463-.08*j,0);
      ring.scale.y=1.39;ring.rotation.y=(j%2?pi/2:0)+.15*s;
    }
    box(iron,x,1.077,0,.078,.069,.092,.008);
    pin(bronze,x,1.049,0,.029,.145);
    pin(gold,x,1.049,0,.017,.159,'z',8);
  }

  // Cross-sections of the spun oval rim. Positive depth is the pictorial face.
  const cy=.58,aspect=cy/.887;
  function oval(m,points){
    const g=new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),64);
    const o=place(g,m,0,cy,0);o.scale.z=aspect;o.rotation.x=pi/2;
  }
  oval(iron,[[0,-.032],[.795,-.032],[.848,-.054],[.875,-.054],[.884,-.04],
    [.884,.04],[.875,.054],[.848,.054],[.795,.032],[0,.032]]);
  oval(steel,[[.882,-.016],[.887,-.012],[.887,.012],[.882,.016]]);
  function picture(){
    oval(edge,[[.849,.044],[.829,.056],[.774,.056],[.759,.041],[.755,.033]]);
    oval(enamel,[[.761,.037],[.748,.042],[0,.042]]);
    oval(gold,[[.857,.046],[.843,.067],[.83,.066],[.821,.05]]);
    oval(gold,[[.765,.041],[.759,.052],[.746,.049],[.743,.041]]);
    oval(cream,[[.713,.041],[.713,.046],[.705,.046],[.705,.041]]);
    for(let i=0;i<12;i++){
      const a=i*pi/6,u=.793*Math.cos(a),v=cy+.793*aspect*Math.sin(a);
      pin(bronze,u,v,.057,.019,.009,'z',10);
      pin(polished,u,v,.064,.012,.009,'z',6);
    }

    // A moonlit bed, readable from either direction without lettering.
    const moon=new THREE.Shape();
    moon.moveTo(.032,.959);
    moon.bezierCurveTo(-.085,.993,-.176,.858,-.093,.759);
    moon.bezierCurveTo(-.031,.691,.082,.711,.119,.801);
    moon.bezierCurveTo(.016,.761,-.048,.875,.032,.959);
    emboss(gold,moon,.059,.026,.004,12);
    star(cream,.089,.908,.063,.042);
    for(const s of [-1,1]){
      star(polished,.219*s,.814,.059,.056);
      star(cream,.349*s,.794,.056,.031);
      star(amber,.46*s,.728,.057,.026);
      star(cream,.578*s,.548,.058,.056);
      pin(gold,.507*s,.582,.052,.012,.015,'z',8);
      pin(gold,.558*s,.444,.052,.009,.014,'z',8);
      pin(cream,.172*s,.921,.052,.01,.012,'z',8);
    }
    box(shadow,0,.433,.047,.883,.184,.023,.01);
    box(amber,0,.438,.067,.798,.136,.03,.011);
    box(cream,0,.517,.073,.79,.111,.043,.018);
    const pillow=box(cream,-.269,.593,.072,.212,.084,.055,.028);
    pillow.rotation.z=-.232;
    const cover=new THREE.Shape();
    cover.moveTo(-.173,.407);cover.lineTo(-.173,.565);
    cover.bezierCurveTo(-.179,.634,-.117,.622,-.039,.621);
    cover.bezierCurveTo(.118,.625,.315,.61,.389,.567);
    cover.lineTo(.389,.407);cover.lineTo(-.173,.407);
    emboss(claret,cover,.095,.039,.006);
    const quilt=new THREE.Shape();
    quilt.moveTo(-.103,.426);quilt.lineTo(-.103,.605);
    quilt.bezierCurveTo(.036,.619,.303,.595,.376,.557);
    quilt.lineTo(.376,.426);quilt.lineTo(-.103,.426);
    emboss(red,quilt,.118,.009,.002);
    box(cream,-.14,.523,.119,.053,.181,.023,.008);
    box(gold,.105,.45,.123,.548,.02,.014,.003);
    for(let i=0;i<3;i++)star(amber,.012+.127*i,.525,.132,.04,1.13);
    for(const s of [-1,1]){
      const x=s*.421,h=s<0?.649:.555;
      box(amber,x,(h+.318)/2,.09,.055,h-.318,.061,.01);
      box(polished,x-.009,(h+.318)/2,.123,.014,h-.326,.009,.003);
      for(const y of [.316,h-.014])box(gold,x,y,.091,.081,.037,.072,.008);
      pin(gold,x,h+.028,.092,.042,.061,'z',16);
      pin(cream,x-.006,h+.033,.124,.021,.014,'z',12);
    }
    box(gold,0,.384,.111,.862,.047,.061,.009);
    box(polished,0,.401,.142,.85,.01,.009);
    for(const s of [-1,1]){
      bar(gold,[[s*.062,.234],[s*.131,.235],[s*.213,.248],[s*.307,.282]],.009,.008,.052,8);
      emboss(gold,[[s*.312,.281],[s*.274,.293],[s*.198,.282],[s*.258,.266]],.054,.011,.001);
      pin(cream,s*.341,.286,.056,.012,.013,'z',10);
    }
    star(gold,0,.231,.059,.05,1.02);
  }
  picture();turn(pi,picture);

  // Bake local transforms and group the reliefs by finish.
  root.updateMatrixWorld(true);
  const batches=new Map();
  root.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrixWorld);
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(g);
  });
  root.clear();
  for(const [m,geos] of batches)root.add(new THREE.Mesh(mergeGeometries(geos),m));
  return root;
}
