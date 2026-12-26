import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const pi = Math.PI, tau = 2*pi;
const material = (name,color,metalness=.42,roughness=.39) =>
  new THREE.MeshStandardMaterial({name,color,metalness,roughness});
function group(name,parent,p=V()) {
  const g=new THREE.Group();
  g.name=name; g.position.copy(p);
  if(parent) parent.add(g);
  return g;
}
function workbench() {
  const batches=new Map();
  function add(mat,geometry,p=V()) {
    geometry.translate(p.x,p.y,p.z);
    if(!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(geometry.index?geometry.toNonIndexed():geometry);
  }
  function flush(to) {
    for (const [mat,geos] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),mat);
      mesh.name=mat.name;
      to.add(mesh);
    }
    batches.clear();
  }
  function box(m,p,w,h,d,bevel=0,angle=0) {
    const geo=bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new THREE.BoxGeometry(w,h,d);
    add(m,geo.rotateZ(angle),p);
  }
  function rod(m,a,b,r,q=r,sides=10,open=false) {
    const g=new THREE.CylinderGeometry(q,r,a.distanceTo(b),sides,1,open);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1),b.clone().sub(a).normalize()));
    add(m,g,a.clone().lerp(b,.5));
  }
  function tube(m,pts,r,steps=14,n=7) {
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),steps,r,n));
  }
  function sphere(m,p,x,y=x,z=x,n=10) {
    add(m,new THREE.SphereGeometry(1,n,6).scale(x,y,z),p);
  }
  function ring(m,p,r,t,s=24,n=6) {
    add(m,new THREE.TorusGeometry(r,t,n,s),p);
  }
  return {add,flush,box,rod,tube,sphere,ring};
}

// 4 m factory opening, datum y=0, x=-2..2 at the outer edges of the jamb feet.
// The four 850 mm leaves park behind the street face (+Z), folding into the yard.
export const view=[.52,.43,1];
const pitch=.85;
export function setFold(root,fraction) {
  const angle=Math.max(0,Math.min(1,fraction))*pi*82/180;
  for (const [name,s] of [['West',1],['East',-1]]) {
    root.getObjectByName(name+' jamb pivot').rotation.y=s*angle;
    root.getObjectByName(name+' knuckle').rotation.y=-2*s*angle;
  }
  root.updateMatrixWorld(true);
}
export function setState(root,active) { setFold(root,active?1:34/82); }

