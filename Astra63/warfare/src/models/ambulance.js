import * as T from 'three';
import { group } from '../kit.js';
import { batch, plan, wheelRig } from './apc.js';

// Field ambulance. Its smaller wheelbase shares the carrier's tyre tooling.
const TAU = Math.PI*2;
const AXLES = [1.002,-.148,-1.298];
const RADIUS = .529;
const TRACK = .986;
const SIDES = [-1,1];

function chassis(g,m) {
  g.block(m.dark,0,.725,-.081,1.423,.603,3.416,.118);
  g.block(m.navy,0,.519,-.09,1.171,.217,3.361,.047);
  for (const z of AXLES) g.block(m.steel,0,RADIUS,z,1.803,.179,.157,.037);

  // Prominent two-tier wheel arches. The ends drop low between axles.
  for (const s of SIDES) {
    const arch = (x0,x1,contour,trim,cut) => {
      const a=s*x0,b=s*x1;
      g.side(m.ivory,Math.min(a,b),Math.max(a,b),contour,trim,cut);
    };
    for (const [i,z] of AXLES.entries()) {
      const p=(offsetZ,y)=>[z+offsetZ,y];
      const left=i===2 ? .591 : .571;
      const right=i===0 ? .609 : .57;
      arch(.658,1.053,[
        p(-left,.907),p(-.378,1.238),p(.371,1.238),p(right,.914),
        p(right-.086,.862),p(.288,1.125),p(-.29,1.125),p(-left+.085,.863),
      ],[
        p(-left+.035,.912),p(-.353,1.21),p(.35,1.21),p(right-.036,.921),
        p(right-.087,.894),p(.298,1.147),p(-.304,1.147),p(-left+.08,.897),
      ],.026);
    }
    arch(.566,.876,[
      [.381,1.244],[.457,1.486],[.851,1.486],[1.149,1.206],
      [1.002,1.197],[.796,1.334],[.553,1.334],[.51,1.219],
    ],[
      [.41,1.259],[.473,1.465],[.841,1.465],[1.108,1.217],
      [1.011,1.213],[.805,1.345],[.538,1.345],[.499,1.242],
    ],.022);
    g.block(m.navy,s*.719,1.208,.692,.242,.283,.55,.037);
  }

  // Faceted impact blocks and alternating golden bumper inserts.
  g.loft(m.dark,[
    plan(.379,.811,1.929,1.601,.086,.045),plan(.441,.891,1.978,1.564,.09,.069),
    plan(.73,.891,1.978,1.564,.09,.069),plan(.799,.854,1.934,1.574,.089,.053),
  ]);
  g.block(m.navy,0,.6,1.918,.597,.292,.24,.043);
  for (const s of SIDES) {
    g.block(m.navy,s*.727,.597,1.807,.384,.428,.462,.082);
    g.block(m.gold,s*.388,.587,1.975,.138,.276,.109,.022);
    const l=s*.329,r=s*.838;
    g.side(m.ivory,Math.min(l,r),Math.max(l,r),[
      [1.918,.778],[1.918,1.146],[1.686,1.297],[1.23,1.297],
      [1.231,1.184],[1.49,.921],[1.573,.778],
    ],[
      [1.883,.806],[1.883,1.128],[1.672,1.262],[1.255,1.262],
      [1.258,1.195],[1.506,.936],[1.59,.806],
    ],.034);
    g.block(m.navy,s*.589,.966,1.921,.369,.244,.052,.021);
    g.block(m.amber,s*.589,.966,1.951,.321,.201,.033,.013);
    g.block(m.glass,s*.589,.966,1.973,.28,.157,.03,.01);
  }
  g.block(m.ivory,0,.983,1.822,.611,.497,.339,.051);
  g.block(m.dark,0,.966,1.992,.447,.302,.042,.012);
  g.block(m.sand,0,.96,2.013,.475,.047,.025,.009);
  for (const y of [.871,1.048]) g.block(m.steel,0,y,2.013,.397,.022,.022,.007);
}

