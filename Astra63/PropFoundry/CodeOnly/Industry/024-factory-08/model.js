import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Portable works gantry, hand geared travel and wire-rope purchase.
export const view=[-.53,.35,1];
export function createProp() {
  const pi = Math.PI, V = (x,y,z)=>new T.Vector3(x,y,z);
  const pieces = new Map();
  function mat(name, color, metalness=.32, roughness=.52) {
    return new T.MeshStandardMaterial({name,color,metalness,roughness});
  }
  function part(g,m,x,y,z,rot) {
    if (rot) {
      if (rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)));
    }
    g.translate(x,y,z);
    if (!pieces.has(m)) pieces.set(m,[]);
    pieces.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    const root=new T.Group();
    for(const [m,parts] of pieces){
      const mesh=new T.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name;
      root.add(mesh);
    }
    return root;
  }
  function box(m,x,y,z,w,h,d,r=0,rot) {
    part(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,rot);
  }
  function bar(m,a,b,w,d,r=0) {
    const start=V(...a), v=V(...b).sub(start), c=start.addScaledVector(v,.5);
    const len=v.length(), q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize());
    box(m,c.x,c.y,c.z,w,len,d,r,q);
  }
  function cyl(m,x,y,z,r,h,axis='z',n=16,r2=r) {
    const rot=axis==='z'?[pi/2,0,0]:axis==='x'?[0,0,-pi/2]:null;
    part(new T.CylinderGeometry(r2,r,h,n),m,x,y,z,rot);
  }
  function ring(m,x,y,z,r,t,axis='z',n=24,s=6) {
    const rot=axis==='y'?[pi/2,0,0]:axis==='x'?[0,pi/2,0]:null;
    part(new T.TorusGeometry(r,t,s,n),m,x,y,z,rot);
  }
  function plate(m,x,y,z,pts,depth,r=.007,axis='z'){
    const path=new T.Shape(pts.map(([u,v])=>new T.Vector2(axis==='x'?-u:u,v)));
    const g=new T.ExtrudeGeometry(path,{depth:depth-2*r, bevelEnabled:!!r,bevelSize:r,bevelThickness:r,bevelSegments:1,steps:1});
    g.translate(0,0,-depth/2+r);
    part(g,m,x,y,z,axis==='x'?[0,pi/2,0]:null);
  }
  function sweep(m,coords,radii,steps=28,sides=9) {
    const curve=new T.CatmullRomCurve3(coords.map(p=>V(...p)));
    const g=new T.TubeGeometry(curve,steps,1,sides,false);
    const p=g.attributes.position;
    for(let i=0;i<=steps;i++){
      const c=curve.getPointAt(i/steps), t=curve.getUtoTmapping(i/steps)*(radii.length-1);
      const j=Math.min(Math.floor(t),radii.length-2);
      const r=T.MathUtils.lerp(radii[j],radii[j+1],t-j);
      for(let k=0;k<=sides;k++){
        const l=i*(sides+1)+k, q=V().fromBufferAttribute(p,l).sub(c).multiplyScalar(r).add(c);
        p.setXYZ(l,q.x,q.y,q.z);
      }
    }
    g.computeVertexNormals();
    part(g,m,0,0,0);
  }
  const green=mat('Petrol enamel',0x246264);
  const light=mat('Worn proud edges',0x42817a,.38);
  const well=mat('Recessed girder steel',0x20454a);
  const black=mat('Graphite undercarriage',0x283139,.62,.39);
  const steel=mat('Wheel treads and rope',0x7a878c,.73,.37);
  const silver=mat('Polished hook steel',0xbcc0ba,.78,.28);
  const red=mat('Red lead hoist case',0xb94428,.38);
  const ox=mat('Aged red paint',0x783323,.43);
  const brass=mat('Honey bronze trim',0xd39748,.6,.36);
  const cream=mat('Old ivory lining',0xf2d997,.18,.48);
  const bolt=mat('Blackened nickel fasteners',0x98998b,.66,.41);
  const sides=[-1,1];

  // Rolling shoes and open spoke wheels. Each fork straddles its axle.
  for(const s of sides){
    const x=s*2.19;
    box(well,x,.484,0,.24,.19,2.46,.017);
    for(const h of [.39,.579]) box(green,x,h,0,.304,.038,2.51,.009);
    for(const k of sides){
      box(light,x+k*.13,.486,0,.018,.11,2.4);
      box(well,x+k*.141,.489,0,.009,.077,2.37);
      for(const z of [-1.14,-.86,-.34,.34,.86,1.14]) cyl(bolt,x+k*.148,.485,z,.019,.017,'x',6);
    }
    for(const t of sides){
      const z=t*1.006;
      cyl(black,x,.377,z,.147,.068,'y');
      cyl(brass,x,.342,z,.117,.029,'y');
      ring(black,x,.182,z,.148,.034,'x',20,8);
      ring(steel,x,.182,z,.172,.010,'x',20,5);
      for(let i=0;i<7;i++){
        const a=2*pi*i/7;
        box(ox,x,.182+.085*Math.cos(a),z+.085*Math.sin(a),.051,.095,.023,0,[a,0,0]);
      }
      for(const k of sides){
        const p=x+k*.070;
        plate(black,p,.18,z,[[-.09,.144],[.09,.144],[.055,-.016],[.032,-.052],[-.032,-.052],[-.055,-.016]],.037,.005,'x');
        cyl(steel,p+k*.023,.184,z,.047,.028,'x',12);
        cyl(brass,p+k*.042,.184,z,.031,.023,'x',6);
      }
      cyl(black,x,.182,z,.054,.154,'x',12);
      box(ox,x,.484,t*1.246,.273,.135,.053,.008);
      for(const k of sides) cyl(brass,x+k*.086,.484,t*1.28,.023,.02,'z',8);
    }

    // Folded U-section trestles with flanges, gussets and a cross tie.
    const foot=.967, top=.092;
    for(const t of sides){
      const a=[x,.565,t*foot], b=[x,3.45,t*top];
      bar(well,a,b,.165,.207,.014);
      for(const k of sides) {
        const p=x+k*.085;
        bar(green,[p,a[1],a[2]],[p,b[1],b[2]],.044,.228,.005);
        bar(light,[p+k*.021,.596,t*.878],[p+k*.021,3.36,t*.04],.009,.027);
        plate(green,x+k*.12,0,0,[[t*.794,.613],[t*1.148,.613],[t*.974,.979],[t*.755,.979]],.028,.005,'x');
        for(const [y,z] of [[.66,.866],[.66,1.05],[.9,.867]])
          cyl(bolt,x+k*.14,y,z*t,.023,.022,'x',7);
        for(const y of [1.45,1.61,2.66,2.81]){
          const z=t*(foot+(top-foot)*(y-.565)/2.885);
          cyl(bolt,x+k*.111,y,z,.022,.025,'x',7);
        }
      }
      box(green,x,.623,t*.975,.315,.062,.418,.006);
      bar(green,[x,1.535,t*.628],[x,2.59,-t*.352],.067,.083);
      bar(light,[x+s*.037,1.535,t*.628],[x+s*.037,2.59,-t*.352],.018,.075);
      // Corner struts connect the bridge underside to both legs.
      bar(green,[x,2.365,t*.418],[s*1.53,3.426,t*.095],.105,.108,.009);
      bar(light,[x+s*.009,2.384,t*.469],[s*1.538,3.427,t*.145],.062,.014);
      box(black,s*1.54,3.401,t*.094,.23,.052,.137);
    }
    box(green,x,1.54,0,.236,.124,1.45,.008);
    box(light,x,1.603,0,.258,.03,1.415);
    for(const k of sides) {
      cyl(brass,x+k*.063,2.211,0,.05,.086,'x',8);
      plate(green,x+k*.117,0,0,[[-.384,3.39],[.384,3.39],[.264,2.917],[.115,2.817],[-.115,2.817],[-.264,2.917]],.044,.008,'x');
      for(const y of [3.30,3.129,2.956])for(const t of sides)
        cyl(bolt,x+k*.146,y,t*(.151+(y-2.956)*.349),.028,.026,'x',8);
      cyl(well,x+k*.144,3.134,0,.135,.023,'x',12);
      cyl(brass,x+k*.158,3.134,0,.091,.028,'x',12);
      cyl(black,x+k*.178,3.134,0,.056,.027,'x',6);
    }
    box(black,x,3.405,0,.393,.077,.643,.012);
    box(green,x,3.449,0,.481,.051,.546,.009);
  }

  // Riveted plate girder with a machined trolley race along either side.
  box(green,0,3.713,0,5.18,.474,.114,.012);
  for(const y of [3.49,3.94]){
    box(well,0,y,0,5.224,.082,.394,.009);
    box(light,0,y+.029,0,5.227,.029,.398,.005);
  }
  for(const t of sides){
    box(steel,0,3.533,t*.139,4.85,.018,.093);
    box(cream,0,3.82,t*.058,5.08,.021,.008);
    box(brass,0,3.625,t*.058,5.08,.012,.008);
    for(let i=-4;i<=4;i++) {
      const x=i*.578;
      box(well,x,3.71,t*.109,.056,.371,.103);
      box(light,x,3.712,t*.146,.065,.364,.039);
      for(const y of [3.57,3.861]) cyl(bolt,x, y,t*.169,.019,.022,'z',7);
    }
    for(const s of sides) {
      box(red,s*2.475,3.656,t*.145,.095,.235,.133,.012);
      cyl(black,s*2.411,3.688,t*.152,.053,.062,'x');
      cyl(brass,s*2.475,3.606,t*.216,.035,.024,'z',6);
    }
    box(well,2.586*t,3.71,0,.057,.408,.34,.01);
  }

  // Trolley with paired flanged wheels, suspended barrel and brake casing.
  const hx=-.49;
  for(const t of sides){
    plate(red,hx,3.414,t*.238,[[-.49,.097],[-.431,.248],[.431,.248],[.49,.097],[.418,-.164],[.272,-.244],[-.272,-.244],[-.418,-.164]],.068,.011);
    box(ox,hx,3.424,t*.28,.845,.057,.032,.007);
    for(const s of sides){
      const x=hx+s*.315;
      cyl(black,x,3.659,t*.144,.118,.117,'z',20);
      cyl(steel,x,3.659,t*.18,.126,.038,'z',20);
      cyl(ox,x,3.659,t*.245,.137,.087,'z',20);
      cyl(brass,x,3.659,t*.298,.091,.039);
      cyl(black,x,3.659,t*.327,.044,.027,'z',6);
      cyl(bolt,hx+s*.347,3.322,t*.277,.031,.027,'z',6);
    }
  }
  box(black,hx,3.2,0,.826,.132,.523,.016);
  cyl(black,hx,3.066,0,.16,.688,'x',20);
  for(let i=-7;i<=7;i++) ring(steel,hx+i*.034,3.066,0,.159,.017,'x',14,4);
  for(const s of sides){
    cyl(ox,hx+s*.315,3.058,0,.225,.107,'x',20);
    cyl(red,hx+s*.38,3.058,0,.191,.037,'x',20);
    cyl(brass,hx+s*.411,3.058,0,.098,.044,'x',12);
    cyl(steel,hx+s*.442,3.058,0,.059,.045,'x',8);
  }

  // The hand-chain drive hangs forward to clear the moving tackle.
  const gx=hx+.5, gy=3.072;
  cyl(black,gx,gy,0,.097,.828);
  for(const t of sides){
    const z=.261*t;
    cyl(ox,gx,gy,z,.237,.133,'z',24);
    cyl(red,gx,gy,z+t*.077,.211,.071,'z',24);
    ring(brass,gx,gy,z+t*.116,.168,.016);
    cyl(well,gx,gy,z+t*.123,.088,.04,'z',12);
    cyl(brass,gx,gy,z+t*.16,.054,.061,'z',6);
  }
  cyl(black,gx,gy,.44,.172,.057,'z',20);
  ring(brass,gx,gy,.483,.156,.02);
  cyl(steel,gx,gy,.485,.066,.046,'z',8);
  function link(x,y,angle,i){
    const g=new T.TorusGeometry(.023,.008,4,8);
    g.scale(.71,1.37,1);
    g.rotateY(i%2?.98:-.39);
    g.rotateZ(angle);
    part(g,steel,x,y,.441);
  }
  const ly=1.041;
  for(const t of sides)for(let i=0;i<39;i++) link(gx+t*.188,ly+i*(gy-ly)/39,0,i);
  for(let i=0;i<=11;i++){
    const a=pi*i/11;
    link(gx+Math.cos(a)*.188,gy+Math.sin(a)*.188,a,i);
    link(gx+Math.cos(a)*.188,ly-Math.sin(a)*.188,-a,i);
  }
  for(const s of sides) {
    cyl(black,hx+s*.144,2.516,0,.022,1.125,'y',8);
    cyl(steel,hx+s*.144,2.875,0,.033,.135,'y',8);
  }
  const by=1.96;
  cyl(black,hx,by,0,.157,.132,'z',22);
  for(const s of sides){
    plate(red,hx,by,s*.083,[[-.195,.055],[-.129,.151],[.129,.151],[.195,.055],[.105,-.21],[-.105,-.21]],.053,.011);
    cyl(ox,hx,by,s*.115,.12,.022);
    ring(brass,hx,by,s*.137,.09,.015);
    cyl(black,hx,by,s*.147,.052,.051,'z',6);
  }
  cyl(brass,hx,1.736,0,.112,.07,'y',12);
  cyl(black,hx,1.671,0,.085,.079,'y',10);
  sweep(silver,[[hx,1.67,0],[hx,1.574,0],[hx-.113,1.476,0],[hx-.117,1.365,0],[hx-.028,1.301,0],[hx+.093,1.327,0],[hx+.156,1.46,0]],[.046,.049,.055,.059,.051,.034,.005]);
  return finish();
}
