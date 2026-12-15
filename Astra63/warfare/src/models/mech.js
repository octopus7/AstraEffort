import * as T from 'three';
import { group } from '../kit.js';

// Cobalt scout walker. All dimensions are in metres, with the nose facing +Z.
const TAU = 2*Math.PI;
const PELVIS = 1.631;
const STANCE = .672;
const UPPER = 1.022;
const LOWER = .722;
const CONTACT = .574;  // grounded fraction of each foot's cycle
const SIDES = [-1,1];
const X = 0, Y = 1, Z = 2;

// The model uses planar armour, with octagonal sections trimmed independently
// at each station rather than uniformly rounded boxes.
function oct(u,v,w,h,b) {
  const l=u-w/2, r=u+w/2, a=v-h/2, t=v+h/2;
  return [[l+b,a],[r-b,a],[r,a+b],[r,t-b],[r-b,t],[l+b,t],[l,t-b],[l,a+b]];
}

// One mesh per material within a rigid joint. Normals are shared only within
// a panel, so the silhouette and broad bevels remain crisp at strategy scale.
function parts(joint) {
  const batches = new Map();
  function face(m,vertices,reverse=false,indices=null) {
    if (!batches.has(m)) batches.set(m,{p:[],i:[]});
    const {p,i}=batches.get(m);
    const start=p.length/3;
    for (const point of vertices) p.push(...point);
    const tri = (a,b,c) => i.push(start+a,start+(reverse?c:b),start+(reverse?b:c));
    if (indices) for (const [a,b,c] of indices) tri(a,b,c);
    else for (let k=2;k<vertices.length;k++) tri(0,k-1,k);
  }

  // Profiles are given in ZY for sweeps across X, XZ across Y and XY across Z.
  function sweep(m,axis,sections,skin) {
    const clockwise = T.ShapeUtils.isClockWise(sections[0][1].map(p=>new T.Vector2(...p)));
    const invert = clockwise !== (axis !== Z);
    const rings = sections.map(([d,profile]) => profile.map(([u,v]) =>
      axis===X ? [d,v,u] : axis===Y ? [u,d,v] : [u,v,d]));
    for (const n of [0,rings.length-1]) {
      const outline=sections[n][1].map(p=>new T.Vector2(...p));
      const triangles=T.ShapeUtils.triangulateShape(outline,[]);
      face(m,rings[n],(axis===Z)===(n===0),triangles);
    }
    for (let n=1;n<rings.length;n++) {
      const a=rings[n-1], b=rings[n];
      for (let i=0;i<a.length;i++) {
        const j=(i+1)%a.length;
        face(skin ? skin(n,i) : m,[a[i],a[j],b[j],b[i]],invert);
      }
    }
  }
  function plate(m,x,width,profile,bevel=.012) {
    const half=width/2;
    if (!bevel) return sweep(m,X,[[x-half,profile],[x+half,profile]]);
    const [z0,y0]=profile.reduce(([z,y],[a,b])=>[z+a/profile.length,y+b/profile.length],[0,0]);
    const edge=profile.map(([z,y])=>{
      const scale=1-Math.min(.17,bevel/Math.max(.02,Math.hypot(z-z0,y-y0)));
      return [z0+(z-z0)*scale,y0+(y-y0)*scale];
    });
    sweep(m,X,[[x-half,edge],[x-half+bevel,profile],[x+half-bevel,profile],[x+half,edge]]);
  }
  function block(m,x,y,z,w,h,d,b=.013) {
    b=Math.min(w*.43,h*.43,d*.43,b);
    const band=oct(x,z,w,d,b);
    const trim=oct(x,z,w-1.55*b,d-1.55*b,b*.2);
    sweep(m,Y,[[y-h/2,trim],[y-h/2+b,band],[y+h/2-b,band],[y+h/2,trim]]);
  }
  function pin(m,x,y,z,width,radius,sides=16) {
    const rim = r => Array.from({length:sides},(_,i) =>
      [z+r*Math.cos(i*TAU/sides),y+r*Math.sin(i*TAU/sides)]);
    const b=Math.min(.022,width*.31,radius*.21);
    sweep(m,X,[[x-width/2,rim(radius-b)],[x-width/2+b,rim(radius)],
      [x+width/2-b,rim(radius)],[x+width/2,rim(radius-b)]]);
  }
  function finish() {
    for (const [m,{p,i}] of batches) {
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geometry.setIndex(i);
      geometry.computeVertexNormals();
      const mesh=new T.Mesh(geometry,m);
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.name=joint.name+'_'+m.name;
      joint.add(mesh);
    }
  }
  return {face,sweep,plate,block,pin,finish};
}

