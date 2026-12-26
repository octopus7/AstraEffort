import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 6.2 m raked, twin-skin steamship uptake. The bolting flange sits on the boat deck.
export const view=[.48,.57,1];
export function createProp(){
  const P = Math.PI, tau = 2*P;
  const v = a => new THREE.Vector3(...a);
  const bins = new Map();
  function mat(name,color,roughness=.62,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function piece(m,g,p=[0,0,0],rot=[0,0,0]){
    if(g.index) g=g.toNonIndexed();
    g.clearGroups();
    if(Array.isArray(rot)) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    else g.applyQuaternion(rot);
    g.translate(...p);
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(g);
  }
  function box(m,p,w,h,d,b=0,r=[0,0,0]){
    piece(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),p,r);
  }
  function rod(m,a,b,R,r=R,n=12){
    const d=v(b).sub(v(a));
    piece(m,new THREE.CylinderGeometry(r,R,d.length(),n),v(a).lerp(v(b),.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
  }
  function pipe(m,pts,r,n=16,k=7){
    piece(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v)),n,r,k,false));
  }
  function ring(m,p,R,r,rot=[P/2,0,0],n=24,arc=tau){
    piece(m,new THREE.TorusGeometry(R,r,7,n,arc),p,rot);
  }
  function finish(){
    const prop=new THREE.Group();
    for(const [m,parts] of bins){
      const merged=mergeGeometries(parts,false);
      // Oval casing and an eight degree rake toward the stern.
      merged.applyMatrix4(new THREE.Matrix4().set(
        1.123,-.145,0,.347, 0,1,0,0, 0,0,1,0, 0,0,0,1));
      const mesh=new THREE.Mesh(merged,m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }

  const iron=mat('Oxidised coaming',0x354955,.55,.47);
  const steel=mat('Weathered hot rolled plates',0x4c646c,.57,.44);
  const seam=mat('Backed iron straps',0x263336,.5,.41);
  const soot=mat('Soot black smoke lining',0x1a2226,.93,.03);
  const char=mat('Carbon stained exhaust tips',0x41474c,.82,.18);
  const black=mat('Funnel black',0x29333d,.52,.39);
  const red=mat('Marine vermilion paint',0xb7422e,.56,.15);
  const russet=mat('Lap joints and primer',0x8e3727,.59,.23);
  const redEdge=mat('Burnished red rivets',0xd26042,.46,.32);
  const cream=mat('Buff company stripe',0xffe1a2,.54,.13);
  const teal=mat('Bottle green company stripe',0x125f61,.39,.31);
  const pipework=mat('Clad steam lines',0x6e797a,.6,.4);
  const brass=mat('Lacquered brass whistle bells',0xe3a64c,.32,.69);
  const bronze=mat('Patinated gunmetal',0x996439,.55,.61);
  const ochre=mat('Ochre safety rail paint',0xd98d3a,.55,.22);
  const outer=mat('Rim edge wear',0x677279,.47,.49);
  const coke=mat('Uptake damper',0x10161a,.99);
  // One continuous rain and soot wash over the house colours and red lead.
  if(typeof document!=='undefined'){
    const sheet=document.createElement('canvas');
    sheet.width=768;sheet.height=512;
    const brush=sheet.getContext('2d');
    let seed=892701;
    const sample=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    brush.fillStyle='#ffffff';brush.fillRect(0,0,768,512);
    function drip(x,y,w,h,a){
      const fade=brush.createLinearGradient(0,y,0,y+h);
      fade.addColorStop(0,'rgba(64,47,32,'+a+')');
      fade.addColorStop(1,'rgba(98,57,33,0)');
      brush.fillStyle=fade;
      brush.fillRect(x-w/2,y,w,h);
    }
    for(let j=0;j<288;j++)drip(sample()*768,27,1+sample()*12,31+sample()*273,sample()*.074);
    for(const h of [2.083,4.291]){
      const y=512-(h-.593)*512/4.128;
      drip(384,y+3,768,19,.195);
      for(let j=0;j<32;j++){
        const x=(j+.5)*24,l=16+sample()*69;
        drip(x,y+2,7,l,.085); drip(x+sample()*3-1.5,y+3,2,l*1.4,.13);
      }
    }
    for(let j=0;j<1600;j++){
      const x=sample()*768,y=sample()*512;
      brush.fillStyle='rgba(99,68,46,'+(.04+sample()*.19)+')';
      brush.fillRect(x,y,sample()*2+.45,sample()*1.2+.3);
    }
    const patina=new THREE.CanvasTexture(sheet);
    patina.colorSpace=THREE.SRGBColorSpace;
    patina.wrapS=THREE.RepeatWrapping;
    for(const m of [red,teal,cream])m.map=patina;
  }
  const pair=[-1,1];
  function point(a,y,r){return [Math.sin(a)*r,y,Math.cos(a)*r]}
  function turn(m,profile,N=48){
    const g=new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),N);
    if(m.map)washUV(g);
    piece(m,g);
  }
  function washUV(g){
    const {position,uv}=g.attributes;
    for(let i=0;i<position.count;i++)uv.setY(i,(position.getY(i)-.593)/4.128);
  }
  function band(m,h,r,w,t,b=.01){
    turn(m,[[r,h-w/2],[r+t-b,h-w/2],[r+t,h-w/2+b],[r+t,h+w/2-b],[r+t-b,h+w/2],[r,h+w/2]]);
  }
  function boltRow(m,h,r,N,R=.025,offset=0){
    for(let j=0;j<N;j++){
      const a=tau*j/N+offset;
      rod(m,point(a,h,r-.008),point(a,h,r+.018),R,.79*R,7);
    }
  }
  // Caulked bolting flange, bell transition and riveted foot ring.
  turn(iron,[[0,0],[1.385,0],[1.405,.019],[1.405,.11],[1.377,.143],[1.183,.143],[1.168,.189],[1.14,.232],[1.065,.467],[1.062,.587],[1.044,.65],[.991,.661]]);
  band(outer,.068,1.394,.035,.017,.005);
  band(steel,.561,1.052,.189,.044);
  boltRow(outer,.56,1.101,24,.035);
  for(let j=0;j<20;j++){
    const a=tau*(j+.5)/20;
    rod(seam,point(a,.141,1.296),point(a,.163,1.296),.067,.067,10);
    rod(outer,point(a,.161,1.296),point(a,.211,1.296),.052,.048,6);
    rod(iron,point(a,.211,1.296),point(a,.226,1.296),.026,.026,8);
    if(j%2===0){
      const g=new THREE.Shape();
      g.moveTo(1.074,.139);g.lineTo(1.36,.139);g.lineTo(1.36,.173);g.lineTo(1.071,.479);g.closePath();
      const web=new THREE.ExtrudeGeometry(g,{depth:.044,steps:1,bevelThickness:.009,bevelSize:.009,bevelSegments:1});
      web.translate(0,0,-.022);
      piece(steel,web,[0,0,0],[0,a+P/20,0]);
    }
  }
  turn(red,[[1.009,.593],[1.009,2.117],[1,2.125],[1,4.721]]);
  // Offset diagonal colours follow the shell plates without geometry intersections.
  function stripe(m,y0,y1){
    const g=new THREE.LatheGeometry([new THREE.Vector2(1.012,y0),new THREE.Vector2(1.012,y1)],72);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.556*p.getX(i));
    washUV(g);
    piece(m,g);
  }
  stripe(cream,2.56,2.747);stripe(teal,2.747,3.421);stripe(cream,3.421,3.608);
  for(const [y,r] of [[.79,1.009],[2.083,1.009],[4.291,1]]){
    band(russet,y,r-.004,.071,.02);
    boltRow(y===2.083?redEdge:russet,y,r+.016,32,.024,.098);
  }
  for(const a of [-1.65,-.577,.772,2.47]){
    box(russet,point(a,1.443,1.011),.045,1.204,.021,.006,[0,a,0]);
    for(let j=0;j<6;j++)rod(redEdge,point(a,.96+j*.193,1.012),point(a,.96+j*.193,1.038),.018,.014,7);
  }
  // Soot-black head with a hollow bore and internal split uptake.
  turn(black,[[.991,4.405],[1.035,4.429],[1.035,5.77],[1.083,5.997],[1.086,6.029]]);
  band(seam,4.473,1.026,.121,.053,.014);
  band(iron,5.71,1.031,.118,.039);
  boltRow(outer,5.711,1.069,30,.025);
  turn(char,[[1.069,5.966],[1.127,5.985],[1.138,6.012],[1.138,6.062],[1.116,6.087],[.879,6.087],[.852,6.061],[.852,5.9]]);
  band(outer,6.014,1.121,.055,.026,.008);
  turn(soot,[[.853,6.042],[.833,5.921],[.833,4.837],[.785,4.769],[0,4.769]]);
  turn(seam,[[.867,6.064],[.868,6.127],[.851,6.142],[.8,6.142],[.79,6.124],[.79,5.379]]);
  rod(coke,[0,4.83,0],[0,4.85,0],.839,.839,44);
  box(char,[0,5.341,0],1.631,1.052,.053,.012);
  for(const s of pair){
    box(black,[s*.33,5.331,0],.043,.956,1.45,.007);
    for(let j=0;j<2;j++){
      const a=P*j/2+.121;
      box(seam,point(a,6.087,s*.97),.048,.021,.192,.008,[0,a,0]);
    }
  }
  // Annular inspection gallery. The pipe railing has an opening at the ladder.
  const ladder=1.263;
  const opening=.247;
  function galleryArc(m,y,r,t,t0=ladder+opening,t1=ladder+tau-opening){
    const pts=Array.from({length:42},(_,j)=>point(t0+(t1-t0)*j/41,y,r));
    pipe(m,pts,t,48,6);
  }
  const apron=new THREE.LatheGeometry([[1.012,4.549],[1.445,4.549],[1.461,4.568],[1.461,4.653],[1.433,4.653],[1.431,4.603],[1.012,4.603]].map(p=>new THREE.Vector2(...p)),48,ladder+opening,tau-2*opening);
  piece(iron,apron);
  for(const r of [1.111,1.254,1.353])galleryArc(steel,4.601,r,.013);
  const clamp=(a,h,ra,rb,R,m)=>rod(m,point(a,h,ra),point(a,h,rb),R,R,8);
  for(let j=0;j<=11;j++){
    const a=ladder+opening+(tau-2*opening)*j/11;
    rod(steel,point(a,4.17,1),point(a,4.556,1.414),.037,.037,8);
    rod(iron,point(a,4.553,1.413),point(a,5.31,1.413),.028,.028,8);
    rod(outer,point(a,4.608,1.413),point(a,4.713,1.413),.05,.047,8);
    clamp(a,4.607,1.039,1.44,.018,steel);
  }
  galleryArc(steel,4.965,1.413,.02);
  galleryArc(ochre,5.299,1.413,.031);
  for(const s of pair){
    const a=ladder+s*.186;
    rod(iron,point(a,.157,1.251),point(a,4.93,1.251),.038,.038,9);
    pipe(ochre,[point(a,4.917,1.251),point(a,5.257,1.251),point(a+s*.016,5.299,1.279),point(ladder+s*opening,5.299,1.415)],.039,10);
    for(const y of [.812,2.076,3.92]){
      clamp(a,y,.99,1.267,.036,iron);
      clamp(a,y,.99,1.064,.075,steel);
    }
  }
  for(let j=0;j<16;j++)rod(steel,point(ladder-.186,.291+j*.286,1.251),point(ladder+.186,.291+j*.286,1.251),.024,.024,8);
  // Hinged cleanout hatch, with two strap hinges and a dogged latch.
  const a=-.046;
  box(seam,point(a,1.393,1.007),.807,1.036,.159,.075,[0,a,0]);
  box(steel,point(a,1.393,1.091),.751,.987,.088,.057,[0,a,0]);
  box(iron,point(a,1.393,1.141),.592,.792,.026,.013,[0,a,0]);
  for(const y of [1.106,1.696]){
    box(outer,[-.32,y,1.142],.324,.078,.053,.019);
    rod(steel,[-.472,y-.084,1.133],[-.472,y+.084,1.133],.051);
    rod(brass,[-.472,y+.062,1.133],[-.472,y+.081,1.133],.056);
  }
  rod(bronze,[.038,1.393,1.124],[.038,1.393,1.313],.041);
  ring(ochre,[.038,1.393,1.276],.164,.023,[0,0,0],19);
  for(let i=0;i<3;i++)rod(bronze,[.038,1.393,1.276],[.038+Math.cos(tau*i/3)*.163,1.393+Math.sin(tau*i/3)*.163,1.276],.015,.016,7);
  box(iron,[.319,1.393,1.157],.19,.097,.07,.011);
  rod(outer,[.334,1.393,1.177],[.334,1.393,1.217],.041,.038,6);
  // Steam whistle and its supply pipe on one side, paired reliefs on the other.
  function uptake(a,r,y,Y,R,m,r2=R){rod(m,point(a,y,r),point(a,Y,r),R,r2,16)}
  const steam=-1.048;
  uptake(steam,1.265,.122,4.791,.064,bronze);
  for(const y of [.489,2.312,3.801,4.313]){
    clamp(steam,y,.977,1.298,.052,iron);
    uptake(steam,1.265,y-.068,y+.068,.088,brass);
  }
  uptake(steam,1.265,4.681,4.83,.124,bronze,.167);
  uptake(steam,1.265,4.822,4.877,.203,brass);
  uptake(steam,1.265,4.873,5.196,.068,seam);
  uptake(steam,1.265,5.121,5.615,.16,brass,.152);
  uptake(steam,1.265,5.6,5.663,.161,brass,.056);
  uptake(steam,1.265,5.656,5.721,.042,bronze);
  for(const [a,r,h,R] of [[-1.848,1.194,6.258,.102],[-2.153,1.226,5.86,.068]]){
    uptake(a,r,.169,h,R,pipework);
    for(const y of [.63,2.19,3.829,5.69]){
      clamp(a,y,.979,r,.051,steel);
      uptake(a,r,y-.052,y+.052,R+.035,iron);
      uptake(a,r,y+.02,y+.034,R+.038,outer);
    }
    uptake(a,r,h-.161,h+.023,R+.019,char);
    uptake(a,r,h+.022,h+.026,R*.81,coke);
  }
  for(const a of [-.69,.739,2.285,3.126]){
    box(iron,point(a,3.974,1.021),.215,.308,.063,.023,[0,a,0]);
    for(const y of [3.87,4.074])clamp(a,y,1.038,1.088,.029,outer);
    ring(steel,point(a,3.974,1.161),.116,.036,[0,a+P/2,0],16);
  }
  return finish();
}
