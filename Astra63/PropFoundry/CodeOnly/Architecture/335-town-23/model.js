import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Massive rebated vault frame and a circular door left 13 degrees ajar.
// Local Y zero is through the spindle. The two leaves of the hinge share one pin.
export const view = [-.445,.28,1];
export function createProp() {
  const result = new THREE.Group(), parts = new Map();
  const pi = Math.PI, c = Math.cos, s = Math.sin;
  function finish(name,color,roughness=.72,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function put(m,geo,x=0,y=0,z=0,roll=0) {
    if (roll) geo.rotateZ(roll);
    geo.translate(x,y,z);
    if (!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function box(m,x,y,z,w,h,d,b=0,roll=0) {
    put(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),x,y,z,roll);
  }
  function bar(m,x1,y1,x2,y2,z,w,d,b=0) {
    box(m,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),w,d,b,Math.atan2(y2-y1,x2-x1));
  }
  function relief(m,outline,z,d,b=0) {
    const shape = new THREE.Shape(outline.map(v=>new THREE.Vector2(...v)));
    put(m,new THREE.ExtrudeGeometry(shape,{depth:d-2*b, bevelEnabled:b>0,
      bevelSize:b,bevelThickness:b,bevelSegments:1}),0,0,z-d/2+b);
  }
  const iron=finish('Graphite cast iron','#414d56',.57,.46),
    enamel=finish('Marine blue baked enamel','#214659',.34,.35),
    lip=finish('Enamelled castings','#376276',.37,.39),
    midnight=finish('Recessed steel','#142935',.51,.48),
    matte=finish('Blued black iron','#28353e',.41,.53),
    steel=finish('Brushed nickel steel','#95a7af',.33,.73),
    shine=finish('Polished nickel plating','#d1dbd8',.22,.79),
    lead=finish('Weathered iron rims','#697a85',.44,.66),
    bronze=finish('Worn bronze collars','#996132',.42,.62),
    brass=finish('Cast brass','#d19746',.33,.67),
    lit=finish('Burnished brass','#f1bf65',.23,.72),
    wood=finish('Dark red turned horn','#793819',.30,.12),
    chalk=finish('Ivory enamel graduations','#ffdf9d',.48,.26),
    red=finish('Vermilion indexing mark','#e34824',.34,.39);

  // Turned components use a radius / axial coordinate profile.
  function profile(section,n=64) {
    return new THREE.LatheGeometry(section.map(p=>new THREE.Vector2(...p)),Math.round(n*.8));
  }
  function ring(m,a,b,z0,z1,bvl=0,n=64,x=0,y=0) {
    const r=bvl;
    const section=bvl?[[a,z0],[b-r,z0],[b,z0+r],[b,z1-r],[b-r,z1],[a,z1],[a,z0]]
      :[[a,z0],[b,z0],[b,z1],[a,z1],[a,z0]];
    put(m,profile(section,n).rotateX(pi/2),x,y);
  }
  function disc(m,x,y,z,r,d,n=24) {
    put(m,new THREE.CylinderGeometry(r,r,d,n<=8?n:Math.round(n*.75)).rotateX(pi/2),x,y,z);
  }
  function rod(m,x,y,z,r,len,angle=0,n=16) {
    put(m,new THREE.CylinderGeometry(r,r,len,n===8?n:Math.round(n*.65)),x,y,z,angle-pi/2);
  }
  function bolt(x,y,z,r=.035,m=shine) {
    disc(matte,x,y,z,r*1.43,r*.37,10);
    disc(m,x,y,z+r*.35,r,r*.64,6);
  }
  function spoke(m,a,r0,r1,z,w0,w1,d,b=0) {
    const point=(r,h)=>[c(a)*r-s(a)*h,s(a)*r+c(a)*h];
    relief(m,[point(r0,-w0),point(r1,-w1),point(r1,w1),point(r0,w0)],z,d,b);
  }
  const hingeX=1.32,hingeZ=.367, angle=13*pi/180;
  const fixed=new Map();
  function assemble(collection,open) {
    for (const [m,geos] of collection) {
      const geo=mergeGeometries(geos);
      if(open) geo.translate(-hingeX,0,-hingeZ).rotateY(angle).translate(hingeX,0,hingeZ);
      const mesh=new THREE.Mesh(geo,m);
      mesh.name=m.name;
      result.add(mesh);
    }
  }

  // The cast annulus has a stepped inner rebate and a flattened threshold.
  ring(iron,1.076,1.32,-.455,-.072,.026,80);
  ring(lead,1.047,1.226,-.501,-.435,.009,80);
  ring(steel,1.011,1.085,-.474,-.244,.014,80);
  ring(midnight,1.018,1.087,-.245,-.22,0,80);
  ring(steel,1.077,1.175,-.115,-.025,.014,80);
  ring(bronze,1.104,1.125,-.031,-.014,0,80);
  ring(enamel,1.164,1.302,-.09,-.032,.019,80);
  const foot=[[-.967,-1.33],[.967,-1.33],[.967,-1.06],[.805,-.919],[.48,-1.075],[0,-1.22],[-.48,-1.075],[-.805,-.919],[-.967,-1.06]];
  relief(iron,foot,-.27,.352,.012);
  box(lead,0,-1.309,-.263,2.027,.066,.477,.011);
  box(matte,0,-1.258,-.267,1.936,.041,.429,.006);
  for(let i=0;i<28;i++) {
    const a=2*pi*(i+.5)/28;
    bolt(1.226*c(a),1.226*s(a),-.022,.031,steel);
    disc(matte,1.143*c(a),1.143*s(a),-.508,.032,.019,8);
  }

  // Twin knuckles are tied to the frame by a long cast heel plate.
  box(iron,1.234,0,-.189,.324,1.595,.367,.035);
  box(enamel,1.298,0,.008,.286,1.55,.101,.026);
  box(steel,1.401,0,-.168,.025,1.251,.18,.007);
  rod(lead,hingeX,0,hingeZ,.066,1.535,pi/2);
  for(const k of [-1,1]){
    for(const dy of [.336,.681]){
      box(lip,1.309,k*dy,.203,.232,.136,.372,.025);
      rod(iron,hingeX,k*dy,hingeZ,.125,.145,pi/2,24);
      rod(brass,hingeX,k*dy,hingeZ,.129,.024,pi/2,24);
    }
    rod(bronze,hingeX,.773*k,hingeZ,.107,.052,pi/2,24);
    rod(shine,hingeX,.807*k,hingeZ,.072,.043,pi/2,8);
    box(lead,1.316,.078*k,.127,.176,.154,.228,.021);
    bolt(1.316,k*.08,.253,.041,brass);
  }
  for(const [m,geos] of parts) fixed.set(m,geos);
  parts.clear();
  assemble(fixed,false);

  // Laminated steel plug, outer polished hoop and blue enamel apron.
  disc(iron,0,0,-.042,1.018,.368,80);
  disc(lead,0,0,.134,1.054,.071,80);
  ring(shine,.957,1.056,.14,.194,.014,80);
  ring(steel,.982,1.041,-.229,-.169,.011,80);
  ring(matte,.99,1.023,-.14,.084,0,80);
  disc(enamel,0,0,.185,.982,.065,80);
  ring(brass,.951,.984,.194,.226,.006,80);
  ring(midnight,.818,.946,.207,.225,0,80);
  ring(lip,.842,.943,.218,.242,.006,80);
  ring(lit,.827,.842,.221,.246,0,80);
  ring(brass,.775,.785,.216,.225,0,80);
  ring(brass,.744,.751,.216,.225,0,80);
  for(let j=0;j<24;j++){
    const a=pi*(j+.5)/12;
    bolt(.893*c(a),.893*s(a),.245,.029,j%3===1?lit:shine);
  }
  // Actual sliding bolts returning through sleeve bearings in the door's edge.
  for(let j=0;j<16;j++) {
    const a=j*pi/8;
    rod(bronze,1.013*c(a),1.013*s(a),-.031,.099,.06,a,20);
    rod(steel,1.045*c(a),1.045*s(a),-.031,.077,.049,a,20);
    rod(shine,1.068*c(a),1.068*s(a),-.031,.068,.014,a,20);
    rod(lead,1.076*c(a),1.076*s(a),-.031,.045,.008,a,16);
  }
  // Tapered hinge straps, bronze journal washers and two crosshead guides.
  for(const k of [-1,1]){
    const y=.51*k;
    const strap=(m,w1,w2,z,d)=>relief(m,[[.431,y-w1],[1.31,y-w2],[1.31,y+w2],[.431,y+w1],
      [.344,y+w1*.55],[.344,y-w1*.55]],z,d,.01);
    strap(iron,.105,.065,.322,.154);
    strap(lip,.089,.044,.393,.043);
    bar(brass,.473,y,1.218,y,.416,.018,.021,.005);
    rod(lip,hingeX,y,hingeZ,.116,.194,pi/2,24);
    for(const k2 of [-1,1]) rod(brass,hingeX,y+k2*.078,hingeZ,.121,.027,pi/2,24);
    for(const x of [.477,.798,1.11]) bolt(x,y,.428,.042);
    disc(bronze,.482,y,.252,.116,.061);
    // Sliding rack is guided by two bolted cleats.
    rod(shine,-.146,y,.283,.047,.795,0);
    rod(lead,-.566,y,.283,.041,.135,0);
    for(const x of [-.45,.151]) {
      box(matte,x,y,.259,.143,.197,.081,.016);
      rod(brass,x,y,.283,.068,.108,0,20);
      for(const j of [-1,1]) bolt(x,y+.078*j,.306,.019,steel);
    }
    bar(lead,.045,k*.236,.248,y,.286,.077,.087,.018);
    disc(bronze,.248,y,.31,.075,.122,20);
    bolt(.248,y,.384,.038,lit);
    disc(bronze,-.57,y,.267,.068,.073,20);
    bolt(-.57,y,.327,.033,steel);
    // Smooth grip between the hinges.
    box(iron,.602,k*.272,.281,.133,.121,.156,.022);
    disc(brass,.602,k*.272,.372,.073,.099,20);
    disc(shine,.602,k*.272,.448,.045,.117,16);
    rod(brass,.602,k*.252,.487,.052,.096,pi/2);
  }
  rod(shine,.602,0,.487,.032,.484,pi/2);
  rod(wood,.602,0,.487,.045,.333,pi/2,20);
  for (const k of [-1,1]) rod(lit,.602,k*.171,.487,.048,.02,pi/2);

  // Handwheel. A dished hub carries six forged tapered spokes.
  disc(midnight,0,0,.249,.293,.089,48);
  ring(lead,.171,.257,.283,.327,.011,40);
  disc(iron,0,0,.307,.193,.16,40);
  ring(brass,.141,.181,.374,.397,.007,40);
  disc(steel,0,0,.431,.105,.18,32);
  for(let j=0;j<6;j++) {
    const a=pi*(j+.5)/3;
    spoke(bronze,a,.071,.339,.479,.036,.018,.056,.006);
    spoke(lit,a,.088,.334,.503,.027,.015,.029,.004);
    bolt(.214*c(a+.3),.214*s(a+.3),.332,.019,shine);
    rod(brass,.308*c(a),.308*s(a),.483,.036,.067,a);
  }
  put(lit,new THREE.TorusGeometry(.357,.034,12,56),0,0,.487);
  disc(brass,0,0,.501,.116,.085,40);
  ring(lit,.077,.112,.524,.553,.006,40);
  disc(midnight,0,0,.55,.078,.033,32);
  disc(shine,0,0,.577,.059,.044,8);
  disc(brass,0,0,.603,.034,.016,20);
  const hx=-.252,hy=-.252;
  disc(steel,hx,hy,.533,.034,.145,16);
  put(wood,profile([[.021,.587],[.042,.617],[.036,.651],[.042,.714],[.036,.731],[.015,.739]],16)
      .rotateX(pi/2),hx,hy,0);
  disc(lit,hx,hy,.603,.041,.019,16);
  disc(lit,hx,hy,.738,.033,.014,16);

  // Dial with alternating long and short ivory graduations and an index.
  const dial=-.581;
  disc(iron,dial,0,.255,.187,.086,48);
  ring(brass,.147,.183,.287,.33,.007,48,dial);
  disc(matte,dial,0,.319,.149,.052,48);
  for(let j=0;j<40;j++) {
    const a=j*pi/20,L=j%5===0?.049:.024;
    const rad=.14-L/2;
    box(chalk,dial+c(a)*rad,s(a)*rad,.349,L,j%5===0?.011:.006,.011,0,a);
  }
  relief(red,[[dial-.025,.189],[dial,.138],[dial+.025,.189]],.345,.024,.002);
  disc(shine,dial,0,.37,.086,.075,28);
  disc(brass,dial,0,.416,.073,.091,24);
  for(let j=0;j<18;j++) {
    const a=j*pi/9;
    box(bronze,dial+c(a)*.072,s(a)*.072,.426,.009,.011,.056,0,a);
  }
  disc(lit,dial,0,.463,.067,.016,32);
  disc(iron,dial,0,.475,.041,.015,20);
  box(chalk,dial,.038,.485,.008,.034,.007);

  // Interior: exposed bolt slide links and a covered spindle housing.
  disc(lead,0,0,-.243,.992,.054,72);
  ring(bronze,.913,.974,-.293,-.252,.008,64);
  disc(matte,0,0,-.278,.884,.024,72);
  for(let j=0;j<8;j++){
    const a=pi*j/4;
    spoke(steel,a,.211,.871,-.318,.056,.051,.047,.006);
    box(iron,.691*c(a),.691*s(a),-.332,.145,.193,.099,.013,a);
    disc(brass,.691*c(a),.691*s(a),-.39,.042,.039,12);
  }
  disc(lead,0,0,-.336,.376,.111,48);
  ring(steel,.295,.366,-.414,-.385,.006,40);
  disc(enamel,0,0,-.386,.304,.096,48);
  disc(brass,0,0,-.441,.145,.042,32);
  disc(iron,0,0,-.465,.105,.029,8);
  assemble(parts,true);

  const bounds=new THREE.Box3().setFromObject(result,true);
  const center=bounds.getCenter(new THREE.Vector3());
  for(const part of result.children) part.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return result;
}