function foot(joint,m) {
  const g=parts(joint);
  // Rubber heel, paired outriggers and the central illuminated toe.
  g.plate(m.dark,0,.649,[[-.469,0],[-.476,.142],[-.386,.262],[-.175,.27],[-.047,.201],[.061,0]],.033);
  for (const s of SIDES) {
    g.plate(m.navy,s*.248,.207,[
      [-.114,.004],[.508,.004],[.49,.116],[.361,.248],[.115,.279],[-.086,.23],
    ],.026);
  }
  g.plate(m.ivory,0,.317,[
    [.511,.005],[.485,.205],[.29,.311],[.041,.304],[-.095,.165],[-.072,.005],
  ],.015);
  g.plate(m.dark,0,.365,[[.238,.017],[.18,.31],[.033,.39],[-.226,.289],[-.267,.038]]);
  g.plate(m.ivory,0,.638,[
    [.242,.154],[.158,.336],[.025,.443],[-.141,.449],[-.266,.276],[-.255,.117],
    [-.168,.084],[-.037,.219],[.083,.27],
  ],.026);
  g.pin(m.navy,0,.36,-.092,.393,.149);
  g.block(m.amber,0,.09,.501,.239,.164,.038,.012);
  g.block(m.glass,0,.089,.521,.195,.102,.024,.009);
  g.finish();
}

function shin(joint,s,m) {
  const g=parts(joint);
  g.block(m.dark,0,-LOWER*.5,0,.285,LOWER,.232,.036);
  g.block(m.navy,0,-LOWER*.52,.084,.223,.555,.152,.024);
  for (const flank of SIDES) {
    g.plate(m.ivory,flank*.154,.082,[
      [.024,.109],[.126,.033],[.122,-.107],[.077,-.226],[.061,-.61],
      [-.093,-.669],[-.128,-.189],[-.158,-.064],[-.128,.062],
    ],.009);
  }
  g.pin(m.dark,0,0,0,.382,.14);
  g.pin(m.steel,s*.179,0,0,.049,.097);
  g.pin(m.ivory,s*.216,0,0,.109,.212,8);
  g.pin(m.navy,0,-LOWER,0,.323,.131);
  g.finish();
}

function thigh(joint,s,m) {
  const g=parts(joint);
  // Reverse knee: the lower linkage is swept back while the padded ivory
  // fairing faces forward, leaving the dark drive link visible from behind.
  g.plate(m.dark,0,.235,[
    [-.119,.005],[.091,.109],[.287,.045],[.34,-.222],[.31,-.454],
    [.161,-.821],[.108,-1.031],[-.061,-1.062],[-.12,-.974],[-.093,-.374],
  ],.023);
  g.plate(m.navy,0,.236,[
    [.047,.173],[.205,.245],[.394,.174],[.507,.017],[.492,-.18],
    [.386,-.292],[.248,-.31],[.105,-.15],
  ],.02);
  g.plate(m.ivory,0,.366,[
    [.301,.015],[.521,-.029],[.61,-.204],[.584,-.369],[.392,-.483],
    [.149,-.873],[.056,-.932],[-.009,-.828],[.14,-.523],[.225,-.29],
  ],.021);
  g.pin(m.dark,0,0,0,.435,.221);
  g.pin(m.navy,s*.172,0,0,.135,.212);
  g.pin(m.dark,s*.236,0,0,.049,.164);
  g.pin(m.amber,s*.253,0,0,.037,.119);
  g.pin(m.gold,s*.275,0,0,.042,.099);
  g.pin(m.dark,0,-UPPER,0,.276,.144);
  g.finish();
}

