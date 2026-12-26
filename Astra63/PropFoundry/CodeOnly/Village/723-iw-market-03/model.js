import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.44,.234,1];

// True clears the rail at closing time. Each hanging cut is parented to its
// own sliding hook and lifts off independently without changing the ironwork.
export function setState(root,active){
  root.traverse(o=>{
    if(o.userData.removableCut)o.visible=!active;
  });
}

export function createProp(){
  const root=new THREE.Group();root.name='Butcher shop sliding hook rail';
  const pi=Math.PI,tau=2*pi;
  function group(parent,name,x=0,y=0,z=0){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
  }
  const frame=group(root,'Fixed enamelled stand and polished rail');
  function mat(name,color,metalness,roughness){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const enamel=mat('Bottle green enamelled iron',0x244f49,.32,.36);
  const green=mat('Raised jade mouldings',0x427365,.29,.34);
  const iron=mat('Blackened iron brackets',0x24363b,.58,.48);
  const nickel=mat('Polished nickel plated rail',0xadbec1,.72,.29);
  const steel=mat('Forged and honed hooks',0xb2c1c2,.68,.34);
  const brass=mat('Aged brass bushings',0xca9049,.64,.4);
  const cream=mat('Porcelain enamelled standards',0xdfd5b4,.25,.32);
  const cord=mat('Natural butcher twine',0xe3c08a,.02,.84);
  const ivory=mat('Ivory bone ends',0xf4dfbc,.02,.64);
  const pork=mat('Salt cured rib meat',0x9f3e36,.01,.51);
  const fat=mat('Cream fat ribbons',0xf1bc97,0,.62);
  const bark=mat('Smoked paprika casing',0xb64b2d,.04,.42);
  const link=mat('Polished red sausage skins',0x993629,.04,.4);
  const rind=mat('Smoked ham rind and marbled cut',0xffffff,.01,.55);
  function mesh(g,geo,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;
  }
  function box(g,m,x,y,z,w,h,d,r=.006){
    return mesh(g,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  }
  function bar(g,m,x,y,z,r,h,axis='x',n=18){
    const o=mesh(g,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
    if(axis==='x')o.rotation.z=pi/2;
    if(axis==='z')o.rotation.x=pi/2;
    return o;
  }
  function egg(g,m,x,y,z,a,b=a,c=a,n=12){
    const o=mesh(g,new THREE.SphereGeometry(1,n,7),m,x,y,z);o.scale.set(a,b,c);return o;
  }
  function ring(g,m,x,y,z,r,a,s=16){
    const o=mesh(g,new THREE.TorusGeometry(r,a,6,s),m,x,y,z);o.rotation.x=pi/2;return o;
  }
  function turn(m,x,pts,n=18){
    return mesh(frame,new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),n),m,x);
  }
  function pipe(g,m,points,r,steps=12,k=6,taper){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const geo=new THREE.TubeGeometry(path,steps,r,k,false);
    if(taper){
      const pos=geo.attributes.position,v=new THREE.Vector3();
      for(let i=0;i<=steps;i++){
        const t=i/steps,centre=path.getPointAt(t),scale=taper(t);
        for(let j=0;j<=k;j++){
          const q=i*(k+1)+j;
          v.fromBufferAttribute(pos,q).sub(centre).multiplyScalar(scale).add(centre);
          pos.setXYZ(q,v.x,v.y,v.z);
        }
      }
      geo.computeVertexNormals();
    }
    return mesh(g,geo,m);
  }

  // The arched cast feet have a wide fore-and-aft stance and a tie below.
  for(const s of [-1,1]){
    const x=s*1.205;
    const sole=new THREE.Shape();
    sole.moveTo(-.067,-.397);sole.lineTo(.067,-.397);
    sole.quadraticCurveTo(.1,-.38,.085,-.316);sole.lineTo(.102,-.067);
    sole.lineTo(.102,.067);sole.lineTo(.085,.316);sole.quadraticCurveTo(.1,.38,.067,.397);
    sole.lineTo(-.067,.397);sole.quadraticCurveTo(-.1,.38,-.085,.316);
    sole.lineTo(-.102,.067);sole.lineTo(-.102,-.067);sole.lineTo(-.085,-.316);
    sole.quadraticCurveTo(-.1,-.38,-.067,-.397);sole.closePath();
    const base=new THREE.ExtrudeGeometry(sole,{depth:.039,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:4});
    mesh(frame,base,iron,x,.006,0).rotation.x=-pi/2;
    const web=new THREE.Shape();
    web.moveTo(-.322,.051);web.lineTo(-.322,.086);
    web.bezierCurveTo(-.166,.09,-.082,.184,-.068,.319);web.lineTo(.068,.319);
    web.bezierCurveTo(.082,.184,.166,.09,.322,.086);web.lineTo(.322,.051);web.closePath();
    const cast=new THREE.ExtrudeGeometry(web,{depth:.102,bevelSize:.007,bevelThickness:.007,bevelSegments:2,curveSegments:7});
    mesh(frame,cast,enamel,x-.051).rotation.y=pi/2;
    for(const side of [-1,1]){
      bar(frame,nickel,x,.057,side*.354,.028,.009,'y',12);
      bar(frame,iron,x,.071,side*.354,.019,.022,'y',6);
      pipe(frame,green,[[x,.084,.319*side],[x,.114,.2*side],[x,.176,.111*side],[x,.266,.068*side]],.014,8);
    }
    turn(enamel,x,[[.088,.047],[.104,.074],[.103,.131],[.086,.182],[.082,.31],[.093,.329],[.093,.369],[.074,.389],[.071,.425],[.044,.466]]);
    ring(frame,brass,x,.362,0,.089,.007);
    ring(frame,green,x,.153,0,.094,.007);
    bar(frame,cream,x,1.10,0,.054,1.34,'y',24);
    for(const y of [.466,1.682]){
      bar(frame,enamel,x,y,0,.069,.058,'y');
      ring(frame,brass,x,y+.022,0,.068,.006);
    }
    turn(enamel,x,[[.052,1.702],[.071,1.734],[.078,1.773],[.071,1.803],[.068,1.948],[.096,1.977],[.094,2.076],[.071,2.119],[.036,2.146],[0,2.148]]);
    ring(frame,brass,x,1.777,0,.074,.007);
    ring(frame,green,x,1.973,0,.088,.009);
    egg(frame,brass,x,2.156,0,.048,.06,.048);
    bar(frame,enamel,x,2.032,0,.076,.215);
    bar(frame,brass,s*1.312,2.032,0,.071,.026);
    bar(frame,iron,s*1.33,2.032,0,.047,.025,'x',8);
    bar(frame,nickel,s*1.349,2.032,0,.022,.016,'x',6);
    // Pierced triangular knee castings support the ends of the bar.
    const knee=new THREE.Shape();knee.moveTo(0,0);knee.lineTo(.229,0);knee.lineTo(.229,-.038);
    knee.bezierCurveTo(.127,-.065,.071,-.146,.044,-.255);knee.lineTo(0,-.255);knee.closePath();
    const hole=new THREE.Path();hole.absarc(.077,-.062,.029,0,tau,false);knee.holes.push(hole);
    const bracket=new THREE.ExtrudeGeometry(knee,{depth:.042,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:8});
    const k=mesh(frame,bracket,enamel,x-s*.034,1.994,-.021);
    if(s===1){k.rotation.y=pi;k.position.z=.021;}
    bar(frame,green,s*1.049,2.032,0,.051,.115);
    bar(frame,brass,s*.991,2.032,0,.052,.014);
    bar(frame,iron,x,.279,0,.044,.228);
    bar(frame,nickel,s*1.328,.279,0,.035,.026,'x',6);
    bar(frame,brass,s*1.09,.279,0,.041,.033);
  }
  bar(frame,nickel,0,2.032,0,.036,2.413,'x',32);
  bar(frame,iron,0,.279,0,.021,2.347);
  bar(frame,steel,0,.279,0,.029,.355);
  for(const x of [-.177,.177])bar(frame,brass,x,.279,0,.034,.041,'x',6);

  // Hook pivots lie on the rail centre. At the neck the forged stock twists
  // through a quarter turn to present its tapered point to the butcher.
  const hooks=[];
  const stations=[-.914,-.668,-.334,-.037,.307,.613,.904];
  for(let j=0;j<stations.length;j++){
    const g=group(root,'Sliding meat hook '+(j+1),stations[j],2.032,0);
    const side=j%3===0?1:-1;
    const a=[.28,-.11,.38,.09,-.44,.14,.65][j];
    const points=[[0,-.053,-.034],[0,-.02,-.047],[0,.022,-.043],[0,.048,0],[0,.021,.043],[0,-.042,.046],
      [0,-.084,.035],[.041,-.126,.013],[.058,-.176,0],[.045,-.224,0],[0,-.244,0],[-.042,-.226,0],[-.058,-.167,0]];
    for(let i=6;i<points.length;i++){
      const u=points[i][0]*side;points[i][0]=u*Math.cos(a);points[i][2]+=u*Math.sin(a);
    }
    pipe(g,steel,points,.0108,34,8,t=>t<.865?1:1-.94*(t-.865)/.135);
    egg(g,steel,0,-.053,-.034,.011,.011,.011,8);
    bar(g,brass,0,-.074,.038,.0128,.018,'y',10);
    hooks.push(g);
  }

  // A cloth loop catches in the lower crook of each loaded hook.
  function load(index,name,spread,yaw){
    const g=group(hooks[index],name,0,-.235,0);g.userData.removableCut=true;g.rotation.y=yaw;
    pipe(g,cord,[[-spread,-.172,-.024],[-.021,-.069,-.026],[0,.013,-.014],[0,.016,.014],[.019,-.069,.027],[spread,-.172,.024]],.006,14);
    return g;
  }
  const ham=load(1,'Whole ham in a twine sling',.046,.2);
  const ribs=load(3,'Trimmed rib rack',.108,.07);
  const sausages=load(5,'Linked smoked sausages',.054,.46);

  // An asymmetric, rounded loft. Rows go from the lower tip to the upper
  // end, and the seam of the cylindrical UV chart stays on the back.
  function loft(g,m,rows,sides,power=1,crinkle=0){
    const geo=new THREE.PlaneGeometry(1,1,sides,rows.length-1);
    const {position:p,uv}=geo.attributes;
    const signed=a=>Math.sign(a)*Math.abs(a)**power;
    for(let j=0;j<p.count;j++){
      const v=uv.getY(j),u=uv.getX(j),a=(u-.5)*tau;
      const [h,cx,w,d]=rows[Math.round(v*(rows.length-1))];
      const swell=1+crinkle*Math.cos(a*4+v*7);
      p.setXYZ(j,cx+w*signed(Math.sin(a))*swell,h+crinkle*w*Math.cos(a*3),d*signed(Math.cos(a))*swell);
    }
    const indices=Array.from(geo.index.array);
    const last=(rows.length-1)*(sides+1);
    for(let j=1;j<sides-1;j++){
      indices.push(0,j,j+1,last,last+j+1,last+j);
    }
    geo.setIndex(indices);
    geo.computeVertexNormals();return mesh(g,geo,m);
  }
  // Hand-painted ham cut with a rind, pale fat margin, marbling and marrow.
  const c=document.createElement('canvas');c.width=c.height=768;
  const p=c.getContext('2d');
  const glaze=p.createLinearGradient(0,0,768,0);
  glaze.addColorStop(0,'#873b27');glaze.addColorStop(.28,'#d07943');
  glaze.addColorStop(.52,'#d58f50');glaze.addColorStop(.8,'#c36238');glaze.addColorStop(1,'#873b27');
  p.fillStyle=glaze;p.fillRect(0,0,768,768);
  function cut(){
    p.beginPath();p.moveTo(377,207);p.bezierCurveTo(508,189,537,379,514,502);
    p.bezierCurveTo(483,676,318,747,252,563);p.bezierCurveTo(190,397,268,262,377,207);p.closePath();
  }
  cut();p.lineWidth=52;p.strokeStyle='#ffdcab';p.stroke();p.fillStyle='#93352e';p.fill();
  p.save();cut();p.clip();
  p.fillStyle='#b6493e';p.beginPath();p.ellipse(408,480,97,147,.17,0,tau);p.fill();
  p.strokeStyle='#f9bc99';p.lineWidth=9;
  p.beginPath();p.moveTo(478,225);p.bezierCurveTo(413,344,281,355,309,578);p.stroke();
  p.beginPath();p.moveTo(246,471);p.bezierCurveTo(298,491,275,615,509,575);p.stroke();
  for(let i=0;i<13;i++){
    const x=249+(i*47)%223,y=204+i*33;
    p.lineWidth=i%3+1;p.strokeStyle='#ffe1b880';p.beginPath();p.moveTo(x,y);
    p.quadraticCurveTo(x-22,y+25,x-27,y+67);p.stroke();
  }
  for(const [r,color] of [[33,'#fbddb2'],[18,'#be714f'],[13,'#914332']]){
    p.fillStyle=color;p.beginPath();p.ellipse(417,428,r,r*1.16,0,0,tau);p.fill();
  }
  p.restore();
  let seed=723;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  for(let j=0;j<6500;j++){
    p.fillStyle=j%3?'#fff5c725':'#75212221';p.fillRect(rnd()*768,rnd()*768,rnd()*3,rnd()*6);
  }
  const skin=new THREE.CanvasTexture(c);skin.colorSpace=THREE.SRGBColorSpace;skin.anisotropy=4;rind.map=skin;
  loft(ham,rind,[[-.886,-.037,.001,.001],[-.872,-.042,.115,.088],[-.824,-.027,.183,.143],
    [-.741,-.016,.215,.18],[-.625,-.006,.236,.189],[-.514,.005,.224,.171],[-.406,.027,.172,.141],
    [-.325,.024,.124,.112],[-.26,.01,.081,.073],[-.211,0,.058,.056],[-.15,0,.061,.059],
    [-.132,0,.03,.033],[-.129,0,.001,.001]],32,.97,.029);
  bar(ham,ivory,0,-.108,0,.029,.081,'y',14);
  egg(ham,ivory,-.018,-.072,0,.032,.03,.041);
  egg(ham,ivory,.017,-.066,0,.03,.029,.039);
  for(let i=0;i<3;i++)ring(ham,cord,0,-.164-.013*i,0,.061,.007);
  egg(ham,cord,.045,-.176,.039,.017,.021,.012,8);

  // The pale ribs sit in shallow channels in a soft, rounded slab.
  loft(ribs,pork,[[-.793,.041,.002,.003],[-.776,.042,.126,.053],[-.748,.036,.158,.078],
    [-.655,.011,.189,.085],[-.551,.004,.193,.079],[-.462,-.018,.18,.081],
    [-.363,-.022,.179,.078],[-.279,-.04,.163,.07],[-.191,-.045,.123,.053],
    [-.156,-.026,.089,.041],[-.145,-.016,.001,.001]],24,.48,.032);
  for(let j=0;j<7;j++){
    const y=-.261-j*.073,x=-.048+j*.012;
    const left=x-.149+(j===0?.028:0);
    const endX=left-.025-.009*Math.sin(j),endY=y-.02-.03*Math.cos(j*.64);
    const rise=.02*Math.sin(j*.76+.9);
    pipe(ribs,ivory,[[endX,endY,.043],[left+.023,y-.011,.074],
      [x-.005,y,.085],[x+.068,y+rise,.077],[x+.138,y+rise-.015,.047]],.0165,12,7,t=>1-.52*t*t);
    egg(ribs,ivory,endX,endY,.043,.018,.02,.019,8);
  }
  pipe(ribs,fat,[[.067,-.172,0],[.123,-.304,.017],[.155,-.42,.024],[.186,-.54,.009],[.198,-.676,.003],[.17,-.758,.006]],.022,15,7);
  for(let j=0;j<3;j++){
    const x=-.132+j*.098;
    pipe(ribs,fat,[[x+.014,-.244,-.052],[x,-.372,-.071],[x+.048,-.604,-.079],[x+.086,-.748,-.066]],.011,9,6);
  }
  pipe(ribs,cord,[[-.109,-.169,-.023],[-.14,-.195,.031],[-.047,-.2,.059],
    [.056,-.19,.051],[.108,-.172,.023]],.006,10,6);
  pipe(ribs,cord,[[-.109,-.169,-.023],[-.02,-.191,-.054],[.071,-.192,-.045],[.108,-.172,.023]],.006,9,6);

  // Two strings share the same loop. Each sausage is plump in the middle
  // and tapers into a knotted neck just short of its neighbour.
  for(const side of [-1,1]){
    const count=side===1?3:4;
    for(let j=0;j<count;j++){
      const x=side*(.059+.015*Math.sin(j*1.15))+.014*Math.sin(j),y=-.13-j*.202;
      const x2=side*(.059+.015*Math.sin((j+1)*1.15))+.014*Math.sin(j+1);
      const z=.028*side*Math.sin(j*1.73),z2=.028*side*Math.sin((j+1)*1.73);
      pipe(sausages,(j+side+1)%3?bark:link,[[x,y,z],[x+.017*side,y-.054,z+.01],
        [x+.02*side,y-.111,(z+z2)/2],[x2+.011*side,y-.158,z2-.009],[x2,y-.194,z2]],
        .052,13,10,t=>.108+.892*Math.pow(Math.sin(t*pi),.42));
      bar(sausages,cord,x2,y-.198,z2,.01,.019,'y',8);
      if(j===count-1)pipe(sausages,cord,[[x2,y-.203,z2],[x2+.004*side,y-.223,z2],[x2-.012*side,y-.241,z2-.009]],.004,4);
    }
    pipe(sausages,cord,[[side*.019,-.061,side*.011],[side*.055,-.118,0],[side*.063,-.159,.012]],.006,5);
  }
  // Consolidate like finishes within each independently movable assembly.
  for(const g of [frame,...hooks,ham,ribs,sausages]){
    const batches=new Map();
    for(const o of [...g.children]){
      if(!o.isMesh)continue;
      o.updateMatrix();
      const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      geo.applyMatrix4(o.matrix);geo.clearGroups();
      if(!batches.has(o.material))batches.set(o.material,[]);
      batches.get(o.material).push(geo);g.remove(o);
    }
    for(const [m,parts] of batches){
      const geo=parts.length===1?parts[0]:mergeGeometries(parts);
      for(const attribute of Object.values(geo.attributes))if(!attribute.array.every(Number.isFinite))throw Error(m.name);
      mesh(g,geo,m).name=m.name;
    }
  }
  return root;
}
