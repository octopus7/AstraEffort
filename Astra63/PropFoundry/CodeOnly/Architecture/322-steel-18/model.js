import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.86,.59,1];

// Warehouse stair module, 4 m run along X, overall width 1.5 m.
// 16 rises of 187.5 mm to 3 m, with a 250 mm going. The rail crown
// follows the line 1.1 m above the nosings. Top connection at X=+2.
export function createProp() {
  const stair = new THREE.Group();
  stair.name = 'Warehouse stair | folded treads and riveted channels';
  const parts=new Map();
  const surface=(name,color,metalness,roughness)=>{
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness});
    parts.set(m,[]);
    return m;
  };
  const oxide=surface('Aged red oxide steel',0x954735,.45,.53);
  const edge=surface('Chalked vermilion flange paint',0xbf6943,.39,.49);
  const patch=surface('Patinated red lead cover plates',0x803b31,.42,.55);
  const iron=surface('Charcoal iron castings',0x36464c,.64,.46);
  const blue=surface('Rolled steel plates',0x617883,.65,.44);
  const steel=surface('Zinc coating on tread noses',0x95a6ab,.6,.39);
  const polish=surface('Bright friction strips',0xc2c7bd,.7,.32);
  const rail=surface('Bottle green handrail paint',0x225655,.41,.38);
  const joint=surface('Green cast fittings',0x38736c,.45,.42);
  const gold=surface('Dull brass pin heads',0xd8a763,.67,.36);
  const bronze=surface('Weathered bronze couplers',0xad703d,.66,.43);
  const vec=(...a)=>new THREE.Vector3(...a);
  const yAxis=vec(0,1,0), pitch=x=>.75*(x+2);
  function add(m,g,x=0,y=0,z=0) {
    g.translate(x,y,z);
    g.deleteAttribute('uv');
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=0){
    add(m,r ? new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function bar(m,a,b,r,n=12,end=r) {
    const d=b.clone().sub(a),p=a.clone().lerp(b,.5);
    const g=new THREE.CylinderGeometry(end,r,d.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(yAxis,d.normalize()));
    add(m,g,p.x,p.y,p.z);
  }
  // Cut channel stock on vertical and horizontal planes so the bottom shoe
  // and landing angle sit flush at either end of the run.
  function plate(m,z,d,outline) {
    const shape=new THREE.Shape(outline.map(coords=>new THREE.Vector2(...coords)));
    const geo = new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});
    add(m,geo,0,0,z-d/2);
  }
  function rivet(m,x,y,z,s,r=.016) {
    bar(m,vec(x,y,z),vec(x,y,z+.013*s),r,6,r*.87);
  }
  // One perforated blank, cold bent at the front edge. The slots remain
  // open all the way through so the underside reads correctly.
  const blank=new THREE.Shape();
  blank.moveTo(.01,-.665);blank.lineTo(.247,-.665);blank.lineTo(.247,.665);blank.lineTo(.01,.665);blank.closePath();
  for(let i=0;i<11;i++) {
    const c=(i-5)*.112;
    const hole=new THREE.Path();
    hole.moveTo(.088,c-.031);hole.lineTo(.066,c-.012);
    hole.lineTo(.066,c+.012);hole.lineTo(.088,c+.031);
    hole.lineTo(.194,c+.031);hole.lineTo(.216,c+.012);
    hole.lineTo(.216,c-.012);hole.lineTo(.194,c-.031);hole.closePath();
    blank.holes.push(hole);
  }
  const tread=new THREE.ExtrudeGeometry(blank,{depth:.024,bevelEnabled:false}).rotateX(-Math.PI/2);
  for(let i=0;i<16;i++) {
    const x=-2+.25*i, y=(i+1)*.1875;
    add(i%5===1?steel:blue,tread.clone(),x,y-.024,0);
    box(iron,x+.04,y-.053,0,.055,.068,1.354);
    box(iron,x+.224,y-.041,0,.024,.038,1.35);
    box(i===0||i===15?bronze:steel,x+.018,y-.025,0,.036,.053,1.322,.008);
    box(polish,x+.021,y+.001,0,.023,.004,1.308);
    box(iron,x+.047,y+.001,0,.011,.004,1.275);
    for(const s of [-1,1]){
      box(iron,x+.133,y-.038,.613*s,.226,.028,.082);
      for(const k of [.054,.2]){
        const a=x+k, h=y-.048;
        rivet(i%4===3?gold:bronze,a,h,s*.703,s,.018);
      }
    }
  }
  for(const s of [-1,1]) {
    const z=.683*s;
    plate(oxide,z,.042,[[-2,.018],[-2,.212],[1.74,3.017],[2,3.017],[2,2.833],[-1.755,.018]]);
    plate(edge,z,.124,[[-2,.181],[-2,.223],[1.732,3.022],[2,3.022],[2,2.98],[1.732,2.98]]);
    plate(patch,z,.124,[[-1.823,.041],[-1.76,.041],[2,2.861],[2,2.813]]);
    plate(edge,z,.126,[[-1.827,.028],[-1.786,.028],[2,2.8675],[2,2.837]]);
    // Wear stripe immediately under the rolled lip.
    plate(patch,z+s*.021,.008,[[-2,.148],[-2,.167],[1.777,3],[1.802,3]]);
    box(iron,-1.773,.024,s*.642,.454,.048,.215,.009);
    box(oxide,-1.773,.054,s*.68,.413,.026,.12,.005);
    for(const x of [-1.924,-1.641]){
      bar(bronze,vec(x,.042,s*.572),vec(x,.058,s*.572),.035,10);
      bar(polish,vec(x,.058,s*.572),vec(x,.081,s*.572),.023,6,.021);
    }
    box(iron,1.974,2.899,s*.645,.052,.202,.207,.006);
    for(const y of [2.847,2.947])bar(gold,vec(1.949,y,s*.588),vec(1.926,y,s*.588),.022,6);
    // Serviceable fishplates around the centre joint.
    const splice=[[-.282,-.27],[-.24,-.306],[.25,.061],[.282,.107],[.282,.299],[.244,.33],[-.244,-.036],[-.282,-.084]];
    plate(patch,s*.713,.024,splice.map(([x,y])=>[x,y+1.5]));
    for(const x of [-.222,-.141,.141,.222]){
      for(const h of [-.066,.111]) rivet(gold,x,pitch(x)+h,s*.725,s,.017);
    }
    // Tubular handrail with eased bends and true tangent connections.
    const low=-1.873, high=1.878, crown=x=>pitch(x)+1.248;
    const p=(x,h)=>vec(x,h,z);
    const tube=(a,b,c,m,r)=>{
      const curve=new THREE.QuadraticBezierCurve3(a,b,c);
      add(m,new THREE.TubeGeometry(curve,11,r,12,false));
    };
    const first=p(low+.132,crown(low+.132));
    const last=p(1.655,crown(1.655));
    const bottom=p(low,crown(low)-.154), top=p(high,3.889);
    tube(bottom,p(low,crown(low)),first,joint,.034);
    bar(rail,first,last,.034,14);
    tube(last,p(1.758,4.061),p(1.788,4.061),joint,.034);
    tube(p(1.788,4.061),p(high,4.061),top,joint,.034);
    const span=(x,h)=>p(x,pitch(x)+h);
    bar(rail,span(low,.731),span(high,.731),.021,10);
    for(const x of [low,-1,0,1,high]){
      const foot=pitch(x), end=x===low||x===high;
      const cap=x===low?bottom.y:x===high?top.y:crown(x);
      const post=(m,h1,h2,r,r2=r)=>bar(m,p(x,h1),p(x,h2),r,12,r2);
      const base=x===high?2.995:foot+.211;
      box(rail,x,base+.038,z,.133,.111,.118,.014);
      rivet(gold,x,base+.036,z+s*.054,s,.024);
      post(joint,base+.073,base+.147,.052,.036);
      post(bronze,base+.133,base+.163,.043);
      post(rail,base+.16,cap,.032,end?.034:.027);
      post(joint,foot+.689,foot+.773,.039);
      post(bronze,foot+.69,foot+.702,.041);
      post(bronze,foot+.76,foot+.772,.041);
      if(end) {
        post(bronze,cap-.052,cap+.005,.04);
      } else {
        post(joint,cap-.097,cap,.03,.042);
        bar(joint,span(x-.062,1.248),span(x+.062,1.248),.042);
        for(const u of [-1,1]){
          bar(bronze,span(x+u*.045,1.248),span(x+u*.068,1.248),.043);
        }
        rivet(gold,x,cap,z+s*.036,s,.014);
      }
    }
    // Fitted bands over the weld-free handrail joints at each bend.
    for(const x of [-1.71,1.625]){
      bar(bronze,span(x-.026,1.248),span(x+.026,1.248),.04);
    }
  }
  for(const [material,items] of parts) {
    const mesh=new THREE.Mesh(mergeGeometries(items),material);
    mesh.name=material.name;
    stair.add(mesh);
  }
  return stair;
}
