import * as THREE from 'three';

// The swifts of the Queen's Post
export const view = [0.596, 0.334, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = "The Queen's Post";
  const { sin, cos, PI, abs, exp, pow, sqrt } = Math;
  const TAU = PI * 2;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const materials = new Map();
  function material(name, color, metalness = .05, roughness = .5, emissive = 0) {
    const m = new THREE.MeshStandardMaterial({ name, color, roughness, metalness, emissive, vertexColors:true });
    materials.set(m, {p:[], t:[], c:[], i:[]});
    return m;
  }
  const red = material('Coachwork · poppy red lacquer',0xd9212b,.17,.36);
  const hot = material('Coachwork · sunlit scarlet',0xee3b30,.17,.34);
  const wine = material('Coachwork · deep cherry enamel',0x89182e,.18,.36);
  const crease = material('Mulberry shadow and recessed seams',0x491129,.1,.52);
  const dark = material('Interior · velvet darkness',0x241227,0,.88);
  const gold = material('Chased honey gold',0xf9ac39,.54,.34);
  const light = material('Polished gold fillets',0xffd777,.51,.29);
  const glint = material('Bright gold edge catches',0xffeda1,.45,.29);
  const bronze = material('Aged brass undercuts',0xaa5221,.46,.42);
  const copper = material('Warm oxidised bronze',0x6b3025,.47,.43);
  const ink = material('Petrol blue cast iron',0x114257,.3,.38);
  const teal = material('Verdigris teal flutes',0x137482,.31,.37);
  const cloth = material('Peacock silk',0x05a9b2,.08,.53);
  const satin = material('Silk · dark woven edge',0x036178,.1,.47);
  const stone = material('Cut tourmaline',0x05d4d2,.3,.18,0x00363f);
  const stoneEdge = material('Tourmaline · light facets',0x59fff0,.23,.17,0x064b54);
  const paper = material('Fresh ivory paper',0xe6c7a4,0,.78);
  const vellum = material('Buttered vellum',0xcd985d,0,.75);
  const paperShade = material('Paper · folded ochre edges',0x8b442c,0,.78);
  const wax = material('Wax · vermilion',0xe72437,.04,.39);
  const waxShadow = material('Wax · carmine',0x98122e,.04,.44);

  // Parts are modelled in local frames. Curved frames also bend the paper,
  // the cast-on relief and the embroidered silk. Batch once per finish.
  let transform = (x,y,z) => [x,y,z];
  function frame(map, fn) {
    const prev = transform;
    transform = (x,y,z) => prev(...map(x,y,z));
    fn();
    transform = prev;
  }
  function place(X,Y,Z,fn) { frame((x,y,z)=>[X+x,Y+y,Z+z],fn); }
  function turn(a,fn) { const c=cos(a),s=sin(a); frame((x,y,z)=>[c*x+s*z,y,-s*x+c*z],fn); }
  function emit(m,g,shade = 1) {
    const b=materials.get(m), offset=b.p.length/3, p=g.attributes.position, uv=g.attributes.uv;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const [X,Y,Z]=transform(x,y,z);
      b.p.push(X,Y,Z);
      b.t.push(uv ? uv.getX(i) : x, uv ? uv.getY(i) : y);
      const f = (typeof shade === 'function' ? shade(x,y,z) : shade)
        * (.959 + .034*sin(10*Y+4*X+Z) + .019*sin(23*Z+9*X-5*Y) + .015*cos(37*Y-8*Z));
      b.c.push(f, f*(.965+.035*f), f*(1.07-.07*f));
    }
    if(g.index) for(const i of g.index.array) b.i.push(offset+i);
    else for(let i=0;i<p.count;i++) b.i.push(offset+i);
    g.dispose();
  }
  function surface(m,nu,nv,fn,flip=false,shade=1,faceted=false) {
    const p=[], uv=[], idx=[];
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
      const u=i/nu,v=j/nv;
      p.push(...fn(u,v));
      uv.push(u,v);
      if(i===nu || j===nv) continue;
      const a=i+(nu+1)*j, b=a+1, c=b+nu+1, d=c-1;
      if(flip) idx.push(a,d,b,b,d,c);
      else idx.push(a,b,d,b,c,d);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    emit(m,faceted ? g.toNonIndexed() : g,shade);
  }
  function shapePath(steps) {
    const p=new THREE.Shape();
    p.moveTo(...steps[0]);
    for(const pt of steps.slice(1)) {
      if(pt.length===2) p.lineTo(...pt);
      if(pt.length===4) p.quadraticCurveTo(...pt);
      if(pt.length===6) p.bezierCurveTo(...pt);
    }
    p.closePath();
    return p;
  }
  function slab(m,steps,back,front,bevel=0,shade=1,res=5) {
    const b=Math.min(bevel,(front-back)*.49);
    const g=new THREE.ExtrudeGeometry(shapePath(steps),{
      depth:front-back-2*b,bevelEnabled:b>0, bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:res
    });
    emit(m,g.translate(0,0,back+b),shade);
  }
  function rect(x,y,w,h,r) {
    const l=x-w/2,t=y+h/2,b=y-h/2,a=x+w/2;
    return [[l+r,b],[a-r,b],[a,b,a,b+r],[a,t-r],[a,t,a-r,t],[l+r,t],[l,t,l,t-r],[l,b+r],[l,b,l+r,b]];
  }
  function pipe(m,points,r,segments=12,sides=7,closed=false,shade=1) {
    const p = points.map(v=>V(...v));
    const line = p.length===2 ? new THREE.LineCurve3(...p) : new THREE.CatmullRomCurve3(p,closed);
    emit(m,new THREE.TubeGeometry(line,segments,r,sides,closed),shade);
  }
  function bead(m,x,y,z,r,h=r,d=r,shade=1,n=12) {
    emit(m,new THREE.SphereGeometry(1,n,Math.max(5,Math.floor(n*.6))).scale(r,h,d).translate(x,y,z),shade);
  }
  function spin(m,rs,n=32,shade=1,flute=0) {
    surface(m,n,rs.length-1,(u,v)=>{
      const [r,y]=rs[Math.round(v*(rs.length-1))];
      const a=u*TAU+PI, k=r*(1+flute*cos(10*a));
      return [sin(a)*k,y,cos(a)*k];
    },false,shade);
  }
  function disc(m,x,y,z,r,depth,b=.003,shade=1,n=24) {
    frame((X,Y,Z)=>[x+X,y-Z,z+Y],()=>{
      const f=Math.min(depth*.44,b);
      spin(m,[[.00001,0],[r-f,0],[r,f],[r,depth-f],[r-f,depth],[.00001,depth]],n,shade);
    });
  }
  function ring(m,x,y,z,r,w,n=28) {
    emit(m,new THREE.TorusGeometry(r,w,7,n).translate(x,y,z));
  }
  function rivet(x,y,z,r=.014) {
    bead(bronze,x,y,z,r*1.16,r*1.16,r*.52,1,8);
    bead(light,x,y,z+r*.19,r,r,r*.67,1,10);
  }
  function jewel(x,y,z,w,h,depth,large=true) {
    place(x,y,z,()=>{
      const cut=[[0,1],[.82,.31],[.82,-.34],[0,-1],[-.82,-.34],[-.82,.31]];
      const diamond=k=>cut.map(([u,v])=>[u*w*k,v*h*k]);
      slab(bronze,diamond(1.17),-depth*.42,0,.002);
      slab(light,diamond(1.09),-.002,.006,.002);
      slab(ink,diamond(.94),.005,.009,.001);
      for(let i=0;i<6;i++) {
        const a=cut[i], b=cut[(i+1)%6];
        surface(i===5||i===4 ? stoneEdge : stone,1,1,(u,v)=>{
          const p=u?b:a,k=v?.43:.86;
          return [(p[0]*k-v*.09)*w,(p[1]*k+v*.13)*h,.009+depth*v];
        },true,[1.22,.63,.48,.75,.84,1][i],true);
      }
      const top=diamond(.43).map(([a,b])=>[a-.09*w,b+.13*h]);
      slab(stone,top,.008+depth,.009+depth,0,1.22);
      if(large) bead(glint,-.24*w,.37*h,.009+depth,.055*h,.085*h,.002,1.26,8);
    });
  }
  function star(m,x,y,z,r) {
    slab(m,[[x,y+r],[x+r*.22,y+r*.22],[x+r*.72,y],[x+r*.22,y-r*.22],[x,y-r],
      [x-r*.22,y-r*.22],[x-r*.72,y],[x-r*.22,y+r*.22]],z,z+.004,.001);
  }
  function crest(x,y,z,w,m) {
    // Tiny three-point postal cipher, also pressed into the wax.
    place(x,y,z,()=>{
      const poly=[[-1,.46],[-.41,.04],[0,.86],[.41,.04],[1,.46],[.72,-.4],[-.72,-.4]];
      const d=.105*w;
      slab(m,poly.map(([u,v])=>[u*w,v*w]),0,d,.033*w,(x,y)=>1+.24*y/w);
      slab(m,rect(0,-.65*w,1.42*w,.18*w,.07*w),0,d,.026*w,1,2);
    });
  }

  // Bell-shaped cast foot, fluted neck and two pierced supporting corbels.
  spin(ink,[[.0001,.003],[.204,.003],[.231,.01],[.246,.027],[.246,.046],[.237,.058],
    [.216,.074],[.197,.09],[.175,.117],[.155,.152],[.136,.199],[.12,.21],[.105,.263],
    [.108,.32],[.118,.373],[.143,.411],[.15,.438],[.182,.477],[.207,.517],[.199,.549],[.001,.549]],60,
    (x,y,z)=>.88+.24*cos(27*y)+.14*sin(Math.atan2(x,z)*10),.029);
  spin(bronze,[[.224,.008],[.243,.014],[.251,.023],[.251,.032],[.246,.035],[.235,.04]],60,1,.026);
  spin(gold,[[.238,.036],[.249,.041],[.247,.051],[.235,.058],[.228,.061]],60,1,.024);
  spin(light,[[.232,.054],[.238,.057],[.236,.061],[.224,.064]],60,1,.023);
  spin(teal,[[.137,.19],[.127,.214],[.118,.248],[.116,.293],[.126,.351],[.151,.396]],60,1,.048);
  for(let i=0;i<10;i++) turn((i+.5)*TAU/10+.23,()=>{
    const relief=(m,w,d)=>surface(m,6,8,(u,v)=>{
      const a=(u-.5)*2, t=sin(PI*(.045+.935*v));
      const x=w*a*t*(1-.43*v);
      const r=.236-.192*v+.095*v*v;
      return [x,.061+.131*v,r-x*x/(2*r)+d*(1-a*a)*t];
    },false,(x,y)=>.78+1.9*y);
    relief(teal,.052,.016);
    pipe(gold,[[0,.065,.235],[0,.09,.218],[0,.131,.18],[0,.176,.155]],.0042,8,6);
    bead(light,0,.102,.209,.012,.014,.007,1,8);
    pipe(ink,[[0,.222,.123],[0,.283,.113],[0,.36,.125]],.012,6,6);
  });
  spin(bronze,[[.127,.16],[.152,.173],[.156,.19],[.152,.214],[.134,.235],[.105,.238]],40);
  spin(gold,[[.146,.175],[.159,.182],[.157,.197],[.148,.21],[.121,.229]],40);
  spin(light,[[.147,.171],[.156,.174],[.16,.181],[.158,.187],[.15,.188]],40);
  spin(light,[[.122,.214],[.136,.22],[.136,.229],[.128,.235],[.112,.235]],40);
  spin(gold,[[.112,.338],[.138,.345],[.149,.357],[.15,.376],[.172,.395],
    [.177,.41],[.169,.429],[.143,.433]],40,(x,y)=>.72+.42*cos(114*y));
  spin(light,[[.13,.341],[.143,.345],[.143,.353],[.135,.357]],40);
  spin(light,[[.153,.385],[.174,.39],[.179,.398],[.177,.406],[.164,.41]],40);
  spin(teal,[[.144,.413],[.168,.427],[.18,.457],[.216,.48],[.254,.501],[.249,.54],[.14,.542]],48);
  spin(gold,[[.208,.472],[.248,.487],[.266,.505],[.266,.515],[.25,.522],[.224,.51]],48);
  for(const s of [-1,1]) turn(s*.5*PI,()=>{
    // Brackets lie on the two principal axes below the coachwork.
    frame((x,y,z)=>[z,y,-x],()=>{
      const bracket=[[.112,.283],[.239,.305,.238,.473,.34,.453],
        [.392,.444,.384,.385,.341,.39],[.318,.392,.318,.421,.337,.421],
        [.321,.444,.293,.415,.297,.389],[.301,.31,.42,.341,.423,.415],
        [.424,.488,.377,.526,.304,.532],[.13,.531],[.103,.407]];
      slab(ink,bracket,-.038,.038,.009);
      for(const side of [-1,1]) {
        const z=side*.041;
        pipe(gold,[[.116,.313,z],[.174,.343,z],[.244,.433,z],[.313,.48,z],[.382,.461,z],
          [.393,.406,z],[.36,.372,z],[.322,.384,z],[.324,.412,z]],.0095,23);
        bead(light,.327,.41,z,.014,.014,.015,1,8);
      }
    });
  });
  for(const a of [0,PI]) turn(a,()=>jewel(0,.41,.18,.04,.051,.018,false));

  // Continuous sprung arch. Each successive hoop can have its own moulding.
  const C=1.015,R=.425;
  function arch(r,b) {
    const v=[[r,b+.037],[r,(C+b)*.5],[r,C]];
    for(let i=1;i<=32;i++) v.push([r*cos(PI*i/32),C+r*sin(PI*i/32)]);
    v.push([-r,(C+b)*.5],[-r,b+.037]);
    for(let i=1;i<=4;i++) v.push([-r+.037-.037*cos(PI*i/8),b+.037-.037*sin(PI*i/8)]);
    v.push([r-.037,b]);
    for(let i=1;i<=4;i++) v.push([r-.037+.037*sin(PI*i/8),b+.037-.037*cos(PI*i/8)]);
    return v;
  }
  function hoop(m,sections,shade=1) {
    const loops=sections.map(([z,r,b])=>arch(r,b).map(([x,y])=>[x,y,z]));
    const nx=loops[0].length-1, ny=loops.length-1;
    surface(m,nx,ny,(u,v)=>loops[Math.round(v*ny)][Math.round(u*nx)],false,shade);
  }
  const shell=[];
  for(let i=0;i<=34;i++) shell.push([-.493+.986*i/34,R,.583]);
  hoop(red,shell,(x,y,z)=>{
    const a=Math.atan2(y-C,abs(x)), roll=sin(a*4+z*.56);
    const stroke=.028*sin(37*a-4*z)+.036*sin(21*a-2*z)+.015*sin(44*z+a);
    return .93+.33*(y-.85)+.105*roll+stroke-.39*exp(-sq((abs(z)-.396)/.055))-.22*exp(-sq(z/.2))*Math.max(0,y-1.18)*4;
  });
  function sq(x) { return x*x; }
  for(const a of [0,PI]) turn(a,()=>{
    hoop(wine,[[.339,.422,.585],[.35,.433,.579],[.37,.439,.579],[.411,.439,.579],[.425,.433,.58],[.44,.423,.585]]);
    hoop(bronze,[[.36,.432,.584],[.364,.443,.579],[.408,.443,.579],[.417,.434,.584]]);
    hoop(gold,[[.364,.442,.58],[.37,.45,.573],[.403,.45,.573],[.41,.442,.58]]);
    hoop(light,[[.367,.444,.577],[.371,.452,.571],[.377,.453,.57],[.382,.449,.573]]);
    hoop(light,[[.396,.448,.576],[.4,.453,.57],[.404,.452,.571],[.408,.444,.577]]);
    hoop(bronze,[[.313,.423,.585],[.32,.43,.58],[.327,.423,.585]]);
    hoop(light,[[.315,.425,.583],[.318,.431,.579],[.322,.431,.579],[.325,.425,.583]]);
    hoop(wine,[[.458,.424,.582],[.472,.443,.574],[.486,.45,.567],[.519,.45,.567],[.542,.44,.576],[.55,.412,.605]]);
    hoop(gold,[[.477,.442,.574],[.482,.453,.563],[.49,.46,.557],[.516,.46,.557],[.531,.453,.564],[.54,.44,.577]]);
    hoop(light,[[.502,.458,.559],[.51,.464,.553],[.518,.463,.554],[.526,.456,.561]]);
    hoop(hot,[[.529,.448,.569],[.54,.454,.563],[.559,.441,.576],[.565,.418,.599],[.56,.405,.612]]);
    hoop(light,[[.554,.438,.579],[.565,.438,.579],[.572,.432,.585],[.572,.416,.601],[.566,.411,.606],[.552,.411,.606]]);
    slab(crease,arch(.417,.601),.486,.561,.004);
    slab(wine,arch(.392,.626),.538,.575,.012);
    slab(red,arch(.374,.645),.562,.586,.008,(x,y)=>.77+.39*(y-.64)+.09*sin(x*12+2*y));
    hoop(gold,[[.579,.365,.654],[.588,.365,.654],[.59,.36,.659],[.59,.356,.663],[.584,.355,.664]]);
    for(const s of [-1,1]) {
      rivet(s*.392,.706,.573,.017);
      rivet(s*.392,1.025,.573,.017);
      rivet(s*.285,1.29,.574,.015);
    }
  });
  // Four stacked rolled edges under the box, with an enclosed underside.
  frame((x,y,z)=>[x,z,-y],()=>{
    slab(ink,rect(0,0,.808,.969,.102),.505,.545,.018);
    slab(bronze,rect(0,0,.875,1.076,.067),.523,.579,.014);
    slab(gold,rect(0,0,.899,1.092,.063),.534,.565,.009);
    slab(light,rect(0,0,.902,1.095,.062),.554,.567,.004);
    slab(wine,rect(0,0,.883,1.077,.06),.565,.613,.013);
  });

  // Chased gold swift feathers on the lid and the curved flanks.
  function wing(x,y,z,s,size,raised=false) {
    const feathers=[
      [[0,.005],[.026,.051,.125,.024,.244,.123],[.233,.03,.149,.003,.007,-.018]],
      [[.002,-.013],[.045,-.002,.145,.001,.201,.032],[.18,-.047,.109,-.042,.007,-.036]],
      [[.008,-.031],[.056,-.014,.102,-.052,.148,-.033],[.12,-.098,.048,-.059,.009,-.043]]
    ];
    const ribs=[
      [[.015,.002],[.107,.024],[.18,.047],[.234,.102]],
      [[.019,-.019],[.094,-.013],[.149,-.007],[.19,.017]],
      [[.021,-.037],[.069,-.041],[.101,-.052],[.137,-.043]]
    ];
    feathers.forEach((path,i)=>{
      const front=z+.016+.008*i;
      const p=path.map(row=>row.map((n,j)=>j%2 ? y+n*size : x+n*size*s));
      slab(bronze,p,z-.006,front-.004,.004*size,.86);
      slab(i===0 ? light : gold,p,front-.005,front+.004,.0036*size,
        (X,Y)=>.79+.44*abs((X-x)/size)*4+.1*sin((Y-y)*44));
      pipe(i ? light : glint,ribs[i].map(([a,b])=>[x+a*s*size,y+b*size,front+.004]),.0028*size,9,5);
    });
    if(raised) {
      const helix=[[.033,-.095],[.161,-.137],[.243,-.108],[.256,-.062],[.224,-.052],[.22,-.074]];
      pipe(gold,helix.map(([a,b])=>[x+a*s*size,y+b*size,z+.008]),.006*size,18);
      bead(light,x+s*.221*size,y-.075*size,z+.011,.011*size,.011*size,.01);
    }
  }
  for(const s of [-1,1]) {
    // Positive side carries the flag. Both sides carry the same swept wing.
    frame((x,y,z)=>{
      const a=Math.max(y-C,0)/R;
      return [s*(R+z)*cos(a),Math.min(y,C)+(R+z)*sin(a),-s*x];
    },()=>{
      // Lay the inset over the shoulder of the vault.
      function inset(m,w,h,r,depth,shade) {
        const panel=(u,v,z)=>{
          const y=(v-.5)*h;
          const t=Math.max(0,abs(y)-h*.5+r);
          return [(2*u-1)*(w*.5-r+sqrt(Math.max(0,r*r-t*t))),.928+y,z];
        };
        surface(m,14,32,(u,v)=>panel(u,v,depth),false,shade);
        for(const edge of [0,1]) {
          surface(m,1,32,(u,v)=>panel(edge,v,depth*(1-u)),!edge,.79);
          surface(m,8,1,(u,v)=>panel(u,edge,depth*(1-v)),!edge,.8);
        }
      }
      inset(wine,.59,.509,.067,.007,(x,y)=>.55+.84*(y-.73));
      inset(red,.557,.47,.057,.014,(x,y)=>.91+.44*(y-.7)-.23*sq(x/.28)
        -.38*exp(-sq((x*s-.143)/.139)-sq((y-.921)/.144))-.26*exp(-sq((y-.906+.17*x*s)/.087)-sq((x*s+.076)/.18))
        +.035*sin(32*x+15*y));
      const pinstripe=shapePath(rect(0,.928,.535,.45,.053)).getSpacedPoints(76);
      pipe(gold,pinstripe.slice(0,-1).map(({x,y})=>[x,y,.015]),.004,84,6,true);
      for(const k of [-1,1]) {
        rivet(k*.26,.729,.016,.011);
        rivet(k*.26,1.127,.016,.011);
      }
      wing(.135*s,.927,.021,-s,1.53,true);
      star(light,-.197*s,.89,.025,.024);
      star(light,-.134*s,1.089,.025,.021);
      disc(copper,.149*s,.931,.015,.119,.04,.008);
      disc(gold,.149*s,.931,.037,.111,.03,.007);
      disc(ink,.149*s,.931,.058,.094,.015,.004);
      ring(light,.149*s,.931,.072,.091,.006);
      if(s===-1) jewel(.149*s,.931,.081,.063,.076,.026);
    });
    for(const t of [-1,1]) turn(s*PI*.5,()=>{
      rivet(t*.386,.687,.45,.013);
      rivet(t*.386,1.001,.45,.013);
    });
    wing(.025*s,1.219,.587,s,.92);
  }
  jewel(0,1.214,.616,.059,.078,.021);
  star(light,0,1.33,.586,.022);

  // Rolled rain lip above the mail slot.
  slab(crease,rect(0,1.045,.674,.137,.047),.579,.61,.007);
  slab(gold,rect(0,1.052,.664,.127,.047),.598,.628,.008);
  slab(bronze,rect(0,1.043,.601,.087,.024),.62,.637,.004);
  slab(dark,rect(0,1.046,.577,.069,.019),.631,.639,.002);
  slab(light,rect(0,1.111,.655,.026,.012),.619,.67,.006);
  slab(gold,rect(0,1.096,.638,.023,.009),.628,.666,.005);
  for(const s of [-1,1]) rivet(.316*s,1.045,.629,.01);

  // The letters bend over the lower lip. Four distinct folded surfaces
  // are visible at the edges, with the seal holding down the upper flap.
  function envelope(front) {
    const W=front?.373:.318,H=front?.309:.257, bend=front?.13:.087;
    const cx=front?-.09:.109, lean=front?-.194:.266;
    const face=front?paper:vellum, back=front?vellum:paperShade;
    const fold=H*.615;
    frame((x,y,z)=>{
      const v=-y;
      const t=v-lean*x*Math.min(1,Math.max(0,v/.144));
      const entry=Math.min(bend,t)/bend;
      const a=(front?1.04:1.25)*entry, radius=bend/(front?1.04:1.25);
      const flat=Math.max(t-bend,0);
      const curl=(.53*sq(x)+.012*sin(16*x+front*1.15))*Math.min(1,v/.14);
      const offset=z+curl;
      const Y=(front?1.068:1.033)-radius*(1-cos(a))-flat*sin(a)+offset*cos(a);
      const Z=.615+radius*sin(a)+flat*cos(a)+offset*sin(a);
      return [cx+x+lean*v,Y,Z];
    },()=>{
      // Flat size is the same on both sides, even where the flap is lifted.
      const sheet=(z)=>(u,v)=>[(u-.5)*W,(v-1)*H,z];
      surface(back,9,14,sheet(-.008),true);
      surface(face,9,14,sheet(0),false,(x,y)=>.56+.36*(-y/H)+.07*sin(x*22+4*y));
      for(const s of [-1,1]) {
        surface(back,1,14,(u,v)=>[s*W/2,(v-1)*H,-u*.008],s<0);
        pipe(back,[[s*W*.494,-.01,.001],[s*W*.39,-H*.37,.001],[s*.008,-H*.62,.001]],.0016,10,5);
      }
      surface(back,12,1,(u,v)=>[(u-.5)*W,-H,-v*.008],true);
      surface(face,12,5,(u,v)=>[(u-.5)*W*(1-.9*v),-H+v*H*.49,.003+.001*v],false,
        (x,y)=>.75+.17*(-y/H)+.049*cos(20*x));
      for(const s of [-1,1]) {
        pipe(back,[[s*W*.5,-H,.003],[s*W*.29,-H*.765,.004],[s*.008,-H*.509,.004]],.0023,9,5);
        pipe(paper,[[s*W*.487,-H+.009,.004],[s*W*.286,-H*.754,.005],[s*.008,-H*.516,.005]],.0018,8,5);
      }
      const flap=(u,v,z)=>[(u-.5)*W*(.051+.949*v),-fold+v*fold,z+.003*(1-v)];
      surface(paperShade,10,12,(u,v)=>flap(u,v,.006),false,.76);
      surface(face,10,12,(u,v)=>flap(u,v,.009),false,
        (x,y)=>.37+.58*Math.min(1,-y/.114)+.064*cos(21*x-6*y));
      for(const side of [0,1]) {
        const ps=Array.from({length:9},(_,i)=>flap(side,i/8,.007));
        pipe(paperShade,ps,.003,15,5);
        pipe(front ? paper : vellum,ps.map(([x,y,z])=>[x,y,z+.002]),.002,15,5);
        pipe(vellum,ps.map(([x,y,z])=>[x,y+.013,z+.003]),.0016,14,5,false,.83);
      }
      // Trailing silk tabs and an irregular puddle of sealing wax.
      const r=front?.05:.042, seal=front?wax:cloth, seam=front?waxShadow:satin;
      for(const s of [-1,1]) {
        const strip=[[-.013,.015],[.015,.011],[.016,-.086],[.002,-.075],[-.014,-.086]];
        const ribbon=strip.map(([x,y])=>[x-.36*y*s,-fold+y]);
        slab(seam,ribbon,.005,.01,.0015);
        pipe(seal,[[s*.01,-fold-.024,.011],[s*.029,-fold-.078,.011]],.002,2,5);
      }
      place(0,-fold,.009,()=>{
        frame((x,y,z)=>{
          const a=Math.atan2(x,y), d=1+.043*sin(7*a)+.03*sin(a*5+.4)+.016*sin(a*11+.5);
          return [x*d,y*d,z];
        },()=>disc(seam,0,0,0,r*1.06,.016,.006,1,30));
        disc(seal,0,0,.008,r*.92,.016,.006,1,24);
        ring(seal,0,0,.021,.84*r,.005,26);
        ring(seam,0,0,.024,.655*r,.0019,22);
        crest(0,.001,.024,.488*r,front?light:glint);
      });
    });
  }
  envelope(false);
  envelope(true);

  for(const s of [-1,1]) {
    const X=.241*s;
    slab(bronze,rect(X,.708,.087,.121,.017),.575,.601,.006);
    slab(gold,rect(X,.713,.073,.109,.015),.594,.612,.004);
    rivet(X,.743,.612,.011);
    pipe(copper,[[X-.079,.656,.606],[X+.079,.656,.606]],.024,2,12);
    for(const q of [-1,0,1]) {
      const a=X+q*.047;
      pipe(q?gold:light,[[a-.021,.656,.606],[a+.021,.656,.606]],.028,2,12);
    }
    for(const q of [-1,1]) bead(light,X+q*.078,.656,.606,.008,.024,.024,1,10);
  }
  function lock(y) {
    place(0,y,.585,()=>{
      const badge=[[0,.078],[.048,.045,.065,.035],[.058,-.032],[0,-.079],[-.058,-.032],[-.065,.035],[-.048,.045,0,.078]];
      slab(bronze,badge,-.006,.018,.004);
      slab(light,badge,.011,.027,.004);
      slab(gold,badge.map(v=>v.map(n=>n*.83)),.025,.033,.002);
      disc(dark,0,.013,.032,.018,.004,.001,1,14);
      slab(dark,[[-.006,.01],[.006,.01],[.014,-.03],[-.014,-.03]],.033,.037,.001);
      for(const s of [-1,1]) rivet(.038*s,.007,.033,.005);
    });
  }
  lock(.719);

  // The matching rear escutcheon carries a relief of the royal cipher.
  turn(PI,()=>{
    const shield=[[0,1.299],[.114,1.218,.234,1.214],[.24,.892,.158,.838],[.082,.772,0,.761],
      [-.082,.772,-.158,.838],[-.24,.892,-.234,1.214],[-.114,1.218,0,1.299]];
    const size=k=>shield.map(row=>row.map((n,i)=>i%2?1.032+(n-1.032)*k:n*k));
    slab(crease,shield,.573,.599,.01);
    slab(gold,size(.975),.59,.615,.007);
    slab(light,size(.912),.604,.621,.005);
    slab(wine,size(.867),.613,.628,.004);
    crest(0,1.064,.626,.148,gold);
    jewel(0,1.046,.644,.021,.028,.007,false);
    star(light,0,.898,.63,.039);
    for(const s of [-1,1]) {
      for(const [x,y,r] of [[.145,1.145,.014],[.059,.884,.012],[.125,.958,.01]]) rivet(x*s,y,.634,r);
      pipe(gold,[[.028*s,.721,.59],[.16*s,.762,.59],[.271*s,.883,.59],[.295*s,1.095,.59],
        [.266*s,1.124,.59],[.254*s,1.09,.59]],.006,24);
      bead(light,.254*s,1.09,.59,.012,.012,.012,1,8);
      star(light,.271*s,.773,.586,.035);
    }
    star(light,0,1.343,.587,.027);
  });

  // A five-point coronet is seated on a cherry-red saddle. The inside is
  // lined in crimson and the cusped upper edge has a rolled gold wire.
  place(0,1.45,.033,()=>{
    spin(wine,[[.121,-.116],[.175,-.097],[.192,-.073],[.191,-.022],[.172,.008],[.001,.012]],40);
    spin(bronze,[[.159,-.051],[.197,-.029],[.198,-.012],[.182,.004],[.166,.021]],40);
    spin(gold,[[.164,-.02],[.198,-.018],[.204,-.008],[.203,.004],[.181,.017],[.174,.02]],40);
    spin(light,[[.19,.002],[.204,.003],[.204,.009],[.198,.015],[.177,.017]],40);
    spin(ink,[[.18,.008],[.19,.017],[.194,.047],[.176,.065],[.156,.063],[.159,.013]],44);
    spin(gold,[[.178,.039],[.2,.045],[.203,.053],[.2,.062],[.186,.068],[.169,.064]],48);
    spin(light,[[.197,.05],[.205,.053],[.204,.059],[.2,.062],[.191,.062]],48);
    const A=.517, heights=[.304,.193,.144,.144,.193];
    function coronet(u,t,inset=0) {
      const a=u*TAU+A, p=Math.round(u*5), q=abs(u*5-p)*2;
      const apex=heights[p%5], h=.092+(apex-.092)*pow(1-q,1.83);
      const y=.059+(h-.059)*t, r=.191+.41*(y-.059)+inset;
      return [r*sin(a),y,r*cos(a)];
    }
    surface(gold,110,5,(u,v)=>coronet(u,v),false,(x,y,z)=>.74+2.1*y+.12*cos(Math.atan2(x,z)*12));
    surface(bronze,110,4,(u,v)=>coronet(u,v,-.017),true,(x,y)=>.78+y);
    surface(light,110,1,(u,v)=>coronet(u,1,-.017*v));
    for(let i=0;i<5;i++) {
      const rail=Array.from({length:23},(_,j)=>coronet((i+j/22)/5,1,-.003));
      pipe(light,rail,.008,20,7);
      const [x,y,z]=coronet(i/5,1,-.008);
      bead(bronze,x,y-.001,z,.027,.025,.027,1,12);
      bead(light,x,y+.012,z,.028,.031,.028,1,12);
      turn(A+TAU*i/5,()=>{
        const big=i===0;
        frame((x,y,z)=>[x,.104+y,.213+.39*y+z],()=>{
          jewel(0,big?.018:0,big?.007:0,big?.064:.03,big?.089:.043,big?.029:.015,big);
        });
      });
    }
    for(let j=0;j<15;j++) turn(A+j*TAU/15,()=>rivet(0,.031,.192,.008));
    bead(wine,0,.036,0,.169,.054,.169,.78,24);
  });

  // The signal arm pivots on the rosette. Its cloth has a real reverse,
  // curved hems and a swallowtail. A short pole is captive in the brass head.
  place(.522,.931,-.149,()=>{
    frame((x,y,z)=>[.814*x+.118*y+.581*z,y-.195*x,-.581*x-.19*y+.814*z],()=>{
      spin(bronze,[[.033,-.023],[.049,.025],[.038,.093],[.029,.185],[.019,.42],[.017,.789],[.002,.8]],16);
      spin(gold,[[.034,-.014],[.045,.035],[.032,.11],[.026,.196],[.023,.417],[.019,.8]],16);
      spin(ink,[[.032,.125],[.031,.156],[.022,.38],[.022,.441]],16);
      for(const [y,r] of [[.124,.039],[.417,.029],[.455,.034],[.486,.03],[.729,.029],[.761,.035]]) {
        spin(light,[[.015,y-.013],[r,y-.006],[r,y+.005],[r*.76,y+.011],[.015,y+.011]],16);
      }
      spin(gold,[[.014,.766],[.033,.781],[.043,.802],[.006,.872],[.001,.877]],8);
      spin(light,[[.03,.789],[.046,.796],[.046,.805],[.037,.814]],8);
      const width=.38;
      function fly(u,v,d) {
        const x=.017+u*(width-.094*Math.min(v,1-v)*2);
        const y=.484+.249*v+.058*pow(u,1.35)+.018*sin(TAU*u-.55)*u;
        const z=.036*sin(u*TAU-.3+v*.8)*sin(u*PI*.73)+.01*v*u+d;
        return [x,y,z];
      }
      for(const side of [-1,1]) {
        const tone=(x,y,z)=>.82+1.05*(y-.51)+.165*cos(22*x+4*y);
        surface(satin,24,12,(u,v)=>fly(u,v,.0045*side),side<0,tone);
        surface(light,24,12,(u,v)=>fly(.017+.958*u,.03+.94*v,.0058*side),side<0,tone);
        surface(cloth,24,12,(u,v)=>fly(.043+.875*u,.082+.836*v,.007*side),side<0,tone);
        // Eight-pointed courier star of the northern road.
        const lobe=[[0,.092],[.015,.032],[.048,.045],[.029,.012],[.075,0],[.029,-.012],[.048,-.045],[.015,-.032]];
        const starpath=lobe.concat(lobe.map(([x,y])=>[-x,-y]));
        for(let j=0;j<16;j++) {
          const [x1,y1]=starpath[j], [x2,y2]=starpath[(j+1)%16];
          surface(j%2===0?glint:gold,1,4,(u,v)=>{
            const x=(u?x2:x1)*v,y=(u?y2:y1)*v;
            const t=.5+(y+x*.17)/.249;
            return fly((x+.136)/(width-.188*Math.min(t,1-t)),t,.0095*side);
          },side<0);
        }
      }
      for(const edge of [0,1]) {
        surface(satin,24,1,(u,v)=>fly(u,edge,.009*(v-.5)),edge===0);
        surface(satin,1,12,(u,v)=>fly(edge,v,.009*(u-.5)),edge===1);
      }
    });
    turn(.5*PI,()=>{
      disc(bronze,0,0,-.037,.077,.059,.005);
      disc(gold,0,0,.006,.071,.028,.007);
      ring(light,0,0,.035,.057,.009);
      jewel(0,0,.035,.043,.049,.024,false);
    });
  });

  for(const [mat,b] of materials) {
    if(!b.i.length) continue;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.t,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setIndex(b.i);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  return group;
}
