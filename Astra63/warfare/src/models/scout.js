import * as T from 'three';

const {sin, cos, PI, sqrt, max} = Math;
const TAU = 2 * PI;
const down = new T.Vector3(0, -1, 0);

// Flat shaded surfaces are gathered by joint and shared material at authoring
// time. A stripe or a bevel costs only its triangles, not a separate draw call.
function joint(parent, name, x=0, y=0, z=0) {
  const node = new T.Group();
  node.name = parent ? parent.name.split('_',1)[0] + '_' + name : name;
  node.position.set(x,y,z);
  parent?.add(node);
  return node;
}

function paint(parent, material, triangles) {
  const bins = parent.bins ??= new Map();
  if (!bins.has(material)) bins.set(material, []);
  const bin = bins.get(material);
  for (const p of triangles) bin.push(...p);
  return triangles;
}

function finish(node, palette) {
  for (const child of node.children) finish(child, palette);
  if (!node.bins) return;
  for (const [material, positions] of node.bins) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, material);
    mesh.name = node.name + '_' + palette.get(material);
    node.add(mesh);
  }
  delete node.bins;
}

// Rings run from the front towards +X. All face winding is outward.
function loft(parent, material, rings) {
  const triangles = [], bottom = rings[0], top = rings.at(-1);
  const n = bottom.length;
  for (let i=1; i<rings.length; ++i) {
    const a = rings[i-1], b = rings[i];
    for (let j=0; j<n; ++j) {
      const k = (j+1)%n;
      triangles.push(a[j],a[k],b[k], a[j],b[k],b[j]);
    }
  }
  for (let j=1; j<n-1; ++j) {
    triangles.push(bottom[0],bottom[j+1],bottom[j], top[0],top[j],top[j+1]);
  }
  return paint(parent, material, triangles);
}

function ring(y, rx, rz, cx=0, cz=0, cut=.45) {
  const x = rx*(1-cut), z = rz*(1-cut);
  return [[x,rz],[rx,z],[rx,-z],[x,-rz],[-x,-rz],[-rx,-z],[-rx,z],[-x,rz]]
    .map(([u,v])=>[cx+u,y,cz+v]);
}

function block(node, material, x,y,z, w,h,d, r=.008) {
  const a=w/2, b=h/2, c=d/2;
  const cut = Math.min(.75,r*1.15/Math.min(a,c));
  const f = (offset, bevel) => ring(y+offset,a-bevel,c-bevel,x,z,bevel ? cut*.4 : cut);
  return loft(node,material,[f(-b,r*.72),f(-b+r,0),f(b-r,0),f(b,r*.72)]);
}

function round(node, material, x,y,z, profile, sides=12, axisX=false) {
  const bands = profile.map(([height,radius])=>Array.from({length:sides}, (_,i)=>{
    const a = (i+.5)*TAU/sides, u = radius*sin(a), v = radius*cos(a);
    return axisX ? [x+height,y-u,z+v] : [x+u,y+height,z+v];
  }));
  return loft(node,material,bands);
}

// Trim a marking against each underlying facet, so it keeps contact with the
// curved surface without a texture atlas, translucent sorting or z-fighting.
function inlay(node, material, surface, planes, bias) {
  const output = [];
  for (let i=0;i<surface.length;i+=3) {
    let poly = surface.slice(i,i+3);
    for (const fn of planes) {
      if (poly.length<3) break;
      const out = [];
      for (let j=0;j<poly.length;j++) {
        const a=poly[j], b=poly[(j+1)%poly.length], da=fn(...a), db=fn(...b);
        if (da>=0) out.push(a);
        if (da*db<0) out.push(a.map((v,k)=>v+(b[k]-v)*da/(da-db)));
      }
      poly = out;
    }
    const points = poly.map(p=>p.map((v,j)=>v+bias[j]));
    for(let k=1;k<points.length-1;k++) output.push(points[0],points[k],points[k+1]);
  }
  if (output.length) paint(node,material,output);
}