function cab(g,m) {
  g.loft(m.team,[
    plan(1.055,.607,1.849,.28,.082),plan(1.269,.617,1.799,.269,.075),
    plan(1.443,.594,1.423,.301,.068),
  ]);
  const lo=plan(1.436,.574,1.427,.293,.085,.053);
  const hi=plan(1.94,.554,1.146,.327,.091,.034);
  g.loft(m.navy,[lo,hi]);
  // Windscreen with folded corner glass and a diagonal reflection.
  for (const i of [0,1,2,6,7]) {
    const j=(i+1)%8;
    const sample=(f,h) => {
      const v=lo[i].map((a,k)=>T.MathUtils.lerp(
        T.MathUtils.lerp(a,lo[j][k],f),T.MathUtils.lerp(hi[i][k],hi[j][k],f),h));
      if (i!==0) v[0]+=i>=6 ? -.008 : .008;
      if (i!==2 && i!==6) v[2]+=.007;
      return v;
    };
    const l=[.037,.108,.027,0,0,0,.254,.116][i];
    const r=[.963,.904,.745,0,0,0,.973,.909][i];
    g.face(m.glass,[sample(l,.071),sample(r,.071),sample(r,.931),sample(l,.931)]);
    if (i===0) {
      const shine=(u,v)=>{ const point=sample(u,v); point[2]+=.005; return point; };
      g.face(m.oreLight,[shine(.362,.071),shine(.599,.071),shine(.754,.929),shine(.516,.929)]);
    }
  }
  for (const s of SIDES) g.block(m.steel,s*.567,1.677,.508,.064,.51,.143,.02);
  g.loft(m.team,[
    plan(1.904,.603,1.338,.255,.072),plan(2.012,.606,1.344,.253,.086),
    plan(2.132,.533,.938,.28,.045),
  ]);
  for (const x of [-.16,.036]) {
    const stripe=(x,z)=>[x,2.137-(z-.938)*(.12/.406),z];
    g.face(m.white,[stripe(x,1.311),stripe(x+.119,1.311),
      stripe(x+.169,.983),stripe(x+.05,.983)]);
  }
  g.block(m.navy,0,2.15,.592,1.02,.131,.247,.026);
  g.block(m.gold,0,2.244,.636,.409,.209,.321,.032);
  for (const s of SIDES) {
    g.block(m.navy,s*.367,2.233,.647,.32,.228,.333,.056);
    g.block(m.amber,s*.367,2.232,.804,.247,.157,.044,.017);
    g.block(m.glass,s*.367,2.232,.827,.216,.123,.019,.008);
  }
}

function emblem(g,m,s) {
  // The plus sign is its own fixed white surface. Only its background and
  // the body belt share the player's team slot.
  const z=-.826,y=1.832;
  const panel=(w,b)=>[
    [z-w+b,y-w],[z+w-b,y-w],[z+w,y-w+b],[z+w,y+w-b],
    [z+w-b,y+w],[z-w+b,y+w],[z-w,y+w-b],[z-w,y-w+b],
  ];
  g.side(m.team,Math.min(s*.932,s*.995),Math.max(s*.932,s*.995),panel(.379,.077),panel(.359,.067),.011);
  const w=.258,b=.085;
  const mark=[
    [-w,-b],[-b,-b],[-b,-w],[b,-w],[b,-b],[w,-b],[w,b],[b,b],
    [b,w],[-b,w],[-b,b],[-w,b],
  ].map(([a,t])=>[z+a,y+t]);
  g.side(m.white,Math.min(s*.987,s*1.005),Math.max(s*.987,s*1.005),mark);
}

