import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Station vestibule. The central double leaf gives 1.74 m of clear passage.
// The exterior of the ticket hall is +Z, with a projecting glazed marquise.
export const view=[.455,.235,1];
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
    add(m,b>.007?new RoundedBoxGeometry(w,h,d,1,bevel):new THREE.BoxGeometry(w,h,d),x,y,z,rotation);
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
  const iron=mat('Brunswick green wrought iron',0x21524f,.38,.36),
    black=mat('Deep green iron recesses',0x19393b,.29,.45),
    mint=mat('Patinated copper flashing',0x46867b,.48,.39),
    door=mat('Bottle green painted oak',0x2e6a60,.08,.42),
    bevel=mat('Pale green mouldings',0x528478,.14,.48),
    brass=mat('Burnished brass furniture',0xd89a46,.68,.29),
    bronze=mat('Weathered bronze fittings',0x9c6333,.53,.48),
    sill=mat('Bush hammered granite',0x796f64),
    stone=mat('Honey sandstone',0xd5ad7b),
    ashlar=mat('Cream Portland stone',0xeac798),
    shade=mat('Aged stone in reveals',0xa57c59),
    mortar=mat('Lime joints',0xb3957d),
    terra=[0xab513a,0x974632,0xb65c42,0x9c513b,0xc16a4c].map((color,i)=>mat('Pressed red brick '+(1+i),color)),
    glass=mat('Blue smoked door glass',0x365967,.24,.2),
    pane=mat('Sky in clerestory glazing',0x69929b,.31,.21),
    vitreous=mat('Amber margin glass',0xe5a54b,.15,.24),
    face=mat('Ivory enamel dial',0xffe4b0,.07,.32),
    hands=mat('Blued steel clock hands',0x202c33,.45,.33),
    roofglass=mat('Rolled aqua canopy glass',0x76acac,.21,.2);
  roofglass.transparent=true;
  roofglass.opacity=.68;
  root.name='The station entrance';
  const spring=2.63;
  // Threshold and rusticated piers, with alternating headers returned at the corners.
  box(sill,0,.045,.12,2.85,.09,1.32,.018);
  box(stone,0,.083,.042,2.78,.035,1.05,.01);
  for(const s of [-1,1]) {
    const x=s*1.774;
    box(sill,x,.113,0,.94,.226,1.23,.023);
    box(shade,x,.245,0,.88,.057,1.16,.009);
    box(stone,x,.43,0,.81,.324,1.102,.019);
    box(ashlar,x,.614,0,.865,.085,1.17,.013);
    box(mortar,x,1.57,0,.696,1.84,.982);
    for(let j=0;j<16;j++) {
      const y=.653+.115*j+.0575;
      const cols=j%2?[.172,.36,.172]:[.358,.358];
      let xp=-.365;
      for(let i=0;i<cols.length;i++) {
        const w=cols[i];
        for(const f of [-1,1]) {
          box(terra[(i*3+j*7+j*j+2*s+f+16)%5],x+xp+w*.5,y,.501*f,w,.105,.032);
        }
        xp+=w+.014;
      }
      const ds=j%2?[.326,.326,.326]:[.15,.33,.33,.15];
      let zp=-.501;
      for(let i=0;i<ds.length;i++) {
        const d=ds[i];
        box(terra[(i*7+j*11+s+10)%5],x+.35*s,y,zp+d*.5,.03,.106,d);
        zp+=d+.012;
      }
    }
    for(const f of [-1,1]) {
      box(shade,x-.269*s,1.55,.489*f,.178,1.79,.125,.012);
      for(let j=0;j<6;j++) box(j%2?stone:ashlar,x-.267*s,.8+j*.296,.538*f,.19,.286,.101,.007);
      box(iron,1.255*s,1.487,.22*f,.076,2.34,.091,.009);
    }
    box(stone,x,2.43,0,.8,.108,1.10,.013);
    box(shade,x,2.517,0,.86,.075,1.13,.014);
    box(ashlar,x,2.596,0,.945,.102,1.24,.012);
    box(terra[1],s*1.986,2.854,0,.33,.422,.992,.01);
    box(stone,s*2.01,3.037,0,.39,.13,1.087,.014);
    box(mint,s*2.02,3.137,0,.439,.079,1.164,.015);
  }
  // Recessed oak leaves, coloured sidelights, raised panels and return handles.
  box(black,0,1.357,0,2.837,2.532,.272);
  for(const s of [-1,1]) {
    const x=.464*s;
    for(const f of [-1,1]) {
      box(door,x,1.337,.148*f,.9,2.464,.055,.015);
      box(black,x,.533,.174*f,.723,.526,.039,.013);
      box(bevel,x,.534,.199*f,.633,.441,.029,.012);
      box(door,x,.535,.224*f,.585,.394,.034,.014);
      box(bronze,x,.207,.185*f,.805,.125,.027,.006);
      box(brass,x,.259,.198*f,.801,.016,.009);
      box(black,x,1.641,.187*f,.719,1.449,.045,.01);
      box(brass,x,1.642,.21*f,.667,1.394,.023,.006);
      box(glass,x,1.535,.229*f,.626,1.119,.022);
      box(pane,x,2.205,.229*f,.622,.196,.024);
      box(iron,x,2.076,.244*f,.68,.052,.048,.006);
      box(iron,x,1.642,.247*f,.04,1.37,.035,.004);
      box(bevel,x,.85,.19*f,.769,.056,.087,.007);
      box(iron,1.148*s,1.33,.155*f,.411,2.46,.096);
      box(black,1.148*s,.521,.226*f,.273,.647,.044,.01);
      box(door,1.148*s,.521,.25*f,.216,.57,.026,.009);
      box(pane,1.148*s,1.646,.219*f,.254,1.379,.036);
      for(const y of [1.164,1.673,2.182]) {
        box(vitreous,1.148*s,y,.242*f,.225,.14,.028);
        for(const e of [-1,1]) box(iron,1.148*s,y+e*.081,.265*f,.254,.026,.039);
      }
      box(door,.938*s,1.27,.194*f,.104,2.35,.146,.013);
      box(black,.938*s,.296,.21*f,.151,.34,.16,.009);
      box(brass,.938*s,2.347,.204*f,.15,.065,.146,.009);
      box(bronze,.093*s,1.14,.197*f,.081,.413,.051,.012);
      for(const y of [1.018,1.296]) {
        rod(brass,[.093*s,y,.208*f],[.093*s,y,.303*f],.036,12,.026);
      }
      rod(brass,[.093*s,.994,.298*f],[.093*s,1.32,.298*f],.022,12);
      for(const y of [.44,1.87]) box(bronze,.858*s,y,.208*f,.069,.172,.047,.009);
    }
  }
  for(const f of [-1,1]) {
    box(black,0,1.306,.213*f,.051,2.417,.071,.005);
    box(iron,0,2.515,.191*f,2.834,.221,.267,.008);
    box(mint,0,2.432,.319*f,2.825,.048,.095,.007);
    box(brass,0,2.575,.313*f,2.818,.022,.045);
  }
  // Radiating brick arch and individual pale voussoirs under a copper weather cap.
  arc(mortar,0,spring,0,0,pi,1.306,2.003,.932,54);
  for(let i=0;i<35;i++) {
    const a=i*pi/35+.003,b=(i+1)*pi/35-.003;
    arc(terra[(i*3+i*i)%5],0,spring,0,a,b,1.641,1.997,1.01,2,.004);
  }
  arc(shade,0,spring,0,0,pi,1.363,1.7,1.035,48);
  for(let i=0;i<19;i++) {
    const a=i*pi/19+.005,b=(i+1)*pi/19-.005,k=i===9;
    arc(k||i%3?ashlar:stone,0,spring,0,a,b,k?1.327:1.394,k?1.939:1.669,k?1.205:1.114,3,.009);
  }
  arc(stone,0,spring,0,0,pi,1.96,2.054,1.095,54);
  arc(iron,0,spring,0,0,pi,2.052,2.132,1.187,60);
  arc(mint,0,spring,0,0,pi,2.118,2.163,1.24,60);
  for(let i=1;i<16;i++) {
    let t=i*pi/16;
    rod(iron,[2.165*Math.cos(t),spring+2.165*Math.sin(t),-.594],[2.165*Math.cos(t),spring+2.165*Math.sin(t),.594],.017,6);
  }
  // Radial leaded fanlight and a station clock shared by both facades.
  for(let i=0;i<12;i++){
    const a=i*pi/12,b=(i+1)*pi/12;
    arc(i%3?pane:glass,0,spring,0,a,b,.022,1.346,.159,5);
    arc(vitreous,0,spring,0,a,b,1.109,1.278,.232,5);
  }
  arc(iron,0,spring,0,0,pi,1.262,1.414,.818,54);
  arc(brass,0,spring,0,0,pi,1.296,1.325,.872,54);
  arc(black,0,spring,0,0,pi,1.074,1.121,.33,48);
  for(let i=0;i<=12;i++){
    let t=i*pi/12;
    beam(iron,[0,spring,0],[1.3*Math.cos(t),spring+1.3*Math.sin(t),0],.046,.29);
  }
  const cy=3.226;
  rod(black,[0,cy,-.224],[0,cy,.224],.532,56);
  for(const f of [-1,1]) {
    function disk(m,r,z,d) {rod(m,[0,cy,z*f],[0,cy,(z+d)*f],r,56);}
    disk(iron,.502,.199,.101);
    disk(brass,.474,.292,.042);
    disk(hands,.439,.322,.03);
    disk(face,.411,.347,.022);
    for(let i=0;i<24;i++) {
      let t=i*pi/12;
      box(hands,.352*Math.sin(t),cy+.352*Math.cos(t),.378*f,i%2?.011:.024,i%2?.033:.074,.015,0,[0,0,-t]);
    }
    for(const [t,r,w] of [[-1.05,.221,.048],[.59,.323,.028]]) {
      const tx=Math.sin(t)*f,ty=Math.cos(t);
      beam(hands,[-tx*.05,cy-ty*.05,.393*f],[tx*r,cy+ty*r,.393*f],w,.024);
    }
    disk(brass,.047,.402,.035);
    box(iron,0,2.695,.271*f,2.715,.132,.236,.016);
    box(mint,0,2.759,.331*f,2.709,.046,.177,.008);
  }
  // Projecting glazed canopy with cast scroll spandrels, hanging tie rods and gutter.
  for(let i=-3;i<=3;i++) {
    const x=i*.492;
    if(i!==3) box(roofglass,x+.246,2.487,.904,.473,.035,.982,.006,[.117,0,0]);
    beam(iron,[x,2.559,.385],[x,2.437,1.43],.06,.065,.009);
    rod(mint,[x,2.596,.385],[x,2.475,1.43],.017,8);
  }
  box(iron,0,2.409,1.43,3.16,.128,.107,.018);
  box(mint,0,2.475,1.439,3.196,.048,.149,.012);
  box(brass,0,2.361,1.482,3.137,.016,.031,.005);
  for(const s of [-1,1]) {
    const x=1.478*s;
    box(iron,x,2.159,.61,.126,.727,.113,.012);
    rod(iron,[x,1.828,.631],[x,2.417,1.396],.031,10);
    for(const z of [.838,1.137]) {
      const r=z<1?.178:.076;
      const ring=new THREE.TorusGeometry(r,.014,6,22);
      add(iron,ring,x,2.466-r,z,[0,pi*.5,0]);
    }
    rod(bronze,[x,2.464,1.432],[x,3.383,.557],.016,8);
    rod(brass,[x,2.876,1.04],[x,3.047,.878],.03,10);
    for(const [y,z] of [[3.395,.572],[2.481,1.418],[1.842,.64]]) {
      rod(brass,[x-.06,y,z],[x+.06,y,z],.046,12);
    }
  }
  for(const gs of parts.values()) for(const g of gs) g.translate(0,0,-.44675);
  return finish();
}
