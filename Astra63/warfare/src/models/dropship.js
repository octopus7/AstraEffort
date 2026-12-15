import * as T from 'three';
import { group } from '../kit.js';
import { panels, station } from './vtol.js';

// B-logistics, lower right. Ground clearance, hinges and cargo space are
// authored with the nose facing +Z so units can approach the front ramp.
const TAU = 2*Math.PI;
const hands = [-1,1];
const hingeY = .411;
const hingeZ = 2.326;
const rampReach = 1.276;
const sole = .083;
const parkedAngle = Math.asin(hingeY/Math.hypot(rampReach,sole))-Math.atan2(sole,rampReach);

function bridge(p,m) {
  const {loft,block,face}=p;
  // The bridge is carried over the open bay by the two outboard pillars.
  loft(m.ivory,[
    station(-2.277,.86,1.216,1.914,.218,.098),
    station(-1.767,1.189,1.239,2.092,.315,.08),
    station(.523,1.259,1.209,2.128,.299,.079),
    station(.717,1.246,1.258,2.306,.406,.103),
    station(1.214,1.246,1.261,2.306,.406,.103),
    station(1.408,1.076,1.279,2.302,.303,.102)
  ]);
  const profile=(height,scale,depth)=>{
    const half=[[.398,2.477],[.9,2.204],[1.062,1.773],[1.071,1.258]];
    return [...half,...[...half].reverse().map(([x,z])=>[-x,z])]
      .map(([x,z])=>[x*scale,height,z+(z>1.6?depth:0)]);
  };
  loft(m.ivory,[
    profile(1.333,.89,-.083),profile(1.426,1,0),
    profile(1.654,1,0),profile(1.727,.965,-.036)
  ]);
  const low=profile(1.722,.922,-.085);
  const high=profile(2.156,.786,-.405);
  loft(m.navy,[profile(1.704,.933,-.072),low.map(([x,y,z])=>[x,y+.051,z-.026])]);
  loft(m.ivory,[
    profile(2.145,.829,-.373),profile(2.211,.829,-.373),
    profile(2.304,.739,-.475)
  ]);
  for(const s of hands) {
    // The windscreen has six gold planes with solid, sloped mullions.
    const mirror=(mat,pts)=>{
      const out=pts.map(([x,y,z])=>[s*x,y,z]);
      face(mat,s>0?out:out.reverse());
    };
    mirror(m.glass,[low[0],low[1],high[1],high[0]]);
    mirror(m.gold,[low[1],low[2],high[2],high[1]]);
    mirror(m.glass,[low[2],low[3],high[3],high[2]]);
    for(let i=0;i<3;i++) {
      const [x,y,z]=low[i], [u,v,w]=high[i];
      const pillar=(a,h,b)=>[
        [a-.03,h,b+.024],[a+.03,h,b+.024],
        [a+.03,h,b-.024],[a-.03,h,b-.024]
      ];
      loft(m.navy,[pillar(s*x,y,i===2?1.437:z),pillar(s*u,v,w)]);
    }
    const x=.756*s;
    block(m.team,[x,1.444,2.021],[.472,.333,.823],.082,.047);
    block(m.teamDark,[x,1.443,2.42],[.38,.253,.069],.026,.017);
    block(m.gold,[x,1.444,2.461],[.305,.182,.04],.016,.012);
    block(m.glass,[x,1.444,2.486],[.252,.137,.021],.008,.009);
    for (const h of [-.065,.065]) {
      block(m.navy,[s*(1.094-h*.707),2.057+h*.707,.965],[.026,.081,.367],.005,.006,0,0,s*Math.PI/4);
      block(m.dark,[s*(1.105-h*.707),2.068+h*.707,.965],[.012,.048,.322],.004,0,0,0,s*Math.PI/4);
    }
  }
  const corner=(u,row)=>[u*row[0][0],row[0][1],row[0][2]];
  const bottom=[-1,-.617,-.012,1], upper=[-1,.015,.648,1];
  for(let i=0;i<3;i++) {
    face(i===1 ? m.oreLight:m.glass,[corner(bottom[i],low),corner(bottom[i+1],low),
      corner(upper[i+1],high),corner(upper[i],high)]);
  }
  block(m.team,[0,2.227,.348],[1.021,.25,1.96],.09,.059);
  for(const s of hands) {
    const x=s*.15;
    face(m.white,[[x-.136,2.356,.921],[x+.026,2.356,.921],
      [x+.136,2.356,-.164],[x-.026,2.356,-.164]]);
  }
  block(m.ivory,[0,2.152,-1.352],[.912,.407,1.753],.117,.076);
  for(const z of [1.574,-1.111]) {
    const y=z>0?2.361:2.424;
    block(m.navy,[0,y-.06,z],[.483,.201,.671],.028,.035);
    for (let i=-1;i<=1;i++) {
      block(m.dark,[0,y+.044,z+i*.173],[.373,.013,.092],.01);
    }
  }
  for(const s of hands) {
    block(m.navy,[s*.159,2.394,-1.875],[.213,.11,.385],.024,.015);
    block(m.dark,[s*.159,2.456,-1.875],[.139,.014,.26],.011);
    block(m.team,[s*.677,2.074,.165],[.503,.237,1.413],.068,.045);
    block(m.navy,[s*.613,2.185,.16],[.221,.033,1.022],.016,.013);
    for (let j=-1;j<=1;j++) {
      block(m.dark,[s*.613,2.206,.16+j*.295],[.139,.018,.152],.01);
    }
  }
}