function helmet(head,m,{mark,chin=m.team}={}) {
  // The helmet tapers toward the nape. Its visor peak projects over the glass.
  const rim = (y,rx,rz,nose,lift) => Array.from({length:16},(_,i)=>{
    const a=i*TAU/16, f=cos(a);
    return [rx*sin(a),y+lift*f,rz*f+nose*max(f,0)**2];
  });
  loft(head,m.dark,[
    rim(-.210,.149,.123,.054,0),rim(-.139,.213,.170,.025,0),
    rim(-.069,.231,.215,0,0),rim(.024,.244,.224,0,0),rim(.101,.221,.206,0,0)
  ]);
  loft(head,m.teamDark,[rim(.003,.266,.257,.054,.053),rim(.026,.287,.269,.059,.053)]);
  const shell = loft(head,m.team,[
    rim(.026,.287,.269,.059,.053),rim(.061,.282,.262,.056,.052),
    rim(.083,.279,.259,.018,.043),rim(.148,.258,.239,.010,.030),
    rim(.210,.223,.206,.005,.017),rim(.260,.169,.158,0,.008),
    rim(.294,.099,.093,0,.001),rim(.305,.045,.042,0,0)
  ]);
  if (mark) mark(head,m,shell);
  else for (const s of [-1,1]) {
    const axis = (x,y,z)=>s*(x+.33*(z-.18)-.015);
    inlay(head,m.white,shell,[
      (x,y,z)=>axis(x,y,z)-.017, (x,y,z)=>.074-axis(x,y,z),
      (x,y)=>y-.127, (x,y,z)=>z-.102
    ],[0,.0017,.0016]);
  }

  // A recessed graphite lip frames a single unbroken amber face shield.
  const shield = (y,w,d) => [
    [0,1],[.61,.91],[.94,.66],[1,.23],[.8,-.06],[-.8,-.06],[-1,.23],[-.94,.66],[-.61,.91]
  ].map(([x,z])=>[x*w,y,z*d]);
  loft(head,m.navy,[shield(-.144,.213,.274),shield(-.117,.216,.279)]);
  loft(head,m.navy,[shield(.041,.237,.291),shield(.069,.240,.295)]);
  const glass = loft(head,m.glass,[
    shield(-.120,.201,.267),shield(-.099,.214,.274),
    shield(.025,.231,.289),shield(.043,.227,.286)
  ]);
  inlay(head,m.oreLight,glass,[
    (x,y,z)=>z-.16,(x,y)=>x-.74*y+.090,(x,y)=>-x+.74*y-.048
  ],[0,0,.0015]);
  loft(head,chin,[
    shield(-.222,.142,.237),shield(-.205,.199,.255),
    shield(-.157,.224,.271),shield(-.141,.218,.266)
  ]);
  loft(head,m.navy,[
    ring(-.223,.052,.038,0,.229),ring(-.212,.069,.039,0,.241),
    ring(-.147,.074,.038,0,.251),ring(-.128,.056,.030,0,.250)
  ]);
  for (const s of [-1,1]) {
    const ear = profile=>s===1 ? profile : [...profile].reverse().map(([x,r])=>[-x,r]);
    round(head,m.dark,0,-.003,-.014,ear([[.209,.112],[.249,.141],[.285,.141]]),12,true);
    round(head,m.navy,0,-.003,-.014,ear([[.268,.14],[.302,.136],[.324,.108]]),12,true);
    round(head,m.rubber,0,-.003,-.014,ear([[.319,.082],[.33,.078]]),12,true);
    round(head,m.gold,0,-.003,-.014,ear([[.322,.063],[.337,.064],[.344,.051]]),12,true);
  }
  block(head,m.teamDark,0,-.089,-.179,.314,.076,.105,.022);
  block(head,m.team,0,-.089,-.202,.263,.062,.079,.014);
  block(head,m.dark,0,-.089,-.241,.149,.019,.013,.005);
}

function fieldPack(chest,m) {
  const pack=joint(chest,'Radio',0,.317,-.233);
  block(pack,m.navy,0,0,0,.488,.447,.235,.036);
  block(pack,m.ivory,0,.165,0,.514,.151,.253,.040);
  block(pack,m.ivory,0,-.162,0,.498,.151,.251,.039);
  block(pack,m.team,0,.017,-.114,.362,.254,.057,.021);
  for (const s of [-1,1]) {
    block(pack,m.team,s*.241,.002,0,.038,.162,.153,.013);
    block(pack,m.dark,s*.197,.007,-.131,.049,.271,.054,.010);
    block(pack,m.steel,s*.197,-.046,-.161,.036,.047,.015,.006);
    block(pack,m.white,s*.036,.025,-.146,.047,.139,.016,.005);
  }
  block(pack,m.dark,-.092,.239,-.024,.15,.025,.09,.006);
  block(pack,m.light,-.124,.254,-.025,.045,.012,.055,.003);
  block(pack,m.red,-.058,.254,-.025,.043,.012,.055,.003);
  round(pack,m.navy,.136,.229,-.041,[[0,.052],[.069,.05],[.079,.039]],8);
  const antenna=joint(pack,'Antenna',.136,.299,-.041);
  round(antenna,m.dark,0,0,0,[[0,.025],[.265,.021]],8);
  round(antenna,m.gold,0,0,0,[[.260,.027],[.339,.027],[.350,.022]],8);
  return antenna;
}