function bay(g,m) {
  g.block(m.sand,0,1.694,-.174,1.259,1.174,1.043,.061);
  g.block(m.navy,0,1.061,-.826,1.497,.191,2.254,.047);
  // Enclosed berth under a roller shutter, with a padded interior.
  g.block(m.navy,0,1.727,-.726,1.28,1.196,.089,.027);
  g.block(m.steel,0,1.216,-1.23,.834,.106,.94,.029);
  g.block(m.ivory,0,1.302,-1.214,.752,.085,.925,.038);
  g.block(m.white,0,1.382,-.926,.602,.107,.225,.042);
  g.block(m.team,0,1.35,-1.472,.754,.033,.296,.011);
  g.block(m.navy,0,2.181,-.802,.678,.09,.156,.027);
  g.block(m.light,0,2.165,-.884,.516,.058,.025,.009);
  g.block(m.steel,0,.908,-1.876,1.133,.119,.191,.028);
  g.block(m.ivory,0,2.294,-1.944,1.156,.13,.107,.021);
  for (const s of SIDES) {
    const x0=s*.575,x1=s*.938;
    g.side(m.ivory,Math.min(x0,x1),Math.max(x0,x1),[
      [.363,1.13],[.363,2.334],[.263,2.449],[-1.803,2.449],
      [-1.949,2.314],[-1.949,1.155],[-1.816,1.035],[.208,1.035],
    ],[
      [.306,1.191],[.306,2.307],[.228,2.372],[-1.782,2.372],
      [-1.901,2.277],[-1.901,1.201],[-1.769,1.104],[.183,1.104],
    ],.079);
    g.block(m.team,s*.936,1.731,-.794,.034,.261,2.203,.009);
    g.block(m.team,s*.754,1.731,.357,.249,.261,.029,.01);
    // Continue the belt over the chamfer, leaving thin expansion joints
    // between the three modules of the medical compartment.
    g.face(m.team,[
      [s*.873,1.60,.374],[s*.953,1.60,.302],
      [s*.953,1.862,.302],[s*.873,1.862,.374],
    ],s<0);
    for (const z of [-.313,-1.343]) {
      g.block(m.sand,s*.939,1.401,z,.012,.403,.014,.004);
      g.block(m.teamDark,s*.952,1.731,z,.008,.261,.014,.003);
      g.block(m.sand,s*.939,2.112,z,.012,.498,.014,.004);
    }
    emblem(g,m,s);
    for (const z of [-.04,-1.626]) {
      for (const h of [2.025,2.141]) {
        g.block(m.sand,s*.942,h,z,.019,.082,.344,.006);
        g.block(m.navy,s*.955,h+.007,z,.013,.048,.319,.005);
      }
    }
    // Rear lamp pairs and two vertical guides for the travelling shutter.
    g.block(m.navy,s*.572,1.7,-1.932,.061,1.265,.084,.019);
    g.block(m.navy,s*.741,1.336,-1.95,.178,.42,.069,.026);
    g.block(m.red,s*.741,1.419,-1.982,.131,.138,.033,.013);
    g.block(m.glass,s*.741,1.249,-1.981,.131,.107,.033,.013);
    g.block(m.navy,s*.409,2.489,.097,.16,.073,.354,.022);
  }
  g.block(m.ivory,0,2.393,-.796,1.619,.137,2.232,.035);
  g.loft(m.ivory,[
    plan(2.248,.852,.364,-.203,.065),
    plan(2.363,.852,.332,-.203,.056),
    plan(2.488,.724,.233,-.191,.044),
  ]);
  g.block(m.sand,0,2.464,-1.598,.725,.028,.26,.009);
  for (const z of [-1.664,-1.565]) g.block(m.ivory,0,2.477,z,.628,.017,.047,.006);
  g.loft(m.team,[
    plan(2.448,.474,-.285,-1.349,.093),
    plan(2.488,.474,-.285,-1.349,.093),
    plan(2.501,.457,-.3,-1.334,.088),
  ]);
  g.block(m.white,0,2.504,-.817,.217,.019,.697,.005);
  for (const s of SIDES) {
    g.block(m.white,s*.223,2.504,-.817,.232,.019,.218,.005);
    g.block(m.navy,s*.614,2.475,-1.669,.354,.079,.358,.025);
    g.block(m.gold,s*.614,2.534,-1.669,.296,.135,.308,.048);
    g.block(m.amber,s*.757,2.537,-1.669,.044,.09,.212,.017);
    g.block(m.glass,s*.781,2.537,-1.669,.018,.068,.168,.007);
  }
}

