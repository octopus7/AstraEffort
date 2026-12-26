import * as THREE from 'three';

// The Ruby Wyrm. All sections are cut in the same local frame, from the
// inside of the shoulder out. Forward is +Z, and the arm exits downwards.
export const view = [0.359, 0.21, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = 'The Ruby Wyrm | articulated dragon pauldron';
  const PI = Math.PI, TAU = 2*PI, { cos, sin, pow, abs, max, min } = Math;
  const clamp = x => max(0,min(1,x));
  const mix = (a,b,t) => a+(b-a)*t;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const vec = a => Array.isArray(a) ? V(...a) : a;
  const unit = a => vec(a).clone().normalize();
  const lerp = (a,b,t) => vec(a).clone().lerp(vec(b),t);
  const steps = n => Array.from({length:n+1},(_,i)=>i/n);
  const gradient = (...hex) => {
    const colors = hex.map(h=>new THREE.Color(h));
    return t => {
      let f=clamp(t)*(colors.length-1), i=min(colors.length-2,Math.floor(f));
      return colors[i].clone().lerp(colors[i+1],f-i);
    };
  };
  const ruby = gradient(0x210c21,0x530d25,0x94112a,0xd52129,0xff7845);
  const brass = gradient(0x492236,0x98502d,0xd8883c,0xffc565,0xffedac);
  const black = gradient(0x140e20,0x281932,0x473348,0x89615b);
  const hide = gradient(0x1c1020,0x3b1e29,0x6c3830,0xb1693a);
  const enamel = gradient(0x715056,0xe0aa6f,0xffebbc,0xfff6d8);
  const turquoise = gradient(0x004750,0x00a09a,0x09efd2,0x99fff0);
  const bins = [];
  function material(name,metalness,roughness,extra={}) {
    let mat = new THREE.MeshStandardMaterial({
      name, metalness, roughness, vertexColors:true, side:THREE.DoubleSide, ...extra
    });
    let bin = {mat, points:[], colors:[], indices:[], uv:[]};
    bins.push(bin);
    return bin;
  }
  const red = material('Coiled vermilion | burnished dragon scales',.36,.365);
  const gold = material('Honey gold | hammered and fire gilded edges',.73,.32);
  const iron = material('Black plum | heat blued steel',.57,.405);
  const leather = material('Oil rubbed oxhide | straps and inner lining',.06,.64);
  const ivory = material('Warm ivory | fang inlay',.1,.34);
  const horn = material('Smoky indigo | polished horn',.19,.37);
  const jade = material('Verdigris glass | carved cabochon',.38,.21,{flatShading:true});
  const fire = material('Wyrmfire | luminous aquamarine eyes',.19,.23,
    {emissive:0x00dca7,emissiveIntensity:.6});
  let mirror = false;
  function paired(fn) { mirror=true; fn(); mirror=false; }

  // Ruled patches with shared normals within each bevel. A patch can be
  // swept around a section, or mirrored about the dragon's sagittal plane.
  function patch(bin,us,vs,fn,reverse=false) {
    const n=us.length;
    for(let side=1;side>=(mirror?-1:1);side-=2) {
      let base=bin.points.length/3;
      for(let j=0;j<vs.length;j++) for(let i=0;i<n;i++) {
        let [p,c]=fn(us[i],vs[j],i,j);
        bin.points.push(p.x*side,p.y,p.z);
        bin.colors.push(c.r,c.g,c.b);
        bin.uv.push(us[i],vs[j]);
        if(i && j) {
          let d=base+j*n+i, a=d-n-1,b=a+1,h=d-1;
          if(reverse !== (side<0)) bin.indices.push(a,h,b,b,h,d);
          else bin.indices.push(a,b,h,b,d,h);
        }
      }
    }
  }
  const spline = raw=>new THREE.CatmullRomCurve3(raw.map(vec));
  function frames(path,ts,first) {
    let normal=unit(first),result=[];
    for(let t of ts) {
      const axis=path.getTangent(t).normalize();
      if(abs(axis.dot(normal))>.999) normal=V(0,0,1);
      normal = normal.clone().addScaledVector(axis,-axis.dot(normal)).normalize();
      result.push([path.getPoint(t), normal, axis.clone().cross(normal)]);
    }
    return result;
  }
  function sweep(mat,path,ts,rad,shade,segments=10,first=[0,1,0],flatten=1) {
    if(Array.isArray(path)) path=spline(path);
    if(typeof ts==='number') ts=steps(ts);
    const rings=frames(path,ts,first);
    patch(mat,steps(segments),ts,(u,t,i,j)=>{
      let [p,n,b]=rings[j],a=u*TAU,r=typeof rad==='function'?rad(t,a,j):rad;
      return [p.clone().addScaledVector(n,r*cos(a)*flatten).addScaledVector(b,r*sin(a)),
        shade(t,a,j)];
    });
  }
  function stud(origin,axis,r,mat=gold,palette=brass) {
    const a=unit(axis), n=unit(a.clone().cross(abs(a.y)>.94 ? V(1,0,0):V(0,1,0)));
    const b=a.clone().cross(n);
    patch(mat,steps(10),[0,.18,.48,.76,1],(u,t,i,j)=>{
      const w=r*[.93,1,.92,.74,.006][j];
      return [origin.clone().addScaledVector(a,r*(t*.63-.105))
        .addScaledVector(n,w*cos(u*TAU)).addScaledVector(b,w*sin(u*TAU)),palette([.2,.39,.8,.72,.59][j])];
    });
  }
  const roll = (points,r,mat=gold,palette=brass,n=18) =>
    sweep(mat,points,n,r,(t,a)=>palette(.55+.21*cos(a)+.075*sin(PI*t)),8);

  // Nested cuirass and a padded, open underside. The short back leaves
  // clearance at the collar. Plates flare and overlap toward the arm.
  function shell(a,t,relief=0) {
    const depth=.94+1.38*pow((1+cos(a))*.5,1.22);
    const swell=sin(PI*.5*clamp(t/.43));
    const x=.976+.341*swell-.215*t+.075*sin(PI*t);
    const z=.823+.19*swell-.172*t+.03*sin(PI*t);
    return V((x+relief)*sin(a),.55-t*depth,(z+relief)*cos(a)+.15*t);
  }
  function hem(a){return .857+.038*pow(abs(cos(4*a)),2);}
  patch(leather,steps(96),steps(18),(u,v)=>{
    const a=u*TAU;
    return [shell(a,v*hem(a),-.065),hide(.31+.09*sin(8*a)+.14*v)];
  },true);
  patch(iron,steps(96),steps(18),(u,v)=>{
    const a=u*TAU;
    return [shell(a,v*hem(a),.008),black(.34+.24*v)];
  },true);
  patch(leather,steps(96),[0,.14,.37,.52,.68,.88,1],(u,v)=>{
    const a=u*TAU,p=shell(a,hem(a),.011-.077*v);
    p.y-=.036*sin(PI*v);
    return [p,hide(.55+.18*sin(PI*v))];
  });
  function dome(rings,mat,palette) {
    patch(mat,steps(72),steps(rings.length-1),(u,v,i,j)=>{
      const [y,x,z,c]=rings[j],a=u*TAU;
      return [V(x*sin(a),y,z*cos(a)),palette(c+.034*cos(8*a))];
    },true);
  }
  dome([[.964,.002,.002,.38],[.91,.49,.41,.46],[.77,.83,.69,.34],
    [.56,.989,.837,.62],[.42,1.05,.908,.47]],iron,black);
  // Elliptical arm band, with a separate folded edge on either side.
  const cuff=(a,t,d=0)=>V((.857+d)*sin(a),-.815-.187*cos(a)+t*.355,(.721+d)*cos(a)+.144);
  patch(leather,steps(64),[0,.14,.2,.3,.7,.8,.86,1],(u,t,i,j)=>
    [cuff(u*TAU,t-.5,[.01,.027,.02,.031,.031,.02,.027,.01][j]),hide([.29,.81,.42,.69,.59,.32,.8,.27][j])]);
  patch(leather,steps(64),[0,.1,.9,1],(u,t,i,j)=>
    [cuff(u*TAU,t-.5,[.01,-.054,-.054,.01][j]),hide(.4)],true);
  const buckle=[[-.251,.205],[-.3,.163],[-.30,-.16],[-.254,-.2],[.254,-.2],[.30,-.16],[.3,.163],[.251,.205],[-.251,.205]];
  roll(buckle.map(([x,y])=>[x,y-.63,-.66+x*x*.52]),.042,gold,brass,40);
  roll([[-.31,-.63,-.627],[-.20,-.63,-.676],[.01,-.63,-.688]],.026);
  stud(V(.01,-.63,-.62),[0,0,-1],.054,iron,black);
  for(const e of [-1,1]) {
    for(let k=0;k<11;k++) {
      const a=PI+e*(.47+.114*k);
      const p=cuff(a,0,.03);
      if(k%4===0)stud(p,[sin(a),0,cos(a)],.04,k===0?gold:iron,k===0?brass:black);
    }
  }
  paired(()=>{
    for(const a of [PI-.826,1.12]) {
      const anchor = (s,v,offset)=>{
        const end=cuff(a+.133*s,-.276+.204*s*s,.076+offset);
        const base=shell(a+.108*s,.5,-.06+offset);
        return lerp(base,end,v).addScaledVector(V(sin(a),0,cos(a)),-.043*sin(PI*v));
      };
      patch(leather,[0,.08,.16,.5,.84,.92,1],steps(9),(u,v,i)=>
        [anchor(2*u-1,v,[-.04,-.006,0,.007,0,-.006,-.04][i]),hide([.2,.71,.45,.6,.43,.72,.27][i])]);
      patch(leather,steps(6),steps(8),(u,v)=>[anchor(2*u-1,v,-.04),hide(.37)],true);
      patch(leather,steps(6),[0,1],(u,v)=>[anchor(2*u-1,1,-.04*v),hide(.45)]);
      stud(anchor(0,.869,.01),[sin(a),0,cos(a)],.063);
    }
  });

  // Convex kite-shaped overlapping lames, each with a full metal return,
  // a rolled rim, a recessed channel and a separately chased enamel field.
  const tileU=[0,.023,.062,.116,.255,.423,.5,.577,.745,.884,.938,.977,1];
  const tileV=[0,.051,.162,.43,.7,.84,.923,.965,1];
  function tile(row,k) {
    const c=TAU*(k+(row===1?.5:0))/8;
    const offset=.026*cos(17.37*k+row*1.83);
    function point(s,t,extra=0) {
      const a=c+.393*s*(.987-.068*pow(t,4));
      const tip=[.455,.732,1][row]-.164*pow(abs(s),1.32);
      const h=mix([-.025,.189,.467][row],tip,t);
      let rise=.045+[.315,.245,.181][row]*t+.048*sin(PI*t);
      rise+=.076*pow(1-abs(s),2)*sin(PI*.79*t)+extra;
      return shell(a,h,rise);
    }
    const gilt=row!==1;
    const rim = gilt ? brass : ruby;
    const trim = gilt ? gold : red;
    patch(trim,tileU,tileV,(u,v)=>{
      const d=min(min(u,1-u)*1.6,v,1-v);
      return [point(2*u-1,v,.034*clamp(d*25)),rim(.145+.491*clamp(d*25)+.091*v-.063*abs(2*u-1))];
    },true);
    // Turn back the edge under each scale.
    for(let edge=0;edge<4;edge++) {
      patch(edge===0?iron:trim,edge<2?tileU:tileV,[0,.15,.68,1],(u,v)=>{
        const s=edge<2?2*u-1:edge===2?-1:1, t=edge<2?edge:u;
        return [point(s,t,-v*(.043+.067*t)),(edge===0?black:rim)(.05+.292*pow(1-v,2))];
      },edge===0||edge===3);
    }
    patch(iron,tileU,[0,.5,1],(u,v)=>[point(2*u-1,v,-.043-.067*v),black(.28)]);
    patch(red,tileU,tileV,(u,v)=>{
      const s=2*u-1,t=.038+v*(gilt?.891:.918);
      const d=min(min(u,1-u)*1.55,(1-v),v);
      const ridge=pow(1-abs(s),3);
      const c=.081+.184*clamp(d*30)+.41*v*v+.092*ridge+.04*sin(3*s+4*v)+offset;
      const depth=.03+.05*clamp(d*25)+.027*ridge;
      return [point(s*(gilt?.913:.938),t,depth),ruby(c+.14*max(0,1-abs(d-.04)*23))];
    },true);
    // A hand chased inset runs around the lower edge of each scale.
    function field(s,v,lift) {
      const d=min((1-abs(s))*.775,1-v,v);
      const depth=.03+.05*clamp(d*25)+.027*pow(1-abs(s),3);
      return point(s*(gilt?.913:.938),.038+v*(gilt?.891:.918),depth+lift);
    }
    patch(red,tileU,[0,.28,.46,.72,1],(u,v,i,j)=>{
      const s=2*u-1;
      return [field(s*.93,.829-.186*pow(abs(s),4)+.076*v,[-.005,.007,.005,.009,-.005][j]),
        ruby([.561,.781,.289,.394,.775][j]-.092*abs(s))];
    },true);
    if(row===2) {
      // The engraved flukes narrow to a lance at the bottom of the shell.
      patch(gold,[0,.13,.5,.87,1],[0,.14,.392,.656,.91,1],(u,v,i)=>{
        const s=(u*2-1)*(.004+.139*min(v/.392,(1-v)/.608));
        return [field(s,.375+.432*v,.005+.039*(1-abs(2*u-1))*sin(PI*v)),brass([.214,.761,.884,.521,.19][i])];
      },true);
      for(const side of [1,-1])patch(gold,[0,.18,.5,.82,1],steps(10),(u,v,i)=>{
        const width=(u-.5)*(.004+.092*sin(PI*v));
        const s=side*(.422*pow(1-v,.824)+.119+.937*width);
        return [field(s,.558+.185*v+width*.787,.004+.016*sin(PI*u)*sin(PI*v)),
          brass([.29,.68,.89,.58,.33][i])];
      });
    } else if(row===1) {
      let p=field(0,.675,.004);
      stud(p,[sin(c),-.39,cos(c)],.054);
    }
  }
  for(let row=2;row>=0;row--) for(let k=0;k<8;k++)tile(row,k);

  // Domed mantle bridging the gaps between the upper lames.
  const domeRings=[
    [1.083,.008,.008,.34],[1.045,.466,.423,.42],
    [.938,.852,.724,.61],[.76,1.146,.971,.57],
    [.625,1.302,1.082,.5],[.532,1.394,1.159,.58],
    [.501,1.422,1.183,.83],[.461,1.436,1.192,.32],
    [.432,1.463,1.213,.27],[.394,1.51,1.247,.78],
    [.335,1.535,1.26,.66],[.308,1.52,1.251,.31],
    [.31,1.416,1.154,.18],[.478,1.216,1.023,.2]];
  function mantle(u,v,i,j) {
    const [y,rx,rz,l]=domeRings[j];
    const a=u*TAU,k=clamp(j/6);
    const d=(.04*cos(8*a)+.044*pow(abs(cos(4*a)),6))*k;
    const drop=(.045*cos(8*a)-.117*cos(2*a)+.045*cos(a))*k;
    return [V((rx+d)*sin(a),y-drop,(rz+d)*cos(a)),
      (j<8?ruby:brass)(l+.046*cos(8*a)*k)];
  }
  patch(red,steps(96),steps(8),mantle,true);
  patch(gold,steps(96),steps(5),(u,v,i,j)=>mantle(u,v,i,j+8),true);
  for(let k=1;k<=7;k++) {
    const a=(k+.5)/8;
    const p=mantle(a,0,0,5)[0];
    stud(p,[sin(TAU*a),.56,cos(TAU*a)],.056);
  }
  // Recessed foliate inlay echoing the sweep of the brows on the reverse.
  paired(()=>{
    for(let k=0;k<2;k++) {
      patch(gold,[0,.14,.53,.91,1],steps(22),(u,v,i)=>{
        const a=PI-(.085+k*.546+.847*v),uv=a/TAU;
        const n=unit([sin(a),.846,cos(a)]);
        const ring=4.98-.58*k-2.071*pow(v,1.45)+(u-.5)*(.03+.675*sin(PI*v));
        const j=Math.floor(ring);
        const p=lerp(mantle(uv,0,0,j)[0],mantle(uv,0,0,j+1)[0],ring-j);
        return [p.addScaledVector(n,[.002,.018,.028,.013,.001][i]),
          brass([.21,.75,.872,.459,.25][i]-.153*v)];
      });
    }
  });

  // Sculptural plates are lofted between two independent edge curves.
  // The chamfer, crease, and inner return follow the local width to a point.
  function blade(A,B,normal,height,style='gold',n=15) {
    const sideA=spline(A),sideB=spline(B),axis=unit(normal);
    const section=(u,v,d)=>{
      let a=sideA.getPoint(v),b=sideB.getPoint(v);
      const h=height*min(1,a.distanceTo(b)/.25);
      return lerp(a,b,u).addScaledVector(axis,h*d);
    };
    const outer=style==='red'?red:gold,paint=style==='red'?ruby:brass;
    const us=[0,.053,.145,.42,.56,.85,.945,1],vs=steps(n);
    const frontDepth=[.02,.24,.41,.667,.668,.41,.24,.02],backDepth=u=>-.52-.32*sin(u*PI);
    patch(outer,us,vs,(u,v,i)=>{
      return [section(u,v,frontDepth[i]),paint([.32,.85,.65,.94,.71,.63,.86,.32][i]-.105*(1-v))];
    });
    for(const e of [0,1]) patch(outer,[0,.32,1],vs,(u,v)=>
      [section(e,v,.02-u*.54),paint(.43-.257*u)],e===1);
    patch(outer,us,vs,(u,v,i)=>[section(u,v,backDepth(u)),
      paint([.43,.74,.32,.21,.45,.19,.64,.38][i]+.05*v)],true);
    for(const end of [0,1])patch(outer,us,[0,.5,1],(u,v,i)=>
      [section(u,end,mix(backDepth(u),frontDepth[i],v)),paint(.373+.214*end+.125*v)],end===1);
    if(style!=='solid') patch(red,[0,.06,.37,.48,.58,.9,1],vs,(u,v,i)=>{
      const d=[.345,.58,.864,1,.924,.601,.345][i];
      return [section(.13+.74*u,.024+.931*v,d-min(.5,.5*pow(2*v-1,10))),
        ruby([.21,.671,.57,.77,.59,.43,.22][i]+.128*v-.084*sin(v*PI))];
    });
  }

  // Cross sections run along the bridge of the nose. A separate blue-steel
  // bite line keeps both jaws readable behind the carved ivory fangs.
  const skull=[
    [-.548,.2,.87,.56],[-.41,.46,1.027,.5],[-.26,.621,1.151,.43],
    [0,.769,1.277,.35],[.265,.87,1.343,.251],[.554,.883,1.31,.248],
    [.765,.805,1.225,.261],[.978,.624,1.092,.263],[1.112,.49,.97,.25],
    [1.26,.387,.856,.229],[1.417,.369,.748,.203],[1.566,.427,.699,.184],
    [1.68,.461,.656,.175],[1.773,.434,.61,.179],[1.855,.343,.549,.198],
    [1.884,.296,.498,.223],[1.893,.007,.354,.351]];
  const profile=[[0,1],[.404,.969],[.694,.903],[.887,.788],[.985,.639],[1,.49],
    [.957,.29],[.926,.158],[.91,.111],[.85,.052],[.633,.012],[0,0]];
  function muzzle(parts,mat,palette,shade) {
    const p=profile.length-1;
    patch(mat,steps(2*p),steps(parts.length-1),(u,v,i,j)=>{
      let [z,w,top,bottom]=parts[j],s=i<=p?i:2*p-i;
      let [x,y]=profile[s];
      return [V(x*w*(i<=p?1:-1),mix(bottom,top,y),z),
        palette(shade(s,j,x,y,v))];
    },true);
  }
  muzzle(skull,red,ruby,(s,j,x,y,t)=>.192+.428*y+.084*t+.112*cos(6*t+x)*y+(s===8?.118:0));
  muzzle([[.984,.467,.474,.151],[1.124,.438,.369,.111],[1.32,.353,.261,.054],
    [1.5,.372,.213,.027],[1.698,.39,.223,.041],[1.809,.319,.233,.048],
    [1.839,.261,.21,.078],[1.846,.002,.141,.14]],iron,black,(s,j,x,y)=>.08+.12*y);
  muzzle([[.957,.499,.312,.081],[1.174,.431,.172,.016],[1.355,.39,.124,-.045],
    [1.568,.391,.099,-.091],[1.674,.367,.101,-.076],[1.767,.31,.108,-.026],
    [1.805,.22,.095,.015],[1.81,.002,.056,.05]],red,ruby,
    (s,j,x,y)=>.257+.258*y+(s===4?.11:0));
  function widthAt(z,y) {
    let j=1;
    while(j<skull.length-1 && z>skull[j][0])j++;
    let a=skull[j-1],b=skull[j],t=clamp((z-a[0])/(b[0]-a[0]));
    const top=mix(a[2],b[2],t),low=mix(a[3],b[3],t),h=clamp((y-low)/(top-low));
    let i=1;
    while(i<profile.length-1 && h<profile[i][1])i++;
    let [w1,h1]=profile[i-1],[w2,h2]=profile[i];
    return mix(a[1],b[1],t)*mix(w1,w2,(h1-h)/(h1-h2));
  }
  // Chased lip plates and teeth
  paired(()=>{
    roll([[.511,.337,1.083],[.388,.288,1.289],[.365,.256,1.437],[.443,.237,1.633],
      [.436,.243,1.773],[.316,.25,1.856],[.174,.272,1.892],[0,.251,1.897]],.035);
    roll([[.48,.219,1.063],[.374,.099,1.34],[.374,.053,1.546],[.32,.068,1.718],
      [.211,.076,1.8],[0,.076,1.818]],.024,gold,brass);
    function tooth(p,r,h) {
      let [x,y,z]=p;
      sweep(ivory,[[x,y,z],[x+.024,y-.33*h,z+.016],[x+.019,y-.698*h,z+.037],
        [x-.046,y-h,z+.012]],10,
        t=>r*(.014+pow(1-t,.74)),(t,a)=>enamel(.315+.461*t+.15*cos(a)),10,[1,0,0],.83);
    }
    tooth([.377,.254,1.66],.104,.418);
    tooth([.353,.241,1.458],.053,.189);
    tooth([.363,.252,1.321],.042,.133);
    for(let i=0;i<2;i++) {
      let x=.067+.145*i,z=1.879-.012*i;
      sweep(ivory,[[x,.258,z],[x-.005,.203,z+.005],[x-.012,.147-.031*i,z-.023]],7,
        t=>.073*pow(1.006-t,.73),(t,a)=>enamel(.362+.46*t+.106*cos(a)),9,[1,0,0]);
    }
  });

  // A deep socket follows the curvature of the cheek. The iris and the
  // vertical pupil sit on independent almond-shaped convex surfaces.
  function lid(u,v) {
    let z=1.272-.592*u;
    const arch=pow(max(.001,sin(PI*u)),.76);
    let y=.606+.32*u+(.066-.223*v)*arch;
    return V(widthAt(z,y),y,z);
  }
  paired(()=>{
    function eye(u,v,d) {
      let p=lid(u,v);
      p.x+=.013+.056*sin(PI*u)+d;
      p.z+=d*.45;
      return p;
    }
    patch(iron,steps(22),steps(7),(u,v)=>{
      const p=eye(u,v,0);
      p.y+=sin(PI*u)*(.055-.126*v);
      return [p,black(.048+.23*v)];
    },true);
    const iris=(u,v)=>eye(.08+.828*u,.086+.741*v,.013+.043*sin(PI*u)*sin(PI*v));
    patch(fire,steps(18),steps(7),(u,v)=>[iris(u,v),turquoise(.382+.32*sin(PI*u)+.234*v)]);
    patch(iron,[0,.5,1],steps(6),(u,v)=>{
      const p=iris(.42+(u-.5)*(.016+.087*sin(PI*v)),.03+.87*v);
      p.x+=.012;
      return [p,black(.016)];
    });
    const glint=iris(.5,.28);
    stud(glint,[.8,0,.5],.017,ivory,enamel);

    // Temple and cheek swept backwards like the vanes of a fish.
    blade([[.32,.373,1.468],[.596,.567,1.071],[.841,.685,.819],
      [1.004,.84,.544],[1.157,.949,.167],[1.408,1.042,-.347]],
      [[.314,.31,1.463],[.527,.312,1.063],[.84,.379,.763],
      [1.117,.516,.426],[1.305,.695,.052],[1.421,1.033,-.359]],
      [.91,.06,.42],.154);
    blade([[.558,.323,1.051],[.86,.428,.748],[1.11,.549,.457],
      [1.347,.697,.123],[1.558,.809,-.257]],
      [[.492,.149,1.013],[.82,.119,.815],[1.133,.184,.564],
      [1.42,.471,.104],[1.565,.797,-.264]],
      [.8,.12,.57],.135,'red');
    // Bright lower brow crest, sweeping to a temple prong.
    blade([[.195,.78,1.345],[.33,1.026,1.102],[.456,1.195,.877],
      [.727,1.312,.585],[.97,1.352,.252],[1.188,1.374,-.071]],
      [[.27,.681,1.308],[.566,.777,1.102],[.789,.898,.901],
      [.958,1.004,.655],[1.081,1.122,.329],[1.201,1.366,-.076]],
      [.58,.634,.54],.14);
    roll([[.251,.64,1.233],[.406,.685,1.224],[.544,.775,1.117],[.752,.874,.931],
      [.912,.962,.751],[1.015,1.032,.532]],t=>.042*clamp(6*t)*clamp(7*(1-t))+.001,gold,brass);
  });

  // Flared nostrils sunk into the end of the snout.
  paired(()=>{
    const p=V(.253,.528,1.818),axis=unit([.48,.613,.69]);
    const w=unit(axis.clone().cross(V(.782,.81,-.742))),h=w.clone().cross(axis);
    const oval = (u,r,d)=>{
      const a=u*TAU;
      return p.clone().addScaledVector(w,.098*r*cos(a)*(1-.26*sin(a)))
        .addScaledVector(h,.159*r*sin(a)).addScaledVector(axis,d);
    };
    patch(red,steps(16),[0,.3,.45,.65,.79,1],(u,v,i,j)=>
      [oval(u,[1.32,1.19,1,.876,.696,.601][j],[-.104,.016,.045,.061,.063,.043][j]),
        ruby([.147,.427,.64,.87,.573,.21][j])]);
    patch(iron,steps(16),[0,.33,.83,1],(u,v,i,j)=>
      [oval(u,.655*(1-v),.05-.03*v),black(.08+.165*(1-v))]);
    blade([[.036,.762,1.507],[.127,.82,1.407],[.262,.886,1.258],[.336,.987,1.119]],
      [[.035,.702,1.512],[.218,.703,1.413],[.301,.712,1.261],[.347,.977,1.11]],
      [.7,.635,.35],.066,'red',8);
  });
  // Crown guard and the dorsal crest.
  const keel=[
    [.012,.677,1.621],[.109,.73,1.503],[.169,.846,1.306],[.244,1.02,1.112],
    [.329,1.166,.948],[.385,1.304,.697],[.402,1.397,.493],[.336,1.464,.152],
    [.2,1.539,-.126],[.011,1.659,-.438]];
  const keelEdge = (s,m=0)=>keel.map(([w,y,z])=>[s*w,y-.28*w+m,z]);
  blade(keelEdge(-1),keelEdge(1),[0,.885,.465],.249,'gold',29);
  const gemPos=V(0,1.218,1.158);
  const gemNormal=unit([0,.72,.695]),gemHeight=V(0,gemNormal.z,-gemNormal.y);
  const jewelOutline=[[0,1],[.808,.271],[1,-.104],[0,-1],[-1,-.104],[-.808,.271],[0,1]];
  const jewel=(i,r,d)=>{
    let [x,y]=jewelOutline[i];
    return gemPos.clone().addScaledVector(V(1,0,0),x*.182*r)
      .addScaledVector(gemHeight,y*.298*r).addScaledVector(gemNormal,d);
  };
  patch(gold,steps(6),steps(4),(u,v,i,j)=>
    [jewel(i,[1.17,1.137,1.035,.821,.77][j],[-.148,.021,.054,.054,.018][j]),brass([.14,.525,.92,.676,.178][j])]);
  patch(jade,steps(6),steps(3),(u,v,i,j)=>
    [jewel(i,[.785,.731,.392,.007][j],[.027,.066,.104,.129][j]),
      turquoise([.15,.61,.832,.532][j]+.12*cos(i*TAU/6))]);
  // Secondary crest plates returning down the back of the shoulder.
  for(let k=0;k<2;k++) {
    let y=1.301-k*.23,z=-.143-k*.361,w=.305-k*.065;
    const fin = s=>[[s*.18,y-.15,z+.265],[s*w,y-.04,z],[s*w*.71,y-.006,z-.36],[s*.004,y+.088,z-.717]];
    blade(fin(-1),fin(1),[0,.934,-.36],.166,'gold',13);
  }

  // Paired crescent horns. Each socket is turned in several steps, then
  // swaged to the irregular flutes of the dark horn.
  paired(()=>{
    const path=spline([[.523,1.021,.372],[.706,1.26,.285],[.957,1.444,.123],
      [1.151,1.563,-.083],[1.259,1.657,-.316],[1.269,1.739,-.529],
      [1.198,1.877,-.721],[1.108,2.106,-.878]]);
    const radius=t=>.005+.308*pow(1-t,.876);
    const hornColor=gradient(0x140e22,0x211831,0x412845,0x815b64,0xe8ad75);
    sweep(horn,path,49,(t,a)=>radius(t)*(1+.031*cos(7*a)+.022*cos(22*PI*t)),
      (t,a)=>hornColor(.258+.283*t+.221*pow(t,4)+.093*sin(3*a+t*5)+.076*cos(7*a)+.046*cos(22*PI*t)),21,[0,0,1]);
    const collar=(t,w,height,mat,palette)=>{
      const u=[0,.08,.17,.243,.747,.84,.93,1].map(s=>t+s*w);
      sweep(mat,path,u,(v,a,j)=>radius(v)+height*[-.071,.61,.954,.868,.77,1,.701,-.083][j],
        (v,a,j)=>palette([.22,.63,.92,.57,.42,.813,.614,.26][j]+.064*cos(a*3)),18,[0,0,1]);
    };
    collar(.036,.205,.083,gold,brass);
    collar(.094,.084,.093,red,ruby);
    collar(.241,.053,.038,iron,black);
    collar(.289,.029,.049,gold,brass);
    collar(.711,.038,.024,gold,brass);
    sweep(gold,path,steps(13).map(t=>.844+.156*t),
      (t,a)=>radius(t)*1.129+.002,(t,a)=>brass(.48+.106*cos(3*a)+1.93*(t-.844)),14,[0,0,1]);
    const centre=path.getPoint(.143);
    for(let j=0;j<8;j++) {
      const [,n,b]=frames(path,[.143],[0,0,1])[0];
      const a=j*PI/4,axis=n.clone().multiplyScalar(cos(a)).addScaledVector(b,sin(a));
      stud(centre.clone().addScaledVector(axis,.347),axis,.037);
    }
  });

  for(const bin of bins) {
    if(!bin.indices.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(bin.points,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(bin.colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(bin.uv,2));
    g.setIndex(bin.indices);
    // Ease the snout to a long downward point without disturbing its inlays.
    const pos=g.getAttribute('position');
    for(let i=0;i<pos.count;i++) {
      const t=clamp((pos.getZ(i)-1.19)/.718)*clamp((pos.getY(i)+.408)*4);
      const x=pos.getX(i),z=pos.getZ(i);
      pos.setXYZ(i,x*(1-.103*t),pos.getY(i)-.102*t*t,z+.19*t*t);
    }
    g.computeVertexNormals();
    g.scale(.139,.139,.139);
    const mesh=new THREE.Mesh(g,bin.mat);
    mesh.name=bin.mat.name;
    group.add(mesh);
  }
  return group;
}
