import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [1.32, .57, 1];

// Ash and verdigris. All of the paint boundaries are cut into the sheet metal.
export function createProp() {
  const car = new T.Group();
  car.name = 'Burned-out civilian saloon';
  const pi = Math.PI, X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
  const signs = [-1,1], v = a => new T.Vector3(...a);
  const mix = (a,b,t) => a + (b-a)*t;
  const lerp = (a,b,t) => a.map((n,i) => mix(n,b[i],t));
  const add = (a,b) => a.map((n,i) => n+b[i]);
  const clamp = n => Math.max(0, Math.min(1,n));
  const bell = (x,z) => Math.exp(-x*x-z*z);
  const coal = 0x242526, voids = 0x171a1b, smoke = 0x373536, iron = 0x554940;
  const wool = 0x635c51, glint = 0xb9ad94, zinc = 0x888376, ash = 0x716b61;
  const umber = 0x613924, scab = 0x844428, copper = 0xb36032, ochre = 0xd48a48;
  const enamel = 0x788f89, teal = 0x516564;
  const materials = new Map(), colors = new Map();
  let name, points, shades, tex, finish;
  function col(c) {
    if (!colors.has(c)) colors.set(c,new T.Color(c));
    return colors.get(c);
  }
  function close() {
    if (!points?.length) return;
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    g.setAttribute('color',new T.Float32BufferAttribute(shades,3));
    g.computeVertexNormals();
    if (!materials.has(finish)) {
      const [r,m] = { scale:[.95,.07], steel:[.53,.51], patina:[.78,.23] }[finish];
      const mat = new T.MeshStandardMaterial({ vertexColors:true, roughness:r, metalness:m, side:T.DoubleSide });
      mat.name = {scale:'Fire scale',steel:'Abrasive steel',patina:'Oxidised paint'}[finish];
      materials.set(finish,mat);
    }
    const mesh = new T.Mesh(g,materials.get(finish));
    mesh.name = name;
    car.add(mesh);
  }
  function part(label,material = 'patina') {
    close();
    name=label; finish=material; points=[]; shades=[]; tex=[];
  }
  function tri(a,b,c,color,facing,light=1) {
    const normal = v(b).sub(v(a)).cross(v(c).sub(v(a)));
    if (normal.lengthSq() < 1e-17) return;
    if (facing && normal.dot(v(facing)) < 0) [b,c]=[c,b];
    const axis = normal.toArray().map(Math.abs);
    const k=axis.indexOf(Math.max(...axis)), i=(k+1)%3, j=(k+2)%3;
    const {r,g,b:blue}=col(color);
    for (const p of [a,b,c]) {
      points.push(...p);
      tex.push(.5+p[i]*.2,.5+p[j]*.2);
      shades.push(r*light,g*light,blue*light);
    }
  }
  function quad(a,b,c,d,color,facing) {
    tri(a,b,c,color,facing); tri(a,c,d,color,facing);
  }
  function solid(g,center,color,rot) {
    if (rot?.isQuaternion) g.applyQuaternion(rot);
    else if (rot) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)));
    g.translate(...center);
    const p=g.getAttribute('position');
    const vertex = n=>[p.getX(n),p.getY(n),p.getZ(n)];
    const at = i=>vertex(g.index ? g.index.getX(i):i);
    for(let i=0;i<(g.index?.count??p.count);i+=3) tri(at(i),at(i+1),at(i+2),color);
    g.dispose();
  }
  function block(center,dims,color,rot=null,bevel=0) {
    const g=bevel ? new RoundedBoxGeometry(...dims,1,bevel) : new T.BoxGeometry(...dims);
    solid(g,center,color,rot);
  }
  function align(from,to) {return new T.Quaternion().setFromUnitVectors(v(from),v(to).normalize())}
  function beam(a,b,width,height,color) {
    const d=v(b).sub(v(a));
    block(lerp(a,b,.5),[width,height,d.length()],color,align(Z,d.toArray()));
  }
  function rod(a,b,r,color,n=6) {
    const d=v(b).sub(v(a));
    solid(new T.CylinderGeometry(r,r,d.length(),n), lerp(a,b,.5),color,align(Y,d.toArray()));
  }
  function loop(center,axis,r,tube,color,n=16) {
    solid(new T.TorusGeometry(r,tube,5,n),center,color,align(Z,axis));
  }
  function path(ps,r,color,n=5) {
    for(let i=1;i<ps.length;i++) rod(ps[i-1],ps[i],r,color,n);
  }

  // A continuous heat field follows the fire out of the driver's seat. Cut its
  // contours against each triangle to get crisp, irregular flakes without maps.
  function heat([x,y,z]) {
    const a=Math.sin(8*x+10*z+2*Math.cos(y*12+z))*Math.sin(14*y+3*z-5*x);
    const b=Math.sin(28*x-19*z+13*y)*Math.cos(31*y+27*z+12*x);
    const c=Math.cos(43*x+39*y-47*z);
    return .439+.158*a+.104*b+.066*c + .32*bell((z-.32)/1.12,(y-.94)/.57)
      + .166*bell((z-1.7)/.88,x/.538) + .214*clamp((.213-y)/.11)
      + .17*clamp((y-.7)/.22) - .244*bell((z+1.55)/.73,(y-.48)/.401)
      - .113*bell((z-1.97)/.23,(y-.357)/.243);
  }
  function clip(poly,level,below) {
    const out=[];
    for(let i=0;i<poly.length;i++) {
      const a=poly[i], b=poly[(i+1)%poly.length];
      const ina = (a.t<level)===below, inb=(b.t<level)===below;
      if(ina) out.push(a);
      if(ina!==inb) out.push({p:lerp(a.p,b.p,(level-a.t)/(b.t-a.t)),t:level});
    }
    return out;
  }
  function fired(a,b,c,facing,delta=0) {
    const light=1+.085*Math.sin((a[0]+b[0])*34+(b[2]+c[2])*15+18*c[1]);
    let poly=[a,b,c].map(p=>({p,t:heat(p)+delta}));
    for (const [level,color] of [[.18,enamel],[.286,teal],[.339,0xa46239],[.454,0x804327],[.536,0x5f3e2c],[.688,0x393431],[5,coal]]) {
      const cut=clip(poly,level,true);
      for(let i=2;i<cut.length;i++) tri(cut[0].p,cut[i-1].p,cut[i].p,color,facing,light);
      poly=clip(poly,level,false);
      if (!poly.length) break;
    }
  }
  function paint(a,b,c,d,facing,delta=0) {
    fired(a,b,c,facing,delta); fired(a,c,d,facing,delta);
  }

  const axles = [-1.375,1.36], axleY=.22;
  const end = z=>clamp((Math.abs(z)-1.78)/.36);
  const belt = z => .753-.008*z-.126*end(z)-.026*clamp((z-.9)/1.16);
  const span = (z,y) => .884-.033*clamp((.24-y)/.14)-.058*clamp((y-.593)/.155)
    -.074*end(z)**1.7-.024*clamp((y-.53)/.052)*clamp((.64-y)/.055);
  function side(s,z,y) {
    const hit = s>0 ? .055*bell((z-1.86)/.27,(y-.50)/.17)+.035*bell((z+.62)/.21,(y-.34)/.12)
      : .07*bell((z+.88)/.29,(y-.51)/.19);
    return [s*(span(z,y)-hit),y,z];
  }
  const sill = (s,z)=>side(s,z,belt(z));
  const bottom = z => {
    const d = Math.min(...axles.map(c=>Math.abs(z-c)));
    return d<=.37001 ? .232+Math.sqrt(Math.max(0,.37**2-d*d)) : .103;
  };
  const stations = [-2.14,-2.05,-1.96,-1.854,-1.745,-1.005,-.94,-.84,-.74,-.64,-.54,-.44,-.34,-.24,-.14,
    -.03,.08,.19,.3,.41,.52,.63,.74,.842,.94,.99,1.73,1.81,1.89,1.98,2.061,2.14];
  for (const center of axles) for(let i=1;i<14;i++) stations.push(center-.37*Math.cos(i*pi/14));
  stations.sort((a,b)=>a-b);
  const missing = (s,z)=>s>0 && z>-.14 && z<.94;
  for(const s of signs) {
    part(s>0 ? 'Near side shell • torn door opening' : 'Far side shell • scorched doors');
    for(let i=1;i<stations.length;i++) {
      const a=stations[i-1],b=stations[i];
      if(missing(s,(a+b)/2)) continue;
      const overWheel=bottom((a+b)/2)>.103;
      const row = (z,t) => side(s,z,t<1 ? mix(overWheel?bottom(z):.103,.61,t) : mix(.61,belt(z),t-1));
      const bands=[0,.14,.3,.53,.7,.84,.94,1,1.52,2];
      for(let j=1;j<bands.length;j++) {
        const k=bands[j-1], l=bands[j];
        paint(row(a,k),row(b,k),row(b,l),row(a,l),[s,0,0]);
      }
      const p=sill(s,a), q=sill(s,b);
      quad(p,q,add(q,[-s*.072,-.012,0]),add(p,[-s*.072,-.012,0]),iron,Y);
      if(!overWheel) {
        const r=row(a,0),t=row(b,0);
        quad(r,t,add(t,[-s*.13,.018,0]),add(r,[-s*.13,.018,0]),coal,[0,-1,0]);
      }
    }
    part('Rolled wheel lips and recessed wheel wells '+s);
    for(const center of axles) {
      const arch = r => [
        side(s,center-r,.102),
        ...Array.from({length:15},(_,i)=>side(s,center-r*Math.cos(i*pi/14),.232+r*Math.sin(i*pi/14))),
        side(s,center+r,.102)
      ];
      const inner=arch(.37), outer=arch(.397);
      for(let j=1;j<inner.length;j++) {
        const a=inner[j-1],b=inner[j],c=outer[j],d=outer[j-1];
        const p=add(a,[s*.017,0,0]),q=add(b,[s*.017,0,0]);
        const r=[s*.55,a[1],a[2]],t=[s*.55,b[1],b[2]];
        quad(p,q,add(c,[s*.006,0,0]),add(d,[s*.006,0,0]),j%6===0?copper:j%4===0?umber:iron,[s,0,0]);
        quad(p,q,t,r,j<4?0x3e3029:coal);
        tri(r,t,[s*.55,.104,center],voids,[s,0,0]);
      }
      for(const j of [2,6,10,14]) {
        const p=lerp(inner[j],outer[j],.5);
        rod(p,add(p,[s*.02,0,0]),.008,zinc);
      }
    }

    part('Door shuts and surviving trim '+s,'steel');
    const seam=(z,y,d=.004)=>add(side(s,z,y),[s*d,0,0]);
    for(const z of [-.14,.94]) {
      const pts=[.11,.215,.32,.45,.53,.58,.61,.678,belt(z)].map(y=>seam(z,y));
      if(s<0) path(pts,.008,voids,4);
      else for(let j=1;j<pts.length;j++) {
        const a=pts[j-1],b=pts[j];
        quad(a,b,add(b,[-.14,0,0]),add(a,[-.14,0,0]),j%2?iron:umber);
      }
    }
    path([[-1.16,.766],[-1.147,.70],[-1.106,.61],[-1.055,.524],[-.979,.421],[-.935,.33],[-.914,.205],[-.895,.13]].map(([z,y])=>seam(z,y,.009)),.009,voids,5);
    const trim=(a,b,y,color,r)=>{
      const pts=Array.from({length:13},(_,i)=>seam(mix(a,b,i/12),y,.008));
      path(pts,r,color,4);
    };
    trim(-.91,-.168,.268,iron,.013);
    if(s<0) trim(-.105,.92,.268,coal,.016);
    for(const [a,b] of [[-1.41,-.145],[-.136,.936]]) {
      if(missing(s,(a+b)/2)) continue;
      beam(add(sill(s,a),[0,.004,0]),add(sill(s,b),[0,.004,0]),.05,.027,iron);
      beam(add(sill(s,a),[s*.016,.015,0]),add(sill(s,b),[s*.016,.015,0]),.011,.008,zinc);
      const z=a<-.15?-.929:.036;
      block(seam(z,.645,.005),[.024,.041,.142],coal,null,.009);
      block(seam(z,.651,.022),[.019,.019,.119],zinc,[0,.05*s,0]);
    }
  }

  part('Pressed floorpan and open threshold','scale');
  block([0,.136,0],[1.62,.075,2.028],coal);
  block([0,.211,0],[.218,.128,1.92],iron,null,.035);
  for(const s of signs) {
    block([s*.791,.162,0],[.121,.109,2.03],umber);
    block([s*.815,.188,0],[.088,.069,1.988],iron);
    block([s*.819,.223,.2],[.045,.012,1.41],zinc);
    for(const x of [.22,.36,.49,.63]) block([s*x,.18,.0],[.036,.022,1.86],smoke);
    for (const c of axles) {
      block([s*.393,.194,c],[.194,.158,1.37],coal);
      block([s*.703,.35,c>0?1.932:-1.934],[.114,.411,.366],coal);
    }
  }
  for (const [z,h] of [[.966,.552],[-.971,.454]]) block([0,.153+h/2,z],[1.626,h,.073],smoke);
  for (const y of [.33,.585]) {
    block([.82,y,.925],[.082,.075,.043],scab);
    rod([.852,y-.042,.898],[.852,y+.042,.898],.019,zinc);
    block([.87,y,.866],[.02,.038,.067],copper,[.22,0,.14]);
  }
  for (const c of axles) {
    rod([-.85,axleY,c],[.85,axleY,c],.069,iron,8);
    block([0,.327,c],[1.176,.314,.765],voids);
    block([0,.232,c>0?1.938:-1.938],[1.45,.16,.386],coal);
  }


  // The tire bead seats, oxidised ventilated dishes and lug sockets remain.
  for (const s of signs) for(const c of axles) {
    part((c>0?'Front':'Rear')+(s>0?' near':' far')+' / stripped wheel','steel');
    const yaw = c>0 ? (s>0 ? -.21 : -.09) : s*.018;
    const local = (x,y,z)=>[s*(.747+x*Math.cos(yaw))+z*Math.sin(yaw),axleY+y,c+z*Math.cos(yaw)-s*x*Math.sin(yaw)];
    const rim = (x,r,a) => local(x,r*Math.cos(a),r*Math.sin(a));
    const section=[
      [-.102,.22,iron],[-.076,.216,umber],[-.063,.186,coal],[.047,.184,smoke],
      [.061,.211,iron],[.089,.22,zinc],[.098,.219,glint],[.101,.205,iron],[.087,.198,umber],
      [.038,.184,coal],[.045,.169,scab],[.069,.155,wool],[.077,.115,iron],[.088,.089,zinc],
      [.09,.077,wool],[.083,.053,iron],[.1,.043,scab],[.105,.031,coal],[.105,.009,coal]
    ];
    const N=20;
    for(let i=0;i<N;i++) {
      const a=i*2*pi/N,b=(i+1)*2*pi/N;
      for(let j=1;j<section.length;j++) {
        const [x,r,color]=section[j-1],[u,t]=section[j];
        quad(rim(x,r,a),rim(x,r,b),rim(u,t,b),rim(u,t,a), (j===6||j===13)&&i%7===0?copper:color);
      }
      tri(local(-.102,0,0),rim(-.102,.22,a),rim(-.102,.22,b),smoke,[-s,0,0]);
    }
    for(let j=0;j<10;j++) {
      const a=(j+.17)*pi/5;
      const hole = (k,scale) => {
        const r=.138+.018*scale*Math.cos(k*pi/4);
        return rim(.074-(r-.138)*.25+.003*(1-scale),r,a+.193*scale*Math.sin(k*pi/4));
      };
      for(let k=0;k<8;k++) {
        quad(hole(k,1.18),hole(k+1,1.18),hole(k+1,1),hole(k,1),k<4?ash:umber,[s,0,0]);
        tri(rim(.075,.138,a),hole(k,1),hole(k+1,1),voids,[s,0,0]);
      }
      if(j%2===0) rod(rim(.084,.061,a),rim(.104,.061,a),.012,j===0?coal:glint,6);
    }
  }

  part('Seat frames and exposed springs','steel');
  for(const s of signs) {
    const x=s*.396;
    const seat=(u,t)=>[x+u+.024*t*s,.247+.507*t,.072-(s>0?.153:.292)*t];
    for(const d of signs) {
      const u=d*.206;
      block([x+u,.213,.267],[.04,.072,.536],coal);
      rod(seat(u,0),seat(u,1),.022,iron);
      rod(seat(u,0),[x+u,.276,.51],.019,scab);
      rod([x+u,.276,.51],[x+u,.184,.51],.018,ash);
      rod(seat(u,.055),seat(u,.108),.03,copper);
    }
    rod([x-.209,.276,.51],[x+.209,.276,.51],.019,wool);
    rod(seat(-.21,.03),seat(.21,.03),.017,iron);
    rod(seat(-.21,1),seat(.21,1),.021,wool);
    for(let k=1;k<6;k++) {
      const h=k*.155;
      path([seat(-.206,h),add(seat(0,h),[0,-.009,.044]),seat(.206,h)],.008,k%2?scab:ash,4);
      const u=k*.069-.205;
      rod(seat(u,.03),[x+u,.276,.511],.008,iron,4);
    }
    path([seat(-.103,1),seat(-.103,1.225),seat(.103,1.225),seat(.103,1)],.012,s>0?zinc:iron);
    rod(seat(-.19,.118),seat(.19,.92),.007,umber,4);
  }
  block([0,.278,-.703],[1.46,.15,.5],coal,null,.035);
  for (const x of [-.651,-.32,0,.32,.651]) rod([x,.33,-.805],[x,.669,-1.119],.015,iron);
  for(let j=0;j<5;j++) rod([-.68,.338+j*.077,-.813-j*.073],[.68,.338+j*.077,-.813-j*.073],.009,j===3?scab:wool);
  block([0,.622,-1.152],[1.463,.104,.264],smoke);
  part('Firewall, gutted dash and steering column','scale');
  block([0,.592,.831],[1.53,.186,.247],smoke,[.077,0,0],.033);
  block([.404,.675,.751],[.411,.122,.231],coal,[.07,0,0],.029);
  block([-.395,.601,.687],[.49,.106,.031],iron);
  block([.003,.587,.676],[.242,.147,.045],voids);
  for (const x of [-.064,0,.064]) rod([x,.556,.67],[x,.556,.639],.024,ash,8);
  const hub = [.408,.667,.473], normal=[0,.418,-.908];
  rod([.408,.501,.862],hub,.041,iron,9);
  loop(hub,normal,.169,.016,ash);
  for (const a of [0,pi,pi*1.5]) {
    const y=.17*Math.sin(a), x=.17*Math.cos(a);
    rod(hub,add(hub,[x,y*.908,y*.418]),.014,iron);
  }
  rod(hub,add(hub,[0,.02,-.044]),.045,coal,8);
  rod([.014,.266,.233],[.043,.459,.204],.01,zinc);
  block([.043,.452,.204],[.048,.047,.053],coal,[.1,0,0],.012);
  block([0,.688,-1.282],[1.534,.064,.601],coal);

  // The roof is pressed down into its own broken crossbows. Edges of the
  // ragged hole share vertices with the remaining top skin and underside.
  part('Collapsed roof skin and torn opening');
  const nx=18,nz=14;
  const top=(i,j)=>{
    const u=2*i/nx-1, t=j/nz;
    const inside=i!==0 && i!==nx && j!==0 && j!==nz;
    const x=u*(.68+.016*Math.sin(pi*t))+(inside?.021*Math.sin(12.8*i+3.2*j):0);
    const z=mix(-.923,.322,t)+(inside?.024*Math.cos(7.7*i+2.1*j):0);
    const fold = bell((x-.134)/.42,(z+.26)/.42);
    const y=1.186+.062*(1-u*u)+.021*Math.sin(pi*t)-fold*(.155+.067*Math.sin(9*x-12*z))
      + (inside?.011*Math.cos(5*i+7.5*j):0);
    return [x,y,z];
  };
  const gaps=[[9,9],[9,9],[9,9],[10,12],[7,13],[8,14],[6,13],[6,15],[7,13],[9,14],[10,12],[9,9],[9,9],[9,9]];
  const hole=(i,j)=>j>=0 && j<nz && i>=gaps[j][0] && i<gaps[j][1];
  for(let j=0;j<nz;j++) for(let i=0;i<nx;i++) {
    if(hole(i,j)) continue;
    const p = [top(i,j),top(i+1,j),top(i+1,j+1),top(i,j+1)];
    paint(...p,Y,-.09);
    const adj = [[i,j-1],[i+1,j],[i,j+1],[i-1,j]];
    for(let k=0;k<4;k++) {
      const [a,b]=adj[k];
      const rim=hole(a,b);
      if(!rim && a>=0 && a<nx && b>=0 && b<nz) continue;
      const start=p[k],end=p[(k+1)%4];
      const curl = pt=>[pt[0],pt[1]-(rim?.041+.028*Math.sin(pt[0]*27+pt[2]*40):.051),pt[2]];
      quad(start,end,curl(end),curl(start),rim?(k%2?scab:copper):iron);
    }
  }
  part('Window posts, bowed roof braces and gutters','steel');
  for (const z of [-.58,-.21]) path([[-.67,1.15,z],[.08,1.022,z-.025],[.674,1.15,z]],.018,iron);
  for(const s of signs) {
    const i=s>0?nx:0;
    const A=sill(s,.94), B=sill(s,-.14), C=sill(s,-1.567);
    const high=top(i,nz), low=top(i,0);
    path(Array.from({length:8},(_,k)=>add(top(i,k*2),[s*.006,-.018,0])),.018,wool);
    beam(A,add(high,[0,-.021,0]),.073,.067,iron);
    rod(add(A,[s*.03,.011,0]),add(high,[s*.03,-.007,0]),.012,zinc);
    beam(add(B,[0,-.012,-.041]),[s*.692,1.178,-.189],.076,.092,coal);
    beam(add(B,[s*.03,0,-.034]),[s*.718,1.179,-.184],.016,.073,iron);
    const line=[s*.686,1.16,-.766];
    const endPost=sill(s,-1.181);
    paint(C,low,line,endPost,[s,0,0],-.046);
    beam(C,add(low,[0,-.014,0]),.084,.067,iron);
    beam(endPost,line,.065,.054,wool);
    rod(add(C,[s*.02,.012,0]),add(low,[s*.012,-.015,0]),.013,ash);
    beam(sill(s,-1.565),sill(s,-1.164),.072,.039,iron);
    rod([s*.643,1.158,.317],[s*.813,.739,.928],.02,coal);
    if(s<0) {
      // The remaining mirror has folded back against the missing window.
      rod([-.815,.79,.852],[-.939,.806,.792],.027,iron);
      block([-.952,.797,.739],[.126,.093,.165],iron,[.08,.56,-.26],.023);
      block([-.991,.804,.681],[.111,.066,.022],coal,[.08,.56,-.26]);
    }
  }
  for(const j of [0,nz]) for(let i=0;i<nx;i++) {
    const a=add(top(i,j),[0,-.036,0]), b=add(top(i+1,j),[0,-.036,0]);
    beam(a,b,.043,.044,coal);
  }
  for(const [z,h] of [[.938,.724],[-1.557,.753]]) {
    block([0,h,z],[1.654,.058,.065],iron);
    block([0,h+.023,z],[1.651,.028,.031],coal);
  }
  // Kinked wiper arm in the empty windscreen.
  path([[-.533,.762,.945],[-.306,.799,.869],[-.12,.803,.848]],.011,coal);
  beam([-.351,.781,.879],[.116,.825,.811],.022,.018,wool);


  part('Crumpled bonnet and split boot lid');
  for(const sign of signs) {
    const front=sign>0;
    const start=front?.94:-1.56;
    const count=front?10:5;
    const width=14;
    const panel=(i,j)=>{
      const u=2*i/width-1,t=j/count;
      const z=mix(start,sign*2.14,t);
      const edge=sill(1,z);
      const bend=front ? bell((u-.217)/.522,(t-.738)/.336) : bell((u+.58)/.268,(t-.604)/.424);
      const lift=front ? .126*bell((u-.29)/.366,(t-.793)/.37)+.161*bell((u-.6)/.38,(t-1)/.277) : 0;
      const ridges = Math.sin(14*u-2*t)+.246*Math.sin(11*t+3*u);
      const h = (front?.027:.021)*(1-u*u) + (Math.abs(i-width/2)===5?.014:0);
      return [u*edge[0],edge[1]+h+lift+bend*((front?.075:.03)*ridges-.045),z-.083*bend];
    };
    for(let j=0;j<count;j++) for(let i=0;i<width;i++) {
      const a=panel(i,j),b=panel(i+1,j),c=panel(i+1,j+1),d=panel(i,j+1);
      paint(a,b,c,d,Y,front?0:-.073);
      if (j===count-1) {
        const edge=p=>add(p,[0,-.026,-sign*.006]);
        quad(d,c,edge(c),edge(d),i%4===0?copper:iron,[0,0,sign]);
      }
      if (i===1 || i===width-2) {
        const p=i===1?a:b,q=i===1?d:c;
        const edge=p=>add(p,[.009,.002,0]);
        quad(add(p,[0,.002,0]),edge(p),edge(q),add(q,[0,.002,0]),coal,Y);
      }
    }
    // Closures below the raised corner keep the bent hood open to a dark bay.
    for (let i=0;i<=width;i+=width) for(let j=0;j<count;j++) {
      const a=panel(i,j),b=panel(i,j+1),s=i===0?-1:1;
      quad(a,b,sill(s,mix(start,sign*2.14,(j+1)/count)),sill(s,mix(start,sign*2.14,j/count)),iron,[s,0,0]);
    }
  }
  part('Inner wings and blackened engine bay','scale');
  block([0,.514,1.508],[1.247,.135,.972],coal);
  block([0,.601,1.532],[.567,.134,.52],smoke,[.063,0,0]);
  for(const x of [-.446,-.249,.121,.376,.487]) {
    rod([x,.53,1.8],[x+.104,.565,2.104],.023,iron,6);
  }
  for(const s of signs) {
    block([s*.727,.583,-1.523],[.036,.094,.73],coal);
  }

  for(const s of signs) {
    part(s>0?'Front valance and radiator support':'Rear valance and boot');
    const endY=belt(2.14*s);
    const face=(u,t)=>{
      const y=mix(.103,endY,t);
      return [span(2.14*s,y)*u,y,s*2.14];
    };
    for(let i=0;i<14;i++) for(let j=0;j<5;j++) {
      const a=i/7-1,b=(i+1)/7-1,c=j/5,d=(j+1)/5;
      if(j===2 || j===3) {
        quad(face(a,c),face(b,c),face(b,d),face(a,d),s>0?coal:iron,[0,0,s]);
      } else {
        paint(face(a,c),face(b,c),face(b,d),face(a,d),[0,0,s],s>0?.09:-.048);
      }
    }

    part((s>0?'Kinked front':'Pitted rear')+' bumper rail','steel');
    const curve = s>0 ? [[-.837,.232,2.094],[-.738,.252,2.205],[-.277,.262,2.215],[.149,.248,2.18],[.415,.214,2.266],[.702,.176,2.224],[.833,.168,2.079]]
      : [[-.838,.264,-2.082],[-.735,.256,-2.203],[-.262,.26,-2.196],[.281,.261,-2.216],[.737,.267,-2.202],[.839,.267,-2.078]];
    const profile=[[.052,-.055],[.071,-.005],[.055,.033],[.021,.036],[-.031,.037],[-.059,.028],[-.067,-.028],[-.045,-.063]];
    const bumper=(i,j)=>{
      const [x,y,z]=curve[i],[h,d]=profile[j];
      const edge=i===0||i===curve.length-1;
      return [x+(edge?Math.sign(x)*d:0),y+h,z+(edge?0:s*d)];
    };
    for(let i=1;i<curve.length;i++) for(let j=0;j<profile.length;j++) {
      const k=(j+1)%profile.length;
      const color = [iron,wool,(s>0&&i===5)?copper:zinc,coal,iron,umber,coal,smoke][j];
      quad(bumper(i-1,j),bumper(i,j),bumper(i,k),bumper(i-1,k),color);
    }
    for(const d of signs) {
      block([d*.502,.216,s*2.133],[.105,.113,.192],iron);
      const y=(s>0 && d>0)?.2:.26;
      rod([d*.556,y,s*2.203],[d*.556,y,s*2.291],.018,ash);
    }
    const x=s>0?-.179:0, y=s>0?.248:.477;
    const z=s>0?2.259:-2.176;
    if (s>0) block([x,y,z-.048],[.287,.071,.09],coal);
    block([x,y,z],[.369,.113,.028],iron,[0,.04,s>0?.072:0]);
    block([x,y,z+s*.017],[.336,.087,.013],smoke,[0,.04,s>0?.072:0]);
    for(const d of signs) rod([x+d*.146,y+.024,z],[x+d*.146,y+.024,z+s*.032],.009,glint);
  }

  part('Exposed radiator and torn grille','steel');
  block([0,.455,2.149],[.804,.238,.061],voids);
  for(let j=-10;j<=10;j++) {
    const x=j*.036;
    beam([x,.352,2.181],[x-.017,.548,2.181],.009,.009,j%4?smoke:iron);
  }
  for(const x of [-.397,-.225,.226,.397]) block([x,.456,2.191],[.021,.235,.027],x>0?umber:wool);
  block([0,.563,2.188],[.81,.026,.029],iron);
  block([0,.348,2.188],[.819,.023,.03],zinc);
  for(let j=0;j<4;j++) {
    const y=.396+j*.044;
    beam([-.393,y,2.208],[-.112,y,2.208],.015,.013,j%2?ash:wool);
    beam([-.112,y,2.208],[.078+j*.024,y-j*.011,2.229],.016,.013,j===3?copper:ash);
  }
  part('Headlamp buckets and broken indicators','steel');
  path([[.558,.39,2.174],[.587,.329,2.241],[.637,.297,2.254],[.685,.311,2.23],[.738,.386,2.177]],.007,coal);
  path([[.561,.393,2.177],[.591,.287,2.239],[.646,.261,2.242],[.681,.266,2.222],[.741,.39,2.172]],.005,ochre);
  block([.659,.263,2.237],[.036,.014,.023],iron,[.14,.22,.16]);
  for(const s of signs) {
    block([s*.601,.454,2.152],[.386,.209,.046],smoke,null,.019);
    block([s*.595,.454,2.172],[.352,.172,.021],voids);
    for(const x of [.499,.665]) {
      const r=x===.499?.073:.078;
      const crushed = s>0&&x>.5;
      const cen=[s*x,.455,2.188];
      rod([s*x,.455,2.171],cen,r,crushed?iron:voids,14);
      loop(cen,Z,r,.01,crushed?copper:wool,14);
      if(crushed) {
        for(let i=0;i<7;i++) {
          const wedge=a=>[s*x+.068*Math.cos(a),.455+.068*Math.sin(a),2.198];
          tri(wedge(i*.478+2.17), wedge((i+1)*.478+2.17),[s*x+.012,.468,2.189],i%2?zinc:ash,Z);
        }
      }
      else {
        rod(cen,add(cen,[0,0,.01]),.024,coal,8);
        rod(add(cen,[0,0,.011]),add(cen,[0,0,.016]),.012,iron);
      }
    }
    block([s*.782,.447,2.146],[.05,.147,.053],s<0?0x9f4f1f:umber,[0,s*.18,0]);
    for(let j=0;j<3;j++) block([s*.782,.393+j*.025,2.175],[.039,.013,.009],j===2&&s<0?0xe49941:0xad5924);
    block([s*.597,.548,2.177],[.389,.013,.022],s<0?zinc:wool,[0,0,s*.019]);
    const marker = side(s,1.891,.482);
    block(add(marker,[s*.008,0,0]),[.026,.04,.12],iron,[.03,-s*.12,0],.008);
    block(add(marker,[s*.022,0,.006]),[.015,.021,.087],s>0?0xd18a3b:0x814523,[.03,-s*.12,0]);
  }
  part('Taillight remains and empty trunk lock','steel');
  block([0,.461,-2.145],[1.559,.206,.035],coal);
  for(const s of signs) {
    block([s*.549,.462,-2.168],[.454,.182,.037],iron,null,.014);
    block([s*.552,.459,-2.188],[.413,.146,.013],voids);
    for(let i=0;i<3;i++) {
      const x=s*(.41+.136*i);
      if(s<0&&i!==1) {
        rod([x,.462,-2.179],[x,.462,-2.2],.051,smoke,9);
        rod([x,.462,-2.198],[x,.462,-2.205],.017,ash);
      } else {
        block([x,.467,-2.197],[.117,.126,.015],i===2?0x8b4a25:0x632822);
        for(let j=0;j<3;j++) block([x,.427+j*.032,-2.208],[.11,.011,.009],i===2?copper:0x963526);
      }
    }
  }
  rod([0,.597,-2.124],[0,.597,-2.162],.028,zinc,10);
  block([0,.597,-2.166],[.027,.009,.009],voids);
  rod([-.492,.119,-1.908],[-.486,.092,-2.235],.047,iron,9);
  rod([-.486,.092,-2.23],[-.485,.092,-2.241],.036,coal,9);

  close();
  return car;
}