function pod(joint,s,m) {
  const g=parts(joint);
  // Twin signal lamps recessed inside a chamfered, ivory shoulder module.
  g.sweep(m.ivory,Z,[
    [-.479,oct(0,0,.409,.431,.086)],[-.375,oct(0,0,.507,.559,.112)],
    [.332,oct(0,0,.507,.559,.112)],[.483,oct(0,-.025,.449,.463,.086)],
  ]);
  g.block(m.dark,0,-.247,-.006,.402,.13,.724,.043);
  g.sweep(m.navy,Z,[
    [.458,oct(0,-.025,.392,.429,.073)],[.523,oct(0,-.025,.372,.411,.067)],
  ]);
  g.block(m.dark,0,-.026,.524,.279,.314,.031,.012);
  for (const y of [-.099,.052]) {
    g.block(m.amber,0,y,.537,.217,.111,.027,.009);
    g.block(m.glass,0,y,.552,.177,.078,.022,.007);
  }
  g.block(m.navy,s*.247,.003,-.019,.029,.17,.579,.011);
  g.block(m.amber,s*.264,.003,-.019,.018,.132,.52,.006);
  g.block(m.glass,s*.274,.003,-.019,.012,.094,.476,.005);
  g.block(m.navy,0,.284,-.011,.215,.062,.489,.021);
  g.block(m.team,0,.313,-.012,.161,.032,.448,.011);
  for (const z of [-.093,-.014,.065]) g.block(m.steel,0,.332,z,.071,.018,.048,.006);
  g.pin(m.dark,-s*.274,0,.015,.211,.22);
  g.pin(m.navy,-s*.314,0,.015,.071,.248);
  g.finish();
}