function bay(p,m) {
  const {loft,block,side}=p;
  // An open cargo compartment with a floor and a rear pressure wall.
  loft(m.ivory,[
    station(-2.227,.881,.301,.508,.04,.068),
    station(-1.769,1.104,.089,.487,.059,.133),
    station(1.796,1.081,.089,.486,.06,.124),
    station(2.327,.874,.133,.469,.056,.076)
  ]);
  block(m.navy,[0,.455,.384],[1.637,.076,3.874],.01,.009);
  block(m.navy,[0,1.21,-1.843],[1.714,1.488,.782],.117,.098);
  block(m.dark,[0,.911,-1.431],[1.464,.784,.068],.01,.02);
  block(m.dark,[0,1.301,.418],[1.686,.195,3.807],.046,.039);
  for (const s of hands) {
    const ring=(y,dx)=>[
      [.767,2.316],[1.041-dx,2.316],[1.248-dx,2.044],[1.248-dx,-1.694],
      [1.047-dx,-2.171],[.767,-2.206]
    ].map(([x,z])=>[s*x,y,z]);
    const panel=(y,dx)=>s>0?ring(y,dx):ring(y,dx).reverse();
    loft(m.ivory,[panel(.14,.14),panel(.419,0),panel(1.485,0),panel(1.697,.109)]);
    block(m.navy,[s*.774,.84,.297],[.071,.811,3.657],.024,.015);
    block(m.teamDark,[s*.828,.829,2.185],[.181,.916,.31],.049,.031);
    block(m.navy,[s*.745,.804,2.149],[.134,.772,.225],.028,.017);
    for(const y of [.63,.946]) {
      block(m.amber,[s*.714,y,2.268],[.079,.212,.037],.011,.012);
      block(m.glass,[s*.716,y,2.293],[.046,.17,.016],.005,.005);
    }
    for(const z of [-1.139,-.288,.562,1.412]) {
      block(m.steel,[s*.724,.811,z],[.042,.648,.055],.009,.01);
      block(m.gold,[s*.561,1.192,z],[.251,.046,.092],.012,.01);
    }
    for(const z of [-1.46,1.663]) {
      block(m.navy,[s*1.012,.195,z],[.629,.39,1.234],.144,.059);
      for (const d of [-.314,.294]) {
        block(m.rubber,[s*1.321,.164,z+d],[.046,.238,.113],.013,.012);
      }
    }
    for (const z of [-.387,.758]) {
      block(m.sand,[s*1.25,.939,z],[.026,.476,.689],.009,.009);
      block(m.navy,[s*1.266,.939,z],[.031,.4,.602],.012,.01);
      block(m.gold,[s*1.287,.939,z],[.018,.337,.483],.007,.007);
      block(m.glass,[s*1.298,.939,z],[.012,.296,.417],.004,.004);
      block(m.navy,[s*1.307,.939,z],[.025,.358,.047],.005,.005);
    }
    block(m.navy,[s*.459,.978,-2.237],[.544,.67,.144],.017,.045);
    for(let i=0;i<3;i++) {
      block(m.dark,[s*.459,.888+i*.137,-2.315],[.414,.073,.035],.01);
    }
    block(m.gold,[s*.459,.757,-2.311],[.349,.054,.051],.009,.007);
    side(m.ivory,s*.991,.309,[
      [-1.808,.479],[-1.737,1.523],[-2.086,1.581],[-2.303,1.31],[-2.262,.626]
    ],.038);
  }
  for(let j=0;j<5;j++) {
    block(m.steel,[0,.493,1.832-j*.726],[1.407,.017,.024]);
  }
  block(m.navy,[0,1.29,2.28],[.958,.14,.31],.051,.027);
  for(const s of hands) {
    block(m.gold,[s*.161,1.283,2.442],[.256,.068,.03],.012,.008);
  }
}

