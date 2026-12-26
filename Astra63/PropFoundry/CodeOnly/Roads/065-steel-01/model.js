import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.61, 0.615, 1];

export function createProp() {
  const root = new THREE.Group(), pieces = new Map();
  const mat = (name, color, metalness=.3, roughness=.63) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness});
  function add(m,g) {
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
  // Single 4 m bay. Chain on X at x=+/-2, two bowstring sides on z=+/-1.68.
  root.name='Harbour crossing | riveted pony truss';
  track();

  // Transverse floor girders, stringers let into the heavy oak sleepers.
  for(let i=0;i<6;i++){
    const x=(i-2.5)*4/7;
    block(recess,x,.032,0,.107,.064,3.38);
    block(teal,x,.075,0,.154,.025,3.38,.005);
  }
  for(const side of [-1,1]){
    for (const z of [.68,1.27]) block(iron,0,.018,side*z,4,.036,.135);
    for (let i=0;i<3;i++){
      const z=side*(1.03+i*.174);
      block(wood[[3,0,2][i]],0,.124,z,4,.08,.164,.008);
      for(const x of [-1.715,-.57,.57,1.715]) pin(iron,x,.166,z,.014,.008,1,'y',6);
    }
    // Flush ends remain open for splicing neighbouring bays.
    const z=1.68*side;
    block(recess,0,.198,z,4,.332,.159);
    block(teal,0,.198,z,4,.27,.177);
    block(teal,0,.033,z,4,.066,.298,.008);
    block(rim,0,.363,z,4,.048,.279,.007);
    block(teal,0,.326,z,4,.03,.248);
    function girder(x,y,u,v,h,w,main=false) {
      const length=Math.hypot(u-x,v-y);
      const dx=-(v-y)/length,dy=(u-x)/length;
      beam(main?teal:sea,x,y,u,v,z,h,w*.47);
      for(const a of [-1,1]){
        const p=a*(h/2-.012);
        beam(a===1&&main?rim:teal,x+dx*p,y+dy*p,u+dx*p,v+dy*p,z,.033,w,.005);
      }
    }
    girder(0,.32,0,1.835,.103,.14);
    block(sea,0,1.922,z,.18,.029,.235,.006);
    for(const k of [-1,1]) {
      const x=k*1.878, b=k*.932;
      girder(x,.288,x,.647,.164,.196);
      girder(b,.32,b,1.641,.14,.175);
      girder(k*.024,.274,b,1.641,.134,.159);
      girder(x,.628,b,1.641,.196,.215,true);
      girder(b,1.641,0,1.826,.196,.215,true);
      // Short saddle straps at the breaks in the compression chord.
      block(sea,b+k*.048,1.727,z,.201,.041,.235,.006,-k*.5);
      for (const a of [-1,1]){
        pin(rivet,b+k*.048,1.754,z+a*.067,.017,.019,1,'y');
        pin(rivet,k*.042,1.94,z+a*.067,.017,.016,1,'y');
      }

      // Back-to-back knee angles bearing the deck at the foot of each panel.
      for(const x0 of [x,b]){
        block(teal,x0,.2,z,.229,.261,.254);
        for(const a of [-1,1])
          block(rim,x0+.097*a,.195,z,.021,.262,.283);
      }
      for(const a of [-1,1]) {
        // Narrow oxidised line on the built-up flanges.
        beam(rust,x,.628,b,1.641,z+a*.051,.022,.006);
        beam(rust,b,1.641,0,1.826,z+a*.051,.022,.006);
      }

      // Tied saddle and keeper at each seat.
      block(recess,x,.084,z,.234,.162,.384,.012);
      block(iron,x,.051,z,.238,.05,.441,.007);
      block(brass,x,.098,z,.201,.027,.401,.005);
    }

    // Pressed three-way gussets sandwich each joint. Proud rivets on both faces.
    for(const a of [-1,1]){
      function splice(x,y,sign,profile,bolts,depth=.121){
        const zz=z+a*depth;
        plate(sea,profile.map(([dx,dy])=>[x+sign*dx,y+dy]),zz,.033,.006);
        for(const [dx,dy] of bolts)
          pin(rivet,x+sign*dx,y+dy,zz+a*.024,.027,.026,a);
      }
      splice(0,.31,1,[[-.24,-.196],[.24,-.196],[.24,.065],[.171,.237],[-.171,.237],[-.24,.065]],
        [[-.17,-.12],[0,-.12],[.17,-.12],[-.17,.014],[.17,.014],[-.104,.162],[0,.162],[.104,.162]],.154);
      splice(0,1.826,1,[[-.218,.054],[0,.101],[.218,.054],[.218,-.116],[.098,-.2],[-.098,-.2],[-.218,-.116]],
        [[-.15,0],[0,.019],[.15,0],[-.15,-.073],[.15,-.073],[0,-.127]]);
      for(const k of [-1,1]){
        splice(.932*k,1.641,k,[[-.266,.132],[.031,.088],[.238,-.127],[.123,-.255],[-.143,-.255],[-.256,-.114]],
          [[-.185,.05],[-.067,.027],[.033,.005],[.143,-.113],[-.18,-.046],[-.094,-.169],[.031,-.169]]);
        splice(.932*k,.31,k,[[-.183,-.198],[.183,-.198],[.183,.052],[.102,.219],[-.102,.219],[-.183,.052]],
          [[-.121,-.122],[.121,-.122],[-.121,0],[.121,0],[-.044,.144],[.044,.144]],.154);
        splice(1.878*k,.548,k,[[-.298,-.321],[.113,-.321],[.113,.078],[-.076,.259],[-.236,.123],[-.298,-.077]],
          [[-.229,-.237],[-.087,-.237],[.036,-.237],[-.21,-.107],[.036,-.108],[-.14,.028],[.036,.027],[-.084,.15]],.155);
        for(const h of [.108,.279]){
          for(const xx of [.335,.489,.644,1.211,1.351,1.492])
            pin(rivet,k*xx,h,z+a*.096,.02,.019,a);
        }
        // Catch lights on the hand-peened edge fasteners.
        for(const t of [.27,.44,.61,.78]){
          pin(rivet,k*(.932*t),1.826-.185*t,z+a*.058,.021,.019,a);
          pin(rivet,k*(1.878-.946*t),.628+1.013*t,z+a*.058,.021,.019,a);
        }
      }
    }
    // Narrow lead-oxide streaks under the exposed joints.
    for (const x of [-1.55,-.79,.73,1.21,1.49]){
      const y=x<0?.29:.26;
      plate(rust,[[x-.022,y],[x+.012,y-.017],[x-.009,.107]],z+side*.089,.003,0);
    }
  }
  return finish();
}