function cockpit(joint,m) {
  const g=parts(joint);
  // Waist bearing, bevelled chin fairing and dark lower side cut-outs.
  g.block(m.dark,0,1.675,0,.592,.286,.841,.073);
  g.sweep(m.navy,Y,[
    [1.701,oct(0,.003,.752,1.115,.157)],[1.918,oct(0,.014,.89,1.41,.168)],
  ]);
  g.sweep(m.ivory,Y,[
    [1.78,oct(0,.112,.711,1.376,.151)],
    [1.852,oct(0,.129,.854,1.529,.193)],
    [2.081,oct(0,.132,.935,1.547,.235)],
    [2.138,oct(0,.127,.904,1.478,.191)],
  ]);
  g.block(m.navy,0,1.925,.892,.393,.272,.12,.041);
  g.block(m.amber,0,1.925,.957,.302,.191,.037,.013);
  g.block(m.glass,0,1.925,.979,.248,.133,.027,.008);
  for (const s of SIDES) {
    g.block(m.navy,s*.444,1.949,.147,.033,.128,.897,.013);
    g.block(m.dark,s*.46,1.946,.147,.019,.071,.794,.008);
  }

  // Gold glass shares its perimeter with the dark frame. The corner panes
  // turn down into the sill continuously as the cab leans into each step.
  const screen=(w,front,c) => [
    [-w+c,front],[w-c,front],[w-.19*c,front-.73*c],[w,front-c],[w,-.45],
    [w-.06,-.51],[-w+.06,-.51],[-w,-.45],[-w,front-c],[-w+.19*c,front-.73*c],
  ];
  g.sweep(m.navy,Y,[
    [2.061,screen(.371,.852,.175)],
    [2.164,screen(.381,.892,.17)],
    [2.257,screen(.402,.913,.177)],
    [2.49,screen(.403,.883,.19)],
    [2.633,screen(.412,.838,.191)],
  ], (n,i)=>(n===2 || n===3) && (i===0 || i===1 || i===9) ? m.glass : m.navy);
  g.face(m.oreLight,[
    [-.188,2.257,.918],[-.045,2.257,.918],[.154,2.49,.888],[.007,2.49,.888],
  ]);
  g.face(m.oreLight,[
    [-.186,2.164,.897],[-.096,2.164,.897],[-.045,2.257,.918],[-.188,2.257,.918],
  ]);

  // Cobalt brow, paired white slashes and the top roof vent.
  g.sweep(m.team,Z,[
    [-.464,oct(0,2.57,.77,.637,.103)],
    [.067,oct(0,2.654,.843,.536,.117)],
    [.356,oct(0,2.697,.829,.471,.133)],
    [.87,oct(0,2.598,.641,.202,.043)],
    [.923,oct(0,2.571,.557,.086,.023)],
  ]);
  for (const x of [-.156,.014]) {
    const stripe = (x,z) => [x,2.938-(z-.356)*(.2335/.514),z];
    g.face(m.white,[stripe(x,.813),stripe(x+.103,.813),stripe(x+.15,.43),stripe(x+.047,.43)]);
  }
  g.plate(m.ivory,0,.545,[
    [.35,2.911],[.21,3.067],[-.24,3.067],[-.4,2.88],[-.39,2.758],[.234,2.767],
  ],.038);
  g.plate(m.navy,0,.312,[
    [.303,2.94],[.196,3.051],[.033,3.051],[.025,3.087],[.224,3.087],[.323,2.976],
  ],.008);
  for (const z of [.113,.185]) g.block(m.dark,0,3.088,z,.202,.014,.039,.005);

  // Shoulder outriggers and rear power pack.
  for (const s of SIDES) {
    g.plate(m.ivory,s*.441,.151,[
      [.491,2.162],[.491,2.495],[.292,2.739],[-.124,2.739],
      [-.277,2.555],[-.277,2.243],[-.112,2.091],[.373,2.091],
    ],.024);
    g.pin(m.navy,s*.506,2.412,.063,.149,.247);
    g.block(m.navy,s*.301,2.45,-.437,.446,.811,.41,.073);
    g.block(m.ivory,s*.315,2.474,-.598,.516,.839,.341,.071);
    g.block(m.navy,s*.316,2.551,-.764,.33,.284,.049,.02);
    for (const y of [2.473,2.553,2.633]) g.block(m.steel,s*.316,y,-.795,.236,.03,.024,.008);
    g.block(m.amber,s*.317,2.266,-.77,.203,.079,.029,.012);
    g.block(m.glass,s*.317,2.267,-.786,.162,.047,.018,.006);
  }
  g.block(m.navy,0,2.415,-.659,.137,.746,.288,.029);
  g.block(m.navy,.427,2.925,-.605,.139,.151,.141,.02);
  g.finish();
}

// A two-link solve with a rearward pole keeps the knee bent the same way
// through the entire stride. Each joint stays rigid, including at footfall.
const up=new T.Vector3(), right=new T.Vector3(), front=new T.Vector3();
const transform=new T.Matrix4();
function align(link,start,end) {
  link.position.copy(start);
  up.subVectors(start,end).normalize();
  right.set(1,0,0).addScaledVector(up,-up.x).normalize();
  front.crossVectors(right,up);
  link.quaternion.setFromRotationMatrix(transform.makeBasis(right,up,front));
}
function solve(leg) {
  const {hip,knee,ankle,direction,pole}=leg;
  direction.subVectors(ankle,hip);
  const length=direction.length();
  direction.multiplyScalar(1/length);
  const along=(UPPER*UPPER-LOWER*LOWER+length*length)/(2*length);
  const reach=Math.sqrt(Math.max(0,UPPER*UPPER-along*along));
  pole.set(0,0,-1).addScaledVector(direction,direction.z).normalize();
  knee.copy(hip).addScaledVector(direction,along).addScaledVector(pole,reach);
  align(leg.upper,hip,knee);
  align(leg.lower,knee,ankle);
}

