import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Cellar entry. Sill centre at (0,0,0), +Z street. Set into a 350 mm wall
// with 1.328 x 2.374 m rough opening, 1.20 x 2.30 m clear. The flanges lap
// the outside wall face. Bolt, padlock and both door pivots are separate.
export const view=[.404,.236,1];

export function createProp() {
  const pi = Math.PI, tau = pi * 2, sides = [-1,1], batches = new Map();
  const V = a => new THREE.Vector3(...a);
  const mat = (name, color, roughness=.52, metalness=.05) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness});
  // Bake local transforms and batch the small fittings by finish.
  function add(geo,m,p=[0,0,0],rot=null) {
    if(rot) geo.applyQuaternion(Array.isArray(rot) ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) : rot);
    geo.translate(...p);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish(name,pivot=[0,0,0]) {
    const prop = new THREE.Group();
    prop.name=name;
    prop.position.set(...pivot);
    for(const [m,geos] of batches) {
      const part = new THREE.Mesh(mergeGeometries(geos).translate(...pivot.map(x=>-x)),m);
      part.name = m.name;
      prop.add(part);
    }
    batches.clear();
    return prop;
  }
  function box(m,p,d,r=0,rot=null) {
    add(r ? new RoundedBoxGeometry(...d,1,r) : new THREE.BoxGeometry(...d),m,p,rot);
  }
  function between(a,b) {
    const d = V(b).sub(V(a));
    return [d.length(), V(a).lerp(V(b),.5).toArray(), new THREE.Quaternion().setFromUnitVectors(V([0,1,0]),d.normalize())];
  }
  function rod(m,a,b,r,n=10,r2=r) {
    const [h,p,q] = between(a,b);
    add(new THREE.CylinderGeometry(r2,r,h,n),m,p,q);
  }
  function bar(m,a,b,w,d=w,r=0) {
    const [h,p,q] = between(a,b);
    box(m,p,[w,h,d],r,q);
  }
  function bead(m,p,r,n=10) {
    add(new THREE.SphereGeometry(1,n,6).scale(...r),m,p);
  }
  function tube(m,points,r,n=16,k=7,closed=false) {
    const path = new THREE.CatmullRomCurve3(points.map(V),closed);
    add(new THREE.TubeGeometry(path,n,r,k,closed),m);
  }
  function ring(m,p,R,r,n=40,k=7,axis='x') {
    add(new THREE.TorusGeometry(R,r,k,n),m,p,axis==='x'?[0,pi/2,0]:axis==='y'?[pi/2,0,0]:null);
  }

  const jamb=mat('Deep teal cast casing',0x255052,.41,.38);
  const edge=mat('Worn teal arrises',0x457578,.42,.27);
  const plate=mat('Blue spruce painted sheet',0x326468,.48,.28);
  const raised=mat('Faded sea green pressing',0x4b8585,.43,.23);
  const inset=mat('Dark green recess',0x1c4045,.54,.19);
  const iron=mat('Blackened strap iron',0x344352,.42,.57);
  const bolt=mat('Weathered steel',0x73818a,.33,.68);
  const brass=mat('Patinated yellow brass',0xb77a35,.35,.65);
  const polish=mat('Handled brass',0xe6ab54,.29,.68);
  const dark=mat('Oxidized recess',0x192830,.68,.15);
  const fleck=mat('Iron oxide exposed at edges',0x9f5637,.69,.22);
  const orange=mat('Red lead primer',0x833f2c,.65,.24);
  function stud(x,y,z,m=bolt,r=.012,f=1) {
    rod(m,[x,y,z-.003*f],[x,y,z+.009*f],r,8,r*.76);
  }
  // Extruded steel plates have clipped corners and a radiused edge.
  function pressing(m,x,y,z,w,h,th,clip) {
    const X=w/2,Y=h/2;
    const poly=new THREE.Shape([[-X+clip,-Y],[X-clip,-Y],[X,-Y+clip],[X,Y-clip],
      [X-clip,Y],[-X+clip,Y],[-X,Y-clip],[-X,-Y+clip]].map(a=>new THREE.Vector2(...a)));
    poly.closePath();
    add(new THREE.ExtrudeGeometry(poly,{depth:th,bevelEnabled:true,bevelSegments:1,bevelSize:.004,bevelThickness:.003}),m,[x,y,z]);
  }
  const hingeY=[.186,1.088,2.113];
  for(const s of sides) {
    box(jamb,[s*.632,1.15,0],[.064,2.3,.35],.006);
    box(edge,[s*.624,1.15,-.186],[.084,2.3,.026],.006);
    box(jamb,[s*.66,1.174,.185],[.12,2.348,.031],.007);
    box(edge,[s*.702,1.194,.204],[.017,2.31,.018],.006);
    box(iron,[s*.644,.118,.184],[.128,.236,.062],.008);
    box(edge,[s*.644,.228,.185],[.136,.036,.07],.006);
    box(jamb,[s*.655,.037,.184],[.155,.074,.076],.008);
    for(const y of [.113,.516,1.496,1.916,2.274]) {
      stud(s*.657,y,.204,bolt,.014);
      stud(s*.635,y,-.198,bolt,.012,-1);
    }
    // Knuckles fixed to the lining alternate with the moving barrel.
    const x=s*.6;
    for(const y of hingeY) {
      box(iron,[s*.642,y,.209],[.098,.141,.026],.005);
      for(const t of sides) {
        const h=y+t*.058;
        rod(iron,[x,h-.02,.224],[x,h+.02,.224],.029,12);
        stud(s*.664,y+t*.044,.222,bolt);
        rod(brass,[x,y+t*.079,.224],[x,y+t*.089,.224],.023,12,.018);
      }
      rod(bolt,[x,y-.085,.224],[x,y+.085,.224],.014);
    }
  }
  box(jamb,[0,2.337,0],[1.328,.074,.35],.006);
  box(edge,[0,2.334,-.186],[1.333,.068,.026],.005);
  box(jamb,[0,2.361,.183],[1.442,.122,.042],.008);
  box(edge,[0,2.418,.201],[1.488,.035,.071],.008);
  box(iron,[0,2.31,.206],[1.219,.018,.019],.003);
  for(let j=-3;j<=3;j++) stud(j*.203,2.364,.204,bolt,.014);
  const root=finish('Twin iron cellar doors');

  for(const s of sides) {
    const x=s*.3;
    // Folded carrier sheet, boxed stiles and reverse bracing.
    box(plate,[x,1.15,.118],[.591,2.278,.068],.009);
    for(const t of sides) {
      const a=x+t*.266;
      box(raised,[a,1.151,.163],[.054,2.269,.022],.004);
      box(jamb,[a,1.151,.078],[.051,2.263,.024],.004);
      for(let j=0;j<11;j++) {
        const y=.072+j*.216;
        stud(a,y,.174,bolt,.01);
        stud(a,y,.067,iron,.01,-1);
      }
    }
    for(const y of [.048,1.042,1.571,2.253]) {
      box(raised,[x,y,.162],[.484,.061,.022],.004);
      box(jamb,[x,y,.078],[.5,.061,.024],.004);
      for(const t of sides) stud(x+t*.167,y,.174,bolt,.011);
    }
    // Twin panels pressed into the lower leaf, with broad diagonal ribs.
    pressing(inset,x,.539,.151,.455,.89,.006,.04);
    pressing(plate,x,.539,.158,.413,.843,.011,.038);
    for(const t of sides) {
      bar(raised,[x-.169,.539+t*.361,.177],[x+.169,.539-t*.361,.177],.04,.019,.004);
      bar(jamb,[x-.19,.564+t*.44,.079],[x+.19,.564-t*.44,.079],.043,.018,.004);
    }
    rod(jamb,[x,.539,.176],[x,.539,.192],.054,12);
    stud(x,.539,.193,brass,.021);
    // Ring pulls fit into a shallow top panel above the lock rail.
    pressing(inset,x,1.315,.151,.455,.402,.01,.052);
    pressing(plate,x,1.315,.159,.416,.361,.009,.042);
    const pull=s*.189;
    pressing(iron,pull,1.336,.168,.114,.236,.015,.029);
    for(const t of sides) stud(pull,1.336+t*.096,.185,brass,.011);
    rod(brass,[pull,1.379,.182],[pull,1.379,.212],.044,16,.032);
    rod(polish,[pull-.034,1.371,.219],[pull+.034,1.371,.219],.022,10);
    ring(polish,[pull,1.294,.231],.077,.014,26,8,'z');
    rod(iron,[pull,1.208,.171],[pull,1.208,.205],.03,12);
    tube(iron,[[pull,1.205,.084],[pull,1.228,.022],[pull,1.369,.022],[pull,1.399,.084]],.017,12,7);
    // Opposed louver faces keep cellar light out of the upper reveal.
    for(const f of sides) {
      const z=f===1?.169:.072;
      box(iron,[x,1.843,z],[.446,.426,.035],.012);
      box(dark,[x,1.843,z+f*.017],[.393,.369,.013],.006);
      for(let j=0;j<5;j++) {
        const y=1.711+j*.066;
        box(f===1?raised:plate,[x,y,z+f*.037],[.367,.027,.076],.006,[f*.661,0,0]);
        if(f===1) {
          rod(edge,[x-.175,y-.024,z+.065],[x+.175,y-.024,z+.065],.0065,6);
          const a=x+.133*Math.cos(j*3.74+s);
          rod(bolt,[a-.029,y-.024,z+.072],[a+.023,y-.024,z+.072],.0017,4,.0004);
        }
      }
      for(const t of sides) for(const v of sides) stud(x+t*.202,1.843+v*.19,z+f*.018,bolt,.01,f);
    }
    for(const y of hingeY) {
      rod(iron,[s*.60,y-.037,.224],[s*.60,y+.037,.224],.028,12);
      box(iron,[s*.542,y,.19],[.131,.079,.034],.006);
      // Tapered escutcheon straps face into each panel.
      pressing(iron,s*.436,y,.182,.227,.086,.018,.031);
      for(const a of [.364,.513]) stud(s*a,y,.203,bolt,.015);
    }
    // Small islands of chipped paint on the lower kick strip.
    for(let j=0;j<13;j++) {
      const a=x+.21*Math.sin(j*12.61+2*j+s),y=.038+.009*Math.cos(j*2.63+s);
      const L=.009*(1.5+Math.sin(j*2.06));
      rod(j%3?fleck:orange,[a-L,y,.173],[a+L,y+.002,.173],.0044,5,.001);
    }
    pressing(iron,s*.134,.986,.174,.256,.142,.023,.019);
    for(const t of sides) for(const v of sides) stud(s*.134+t*.101,.986+v*.047,.198,bolt,.011);
    box(brass,[s*.108,.988,.226],[.044,.102,.061],.008);
    box(iron,[s*.017,.979,.236],[.022,.059,.089],.005);
    root.add(finish(s===1?'Right door leaf':'Left door leaf',[s*.60,0,.224]));
  }
  rod(bolt,[-.168,.988,.223],[.227,.988,.223],.026,12);
  rod(brass,[.207,.988,.223],[.207,.988,.3],.015,10);
  bead(polish,[.207,.988,.306],[.026,.025,.026],10);
  root.add(finish('Sliding steel bolt',[.207,.988,.223]));

  // Riveted brass padlock hangs through a pair of interlocking lugs.
  tube(bolt,[[-.039,.91,.273],[-.039,.98,.273],[-.026,1.009,.273],[.017,1.013,.273],
    [.038,.991,.273],[.038,.911,.273]],.011,16,7);
  pressing(brass,0,.871,.241,.115,.101,.056,.014);
  pressing(polish,0,.871,.296,.106,.085,.006,.013);
  stud(0,.881,.299,dark,.012);
  box(dark,[0,.862,.304],[.012,.029,.007],.002);
  root.add(finish('Removable brass padlock',[0,.979,.273]));
  return root;
}
