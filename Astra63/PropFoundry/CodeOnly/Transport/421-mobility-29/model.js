import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.69, .5, 1];

export function createProp() {
  const prop = new THREE.Group();
  const batches = new Map();
  const v = (x,y,z=0) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, {cos,sin} = Math;
  const mat = (name,color,metalness=.04,roughness=.46) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  function part(m,geo,p=v(),rot) {
    if(rot) geo.applyQuaternion(rot);
    geo.translate(...p.toArray());
    if (!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish() {
    for (const [m,geos] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name = m.name;
      prop.add(mesh);
    }
    const bounds = new THREE.Box3().setFromObject(prop,true);
    const centre = bounds.getCenter(v());
    for (const mesh of prop.children) mesh.geometry.translate(-centre.x,-bounds.min.y,-centre.z);
    return prop;
  }
  const axis = d => new THREE.Quaternion().setFromUnitVectors(v(0,1),d.clone().normalize());
  function rod(m,a,b,r,t=r,n=10,open=false) {
    part(m,new THREE.CylinderGeometry(t,r,a.distanceTo(b),n,1,open),a.clone().lerp(b,.5),axis(b.clone().sub(a)));
  }
  function tube(m,points,r,n=16,sides=8) {
    part(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,sides,false));
  }
  function bead(m,p,x,y=x,z=x,n=12) {
    part(m,new THREE.SphereGeometry(1,n,6).scale(x,y,z),p);
  }
  function block(m,p,x,y,z,r=.004,rz=0) {
    part(m,new RoundedBoxGeometry(x,y,z,1,r).rotateZ(rz),p);
  }

  const paint=mat('Bottle green japan enamel',0x24635c,.39,.31),
    deep=mat('Deep green cast iron',0x193e40,.47,.4),
    edge=mat('Polished cast edges',0x497877,.61,.34),
    brass=mat('Antique brass ferrules',0xc68a42,.72,.34),
    bright=mat('Buffed finial brass',0xe4b25d,.74,.26),
    steel=mat('Wheel polished steel',0x899799,.69,.39),
    iron=mat('Blackened fasteners',0x454749,.6,.45),
    oak=mat('Weathered oak stop',0x99532b,.04,.58),
    grain=mat('Oak grain shadows',0x743c22,.02,.61),
    sap=mat('Oak grain highlights',0xb97641,.04,.57);
  const up=(m,p,a,b,r,q=r,n=12)=>rod(m,p.clone().add(v(0,a)),p.clone().add(v(0,b)),r,q,n);
  const across=(m,x0,x1,y,z,r,n=12)=>rod(m,v(x0,y,z),v(x1,y,z),r,r,n);
  function nut(x,y,z,r,s=1) {
    rod(iron,v(x,y,z),v(x,y,z+.005*s),r*1.38,r*1.38,10);
    rod(brass,v(x,y,z+.004*s),v(x,y,z+.016*s),r,r*.95,6);
  }
  // The rack accepts five wheels from +Z. Centres at 500 mm, 104 mm clear between bows.
  // Shallow rolled approach plate, with a low ramp up to the sockets.
  function extrusion(m,x0,x1,profile) {
    const shape=new THREE.Shape(profile.map(([z,y])=>new THREE.Vector2(-z,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:x1-x0,bevelEnabled:false});
    part(m,g.rotateY(pi/2),v(x0,0));
  }
  extrusion(deep,-1.25,1.25,[[.277,0],[.278,.031],[.293,.041],[.359,.041],[.426,.008],[.426,0]]);
  block(edge,v(0,.0385,.352),2.49,.008,.022,.003);
  block(steel,v(0,.011,.413),2.49,.006,.011,.002);
  block(deep,v(0,.046,-.342),2.5,.071,.081,.009);
  block(oak,v(0,.158,-.344),2.48,.159,.097,.012);
  block(deep,v(0,.238,-.344),2.477,.026,.11,.007);
  block(brass,v(0,.233,-.288),2.477,.009,.005,.002);
  across(paint,-1.25,1.25,.408,-.354,.021,16);

  // Thin growth rings running the length of the oaken tyre stop.
  for(const s of [-1,1]) {
    const z=-.344+.0487*s;
    for(let i=0;i<21;i++){
      const x=-1.186+((i*37)%31)*.051,span=.221+.243*(1+cos(i*12.43));
      const y=.101+((i*19)%23)*.005;
      const g=new THREE.BufferGeometry(),pos=[],uv=[],idx=[];
      for(let j=0;j<=12;j++) {
        const f=j/12,u=x+span*f,h=.00017+.0015*sin(pi*f);
        const d=y+.004*sin(u*6+i*1.2)+.0018*sin(u*14+i);
        pos.push(u,d-h,z,u,d+h,z);
        uv.push(f,0,f,1);
        const k=2*j;
        if(j) s>0?idx.push(k-2,k,k+1,k-2,k+1,k-1):idx.push(k-2,k+1,k,k-2,k-1,k+1);
      }
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(idx);g.computeVertexNormals();
      part(i%3===0?grain:sap,g);
    }
  }

  // Each cast end standard has two bed bolts, a turned acorn and a forged scroll knee.
  for(const s of [-1,1]) {
    const x=1.24*s, post=v(x,0,-.344);
    block(deep,v(x,.024,.002),.154,.048,.896,.019);
    block(paint,v(x,.058,.001),.104,.046,.837,.016);
    block(edge,v(x,.08,.001),.078,.011,.795,.005);
    for(const z of [.323,-.344]) {
      const p=v(x,0,z);
      block(deep,v(x,.105,z),.132,.079,.143,.014);
      block(brass,v(x,.144,z),.128,.013,.137,.005);
      for(const k of [-1,1]){
        const stud=v(x+s*.058,0,z+k*.102);
        up(iron,stud,.042,.053,.017);
        up(brass,stud,.053,.068,.012,.011,6);
      }
      up(paint,p,.15,.192,.063,.048,16);
      up(deep,p,.186,.208,.053,.053,16);
      up(bright,p,.201,.212,.052,.052,16);
    }
    up(paint,post,.211,.649,.05,.036,20);
    for(const [y,r,h] of [[.247,.052,.018],[.389,.05,.037],[.549,.048,.018],[.632,.049,.022]]) {
      up(deep,post,y,y+h,r,r,16);
      up(brass,post,y+h,y+h+.008,r+.001,r+.001,16);
    }
    up(paint,post,.658,.69,.046,.061,16);
    up(bright,post,.686,.699,.064,.064,20);
    up(deep,post,.699,.731,.052,.023,16);
    bead(brass,v(x,.761,-.344),.048,.059,.048,16);
    up(bright,post,.755,.766,.049,.049,16);
    bead(deep,v(x,.818,-.344),.017,.015,.017);
    // Flattened scroll and dotted escutcheon tie the diagonal into the upright.
    const heel=v(x,.185,.323),knee=v(x,.58,-.33);
    tube(paint,[heel,v(x,.262,.277),v(x,.401,.056),v(x,.544,-.192),knee],.026,22,10);
    tube(brass,[v(x+s*.025,.225,.311),v(x+s*.025,.262,.277),v(x+s*.025,.401,.056),
      v(x+s*.025,.544,-.192),v(x+s*.025,.574,-.292)],.004,16,5);
    const scroll=[v(x,.121,-.342),v(x,.119,-.165),v(x,.166,-.045),v(x,.298,-.008),
      v(x,.41,-.046),v(x,.481,-.134),v(x,.45,-.224),v(x,.373,-.248),
      v(x,.317,-.19),v(x,.352,-.137),v(x,.389,-.161)];
    tube(deep,scroll,.017,36,8);
    bead(brass,scroll.at(-1),.022,.023,.023,10);
    for (const [y,z,r] of [[.231,.304,.026],[.558,-.263,.028],[.369,.106,.023]]) {
      across(deep,x-.034,x+.034,y,z,r);
      across(brass,x+s*.033,x+s*.044,y,z,r*.72,10);
    }
    block(deep,v(x-s*.083,.161,-.345),.037,.177,.115,.006);
    for(const k of [-1,1]) {
      nut(x-s*.083,.157,-.344+.057*k,.013,k);
    }
  }

  // Forged, round-section wheel bows alternate in height. Wear appears on the entry shoulders.
  for(let bay=-2;bay<=2;bay++){
    const cx=.5*bay,h=bay%2===0?.643:.543;
    // A trough for the bottom of the tyre keeps it aligned with the bracket.
    block(deep,v(cx,.016,.001),.16,.032,.631,.009);
    block(steel,v(cx,.032,.007),.093,.008,.591,.003);
    for(const s of [-1,1]) {
      const x=cx+.072*s;
      block(paint,v(x,.048,.003),.024,.042,.628,.009);
      block(edge,v(x,.067,.003),.016,.007,.565,.003);
      const a=v(x,.053,.322),b=v(x,.224,-.323);
      const points=[a,v(x,.117,.319),v(x,h*.51,.218),v(x,h*.82,.096),
        v(x,h*.96,-.007),v(x,h,-.114),v(x,h-.022,-.214),v(x,h-.087,-.291),
        v(x,.39,-.323),b];
      const curve=new THREE.CatmullRomCurve3(points);
      part(paint,new THREE.TubeGeometry(curve,34,.02,10,false));
      const wear=[];
      for(let j=0;j<=11;j++) wear.push(curve.getPointAt(.136+.043*j).add(v(-s*.0185,0,0)));
      tube(steel,wear,.0056,15,5);
      const foot=v(x,0,.322);
      block(deep,v(x,.053,.322),.077,.034,.073,.01);
      up(paint,foot,.069,.105,.036,.029);
      up(brass,foot,.102,.119,.03);
      const aft=v(x,0,-.323);
      up(deep,aft,.239,.272,.031,.027);
      up(brass,aft,.271,.283,.028);
      up(deep,aft,.383,.431,.025);
      nut(x,.406,-.301,.0105);
      block(paint,v(x,.157,-.344),.051,.135,.113,.006);
      for (const k of [-1,1]) nut(x,.158,-.344+k*.056,.012,k);
    }
    // Bridge sits behind the tyre and ties the two bows together for locking.
    across(deep,cx-.094,cx+.094,.408,-.323,.014,10);
    for(const s of [-1,1]) {
      const x=cx+s*.171;
      const p=v(x,0,.319);
      up(iron,p,.038,.047,.019);
      up(brass,p,.046,.056,.014,.013,6);
    }
  }
  return finish();
}