function wingAndTail(p,m,s) {
  const {loft,block,face,side}=p;
  // Separate inboard and outboard skins meet the cylindrical pod walls.
  // Nothing crosses the clear bore of the fan.
  const level=(outer,h,w)=>{
    const outline=outer ? [
      [2.235+w*.24,.207-w],[2.359,.168-w],[3.01-w,-.247-w*.41],
      [3.1-w,-.363-w*.4],[3.1-w,-1.137],[2.991-w,-1.214],[2.265+w*.22,-1.305]
    ] : [
      [.64+w,.493-w],[1.321-w*.05,.256-w],[1.309-w*.05,-1.373],[.664+w,-1.404]
    ];
    return (s>0?outline:outline.reverse()).map(([x,z])=>[s*x,h,z]);
  };
  for (const outer of [false,true]) {
    loft(m.team,[level(outer,1.598,.139),level(outer,1.719,.045),level(outer,1.794,.032)]);
    loft(m.ivory,[level(outer,1.767,.03),level(outer,1.812,0),level(outer,1.998,0),level(outer,2.034,.047)]);
  }
  const inset=(h,w)=>[
    [2.274,-.086],[2.952-w,-.395],[2.952-w,-1.145],[2.287,-1.219]
  ].map(([x,z])=>[s*x,h,z]);
  const cap=(h,w)=>s>0?inset(h,w):inset(h,w).reverse();
  loft(m.team,[cap(2.002,0),cap(2.068,.026)]);
  block(m.navy,[2.716*s,2.07,-.692],[.359,.046,.208],.017,.01);
  block(m.steel,[2.716*s,2.097,-.692],[.274,.015,.081],.006);
  const yaw=s*Math.atan2(.415,.651);
  const lamp=(mat,w,h,d)=>block(mat,[
    s*2.744+Math.sin(yaw)*d,1.902,-.077+Math.cos(yaw)*d
  ],[w,h,.031],.009,.009,yaw);
  lamp(m.navy,.431,.134,.009);
  lamp(m.gold,.359,.098,.031);
  lamp(m.glass,.305,.071,.051);

  // Swept twin fins with contrasting leading edges and gold tip lamps.
  const x=.937*s;
  side(m.ivory,x,.312,[
    [-1.108,1.513],[-1.308,2.218],[-1.984,2.229],[-2.338,1.938],[-2.224,1.539]
  ],.053);
  side(m.team,x,.24,[
    [-1.262,2.058],[-1.281,2.303],[-1.897,3.133],[-2.649,3.133],[-2.53,2.101]
  ],.027);
  side(m.ivory,x,.257,[
    [-1.213,2.176],[-1.237,2.316],[-1.846,3.159],[-2.011,3.156],[-1.371,2.222]
  ],.014);
  side(m.ivory,x,.268,[
    [-1.818,3.118],[-1.882,3.231],[-2.61,3.231],[-2.661,3.196],[-2.644,3.107]
  ],.015);
  block(m.gold,[x+.133*s,3.166,-2.287],[.021,.078,.544],.007,.005);
  for(const z of [-2.257,-2.028]) {
    const stripe=[
      [x+s*.124,2.416,z+.155],[x+s*.124,2.416,z+.028],
      [x+s*.124,2.849,z-.154],[x+s*.124,2.849,z-.027]
    ];
    face(m.white,s>0?stripe:stripe.reverse());
  }
}