export function createProp() {
  const root=group('Four leaf folding foundry gate');
  const {add,flush,box,rod,tube,sphere,ring}=workbench();
  const teal=material('Dark teal stove enamel',0x255052,.38,.31),
    jade=material('Aged green painted iron',0x37736d,.36,.37),
    shadow=material('Deep green panel recesses',0x182f35,.43,.45),
    iron=material('Blue black wrought iron',0x344952,.64,.43),
    steel=material('Worn hinge steel',0x8b9492,.72,.34),
    bronze=material('Aged bronze sockets',0x986337,.64,.39),
    gold=material('Burnished brass',0xd7a353,.7,.28),
    pale=material('Bright spear facets',0xe9c37a,.64,.31);
  const column=(m,x,y0,y1,z,r,q=r,n=10)=>rod(m,V(x,y0,z),V(x,y1,z),r,q,n);
  function bolt(x,y,z,s=1,r=.013) {
    rod(gold,V(x,y,z),V(x,y,z+s*.011),r,r*.84,6);
  }
  // Spears have four hollow-ground faces over a short, heavier neck.
  function spear(x,y,z,k) {
    column(bronze,x,y,y+.055*k,z,.028*k,.025*k,8);
    column(gold,x,y+.045*k,y+.065*k,z,.038*k,.034*k,8);
    column(gold,x,y+.061*k,y+.12*k,z,.014*k,.053*k,4);
    column(pale,x,y+.12*k,y+.242*k,z,.053*k,.001*k,4);
  }
  for(const s of [-1,1]) {
    const x=s*1.855;
    box(shadow,V(x,.048),.29,.096,.34,.016);
    box(teal,V(x,.169),.262,.185,.303,.014);
    box(jade,V(x,.276),.284,.047,.327,.01);
    box(bronze,V(x,.307),.249,.022,.285,.006);
    box(teal,V(x,1.315),.209,2.035,.235,.012);
    for(const f of [-1,1]) {
      box(shadow,V(x,1.325,f*.119),.137,1.799,.01);
      box(jade,V(x,1.329,f*.125),.104,1.731,.015,.006);
      box(teal,V(x,1.329,f*.133),.042,1.595,.011);
      for(const y of [.157,.535,2.099])bolt(x,y,f*(y<.2?.151:.14),f,.021);
      box(shadow,V(x+f*.105,1.325),.012,1.805,.134);
      box(jade,V(x+f*.111,1.325),.012,1.737,.101);
    }
    box(bronze,V(x,2.291),.24,.031,.266,.006);
    box(jade,V(x,2.35),.264,.097,.29,.013);
    box(shadow,V(x,2.421),.288,.055,.32,.011);
    const cap=new THREE.CylinderGeometry(.068,.203,.091,4).rotateY(pi/4);
    add(teal,cap,V(x,2.488));
    column(gold,x,2.52,2.558,0,.079,.071,16);
    column(iron,x,2.558,2.607,0,.054,.075,14);
    sphere(gold,V(x,2.646),.086,.103,.086,14);
    column(bronze,x,2.628,2.646,0,.089,.089,16);
    column(pale,x,2.73,2.782,0,.031,.005,8);
    // Pintles and anchor straps are fixed to the jamb.
    for (const y of [.354,1.031,1.908]) {
      box(iron,V(x-s*.069,y,-.061),.167,.092,.204,.009);
      column(bronze,s*1.7,y-.079,y+.079,-.125,.045,.045,12);
      column(gold,s*1.7,y+.059,y+.075,-.125,.047,.047,12);
      column(steel,s*1.7,y-.103,y+.103,-.125,.029);
    }
  }
  flush(root);

  function decorateLeaf(to,s,inner) {
    const z=-.056;
    const coord=(x,y,d=0)=>V(x*s,y,z+d);
    const beam=(m,x,y,w,h,d,b=0,off=0)=>box(m,coord(x,y,off),w,h,d,b);
    const mid=pitch*.5;
    function crest(x) {
      const u=(inner?1:0)+x/pitch;
      return 2.012+.334*(1-Math.cos(u*pi/2))*.5;
    }
    // Cast kicking plate with an inset lozenge stamped into each face.
    beam(teal,mid,.374,.742,.484,.046,.012);
    for (const f of [-1,1]) {
      beam(shadow,mid,.374,.671,.39,.014,0,f*.024);
      beam(jade,mid,.374,.614,.342,.016,0,f*.03);
      beam(teal,mid,.374,.588,.312,.014,.005,f*.035);
      for (const x of [.177,.673]) for(const y of [.265,.485])
        bolt(s*x,y,z+f*.04,f,.012);
      for (let j=0;j<4;j++){
        const a=[[.425,.245],[.615,.374],[.425,.503],[.235,.374],[.425,.245]];
        const p=coord(...a[j],f*.043),q=coord(...a[j+1],f*.043);
        rod(f===1?bronze:jade,p,q,.008,.008,6,true);
      }
      rod(iron,coord(mid,.374,f*.041),coord(mid,.374,f*.058),.061,.05,8);
      rod(gold,coord(mid,.374,f*.056),coord(mid,.374,f*.07),.034,.021,8);
    }
    for (const y of [.137,.616,.91]) {
      beam(jade,mid,y,.783,.054,.071,.008);
      beam(bronze,mid,y+.023,.764,.012,.074);
    }
    // Knuckle-side stiles, rising arched head rail and gilded arris.
    for (const x of [.058,.792]) {
      const h=crest(x);
      beam(teal,x,(h+.137)*.5,.061,h-.071,.077,.008);
      for(const y of [.146,.617,.917,h]) {
        beam(iron,x,y,.075,.07,.091);
        bolt(s*x,y,z+.046,1,.017);
        bolt(s*x,y,z-.046,-1,.017);
      }
      spear(s*x,h+.038,z,1.02);
    }
    const rail=[];
    for(let j=0;j<=8;j++){
      const x=.048+j*.754/8;
      rail.push(coord(x,crest(x)));
    }
    tube(jade,rail,.037,12,8);
    for(const k of [-1,1])tube(gold,rail.map(p=>p.clone().add(V(0,.011,.033*k))),.0055,10,5);
    // Paired C-scrolls and a lock ring fill the shallow frieze below the pickets.
    ring(bronze,coord(mid,.767),.116,.016,22,7);
    for (const k of [-1,1]) {
      const pts=[[.357,.642],[.324,.727],[.229,.855],[.14,.844],[.117,.767],
        [.16,.719],[.215,.74],[.199,.787]];
      tube(iron,pts.map(([x,y])=>coord(mid+x*k,y)),.014,19,6);
      sphere(gold,coord(mid+.199*k,.787),.022,.022,.018,8);
    }
    for(let j=1;j<5;j++) {
      const x=.058+j*.1468,h=crest(x);
      beam(iron,x,(h+.91)*.5,.029,h-.892,.034);
      for(const y of [1.013,h-.093]){
        column(bronze,x*s,y-.034,y+.019,z,.027,.027,8);
        column(gold,x*s,y+.017,y+.033,z,.032,.028,8);
      }
      const y=1.31+(j===1||j===4?.125:0);
      column(jade,x*s,y-.102,y,z,.018,.047,6);
      column(jade,x*s,y,y+.102,z,.047,.018,6);
      column(gold,x*s,y-.014,y+.014,z,.049,.049,6);
      spear(s*x,h+.025,z,.806);
    }

    if(!inner) {
      // Copper hinge sleeves bridge the gap between the two folding leaves.
      for(const [x,ys] of [[0,[.354,1.031,1.908]],[pitch,[.259,.895,1.532,2.026]]]) {
        for(const y of ys) {
          const sign=x===0?1:-1;
          beam(iron,x+.054*sign,y,.126,.067,.04,0,.04);
          column(steel,x*s,y-.106,y+.106,0,.023);
          column(bronze,x*s,y-.071,y+.071,0,.035,.035,12);
          for(const f of [-1,1])
            column(gold,x*s,y+f*.071-.009,y+f*.071+.009,0,.039,.039);
        }
      }
    } else {
      for(const y of [.259,.895,1.532,2.026]){
        beam(teal,.05,y-.071,.122,.047,.035,0,.043);
        column(steel,0,y-.102,y-.073,0,.033);
      }
      // Pull handles, key escutcheons and the rolling centre shoe.
      for(const f of [-1,1]){
        beam(iron,.783,1.212,.091,.344,.024,.009,f*.044);
        for (const y of [1.121,1.331])
          rod(bronze,coord(.786,y,f*.05),coord(.786,y,f*.081),.033,.023);
        tube(gold,[coord(.786,1.12,f*.068),coord(.786,1.146,f*.137),
          coord(.786,1.29,f*.137),coord(.786,1.331,f*.068)],.0145,12,8);
        bolt(s*.786,1.075,z+.052*f,f,.013);
      }
      const wx=s*.681;
      box(iron,V(wx,.123,z),.108,.047,.087,.007);
      rod(iron,V(wx,.069,z-.026),V(wx,.069,z+.026),.069,.069,20);
      rod(steel,V(wx,.069,z-.048),V(wx,.069,z+.048),.042,.042,16);
      for(const f of [-1,1])bolt(wx,.069,z+f*.047,f,.021);
      if(s===1) {
        for(const y of [.212,.513])beam(bronze,.756,y,.061,.053,.068,.005,.051);
        column(steel,s*.756,.073,.586,z+.067,.014);
        rod(gold,coord(.756,.575,.067),coord(.672,.575,.067),.017);
      }
    }
    flush(to);
  }

  for (const [name,s] of [['West',1],['East',-1]]) {
    const outer=group(name+' jamb pivot',root,V(-s*1.7,0,-.125));
    decorateLeaf(outer,s,false);
    const inner=group(name+' knuckle',outer,V(s*pitch,0,0));
    decorateLeaf(inner,s,true);
  }
  setState(root,false);
  return root;
}
