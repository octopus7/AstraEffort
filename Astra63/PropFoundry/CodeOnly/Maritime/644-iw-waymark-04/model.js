import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.295,.162,1];

const datum=.25;
const carriageName='Float and reading index';

export function setState(root,active) {
  // The carriage runs on a vertical brass guide. Its centre marks the waterline.
  const float=root.getObjectByName(carriageName);
  float.position.y=datum+(active?1.80:.80);
  float.updateMatrixWorld(true);
}

export function createProp() {
  const result=new THREE.Group();
  result.name='River stage staff';
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const material=(name,color,metalness=.4,roughness=.48)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const ink=material('Midnight blue enamel marks',0x162f40,.17,.6);
  const ox=material('Red oxide flood marks',0xad3623,.25,.51);
  const floatRed=material('Vermilion painted copper float',0xc9452a,.42,.37);
  const porcelain=material('Warm white vitreous scale',0xebe3c7,.14,.43);
  const white=material('Ivory float stripe',0xf5e4bc,.26,.41);
  const green=material('Deep teal enamel frame',0x1f5253,.34,.52);
  const rim=material('Light worn arrises',0x40716d,.45,.46);
  const iron=material('Cast iron pile shoe',0x33434a,.58,.51);
  const black=material('Blackened iron recesses',0x222f32,.51,.63);
  const bronze=material('Aged gunmetal bronze',0x946139,.59,.48);
  const brass=material('Burnished marine brass',0xd49f54,.71,.34);
  const copper=material('Patinated sheet copper',0x43867c,.49,.45);
  const timber=material('Waterproofed oak pile',0x835333,.025,.82);
  const heart=material('Honey oak boards',0xa66b45,.03,.83);
  const dark=material('Darkened end grain',0x5b4332,.02,.84);
  const wet=material('Green water stain',0x45574c,.11,.81);
  const fixed=new THREE.Group(),moving=new THREE.Group();
  const up=v(0,1,0);
  function add(g,m,geo,x,y,z) {
    const obj=new THREE.Mesh(geo,m);
    obj.position.set(x,y,z);g.add(obj);return obj;
  }
  function box(g,m,w,h,d,x,y,z,r=.003){
    const geo=r?new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.43,h*.43,d*.43)):new THREE.BoxGeometry(w,h,d);
    return add(g,m,geo,x,y,z);
  }
  function rod(g,m,p,q,r,n=14,r2=r) {
    const a=v(...p),b=v(...q),pos=a.clone().lerp(b,.5);
    const part=add(g,m,new THREE.CylinderGeometry(r2,r,a.distanceTo(b),n),...pos.toArray());
    part.quaternion.setFromUnitVectors(up,b.sub(a).normalize());
    return part;
  }
  function lathe(g,m,x,y,z,profile,n=28) {
    const geo=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    return add(g,m,geo,x,y,z);
  }
  function polygon(g,m,points,x,y,z,holes=[],depth=0) {
    const make=pts=>pts.map(([a,b])=>new THREE.Vector2(a,b));
    const shape=new THREE.Shape(make(points));
    for(const hole of holes) shape.holes.push(new THREE.Path(make(hole)));
    const geo=depth?new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}):new THREE.ShapeGeometry(shape);
    geo.computeBoundingBox();
    const bound=geo.boundingBox,size=bound.getSize(v()),pos=geo.attributes.position;
    const norm=geo.attributes.normal,uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const u=(pos.getX(i)-bound.min.x)/size.x,t=(pos.getY(i)-bound.min.y)/size.y;
      if(!depth||Math.abs(norm.getZ(i))>.5) uv.setXY(i,u,t);
      else uv.setXY(i,Math.abs(norm.getX(i))>.5?t:u,pos.getZ(i)/depth);
    }
    return add(g,m,geo,x,y,z);
  }
  function fastener(x,y,z,s,r=.011,m=brass) {
    rod(fixed,black,[x,y,z-.001*s],[x,y,z+.004*s],r*1.35,10);
    rod(fixed,m,[x,y,z+.004*s],[x,y,z+.012*s],r,6,r*.85);
  }

  // The timber is protected by an iron toe and clamp bands returned at the back.
  box(fixed,timber,.302,2.413,.207,0,1.2065,-.006,.018);
  for(const s of [-1,1]){
    box(fixed,s<0?heart:timber,.135,2.242,.034,s*.069,1.22,-.115,.007);
    box(fixed,dark,.015,2.211,.037,s*.129,1.224,-.116);
    box(fixed,green,.047,2.327,.2,s*.14,1.221,.004,.009);
    box(fixed,rim,.019,2.245,.042,s*.158,1.235,.061,.005);
  }
  for(let i=0;i<43;i++){
    const a=i*17.543,x=.112*Math.sin(a*.847),h=.041+.339*Math.sin(a*2.2)**2;
    const y=.192+(2.15-h)*Math.sin(a*.251)**2;
    const shape=polygon(fixed,i%3===0?heart:dark,[[-.002,0],[.003,h*.38],[.001,h]],x,y,-.1323);
    shape.rotation.y=Math.PI;
  }
  for(const y of [.165,1.238,2.32]) {
    box(fixed,iron,.342,.074,.253,0,y,-.014,.009);
    box(fixed,black,.318,.041,.034,0,y,-.139);
    for(const s of [-1,1]) {
      fastener(.117*s,y,-.156,-1,.014);
      rod(fixed,brass,[.169*s,y,-.055],[.183*s,y,-.055],.013,6);
    }
  }
  box(fixed,iron,.344,.128,.279,0,.064,-.005,.017);
  box(fixed,wet,.337,.043,.261,0,.136,-.004,.006);
  box(fixed,bronze,.358,.025,.29,0,.108,-.005,.006);
  for(const x of [-.122,0,.122]) {
    fastener(x,.052,.134,1,.014,bronze);
    fastener(x,.052,-.144,-1,.014,bronze);
  }

  // Fired ceramic staff, two centimetres between adjacent short divisions.
  box(fixed,green,.346,2.278,.061,0,1.25,.125,.012);
  box(fixed,black,.284,2.216,.023,0,1.25,.153,.006);
  box(fixed,porcelain,.263,2.198,.024,0,1.25,.162,.008);
  for(const s of [-1,1]) {
    box(fixed,rim,.016,2.211,.024,.157*s,1.25,.156,.005);
    for(let i=0;i<=6;i++) fastener(.153*s,.204+i*.349,.166,1,.009);
  }
  const tick=(x,y,w,h,m)=>box(fixed,m,w,h,.0016,x,y,.17461,0);
  for(let i=0;i<=100;i++) {
    const y=datum+i*.02,m=i>=90?ox:ink;
    const major=i%25===0,decimetre=i%5===0;
    const w=major?.112:decimetre?.09:(i%5===2||i%5===3)?.06:.042;
    tick(.119-w/2,y,w,major?.018:decimetre?.014:.009,m);
    if(decimetre&&!major) tick(-.102,y,.033,.008,m);
  }
  for(let i=0;i<20;i+=2){
    box(fixed,i>=18?ox:ink,.011,.095,.0012,.114,datum+i*.1+.05,.17451,0);
  }

  // Draw the meter readings from engraved-style outlines, including the
  // counters in the zeroes. All markings are real geometry with local UVs.
  const glyph={
    0:[[.19,0],[.53,0],[.72,.19],[.72,.81],[.53,1],[.19,1],[0,.81],[0,.19]],
    1:[[.037,0],[.688,0],[.688,.152],[.492,.152],[.492,1],[.298,1],[.038,.813],[.038,.655],[.275,.756],[.275,.152],[.037,.152]],
    2:[[0,0],[.72,0],[.72,.272],[.555,.272],[.555,.178],[.237,.178],[.237,.23],[.72,.606],[.72,.829],[.546,1],[.165,1],[0,.838],[0,.659],[.202,.659],[.202,.762],[.266,.823],[.453,.823],[.515,.765],[.515,.685],[0,.261]],
    5:[[0,.147],[.145,0],[.548,0],[.72,.177],[.72,.47],[.569,.614],[.199,.614],[.218,.815],[.679,.815],[.679,1],[.043,1],[0,.431],[.45,.431],[.518,.373],[.518,.244],[.454,.177],[.258,.177],[.201,.241],[.201,.302],[0,.302]]
  };
  const counter=[[.213,.248],[.213,.748],[.283,.822],[.442,.822],[.511,.748],[.511,.248],[.44,.177],[.283,.177]];
  function number(d,x,y,h,m) {
    const mark=polygon(fixed,m,glyph[d],x-.36*h,y-.5*h,.1751,d===0?[counter]:[]);
    mark.scale.set(h,h,1);
  }
  for(let i=0;i<3;i++) number(i,-.061,datum+i,.139,i===2?ox:ink);
  for(let i=0;i<2;i++) {
    const y=datum+i+.5;
    number(i,-.096,y,.068,ox);number(5,-.025,y,.068,ox);
    tick(-.061,y-.028,.013,.013,ox);
  }

  // Folded copper hood. A turned brass finial caps the concealed through-bolt.
  box(fixed,green,.375,.089,.334,0,2.389,.019,.012);
  box(fixed,brass,.381,.017,.343,0,2.421,.019,.004);
  box(fixed,iron,.401,.033,.369,0,2.445,.019,.008);
  const roof=new THREE.CylinderGeometry(.064,.279,.113,4,1,false,Math.PI*.25);
  roof.scale(1.064,1,.956);add(fixed,copper,roof,0,2.517,.019);
  for(const s of [-1,1]) for(const k of [-1,1]){
    rod(fixed,rim,[s*.209,2.461,.019+k*.189],[s*.047,2.574,.019+k*.044],.005,8);
  }
  lathe(fixed,brass,0,2.568,.019,[[0,0],[.055,0],[.055,.013],[.04,.02],[.031,.032],
    [.03,.049],[.043,.062],[.044,.073],[.04,.085],[.031,.1],[.013,.113],[0,.117]],18);

  // Cantilever brackets tie the float guide and anti-rotation rail to the pile.
  const railX=.305,railZ=.087;
  for(const y of [.157,2.339]) {
    box(fixed,iron,.206,.058,.141,.245,y,.054,.009);
    box(fixed,green,.238,.047,.066,.23,y,-.054,.009);
    box(fixed,green,.077,.052,.186,railX,y,.021,.008);
    for(const x of [.202,.302]) fastener(x,y,.125,1,.012);
    rod(fixed,bronze,[railX,y-.044,railZ],[railX,y+.044,railZ],.038,18);
    for(const s of [-1,1])rod(fixed,brass,[railX,y+s*.04,railZ],[railX,y+s*.054,railZ],.03,10);
  }
  rod(fixed,brass,[railX,.143,railZ],[railX,2.36,railZ],.015,16);
  box(fixed,iron,.027,2.179,.026,railX,1.25,-.066,.005);

  // The float and its index are on one sliding carriage, not baked into the staff.
  lathe(moving,floatRed,0,0,0,[[.026,-.158],[.048,-.15],[.076,-.133],[.099,-.101],
    [.107,-.077],[.108,-.049],[.108,.052],[.107,.077],[.099,.101],
    [.076,.133],[.048,.15],[.026,.158]],28);
  lathe(moving,white,0,0,0,[[.107,-.061],[.11,-.057],[.11,.057],[.107,.061]],28);
  lathe(moving,brass,0,0,0,[[.109,-.017],[.115,-.014],[.115,.014],[.109,.017]],28);
  for(const s of [-1,1]){
    const h=.161*s;
    rod(moving,bronze,[0,h-.023,0],[0,h+.023,0],.039,18);
    rod(moving,brass,[0,h-.008,0],[0,h+.008,0],.043,18);
    box(moving,iron,.028,.03,.157,0,h,-.077,.005);
    box(moving,bronze,.052,.046,.05,0,h,-.153,.007);
  }
  // Broad red enamel arrow. Its point lies exactly on the graduation.
  polygon(moving,brass,[[-.269,0],[-.172,-.062],[-.172,-.025],[.012,-.025],
    [.012,.025],[-.172,.025],[-.172,.062]],0,0,.107,[],.015);
  polygon(moving,ox,[[-.265,0],[-.18,-.049],[-.18,-.018],[-.016,-.018],
    [-.016,.018],[-.18,.018],[-.18,.049]],0,0,.122,[],.005);
  rod(moving,brass,[0,0,.098],[0,0,.135],.019,10);
  rod(moving,black,[0,0,.135],[0,0,.141],.009,6);

  function batch(g,name) {
    const out=new THREE.Group(),bins=new Map();out.name=name;
    for(const obj of g.children){
      obj.updateMatrix();
      const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry;
      geo.applyMatrix4(obj.matrix);
      if(!bins.has(obj.material))bins.set(obj.material,[]);
      bins.get(obj.material).push(geo);
    }
    for(const [mat,geos] of bins){
      const obj=new THREE.Mesh(mergeGeometries(geos),mat);
      obj.name=name+' - '+mat.name;out.add(obj);
    }
    return out;
  }
  const staff=batch(fixed,'Calibrated river gauge');
  const float=batch(moving,carriageName);float.position.set(railX,0,railZ);
  result.add(staff,float);setState(result,false);
  return result;
}