function suit(pelvis,chest,m) {
  loft(pelvis,m.navy,[
    ring(-.051,.164,.112),ring(.017,.236,.152),ring(.098,.207,.144)
  ]);
  block(pelvis,m.dark,0,.062,.005,.482,.087,.305,.019);
  for(const s of [-1,1]) {
    block(pelvis,m.navy,s*.227,.068,.031,.076,.125,.145,.016);
    block(pelvis,m.steel,s*.233,.094,.104,.038,.029,.011,.004);
  }
  block(pelvis,m.steel,0,.064,.163,.099,.072,.021,.008);
  block(pelvis,m.dark,0,.064,.175,.067,.039,.01,.004);
  loft(chest,m.dark,[
    ring(.036,.18,.13),ring(.138,.212,.142),ring(.33,.268,.17),ring(.46,.189,.14)
  ]);
  loft(chest,m.teamDark,[
    ring(.11,.203,.155),ring(.154,.228,.166),ring(.191,.228,.166)
  ]);
  loft(chest,m.ivory,[
    ring(.16,.18,.168,0,.028),ring(.218,.233,.188,0,.026),
    ring(.345,.240,.192,0,.025),ring(.436,.202,.156,0,.023),
    ring(.46,.165,.146,0,.017)
  ]);
  block(chest,m.navy,0,.306,.221,.112,.068,.034,.008);
  block(chest,m.gold,0,.306,.239,.064,.027,.014,.005);
  round(chest,m.navy,0,.436,.012,[[-.009,.188],[.039,.21],[.05,.19]],10);
  round(chest,m.dark,0,.441,.012,[[.021,.138],[.139,.135]],10);
}

function pauldron(node,m,s) {
  // The ivory shoulder wraps around the joint independently of the sleeve.
  const arch = (y,w,d,offset)=>Array.from({length:12},(_,j)=>{
    const a=j*TAU/12;
    return [w*sin(a)+s*offset,y+.030*s*sin(a),d*cos(a)];
  });
  loft(node,m.dark,[arch(-.098,.140,.166,.032),arch(-.058,.15,.178,.026)]);
  const cap=loft(node,m.ivory,[
    arch(-.077,.153,.187,.036),arch(-.046,.154,.192,.035),
    arch(.014,.144,.179,.027),arch(.069,.118,.139,.012),
    arch(.109,.088,.091,.003),arch(.118,.053,.055,0)
  ]);
  for (const sign of [-1,1]) {
    const axis = (x,y,z)=>sign*(.96*s*x-.43*y-.33*z-.064);
    const height = (x,y,z)=>.91*y-.21*s*x-.37*z;
    inlay(node,m.team,cap,[
      (x,y,z)=>axis(x,y,z)-.012,(x,y,z)=>.058-axis(x,y,z),
      (x,y,z)=>s*x-.02,(x,y,z)=>z+.027,
      (x,y,z)=>height(x,y,z)+.060,(x,y,z)=>.039-height(x,y,z)
    ],[.0019*s,.0015,.0018]);
  }
}

