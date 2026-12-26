import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Cast town gas meter. Local pivots are retained for the four spindles and inlet cock.
export const view=[.58,.314,1];
const leverName='Inlet stopcock key';

export function setState(root,active){
  root.getObjectByName(leverName).rotation.z=active?-Math.PI/2:0;
}

function porcelain(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=1880;canvas.height=580;
  const p=canvas.getContext('2d');
  const wash=p.createLinearGradient(0,0,0,580);
  wash.addColorStop(0,'#d7ba85');
  wash.addColorStop(.28,'#fff4cb');
  wash.addColorStop(.84,'#f6e9c3');
  wash.addColorStop(1,'#ddc497');
  p.fillStyle=wash;
  p.fillRect(0,0,1880,580);
  const ink='#243440',oxide='#9c3825';
  p.textAlign='center';p.textBaseline='middle';
  p.fillStyle=ink;
  p.font='bold 56px Georgia, serif';
  p.fillText('C U B I C   F E E T',940,55);
  for(let i=0;i<2;i++){
    p.fillRect(i?1218:110,53,550,4);
    p.fillRect(i?1218:204,62,456,2);
  }
  for(let i=0;i<4;i++){
    p.save();p.translate(265+450*i,292);
    const direction=i%2?1:-1;
    const color=i===3?oxide:ink;
    p.strokeStyle=color;p.fillStyle=color;
    for(const r of [182,170,97]){
      p.beginPath();p.arc(0,0,r,0,Math.PI*2);
      p.lineWidth=r===182?6:2;
      p.stroke();
    }
    p.font='bold 52px Georgia, serif';
    for(let j=0;j<50;j++){
      const a=direction*j*Math.PI/25;
      p.save();p.rotate(a);
      p.fillRect(j%5?-1.8:-4,-169,j%5?3.6:8,j%5?9:18);
      p.restore();
      if(j%5===0)p.fillText(String(j/5),126*Math.sin(a),-126*Math.cos(a)+3);
    }
    p.font='bold 49px Georgia, serif';
    p.fillText(['100,000','10,000','1,000','100'][i],0,228);
    p.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.name='Porcelain register, alternating cubic foot scales';
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group(),batch=new Map(),both=[-1,1],pi=Math.PI;
  root.name='Cast iron diaphragm gas meter';
  function finish(name,color,metalness=.43,roughness=.47){
    const mat=new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
    batch.set(mat,[]);
    return mat;
  }
  const body=finish('Bottle green enamel',0x265959,.4,.4);
  const edge=finish('Rubbed green cast beads',0x3d7770,.4,.47);
  const dark=finish('Deep green casting recesses',0x193d41,.37,.53);
  const soot=finish('Graphite iron and gaskets',0x263239,.48,.6);
  const iron=finish('Blued iron',0x465863,.58,.47);
  const steel=finish('Threaded steel',0x8e9898,.72,.34);
  const brass=finish('Aged yellow brass',0xba8543,.66,.39);
  const bright=finish('Burnished brass edges',0xe0ad5c,.66,.32);
  const copper=finish('Copper sealing wire',0xb76a41,.65,.37);
  const oxide=finish('Red oxide stopcock enamel',0xbe432d,.38,.38);
  const red=finish('Vermilion pointer',0xa7291e,.28,.44);
  const register=finish('Enamelled porcelain dial plate',0xfff9ee,.025,.56);
  register.map=porcelain();
  const glass=finish('Register window glass',0xb6dce3,.09,.19);
  glass.transparent=true;glass.opacity=.105;glass.depthWrite=false;

  function add(g,m,x,y,z,parent=root){
    if(g.index)g=g.toNonIndexed();
    g.translate(x,y,z);
    const a=g.getAttribute('position'),colors=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){
      const u=a.getX(i),v=a.getY(i),w=a.getZ(i);
      const s=parent===root?(.83+.17*Math.min(1,v/.174))*(1+.037*Math.cos(39*u-28*v+18*w)):1;
      colors.set([s,s,s],i*3);
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    if(parent===root)batch.get(m).push(g);
    else{
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      parent.add(mesh);
    }
  }
  function panel(w,h,r){
    const a=w/2,b=h/2,p=new THREE.Shape();
    p.moveTo(-a+r,-b);p.lineTo(a-r,-b);
    p.quadraticCurveTo(a,-b,a,-b+r);p.lineTo(a,b-r);
    p.quadraticCurveTo(a,b,a-r,b);p.lineTo(-a+r,b);
    p.quadraticCurveTo(-a,b,-a,b-r);p.lineTo(-a,-b+r);
    p.quadraticCurveTo(-a,-b,-a+r,-b);
    return p;
  }
  function profile(shape,d,b){
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,
      bevelSize:b,bevelOffset:-b,bevelSegments:1,curveSegments:5});
    return g.translate(0,0,-d/2+b);
  }
  function casework(m,x,y,z,w,h,d,r,b=.003){
    add(profile(panel(w,d,r),h,b).rotateX(-pi/2),m,x,y,z);
  }
  function bezel(m,x,y,z,w,h,d,r,b=.0015){
    add(profile(panel(w,h,r),d,b),m,x,y,z);
  }
  function cylinder(m,axis,x,y,z,r,len,n=20,parent=root){
    const g=new THREE.CylinderGeometry(r,r,len,n);
    if(axis==='X')g.rotateZ(-pi/2);
    if(axis==='Z')g.rotateX(pi/2);
    add(g,m,x,y,z,parent);
  }
  function spindle(m,x,y,z,r,d,n=20,parent=root){
    cylinder(m,'Z',x,y,z,r,d,n,parent);
  }
  function turn(m,x,y,z,points,n=24){
    const g=new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),n);
    add(g,m,x,y,z);
  }
  function rib(m,a,b,r,n=10){
    const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),d=q.clone().sub(p);
    const g=new THREE.CylinderGeometry(r,r,d.length(),n);
    const rot=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
    add(g.applyQuaternion(rot),m,...p.lerp(q,.5).toArray());
  }
  function frontScrew(x,y,z){
    spindle(soot,x,y,z,.009,.004,12);
    spindle(bright,x,y,z+.0031,.0066,.004,12);
    add(new THREE.BoxGeometry(.010,.0016,.0007).rotateZ(27*x+18*y),soot,x,y,z+.00525);
  }
  function nut(x,y,z){
    cylinder(soot,'Y',x,y+.001,z,.012,.003,10);
    cylinder(brass,'Y',x,y+.006,z,.009,.008,6);
  }

  // Feet, bottom pan, diaphragm chamber and clamped cover joint.
  for(const s of both){
    casework(iron,.179*s,.015,0,.099,.030,.331,.024,.005);
    casework(dark,.179*s,.05,0,.069,.061,.286,.021,.007);
    for(const t of both)nut(.178*s,.03,.148*t);
  }
  casework(dark,0,.075,0,.478,.063,.298,.072,.019);
  casework(edge,0,.105,0,.494,.019,.317,.076,.005);
  casework(body,0,.204,0,.481,.19,.308,.074,.013);
  casework(dark,0,.288,0,.51,.021,.336,.077,.005);
  casework(soot,0,.301,0,.506,.008,.332,.077,.002);
  casework(edge,0,.313,0,.513,.019,.34,.078,.004);
  casework(body,0,.387,0,.464,.155,.296,.065,.017);
  casework(dark,0,.457,0,.472,.013,.303,.072,.003);
  casework(edge,0,.468,0,.488,.017,.308,.071,.004);
  casework(body,0,.481,0,.445,.023,.28,.056,.008);
  for(const s of both){
    for(const z of [0,.087,-.087])nut(.243*s,.3225,z);
    nut(.053*s,.3225,-.157);
    // Raised side inspection covers and a hexagonal threaded inspection plug.
    cylinder(dark,'X',.24*s,.195,0,.075,.015,32);
    cylinder(edge,'X',.25*s,.195,0,.07,.012,32);
    cylinder(body,'X',.256*s,.195,0,.058,.007,32);
    cylinder(soot,'X',.261*s,.195,0,.029,.007);
    cylinder(brass,'X',.27*s,.195,0,.024,.015,6);
    cylinder(iron,'X',.279*s,.195,0,.011,.005,10);
    for(let i=0;i<4;i++){
      const a=(i+.5)*pi/2;
      cylinder(steel,'X',.26*s,.195+.062*Math.sin(a),.062*Math.cos(a),.006,.009,6);
    }
    for(const z of [-.061,0,.061]){
      rib(edge,[s*.232,.346,z],[s*.232,.43,z],.0055,8);
    }
    // Rear mounting lugs and stiffening ribs.
    bezel(iron,s*.17,.386,-.156,.069,.127,.035,.023,.005);
    spindle(steel,s*.17,.416,-.179,.018,.014,12);
    spindle(soot,s*.17,.416,-.187,.010,.004,12);
    for(const x of [.045,.09,.135]){
      rib(edge,[s*x,.118,-.154],[s*x,.274,-.154],.006);
    }
    for(const y of [.172,.213]){
      rib(edge,[.054*s,y,.155],[.171*s,y,.155],.005);
    }
  }
  // A cast flame seal identifies the gas service even at small scale.
  spindle(dark,0,.194,.157,.074,.012,44);
  spindle(edge,0,.194,.164,.068,.012,44);
  spindle(brass,0,.194,.17,.058,.006,44);
  spindle(dark,0,.194,.174,.053,.005,44);
  const flame=new THREE.Shape();
  flame.moveTo(.002,-.039);
  flame.bezierCurveTo(-.034,-.035,-.033,-.002,-.021,.013);
  flame.quadraticCurveTo(-.02,-.001,-.014,-.002);
  flame.bezierCurveTo(-.014,.018,.010,.023,.002,.045);
  flame.bezierCurveTo(.021,.035,.027,.021,.021,.006);
  flame.quadraticCurveTo(.031,.012,.029,.021);
  flame.bezierCurveTo(.044,-.008,.025,-.036,.002,-.039);
  add(profile(flame,.006,.0013),bright,0,.194,.179);
  const spark=new THREE.Shape();
  spark.moveTo(.002,-.036);
  spark.bezierCurveTo(-.016,-.024,-.002,-.012,.003,.004);
  spark.bezierCurveTo(.002,-.007,.03,-.026,.002,-.036);
  add(profile(spark,.002,0),copper,0,.194,.183);

  // Threaded unions. An open bore and inset dark socket are visible from above.
  for(const s of both){
    const x=s*.136,z=-.01;
    cylinder(dark,'Y',x,.496,z,.075,.018,24);
    cylinder(edge,'Y',x,.507,z,.067,.013,24);
    for(const t of both)nut(x,.513,z+t*.056);
    cylinder(body,'Y',x,.546,z,.044,.076,24);
    cylinder(brass,'Y',x,.53,z,.046,.011,24);
    cylinder(brass,'Y',x,.573,z,.046,.035,20);
    cylinder(soot,'Y',x,.594,z,.049,.009,24);
    cylinder(brass,'Y',x,.612,z,.062,.031,8);
    cylinder(bright,'Y',x,.633,z,.055,.013,16);
    turn(steel,x,.637,z,[[.028,0],[.041,0],[.041,.049],[.038,.052],[.028,.052],[.028,0]]);
    cylinder(soot,'Y',x,.641,z,.028,.007,24);
    for(let j=0;j<5;j++){
      const y=.645+j*.008;
      turn(iron,x,y,z,[[.0405,-.003],[.044,-.001],[.044,.001],[.0405,.003]],24);
    }
    for(const t of both)nut(x,.477,.137*t);
  }
  // The square stem and the two lobes of the plug key turn about the same spindle.
  const cx=.136,cy=.561;
  spindle(brass,cx,cy,.036,.034,.047,16);
  spindle(bright,cx,cy,.061,.031,.016,8);
  spindle(soot,cx,cy,.075,.019,.015,12);
  const lever=new THREE.Group();
  lever.name=leverName;
  lever.position.set(cx,cy,.093);
  root.add(lever);
  const key=new THREE.Shape();
  key.moveTo(-.009,-.024);key.lineTo(-.016,-.052);
  key.quadraticCurveTo(-.017,-.062,0,-.062);key.quadraticCurveTo(.017,-.062,.016,-.052);
  key.lineTo(.009,-.024);key.lineTo(.009,.024);
  key.lineTo(.016,.052);key.quadraticCurveTo(.017,.062,0,.062);
  key.quadraticCurveTo(-.017,.062,-.016,.052);key.lineTo(-.009,.024);key.closePath();
  add(profile(key,.018,.003),oxide,0,0,0,lever);
  spindle(oxide,0,0,0,.024,.027,18,lever);
  spindle(bright,0,0,.016,.012,.01,6,lever);
  spindle(iron,0,0,.022,.006,.004,8,lever);

  // Separate register box and bezel. The four scales alternate in gear order.
  const y=.368;
  bezel(dark,0,y,.154,.449,.188,.074,.046,.009);
  bezel(edge,0,y,.187,.443,.179,.032,.044,.005);
  bezel(brass,0,y,.202,.421,.151,.019,.032,.004);
  bezel(bright,0,y,.211,.409,.139,.006,.026,.002);
  bezel(soot,0,y,.214,.39,.126,.004,.023,.0012);
  const chart=new THREE.ShapeGeometry(panel(.376,.116,.019),8);
  const a=chart.getAttribute('position'),uv=chart.getAttribute('uv');
  for(let i=0;i<a.count;i++)uv.setXY(i,.5+a.getX(i)/.376,.5+a.getY(i)/.116);
  add(chart,register,0,y,.2164);
  const counts=[3.7812,7.812,8.12,1.2];
  for(let i=0;i<4;i++){
    const shaft=new THREE.Group();
    shaft.name='Register spindle '+(100000/10**i)+' cubic feet';
    shaft.position.set((i-1.5)*.09,y-.0004,.218);
    shaft.rotation.z=(i%2?-1:1)*counts[i]*pi/5;
    root.add(shaft);
    const hand=new THREE.Shape();
    hand.moveTo(-.003,-.012);hand.lineTo(.003,-.012);
    hand.lineTo(.0028,.003);hand.lineTo(0,.031);hand.lineTo(-.0028,.003);hand.closePath();
    add(profile(hand,.0012,0),i===3?red:soot,0,0,0,shaft);
    spindle(brass,0,0,.0013,.0046,.0022,12,shaft);
    spindle(soot,0,0,.0028,.0023,.001,10,shaft);
  }
  bezel(glass,0,y,.223,.379,.119,.002,.018,.00048);
  for(const s of both)for(const t of both)frontScrew(s*.197,y+t*.054,.213);
  // Soft drawn sealing wire with a crimped lead seal at the lower left screw.
  const wire=new THREE.CatmullRomCurve3([[-.197,.315,.217],[-.208,.294,.222],
    [-.206,.245,.203],[-.187,.233,.2],[-.178,.249,.206],[-.181,.289,.219],[-.197,.315,.219]]
    .map(p=>new THREE.Vector3(...p)));
  add(new THREE.TubeGeometry(wire,24,.0016,6,false),copper,0,0,0);
  spindle(iron,-.192,.243,.204,.017,.01,10);
  spindle(steel,-.192,.243,.211,.012,.004,10);
  spindle(iron,-.192,.243,.214,.005,.003,6);
  for(const [m,parts]of batch){
    if(!parts.length)continue;
    const mesh=new THREE.Mesh(mergeGeometries(parts),m);
    mesh.name=m.name;
    root.add(mesh);
  }
  const c=new THREE.Box3().setFromObject(root,true).getCenter(new THREE.Vector3());
  for(const obj of root.children){obj.position.x-=c.x;obj.position.z-=c.z;}
  return root;
}
