import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.54,.47,1];
export function createProp(){
  const root=new THREE.Group(), V=THREE.Vector3, pi=Math.PI;
  function finish(){
    // Bake the small hardware and trim into one triangle mesh per finish.
    root.updateMatrixWorld(true);
    const buckets=new Map(), prop=new THREE.Group();
    root.traverse(o=>{
      if(!o.isMesh)return;
      let geo=o.geometry;
      if(geo.index) geo=geo.toNonIndexed();
      geo.applyMatrix4(o.matrixWorld);
      if(!buckets.has(o.material))buckets.set(o.material,[]);
      buckets.get(o.material).push(geo);
    });
    for(const [m,gs] of buckets){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }
  function mat(name,color,roughness=.66,metalness=0){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m;
  }
  function place(obj,p,x,y,z,rx=0,ry=0,rz=0){
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');p.add(obj);return obj;
  }
  const group=(p,...pose)=>place(new THREE.Group(),p,...pose);
  const add=(p,g,m,...pose)=>place(new THREE.Mesh(g,m),p,...pose);
  function box(p,m,w,h,d,x,y,z,r=0,...rot){
    const g=r?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.48,h*.48,d*.48,r)):new THREE.BoxGeometry(w,h,d);
    return add(p,g,m,x,y,z,...rot);
  }
  function cyl(p,m,top,bottom,h,x,y,z,n=16,...rot){
    return add(p,new THREE.CylinderGeometry(top,bottom,h,n),m,x,y,z,...rot);
  }
  function dot(p,m,x,y,z,rx,ry=rx,rz=rx,n=10){
    const s=add(p,new THREE.SphereGeometry(1,n,6),m,x,y,z);
    s.scale.set(rx,ry,rz);return s;
  }
  function rod(p,m,a,b,r,R=r,n=10){
    const A=new V(...a), B=new V(...b),mid=A.clone().lerp(B,.5);
    const o=cyl(p,m,R,r,A.distanceTo(B),...mid.toArray(),n);
    o.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());
    return o;
  }
  function sweep(p,m,pts,r,n=12,sides=7){
    const path=new THREE.CatmullRomCurve3(pts.map(pt=>new V(...pt)));
    return add(p,new THREE.TubeGeometry(path,n,r,sides,false),m,0,0,0);
  }
  function turn(p,m,profile,x,y,z,n=20,...rot){
    const geo=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    return add(p,geo,m,x,y,z,...rot);
  }

  const steel=mat('Heat blued stove iron',0x344449,.51,.48), shadow=mat('Blackened roasting pan',0x242d32,.67,.38),
    enamel=mat('Oxide enamel',0x993e2a,.41,.26), edge=mat('Lighter enamel edges',0xc65032,.46,.27),
    copper=mat('Fire tarnished copper',0xb86537,.41,.61), bright=mat('Turned copper lip',0xef9654,.34,.62),
    brass=mat('Brass fittings',0xdcaa58,.33,.69), nickel=mat('Worn steel scoop',0x9caba9,.38,.65),
    oak=mat('Waxed chestnut wood',0xa55c2d,.54), grain=mat('Worn board edges',0xd48a4e,.61),
    wood=mat('Dark wood joinery',0x683e28,.66), cream=mat('Cream pinstripe',0xf2d4a1,.71),
    bark=mat('Split timber bark',0x61402b,.98), end=mat('Sawn end grain',0xd69c5a,.86),
    stock=mat('Straw paper',0xdcb177,.89), paper=mat('Unbleached paper',0xf5d7a1,.94),
    ashes=mat('Ash stained vent holes',0x2c2222,.93), glow=mat('Banked charcoal',0xe0551c,.79);
  glow.emissive.set(0x9e2605);
  let seed=472;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const tau=pi*2;
  // Fire barrel on four splayed feet.
  const stove=group(root,-.341,0,.015);
  for(let j=0;j<4;j++){
    const leg=group(stove,0,0,0,0,pi*.25+j*pi*.5);
    rod(leg,steel,[0,.036,.382],[0,.213,.287],.039,.063,8);
    box(leg,steel,.127,.049,.112,0,.0245,.385,.013);
    box(leg,copper,.122,.012,.106,0,.046,.385,.005)
  }
  turn(stove,steel,[[0,.149],[.337,.149],[.356,.167],[.356,.201],[.343,.219],[.34,.758],[.39,.814],[0,.814]],0,0,0,32);
  cyl(stove,enamel,.346,.348,.53,0,.492,0,32);
  for(const [m,y,r,h] of [[copper,.197,.362,.038],[bright,.219,.355,.009],[steel,.323,.358,.038],[brass,.347,.352,.009],[brass,.692,.352,.01],[steel,.722,.361,.043],[copper,.764,.371,.035],[bright,.787,.38,.015]])cyl(stove,m,r,r,h,0,y,0,32);
  for(let j=0;j<16;j++){
    const riv=group(stove,0,0,0,0,j*pi/8);
    for(const y of [.324,.724])cyl(riv,brass,.011,.011,.016,0,y,.36,6,pi/2);
    if(j>1&&j<15){
      box(riv,edge,.017,.313,.013,0,.52,.347)
    }
  }
  // A cast arch with recessed draught slots. The embers have no light source.
  function arch(w,h,rad,d,z,m){
    const sh=new THREE.Shape(),hw=w/2;
    sh.moveTo(-hw,0);sh.lineTo(hw,0);sh.lineTo(hw,h-rad);
    sh.quadraticCurveTo(hw,h,0,h);sh.quadraticCurveTo(-hw,h,-hw,h-rad);sh.closePath();
    add(stove,new THREE.ExtrudeGeometry(sh,{depth:d,bevelSize:.006,bevelThickness:.006,bevelSegments:1,curveSegments:6}),m,0,.523-h/2,z)
  }
  arch(.445,.321,.147,.083,.268,steel);
  arch(.39,.282,.118,.022,.354,copper);
  arch(.366,.255,.121,.015,.38,shadow);
  arch(.331,.219,.099,.009,.397,steel);
  for(let i=-2;i<=2;i++){
    const h=.123-.012*i*i;
    box(stove,ashes,.036,h+.02,.019,i*.057,.515,.41,.009);
    box(stove,glow,.018,h,.009,i*.057,.514,.417,.004)
  }
  for(const y of [.452,.552]){
    box(stove,shadow,.091,.029,.047,-.19,y,.358,.005);
    cyl(stove,brass,.021,.021,.062,-.203,y,.387,10)
  }
  cyl(stove,brass,.023,.023,.08,.174,.505,.412,14,pi/2);
  rod(stove,brass,[.174,.505,.448],[.259,.524,.448],.013);
  cyl(stove,wood,.02,.023,.114,.275,.508,.448,12,0,0,.29);
  box(stove,steel,.326,.091,.101,0,.265,.336,.016);
  box(stove,shadow,.285,.055,.024,0,.265,.39,.008);
  sweep(stove,brass,[[-.076,.266,.398],[-.063,.267,.442],[0,.266,.446],[.063,.267,.442],[.076,.266,.398]],.01,10,7);
  // Riveted flue with a copper rain cowl and a swept elbow behind the drum.
  const stack=group(stove,-.083,0,-.486);
  sweep(stack,steel,[[0,.594,.22],[0,.594,.097],[0,.631,.025],[0,.729,0],[0,.873,0]],.092,14,18);
  cyl(stack,steel,.076,.096,.979,0,1.29,0,22);
  for(const [r,y] of [[.106,.826],[.1,1.05],[.092,1.472],[.091,1.762]]){
    cyl(stack,copper,r,r,.044,0,y,0,22);
    cyl(stack,bright,r+.002,r+.002,.009,0,y+.017,0,22)
  }
  cyl(stack,ashes,.065,.065,.009,0,1.788,0,20);
  for(let i=0;i<4;i++){
    const a=i*pi*.5;
    box(stack,steel,.019,.117,.017,.071*Math.sin(a),1.83,.071*Math.cos(a))
  }
  turn(stack,copper,[[0,1.874],[.152,1.841],[.156,1.855],[.08,1.896],[.037,1.925],[0,1.926]],0,0,0,24);
  cyl(stack,bright,.159,.159,.011,0,1.852,0,24);
  dot(stack,brass,0,1.934,0,.028);

  // Shallow round roast pan with a folded rim and two lifting handles.
  const pan=group(stove,0,.818,0);
  turn(pan,steel,[[0,-.016],[.368,-.016],[.392,0],[.447,.102],[.45,.126],[.43,.126],[.397,.042],[.368,.026],[0,.026]],0,0,0,36);
  turn(pan,copper,[[.407,.019],[.467,.102],[.467,.13],[.447,.13],[.432,.11],[.392,.029],[.407,.019]],0,0,0,36);
  turn(pan,bright,[[.447,.116],[.469,.116],[.473,.128],[.467,.141],[.442,.141],[.44,.134],[.447,.116]],0,0,0,36);
  turn(pan,ashes,[[.412,.03],[.401,.069],[.332,.081],[.15,.119],[.079,.135],[0,.165]],0,0,0,28);
  for(const d of [-1,1]){
    const a=group(pan,0,0,0,0,pi/2*d+.26);
    for(const x of [-.078,.078])box(a,shadow,.05,.056,.04,x,.082,.434,.008);
    sweep(a,steel,[[-.078,.082,.438],[-.09,.135,.497],[-.074,.153,.527],[.074,.153,.527],[.09,.135,.497],[.078,.082,.438]],.014,11,8);
    rod(a,wood,[-.06,.153,.531],[.06,.153,.531],.022,.022,12)
  }
  // A pointed top, a flattened base and a light X-shaped split on the roasted shells.
  const nutM=[mat('Glossy chestnut shells',0x8b3920,.41),mat('Toasted chestnuts',0x64301e,.48),mat('Light chestnuts',0xae4e24,.46)],
    flesh=mat('Golden opened kernels',0xebad52,.8);
  flesh.side=THREE.DoubleSide;
  function nut(p,x,y,z,r,hot=true){
    const n=group(p,x,y,z,rand()*.8-.4,rand()*tau,rand()-.5);
    n.scale.set(r*1.04,r,r*.92);
    const skin=nutM[Math.floor(rand()*3)];
    turn(n,skin,[[0,-.7],[.77,-.58],[1,-.23],[.86,.31],[.34,.698],[0,.924]],0,0,0,8);
    if(hot&&rand()>.13){
      for(const a of [0,pi/2]){
        const split=new THREE.BufferGeometry();
        split.setAttribute('position',new THREE.Float32BufferAttribute([
          0,.364,-.766,-.143,.732,-.341,.143,.732,-.341,
          -.087,.935,0,.087,.935,0,-.153,.716,.343,.153,.716,.343,0,.377,.754
        ],3));
        split.setAttribute('uv',new THREE.Float32BufferAttribute([.5,0,0,.27,1,.27,0,.5,1,.5,0,.73,1,.73,.5,1],2));
        split.setIndex([0,1,2,1,3,2,2,3,4,3,5,4,4,5,6,5,7,6]);
        split.computeVertexNormals();
        add(n,split,flesh,0,0,0,0,a)
      }
    }
  }
  for(const [r,y,n] of [[.351,.106,23],[.255,.119,17],[.16,.139,11],[.073,.16,5],[0,.219,1]]){
    const phase=rand()*tau;
    for(let i=0;i<n;i++){
      const a=i*tau/n+phase;
      nut(pan,r*Math.cos(a),y+rand()*.014,r*Math.sin(a),.044+.012*rand())
    }
  }

  // The counter has a slatted fuel rack, towel rail and a brass-handled drawer.
  const stand=group(root,.456,0,.006);
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const x=s*.31,z=k*.301;
      box(stand,steel,.061,.788,.062,x,.413,z,.007);
      box(stand,copper,.078,.077,.08,x,.0385,z,.01);
      box(stand,brass,.075,.015,.076,x,.085,z,.004);
      box(stand,copper,.068,.066,.067,x,.642,z,.006);
      for(const y of [.191,.643])cyl(stand,brass,.014,.014,.013,x,y,z+k*.036,6,pi*.5)
    }
    rod(stand,steel,[.329*s,.208,-.278],[.329*s,.613,.278],.021);
    box(stand,wood,.602,.047,.055,0,.157,s*.294,.005);
    const face=group(stand,0,.711,.335*s,0,s>0?0:pi);
    box(face,wood,.581,.173,.027,0,0,-.027,.006);
    box(face,enamel,.565,.158,.034,0,0,0,.006);
    for(const y of [-.06,.06])box(face,cream,.524,.007,.006,0,y,.018);
    for(const x of [-.26,.26])box(face,cream,.007,.12,.006,x,0,.018);
    for(const x of [-.079,.079])cyl(face,brass,.021,.021,.018,x,0,.029,12,pi*.5);
    sweep(face,brass,[[-.079,0,.032],[-.06,-.024,.063],[.06,-.024,.063],[.079,0,.032]],.01,9,7);
    box(stand,oak,.041,.165,.562,.312*s,.71,0,.007);
    box(stand,steel,.221,.043,.049,-.414,.633,.173*s,.005)
  }
  box(stand,wood,.623,.031,.629,0,.617,0,.005);
  for(let i=-3;i<=3;i++)box(stand,i%2?oak:grain,.077,.033,.667,.081*i,.197,0,.005);
  for(let j=0;j<4;j++){
    const cols=j%2===0?5:4;
    for(let i=0;i<cols;i++){
      const log=group(stand,(i-(cols-1)/2)*.107,.263+j*.092,.07*rand()-.035,0,rand()*.064-.032,rand()*tau);
      const r=.049+rand()*.01, len=.529+rand()*.119;
      cyl(log,i%3?bark:oak,r,r*.976,len,0,0,0,7,pi/2);
      for(const d of [-1,1]){
        cyl(log,end,r*.857,r*.857,.007,0,0,d*len*.5,7,pi/2);
        box(log,wood,.005,.027,.006,.009,-.024,d*(len*.5+.003),0,0,rand()-.4)
      }
    }
  }
  box(stand,wood,.749,.054,.769,0,.815,0,.009);
  for(let j=-2;j<=2;j++)box(stand,j%2?grain:oak,.759,.032,.153,0,.849,j*.154,.006);
  box(stand,brass,.756,.011,.774,0,.829,0,.003);

  // Raw stock at the back and a bundle of folded serving papers.
  const tray=group(stand,-.088,.866,-.185);
  box(tray,wood,.438,.034,.34,0,.017,0,.006);
  for(const s of [-1,1]){
    box(tray,oak,.455,.09,.024,0,.065,s*.159,.004);
    box(tray,grain,.024,.1,.302,s*.208,.068,0,.005);
    for(const x of [-.205,.205])cyl(tray,brass,.009,.009,.006,x,.069,s*.173,6,pi/2)
  }
  box(tray,bark,.389,.047,.286,0,.055,0);
  for(let j=0;j<3;j++)for(let i=0;i<5;i++)nut(tray,(i-2)*.076,.099+rand()*.02,(j-1)*.089,.039+rand()*.007,false);
  for(let i=0;i<5;i++)nut(tray,(i-2)*.061,.154,(rand()-.5)*.1,.041,false);
  for(const [i,x] of [[0,.236],[1,.24]]){
    const pack=group(stand,x,.869,-.222+i*.151,0,i*.078-.026);
    box(pack,i?stock:paper,.153,.205,.138,0,.103,0,.012);
    box(pack,paper,.14,.029,.144,0,.136,0,.006);
    box(pack,stock,.151,.069,.089,0,.221,-.007,.012,.235);
    box(pack,i?paper:stock,.155,.041,.072,0,.253,.008,.009,-.22)
  }
  const rack=group(stand,0,.865,.217);
  box(rack,steel,.665,.027,.188,0,.014,0,.007);
  for(const x of [-.304,.304]){
    rod(rack,brass,[x,.019,-.046],[x,.206,-.046],.011);
    dot(rack,brass,x,.208,-.046,.017)
  }
  rod(rack,brass,[-.309,.176,-.046],[.309,.176,-.046],.009);
  for(let j=-1;j<=1;j++){
    const cone=group(rack,j*.19,.027,0,.107,0,-j*.039);
    const m=j===0?stock:paper;
    m.side=THREE.DoubleSide;
    const pouch=new THREE.CylinderGeometry(.098,.012,.273,12,2,true);
    const points=pouch.attributes.position;
    for(let i=0;i<points.count;i++){
      if(points.getY(i)>0)points.setY(i,.136+Math.max(0,-points.getZ(i)/.098)**7*.081);
      else if(Math.abs(points.getY(i))<.01)points.setXYZ(i,points.getX(i)*1.76,.125,points.getZ(i)*1.76)
    }
    pouch.computeVertexNormals();
    add(cone,pouch,m,0,.137,0);
    cyl(cone,bark,.09,.09,.008,0,.27,0,12);
    turn(cone,brass,[[.057,.137],[.069,.137],[.069,.152],[.057,.152],[.057,.137]],0,0,0,14);
    for(let i=0;i<4;i++)nut(cone,.048*Math.sin(i*pi/2),.288,.048*Math.cos(i*pi/2),.039);
    nut(cone,0,.339,0,.04);
  }
  // A tinned scoop hung from a hook on the outside of the counter.
  const ladle=group(stand,.411,.773,.112,0,pi/2);
  rod(ladle,brass,[0,0,-.091],[0,0,.041],.012);
  dot(ladle,brass,0,0,.043,.022);
  cyl(ladle,wood,.024,.021,.205,0,-.089,0,12);
  for(const y of [-.161,-.026])cyl(ladle,brass,.024,.024,.028,0,y,0,12);
  cyl(ladle,nickel,.012,.012,.099,0,-.218,0,10);
  box(ladle,nickel,.148,.165,.023,0,-.33,-.014,.01);
  for(const s of [-1,1])box(ladle,nickel,.013,.163,.064,s*.071,-.327,.011,.006);
  box(ladle,nickel,.142,.019,.067,0,-.255,.011,.007);
  return finish();
}