function carryProp(prop,m) {
  // A single chunky, fictional energy tool. Both gloves ride on the prop;
  // the arms solve to their wrist sockets so the hands never slide.
  block(prop,m.navy,.01,-.028,0,.681,.140,.149,.024);
  block(prop,m.ivory,-.202,.036,0,.224,.097,.124,.019);
  block(prop,m.navy,-.316,-.007,0,.051,.170,.145,.017);
  block(prop,m.ivory,.119,.025,0,.449,.152,.156,.018);
  block(prop,m.ivory,.363,.011,0,.107,.159,.150,.017);
  block(prop,m.navy,.128,.111,0,.332,.053,.077,.012);
  block(prop,m.navy,-.096,.099,0,.079,.075,.081,.012);
  block(prop,m.dark,.055,-.117,0,.134,.128,.118,.016);
  block(prop,m.navy,.055,-.165,0,.149,.041,.125,.008);
  for (const s of [-1,1]) {
    block(prop,m.navy,.183,.022,s*.080,.195,.080,.023,.011);
    block(prop,m.glass,.183,.022,s*.094,.151,.041,.014,.006);
  }
  round(prop,m.dark,0,0,0,[[.402,.067],[.434,.070],[.445,.058]],10,true);
  round(prop,m.navy,0,0,0,[[.438,.045],[.516,.045],[.530,.039]],10,true);
  round(prop,m.rubber,0,0,0,[[.528,.024],[.532,.024]],10,true);
  for(const side of [-1,1]) {
    const x = side<0 ? -.205 : .174;
    const y = side<0 ? -.074 : -.081;
    block(prop,m.rubber,x,y,-.002,.148,.132,.173,.032);
    for(let k=-1; k<=1; k++) {
      block(prop,m.navy,x+k*.045,y+.011,.077,.043,.099,.047,.013);
    }
    block(prop,m.dark,x+.023,y+.052,-.059,.128,.061,.078,.016);
  }
}

function arm(chest,m,s,label) {
  const pad=joint(chest,label+'_Pauldron',s*.295,.406,0);
  pauldron(pad,m,s);
  const upper=joint(chest,label+'_UpperArm'), lower=joint(chest,label+'_Forearm');
  round(upper,m.navy,0,0,0,[[-.248,.077],[-.176,.095],[-.104,.102],[.017,.082]],10);
  round(upper,m.teamDark,0,0,0,[[-.204,.092],[-.184,.102],[-.151,.104],[-.14,.098]],10);
  round(lower,m.team,0,0,0,[[-.109,.082],[-.073,.105],[.012,.103],[.054,.077]],10);
  round(lower,m.ivory,0,0,0,[[-.215,.082],[-.171,.105],[-.083,.107],[-.071,.095]],10);
  round(lower,m.dark,0,0,0,[[-.255,.067],[-.209,.084],[-.199,.075]],10);
  return {pad,upper,lower, shoulder:new T.Vector3(s*.275,.407,0),
    wrist:new T.Vector3(s<0?-.211:.181,s<0?-.072:-.046,s<0?-.045:-.068),
    poleArm:new T.Vector3(s*1.42,-.46,-.55)};
}

function leg(root,m,s,label) {
  const thigh=joint(root,label+'_Thigh'), shin=joint(root,label+'_Shin');
  const boot=joint(root,label+'_Boot');
  loft(thigh,m.navy,[
    ring(-.342,.092,.092),ring(-.249,.113,.125),ring(-.111,.121,.129),ring(.026,.098,.11)
  ]);
  loft(thigh,m.teamDark,[
    ring(-.223,.116,.116),ring(-.203,.119,.133),ring(-.118,.127,.136),ring(-.1,.117,.118)
  ]);
  loft(shin,m.rubber,[
    ring(-.313,.105,.106),ring(-.178,.113,.108),ring(-.081,.118,.123),ring(.026,.088,.098)
  ]);
  loft(shin,m.ivory,[
    ring(-.112,.109,.116),ring(-.09,.13,.136),ring(-.031,.13,.133),ring(-.017,.119,.122)
  ]);
  loft(shin,m.ivory,[
    ring(-.109,.064,.053,0,.108),ring(-.085,.099,.061,0,.109),
    ring(.023,.099,.057,0,.114),ring(.069,.057,.046,0,.105)
  ]);
  // Ankle pivot is 14 cm above the sole. Shape the heel and toe separately.
  loft(boot,m.dark,[
    ring(-.140,.122,.177,0,.052,.36),ring(-.122,.136,.192,0,.055,.39),
    ring(-.084,.137,.191,0,.055,.39),ring(-.074,.127,.181,0,.055,.39)
  ]);
  loft(boot,m.navy,[
    ring(-.094,.138,.190,0,.055,.39),ring(-.050,.135,.186,0,.054,.39),
    ring(-.004,.113,.156,0,.038,.43),ring(.038,.103,.115,0,.004,.42)
  ]);
  loft(boot,m.ivory,[
    ring(-.009,.119,.037,0,.176,.35),ring(.005,.125,.038,0,.161,.34),
    ring(.036,.114,.036,0,.117,.26),ring(.041,.092,.028,0,.111,.24)
  ]);
  return {thigh,shin,boot, s, socket:new T.Vector3(s*.128,0,0),
    pole:new T.Vector3(s*.22,0,1)};
}