function indicators(body,s,m) {
  const id=s<0?'L':'R';
  const front=group(body,'ResponseLight_'+id,s*.367,2.232,.843);
  const lens=batch(front);
  lens.block(m.light,0,0,0,.207,.117,.02,.009);
  lens.bake();
  const rear=group(body,'RoofBeacon_'+id,s*.614,2.576,-1.669);
  const cap=batch(rear);
  cap.block(m.light,0,.012,0,.207,.048,.217,.019);
  cap.bake();
  return {front,rear,s};
}

function shutter(body,m,index) {
  const joint=group(body,'Roller_'+index);
  const g=batch(joint);
  g.block(index===3 ? m.team : m.ivory,0,0,0,1.109,.189,.062,.012);
  if (index===0) {
    g.block(m.navy,0,.003,-.029,.468,.068,.019,.008);
    g.block(m.steel,0,.008,-.04,.312,.031,.011,.004);
  }
  if (index===4) {
    for (const s of SIDES) {
      g.block(m.navy,s*.24,0,-.03,.361,.136,.026,.01);
      g.block(m.glass,s*.24,0,-.049,.308,.094,.017,.006);
    }
  }
  g.bake();
  return joint;
}

export default function create(m) {
  const root=new T.Group();
  root.name='Ambulance';
  const body=group(root,'AmbulanceSuspension');
  const g=batch(body);
  chassis(g,m);
  cab(g,m);
  bay(g,m);
  g.bake();
  const drive=wheelRig(root,m,AXLES,TRACK,RADIUS);
  const beacons=SIDES.map(s=>indicators(body,s,m));
  const panels=Array.from({length:6},(_,i)=>shutter(body,m,i));
  function update(t,build=1,motion=1) {
    const u=T.MathUtils.euclideanModulo(t,6);
    const active=T.MathUtils.clamp(motion,0,1);
    const ease=(a,b)=>T.MathUtils.smootherstep(u,a,b);
    const cruise=active*(ease(0,.55)-ease(2.89,3.44));
    const bend=.084*Math.sin(TAU*u/3.44)*cruise;
    const distance=(u<.55 ? u*u/1.1 : u<2.89 ? u-.275 :
      u<3.44 ? 2.89-(3.44-u)**2/1.1 : 2.89)/2.89;
    drive(TAU*3*distance*active,bend);
    const bob=Math.sin(TAU*2.3*u)*cruise;
    const brake=active*(ease(2.82,3.25)-ease(3.25,3.69));
    body.position.y=.012*cruise+.009*bob-.009*brake;
    body.rotation.x=.004*bob+.009*brake-.008*active*(ease(0,.35)-ease(.35,.69));
    body.rotation.z=.118*bend;
    // Reveal amber and white cores in alternation without modifying a shared
    // material. All flashes and the service door survive ordinary GLB export.
    for (const {front,rear,s} of beacons) {
      const flash=.5+.5*s*Math.sin(TAU*2*u);
      const weight=active*T.MathUtils.smoothstep(flash,.22,.81);
      front.scale.x=.005+.995*weight;
      front.position.z=.823+.021*weight;
      rear.position.y=2.556+.049*weight;
    }
    const open=active*(ease(3.36,4.31)-ease(4.967,5.936));
    // Follow two straight sections joined by a quarter circle. Each slat
    // rolls into the ceiling instead of disappearing through the roof.
    const r=.189;
    panels.forEach((panel,i)=>{
      const along=1.216+.19*i+1.211*open;
      const excess=Math.max(0,along-2.103);
      const angle=Math.min(Math.PI/2,excess/r);
      const y=Math.min(2.103,along)+r*Math.sin(angle);
      const z=-1.936+r*(1-Math.cos(angle))+Math.max(0,excess-r*Math.PI/2);
      panel.position.set(0,y,z);
      panel.rotation.x=angle;
    });
  }
  update(0);
  return {root,update};
}
