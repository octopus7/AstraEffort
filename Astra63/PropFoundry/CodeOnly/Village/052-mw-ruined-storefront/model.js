import * as T from 'three';

export const view = [.47, .295, 1];

// The day after the blast. Everything here is solid geometry, including the
// broken edges, painted bread sign and reflections left on the window.
export function createProp() {
  const shop = new T.Group();
  shop.name = 'Bread shop | shattered frontage';
  let seed = 520904;
  const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const range = (a,b) => a + (b-a)*rng();
  const pick = list => list[Math.floor(rng() * list.length)];
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const Y = V(0,1,0), pi = Math.PI;
  const mat = (name,color,roughness=.8,metalness=0) =>
    new T.MeshStandardMaterial({name,color,roughness,metalness});
  const plaster = mat('Sunbaked ochre lime','#c7ab7d'),
        light = mat('Faded limewash','#e3cda0'),
        shade = mat('Damp ochre spall','#a2825c'),
        stone = mat('Warm grey concrete','#918778'),
        sand = mat('Broken cream limestone','#bdad91'),
        grout = mat('Old mortar','#705f50'),
        clay = ['#985038','#af603e','#824535','#b86b49'].map((c,i)=>mat('Fired clay '+i,c)),
        dark = mat('Cavity','#202a2c'),
        black = mat('Tarred wire','#28292a'),
        teak = mat('Exposed cedar','#91603c'),
        endgrain = mat('Splintered timber','#c19260'),
        walnut = mat('Smoked oak','#523527'),
        trim = mat('Deep spruce paint','#255354'),
        tide = mat('Bleached blue spruce','#427976'),
        shadow = mat('Shadowed green','#233e3d'),
        gold = mat('Tarnished brass','#bf8541',.5,.42),
        cream = mat('Old ivory','#edd9a7'),
        ochre = mat('Sun bleached gold','#dda45f'),
        rust = mat('Oxidised steel','#954b31',.8,.12),
        iron = mat('Wrought iron','#374046',.55,.48),
        zinc = mat('Tin highlights','#a1aaa1',.49,.49),
        metal = ['#708085','#7b8787','#627478'].map((c,i)=>mat('Galvanized panels '+i,c,.58,.36)),
        cherry = mat('Vermilion canvas','#b84231'),
        red = mat('Sundried red canvas','#c95540'),
        flax = mat('Unbleached canvas','#ebce96'),
        hemp = mat('Weathered hems','#d0ae7c'),
        glass = ['#3c6979','#497d89','#335969','#578b97'].map((c,i)=>mat('Storm glass '+i,c,.24,.24)),
        edge = mat('Cut glass','#a1d2cf',.31,.15),
        glint = mat('Sky reflection','#76a7ae',.27,.1);
  let part, basis = new T.Matrix4();
  const batches = new Map();
  function section(name) {
    part = new T.Group(); part.name=name; shop.add(part);
    batches.set(part,new Map());
  }
  const local = (x,y,z,rx,ry,rz,build) => {
    const old = basis;
    basis = old.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z));
    build(); basis = old;
  };
  // Batch the static fragments by their actual component and finish.
  function put(g,m,x=0,y=0,z=0,q=null) {
    if (q) g.applyQuaternion(q);
    g.translate(x,y,z); g.applyMatrix4(basis);
    const a = g.getAttribute('position'), idx = g.index;
    const map = batches.get(part);
    if (!map.has(m)) map.set(m,[]);
    const dest = map.get(m);
    for(let i=0;i<(idx ? idx.count : a.count);i++) {
      const k = idx ? idx.getX(i) : i;
      dest.push(a.getX(k),a.getY(k),a.getZ(k));
    }
    g.dispose();
  }
  const box = (x,y,z,w,h,d,m) => put(new T.BoxGeometry(w,h,d),m,x,y,z);
  const poly = (p,z,d,m,b=0) => {
    const shape = new T.Shape(p.map(([x,y])=>new T.Vector2(x,y)));
    const g = new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,
      bevelSize:b,bevelSegments:1,curveSegments:1});
    put(g,m,0,0,z-d+b);
  };
  const chamfer = (x,y,w,h,c) => {
    const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2;
    return [[l+c,b],[r-c,b],[r,b+c],[r,t-c],[r-c,t],[l+c,t],[l,t-c],[l,b+c]];
  };
  function block(x,y,z,w,h,d,m,c=.025,b=0) {
    poly(chamfer(x,y,w-2*b,h-2*b,c),z+d/2,d,m,b);
  }
  function link(a,b,w,m,d=0,n=8) {
    const pa=V(...a),pb=V(...b),delta=pb.clone().sub(pa),mid=pa.add(pb).multiplyScalar(.5);
    const len=delta.length();
    const g=d ? new T.BoxGeometry(w,len,d) : new T.CylinderGeometry(w,w,len,n);
    put(g,m,...mid.toArray(),new T.Quaternion().setFromUnitVectors(Y,delta.normalize()));
  }
  const chain = (pts,w,m,d=0,n=8) => {
    for (let i=1;i<pts.length;i++) link(pts[i-1],pts[i],w,m,d,n);
  };
  function pin(x,y,z,r,m,d=.015) {
    link([x,y,z-d],[x,y,z],r,m,0,8);
  }
  // Consecutive folds share a profile. Close their perimeter with a return
  // surface so even the exposed edges of the torn cloth have thickness.
  function sheet(rows,delta,m) {
    const coords=[],nr=rows.length,nc=rows[0].length;
    const back=rows.map(row=>row.map(p=>p.map((v,k)=>v+delta[k])));
    const face = (a,b,c,d) => coords.push(...a,...b,...c,...a,...c,...d);
    for(let r=1;r<nr;r++) {
      for(let c=1;c<nc;c++) {
        face(rows[r-1][c-1],rows[r-1][c],rows[r][c],rows[r][c-1]);
        face(back[r-1][c-1],back[r][c-1],back[r][c],back[r-1][c]);
      }
      for(let i of [0,nc-1]) {
        const a=rows[r-1][i],b=rows[r][i],c=back[r][i],d=back[r-1][i];
        if(!i) face(a,b,c,d); else face(d,c,b,a);
      }
    }
    for(let r of [0,nr-1]) for(let i=1;i<nc;i++) {
      const a=rows[r][i-1],b=rows[r][i],c=back[r][i],d=back[r][i-1];
      if(r) face(a,b,c,d); else face(d,c,b,a);
    }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(coords,3)); put(g,m);
  }
  const chip = (x,y,z,w,h,m,d=.009) => poly([[x-w*.5,y],[x-w*.21,y+h*.53],[x+w*.5,y+h*.11],[x+w*.3,y-h*.3],[x-w*.2,y-h*.49]],z,d,m);
  const crack = (p,z,w,m) => {
    for(let i=1;i<p.length;i++) {
      const [x,y]=p[i-1], [u,v]=p[i], k=w*(1-(i-1)/p.length);
      const a=Math.atan2(v-y,u-x), dx=Math.sin(a)*k,dy=-Math.cos(a)*k;
      poly([[x+dx,y+dy],[u+dx*.45,v+dy*.45],[u-dx*.45,v-dy*.45],[x-dx,y-dy]],z,.012,m);
    }
  };
  section('01 | Crumbling lime and brick façade');
  // Broken plinth, shallow returns, a remaining lintel and the three piers.
  local(0,.103,0,-pi/2,0,0,()=>{
    poly([[-2.94,-.15],[2.91,-.15],[2.94,1.22],[2.32,1.39],[2.07,1.2],[1.54,1.45],
      [.33,1.38],[-.23,1.51],[-.67,1.14],[-1.72,1.25],[-2.11,1.58],[-2.99,1.47]],0,.103,stone);
  });
  box(-2.775,1.377,-.125,.45,2.754,.45,plaster);
  box(2.775,1.377,-.125,.45,2.754,.45,plaster);
  box(-.5,1.377,-.125,.36,2.754,.45,plaster);
  box(1.115,.31,-.125,2.87,.62,.45,grout);
  poly([[-3,2.74],[3,2.74],[3,3.42],[2.77,3.45],[2.66,3.63],[2.69,3.77],[2.28,3.79],
    [2.09,4.01],[1.27,4.07],[.62,3.99],[.41,4.14],[-.46,4.21],[-1.15,4.04],
    [-1.7,4.34],[-2.56,4.34],[-2.83,4.06],[-3,4.08]],.1,.45,plaster);
  box(0,2.7,-.116,6.045,.2,.485,stone);
  block(0,2.65,.144,6.06,.127,.112,sand,.016,.006);
  for(const [a,b] of [[-3,-2.55],[-.68,-.32],[2.55,3]]) {
    const x=(a+b)/2;
    block(x,.304,-.117,b-a+.02,.6,.5,stone,.018,.009);
    block(x,.565,-.072,b-a+.065,.128,.536,sand,.012,.008);
    box(x,.138,.158,b-a+.03,.19,.061,grout);
  }
  for(let r=0;r<3;r++) {
    for(let a=-.32;a<2.53;) {
      const w=Math.min((a===-.32 && r%2 ? .26:.481),2.55-a);
      block(a+w/2,.105+r*.184,.119,w-.012,.173,.073,pick(clay),.018);
      a+=w;
    }
  }
  // Exposed brick core, stepped down where the cornice sheared away.
  for (const [h,spans] of [
    [4.025,[[-3,-1.42],[-1.3,.83],[1.06,2.32]]],
    [4.215,[[-3,-1.17],[-.65,.56]]],
    [4.405,[[-2.81,-1.54]]],
    [4.595,[[-2.78,-2.06]]],
    [3.87,[[2.15,2.74]]],
    [3.675,[[2.49,2.88]]],
    [3.48,[[2.69,3]]]
  ]) {
    for(const [l,r] of spans) {
      const n=Math.ceil((r-l)/.495),w=(r-l)/n;
      box((l+r)/2,h,-.126,r-l-.03,.197,.414,grout);
      for(let i=0;i<n;i++) {
        local(l+w*(i+.5),h,-.124,0,range(-.025,.025),range(-.02,.02),()=>{
          block(0,0,0,w-.014,.181,.47,pick(clay),range(.012,.028),.007);
        });
      }
    }
  }
  for(const [a,b,h] of [[-3.02,-.83,4.017],[-.80,.51,4.01],[.54,1.66,4.003],[1.69,2.22,3.997]]) {
    block((a+b)/2,h,.149,b-a,.155,.168,sand,.035,.008);
    box((a+b)/2,h-.073,.166,b-a-.04,.027,.158,shade);
  }
  poly([[-3,3.9],[-2.82,3.81],[-2.62,3.91],[-2.51,4.12],[-2.2,4.1],[-2.04,4.29],
    [-1.86,4.36],[-1.68,4.33],[-1.23,4.05],[-.93,3.93],[-1.42,3.84],[-2.31,3.66]],.123,.033,plaster);
  poly([[1.73,3.89],[1.96,3.99],[2.25,3.79],[2.39,3.81],[2.51,3.62],[2.63,3.58],[2.59,3.37],[2.42,3.21],[2.01,3.32]],.121,.067,plaster);
  for (const s of [-1,1]) {
    local(0,0,0,0,s*pi/2,0,()=>{
      const sidePts = s===1?
        [[.25,0],[1.44,0],[1.44,.42],[1.24,.49],[1.3,.62],[1.06,.84],[1.06,1.36],
        [.84,1.52],[.93,1.63],[.76,1.81],[.75,2.28],[.52,2.51],[.51,3.09],[.25,3.32]]:
        [[.25,0],[1.55,0],[1.56,.69],[1.27,.94],[1.32,1.16],[1.11,1.35],[1.07,2.47],
        [.91,2.5],[.8,2.82],[.74,3.28],[.58,3.36],[.59,3.97],[.25,4.07]];
      poly(sidePts.map(([u,v])=>[s*u,v]),2.998,.38,plaster);
      box(s*.81,.148,2.82,1.24,.26,.396,stone);
      const bricks = s===1?
        [[1.22,.44,.46],[1.1,.636,.34],[.961,.828,.38],[1.0,1.035,.25],[.93,1.23,.30],
         [.93,1.421,.36],[.84,1.612,.27],[.74,1.805,.25],[.66,2.277,.29],[.45,2.466,.29]]:
        [[1.38,.668,.4],[1.26,.86,.37],[1.14,1.05,.43],[1.16,1.24,.36],[1.006,1.43,.34],
        [1.00,2.385,.32],[.83,2.57,.31],[.74,2.76,.32],[.63,3.29,.3],[.52,3.86,.31]];
      for(const [x,y,w] of bricks) block(s*x,y,2.813,w,.179,.405,pick(clay),.025);
      crack([[s*.65,2.27],[s*.31,2.02],[s*.44,1.76],[s*.15,1.42],[s*.18,1.28]],3.006,.018,grout);
      crack([[s*.38,1.83],[s*.57,1.73],[s*.53,1.59]],3.007,.012,grout);
      for(let i=0;i<12;i++) chip(s*range(.03,.66),range(.34,1.99),3.005,range(.035,.17),range(.035,.08),pick([light,shade]));
    });
  }
  // Split plaster and isolated impact scars.
  crack([[-2.98,3.5],[-2.76,3.28],[-2.81,3.16],[-2.59,2.94]],.107,.019,grout);
  crack([[2.98,3.28],[2.79,3.21],[2.73,3.03],[2.51,2.86]],.107,.015,grout);
  crack([[-.62,1.71],[-.49,1.51],[-.55,1.27],[-.34,1.08]],.108,.016,grout);
  for(const [x,y,r] of [[2.73,2.24,.08],[2.85,2.12,.045],[2.66,2.01,.033],
    [-.5,1.75,.066],[-.42,1.88,.033],[-2.65,1.31,.076],[-2.76,1.24,.046],[2.64,3.3,.05]]) {
    chip(x,y,.11,r*2.5,r*2.4,light); pin(x,y,.116,r*.8,shade); pin(x,y,.124,r*.37,dark);
  }
  for(let i=0;i<36;i++) chip(pick([-2.78,-.5,2.78])+range(-.11,.11),range(.7,2.56),.105,range(.018,.115),range(.02,.055),pick([light,shade]));
  for(const [x,r] of [[-2.5,-.15],[-1.73,.29],[-1.62,.06],[.11,.17],[1.48,.47]]) {
    const y=x< -2?4.65:x< -1?4.44:x<.5?4.26:4.06;
    chain([[x,y-.1,-.155],[x+r*.11,y+.18,-.09],[x+r,y+range(.23,.39),-.03]],.014,rust,0,6);
  }

  section('02 | Buckled shutter and stripped entrance');
  box(-1.616,.11,.214,1.91,.038,.341,sand);
  block(-1.613,.05,.259,1.98,.10,.4,stone,.021);
  for(const x of [-2.53,-.7]) {
    box(x,1.384,.046,.107,2.56,.207,iron);
    box(x,1.379,.164,.068,2.55,.044,metal[2]);
    box(x-.02,1.379,.19,.015,2.55,.018,zinc);
    for (const y of [.29,1.25,2.26]) pin(x+.01,y,.201,.015,iron,.017);
  }
  // A common deformation across all the slats lets their interlocking
  // returns follow the large kink without any frozen, floating ridges.
  const kinks = [
    [-2.535,.239,.06,0],[-2.25,.222,.142,.04],[-1.936,.343,.324,.1],
    [-1.55,.452,.475,.15],[-1.398,.74,.504,.195],[-1.248,.907,.197,-.18],
    [-1.03,.712,-.012,-.12],[-.844,.427,.123,.037],[-.698,.36,.06,0]
  ];
  const slat = (t,dz=0) => kinks.map(([x,h,z,f])=>[x,h+(2.65-h)*t,
    .071+(z-.071)*(1-t)**1.76+Math.max(0,1-Math.abs(t-.31)*2.52)*f+dz]);
  const sampleSlat = (t,k,u,dz) => {
    const row=slat(t,dz);return row[k].map((v,i)=>v+(row[k+1][i]-v)*u);
  };
  const count=16;
  for(let j=0;j<count;j++) {
    const t=j/count;
    sheet([slat(t),slat(t+.19/count,.022),slat(t+.9/count,.022),slat(t+1/count)],
      [0,0,-.022],metal[j%5===2 ? 1 : j%5===4 ? 2 : 0]);
    sheet([slat(t+.025/count,.009),slat(t+.109/count,.024)],[0,0,-.015],j===1||j===7?rust:iron);
    if (j%3===0) {
      for(let k=0;k<5;k++) {
        const i=Math.floor(range(0,8)), u=range(.05,.68);
        const p=sampleSlat(t+.65/count,i,u,.026),q=sampleSlat(t+.61/count,i,u+range(.125,.31),.026);
        link(p,q,.008,pick([rust,zinc,iron]),.007);
      }
    }
  }
  sheet([slat(-.041,.045),slat(.014,.045)],[0,0,-.08],iron);
  sheet([slat(-.012,.05),slat(.002,.05)],[0,0,-.01],zinc);
  chain([sampleSlat(.007,2,.1,.047),sampleSlat(.007,2,.1,.12),sampleSlat(.007,2,.87,.12),
         sampleSlat(.007,2,.87,.047)],.018,gold);
  for(const [j,k,u,r] of [[3,2,.3,.035],[4,2,.81,.026],[4,3,.32,.018],[10,1,.71,.036],[9,1,.56,.023]]) {
    const p=sampleSlat((j+.51)/count,k,u,.032);
    pin(...p,r,iron,.026);pin(p[0],p[1],p[2]+.004,r*.57,black);
  }
  // An empty door reveal behind the shutter, high transom and stock crates.
  box(-1.611,2.506,-.184,1.9,.2,.269,iron);
  for(const x of [-2.484,-.754]) box(x,1.259,-.218,.146,2.32,.191,trim);
  box(-1.609,.423,-.862,1.775,.64,.084,dark);
  box(-1.609,.72,-.84,1.796,.083,.136,teak);
  for(const x of [-1.854,-1.256]) {
    box(x,.301,-.45,.554,.39,.486,walnut);
    for(const z of [-.201,-.697]) {
      for(const y of [.162,.316,.455]) box(x,y,z,.587,.093,.032,teak);
      for(const s of [-1,1]) box(x+.236*s,.31,z+(z>-.5?.024:-.024),.062,.396,.038,endgrain);
    }
  }
  link([-2.32,.16,-.27],[-1.09,.567,-.11],.079,teak,.075);

  section('03 | Empty bakery display and counter');
  // The rear panelling is an integral cabinet, not a wall in the shattered
  // glass plane. A deep return reveals the shelf between it and the glass.
  block(1.114,.349,-.555,2.851,.502,.914,trim,.036,.008);
  box(1.114,1.59,-1.01,2.856,2.078,.09,dark);
  box(1.114,.646,-.532,2.862,.096,1.019,teak);
  for (const x of [-.232,2.451]) {
    box(x,1.652,-.557,.124,1.985,.903,shadow);
    box(x,1.382,-1.073,.14,2.53,.075,trim);
  }
  for (const y of [.145,.642,2.533]) box(1.109,y,-1.078,2.824,.11,.073,tide);
  for (const x of [.433,1.79]) {
    box(x,.376,-1.028,1.259,.289,.045,shadow);
    box(x,1.57,-1.065,1.237,1.739,.04,trim);
    box(x,1.558,-1.089,1.03,1.512,.031,shadow);
    box(x,1.575,-1.111,1,1.464,.021,trim);
    for(let i=-2;i<=2;i++) box(x+i*.183,1.568,-1.126,.008,1.463,.009,shadow);
    for(const y of [.872,2.274]) {
      const cx=x<1?-.173:2.396;
      block(cx,y,-1.138,.21,.068,.024,iron,.018);
      pin(cx,y,-1.155,.015,gold,-.015);
    }
    const handle=x<1?.94:1.292;
    link([handle,1.479,-1.11],[handle,1.48,-1.195],.042,gold);
  }
  for (const x of [-.173,1.123,2.394]) box(x,1.63,-.922,.081,1.906,.089,walnut);
  box(1.11,1.178,-.583,2.766,.068,.711,teak);
  box(1.11,1.189,-.21,2.766,.093,.046,endgrain);
  for(const x of [-.07,.66,1.697,2.273]) {
    link([x,.917,-.937],[x,1.148,-.411],.043,iron,.043);
  }
  // A partly swept clean upper rack slopes towards the hole.
  link([1.217,1.591,-.566],[2.416,1.821,-.566],.064,teak,.663);
  link([1.217,1.59,-.226],[2.416,1.82,-.226],.075,endgrain,.041);
  for(const x of [1.69,2.301]) {
    link([x,1.306,-.906],[x,1.63+(x-1.69)*.19,-.36],.032,iron,.049);
  }
  function breadTray(x,y,z,w,angle) {
    local(x,y,z,0,angle,0,()=>{
      box(0,.026,0,w,.051,.366,walnut);
      for(const s of [-1,1]) {
        box(0,.108,s*.186,w,.121,.032,teak);
        box(0,.176,s*.188,w+.02,.024,.047,endgrain);
        box(s*(w*.5-.019),.11,0,.033,.2,.382,teak);
      }
      for(const s of [-1,1]) box(s*(w*.5-.064),.117,.21,.051,.188,.03,walnut);
      box(0,.116,.21,.127,.07,.019,gold);
      box(0,.116,.223,.089,.052,.009,cream);
    });
  }
  breadTray(.328,1.212,-.472,.788,-.05); breadTray(1.997,.697,-.361,.695,.034);
  // Old preserves, including a fallen jar and its bands.
  function jar(x,y,z,h,m,rot=0) {
    local(x,y,z,0,0,rot,()=>{
      link([0,0,0],[0,h,0],.08,m,0,10);
      link([0,h*.33,0],[0,h*.68,0],.083,cream,0,10);
      link([0,h,0],[0,h+.033,0],.07,gold,0,10);
      pin(0,h*.501,.088,.027,m);
    });
  }
  jar(1.452,1.213,-.436,.259,rust);
  jar(1.648,1.213,-.39,.29,tide);
  jar(1.239,1.298,-.329,.273,rust,pi*.5);
  for(const [x,y] of [[1.85,1.77],[2.043,1.803]]) {
    link([x,y-.04,-.47],[x,y+.141,-.47],.076,tide,0,9);
    link([x,y+.119,-.47],[x,y+.158,-.47],.078,ochre,0,9);
  }
  for(const x of [-.282,2.513]) {
    box(x,1.599,.005,.145,2.071,.268,trim);
    box(x,1.616,.153,.079,2.036,.04,tide);
    box(x+.057,1.612,.144,.013,2.032,.026,cream);
  }
  block(1.112,.616,.065,2.932,.138,.41,sand,.024,.008);
  box(1.112,.713,.058,2.803,.11,.232,trim);
  box(1.112,.757,.161,2.803,.037,.07,tide);
  box(1.112,2.56,.04,2.862,.15,.224,trim);
  box(1.112,2.485,.124,2.744,.043,.049,tide);
  for(const x of [-.205,2.436]) box(x,1.654,.113,.026,1.818,.033,shadow);

  section('04 | Blown-out plate glass');
  // Contiguous facets share the edges of one irregular impact opening.
  const border=[[-.205,.753],[.314,.753],[1.014,.753],[1.751,.753],[2.437,.753],
    [2.437,1.174],[2.437,2.12],[2.437,2.479],[1.721,2.479],[1.309,2.479],[.183,2.479],
    [-.205,2.479],[-.205,1.964],[-.205,1.462]];
  const hole=[[.441,1.071],[.627,1.152],[1.017,.865],[1.462,1.077],[1.668,1.112],
    [1.939,1.405],[1.996,1.832],[1.748,1.865],[1.563,2.132],[1.284,2.302],[.757,2.056],
    [.316,2.087],[.394,1.737],[.115,1.446]];
  const shards=[[.563,.953],[.709,.886],[1.251,.907],[1.702,.959],[1.756,1.364],[2.18,1.733],
    [1.937,1.956],[1.817,2.156],[1.423,2.087],[.924,2.326],[.66,1.89],[.173,1.963],[.267,1.47],[.389,1.286]];
  for(let i=0;i<hole.length;i++) {
    const j=(i+1)%hole.length,a=hole[i],b=hole[j],p=shards[i];
    poly([border[i],border[j],b,p,a],.078,.018,glass[[0,1,0,2,0,1,2,0,1,0,2,1,0,2][i]]);
    chain([[...a,.079],[...p,.079],[...b,.079]],.011,edge,.015);
    if(i%2===0) crack([a,border[i]],.083,.008,glint);
  }
  for (const pts of [
    [[-.184,1.543],[-.184,1.691],[.221,2.3],[.324,2.3]],
    [[-.186,1.768],[-.186,1.829],[.182,2.4],[.221,2.4]],
    [[1.978,.779],[2.401,1.411],[2.401,1.595],[1.849,.779]],
    [[2.192,.777],[2.411,1.093],[2.411,1.152],[2.147,.777]],
    [[1.998,2.455],[2.303,2.455],[2.107,2.141],[1.945,2.093],[1.867,2.227]]
  ]) poly(pts,.086,.011,glint);
  // Splintered glazing bars and the remains of a diagonal patch.
  poly([[.555,2.552],[.614,2.552],[.614,1.975],[.6,2.01],[.584,1.88],[.555,2.047]],.151,.096,trim);
  poly([[.559,.731],[.623,.731],[.622,1.083],[.605,1.127],[.586,1.004],[.56,1.089]],.151,.094,trim);
  poly([[-.266,.911],[-.266,1.097],[.612,.87],[.587,.825],[.762,.788],[.588,.781],[.65,.698]],.218,.079,teak,.002);
  link([-.226,1.079,.223],[.573,.867,.223],.015,endgrain,.012);
  for (const [x,y] of [[-.226,.981],[.584,.801]]) pin(x,y,.236,.017,iron);
  for(let i=0;i<8;i++) chip(range(-.1,2.339),.715,.181,range(.035,.149),range(.015,.035),teak);


  section('05 | Faded bakery sign and gilt wheat ears');
  for(const x of [-1.791,1.811]) {
    box(x,3.513,.158,.121,.798,.161,iron);
    for(const y of [3.064,3.946]) pin(x,y,.218,.029,rust,.134);
  }
  local(.035,3.521,.242,0,0,-.021,()=>{
    block(0,0,0,4.705,.865,.137,walnut,.137,.014);
    block(0,0,.068,4.627,.805,.045,ochre,.109,.006);
    block(0,0,.093,4.539,.735,.02,trim,.087);
    block(0,0,.105,4.428,.651,.012,cream,.081);
    block(0,0,.113,4.394,.624,.009,trim,.074);
    for(let i=0;i<47;i++) {
      const x=range(-2.159,2.159),y=range(-.277,.264),w=range(.04,.379);
      chip(x,y,.121,Math.min(w,2*(2.19-Math.abs(x))),range(.009,.041),pick([tide,shadow,tide]));
    }
    for(let i=0;i<22;i++) {
      const x=range(-1.973,1.975),y=pick([-.329,.318]);
      chip(x,y,.124,range(.036,.287),range(.029,.073),pick([trim,teak]));
    }
    // Original loaf pictogram with three slash marks.
    const loaf=[[-.6,-.115],[-.681,-.021],[-.638,.091],[-.491,.181],[-.272,.228],
      [.082,.243],[.347,.214],[.574,.143],[.683,.036],[.684,-.045],[.585,-.117]];
    poly(loaf.map(([x,y])=>[x+.022,y-.045]),.145,.036,shadow,.009);
    poly(loaf,.17,.037,ochre,.008);
    poly([[-.584,-.136],[.585,-.136],[.502,-.242],[-.464,-.242]],.168,.047,cream,.006);
    poly([[-.638,.027],[-.517,.151],[-.381,.186],[-.506,.125]],.174,.007,cream);
    for(let i=-1;i<=1;i++) {
      const x=i*.285;
      const h=.251-Math.abs(i)*.04;
      poly([[x-.086,h],[x+.008,h+.001],[x+.1,h-.128],[x+.108,h-.214],[x+.023,h-.145]],.18,.018,shadow);
      poly([[x-.139,h-.019],[x-.109,h-.017],[x+.011,h-.179],[x-.014,h-.17]],.183,.017,cream);
    }
    for(const s of [-1,1]) {
      for(const y of [-.204,.206]) pin(s*2.15,y,.145,.028,gold,.042);
      const stem=t=>[s*(.83+t*1.051),-.157+t*.23,t*.01+.138];
      link(stem(0),stem(1),.026,ochre,.018);
      for(let j=0;j<5;j++) {
        const [x,y]=stem(.02+j*.18);
        for(const dir of [-1,1]) {
          const [dx,dy]= dir===1 ? [.147,.147] : [.186,-.085];
          poly([[x,y],[x+s*(dx*.37-dir*.016),y+dy*.52+dir*.041],
            [x+s*dx,y+dy],[x+s*(dx*.6+dir*.031),y+dy*.48-dir*.035]],.153,.031,
            (j+dir)%3 ? cream:ochre);
        }
      }
      poly([[s*1.756,.044],[s*1.862,.122],[s*2.029,.137],[s*1.924,.061]],.152,.033,cream);
      poly([[s*.736,.104],[s*.782,.04],[s*.731,-.025],[s*.69,.041]],.146,.031,cream);
    }
    for (const [x,y,w] of [[-1.23,.028,.123],[1.32,-.078,.085],[.379,.14,.112],[-.24,-.18,.09]]) {
      chip(x,y,Math.abs(x)>.7?.157:.18,w,.031,shade,Math.abs(x)>.7?.043:.067);
    }
  });
  // Surviving gooseneck lamp with enamel skirt.
  for(const x of [-1.533,1.52]) {
    box(x,4.028,.262,.146,.148,.058,iron);
    const damaged=x>0;
    const tip=x+(damaged?.163:0);
    chain([[x,4.029,.27],[x,4.126,.346],[tip,4.14,.548],[tip,4.03,.665]],.021,iron);
    local(tip,4.015,.665,-.22,0,damaged?-.68:0,()=>{
      put(new T.CylinderGeometry(.069,.165,.108,10),trim,0,-.022,0);
      link([0,-.084,0],[0,-.061,0],.171,tide,0,10);
      link([0,-.115,0],[0,-.082,0],.085,damaged?iron:cream,0,10);
      link([0,.022,0],[0,.052,0],.06,iron,0,10);
    });
  }

  section('06 | Torn scalloped canvas awning');
  box(0,2.965,.165,5.613,.122,.141,iron);
  box(0,3.012,.239,5.666,.054,.054,zinc);
  // One damaged hinge makes the exposed rail dip into the torn section.
  const width=5.488/13;
  const cant=x=>.033*Math.abs(x)+.153*Math.max(0,1-Math.abs(x-1.08)/1.67);
  const point=(x,t)=>[x,2.965-(.425+cant(x))*t-.089*Math.sin(t*pi),.226+1.055*t];
  for(const x of [-2.686,-.481,2.685]) {
    const [,y,z]=point(x,1);
    box(x,2.392,.159,.1,.492,.097,iron);
    link([x,2.212,.199],[x,y-.055,z-.021],.023,iron);
    chain([[x,2.89,.195],[x,(2.965+y)*.5-.162,.754],[x,y-.054,z-.025]],.026,metal[2]);
    link([x,2.376,.201],[x,(y+2.157)/2,.769],.018,iron);
    for(const h of [2.201,2.581]) pin(x,h,.226,.022,gold,.04);
  }
  const rail=[];
  for(let i=0;i<=13;i++) {
    const [x,y,z]=point((i-6.5)*width,1);
    rail.push([x,y-.041,z-.036]);
  }
  chain(rail,.034,iron,0,8);
  for(const s of [-1,1]) link([s*2.716,rail[s===1?13:0][1],1.244],
    [s*2.798,rail[s===1?13:0][1],1.244],.051,gold);
  const rips={
    2:[1,.985,.86,.716,.779,.675,.875,.84,1],
    7:[1,.922,.745,.832,.526,.677,.43,.534,.563],
    8:[.529,.483,.263,.34,.221,.19,.392,.312,.377],
    9:[.342,.298,.475,.366,.591,.499,.719,.778,.981]
  };
  for(let i=0;i<13;i++) {
    const x0=(i-6.5)*width,cn=8;
    const m=i%2 ? (i===3||i===9?hemp:flax) : (i%3?cherry:red);
    const cols=Array.from({length:cn+1},(_,k)=>k/cn);
    const top=(u,t)=>{
      const [x,y,z]=point(x0+u*width,t);
      return [x,y-.021*Math.sin(u*pi)*Math.sin(pi*t),z];
    };
    let rows;
    if(rips[i]){
      const h=Math.min(...rips[i])*.868;
      rows=[cols.map((u,k)=>{
        let t=rips[i][k];
        const [x,y,z]=top(u,t);
        const flap=(t-h)*(i===7?.253:.119);
        return [x,y-flap*Math.sin(u*pi),z];
      }),...Array.from({length:5},(_,k)=>cols.map(u=>top(u,h*(4-k)/4)))];
    } else rows=Array.from({length:7},(_,k)=>cols.map(u=>top(u,1-k/6)));
    sheet(rows,[0,-.017,0],m);
    if(!rips[i]) {
      const drop=range(.178,.222);
      const valance=(u,hem)=>{
        const [x,y,z]=top(u,1);
        const curl=Math.sin(pi*u),d=drop+.055*curl;
        return [x,y-d*hem,z+(.009+.02*curl)*hem];
      };
      sheet([1,.48,0].map(t=>cols.map(u=>valance(u,t))),[0,0,-.022],m);
      const band=[.951,.877].map(t=>cols.map(u=>{
        const [x,y,z]=valance(u,t);
        return [x,y,z+.005];
      }));
      sheet(band,[0,0,-.008],i%2?hemp:flax);
    }
  }
  // A detached corner is still caught on the cross tube.
  sheet([
    [[.797,1.781,1.094],[.93,2.008,1.113],[1.01,1.931,1.123],[1.09,2.145,1.112]],
    [[.826,2.144,1.2],[.92,2.097,1.19],[1.024,2.146,1.215],[1.116,2.191,1.213]],
    [[.848,2.318,1.274],[.946,2.313,1.274],[1.035,2.313,1.262],[1.127,2.307,1.262]]
  ],[0,0,-.022],cherry);
  chain([[.846,2.301,1.266],[.862,2.342,1.234],[.885,2.294,1.18]],.023,red);


  section('07 | Severed power drop and utility meter');
  // Wiring, wall clamps and service cutout. The loop trails over the rear.
  chain([[-2.88,.244,.136],[-2.88,2.806,.136],[-2.838,3.491,.236],[-2.906,3.927,.281],
    [-2.91,4.365,.243],[-2.898,4.524,.155]],.037,iron);
  for(const y of [.739,1.652,2.296]) {
    box(-2.88,y,.153,.116,.056,.091,metal[0]);
    pin(-2.84,y,.206,.012,gold);
  }
  chain([[-2.899,4.511,.15],[-2.898,4.671,-.04],[-2.752,4.774,-.231],[-2.445,4.72,-.502],
    [-2.254,4.381,-.579],[-2.126,3.633,-.587],[-1.782,3.192,-.548],[-1.169,3.018,-.567],
    [-.602,3.448,-.493],[-.312,3.591,-.391]],.02,black);
  link([-.312,3.59,-.332],[-.312,3.59,-.55],.057,iron);
  chain([[-2.862,3.371,.245],[-2.731,3.162,.284],[-2.217,3.105,.281],[-1.755,3.194,.202]],.019,black);
  chain([[2.766,.319,.158],[2.766,1.325,.151],[2.77,2.713,.168],[2.71,2.91,.236],
    [2.589,3.074,.237],[2.397,3.178,.206],[2.299,3.428,.162]],.031,metal[2]);
  for(const y of [.866,1.862,2.641]) {
    box(2.774,y,.164,.115,.064,.095,rust);
    pin(2.813,y,.215,.016,iron);
  }
  block(2.77,1.403,.179,.348,.498,.161,iron,.041,.012);
  block(2.77,1.403,.263,.313,.447,.055,metal[2],.034,.006);
  pin(2.77,1.451,.324,.117,iron,.045);
  pin(2.77,1.451,.348,.086,cream,.037);
  link([2.773,1.426,.352],[2.711,1.47,.352],.01,rust,.008);
  pin(2.77,1.427,.359,.019,iron);
  box(2.77,1.259,.302,.201,.063,.022,iron);
  for (const x of [2.711,2.769,2.827]) box(x,1.259,.324,.034,.034,.036,x===2.711?cherry:zinc);
  // Old internal render broken back to a few patches of exposed brick.
  local(0,0,0,0,pi,0,()=>{
    block(0,2.777,.359,5.846,.152,.109,grout,.032);
    box(0,2.857,.379,5.824,.067,.111,sand);
    for (const [x,y,w] of [[-2.406,3.443,.397],[-2.218,3.277,.344],[-1.858,3.276,.331],
       [-.563,3.87,.372],[-.167,3.87,.386],[-.389,3.692,.368],[2.479,3.835,.309],[2.227,3.641,.348]]) {
      block(x,y,.354,w,.16,.053,pick(clay),.019);
    }
    for(let i=0;i<32;i++) chip(range(-2.448,2.468),range(2.929,3.831),.357,range(.044,.293),range(.014,.071),pick([shade,light]));
    crack([[-1.332,3.963],[-1.377,3.708],[-1.121,3.415],[-1.084,3.229],[-.612,2.855]],.359,.023,grout);
    crack([[-1.121,3.415],[-.876,3.418],[-.569,3.172]],.359,.015,grout);
    crack([[1.108,4.018],[1.318,3.624],[1.274,3.513],[1.586,3.017],[1.888,2.851]],.359,.018,grout);
    for(const x of [-2.509,-1.703,.156,2.441]) {
      box(x,2.682,.443,.121,.365,.057,iron);
      pin(x,2.803,.483,.022,zinc);
      pin(x,2.552,.483,.022,zinc);
    }
    box(.708,1.53,.432,.083,2.455,.088,iron);
    chain([[.693,1.093,.422],[.978,1.238,.588],[1.273,1.111,.626],[1.468,.908,.654],
      [1.908,.814,.621],[2.127,.9,.587],[2.45,1.462,.435]],.021,black);
  });

  section('08 | Rubble, timber and scattered glass');
  // Rest the jagged rubble on the actual pavement plane.
  function rock(x,z,r,m,y=0) {
    const g=new T.DodecahedronGeometry(1),a=g.getAttribute('position');
    const sy=range(.41,.9),sz=range(.541,1.001);
    let min=Infinity;
    for(let i=0;i<a.count;i++) {
      const px=a.getX(i),py=a.getY(i),pz=a.getZ(i);
      const k=.9+.19*Math.sin(px*16+py*29+pz*13);
      const h=py*k*r*sy;
      a.setXYZ(i,px*k*r,h,pz*k*r*sz); min=Math.min(min,h);
    }
    g.rotateY(rng()*pi); put(g,m,x,y-min,z);
  }
  for(const [x,z,a,w,h,d] of [[2.646,.366,.34,.42,.186,.266],[2.189,.461,-.49,.342,.176,.228],
    [2.497,.752,-.61,.29,.145,.232],[1.746,.411,.426,.304,.153,.19],[-.402,.321,.17,.367,.16,.243],
    [-.044,.565,-.81,.263,.151,.205],[-2.716,.367,.65,.364,.168,.224],[-2.468,.709,-.35,.23,.14,.19],
    [3.062,.408,.19,.265,.154,.207],[-2.667,-1.678,.52,.361,.17,.241],[2.522,-1.552,-.13,.313,.16,.239]]) {
    local(x,h*.5,z,0,a,0,()=>{
      block(0,0,0,w,h,d,pick(clay),.031,.008);
      chip(0,0,d*.5+.002,w*.38,h*.27,shade);
    });
  }
  for (const [x,z,a] of [[2.61,.472,-.49],[-.383,.311,.45],[-2.617,.408,-.3]]) {
    local(x,x>2?.237:.206,z,0,.21,a,()=>block(0,0,0,.261,.135,.177,pick(clay),.029));
  }
  for (const [x,z,r] of [[3.004,.13,.212],[2.865,.621,.219],[2.327,.251,.18],[1.917,.723,.158],[2.123,.275,.142],
    [-.609,.543,.166],[.014,.243,.167],[-.262,.671,.089],[-2.964,.345,.148],[-2.377,.443,.161],
    [3.093,-.894,.146],[-2.981,-1.701,.17],[2.215,-1.521,.106]]) rock(x,z,r,pick([sand,shade,grout,stone]));
  for(let i=0;i<48;i++) {
    const x=range(-3.06,3.106),z=range(.477,1.35);
    rock(x,z,range(.025,.101),pick([shade,sand,grout,stone,clay[1]]));
  }
  for(let i=0;i<16;i++) {
    const x=range(.256,2.017),z=range(.286,1.426),s=range(.048,.181);
    local(x,.014,z,-pi*.5,0,rng()*pi,()=>{
      poly([[-s,0],[s*.416,s*.57],[s*.797,-s*.266]],0,.014,pick([glass[1],glass[3],glint,edge]));
    });
  }
  const splinterLift=.69*Math.sin(.086)+.045*Math.cos(.086);
  local(1.362,splinterLift,.527,0,-.149,.086,()=>{
    poly([[-.69,-.045],[-.488,-.009],[-.567,.028],[.617,.053],[.594,-.046]],.086,.177,teak);
    box(.082,.046,.027,.884,.012,.043,endgrain);
  });
  link([-2.518,.144,-1.391],[-.62,1.537,-.328],.114,walnut,.093);
  link([-2.464,.146,-1.371],[-.721,1.405,-.389],.063,endgrain,.065);

  // Per-face planar UVs keep cut edges and oblique pieces measurable.
  for (const [group,finishes] of batches) {
    for (const [material,coords] of finishes) {
      const g=new T.BufferGeometry(),pos=[],uv=[];
      for(let i=0;i<coords.length;i+=9) {
        const a=V(...coords.slice(i,i+3)),b=V(...coords.slice(i+3,i+6)),c=V(...coords.slice(i+6,i+9));
        const n=b.clone().sub(a).cross(c.clone().sub(a));
        if(n.lengthSq()<1e-20) continue;
        const nx=Math.abs(n.x),ny=Math.abs(n.y),nz=Math.abs(n.z);
        for (const p of [a,b,c]) {
          pos.push(p.x,p.y,p.z);
          if(ny>=nx && ny>=nz) uv.push(p.x,p.z);
          else if(nx>=nz) uv.push(p.z,p.y);
          else uv.push(p.x,p.y);
        }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      const mesh=new T.Mesh(g,material);
      mesh.name=group.name+' / '+material.name;
      group.add(mesh);
    }
  }
  const bounds = new T.Box3().setFromObject(shop,true), center=bounds.getCenter(V());
  for(const p of shop.children) p.position.set(-center.x,-bounds.min.y,-center.z);
  return shop;
}