// Two-link solve in the parent frame. Reusable scratch vectors keep updates
// allocation-free when many scouts share the same clip.
function limbSolver() {
  const line=new T.Vector3(), bend=new T.Vector3(), axis=new T.Vector3();
  return (upper,lower,start,end,pole,a,b)=>{
    line.subVectors(end,start);
    const d=line.length();
    line.multiplyScalar(1/d);
    const along=(a*a-b*b+d*d)/(2*d), across=sqrt(max(0,a*a-along*along));
    bend.copy(pole).addScaledVector(line,-line.dot(pole)).normalize();
    upper.position.copy(start);
    lower.position.copy(start).addScaledVector(line,along).addScaledVector(bend,across);
    upper.quaternion.setFromUnitVectors(down,axis.subVectors(lower.position,start).normalize());
    lower.quaternion.setFromUnitVectors(down,axis.subVectors(end,lower.position).normalize());
  };
}

// The medic shares the same underlying infantry proportions and joint math.
export { joint, finish, loft, ring, block, round, inlay, helmet, suit, arm, leg, limbSolver };

export default function create(m) {
  const root=joint(null,'Scout_Root');
  const pelvis=joint(root,'Hips',0,.708,0), chest=joint(pelvis,'Spine');
  const head=joint(chest,'Helmet',0,.735,.022), prop=joint(chest,'PulseCarbine');
  head.scale.set(.94,.985,.96);
  suit(pelvis,chest,m);
  const antenna=fieldPack(chest,m);
  helmet(head,m);
  carryProp(prop,m);
  const limbs = [-1,1].map(s=>{
    const side = s===1?'Left':'Right';
    return {...arm(chest,m,s,side),...leg(root,m,s,side)};
  });
  finish(root, new Map(Object.entries(m).map(([k,v])=>[v,k])));
  const solve=limbSolver(), target=new T.Vector3();
  function update(t,build=1,motion=1) {
    const cycle=t*TAU/6, q=8*cycle;
    const run=motion, idle=1-run;
    const breath=sin(2*cycle), shift=sin(cycle)*idle;
    const sway=sin(q)*run, twist=cos(q)*run, bob=-cos(2*q)*run;
    pelvis.position.set(.018*shift-.026*sway,.708+.004*breath+.014*bob-.009*run,.008*shift);
    pelvis.rotation.set(0,.105*twist,.036*sway-.019*shift);
    chest.position.y=.006*breath;
    chest.rotation.set(.031+.104*run+.018*bob,-.212*twist-.04*shift,-.069*sway+.021*shift,'YXZ');
    head.rotation.set(-.066-.061*run+.017*sin(2*q-.64)*run+.024*breath,
      .054*twist+idle*(.245*sin(cycle)-.105*sin(2*cycle)),.026*sway-.029*shift,'YXZ');
    antenna.rotation.set(.028+.046*sin(2*q-.4)*run,0,.056*sway);
    prop.position.set(.053+.016*twist,.198+.008*breath+.023*run+.015*sin(2*q-.3)*run,.301+.012*sway);
    prop.rotation.set(.019*sway,-.139+.067*twist,-.278+.028*breath+.110*run+.042*sin(q-.35)*run,'YXZ');
    for(const l of limbs) {
      const s=l.s;
      const swing=max(0,s*sway), lift=swing*swing;
      const stride=-s*twist;
      l.boot.position.set(s*(.258-.080*run+.014*lift),.140+.116*lift,
        -.035*s*idle+.214*stride);
      l.boot.rotation.set(-.46*stride*lift,s*(.211-.132*run),.035*s*lift,'YXZ');
      target.copy(l.socket).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      solve(l.thigh,l.shin,target,l.boot.position,l.pole,.316,.296);
      target.copy(l.wrist).applyQuaternion(prop.quaternion).add(prop.position);
      solve(l.upper,l.lower,l.shoulder,target,l.poleArm,.235,.249);
      l.pad.rotation.set(.06*run+.032*s*sway,.04*s*twist,-s*(.06+.048*run+.043*s*twist));
    }
  }
  update(0,1,1);
  return {root,update};
}
