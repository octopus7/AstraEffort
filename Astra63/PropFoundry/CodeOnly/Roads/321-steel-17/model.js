import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-1, .44, .79];

export function createProp() {
  const root = new THREE.Group(), pieces = new Map();
  const mat = (name, color, metalness=.3, roughness=.63) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness});
  let atPortal=false;
  function add(m,g) {
    if(atPortal)g.rotateY(-Math.PI/2).translate(1.48,0,0);
    if(!pieces.has(m)) pieces.set(m,[]);
    pieces.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    for (const [m,geos] of pieces) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name; root.add(mesh);
    }
    return root;
  }
  function block(m,x,y,z,w,h,d,r=0,rz=0) {
    const g=r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    add(m,g.rotateZ(rz).translate(x,y,z));
  }
  function beam(m,x,y,u,v,z,h,d,r=0) {
    block(m,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),h,d,r,Math.atan2(v-y,u-x));
  }
  function plate(m,xy,z,t,b=.004) {
    const shape = new THREE.Shape(xy.map(([x,y])=>new THREE.Vector2(x,y)));
    const g = new THREE.ExtrudeGeometry(shape,{depth:t-2*b,bevelEnabled:b>0,
      bevelSegments:1,bevelThickness:b,bevelSize:b,steps:1});
    add(m,g.translate(0,0,z-t/2+b));
  }
  function pin(m,x,y,z,r,depth,s=1,axis='z',sides=8) {
    const g = new THREE.CylinderGeometry(.75*r,r,depth,sides);
    if(axis==='z') g.rotateX(Math.PI*.5*s);
    if(axis==='x') g.rotateZ(-Math.PI*.5*s);
    if(axis==='y' && s===-1) g.rotateX(Math.PI);
    add(m,g.translate(x,y,z));
  }
  const teal=mat('Petroleum green bridge enamel',0x29645e,.48,.53);
  const rim=mat('Sun worn flange edges',0x50877b,.48,.53);
  const recess=mat('Shaded ironwork',0x203f43,.53,.61);
  const sea=mat('Patinated splice plates',0x427e75,.52,.54);
  const rivet=mat('Forged round rivet heads',0x92ab96,.72,.46);
  const rust=mat('Red lead and mill scale',0x995336,.28,.78);
  const brown=mat('Oxidised steel',0x613e32,.55,.64);
  const iron=mat('Blackened iron',0x414748,.66,.54);
  const bright=mat('Burnished rolling surface',0xb2b4a8,.77,.33);
  const brass=mat('Oxidised bronze fittings',0xd29b53,.66,.48);
  const wood=[0x80503b,0x6f4632,0x925e41,0x986848,0x895a3e]
    .map((c,i)=>mat('Creosoted oak '+(1+i),c,.03,.86));
  // Track at z=0. Running faces 1.435 m apart, sleeper base y=0, railhead y=.20.
  function track(){
    for(let i=0;i<7;i++){
      const x=(i-3)*4/7;
      block(wood[(3*i+1)%5],x,.042,0,.228,.084,2.72,.009);
      for(const s of [-1,1]){
        block(brown,x,.088,s*.7525,.187,.016,.287,.003);
        for(const dz of [-.109,.109]){
          block(iron,x,.105,s*(.7525+dz),.076,.028,.073);
          pin(rivet,x,.124,s*(.7525+dz),.018,.016,1,'y',6);
        }
      }
    }
    for(const s of [-1,1]){
      const z=.7525*s;
      block(brown,0,.105,z,4,.018,.142);
      block(rust,0,.141,z,4,.054,.025);
      block(iron,0,.179,z,4,.03,.07);
      block(bright,0,.196,z,4,.008,.066,.003);
      block(brown,0,.095,.535*s,4,.02,.09);
      block(iron,0,.134,.535*s,4,.066,.025);
      block(rust,0,.17,.535*s,4,.022,.05,.004);
    }
  }
  // Four metre approach bay, through track along +X. Centre of the
  // masonry portal x=+1.48. Clear opening 3.1 m (3 m at the cornice).
  root.name='Canal Bridge | approach and lattice portal';
  track();
  const pale=mat('Dressed limestone',0xceba98,.03,.82);
  const buff=mat('Honey sandstone',0xb79a79,.05,.79);
  const ash=mat('Damp plinth granite',0x837a72,.05,.85);
  const lime=mat('Weathered lime pointing',0x9f8974,.03,.9);
  const cream=mat('Ivory warning paint',0xffdfa0,.17,.64);
  const brick=[0x9e4c37,0xa9583f,0x8b4636,0xad5b42,0x954734,0xba6044]
    .map((c,i)=>mat('Fired brick '+(1+i),c,.02,.88));

  for(let i=0;i<6;i++)
    block(teal,(i-2.5)*4/7,.031,0,.17,.062,3.36);
  for(const s of [-1,1]){
    const z=s*1.686;
    block(recess,-.2,.134,z,2.55,.267,.191);
    for(const y of [.04,.246]) block(teal,-.2,y,z,2.55,.056,.27,.007);
    for(const u of [.69,1.27]) block(iron,0,.018,s*u,4,.036,.13);
    for(let i=0;i<3;i++){
      const u=s*(1.029+i*.172);
      block(wood[[2,0,3][i]],0,.124,u,4,.08,.162,.008);
      for(const x of [-1.714,-.57,.57,1.714])
        pin(iron,x,.168,u,.014,.01,1,'y',6);
    }

    // Anchor block at the foot, flange web and tension rods.
    block(ash,-1.695,.261,s*1.76,.55,.522,.53,.016);
    block(iron,-1.966,.283,s*1.76,.028,.332,.30,.006);
    for(const dz of [-.1,.1]) for(const dy of [.185,.375])
      pin(rivet,-1.989,dy,s*1.76+dz,.022,.022,-1,'x');
    block(buff,-1.725,.546,s*1.76,.54,.081,.551,.012);
    block(teal,-1.72,.603,s*1.76,.523,.069,.503,.011);
    const axis=s*1.819;
    beam(teal,-1.749,.58,1.139,3.89,axis,.232,.146);
    for(const a of [-1,1]){
      beam(a===1?rim:teal,-1.749-a*.083,.58+a*.073,1.139-a*.083,3.89+a*.073,axis,.04,.248,.006);
      beam(sea,-1.749,.58,1.139,3.89,axis+a*.073,.078,.016);
    }
    for(let i=0;i<3;i++){
      const x=-.89+i*.792,top=.58+(x+1.749)*1.146;
      block(recess,x,(.261+top)/2,axis,.107,top-.261,.106);
      for(const a of [-1,1]) block(teal,x+.045*a,(.261+top)/2,axis,.023,top-.261,.145);
      block(teal,x,.369,axis,.187,.299,.204,.007);
      block(iron,x,.267,s*1.742,.21,.069,.427,.006);
      if(i<2) beam(sea,x,top-.062,x+.79,.38,axis,.066,.077,.005);
      for(const k of [-1,1]){
        plate(sea,[[x-.148,top+.009],[x+.123,top+.323],[x+.13,top-.139],[x-.132,top-.288]],axis+k*.13,.028);
        for(const [dx,dy] of [[-.073,-.033],[.057,.13],[.008,-.113]])
          pin(rivet,x+dx,top+dy,axis+k*.152,.029,.027,k);
      }
    }
    // Low handrail above the service walk.
    block(brass,-.179,1.098,s*1.602,2.559,.054,.056,.008);
    for(const x of [-1.4,-.209,1.001]){
      block(teal,x,.695,s*1.602,.052,.845,.054,.007);
      block(teal,x,.308,s*1.602,.116,.098,.11);
    }
    // Broad post shoe carries the upper end of the diagonal.
    for(const [x,y] of [[-1.69,.667],[1.001,3.739]]){
      block(recess,x,y,axis,.23,.32,.294,.017);
      for(const a of [-1,1])
        for(const dx of [-.062,.062])
          for(const dy of [-.09,.09])
            pin(rivet,x+dx,y+dy,axis+.151*a,.027,.026,a);
    }

    const x=1.48,u=1.94*s;
    const slab=(m,y,h,b,r=.014)=>block(m,x,y+h*.5,u,b,h,b,r);
    slab(ash,0,.225,1.024);
    for(let i=0;i<3;i++)slab(i===2?pale:buff,.225+i*.208,.205,.897);
    slab(ash,.847,.076,.9,.01);
    slab(pale,.923,.149,.97);
    slab(lime,1.072,3.202,.742,0);
    for(let i=0;i<23;i++) {
      const y=1.072+(i+.5)*.1392;
      if([7,8,17].includes(i)){
        slab(i===8?buff:pale,y-.07,.139,.806,.008);
        continue;
      }
      // Alternate stretcher and header bonds on both arrises.
      let m=0;
      for(const k of [-1,1]){
        for(const j of [-1,1]){
          const length=i%2?.185:.379;
          block(brick[(i*7+m++*5+3)%6],x+j*(length+.008)*.5,y,u+.365*k,length,.125,.043);
          block(brick[(i*5+m++*7)%6],x+.365*k,y,u+j*(.573-length)*.5,
            .043,.125,.567-length);
        }
        if(i%2) for(const j of [-1,1])
          block(brick[(i*5+(j+1)*2)%6],x+j*.294,y,u+.365*k,.184,.125,.043);
        else for(const j of [-1,1])
          block(brick[(i*5+(k+1)*2)%6],x+.365*k,y,u+j*.266,.043,.125,.155);
      }
    }
    slab(buff,4.273,.159,.843);
    slab(pale,4.432,.112,.916);
    slab(ash,4.544,.06,.937,.008);
    slab(teal,4.604,.368,.828);
    for(const k of [-1,1]){
      block(sea,x+k*.423,4.795,u,.067,.284,.682,.016);
      block(teal,x+k*.446,4.795,u,.032,.191,.576,.007);
      for(const end of [-1,1]) pin(brass,x+k*.478,4.795,u+end*.231,.044,.042,k,'x',8);
    }
    slab(pale,4.972,.139,.956);
    slab(buff,5.111,.106,.887);
    slab(iron,5.217,.062,.928,.009);
    add(teal,new THREE.CylinderGeometry(.211,.661,.235,4)
        .rotateY(Math.PI/4).translate(x,5.394,u));
    slab(rim,5.511,.063,.323,.006);
    slab(iron,5.574,.091,.204,.011);
    add(brass,new THREE.SphereGeometry(.122,12,8).translate(x,5.731,u));
  }
  // Transverse built-up lintel, seen from either end. Portal plane is ZY.
  atPortal=true;
  const lower=x=>4.321-.069*x*x-.079*x**4;
  const span=1.566;
  const arch=[[-span,4.522],[span,4.522]];
  for(let i=0;i<=20;i++){
    const x=span*(1-i*.1);
    arch.push([x,lower(x)]);
  }
  plate(teal,arch,0,.167,.003);
  for(let i=0;i<20;i++){
    const x=span*(1-i*.1),u=x-.1*span;
    beam(rim,x,lower(x),u,lower(u),0,.052,.336);
  }
  block(sea,0,4.525,0,3.222,.086,.349,.009);
  block(teal,0,4.996,0,3.23,.089,.347,.008);
  block(rim,0,5.045,0,3.221,.029,.364,.005);
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.519;
    beam(teal,x-.26,4.543,x+.26,4.982,-.044,.063,.089);
    beam(sea,x+.26,4.543,x-.26,4.982,.044,.063,.089);
    for(const a of [-1,1])pin(brass,x,4.763,a*.098,.033,.035,a);
  }
  for(const k of [-1,1]){
    for(let i=0;i<17;i++){
      const x=(i-8)*.176;
      pin(rivet,x,lower(x)+.082,k*.095,.026,.027,k);
    }
    beam(cream,-1.427,4.454,1.427,4.454,k*.085,.03,.01);
    const disk=(m,r,t,d)=>add(m,new THREE.CylinderGeometry(r,r,t,20)
      .rotateX(Math.PI/2).translate(0,4.692,k*d));
    disk(recess,.299,.034,.195);
    disk(brass,.263,.034,.22);
    disk(teal,.221,.042,.247);
    disk(brass,.128,.043,.278);
    disk(rim,.073,.026,.302);
    for(let j=0;j<8;j++){
      const a=j*Math.PI*.25;
      pin(rivet,.181*Math.cos(a),4.692+.181*Math.sin(a),k*.272,.018,.02,k);
    }
    for(const s of [-1,1]){
      // Cast knee pad at each springing.
      plate(sea,[[s*1.155,4.388],[s*1.543,4.388],[s*1.543,3.83],[s*1.411,3.88]],k*.093,.046);
      for(const [x,y] of [[1.447,4.001],[1.449,4.288],[1.292,4.284]])
        pin(rivet,x*s,y,k*.123,.034,.033,k);
    }
  }
  return finish();
}
