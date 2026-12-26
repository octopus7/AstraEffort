import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A short 0-6-0T dock pilot. Standard gauge 1.435 m, X running axis,
// +X smokebox end. Put the origin on top of the rails (track module Y + .20).
export const view = [.87, .385, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Harbour pilot • side tank engine';
  const pi = Math.PI, tau = pi*2, V = THREE.Vector3;
  const material = (name, color, metalness=.32, roughness=.44) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const green = material('Deep malachite locomotive enamel',0x197060,.36,.33);
  const edge = material('Emerald rolled tank edge',0x368875,.38,.36);
  const shade = material('Bottle green edging',0x113e39);
  const black = material('Graphite stove blacking',0x262d35,.53,.52);
  const iron = material('Blue cast iron',0x414c54,.56,.42);
  const frame = material('Oiled undercarriage',0x23272e,.49,.53);
  const ash = material('Flue shadow',0x10141a,.08,.9);
  const steel = material('Machined steel',0xadb7b5,.78,.33);
  const gun = material('Hardened black steel',0x66717a,.69,.39);
  const red = material('Vermilion buffer stock',0xbf3926,.36,.38);
  const redIron = material('Carmine wheel paint',0x962b21,.38,.44);
  const brass = material('Polished yellow brass',0xe5ad55,.76,.29);
  const gold = material('Coach gold lining',0xffcd70,.46,.37);
  const copper = material('Aged copper piping',0xbc6b3b,.73,.37);
  const oak = material('Oiled cab teak',0x8e5130,.11,.66);
  const cream = material('Ivory gauge enamel',0xffebbc,.15,.28);
  const glass = material('Blue smoke cab glazing',0x507887,.49,.18);
  const coal = material('Welsh steam coal',0x303039,.29,.66);
  const leather = material('Russet leather seat pad',0x5b3122,.08,.57);
  const batches = new Map();
  const up = new V(0,1,0);
  const orient = {x:new THREE.Quaternion().setFromAxisAngle(new V(0,0,1),-pi/2),
                  y:new THREE.Quaternion(),z:new THREE.Quaternion().setFromAxisAngle(new V(1,0,0),pi/2)};
  function add(g,m,x=0,y=0,z=0,q=null) {
    if(q) g.applyQuaternion(q);
    g.translate(x,y,z);
    // A soft film of track dirt along the sills, with cooler, sooty recesses.
    const a=g.getAttribute('position'), c=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++) {
      const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);
      const k=.965+.03*Math.sin(X*8+Y*2+Z*3)+.019*Math.sin(Y*16+Z*12)-.17*Math.max(0,1-Y*.94);
      c[i*3]=k; c[i*3+1]=k; c[i*3+2]=k*(.98+.022*Math.min(2,Y));
    }
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function box(m,x,y,z,w,h,d,b=.012,angle=0) {
    const g = b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d);
    if(angle) g.rotateZ(angle);
    add(g,m,x,y,z);
  }
  function turn(m,x,y,z,axis,p,n=32) {
    add(new THREE.LatheGeometry(p.map(([r,h])=>new THREE.Vector2(r,h)),n),m,x,y,z,orient[axis]);
  }
  function disc(m,x,y,z,r,h,axis='y',n=20) {
    add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,orient[axis]);
  }
  function ring(m,x,y,z,r,R,h,axis='z',n=32) {
    const b=Math.min(.011,(R-r)*.26,h*.21), L=h*.5;
    turn(m,x,y,z,axis,[[r,-L],[R-b,-L],[R,-L+b],[R,L-b],[R-b,L],[r,L],[r,-L]],n);
  }
  function pipe(m,a,b,r,n=10) {
    const A=new V(...a), B=new V(...b), d=B.clone().sub(A);
    const mid=A.add(B).multiplyScalar(.5);
    add(new THREE.CylinderGeometry(r,r,d.length(),n),m,...mid.toArray(),new THREE.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  function bend(m,p,r,n=18) {
    const path=new THREE.CatmullRomCurve3(p.map(v=>new V(...v)),false,'centripetal');
    add(new THREE.TubeGeometry(path,n,r,8),m);
  }
  function slab(m,shape,z,depth,b=.01,across=false) {
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,curveSegments:6,
      bevelEnabled:b>0,bevelSegments:1,bevelThickness:b,bevelSize:b});
    g.translate(0,0,-depth/2+b);
    if(across) add(g.rotateY(pi/2),m,z,0,0);
    else add(g,m,0,0,z);
  }
  function outline(x,y,w,h,r) {
    const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2;
    return new THREE.Shape().moveTo(a+r,c).lineTo(b-r,c).quadraticCurveTo(b,c,b,c+r)
      .lineTo(b,d-r).quadraticCurveTo(b,d,b-r,d).lineTo(a+r,d)
      .quadraticCurveTo(a,d,a,d-r).lineTo(a,c+r).quadraticCurveTo(a,c,a+r,c).closePath();
  }
  function lining(m,x,y,z,w,h,r,t) {
    const sq=outline(x,y,w,h,r);
    sq.holes.push(outline(x,y,w-2*t,h-2*t,r-t));
    slab(m,sq,z,.01,0);
  }
  const pair=[-1,1];
  const bolt=(m,x,y,z,r=.023,axis='z')=>disc(m,x,y,z,r,r*.85,axis,6);
  const angles=(n,f)=>{for(let i=0;i<n;i++) f(Math.cos(i*tau/n),Math.sin(i*tau/n),i);};

  // Plate frames, horn blocks, steam brake and common running boards.
  box(frame,0,.914,0,6.97,.49,1.16,.036);
  box(iron,0,1.293,0,7.24,.127,2.47,.024);
  box(black,0,1.367,0,7.29,.072,2.55,.017);
  for(const s of pair) {
    box(shade,0,1.279,1.224*s,7.15,.114,.068);
    box(gold,0,1.281,1.263*s,7.13,.016,.01,0);
    box(black,0,.737,.584*s,6.94,.606,.087);
    box(redIron,0,.466,.605*s,6.51,.068,.094);
    for(const x of [-2.95,-1.04,.61,2.37]) {
      box(iron,x,.94,.627*s,.22,.53,.078);
      for(const y of [.81,1.07]) bolt(gun,x,y,.672*s);
    }
    pipe(iron,[-2.81,.252,s*.651],[1.99,.252,s*.651],.032);
  }
  const axles=[-1.92,-.22,1.48];
  for(const x of axles) {
    disc(gun,x,.64,0,.108,1.55,'z');
    for(const s of pair) {
      // Cast spoked wheels with a forged tyre and crescent counterbalance.
      const z=s*.757;
      ring(gun,x,.64,z,.584,.64,.156,'z',48);
      ring(steel,x,.64,z+s*.074,.579,.63,.024,'z',48);
      ring(redIron,x,.64,z,.499,.591,.142,'z',48);
      ring(red,x,.64,z+s*.074,.51,.548,.021,'z',40);
      const a=s===1 ? -.95 : -.95+pi*.5;
      for(let i=0;i<13;i++) {
        const k=i*tau/13;
        const spoke=new THREE.BoxGeometry(.432,.065,.083);
        const v=spoke.attributes.position;
        for(let j=0;j<v.count;j++) v.setY(j,v.getY(j)*(1-.9*v.getX(j)));
        spoke.computeVertexNormals();
        add(spoke.translate(.319,0,0).rotateZ(k),redIron,x,.64,z);
      }
      const counter=new THREE.Shape();
      counter.absarc(x,.64,.528,a+pi-.84,a+pi+.84,false);
      counter.quadraticCurveTo(x-.51*Math.cos(a),.64-.51*Math.sin(a),
        x+.528*Math.cos(a+pi-.84),.64+.528*Math.sin(a+pi-.84));
      counter.closePath();
      slab(redIron,counter,z+.024*s,.102,.009);
      disc(redIron,x,.64,z,.164,.185,'z');
      disc(iron,x,.64,z+s*.095,.103,.048,'z');
      disc(steel,x,.64,z+s*.123,.069,.019,'z',12);
      pipe(redIron,[x,.64,z+s*.046],[x+.28*Math.cos(a),.64+.28*Math.sin(a),z+s*.046],.103,12);
      const px=x+.28*Math.cos(a),py=.64+.28*Math.sin(a);
      disc(gun,px,py,s*.91,.09,.235,'z');
      disc(steel,px,py,s*.963,.121,.104,'z');
      disc(brass,px,py,s*1.026,.074,.033,'z');
      bolt(iron,px,py,s*1.052,.052);
      // Brake block, hanger and tensioner between adjacent drivers.
      const bx=x-.694;
      box(iron,bx,.603,s*.768,.096,.308,.118,.014);
      pipe(gun,[bx-.09,1.18,s*.817],[bx,.52,s*.817],.035);
      pipe(gun,[bx,.52,s*.817],[bx+.084,.25,s*.65],.027);
      bolt(steel,bx,.536,s*.883,.039);
    }
  }
  for(const s of pair) {
    const a=s===1 ? -.95 : -.95+pi*.5;
    const px=-.22+.28*Math.cos(a),py=.64+.28*Math.sin(a);
    box(steel,px,py,.96*s,3.43,.107,.075,.014);
    box(redIron,px,py,1.003*s,3.23,.038,.016,.005);
    const ex=1.83+.18*Math.cos(a),ey=.697, tilt=Math.atan2(ey-py,ex-px);
    const L=Math.hypot(ey-py,ex-px);
    box(steel,(px+ex)/2,(py+ey)/2,1.114*s,L,.128,.075,.018,tilt);
    box(iron,(px+ex)/2,(py+ey)/2,1.155*s,L-.39,.047,.012,.005,tilt);
    disc(gun,px,py,1.088*s,.138,.154,'z');
    disc(brass,px,py,1.18*s,.086,.044,'z');
    bolt(steel,px,py,1.215*s,.057);
    for(const dy of [-.129,.129]) box(steel,1.942,ey+dy,1.023*s,.862,.048,.113,.009);
    box(iron,ex,ey,1.046*s,.311,.224,.146,.022);
    bolt(brass,ex,ey,1.157*s,.065);
    pipe(steel,[ex,ey,1.027*s],[2.51,ey,1.027*s],.053);
    box(black,2.737,1.051,s*.94,.716,.383,.542,.061);
    box(green,2.737,1.117,s*1.16,.695,.186,.17,.026);
    disc(shade,2.757,ey,.971*s,.301,.799,'x',28);
    for(const x of [2.37,3.136]) ring(brass,x,ey,.971*s,.278,.313,.052,'x',24);
    disc(iron,3.175,ey,.971*s,.282,.068,'x',24);
    disc(black,3.225,ey,.971*s,.181,.044,'x',20);
    angles(8,(c,t)=>bolt(steel,3.218,ey+.233*t,.971*s+.233*c,.028,'x'));
    bend(copper,[[2.68,.44,s*1.08],[2.68,.32,s*1.08],[2.91,.309,s*1.08]],.021,8);
  }

  // Buffer beams, dumb irons, spring buffers, draw hooks and vacuum hoses.
  for(const e of pair) {
    box(red,3.586*e,.998,0,.194,.543,2.527,.036);
    box(redIron,3.578*e,.73,0,.201,.047,2.509);
    for(const s of pair) {
      const z=.872*s;
      box(black,3.7*e,.985,z,.064,.385,.404,.022);
      disc(iron,3.798*e,.985,z,.161,.221,'x');
      disc(black,3.919*e,.985,z,.179,.061,'x');
      disc(gun,4.025*e,.985,z,.094,.171,'x');
      disc(black,4.131*e,.985,z,.24,.079,'x',28);
      disc(iron,4.173*e,.985,z,.215,.023,'x',28);
      for(const dz of pair) {
        for(const dy of pair) bolt(steel,3.736*e,.985+.139*dy,z+.145*dz,.023,'x');
        for(const y of [.827,1.175]) bolt(redIron,3.692*e,y,s*(.36+.143*dz),.028,'x');
      }
      box(iron,3.371*e,.494,.751*s,.105,.527,.076,.012,e*.13);
      box(gun,3.415*e,.22,.754*s,.185,.067,.16);
    }
    box(black,3.714*e,.967,0,.084,.302,.277,.028);
    bend(iron,[[3.72*e,.999,0],[3.94*e,.999,0],[4.012*e,.931,0],[3.954*e,.846,0],[3.874*e,.867,0]],.056,13);
    const link=new THREE.TorusGeometry(.094,.023,7,18);
    add(link.scale(1,1.95,1),gun,3.917*e,.708,0);
    bend(black,[[3.668*e,1.145,.449*e],[3.835*e,1.145,.449*e],[3.876*e,.85,.376*e],
       [3.816*e,.48,.357*e],[3.684*e,.538,.314*e]],.037);
    disc(brass,3.779*e,1.145,.449*e,.062,.077,'x',10);
  }

  // Boiler, lagging hoops and a swept brass safety-valve bonnet.
  const by=2.111;
  disc(green,.2,by,0,.697,3.377,'x',44);
  for(const x of [-1.14,-.13,.922,1.669]) {
    ring(shade,x,by,0,.684,.715,.082,'x',40);
    ring(brass,x,by,0,.701,.722,.03,'x',40);
  }
  turn(green,.477,2.699,0,'y',[[.474,0],[.478,.095],[.414,.122],[.366,.168],[.34,.231],[.34,.52],[.323,.57],[.273,.621],[.17,.663],[0,.68]]);
  ring(brass,.477,2.928,0,.327,.35,.044,'y');
  disc(brass,.477,3.395,0,.123,.059);
  bolt(shade,.477,3.444,0,.06,'y');
  ring(shade,.477,2.889,0,.33,.365,.038,'y');
  ring(gold,.477,3.197,0,.333,.344,.018,'y');
  disc(green,-.738,2.864,0,.238,.172);
  turn(brass,-.738,2.922,0,'y',[[.261,0],[.275,.039],[.214,.077],[.143,.249],[.124,.332],[.152,.392],[0,.394]],24);
  for(const z of [-.076,.076]) disc(black,-.738,3.338,z,.053,.11);
  bend(copper,[[-1.42,2.59,.422],[-.88,2.609,.465],[-.687,2.843,.244],[-.687,3.04,.152]],.027);
  // Smokebox, rolled bell mouth and copper cap.
  disc(black,2.367,by,0,.757,1.213,'x',48);
  box(black,2.389,1.544,0,1.189,.362,1.17,.058);
  for(const x of [1.823,2.912]) ring(iron,x,by,0,.74,.773,.056,'x',44);
  turn(black,2.411,2.748,0,'y',[[.398,0],[.414,.086],[.398,.124],[.309,.163],[.244,.214],[.208,.301],[.248,.838],[.276,.927],[.323,.981],[.33,1.058],[.231,1.058],[.173,.44]],36);
  ring(iron,2.411,2.909,0,.29,.342,.036,'y');
  turn(copper,2.411,2.748,0,'y',[[.269,.904],[.289,.938],[.348,.993],[.354,1.067],[.34,1.097],[.249,1.097],[.227,1.064]],36);
  ring(brass,2.411,3.829,0,.247,.355,.032,'y',36);
  disc(ash,2.411,3.525,0,.244,.012,'y',32);
  ring(iron,2.988,by,0,.639,.759,.088,'x',48);
  ring(steel,3.029,by,0,.64,.679,.035,'x',48);
  turn(black,3.022,by,0,'x',[[.643,0],[.64,.045],[.624,.082],[.555,.129],[.409,.18],[.212,.209],[0,.217]],48);
  angles(16,(c,t)=>bolt(black,3.044,by+.711*t,.711*c,.027,'x'));
  // The fixed cast step and two sprung lamp irons on the footplate.
  box(iron,3.226,1.449,0,.266,.104,.689,.022);
  for(let i=0;i<5;i++) box(gun,3.135+i*.046,1.508,0,.018,.019,.572,0);
  for(const s of pair) {
    box(iron,3.419,1.425,s*.866,.235,.052,.142);
    box(iron,3.372,1.504,s*.866,.056,.169,.071,.009);
    box(gun,3.411,1.597,s*.866,.137,.035,.093,.009);
    bolt(steel,3.499,1.463,s*.866,.026,'y');
  }
  for(const y of [by-.229,by+.229]) {
    box(iron,3.136,y,-.412,.08,.082,.543,.017);
    disc(gun,3.107,y,-.618,.059,.181);
  }
  disc(gun,3.269,by,0,.113,.099,'x');
  disc(brass,3.335,by,0,.074,.052,'x');
  for(const [dy,dz] of [[.255,.149],[-.133,.235]]) {
    pipe(steel,[3.324,by,0],[3.324,by+dy,dz],.027);
    disc(brass,3.331,by+dy,dz,.046,.072,'x',12);
  }
  for(const s of pair) {
    bend(iron,[[2.255,by,s*.651],[2.255,2.051,s*.879],[2.529,1.823,s*.954],[2.631,1.392,s*.954]],.088,13);
    ring(brass,2.63,1.511,s*.954,.078,.105,.045,'y',16);
    bend(gun,[[1.703,2.467,.71*s],[2.879,2.467,.71*s],[3.096,2.465,.619*s],[3.121,2.398,.54*s]],.027,16);
    for(const x of [1.867,2.735]) disc(brass,x,2.464,.675*s,.038,.112,'z',10);
    // Side tanks, lining, hinged fill caps, washout plug, brass grab rail.
    box(green,.182,1.967,.834*s,3.249,1.125,.728,.084);
    box(edge,.193,2.516,.835*s,3.241,.077,.743,.028);
    box(shade,.193,1.456,.84*s,3.217,.087,.741,.017);
    lining(shade,.185,1.98,s*1.199,3.083,.937,.128,.066);
    lining(gold,.185,1.98,s*1.205,3.022,.877,.111,.018);
    for(let i=0;i<10;i++) bolt(green,-1.191+i*.306,1.474,s*1.219,.021);
    for(let i=0;i<6;i++) bolt(edge,1.74,1.552+i*.163,s*1.189,.018);
    for(const x of [-1.097,.153,1.413]) disc(brass,x,2.411,1.252*s,.036,.133,'z',10);
    pipe(brass,[-1.147,2.411,s*1.313],[1.473,2.411,s*1.313],.021);
    const badge=new THREE.CylinderGeometry(.126,.126,.042,28).rotateX(pi/2).scale(1.75,1,1);
    add(badge,brass,.24,1.973,1.217*s);
    add(new THREE.CylinderGeometry(.094,.094,.043,28).rotateX(pi/2).scale(1.85,1,1),shade,.24,1.973,1.232*s);
    for(const dx of pair) bolt(gold,.24+dx*.156,1.973,1.258*s,.012);
    ring(gold,.24,1.973,1.258*s,.045,.061,.011,'z',16);
    bolt(brass,.24,1.973,1.267*s,.022);
    for(const dx of pair) {
      box(gold,.24+.086*dx,1.985,1.263*s,.084,.017,.012,0,.23*dx);
      box(gold,.24+.068*dx,1.964,1.263*s,.051,.013,.012,0,.23*dx);
    }
    disc(shade,.99,2.582,.877*s,.241,.098);
    disc(gun,.99,2.641,.877*s,.218,.05);
    ring(brass,.99,2.666,.877*s,.188,.226,.024,'y',24);
    box(iron,.99,2.705,.877*s,.257,.048,.047);
    bolt(brass,1.075,2.739,.877*s,.041,'y');
    pipe(copper,[1.804,1.897,.987*s],[1.929,1.897,.987*s],.076);
    bend(copper,[[1.907,1.897,.987*s],[2.02,1.838,1.017*s],[2.03,1.419,1.094*s]],.044,10);
    disc(brass,2.03,1.56,1.086*s,.068,.104,'y',8);
  }

  // Curved roof on spectacle plates. Cab is hollow with open arched entrances.
  for(const x of [-2.933,-1.408]) {
    const plate=new THREE.Shape().moveTo(-1.164,1.393).lineTo(1.164,1.393).lineTo(1.164,3.531)
      .quadraticCurveTo(0,3.953,-1.164,3.531).closePath();
    for(const z of [-.682,.682]) {
      const hole=new THREE.Path();hole.absarc(z,3.128,.282,0,tau,true);plate.holes.push(hole);
      ring(brass,x,3.128,z,.256,.309,.128,'x',32);
      ring(shade,x+.022,3.128,z,.242,.261,.057,'x',28);
      disc(glass,x,3.128,z,.254,.021,'x',28);
    }
    slab(green,plate,x,.086,.012,true);
  }
  for(const s of pair) {
    const side=new THREE.Shape().moveTo(-2.98,1.4).lineTo(-2.827,1.4).lineTo(-2.827,3.035)
      .bezierCurveTo(-2.827,3.434,-1.579,3.434,-1.579,3.035).lineTo(-1.579,2.615)
      .quadraticCurveTo(-1.58,2.45,-1.762,2.45).lineTo(-2.088,2.45)
      .lineTo(-2.088,1.4).lineTo(-1.376,1.4).lineTo(-1.376,3.57).lineTo(-2.98,3.57).closePath();
    slab(green,side,1.16*s,.079,.012);
    lining(gold,-1.737,1.967,1.204*s,.548,.785,.071,.016);
    box(oak,-1.826,2.463,1.173*s,.543,.054,.145);
    bend(brass,[[-2.832,2.487,1.217*s],[-2.832,3.049,1.217*s],[-2.64,3.267,1.217*s],[-2.21,3.344,1.217*s],
      [-1.756,3.267,1.217*s],[-1.566,3.049,1.217*s],[-1.566,2.524,1.217*s]],.018,28);
    for(const x of [-2.89,-2.036]) {
      pipe(brass,[x,1.47,1.275*s],[x,2.389,1.275*s],.027);
      for(const y of [1.498,2.361]) disc(gun,x,y,1.214*s,.045,.16,'z',10);
    }
    for(const x of [-2.783,-2.119]) box(black,x,.937,1.229*s,.068,.753,.072);
    for(const y of [.541,.958]) {
      box(iron,-2.451,y,1.251*s,.789,.071,.262,.018);
      box(steel,-2.451,y+.028,1.382*s,.74,.029,.029,.006);
    }
    disc(brass,-1.266,3.59,.274*s,.044,.389);
    disc(copper,-1.266,3.725,.274*s,.078,.165);
    disc(brass,-1.266,3.805,.274*s,.086,.043);
    bend(copper,[[-1.438,3.127,s*.275],[-1.266,3.211,s*.275],[-1.266,3.504,s*.275]],.026,8);
  }
  box(oak,-2.203,1.442,0,1.444,.071,2.286);
  box(shade,-2.875,2.107,0,.046,1.312,2.233);
  box(oak,-2.84,2.734,0,.117,.077,2.21,.016);
  box(black,-2.823,1.818,0,.172,.667,.78,.036);
  box(iron,-2.718,1.775,0,.055,.538,.631,.012);
  for(const dy of [.141,-.141]) box(gun,-2.683,1.775+dy,0,.033,.062,.611,.009);
  for(const z of [-.75,.75]) {
    box(oak,-2.68,1.854,z,.286,.712,.416,.03);
    box(leather,-2.623,2.212,z,.402,.123,.456,.052);
    bend(copper,[[-2.81,2.331,z],[-2.81,2.607,z],[-2.78,2.631,z*.697],[-2.78,1.821,z*.697]],.024,12);
  }
  pipe(gun,[-2.113,1.489,-.777],[-2.292,2.48,-.777],.032);
  disc(brass,-2.292,2.499,-.777,.064,.088);
  box(black,-1.591,1.965,0,.342,.987,1.241,.086);
  disc(iron,-1.558,2.121,0,.614,.391,'x',28);
  disc(ash,-1.798,1.823,0,.264,.104,'x');
  for(const s of pair) {
    disc(brass,-1.799,2.449,.298*s,.123,.085,'x');
    disc(cream,-1.847,2.449,.298*s,.099,.019,'x');
    pipe(iron,[-1.866,2.449,.298*s],[-1.866,2.516,.331*s],.008,6);
    pipe(copper,[-1.832,1.486,.531*s],[-1.832,2.296,.531*s],.034);
    ring(red,-1.896,2.264,.529*s,.092,.119,.04,'x',16);
  }
  const roof=new THREE.Shape().moveTo(-1.332,3.481).quadraticCurveTo(0,3.996,1.332,3.481)
    .lineTo(1.332,3.558).quadraticCurveTo(0,4.097,-1.332,3.558).closePath();
  slab(black,roof,-2.186,2.031,.023,true);
  for(const x of [-2.899,-1.485]) {
    const seam=new THREE.Shape().moveTo(-1.318,3.565).quadraticCurveTo(0,4.092,1.318,3.565)
      .lineTo(1.318,3.586).quadraticCurveTo(0,4.12,-1.318,3.586).closePath();
    slab(iron,seam,x,.042,.004,true);
  }
  for(const s of pair) {
    box(iron,-2.186,3.538,1.326*s,2.09,.084,.079,.023);
    box(brass,-2.186,3.508,1.366*s,2.066,.018,.013,0);
  }
  box(iron,-2.107,3.832,0,.691,.128,.68,.047);
  box(black,-2.107,3.904,0,.784,.061,.756,.029);
  // Bunker with turned-out lip and broken anthracite.
  box(green,-3.266,1.967,0,.639,1.128,2.283,.053);
  box(shade,-3.283,2.528,0,.701,.129,2.369,.038);
  box(ash,-3.289,2.595,0,.573,.031,2.238);
  for(let i=0;i<37;i++) {
    const x=-3.285+.193*Math.sin(i*2.147),z=Math.cos(i*5.828)*.983;
    const g=new THREE.DodecahedronGeometry(.121+.051*Math.sin(i*3.48));
    g.rotateX(i*5.45).scale(.934,.769,1.143);
    add(g,i%4 ? coal : black,x,2.602+.079*(1-z*z),z);
  }
  for(const s of pair) {
    lining(gold,-3.317,1.973,s*1.149,.419,.826,.063,.014);
    const z=s*.825;
    pipe(iron,[-3.687,1.431,z],[-3.687,2.537,z],.028);
    for(const y of [1.485,2.46]) disc(brass,-3.623,y,z,.045,.157,'x',10);
  }
  for(const y of [1.54,1.902,2.264]) {
    bend(gun,[[-3.56,y,.171],[-3.75,y,.171],[-3.75,y,-.36],[-3.56,y,-.36]],.025,12);
  }

  for(const [m,geos] of batches) {
    const g=mergeGeometries(geos);
    // Drop the collapsed half of each lathed quad at the pole.
    if(m===black || m===brass || m===green) {
      const a=g.attributes.position, indices=[], p=new V(),q=new V(),r=new V();
      for(let i=0;i<a.count;i+=3) {
        p.fromBufferAttribute(a,i);
        q.fromBufferAttribute(a,i+1).sub(p);
        r.fromBufferAttribute(a,i+2).sub(p);
        if(q.cross(r).lengthSq()>1e-20) indices.push(i,i+1,i+2);
      }
      g.setIndex(indices);
    }
    const mesh=new THREE.Mesh(g,m);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
