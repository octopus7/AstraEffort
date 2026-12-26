import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Four metres along X with flush cut ends. Seat feet on the deck at Y=1 m.
// Centre on a 3.40 m platform. Track centre is 3.35 m from column line.
export const view=[.96,.285,.795];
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

  root.name='Lantern roof, platform shelter';
  const green=mat('Deep rail green castings',0x235951,.39,.39),
    iron=mat('Oil blacked iron web',0x1c393a,.37,.42),
    edge=mat('Edge of green enamel',0x478578,.24,.42),
    pale=mat('Butter cream fascia boards',0xe6c895,.04,.54),
    shadow=mat('Fascia in shadow',0xd6b381,.05,.58),
    gold=mat('Polished collar lips',0xd6a452,.63,.32),
    bronze=mat('Bronze tie bolts',0xa36e39,.53,.48),
    slates=[0x3f6976,0x446e7b,0x4d7780,0x4d7381].map((c,i)=>mat('Blue zinc sheet '+(i+1),c,.4,.46)),
    seam=mat('Weathered standing seams',0x73999b,.48,.4),
    oak=mat('Oiled beam ends',0x925e3c,.01,.63),
    timber=mat('Ochre pine rafters',0xc48b52,.04,.55),
    glass=mat('Rolled sea green glazing',0x76b1b5,.19,.18),
    moon=mat('Clouded clerestory glass',0xb4ced0,.32,.22),
    patina=mat('Oxidised copper ridge',0x589980,.49,.36);
  glass.transparent=true;
  glass.opacity=.67;
  // Circular tracery within the spandrels. Wheel and tangent strips lie in YZ.
  function ring(m,x,y,z,r,w,d,n=24) {
    const outer=new THREE.Shape(),hole=new THREE.Path();
    outer.absarc(0,0,r,0,pi*2,false);
    hole.absarc(0,0,r-w,0,pi*2,true);
    outer.holes.push(hole);
    const g=new THREE.ExtrudeGeometry(outer,{curveSegments:n/2,depth:d,bevelEnabled:false});
    g.translate(0,0,-d/2);
    add(m,g,x,y,z,[0,pi*.5,0]);
  }
  function bracket(m,x,s,y,z,R,w,d) {
    const xy=[];
    for(let i=0;i<=16;i++) {
      let a=.49+(pi/2-.49)*i/16;
      xy.push([R*Math.cos(a),R*Math.sin(a)]);
    }
    for(let i=16;i>=0;i--) {
      let a=.49+(pi/2-.49)*i/16;
      xy.push([(R-w)*Math.cos(a),(R-w)*Math.sin(a)]);
    }
    const shape=new THREE.Shape(xy.map(([a,b])=>new THREE.Vector2(a,b)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});
    g.translate(0,0,-d/2);
    add(m,g,x,y,z,[0,s*pi/2,0]);
  }
  // Tapered, fluted cast-iron rainwater columns and transverse hammer beams.
  for(const x of [-1.25,1.25]) {
    box(iron,x,.04,0,.495,.08,.495,.014);
    box(green,x,.111,0,.42,.088,.42,.012);
    for(const f of [-1,1]) for(const s of [-1,1]) {
      rod(bronze,[x+.166*f,.154,.166*s],[x+.166*f,.181,.166*s],.028,6);
    }
    const column=(m,a,b,r,R=r,n=16)=>rod(m,[x,a,0],[x,b,0],r,n,R);
    column(iron,.148,.198,.218,.196,8);
    column(edge,.198,.235,.199,.18,8);
    column(green,.235,.679,.18,.158,8);
    column(iron,.679,.715,.164,.183,8);
    column(gold,.715,.747,.179,.179,12);
    column(green,.747,.845,.174,.118,16);
    column(edge,.844,.882,.133,.121);
    column(green,.881,2.03,.109,.094);
    for(let i=0;i<10;i++) {
      const t=i*pi/5,a=Math.sin(t),b=Math.cos(t);
      rod(green,[x+.106*a,.91,.106*b],[x+.094*a,2.015,.094*b],.014,6,.011);
    }
    column(gold,2.028,2.063,.113);
    column(iron,2.063,2.11,.134,.134,12);
    column(green,2.11,2.583,.129,.139,8);
    column(edge,2.583,2.719,.139,.221,8);
    column(gold,2.718,2.76,.224,.222,8);
    column(iron,2.759,2.798,.238,.238,8);
    box(green,x,2.828,0,.414,.102,.433,.017);
    box(iron,x,2.912,0,.184,.132,3.248,.013);
    box(edge,x,2.969,0,.218,.046,3.255,.006);
    box(green,x,2.844,0,.207,.04,3.221,.008);
    box(gold,x,2.856,0,.216,.02,3.12);
    box(iron,x,3.263,0,.126,.6,.132,.008);
    for(const s of [-1,1]) {
      // Arch from the capital to the projecting eave, backed with cast rings.
      bracket(green,x,s,1.368,1.429*s,1.49,.087,.085);
      bracket(edge,x,s,1.368,1.429*s,1.425,.035,.133);
      beam(green,[x,2.096,.061*s],[x,2.319,.361*s],.108,.087,.006);
      rod(gold,[x-.083,2.118,.159*s],[x+.083,2.118,.159*s],.032,8);
      ring(green,x,2.561,.381*s,.249,.044,.073);
      ring(green,x,2.706,.845*s,.118,.031,.068,16);
      ring(gold,x,2.561,.381*s,.064,.026,.101,12);
      for(let k=0;k<3;k++) {
        const ang=k*pi/3+.18,dy=.216*Math.cos(ang),dz=.216*Math.sin(ang);
        rod(green,[x,2.561+dy,(.381+dz)*s],[x,2.561-dy,(.381-dz)*s],.018,6);
      }
      beam(green,[x,3.49,0],[x,3.02,1.588*s],.159,.101,.008);
      beam(green,[x,2.978,.03*s],[x,3.267,.743*s],.095,.072);
      beam(green,[x,3.267,.743*s],[x,2.973,1.103*s],.084,.064);
      rod(bronze,[x,3.252,.763*s],[x,2.966,.763*s],.019,8);
      for(const [y,z] of [[2.925,1.531],[2.912,.766],[2.919,.137],[3.247,.745]]) {
        rod(gold,[x-.107,y,z*s],[x+.107,y,z*s],.029,8);
      }
      // Longitudinal wind bracing between paired station columns.
      beam(green,[x,2.336,0],[x+.684*s,2.861,0],.081,.08,.007);
      rod(bronze,[x,2.585,0],[x+.381*s,2.846,0],.019,7);
    }
  }
  box(iron,0,2.919,0,4,.129,.174,.009);
  box(edge,0,2.858,0,4,.034,.199,.005);
  const angle=Math.atan(.33),rise=t=>3.714-.33*t;
  const roof=(m,x,s,a,b,w,h,lift=0,bevel=0)=>{
    const z=.5*(a+b);
    box(m,x,rise(z)+lift,s*z,w,h,(b-a)/Math.cos(angle),bevel,[s*angle,0,0]);
  };
  // Flush standing seam roof with a long strip skylight on both pitches.
  for(const s of [-1,1]) {
    for(let i=0;i<8;i++) {
      const x=-1.75+i*.5;
      roof(slates[(i+3+s)%4],x,s,.183,.551,.5,.061);
      roof(glass,x,s,.551,1.147,.5,.024);
      roof(slates[(i*3+2+s)%4],x,s,1.147,1.637,.5,.063);
    }
    for(let i=0;i<9;i++) {
      const x=i===0?-1.963:i===8?1.963:i*.5-2;
      roof(i===0||i===8?green:timber,x,s,.035,1.631,.073,.104,-.074,.006);
      roof(seam,x,s,.169,1.65,.042,.061,.036,.006);
    }
    for(let z of [.548,1.153,1.574]) {
      box(green,0,rise(z)-.117,z*s,4,.114,.093,.009);
      box(seam,0,rise(z)+.037,z*s,4,.046,.055,.005,[s*angle,0,0]);
    }
    box(oak,0,3.088,1.567*s,3.981,.139,.118);
    box(green,0,3.121,1.654*s,4,.142,.131,.009);
    box(patina,0,3.166,1.696*s,4,.065,.092,.011);
    box(iron,0,3.014,1.597*s,4,.097,.083,.004);
    // Alternating ogee fretwork cut into ochre valance boards.
    for(let i=0;i<24;i++) {
      const x=-2+(i+.5)/6;
      const p=[[-.081,3.041],[.081,3.041],[.081,2.918],[.05,2.914],[.028,2.864],[0,2.844],[-.028,2.864],[-.05,2.914],[-.081,2.918]];
      panel(i%6===1?shadow:pale,p.map(([dx,y])=>[x+dx,y]),1.654*s,.051,.002);
    }
    box(gold,0,3.035,1.689*s,4,.023,.038);
  }
  // A ventilated raised ridge light, glazed below its half round roll cap.
  box(iron,0,3.665,0,4,.139,.408,.012);
  box(moon,0,3.804,0,3.984,.177,.353);
  for(const s of [-1,1]) {
    box(green,0,3.893,.196*s,4,.074,.071,.008);
    for(let i=0;i<=12;i++) box(green,(i-6)*.329,3.793,.183*s,.043,.186,.035);
    box(patina,0,3.94,.129*s,4,.073,.295,.009,[s*.389,0,0]);
    box(gold,0,3.878,.247*s,4,.024,.039);
  }
  rod(green,[-2,3.993,0],[2,3.993,0],.052,12);
  for(let i=-3;i<=3;i++) rod(gold,[i*.5-.024,3.993,0],[i*.5+.024,3.993,0],.059,12);
  return finish();
}
