import * as THREE from 'three';

// Dawnblade. The guard is the local origin and the cutting edges run along Y.
export const view = [0.295, 0.19, 1];

export function createProp() {
  const sword = new THREE.Group();
  sword.name = 'Dawnblade';
  const { sin, cos, PI, abs, pow } = Math;
  const TAU = 2 * PI, sides = [-1, 1];
  const blend = (a, b, t) => a + (b - a) * t;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ramp = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const curve = ([a,b,c,d], t) => {
    const u = 1 - t;
    return a*u*u*u + 3*b*u*u*t + 3*c*u*t*t + d*t*t*t;
  };

  // Strips share vertices along the length of a flute, but keep a hard normal
  // across a chased line. Batch by metal finish, including all the little inlays.
  const batches = [];
  function finish(name, color, metalness, roughness, glow = 0) {
    const material = new THREE.MeshStandardMaterial({
      name, color, metalness, roughness, vertexColors:true, emissive:glow
    });
    const batch = {material, p:[], c:[], uv:[], indices:[]};
    batches.push(batch);
    return batch;
  }
  const cut      = finish('Honed moonsteel cutting edge', 0xd0e3f6, .74, .22);
  const steel    = finish('Glacial steel edge bevel', 0x94b7d3, .65, .30);
  const pearl    = finish('Fluted ivory steel', 0xfff4dc, .42, .29);
  const light    = finish('Burnished ivory ridge', 0xfffcea, .52, .23);
  const valley   = finish('Blue steel in the flutes', 0x7794af, .60, .32);
  const indigo   = finish('Midnight peacock enamel', 0x124360, .41, .24);
  const blue     = finish('Blue black tempered steel', 0x162539, .53, .30);
  const umber    = finish('Burnt bronze recesses', 0x76341c, .58, .39);
  const ochre    = finish('Antique gold patina', 0xc77528, .68, .32);
  const gold     = finish('Honey gold', 0xffb942, .66, .27);
  const glint    = finish('Pale electrum chamfer', 0xffde83, .70, .21);
  const amber    = finish('Sunrise amber', 0xffffff, .16, .19, 0x741800);
  const heart    = finish('Light within the amber', 0xffffff, .09, .24, 0xb23b02);
  const leather  = finish('Petrol blue ray leather', 0x1c4c62, .10, .60);
  const binding  = finish('Rolled leather selvage', 0x336883, .17, .46);

  function vert(b, p, u, v) {
    const i = b.p.length / 3;
    b.p.push(p[0],p[1],p[2]);
    const k = p[3] ?? 1;
    if (typeof k === 'number') b.c.push(k,k,k);
    else b.c.push(k[0],k[1],k[2]);
    b.uv.push(u,v);
    return i;
  }
  function triangle(b,a,c,d,reverse) {
    if (reverse) b.indices.push(a,d,c);
    else b.indices.push(a,c,d);
  }
  function facet(b, a,c,d, reverse = false) {
    triangle(b,vert(b,a,0,0),vert(b,c,1,0),vert(b,d,.5,1),reverse);
  }
  function strip(b, pair, reverse = false) {
    const start=b.p.length/3;
    for (let i=0;i<pair.length;i++) {
      const v = i / (pair.length - 1);
      if(i && i===pair.length-1 && pair[i].every((p,j)=>
        abs(p[0]-pair[0][j][0])+abs(p[1]-pair[0][j][1])+abs(p[2]-pair[0][j][2])<1e-8
      )) {
        const a=b.p.length/3;
        triangle(b,a-2,a-1,start,reverse);
        triangle(b,start,a-1,start+1,reverse);
        break;
      }
      const a = vert(b,pair[i][0],0,v);
      vert(b,pair[i][1],1,v);
      if (i) {
        triangle(b,a-2,a-1,a,reverse);
        triangle(b,a,a-1,a+1,reverse);
      }
    }
  }
  function sections(rows, materials, reverse = false) {
    for (let j=0;j<materials.length;j++) {
      strip(materials[j],rows.map(r => [r[j],r[j+1]]),reverse);
    }
  }
  // A little reflected sky and warm ground painted into the cold steel.
  function sheen(y, x) {
    const t = 9.7*y + 18*x;
    const band = y + .67*x;
    const sky = (c,w) => Math.exp(-(((band-c)/w)**2));
    return .88 + .10*cos(t) + .055*sin(2.9*t) + .33*sky(.47,.07) -
      .24*sky(.645,.09) + .31*sky(.732,.03) + .20*sky(1.12,.065) -
      .16*sky(1.21,.055) + .25*sky(1.295,.04);
  }

  // From the double ricasso to the reinforced leaf point. Each station gives
  // width, remaining blade thickness and width of the central channel.
  const stations = [
    [.010,.094,1,.18],[.092,.124,1,.18],[.144,.132,1,.18],
    [.174,.134,.99,.18],[.202,.120,.98,.176],[.224,.116,.98,.17],
    [.255,.119,.975,.168],[.304,.126,.97,.166],[.370,.119,.96,.162],
    [.525,.111,.94,.157],[.865,.099,.89,.150],[1.035,.092,.85,.146],
    [1.120,.089,.82,.14],[1.183,.086,.797,.117],
    [1.226,.084,.78,.069],[1.255,.083,.766,.006],
    [1.282,.081,.733,.002],[1.324,.073,.682,.002],
    [1.389,.054,.536,.002],[1.477,.023,.254,.002],
    [1.531,.00012,.0015,.002]
  ];
  function station(y) {
    let i = 1;
    while(i < stations.length-1 && stations[i][0] < y) i++;
    const a = stations[i-1], b = stations[i];
    const u = clamp((y-a[0])/(b[0]-a[0]));
    return a.map((x,j) => blend(x,b[j],u));
  }
  const steelSurface = (f,g) => [
    [0,.0265,.87],[f*.67,.0268,1.22],[f*.8,.0270,.60],
    [f*.87,.0282,.86],[f,.0291,1.12],[f+.026,.0312,.91],
    [f+.066,.0333,1.14],[.274,.0329,1.04],[.335,.0302,1.01],
    [.430,.0262,.93],[.505,.0241,.74],[.560,.0240,.58],
    [.611,.0257,.98],[.656,.0280,1.11],[.692,.0284,1.10],
    [.711,.0273,.72],[.733,.0259,1.02],[.945-.08*(1-g),.0057,1.09],
    [.975-.05*(1-g),.0032,1.17],[1,0,.97]
  ];
  function steelHeight(x,y) {
    const [,w,h,f]=station(y), u=abs(x)/w;
    const slice=steelSurface(f,1-ramp(1.18,1.45,y));
    for(let j=1;j<slice.length;j++) {
      const [t,z]=slice[j], [prev,z0]=slice[j-1];
      if(u<=t) return h*blend(z0,z,(u-prev)/(t-prev));
    }
    return 0;
  }
  const levels = [stations[0][0]];
  for (let i=1;i<stations.length;i++) {
    const a = levels[levels.length-1], b = stations[i][0];
    const n = Math.ceil((b-a)/.010);
    for(let j=1;j<=n;j++) levels.push(blend(a,b,j/n));
  }
  for (const sx of sides) for (const sz of sides) {
    const rows = levels.map(y=>{
      const [,w,h,f] = station(y);
      const g = 1 - ramp(1.18,1.45,y);
      return steelSurface(f,g).map(([a,z,k])=>{
        const x = a*w*sx;
        const s=k*sheen(y,x);
        const cool=ramp(.32,.57,a)*ramp(.628,.57,a);
        return [x,y,z*h*sz,[s*(1-.12*cool),s*(1+.025*cool),s*(1+.16*cool)]];
      });
    });
    sections(rows,[indigo,blue,ochre,glint,valley,light,light,
      pearl,pearl,pearl,pearl,pearl,light,light,valley,cut,steel,cut,cut],sx*sz<0);
  }

  // Sculpt a quillon from two cubic silhouettes. The sections roll right
  // around the edges, meeting at the centre plane, and die away into a tip.
  function plume(startX,startY,endX,endY,kind) {
    const main = kind === 0, upper = kind === 1;
    const n=38;
    for(const sx of sides) for(const sz of sides) {
      const rows=[];
      for(let i=0;i<=n;i++) {
        const t=i/n*.9998;
        const ax=curve(startX,t),ay=curve(startY,t);
        const bx=curve(endX,t),by=curve(endY,t);
        const h=(1-pow(t,2.85))**.69;
        const thick = (main?.042:upper?.031:.028)*h;
        const k=.92+.16*cos(11*t+sx*.6)+.06*sin(23*t);
        const p = (f,z,s) => [
          sx*blend(ax,bx,f),blend(ay,by,f),sz*thick*z,
          k*s*(.73+.27*ramp(.06,.42,t))
        ];
        if(main) {
          const span = .215 * (.025 + .975*ramp(.01,.40,t)*ramp(.963,.64,t));
          const m=.414+.045*cos(t*PI);
          rows.push([
            p(0,0,.75),p(.037,.40,.76),p(.096,.74,1.12),p(.148,.82,1.11),
            p(m-span-.023,.76,.72),p(m-span,.62,.72),
            p(m-span*.91,.73,.91),p(m-span*.76,.82,1.15),
            p(m,.99,1.04),p(m+span*.83,.77,.89),p(m+span,.68,.61),
            p(m+span+.026,.71,.56),p(.690,.83,.87),p(.728,.96,1.09),
            p(.789,.98,1.15),p(.888,.75,1.01),p(.966,.35,.88),p(1,0,.56)
          ]);
        } else if(upper) {
          rows.push([
            p(0,0,.70),p(.053,.35,.92),p(.147,.63,1.17),p(.31,.93,1.09),
            p(.37,1.02,1.23),p(.45,.87,1.00),p(.68,.57,.79),
            p(.725,.57,.71),p(.78,.70,1.12),p(.82,.71,1.14),
            p(.96,.25,.84),p(1,0,.52)
          ]);
        } else {
          rows.push([
            p(0,0,.72),p(.102,.53,.69),p(.206,.68,1.05),p(.31,.58,.62),
            p(.545,1.05,1.10),p(.638,1.08,1.22),p(.89,.46,.97),p(1,0,.71)
          ]);
        }
      }
      const mats = main ? [
        ochre,gold,glint,gold,umber,blue,glint,light,pearl,steel,blue,
        ochre,gold,glint,gold,ochre,umber
      ] : upper ? [
        ochre,glint,gold,glint,gold,ochre,umber,gold,glint,gold,ochre
      ] : [umber,ochre,umber,gold,glint,gold,ochre];
      sections(rows,mats,sx*sz<0);
    }
  }
  plume([.042,.112,.198,.243],[.061,.115,.198,.286],
        [.064,.163,.247,.243],[-.015,.004,.125,.286],1);
  plume([.037,.118,.164,.252],[-.009,-.056,-.093,-.125],
        [.037,.092,.168,.252],[-.062,-.142,-.165,-.125],2);
  plume([.032,.16,.264,.415],[.061,.031,.055,.187],
        [.039,.212,.354,.415],[-.057,-.10,-.022,.187],0);

  // Capped polychrome lancets. A high central arris catches light on one
  // side and keeps the little spear tips readable against the ivory blade.
  function lance(spine, profile, mats, sx=1) {
    for (const sz of sides) {
      const rows = spine.map(([x,y,w,z,h,k=1]) =>
        profile.map(([u,v,l])=>[(x+w*u)*sx,y,sz*(z+h*v),k*l])
      );
      sections(rows,mats,sx*sz<0);
    }
  }
  const arris = [[-1,0,.74],[-.77,.49,1.10],[-.64,.57,.92],[0,1,1.07],
                 [.64,.57,.96],[.77,.49,1.13],[1,0,.82]];
  const radiant = [ochre,glint,gold,gold,glint,ochre];
  for(const sx of sides) {
    lance([
      [.063,.014,.056,.027,.031],[.093,.077,.043,.016,.029],
      [.096,.119,.027,.013,.027],[.096,.153,.016,.014,.022],
      [.101,.209,.00015,.013,.002]
    ],arris,radiant,sx);
  }
  lance([
    [0,.02,.095,.016,.045],[0,.084,.082,.022,.046],[0,.111,.065,.023,.038],
    [0,.148,.047,.026,.031],[0,.191,.036,.026,.025],
    [0,.242,.023,.025,.019],[0,.354,.0001,.026,.001]
  ],[[-1,0,.72],[-.86,.36,1.12],[-.78,.44,1.16],[-.602,.63,1.03],
     [-.52,.65,.80],[-.41,.60,.8],[0,1,1.17],[.41,.60,.95],
     [.52,.65,.81],[.602,.63,1.12],[.78,.44,1.01],[.86,.36,1.16],[1,0,.71]],
     [ochre,glint,gold,gold,umber,indigo,indigo,umber,gold,gold,glint,ochre]);

  // Water-gilded leaves follow the bottom of the concave flutes. Their
  // sidewalls dip into the steel to leave just a hairline of burnt bronze.
  function engraving(xs,ys,width) {
    for (const sx of sides) for (const sz of sides) {
      const rows=[];
      for(let j=0;j<=30;j++) {
        const t=j/30;
        const y=curve(ys,t), x=curve(xs,t);
        const w=width*(.016+.984*pow(sin(PI*t),.76))*(1.32-.74*t);
        rows.push(arris.map(([u,v,k])=>{
          const q=x+w*u;
          return [sx*q,y,sz*(steelHeight(q,y)+w*(v*.54-.055)),k*sheen(y,q*sx)];
        }));
      }
      sections(rows,[umber,ochre,glint,gold,ochre,umber],sx*sz<0);
    }
  }
  engraving([.033,.115,.044,.032],[.112,.223,.240,.398],.0055);
  engraving([.067,.085,.079,.076],[.207,.238,.274,.305],.0036);

  function sunMark(y,w,l,h) {
    const base = a=>.0267*station(a)[2];
    const shape = [[-1,.003],[-.27,.65],[0,1],[.27,.65],[1,.003]];
    lance(shape.map(([f,m])=>[0,y+f*l,w*m,base(y+f*l)-.0003,h*(.08+.92*m)]),
      arris,[ochre,glint,gold,gold,glint,ochre]);
  }
  sunMark(1.066,.0125,.127,.007);
  sunMark(.397,.009,.043,.005);
  lance([[0,.422,.00002,.0253,.0008],[0,.470,.0019,.0246,.0027],
    [0,.700,.00155,.0243,.0021],[0,.88,.0012,.0229,.0021],
    [0,.963,.00002,.0228,.001]], [[-1,0,.9],[0,1,1.15],[1,0,.83]], [glint,gold]);

  // Round settings, turned on the front and the back in matching steps.
  function setting(cx,cy,rx,ry,z0,spec,count=40,flute=0) {
    for(const sz of sides) {
      const rows=[];
      for(let i=0;i<=count;i++) {
        const a=TAU*i/count, ca=cos(a), sa=sin(a);
        const shade=1 + flute*cos(a*count*.5);
        rows.push(spec.map(([r,z,k])=>[cx+rx*r*ca,cy+ry*r*sa,
          sz*(z0+z),k*shade*(1+.065*sin(a*5))]));
      }
      sections(rows,spec.slice(0,-1).map(p=>p[3]),sz>0);
    }
  }
  function colour(hex,k=1) {
    const c=new THREE.Color(hex);
    return [c.r*k,c.g*k,c.b*k];
  }
  // A brilliant cut with a smaller high table above a warm horizon.
  function jewel(cx,cy,rx,ry,z0,h,n=12,angle=0) {
    const sunset=[0xff6705,0xff9615,0xffc530,0xffe773,0xffab21,0xfd5b0c];
    for(const sz of sides) {
      const point=(i,r,z,hex,k=1,shift=0)=>{
        const a=TAU*i/n+angle, x=cos(a), y=sin(a);
        return [cx+rx*x*r,cy+ry*(y*r+shift),sz*(z0+z*h),colour(hex,k)];
      };
      const center=[cx,cy-.092*ry,sz*(z0+h),colour(0xfffcae,1.40)];
      for(let j=0;j<n;j++) {
        const sy=sin(TAU*(j+.5)/n+angle);
        const shine=sin(j*18.73+.25)*.25+.95;
        const a=point(j,1,0,0xa91803,.65);
        const b=point(j+1,1,0,0xdd3003,.96);
        const c=point(j+.5,.768,.57,sy>.2?0xff8a0c:0xffce30,shine);
        const d=point(j+1.5,.768,.57,0xff5c03,shine*.94);
        const e=point(j,.432,.91,sy>.2?0xff8906:0xffdd37,1.20,-.04);
        const f=point(j+1,.432,.91,sunset[(j+2)%6],1.21,-.04);
        const edgeA=point(j+.5,.768,.57,sy>.25?0xff4600:0xff9a09,.77);
        const edgeB=point(j+1.5,.768,.57,sy>.15?0xff6808:0xffb10b,.92);
        if(j===Math.floor(n*.32)) {
          b[3]=colour(0xfffebc,1.8);
          c[3]=colour(0xfff7b3,1.9);
        }
        facet(amber,a,b,c,sz<0);
        facet(amber,b,edgeB,edgeA,sz<0);
        facet(amber,c,d,f,sz<0);
        facet(heart,c,f,e,sz<0);
        facet(heart,e,f,center,sz<0);
      }
    }
  }

  const bezel=[
    [1,0,.75,umber],[.988,.007,.84,ochre],[.955,.013,1.05,gold],
    [.915,.016,1.15,glint],[.865,.016,1.04,gold],[.832,.015,.89,ochre],
    [.806,.011,.67,umber],[.793,.009,.62]
  ];
  const sunY=.010;
  setting(0,sunY,.113,.113,0,[
    [1,0,.79,umber],[.987,.035,.9,ochre],[.922,.048,1.10,glint],
    [.885,.052,1.1,gold],[.832,.059,.9,ochre],[.804,.059,.62,umber],
    [.78,.055,.91,blue],[.690,.062,1.05,indigo],[.45,.072,.80,blue],
    [.01,.066,.8]
  ],64,.045);
  // Rays are individually folded leaves with raised ribs, interleaved behind
  // the cabochon. Short leaves alternate with the cardinal points of the star.
  function ray(i,n,r,d,w,z,h,main) {
    const a=TAU*i/n, ux=sin(a),uy=cos(a);
    const spec = [[-.14,.46,.47],[.20,1,.90],[.39,.80,1],
                  [.66,.40,.71],[1,.003,.018]];
    for(const sz of sides) {
      const rows=spec.map(([f,b,k])=>{
        const l=blend(r,d,f);
        const level = z - f*.013;
        return arris.map(([x,m,s])=>[
          ux*l+uy*w*b*x,sunY+uy*l-ux*w*b*x,sz*(level+k*h*m),
          s*(.93+.13*sin(9*i+3*f))
        ]);
      });
      sections(rows,main ? radiant : [umber,gold,ochre,ochre,gold,umber],sz<0);
      for(const j of [0,rows[0].length-1]) {
        strip(ochre,rows.map(row=>{
          const p=row[j];
          return [p,[p[0],p[1],sz*.027,.62]];
        }),sz*(j===0?1:-1)>0);
      }
    }
  }
  for(let i=0;i<16;i++) {
    const d = i%2 ? .11 : i%4 ? .139 : (i===0?.193:i===8?.143:.181);
    ray(i,16,.053,d,i%2?.012:.020,i%2?.067:.074,i%2?.009:.016,i%2===0);
  }
  setting(0,sunY,.076,.076,.063,[
    [1,0,.78,umber],[.987,.012,.82,ochre],[.947,.018,1.14,glint],
    [.913,.018,1.04,gold],[.875,.014,.85,umber],[.848,.013,.78,blue],
    [.762,.014,1.09,indigo],[.731,.017,.86,gold],[.530,.018,.79]
  ],64);
  setting(0,sunY,.060,.060,.078,bezel,56);
  jewel(0,sunY,.049,.049,.088,.028,14,.06);
  for(let i=0;i<12;i++) {
    const a=i*TAU/12;
    setting(.0617*cos(a),sunY+.0617*sin(a),.0026,.0026,.076,[
      [1,0,.8,gold],[.83,.002,1.08,glint],[.005,.003,1.14]
    ],8);
  }

  // Turned collars and the fluted butt cap use the same stock as the sun.
  function turned(spec,n=32,lobes=0) {
    const rows=[];
    for(let i=0;i<=n;i++) {
      const a=TAU*i/n;
      rows.push(spec.map(([y,r,k,b,flute=0,depth=1])=>{
        const wave=cos(a*lobes);
        const radius=r+flute*wave;
        return [radius*sin(a),y,radius*cos(a)*depth,
          k*(1+flute*wave*41)*(.98+.045*cos(3*a))];
      }));
    }
    sections(rows,spec.slice(0,-1).map(p=>p[3]),true);
  }
  turned([
    [-.171,.040,.65,umber],[-.165,.047,.95,gold],[-.16,.050,1.10,glint],
    [-.155,.050,1.14,gold],[-.151,.046,.91,umber],[-.146,.045,.73,indigo],
    [-.139,.046,.92,ochre],[-.136,.050,1,gold],[-.131,.051,1.17,glint],
    [-.126,.052,1.05,gold],[-.107,.057,1.02,gold,.003],
    [-.08,.067,.90,ochre,.003],[-.054,.081,.72,umber],[-.025,.068,.6]
  ],48,12);
  const gripA=-.466,gripB=-.159;
  const radiusAt=y=>{
    const t=clamp((y-gripA)/(gripB-gripA));
    return .032+.007*(2*t-1)**2 + .001*sin(t*TAU);
  };
  const core=[];
  for(let i=0;i<=26;i++) {
    const y=blend(gripA,gripB,i/26);
    core.push([y,radiusAt(y)-.001,.70,blue]);
  }
  turned(core);
  // Leather follows one continuous helix. Compress the ends under the ferrules.
  function wind(turns,dir,start,shape,mats,n=32) {
    const rows=[];
    const span=gripB-gripA, pitch=span/turns;
    for(let i=0;i<=n*(turns+.25);i++) {
      const step=i/n, a=dir*step*TAU+start;
      const y0=gripA+step*pitch;
      rows.push(shape.map(([f,thick,l])=>{
        const y=y0+f*pitch;
        const r=radiusAt(y)+thick;
        return [r*sin(a),y,r*cos(a),l*(.94+.07*cos(3*a)+.035*cos(70*y))];
      }));
    }
    sections(rows,mats,dir>0);
  }
  wind(8,1,.2,[[-.50,-.001,.4],[-.435,.001,.68],[-.332,.0028,1.13],
    [-.20,.0032,1.05],[.16,.0028,.93],[.35,.0022,.85],[.40,.0026,1.05],
    [.46,.0013,.78],[.5,-.001,.47]],
    [blue,binding,leather,leather,leather,binding,leather,blue]);
  for(const dir of sides) {
    wind(4,dir,PI,[[-.039,.001,.64],[-.024,.003,.75],
      [-.014,.004,.85],[0,.0047,1.07],[.014,.004,.98],
      [.024,.003,.74],[.039,.001,.50]],
      [blue,umber,gold,glint,umber,blue]);
  }
  turned([
    [-.623,.0001,.87,ochre],[-.615,.016,1.07,glint],[-.609,.021,1,gold],
    [-.60,.022,.82,umber],[-.589,.029,.84,ochre,.002],[-.565,.047,1,gold,.003,.79],
    [-.543,.060,1.08,gold,.003,.72],[-.524,.064,1.09,glint,.002,.71],
    [-.516,.064,.97,ochre,.002,.71],[-.498,.056,.97,indigo,.001,.76],
    [-.483,.045,1.04,umber],[-.478,.044,.72,gold],[-.471,.049,1.05,glint],
    [-.465,.049,1.1,gold],[-.461,.046,.94,umber],[-.456,.045,.76,gold],
    [-.452,.045,1,glint],[-.448,.043,1.03,ochre],[-.446,.039,.7]
  ],48,12);
  setting(0,-.532,.055,.065,.015,[
    [1,0,.74,ochre],[.982,.015,.82,gold],[.927,.023,1.05,glint],
    [.855,.026,1.15,gold],[.753,.027,.75,blue],[.51,.032,1.08,indigo],
    [.001,.031,.96]
  ],36,.06);
  setting(0,-.532,.032,.043,.041,bezel,32);
  jewel(0,-.532,.026,.035,.052,.013,8,0);

  for(const b of batches) {
    if(!b.p.length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.indices);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,b.material);
    mesh.name=b.material.name;
    sword.add(mesh);
  }
  sword.rotation.z=.745;
  return sword;
}