export default function create(m) {
  const root=new T.Group();
  root.name='Mech';
  const chassis=group(root,'Pelvis',0,PELVIS,0);
  const belt=parts(chassis);
  belt.block(m.navy,0,0,0,1.311,.227,.303,.052);
  belt.block(m.dark,0,-.024,0,.673,.25,.486,.068);
  for (const s of SIDES) belt.pin(m.navy,s*.385,0,0,.204,.177);
  belt.finish();

  const head=group(chassis,'Scanner');
  const hull=group(head,'Cockpit',0,-PELVIS,0);
  cockpit(hull,m);
  const antenna=group(hull,'RadioMast',.427,2.973,-.605);
  const mast=parts(antenna);
  mast.block(m.navy,0,.204,0,.073,.425,.073,.012);
  mast.block(m.gold,0,.449,0,.081,.118,.081,.012);
  mast.finish();

  const legs=SIDES.map(s=>{
    const id=s<0?'L':'R';
    const arm=group(hull,'Shoulder_'+id,s*.861,2.411,.082);
    pod(arm,s,m);
    const upper=group(root,'Thigh_'+id);
    const lower=group(root,'Shin_'+id);
    const sole=group(root,'Foot_'+id);
    thigh(upper,s,m); shin(lower,s,m); foot(sole,m);
    return {
      s,arm,upper,lower,sole,
      hip:new T.Vector3(), knee:new T.Vector3(), ankle:new T.Vector3(),
      direction:new T.Vector3(), pole:new T.Vector3(),
    };
  });

  function update(t,build=1,motion=1) {
    const active=T.MathUtils.clamp(motion,0,1);
    const u=T.MathUtils.euclideanModulo(t,6)/6;
    const stride=u*4+.062;
    const step=stride*TAU;
    const support=Math.sin(step-.23)*active;
    const spring=Math.cos(2*step-.46)*active;
    const scan=Math.sin(u*TAU);
    chassis.position.set(.112*support,PELVIS-.036*spring+.012*Math.sin(2*u*TAU),.017*spring);
    chassis.rotation.set(.014*spring,-.078*active*Math.cos(step-.23),-.041*support);
    head.rotation.set(.013*spring+.028*active,.098*scan+.139*Math.cos(step-.23)*active,.025*support);
    antenna.rotation.set(-.07*active+.065*spring,0,.079*support-.036*scan);
    for (const leg of legs) {
      const {s,arm,sole,hip,ankle}=leg;
      const phase=(stride+(s<0 ? .5 : 0))%1;
      const swing=Math.max(0,(phase-CONTACT)/(1-CONTACT));
      const lift=Math.sin(Math.PI*swing)**2;
      // Match both horizontal velocity and acceleration at toe-off and
      // landing. During stance the sole travels at a constant ground speed.
      const carry=2*(1-CONTACT)/CONTACT;
      const progress=swing>0
        ? (2+carry)*T.MathUtils.smootherstep(swing,0,1)-1-carry*swing
        : 1-2*phase/CONTACT;
      const tilt=.315*Math.sin(TAU*swing)*lift*active;
      sole.position.set(s*(STANCE+.045*lift*active),.258*lift*active,.344*progress*active);
      sole.rotation.set(tilt,s*.049,0,'YXZ');
      hip.set(s*STANCE,0,0).applyQuaternion(chassis.quaternion).add(chassis.position);
      ankle.set(0,.36,-.092).applyQuaternion(sole.quaternion).add(sole.position);
      solve(leg);
      arm.rotation.set(.142*progress*active+.037*scan,s*.025*lift*active,s*.022*spring);
    }
  }
  update(0);
  return {root,update};
}
