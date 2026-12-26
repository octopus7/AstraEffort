import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.963,.357,1];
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
  function finish() {
    const prop = new THREE.Group();
    for(const [m,geos] of batches) {
      const part = new THREE.Mesh(mergeGeometries(geos),m);
      part.name = m.name;
      prop.add(part);
    }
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
  // Surface sampled along u and v. Preserve UVs for the painted panels and cloth.
  function sheet(m,nu,nv,P,wrap=false) {
    const geo=new THREE.BufferGeometry(),p=[],uv=[],idx=[];
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
      p.push(...P(i/nu,j/nv));
      uv.push(i/nu,j/nv);
      if(i<nu && j<nv) {
        const a=j*(nu+1)+i,b=a+nu+1;
        idx.push(a,a+1,b,b,a+1,b+1);
      }
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    if(wrap) {
      const N=geo.attributes.normal;
      for(let j=0;j<=nv;j++) {
        const a=j*(nu+1),b=a+nu;
        const n=new THREE.Vector3().fromBufferAttribute(N,a).add(new THREE.Vector3().fromBufferAttribute(N,b)).normalize();
        N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(b,n.x,n.y,n.z);
      }
    }
    add(geo,m);
  }

  const japan=mat('Midnight lacquer',0x162c38,.29,.27);
  const edge=mat('Blue green coach line',0x26515b,.36,.22);
  const dark=mat('Tyre rubber',0x282b32,.77,0);
  const spoke=mat('Nickel wire',0xadb3b1,.29,.65);
  const steel=mat('Blued spring steel',0x475366,.36,.62);
  const gold=mat('Patinated brass',0xd1923c,.32,.65);
  const line=mat('Gold leaf lining',0xf1bf67,.42,.39);
  const wood=mat('Red sandalwood',0x863824,.46,.11);
  const oak=mat('Oiled cypress slats',0xc0824c,.49,.02);
  const hide=mat('Red leather upholstery',0xa12624,.53,0);
  const claret=mat('Oxblood piping',0x721e21,.45,.07);
  const hood=mat('Deep peacock canvas',0x18505a,.8,0);
  const binding=mat('Indigo cotton binding',0x102f40,.65,0);
  const pelmet=mat('Ochre silk fringe',0xd29943,.74,0);
  const vellum=mat('Ivory paper',0xffe5b4,.5,.02);
  const leather=mat('Tan hand grips',0xb66d40,.69,0);
  for(const m of [hood,pelmet,binding,hide]) m.side=THREE.DoubleSide;

  const H=.611,Z=-.144;
  rod(steel,[-.645,H,Z],[.645,H,Z],.034,14);
  for(const s of sides) {
    const x=.605*s;
    // Paired crossed tension spokes on alternate flanges.
    ring(dark,[x,H,Z],H-.025,.025,56,10);
    ring(gold,[x,H,Z],H-.051,.014,56,7);
    ring(japan,[x,H,Z],H-.062,.009,56,6);
    ring(line,[x+s*.019,H,Z],H-.04,.0034,56,5);
    for(const j of sides) rod(steel,[x+j*.039,H,Z],[x+j*.047,H,Z],.063,18);
    for(let i=0;i<34;i++) {
      const a=i*tau/34,j=i%2?1:-1,b=a+(i%4<2?1:-1)*.32;
      rod(spoke,[x+j*.044,H+.054*Math.cos(b),Z+.054*Math.sin(b)],
        [x,H+.553*Math.cos(a),Z+.553*Math.sin(a)],.0033,5);
    }
    rod(gold,[x-.085,H,Z],[x+.085,H,Z],.037,16);
    rod(japan,[x+.058*s,H,Z],[x+.093*s,H,Z],.053,16,.043);
    rod(gold,[x+.093*s,H,Z],[x+.123*s,H,Z],.038,8,.03);
    // Graduated springs, shackles and end-capped axle block.
    for(let i=0;i<3;i++) {
      const R=.499-.088*i;
      const pts=Array.from({length:9},(_,k)=>{
        const d=(k-4)*R*.25;
        return [.435*s,.623+(d*d)*.68+i*.022,Z+d];
      });
      tube(steel,pts,.014,12,6);
    }
    box(japan,[s*.437,.623,Z],[.091,.135,.123],.01);
    for(const j of sides) {
      box(gold,[s*.437,.623,Z+j*.047],[.099,.144,.015],.003);
      rod(gold,[s*.394,.79,Z+j*.493],[s*.481,.79,Z+j*.493],.03);
      bar(japan,[s*.427,.791,Z+j*.493],[s*.39,.762,Z+j*.418],.054,.051,.004);
    }
  }

  // Lacquered body, cypress foot slats and folding kick stand.
  box(japan,[0,.795,-.182],[.898,.147,.714],.04);
  box(gold,[0,.816,-.182],[.91,.016,.716],.007);
  box(japan,[0,1.166,-.539],[.899,.8,.096],.033,[-.19,0,0]);
  box(wood,[0,1.179,-.587],[.761,.536,.026],.012,[-.19,0,0]);
  // The inset on the outside of the back carries a lacquer and brass fan.
  const rear=(x,h,d=.015)=>[x,1.179+h*Math.cos(.19)-d*Math.sin(.19),-.587-h*Math.sin(.19)-d*Math.cos(.19)];
  for(const s of sides) {
    rod(gold,rear(s*.352,-.237),rear(s*.352,.237),.007,6);
    rod(gold,rear(-.352,s*.237),rear(.352,s*.237),.007,6);
    for(const t of sides) rod(gold,rear(s*.35,t*.238),rear(s*.35,t*.238,.025),.019,8);
  }
  for(let j=-4;j<=4;j++) {
    const a=j*.235;
    rod(j%2?gold:line,rear(0,-.114,.02),rear(.26*Math.sin(a),-.114+.26*Math.cos(a),.02),.004,6,.016);
  }
  rod(gold,rear(0,-.114),rear(0,-.114,.039),.035,12,.028);
  box(japan,[0,.641,.119],[.827,.368,.068],.021,[-.1,0,0]);
  box(wood,[0,.623,.154],[.746,.277,.043],.017,[-.1,0,0]);
  box(japan,[0,.463,.366],[.885,.082,.608],.021);
  for(let i=0;i<9;i++) box(i%3===1?wood:oak,[(i-4)*.086,.504,.401],[.079,.03,.476],.005);
  box(gold,[0,.487,.655],[.891,.061,.035],.009);
  rod(japan,[-.406,.129,.595],[.406,.129,.595],.022,9);
  for(const s of sides) {
    tube(japan,[[s*.353,.437,.363],[s*.368,.405,.459],[s*.393,.136,.593],[s*.394,.047,.612]],.024,12,8);
    box(steel,[s*.394,.026,.612],[.071,.052,.1],.009);
    rod(gold,[s*.399,.118,.602],[s*.398,.08,.607],.029);
    // One curved side cheek from footboard to arm rest and back stanchion.
    const shape=new THREE.Shape();
    shape.moveTo(-.606,1.426);
    shape.lineTo(-.462,.754);shape.lineTo(.069,.726);
    shape.lineTo(.137,.456);shape.lineTo(.647,.456);
    shape.lineTo(.647,.553);
    shape.bezierCurveTo(.296,.573,.258,.752,.206,.971);
    shape.bezierCurveTo(.142,1.225,-.214,1.057,-.346,1.236);
    shape.lineTo(-.518,1.46);
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:.042,bevelEnabled:true,bevelSegments:2,bevelSize:.007,bevelThickness:.006,curveSegments:6});
    add(g,japan,[s*.421+.021,0,0],[0,-pi/2,0]);
    const C=(y,z)=>[s*.451,y,z];
    tube(line,[C(1.32,-.509),C(1.138,-.319),C(1.081,-.039),C(1.028,.124),
      C(.751,.227),C(.592,.35),C(.515,.603)],.007,24,5);
    tube(edge,[C(.903,-.382),C(.888,-.195),C(.881,.096),C(.659,.198)],.011,16,6);
    // Upholstered armrest and knurled hinge button.
    box(claret,[s*.413,1.117,-.117],[.114,.091,.519],.042,[.11,0,0]);
    box(hide,[s*.413,1.137,-.117],[.106,.076,.501],.033,[.11,0,0]);
    for(let j=0;j<5;j++)
      rod(gold,[s*.446,1.022-.007*j,-.228+.077*j],[s*.461,1.022-.007*j,-.228+.077*j],.011,8);
    // Out-swept shafts converge ahead of the wheels.
    const draw=[[s*.444,.726,-.469],[s*.46,.706,.029],[s*.483,.61,.442],
      [s*.494,.588,.834],[s*.458,.628,1.245],[s*.357,.77,1.788],[s*.342,.799,1.932]];
    tube(japan,draw,.036,26,10);
    tube(line,draw.map(([x,y,z])=>[x+s*.032,y+.016,z]),.004,26,5);
    for(const [j,k] of [[1,.12],[2,.197],[4,.094]]) {
      const a=draw[j],b=V(a).lerp(V(draw[j+1]),k).toArray();
      rod(gold,a,b,.04,12);
    }
    rod(gold,[s*.342,.799,1.911],[s*.339,.805,1.958],.044,12);
    rod(leather,[s*.339,.805,1.951],[s*.328,.844,2.168],.035,12,.042);
    rod(gold,[s*.329,.841,2.151],[s*.327,.846,2.185],.045,12,.038);
    for(let j=0;j<5;j++) {
      const w=j*.034,z=1.976+w;
      rod(wood,[s*(.338-.049*w),.81+.18*w,z],[s*(.338-.049*w),.811+.18*w,z+.006],.037+.031*w,12);
    }
  }

  // Rounded seat with a diamond-buttoned leather back.
  add(new RoundedBoxGeometry(.786,.156,.558,2,.072),hide,[0,.929,-.142]);
  box(claret,[0,.88,-.14],[.797,.063,.566],.028);
  tube(gold,[[-.385,.92,-.28],[-.385,.92,.061],[-.35,.92,.127],[-.28,.92,.137],
    [.28,.92,.137],[.35,.92,.127],[.385,.92,.061],[.385,.92,-.28]],.006,24,6);
  box(claret,[0,1.236,-.463],[.781,.635,.12],.058,[-.19,0,0]);
  const buttons=[];
  for(let j=0;j<3;j++) {
    const n=j===1?4:3;
    for(let i=0;i<n;i++) buttons.push([.5+(i-(n-1)*.5)*.246,.23+j*.27]);
  }
  function cushion(u,v) {
    let h=0;
    for(const [x,y] of buttons) h+=Math.exp(-((u-x)**2*230+(v-y)**2*145));
    const swell=.074*Math.pow(Math.max(0,Math.sin(pi*u)*Math.sin(pi*v)),.32);
    return [(u-.5)*.736,.969+v*.556,-.363-v*.108+swell-.043*h];
  }
  sheet(hide,32,24,cushion);
  for(const [u,v] of buttons) {
    const [x,y,z]=cushion(u,v);
    bead(gold,[x,y,z+.005],[.015,.015,.012],8);
  }
  tube(gold,[[-.37,1.015,-.372],[-.37,1.431,-.451],[-.34,1.51,-.47],
    [-.214,1.531,-.472],[.214,1.531,-.472],[.34,1.51,-.47],[.37,1.431,-.451],[.37,1.015,-.372]],.008,26,6);

  // Folding hood sampled over five bows. Cloth sags slightly between each pair.
  const bows=[[.552,1.955,.416],[.551,2.046,.029],[.531,2.016,-.387],[.496,1.818,-.644],[.46,1.442,-.682]];
  const ridge=new THREE.CatmullRomCurve3(bows.map(V));
  function cloth(u,v) {
    const p=ridge.getPoint(v),a=u*2-1,q=1-a*a;
    const ripple=.023*Math.sin(v*4*pi)**2*(.7+.3*Math.cos(a*4*pi));
    return [p.x*a,p.y+q*.156*(1-v**4)-ripple,p.z-.055*q*v*v+.017*ripple];
  }
  sheet(hood,22,28,cloth);
  for(let i=0;i<=4;i++) {
    const bow=Array.from({length:13},(_,k)=>cloth(k/12,i/4));
    tube(binding,bow,.016,18,7);
    if(i===0||i===4) tube(line,bow.map(([x,y,z])=>[x,y,z+(i?-1:1)*.015]),.005,18,5);
  }
  for(const s of sides) {
    const u=s===1?1:0,hinge=[s*.475,1.18,-.222];
    const seam=Array.from({length:17},(_,k)=>cloth(u,k/16));
    tube(binding,seam,.019,24,7);
    tube(line,seam.map(([x,y,z])=>[x+s*.017,y,z]),.005,24,5);
    for(let j=0;j<=4;j++) {
      const tip=cloth(u,j/4);
      rod(j===0||j===4?wood:japan,hinge,tip,j===0?.021:.014,9);
      const a=V(hinge).lerp(V(tip),.875).toArray();
      const b=V(hinge).lerp(V(tip),.95).toArray();
      rod(gold,a,b,j===0?.024:.018,9);
    }
    // Canvas side wings leave the forward strut exposed.
    sheet(hood,18,10,(a,v)=>{
      const tip=cloth(u,.25+.75*a);
      const p=V(hinge).lerp(V(tip),.05+v*.95);
      p.x-=s*(.015+.009*Math.sin(6*pi*a))*Math.sin(pi*v);
      return p.toArray();
    });
    rod(gold,[s*.393,1.18,-.222],[s*.512,1.18,-.222],.052,16);
    rod(japan,[s*.51,1.18,-.222],[s*.528,1.18,-.222],.038,16);
    bead(gold,[s*.529,1.18,-.222],[.018,.027,.027]);
    // Bright jointed hood stay.
    const knee=[s*.551,1.571,.094];
    rod(gold,[s*.518,1.181,-.222],knee,.011,8);
    rod(gold,knee,cloth(u,.211),.011,8);
    rod(gold,[s*.534,1.571,.094],[s*.566,1.571,.094],.026,12);
    rod(japan,[s*.565,1.571,.094],[s*.574,1.571,.094],.014,8);
  }
  // Soft scallops bound in a contrasting ochre edge.
  const edgePoint=(u,v)=>{
    const [x,y,z]=cloth(u,0);
    return [x,y-v*(.064+.041*Math.sin(9*pi*u)**2),z+v*.016];
  };
  sheet(binding,72,2,edgePoint);
  sheet(pelmet,72,1,(u,v)=>{
    const [x,y,z]=edgePoint(u,1);
    return [x,y-.025*v,z+v*.004];
  });
  // Single removable paper carriage lantern, carried clear of the tread.
  const lx=.499,lz=.69;
  rod(gold,[lx,.576,lz],[lx,.759,lz],.016,10);
  rod(japan,[lx,.719,lz],[lx,.756,lz],.073,12,.091);
  rod(vellum,[lx,.756,lz],[lx,.936,lz],.083,12);
  rod(gold,[lx,.935,lz],[lx,.97,lz],.097,12,.053);
  rod(japan,[lx,.968,lz],[lx,1.01,lz],.045,10,.024);
  for(let j=0;j<6;j++) {
    const a=j*tau/6,x=lx+.082*Math.sin(a),z=lz+.082*Math.cos(a);
    rod(wood,[x,.751,z],[x,.944,z],.006,6);
  }
  for(const y of [.764,.925]) ring(gold,[lx,y,lz],.082,.006,16,5,'y');
  const prop=finish();
  const bounds=new THREE.Box3().setFromObject(prop,true);
  for(const part of prop.children) part.geometry.translate(0,0,-(bounds.min.z+bounds.max.z)*.5);
  return prop;
}
