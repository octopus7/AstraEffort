import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [0.465, 0.275, 1];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'Scarlet pillar post box';
  const pi = Math.PI, tau = 2*pi, V = THREE.Vector3;
  function finish(name, color, metalness=.28, roughness=.42) {
    return new THREE.MeshStandardMaterial({name, color, metalness, roughness});
  }
  const red = finish('Post office red stove enamel', 0xb52524);
  const ruby = finish('Carmine iron undercoat', 0x7e1b1b);
  const vermilion = finish('Vermilion raised moulding', 0xd53a29);
  const soot = finish('Shadow in the casting', 0x391c21, .18, .74);
  const inner = finish('Blackened mail chute', 0x171822, .1, .8);
  const base = finish('Blued iron foot', 0x243038, .53);
  const trim = finish('Rubbed graphite edges', 0x44515a, .55);
  const gold = finish('Rolled brass', 0xe5a046, .74, .32);
  const bronze = finish('Oxidised lock brass', 0x91502a, .64);
  const cream = finish('Ivory vitreous enamel', 0xffe6b2, .14);
  const ink = finish('Baked oxblood rules', 0x90332a, .12);
  function mesh(g, m, x=0, y=0, z=0) {
    const o = new THREE.Mesh(g,m);
    o.position.set(x,y,z);
    prop.add(o);
    return o;
  }
  // Profile coordinates are radius and height. The opening splits the barrel into three castings.
  function turn(m, profile, segments=56, start=0, span=tau) {
    const g = new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)), segments, start, span);
    return mesh(g,m);
  }
  function polar(a,y,r) { return new V(r*Math.sin(a),y,r*Math.cos(a)); }
  function facing(obj,a,y,r) {
    obj.position.copy(polar(a,y,r));
    obj.rotation.y=a;
    return obj;
  }
  // The hatch, jambs, weather hood and collection card follow the barrel, including their bevels.
  function panel(m,w,h,d,a,y,r,b=.003, subdivision=1) {
    const g = new RoundedBoxGeometry(w,h,d,subdivision,b);
    const pos=g.attributes.position, norm=g.attributes.normal;
    // RoundedBoxGeometry has broad flat faces. Subdivide in the long direction by mapping
    // a custom filleted extrusion when the arc is wide.
    if(w>.064) {
      g.dispose();
      const verts=[], normals=[], uv=[], indices=[];
      const cols=Math.max(8,Math.ceil(w/.025));
      const path = [];
      const bevel=Math.min(b,d*.48,h*.48);
      for(let j=0;j<4;j++) {
        const cy=(j===0||j===3?1:-1)*(h*.5-bevel);
        const cz=(j<2?1:-1)*(d*.5-bevel);
        for(let k=0;k<=2;k++) {
          const t=(j+k/2)*pi/2;
          path.push([cy+bevel*Math.cos(t),cz+bevel*Math.sin(t),Math.cos(t),Math.sin(t)]);
        }
      }
      const n=path.length;
      for(let i=0;i<=cols;i++) {
        const angle=a+(i/cols-.5)*w/r, s=Math.sin(angle), c=Math.cos(angle);
        for(let j=0;j<n;j++) {
          const [dy,dz,ny,nz]=path[j];
          verts.push((r+dz)*s,y+dy,(r+dz)*c);
          normals.push(nz*s,ny,nz*c);
          uv.push(i/cols,j/n);
          if(i<cols) {
            const p=i*n+j, q=i*n+(j+1)%n;
            indices.push(p,q,p+n,q,q+n,p+n);
          }
        }
      }
      for(const end of [0,1]) {
        const angle=a+(end-.5)*w/r,offset=verts.length/3;
        for(const [dy,dz] of path) {
          verts.push((r+dz)*Math.sin(angle),y+dy,(r+dz)*Math.cos(angle));
          normals.push((end*2-1)*Math.cos(angle),0,-(end*2-1)*Math.sin(angle));
          uv.push(dy/h+.5,dz/d+.5);
        }
        for(let i=1;i<n-1;i++) {
          indices.push(offset,offset+i+(end?0:1),offset+i+(end?1:0));
        }
      }
      const band = new THREE.BufferGeometry();
      band.setIndex(indices);
      band.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      band.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
      band.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      return mesh(band,m);
    }
    for(let i=0;i<pos.count;i++) {
      const t=pos.getX(i)/r+a, nz=norm.getZ(i), nx=norm.getX(i);
      const rr=r+pos.getZ(i);
      pos.setXYZ(i,rr*Math.sin(t),pos.getY(i)+y,rr*Math.cos(t));
      norm.setXYZ(i,nx*Math.cos(t)+nz*Math.sin(t),norm.getY(i),nz*Math.cos(t)-nx*Math.sin(t));
    }
    return mesh(g,m);
  }
  function stud(m,a,y,r,rad,depth=rad*.57) {
    const rivet = facing(mesh(new THREE.SphereGeometry(rad,10,6),m),a,y,r);
    rivet.scale.z=depth/rad;
    return rivet;
  }
  function wire(m,points,rad) {
    const spline=new THREE.CatmullRomCurve3(points.map(([x,y,r])=>polar(x/.29,y,r)));
    mesh(new THREE.TubeGeometry(spline,Math.max(points.length*2,6),rad,6,false),m);
  }

  turn(base,[[0,0],[.319,0],[.33,.008],[.331,.035],[.328,.047],[.309,.059],[.304,.067],[.302,.079],[.29,.09],[.284,.109],[.28,.132],[.28,.232],[.29,.247],[.295,.253],[.295,.268],[.278,.28],[0,.28]]);
  turn(trim,[[.302,.061],[.311,.064],[.311,.072],[.303,.076],[.3,.076]]);
  turn(trim,[[.28,.225],[.286,.23],[.286,.237],[.28,.24]]);
  for(let i=0;i<12;i++) stud(trim,(i+.5)*tau/12,.174,.279,.011);
  turn(red,[[.261,.265],[.276,.266],[.282,.279],[.283,.301],[.269,.311],[.268,.33]]);
  turn(ruby,[[.262,.31],[.274,.311],[.275,.323],[.268,.327]]);
  turn(vermilion,[[.267,.326],[.271,.328],[.271,.334],[.268,.336]]);
  const jamb=.635;
  turn(red,[[.268,.327],[.268,1.27]],44,jamb,tau-2*jamb);
  turn(red,[[.268,.327],[.268,1.097]],14,-jamb,2*jamb);
  turn(red,[[.268,1.188],[.268,1.27]],14,-jamb,2*jamb);
  turn(red,[[.267,1.264],[.274,1.277],[.278,1.305],[0,1.307]]);
  panel(inner,.32,.112,.014,0,1.141,.216);
  panel(soot,.344,.025,.065,0,1.098,.248);
  panel(ruby,.389,.023,.043,0,1.186,.259);
  panel(vermilion,.398,.019,.028,0,1.098,.278,.005);
  for(const k of [-1,1]) {
    panel(ruby,.024,.094,.066,k*jamb,1.14,.252,.005);
    panel(red,.029,.106,.023,k*(jamb+.008),1.145,.28,.006);
  }
  panel(ruby,.441,.042,.065,0,1.2,.286,.006);
  panel(red,.455,.035,.073,0,1.211,.289,.008);
  panel(vermilion,.465,.014,.019,0,1.203,.325,.004);
  for(const k of [-1,1]) stud(gold,k*.646,1.142,.291,.007);
  // Recessed access door and continuous rolled return on the outer edge.
  panel(soot,.514,.688,.009,0,.702,.269);
  panel(ruby,.507,.674,.016,0,.702,.274);
  panel(red,.498,.659,.019,0,.702,.279);
  for(const k of [-1,1]) {
    panel(vermilion,.01,.625,.007,k*.829,.703,.289);
    panel(vermilion,.493,.009,.007,0,.703+k*.309,.289);
  }
  for(const y of [.483,.924]) {
    panel(ruby,.085,.099,.02,.936,y,.277,.006);
    for(const off of [-1,1]) stud(bronze,.936+off*.109,y,.288,.007);
    const pin = turn(vermilion,[[0,-.063],[.011,-.063],[.016,-.057],[.016,.056],[.011,.062],[0,.062]],12);
    facing(pin,.933,y,.298);
    for(const off of [-1,1]) {
      const collar=mesh(new THREE.CylinderGeometry(.0175,.0175,.007,12),ruby);
      facing(collar,.933,y+.024*off,.298);
    }
    facing(mesh(new THREE.CylinderGeometry(.009,.009,.009,10),bronze),.933,y+.063,.298);
  }
  // Winged sealed letter, in relief. No printed identification on the casting.
  panel(bronze,.176,.105,.013,0,.885,.296,.004);
  panel(gold,.165,.094,.01,0,.886,.304,.004);
  for(const k of [-1,1]) {
    wire(bronze,[[k*.077,.927,.31],[k*.045,.901,.312],[0,.871,.312]],.0037);
    wire(bronze,[[k*.076,.843,.31],[k*.057,.861,.311],[k*.026,.886,.31]],.0026);
    for(let i=0;i<3;i++) {
      const h=.858+.019*i;
      wire(gold,[[k*.079,h,.293],[k*(.117+.009*i),h+.005,.294],[k*(.14+.022*i),h+.021,.293]],.006);
    }
  }
  stud(ruby,0,.878,.312,.012);
  stud(gold,0,.878,.319,.006);
  // Porcelain collection schedule beneath the lip of its brass frame.
  panel(ruby,.239,.239,.013,0,.638,.295,.004);
  panel(gold,.221,.222,.011,0,.638,.303,.0035);
  panel(soot,.196,.197,.007,0,.638,.309,.003);
  panel(cream,.186,.188,.005,0,.638,.313,.002);
  panel(ink,.152,.011,.002,0,.708,.316,.0007);
  for(let j=0;j<5;j++) {
    const y=.687-j*.028;
    panel(j===0?ink:bronze,.161,.0023,.001,0,y,.316,.0004);
    for(const k of [-1,1]) panel(ink,k===-1?.051:.035,.004,.001,.124*k,y-.013,.316,.0005);
  }
  panel(bronze,.002,.14,.001,.023,.622,.316,.0003);
  for(const k of [-1,1]) for(const j of [-1,1]) stud(bronze,.335*k,.638+j*.1,.309,.0045);
  stud(bronze,-.636,.655,.29,.044,.012);
  stud(gold,-.636,.655,.298,.038,.011);
  stud(soot,-.636,.664,.31,.009,.002);
  panel(soot,.01,.022,.003,-.636,.649,.31);
  // Rain cap, stepped cornice and rolled drip edge.
  turn(ruby,[[.267,1.244],[.278,1.249],[.279,1.258],[.272,1.264]]);
  turn(vermilion,[[.267,1.26],[.282,1.264],[.284,1.273],[.278,1.279],[.268,1.279]]);
  turn(ruby,[[.259,1.287],[.3,1.294],[.325,1.297],[.34,1.293],[.344,1.303],[.344,1.321],[.308,1.326]]);
  turn(red,[[.33,1.306],[.352,1.31],[.356,1.32],[.356,1.338],[.349,1.348],[.33,1.36],[.326,1.37],[.315,1.379],[.273,1.4],[.224,1.416],[.168,1.43],[.101,1.441],[.043,1.445],[0,1.445]]);
  turn(vermilion,[[.327,1.36],[.334,1.361],[.334,1.368],[.324,1.371]]);
  turn(ruby,[[.058,1.438],[.064,1.444],[.058,1.451],[0,1.452]],36);
  turn(red,[[.048,1.449],[.05,1.454],[.042,1.462],[.02,1.469],[0,1.47]],36);
  // Split-mould lines, inspection bolts and maker's medallion on the reverse.
  for(const k of [-1,1]) {
    panel(red,.02,.909,.012,k*1.75,.79,.269);
    for(let i=0;i<4;i++) stud(ruby,k*1.75,.389+.268*i,.276,.006);
  }
  stud(ruby,pi,.712,.267,.078,.016);
  stud(vermilion,pi,.712,.271,.067,.016);
  stud(red,pi,.712,.276,.06,.014);
  for(let i=0;i<8;i++) {
    const a=i*pi/4;
    stud(ruby,pi+.128*Math.cos(a),.712+.035*Math.sin(a),.287,.009,.004);
  }
  stud(ruby,pi,.712,.29,.017,.004);
  // Short, irregular chips exposing the iron primer at the foot and on handled edges.
  const worn=finish('Worn red lead primer',0xad573b,.46,.57);
  for(const [a,y,r,w,m] of [[.78,1.32,.356,.014,worn],[.83,1.32,.356,.004,worn],
    [-.19,1.337,.356,.009,ruby],[-.29,1.204,.334,.008,worn],[.27,1.099,.292,.019,worn],
    [.36,1.099,.292,.005,worn],[.56,.279,.282,.022,worn],[.65,.279,.282,.004,worn],
    [1.58,.04,.33,.021,bronze],[1.66,.041,.33,.008,bronze],[-.18,.033,.331,.031,trim],
    [-2.66,.044,.329,.027,bronze],[-2.1,.278,.282,.011,worn],[2.7,1.32,.356,.028,ruby]]) {
    panel(m,w,.0034,.0014,a,y,r,.0006);
  }
  return prop;
}
