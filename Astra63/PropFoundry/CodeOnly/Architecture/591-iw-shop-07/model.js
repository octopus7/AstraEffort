import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m shop bay, flush at ±2 m along X. Threshold y=0, header clear at
// 2.36 m and top at 2.58 m. The street faces +Z. Folding clear width 2.44 m.
const jamb=1.808, arm=.737, centre=1.21;
export const view=[.36,.25,1];

// The rivets run in vertical slots. Keep the distance between the three
// holes in each link invariant when the two leaves gather at their jambs.
export function setState(root,active) {
  const pitch=active?.103:(jamb-.077)/5;
  const rise=Math.sqrt(arm*arm-pitch*pitch);
  for(const section of root.children){
    const {side,u,v,slope,bolt}=section.userData;
    if(bolt) section.position.x=active?-jamb+5*pitch-.056:0;
    if(!side) continue;
    section.position.x=side*(jamb-u*pitch);
    section.position.y=v===undefined?0:centre+(v-1.5)*rise;
    if(slope) section.rotation.z=slope*Math.atan2(rise,pitch);
  }
}

export function createProp() {
  const root=new THREE.Group(), parts=new Map();
  const pi=Math.PI;
  function finish(name,color,roughness=.6,metalness=.0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function put(mat,g,x=0,y=0,z=0,roll=0) {
    if(roll) g.rotateZ(roll);
    g.translate(x,y,z);
    if(!parts.has(mat)) parts.set(mat,[]);
    parts.get(mat).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,l,h,d,b=0,roll=0) {
    const g=b?new RoundedBoxGeometry(l,h,d,1,b):new THREE.BoxGeometry(l,h,d);
    put(m,g,x,y,z,roll);
  }
  function pin(mat,x,y,z,r,t,n=12) {
    put(mat,new THREE.CylinderGeometry(r,r,t,n).rotateX(pi/2),x,y,z);
  }
  function outline(mat,pts,z,d,b=0) {
    const p=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
    put(mat,new THREE.ExtrudeGeometry(p,{depth:d-b*2,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1}),0,0,z-d/2+b);
  }
  function pack(name) {
    const group=new THREE.Group();
    group.name=name;
    for (const [m,geos] of parts) {
      const mesh=new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name;
      group.add(mesh);
    }
    parts.clear();
    return group;
  }
  root.name='Double retractable shop gate';
  const teal=finish('Deep teal ironwork','#255052',.43,.44),
    rim=finish('Weathered enamel edges','#46766e',.47,.34),
    shadow=finish('Oiled channel interiors','#203439',.53,.51),
    blue=finish('Blued wrought iron','#506571',.41,.56),
    steel=finish('Brushed slider edges','#82939a',.31,.66),
    russet=finish('Red oxide primed steel','#8d4933',.52,.36),
    bronze=finish('Oxidized bronze','#9c6439',.4,.57),
    brass=finish('Worn brass','#d19b50',.33,.69),
    polished=finish('Polished grips','#f5c56c',.27,.73),
    black=finish('Dark cast steel','#273238',.42,.61);
  function axle(m,x,y,z,r,h,n=12) {
    put(m,new THREE.CylinderGeometry(r,r,h,n),x,y,z);
  }
  function barrel(m,x,y,z,r,w,n=12) {
    put(m,new THREE.CylinderGeometry(r,r,w,n).rotateZ(pi/2),x,y,z);
  }
  function hardware(x,y,z,side=1) {
    pin(black,x,y,z,.028,.009,10);
    pin(brass,x,y,z+side*.009,.018,.017,6);
  }
  // Continuous rolled sill and two facing lips on the overhead trolley race.
  box(blue,0,.014,0,4,.028,.241,.006);
  box(shadow,0,.033,0,4,.024,.182,.004);
  box(teal,0,2.506,0,4,.134,.21,.011);
  box(black,0,2.409,0,3.97,.067,.149);
  box(rim,0,2.559,0,4,.042,.266,.008);
  for(const face of [-1,1]) {
    box(steel,0,.041,face*.083,4,.044,.026,.005);
    box(teal,0,2.375,face*.093,3.989,.037,.046,.005);
    box(steel,0,2.392,face*.098,3.979,.01,.04);
    box(russet,0,2.485,face*.107,3.911,.064,.017);
    box(brass,0,2.527,face*.107,3.963,.009,.018);
    box(bronze,0,2.449,face*.107,3.951,.01,.016);
    for(let i=-5;i<=5;i++) hardware(i*.355,2.487,face*.119,face);
  }
  for(const k of [-1,1]) {
    const x=k*1.926;
    box(teal,x,1.218,0,.143,2.354,.185,.008);
    box(shadow,k*1.847,1.188,0,.035,2.27,.141);
    for(const f of [-1,1]) {
      box(rim,k*1.964,1.226,.095*f,.028,2.36,.018);
      box(shadow,k*1.909,1.218,.092*f,.055,2.316,.018);
      for(const y of [.338,1.215,2.09]) {
        box(blue,x,y,.109*f,.126,.126,.03,.007);
        hardware(x,y,.126*f,f);
      }
    }
    for(const y of [.116,2.37]){
      box(blue,k*1.911,y,0,.178,.152,.24,.008);
      for(const f of [-1,1]) hardware(k*1.909,y,.127*f,f);
    }
  }
  root.add(pack('Fixed channel frame'));

  function mount(template,side,u,v,slope) {
    const group=template.clone();
    group.userData={side,u,v,slope};
    root.add(group);
  }
  // Each sliding post hangs from a pair of grooved steel rollers.
  for(const meeting of [false,true]) {
    const width=meeting?.128:.047;
    box(meeting?teal:blue,0,1.207,0,width,2.272,.039,.006);
    box(shadow,0,1.207,.021,width*.41,2.16,.008);
    box(shadow,0,1.207,-.021,width*.41,2.16,.008);
    box(blue,0,2.358,0,.035,.072,.047);
    for(const f of [-1,1]) {
      box(meeting?rim:steel,f*(width/2-.006),1.207,.018,.009,2.248,.012);
      pin(steel,0,2.409,.049*f,.039,.032);
      pin(bronze,0,2.409,.085*f,.019,.034,8);
    }
    for(const y of [.093,2.323]) {
      box(teal,0,y,0,meeting?.135:.074,.068,.101);
      box(brass,0,y,.054,meeting?.124:.063,.013,.008);
    }
    if(meeting) {
      // One continuous stile with two guard cheeks enclosing the ends of the links.
      for(const f of [-1,1]) {
        box(teal,0,1.206,f*.106,.125,2.311,.042,.009);
        box(black,0,1.204,f*.13,.089,2.21,.013);
        box(russet,0,1.206,f*.138,.062,2.193,.011);
        for(const k of [-1,1])
          box(bronze,k*.045,1.206,f*.138,.009,2.236,.009);
        for(const y of [.169,.49,1.797,2.242]) hardware(0,y,f*.146,f);
        box(teal,0,1.36,f*.151,.124,.46,.036,.008);
        for(const y of [1.212,1.512]) {
          pin(bronze,0,y,f*.178,.044,.03);
          pin(brass,0,y,f*.212,.025,.073);
          pin(polished,0,y,f*.242,.028,.021,10);
        }
        axle(polished,0,1.362,f*.247,.019,.306);
        for(const y of [1.247,1.477]) axle(bronze,0,y,f*.247,.023,.016);
      }
      box(teal,0,.954,.157,.132,.257,.036,.008);
      box(bronze,0,.968,.177,.105,.194,.024,.008);
      for(const y of [.893,1.043])pin(polished,0,y,.19,.012,.011,8);
      barrel(brass,0,.963,.206,.039,.097,16);
    }
    const post=pack(meeting?'Closing stile and pull':'Slotted iron upright');
    for (const side of [-1,1]) {
      if(meeting)mount(post,side,5);
      else for(let i=0;i<5;i++)mount(post,side,i);
    }
  }
  // Twin planes of iron strip pass on opposite sides of each vertical slot.
  for(const sign of [-1,1]) {
    const z=.046*sign;
    const x=arm*.5;
    outline(sign>0?rim:blue,[[-x-.019,-.011],[-x-.009,-.02],[x+.009,-.02],[x+.019,-.011],
      [x+.019,.011],[x+.009,.02],[-x-.009,.02],[-x-.019,.011]],z,.022,.003);
    box(sign>0?teal:steel,0,-.012,z+sign*.011,arm-.062,.007,.004);
    const blade=pack(sign>0?'Front link':'Rear link');
    for(const k of [-1,1]) for(let i=0;i<5;i++) for(let j=0;j<3;j++)
      mount(blade,k,i+.5,j+.5,sign);
  }
  function pins(sliding) {
    pin(sliding?blue:bronze,0,0,0,.017,.146,6);
    for(const k of [-1,1]) {
      pin(sliding?blue:bronze,0,0,k*.063,sliding?.035:.029,.015,8);
      pin(sliding?steel:brass,0,0,k*.075,sliding?.022:.02,.013,6);
    }
  }
  pins(true);
  const shoe=pack('Sliding joint');
  pins(false);
  const crossing=pack('Cross pivot');
  for(const k of [-1,1]) {
    for(let i=0;i<=5;i++) for(let j=0;j<4;j++) mount(shoe,k,i,j);
    for(let i=0;i<5;i++) for(let j=0;j<3;j++) mount(crossing,k,i+.5,j+.5);
  }
  barrel(steel,0,.963,.206,.024,.245);
  barrel(polished,-.091,.963,.206,.032,.026);
  pin(brass,-.091,.963,.237,.014,.069);
  pin(polished,-.091,.963,.27,.021,.02);
  const bolt=pack('Sliding brass latch');
  bolt.userData.bolt=true;
  root.add(bolt);
  setState(root,false);
  return root;
}