// Cross-sections of the cylindrical engine pods. Each stays fixed to the
// airframe, with a separate rotor pivot recessed behind the forward rim.
function turbine(skin,m,s,body,label) {
  const x=s*1.789, y=1.896;
  const ring=(z,r)=>Array.from({length:24},(_,i)=>{
    const a=i*TAU/24;
    return [x+r*Math.cos(a),y+r*Math.sin(a),z];
  });
  const bands=[
    [m.dark,ring(-1.669,.271)],[m.amber,ring(-1.796,.313)],
    [m.navy,ring(-1.796,.439)],[m.navy,ring(-1.745,.512)],
    [m.navy,ring(-1.393,.512)],[m.teamDark,ring(-1.371,.483)],
    [m.team,ring(-1.298,.54)],[m.team,ring(-.417,.54)],
    [m.ivory,ring(-.393,.566)],[m.ivory,ring(.199,.566)],
    [m.ivory,ring(.244,.51)],[m.ivory,ring(.244,.424)],
    [m.sand,ring(.217,.406)],[m.navy,ring(-.239,.406)]
  ];
  skin.face(m.gold,[...bands[0][1]].reverse());
  for(let i=1;i<bands.length;i++) {
    const [mat,b]=bands[i],a=bands[i-1][1];
    for(let k=0;k<24;k++) {
      const j=(k+1)%24;
      skin.face(mat,[a[k],a[j],b[j],b[k]]);
    }
  }
  skin.face(m.dark,bands.at(-1)[1]);
  for (const sign of hands) {
    const aa=sign<0?-.135:.032, bb=aa+.103;
    const mark=(u,z)=>[x+u,y+.545-Math.abs(u)*Math.tan(Math.PI/24),z];
    skin.face(m.white,[mark(aa,-.443),mark(bb,-.443),mark(bb,-1.226),mark(aa,-1.226)]);
  }

  const pivot=group(body,label+'_Fan',x,y,.048);
  const f=panels(pivot);
  const hub=(z,r)=>Array.from({length:16},(_,i)=>[
    r*Math.cos(i*TAU/16),r*Math.sin(i*TAU/16),z
  ]);
  f.loft(m.gold,[hub(-.141,.144),hub(.068,.144),hub(.099,.123)]);
  f.loft(m.glass,[hub(.091,.111),hub(.119,.091)]);
  for(let i=0;i<7;i++) {
    const a=i*TAU/7;
    const section=(z,r)=>[
      [-.047+r,.101],[.047-r,.101],[.072-r,.368-r],
      [.047-r,.382-r],[-.063+r,.382-r],[-.08+r,.352-r]
    ].map(([u,v])=>[Math.cos(a)*u-Math.sin(a)*v,Math.sin(a)*u+Math.cos(a)*v,z+s*u*.627]);
    f.loft(m.gold,[section(-.073,.006),section(-.01,0),section(.006,.012)]);
  }
  f.finish();
  return pivot;
}

function cargoDoor(body,m) {
  const hinge=group(body,'Dropship_LoadingRamp',0,hingeY,hingeZ);
  const slide=group(hinge,'Dropship_Extension');
  const main=panels(hinge), end=panels(slide);
  const chevron=(p,y,z)=>{
    for(const s of hands) {
      const bar=[[0,y,z],[s*.337,y,z+.132],[s*.337,y,z-.021],[0,y,z-.153]];
      p.face(m.white,s>0?bar:bar.reverse());
    }
  };
  main.block(m.navy,[0,.009,.351],[1.467,.114,.745],.016,.01);
  end.block(m.navy,[0,-.033,.361],[1.378,.084,.722],.012,.009);
  for(const s of hands) {
    main.block(m.gold,[s*.662,.029,.363],[.168,.158,.728],.014,.009);
    end.block(m.gold,[s*.662,-.033,.406],[.157,.1,.64],.011,.009);
  }
  chevron(main,.069,.399);
  chevron(end,.013,.413);
  main.finish();
  end.finish();
  return {hinge,slide};
}

export default function create(m) {
  const root=new T.Group();
  root.name='Dropship';
  const flight=group(root,'Dropship_Flight',0,1.474,0);
  const body=group(flight,'Dropship_Hull',0,-1.474,0);
  const skin=panels(body);
  bay(skin,m);
  bridge(skin,m);
  const fans=hands.map(s=>{
    wingAndTail(skin,m,s);
    return turbine(skin,m,s,body,s<0?'Dropship_Left':'Dropship_Right');
  });
  skin.finish();
  const {hinge,slide}=cargoDoor(body,m);
  function update(t,build=1,motion=1) {
    const u=T.MathUtils.clamp(motion,0,1);
    const sec=T.MathUtils.euclideanModulo(t,6), a=sec*TAU/6;
    const window=(a,b,c,d)=>T.MathUtils.smootherstep(sec,a,b)*(1-T.MathUtils.smootherstep(sec,c,d));
    // Draw the toe in, close the door, lift off, then reverse in order.
    const retract=u*window(.36,1.09,4.96,5.69);
    const shut=u*window(.665,1.566,4.406,5.348);
    const fly=u*window(1.432,2.522,3.449,4.515);
    slide.position.z=.55-.406*retract;
    hinge.rotation.x=T.MathUtils.lerp(parkedAngle,-Math.PI/2,shut);
    flight.position.y=1.474+fly*(.76+.062*Math.sin(3*a));
    flight.rotation.set(.049*fly*Math.sin(2*a),.068*fly*Math.sin(a),.079*fly*Math.sin(2*a),'YXZ');
    for(let i=0;i<fans.length;i++) {
      fans[i].rotation.z=hands[i]*(.128+u*(12*a-.55*Math.sin(a)));
    }
  }
  update(0);
  return {root,update};
}
