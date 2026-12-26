import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.54,.59,1];

// An imperial bushel to the struck rim. Show the empty measure with its bail folded.
export function setState(root,active){
  root.getObjectByName('Coal charge').visible=!active;
  root.getObjectByName('Pivoting iron bail').rotation.x=active?-2.09:-.18;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Coal merchant’s struck bushel measure';
  const body=new THREE.Group(), bail=new THREE.Group(), fuel=new THREE.Group();
  body.name='Riveted bushel can and proof scale';
  bail.name='Pivoting iron bail';
  fuel.name='Coal charge';
  bail.position.y=.292;
  root.add(body,bail,fuel);
  const V=(...args)=>new THREE.Vector3(...args);
  const X=V(1,0,0),Y=V(0,1,0),PI=Math.PI,TAU=2*PI;
  const paint=(name,color,roughness=.47,metalness=.48)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const oxide=paint('Red oxide enamel',0xb64d30,.48,.3);
  const trim=paint('Aged vermilion',0x913f2d,.54,.33);
  const raw=paint('Burnished red paint',0xd26d40,.49,.28);
  const green=paint('Dark green ironwork',0x245250,.41,.49);
  const iron=paint('Blued wrought hoop',0x384652,.51,.63);
  const steel=paint('Dull zinc liner',0x74838a,.59,.64);
  const brass=paint('Mellow brass',0xc4833b,.4,.71);
  const gold=paint('Touched edges',0xe4ae61,.33,.69);
  const ash=paint('Waxed ash handle',0xbb7036,.6,.04);
  const end=paint('Smoked end grain',0x75402d,.64,0);
  const face=paint('Ivory enamel',0xe4ce9d,.45,.15);
  const ink=paint('Recessed blue black marks',0x22313b,.61,.14);
  const coal=paint('Broken anthracite',0x333c4d,.54,.25);
  const coalBlue=paint('Fresh slate blue fractures',0x455365,.49,.32);
  const coalDark=paint('Coal dust',0x222838,.82,.12);
  for(const m of [coal,coalBlue,coalDark])m.flatShading=true;
  const batches=new Map();
  let output=body;
  function place(m,geo,p=[0,0,0],q){
    if(q)geo.applyQuaternion(q);
    geo.translate(...p);
    if(!batches.has(output))batches.set(output,new Map());
    const batch=batches.get(output);
    if(!batch.has(m))batch.set(m,[]);
    batch.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  function lathe(m,prof,n=40,p=[0,0,0],q){
    place(m,new THREE.LatheGeometry(prof.map(a=>new THREE.Vector2(...a)),n),p,q);
  }
  function tube(m,path,r,n=20,k=10) {
    place(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(p=>V(...p))),n,r,k));
  }
  function rod(m,a,b,r,n=12,rb=r){
    const u=V(...a),v=V(...b),mid=u.clone().lerp(v,.5);
    place(m,new THREE.CylinderGeometry(rb,r,u.distanceTo(v),n),mid.toArray(),
      new THREE.Quaternion().setFromUnitVectors(Y,v.sub(u).normalize()));
  }
  function bead(m,p,r){
    place(m,new THREE.SphereGeometry(r,10,6),p);
  }
  function box(m,p,w,h,d,bevel=.002,q){
    place(m,new RoundedBoxGeometry(w,h,d,1,bevel),p,q);
  }
  function band(m,y,r,minor=.003,n=40){
    place(m,new THREE.TorusGeometry(r,minor,7,n).rotateX(PI/2),[0,y,0]);
  }
  // Tapered chamber, 36.37 litres. Gradations follow volume rather than height.
  const bottom=.032,rin=.1715,rim=.2085;
  const height=.03637*3/(PI*(rin*rin+rin*rim+rim*rim)), top=bottom+height;
  const k=(rim-rin)/height;
  const inside=y=>rin+(y-bottom)*k, skin=y=>inside(y)+.0053;
  const fillY=f=>bottom+(Math.cbrt(rin**3+(rim**3-rin**3)*f)-rin)/k;
  lathe(oxide,[[skin(.024),.024],[skin(.069),.069],[skin(.297),.297],[skin(top),top]],48);
  lathe(steel,[[rim,top],[rin,bottom],[.0001,bottom]],48);
  rod(iron,[0,.023,0],[0,bottom,0],.174,40);
  lathe(iron,[[.16,.028],[.16,.007],[.164,0],[.182,0],[.188,.004],
    [.188,.017],[.185,.02],[.185,.047],[.181,.053],[.176,.053]],48);
  band(brass,.018,.185,.0038);
  band(green,.047,.183,.005);
  band(iron,.023,.139,.004);
  lathe(green,[[skin(top-.044),top-.044],[skin(top-.045)+.005,top-.045],
    [skin(top-.04)+.007,top-.04],[skin(top-.006)+.007,top-.006],[rim,top]],48);
  band(iron,top-.042,skin(top-.042)+.005,.004);
  band(gold,top-.028,skin(top-.028)+.007,.002);
  band(brass,top-.004,.215,.0085,48);
  band(gold,top+.001,.215,.0038,48);
  for(const y of [.071,.283]){
    band(trim,y,skin(y),.0048);
    band(raw,y+.003,skin(y)+.001,.002);
    const lineY=y+(y<.1?.013:-.013);
    band(brass,lineY,skin(lineY)+.0005,.0019,48);
  }
  for(let i=0;i<20;i++){
    const a=i*TAU/20;
    for(const y of [.034,top-.025]){
      const radius=y<.1?.184:skin(y)+.006;
      bead(i%2===0?brass:iron,[Math.sin(a)*radius,y,Math.cos(a)*radius],.0055);
    }
  }
  // Painted lap seam and rear tipping grip.
  const incline=new THREE.Quaternion().setFromAxisAngle(X,-Math.atan(k));
  box(trim,[0,.185,-skin(.185)],.035,.265,.007,.0015,incline);
  for(let i=0;i<6;i++){
    const y=.071+i*.044;
    bead(iron,[0,y,-skin(y)-.004],.005);
  }
  for(const d of [-1,1]){
    const x=.071*d;
    box(green,[x,.095,-.173],.026,.071,.021,.004,incline);
    rod(brass,[x,.094,-.18],[x,.094,-.192],.01,8);
  }
  tube(iron,[[-.071,.094,-.177],[-.071,.094,-.215],[-.059,.094,-.234],
    [0,.094,-.236],[.059,.094,-.234],[.071,.094,-.215],[.071,.094,-.177]],.009,24);
  rod(ash,[-.052,.094,-.235],[.052,.094,-.235],.014,16);
  for(const d of [-1,1])rod(brass,[d*.047,.094,-.235],[d*.054,.094,-.235],.015,14);

  // Mark the quarter-bushels on both the liner and the readable external scale.
  const slope=Math.atan(k), plateQ=new THREE.Quaternion().setFromAxisAngle(X,slope);
  const pp=(x,y,z)=>[x,y-z*Math.sin(slope),skin(y)+z*Math.cos(slope)];
  box(green,pp(0,.186,.003),.108,.275,.025,.007,plateQ);
  box(brass,pp(0,.186,.016),.103,.268,.006,.003,plateQ);
  box(face,pp(0,.186,.019),.089,.253,.004,.0019,plateQ);
  for(const x of [-.044,.044])for(const y of [.061,.311]){
    bead(gold,pp(x,y,.020),.0044);
  }
  for(let i=2;i<15;i++){
    const f=i/16, y=fillY(f),major=i%4===0;
    const w=major?.021:(i%2===0?.018:.011);
    place(major?trim:ink,new THREE.BoxGeometry(w,major?.004:.002,.0015),pp(.04-w/2,y,.022),plateQ);
    if(major){
      band(brass,y,inside(y)-.0005,.0021,48);
      const g=new THREE.ConeGeometry(.0055,.01,4);
      place(trim,g.rotateZ(PI/2),pp(.017,y,.0225),plateQ);
    }
  }
  // Enamel fractions are drawn as raised strokes and remain sharp without a texture.
  const digit={
    1:[[0,.68],[.65,1],[.65,0]],
    2:[[0,.81],[.32,1],[.83,.96],[1,.73],[0,0],[1,0]],
    3:[[0,.93],[.87,1],[1,.75],[.53,.52],[1,.4],[.94,.1],[.45,0],[0,.087]],
    4:[[.8,0],[.8,1],[0,.36],[1,.36]]
  };
  function glyph(n,x,y){
    const path=digit[n].map(([a,b])=>pp(x+a*.011,y+(b-.5)*.019,.0224));
    for(let j=1;j<path.length;j++)rod(ink,path[j-1],path[j],.0016,7);
  }
  for(const [f,n,d] of [[.25,1,4],[.5,1,2],[.75,3,4]]){
    const y=fillY(f);
    glyph(n,-.036,y+.006);
    glyph(d,-.006,y-.006);
    rod(ink,pp(-.026,y-.014,.0224),pp(-.006,y+.015,.0224),.00145,7);
  }
  // Forged ears and the fixed axle ends stay with the can.
  for(const d of [-1,1]){
    const q=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-slope*d);
    box(green,[d*.209,.268,0],.023,.13,.061,.009,q);
    box(iron,[d*.224,.292,0],.019,.068,.052,.007,q);
    for(const y of [.226,.255]){
      rod(brass,[d*skin(y),y,0],[d*(skin(y)+.019),y,0],.009);
    }
    rod(iron,[d*.21,.292,0],[d*.253,.292,0],.012);
    rod(brass,[d*.247,.292,0],[d*.258,.292,0],.019);
    rod(gold,[d*.257,.292,0],[d*.262,.292,0],.011,6);
  }

  // The bail turns about its real bearing axis, clear of the rolled rim.
  output=bail;
  for(const d of [-1,1]){
    place(iron,new THREE.TorusGeometry(.022,.009,8,18).rotateY(PI/2),[d*.239,0,0]);
    tube(iron,[[d*.239,.017,0],[d*.238,.087,0],[d*.22,.148,0],
      [d*.176,.211,0],[d*.129,.245,0],[d*.097,.252,0],[d*.073,.252,0]],.0096,25);
    rod(brass,[d*.239,.033,0],[d*.239,.056,0],.0125);
  }
  rod(iron,[-.099,.252,0],[.099,.252,0],.009);
  const woodQ=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-PI/2);
  lathe(ash,[[.012,-.093],[.02,-.086],[.022,-.066],[.019,-.057],
    [.024,-.013],[.024,.013],[.019,.057],[.022,.066],[.02,.086],[.012,.093]],20,[0,.252,0],woodQ);
  for(const d of [-1,1]){
    rod(brass,[d*.082,.252,0],[d*.094,.252,0],.022,16,.018);
    rod(end,[d*.064,.252,0],[d*.069,.252,0],.0222,16);
    rod(gold,[d*.091,.252,0],[d*.095,.252,0],.018,16);
  }

  // Angular coal fragments of different grades, packed into a level struck measure.
  output=fuel;
  rod(coalDark,[0,.293,0],[0,.319,0],inside(.293)-.002,36,inside(.319)-.002);
  let seed=726;
  function rand(){
    seed=(1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  }
  function chunk(x,y,z,rx,ry,rz,a,small=false){
    const g=small?new THREE.IcosahedronGeometry(1,0):new THREE.DodecahedronGeometry(1,0);
    const pos=g.attributes.position,bias=rand()*.42-.21;
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i),v=pos.getY(i),w=pos.getZ(i);
      const q=.89+.12*Math.sin(u*5+v*3.7+w*7+a*3);
      pos.setXYZ(i,(u+bias*v)*rx*q,(v+.13*w)*ry*q,w*rz*q);
    }
    g.rotateX(rand()*.48-.24);g.rotateY(a);
    // Keep every corner within the inside face of the vessel.
    for(let i=0;i<pos.count;i++){
      const xp=pos.getX(i)+x,zp=pos.getZ(i)+z;
      const maxR=Math.min(rim,inside(pos.getY(i)+y))-.001;
      const ratio=Math.min(1,maxR/Math.max(.0001,Math.hypot(xp,zp)));
      pos.setXYZ(i,ratio*xp-x,pos.getY(i),ratio*zp-z);
    }
    g.computeVertexNormals();
    place([coal,coalBlue,coal,coalDark][Math.floor(rand()*4)],g,[x,y,z]);
  }
  for(const [count,r,offset] of [[12,.153,0],[7,.081,.19]]){
    for(let i=0;i<count;i++){
      const a=TAU*i/count+offset,rad=r+rand()*.012-.006;
      chunk(Math.sin(a)*rad,.319+rand()*.008,Math.cos(a)*rad,
        .044+rand()*.018,.027+rand()*.021,.043+rand()*.019,a+rand()*.52);
    }
  }
  chunk(0,.335,0,.064,.04,.056,.84);
  for(let i=0;i<29;i++){
    const a=TAU*(i+.5)/14,r=i<14?.12:.183;
    chunk(Math.sin(a)*r,.331+rand()*.008,Math.cos(a)*r,
      .016+rand()*.011,.009+rand()*.013,.012+rand()*.01,a+rand(),true);
  }

  for(const [target,parts] of batches)for(const [m,geos] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);
    mesh.name=m.name;
    target.add(mesh);
  }
  setState(root,false);
  return root;
}
