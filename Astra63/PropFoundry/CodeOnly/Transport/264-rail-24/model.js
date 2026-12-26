import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Four metre side platform. Snap at X +/-2. Y=0 on the sleeper datum.
// The track-facing nosing is Z=+1.70. Its edge clears a track at Z=+3.35 by
// 1.65 m. The 3.4 m deep deck is level at Y=1 and takes centre-line posts.
export const view=[.615,.55,1];
export function createProp() {
  const root = new THREE.Group();
  const parts = new Map(), pi = Math.PI, V = THREE.Vector3;
  function mat(name,color,metalness=0,roughness=.72) {
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness});
    m.name=name;
    return m;
  }
  function add(m,g,x=0,y=0,z=0,rotation) {
    if(rotation) {
      if(rotation.isQuaternion) g.applyQuaternion(rotation);
      else g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]);
    }
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function finish() {
    for(const [m,gs] of parts) {
      const geo=mergeGeometries(gs,false);
      const obj=new THREE.Mesh(geo,m);
      obj.name=m.name;
      root.add(obj);
    }
    return root;
  }
  function box(m,x,y,z,w,h,d,b=0,rotation) {
    const bevel=Math.min(b,w*.43,h*.43,d*.43);
    add(m,b?new RoundedBoxGeometry(w,h,d,1,bevel):new THREE.BoxGeometry(w,h,d),x,y,z,rotation);
  }
  function rod(m,a,b,r,sides=10,r2=r) {
    const A=new V(...a),B=new V(...b),axis=B.clone().sub(A),center=A.lerp(B,.5);
    add(m,new THREE.CylinderGeometry(r2,r,axis.length(),sides),center.x,center.y,center.z,
      new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
  }
  function beam(m,a,b,w,d,bevel=0) {
    const A=new V(...a),B=new V(...b),axis=B.clone().sub(A),center=A.lerp(B,.5);
    box(m,center.x,center.y,center.z,w,axis.length(),d,bevel,
      new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
  }
  function panel(m,xy,z,depth,b=0) {
    const shape=new THREE.Shape(xy.map(([x,y])=>new THREE.Vector2(x,y)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1});
    add(m,geo,0,0,z-depth*.5+b);
  }
  function arc(m,x,y,z,a,b,r,R,d,n,bevel=0) {
    const p=[];
    for(let i=0;i<=n;i++) {
      let t=a+(b-a)*i/n;
      p.push([x+R*Math.cos(t),y+R*Math.sin(t)]);
    }
    for(let i=n;i>=0;i--) {
      let t=a+(b-a)*i/n;
      p.push([x+r*Math.cos(t),y+r*Math.sin(t)]);
    }
    panel(m,p,z,d,bevel);
  }
  root.name='Side platform with a cast iron back rail';
  const mortar=mat('Buff lime mortar',0xa78772),
    foot=mat('Damp blue basalt',0x625e5a),
    bed=mat('Bedded sand and ash',0x787067),
    archMortar=mat('Soot in the joints',0x775148),
    dark=mat('Unlit drainage channels',0x283439,.08,.8),
    grating=mat('Iron drain bars',0x41575a,.38,.54),
    pale=mat('Limestone dressings',0xc69e6f),
    lintel=mat('Granite imposts',0xb58762),
    white=mat('Limewashed platform edge',0xd8cdaf,.0,.7),
    oxide=mat('Red sandstone inlay',0xac6543),
    iron=mat('Cast iron, Brunswick green',0x295950,.32,.43),
    enamel=mat('Green enamel rail',0x417970,.32,.37),
    deep=mat('Dark undercoat',0x1c4141,.37,.48),
    brass=mat('Buffed brass cappings',0xd39c50,.65,.29),
    bolt=mat('Aged bronze studs',0x96693e,.46,.49),
    stones=[0xa09385,0xb1a18d,0x9c8b7f,0xa89a88,0xb2a89a].map((color,i)=>mat('Walkway flagstone '+(i+1),color)),
    bricks=[0xa94d37,0xb15b3e,0xb45b44,0x974533,0xc46a48,0x9a543f].map((color,i)=>mat('Kiln fired red clay '+(i+1),color));
  // One consistent coursing grid passes around the returns and ends on bond.
  box(foot,0,.067,0,4,.134,3.221,.012);
  box(mortar,0,.469,0,3.931,.684,3.106);
  box(bed,0,.833,0,4,.08,3.264,.01);
  function bond(length,n,offset,cut) {
    const pitch=length/n;
    for(let i=0;i<n+offset;i++) {
      const left=Math.max(-length*.5,-length*.5+(i-offset*.5)*pitch);
      const right=Math.min(length*.5,-length*.5+(i+1-offset*.5)*pitch);
      cut((left+right)/2,right-left-.011,i);
    }
  }
  for(const s of [-1,1]) {
    for(let j=0;j<7;j++) {
      const y=.1835+j*.095;
      bond(4,12,j%2,(x,w,i)=>{
        const k=(i*i+j*7+5*i*j+3*i+s+20)%6;
        box(bricks[k],x,y,s*1.564,w,.085,.07);
      });
      bond(3.111,10,(j+1)%2,(z,d,i)=>{
        const k=(3*j+j*i+i+2*i*i+7+s)%6;
        box(bricks[k],1.972*s,y,z,.044,.085,d);
      });
    }
    box(lintel,0,.827,1.593*s,4,.061,.113,.008);
    // Dark weep holes on each return with iron sill and louvres.
    for(let i=0;i<2;i++){
      const z=i?1.015:-1.015;
      box(dark,1.992*s,.453,z,.009,.208,.442);
      for(const d of [-1,1]) box(grating,1.997*s,.453,z+d*.207,.006,.216,.029);
      for(let k=0;k<5;k++) box(grating,1.997*s,.367+.043*k,z,.006,.018,.384);
    }
  }
  // Recessed arched ventilation bays. Soot-dark grilles suggest the vault below.
  for(let i=-1;i<=1;i++) {
    const x=i*4/3,sy=.258;
    const spandrel=[[x-.433,.116],[x+.433,.116]];
    for(let n=0;n<=24;n++) {
      const a=n*pi/24;
      spandrel.push([x+.433*Math.cos(a),sy+.433*Math.sin(a)]);
    }
    panel(dark,spandrel,1.601,.016);
    arc(archMortar,x,sy,1.613,0,pi,.418,.546,.035,33);
    arc(grating,x,sy,1.626,0,pi,.385,.425,.051,31);
    for(let k=0;k<13;k++) {
      const a=k*pi/13+.011,b=(k+1)*pi/13-.011,keystone=k===6;
      arc(keystone?pale:bricks[(k+i+7)%5],x,sy,1.62,a,b,keystone?.389:.427,keystone?.565:.549,keystone?.115:.081,2,.004);
    }
    for(const s of [-1,1]) {
      box(lintel,x+s*.479,.196,1.628,.141,.141,.077,.008);
      box(pale,x+s*.493,.257,1.644,.17,.049,.096,.006);
    }
    for(let k=-5;k<=5;k++){
      const z=1.623,dx=k*.069,top=sy+Math.sqrt(.402*.402-dx*dx);
      box(grating,x+dx,(top+.122)*.5,z,.021,top-.122,.028);
    }
    box(grating,x,.318,1.629,.819,.041,.042,.005);
    box(foot,x,.126,1.638,.806,.052,.088,.005);
    // Access vents in the service side of the retaining wall.
    box(lintel,x,.416,-1.607,.732,.355,.034,.011);
    box(deep,x,.416,-1.628,.648,.281,.026,.008);
    for(let j=0;j<5;j++) box(grating,x,.313+j*.051,-1.65,.598,.024,.055,0,[.41,0,0]);
  }
  // Broad sandstone flags. Small saw kerfs in the copings drain toward the face.
  box(bed,0,.923,0,4,.112,3.332);
  for(let i=0;i<6;i++) {
    bond(4,6,i%2,(x,w,k)=>{
      box(stones[(i*i+k*7+i*k+3*i)%5],x,.942,-.909+i*.35,w,.116,.339,.01);
    });
  }
  for(let i=0;i<8;i++) {
    const x=-1.75+i*.5;
    box(oxide,x,.936,1.148,.493,.124,.144,.008);
    box(lintel,x,.923,1.351,.491,.139,.251,.009);
    for(let j=0;j<4;j++) box(pale,x,.993,1.259+.061*j,.49,.014,.053);
    box(white,x,.933,1.585,.491,.134,.23,.011);
    box(stones[(i+2)%5],x,.936,-1.525,.49,.128,.35,.01);
  }
  box(deep,0,.977,-1.217,4,.025,.253);
  for(const s of [-1,1]) box(grating,0,.983,-1.217+.102*s,4,.033,.044);
  for(let i=0;i<80;i++) box(grating,-1.975+i*.05,.992,-1.216,.027,.016,.194);
  for(let i=0;i<4;i++) {
    const x=-1.5+i;
    box(grating,x,.991,-1.218,.069,.016,.207);
    for(const s of [-1,1]) rod(bolt,[x,.998,-1.218+s*.066],[x,1,-1.218+s*.066],.012,8);
  }
  // The wrought back rail is continuous across tile seams. Newels sit a half
  // panel in from each cut, so no caps or base plates duplicate at joints.
  const z=-1.532;
  box(iron,0,1.217,z,4,.069,.073,.006);
  box(deep,0,1.862,z,4,.071,.082,.006);
  rod(enamel,[-2,1.914,z],[2,1.914,z],.051,14);
  for(let i=0;i<4;i++){
    const x=i-1.5;
    box(deep,x,1.031,z,.254,.062,.244,.012);
    for(const s of [-1,1]) for(const f of [-1,1]) {
      rod(bolt,[x+s*.09,1.062,z+f*.085],[x+s*.09,1.077,z+f*.085],.016,6);
    }
    rod(iron,[x,1.058,z],[x,1.281,z],.116,8,.075);
    rod(enamel,[x,1.262,z],[x,1.297,z],.095,8);
    rod(iron,[x,1.293,z],[x,1.822,z],.067,8,.058);
    rod(brass,[x,1.773,z],[x,1.806,z],.072,12);
    rod(deep,[x,1.806,z],[x,1.948,z],.074,8,.089);
    rod(enamel,[x,1.948,z],[x,1.982,z],.102,8,.079);
    rod(brass,[x,1.982,z],[x,2.03,z],.071,12,.045);
    add(brass,new THREE.SphereGeometry(.047,10,6),x,2.042,z);
    for(const s of [-1,1]) {
      for(const f of [-1,1]) {
        beam(iron,[x+f*.039,1.541,z],[x+f*.223,1.541+s*.301,z],.03,.037);
      }
    }
    for(const f of [-1,1]) {
      box(iron,x+f*.217,1.541,z,.035,.624,.037);
      box(iron,x+f*.399,1.541,z,.035,.624,.037);
      box(enamel,x+f*.217,1.544,z,.096,.096,.049,.006,[0,0,pi*.25]);
      rod(brass,[x+f*.217,1.543,z-.038],[x+f*.217,1.543,z+.038],.029,8);
    }
  }
  return finish();
}
