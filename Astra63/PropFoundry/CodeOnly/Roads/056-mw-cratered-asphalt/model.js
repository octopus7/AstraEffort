import * as T from 'three';

export const view = [.65, 1.56, 1];

// Coordinates are metres. The intact tar at the four edges is the road datum.
export function createProp() {
  const road = new T.Group();
  road.name = 'M056 • Spalled two-lane road';
  const X = 3.12, Z = 3.26, cx = -.22, cz = .09;
  const {sin, cos, PI, abs, min, max, hypot} = Math, turn = 2 * PI;
  let seed = 0xa56a1;
  function rnd(a = 0, b = 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return a + (b - a) * seed / 4294967296;
  }
  const pick = a => a[Math.floor(rnd(0, a.length))];
  const polar = (angle, r, y) => [cx + r*cos(angle), y, cz + r*sin(angle)];
  const shift = (a, h) => [a[0], a[1]+h, a[2]];
  const mix = (p, q, t) => p.map((n,i) => n + t*(q[i]-n));
  const cross = (a,b,c) => (b[0]-a[0])*(c[2]-a[2]) - (b[2]-a[2])*(c[0]-a[0]);
  const up = [0,1,0], down = [0,-1,0];
  const tint = (s,f=1) => new T.Color(s).multiplyScalar(f);
  const batches = new Map();
  const materials = new Map();
  const asphalt = [], soil = [], cut = [];
  function batch(name, finish = 'Stone') {
    if (!materials.has(finish)) {
      const luminous = finish === 'Reflector';
      const m = new T.MeshStandardMaterial({
        vertexColors:true, roughness:luminous ? .33 : finish === 'Traffic paint' ? .72 : .94,
        metalness:finish === 'Housing' ? .36 : 0
      });
      m.name = finish;
      materials.set(finish,m);
    }
    const b = {name, material:materials.get(finish), coords:[], colors:[], uv:[]};
    batches.set(name,b);
    return b;
  }
  // Bake flat faces with per-vertex colours and a dominant-plane UV for each face.
  function tri(b, p, q, r, colour, towards=up, surface=null) {
    const x1=q[0]-p[0], y1=q[1]-p[1], z1=q[2]-p[2];
    const x2=r[0]-p[0], y2=r[1]-p[1], z2=r[2]-p[2];
    const x=y1*z2-y2*z1, y=z1*x2-z2*x1, z=x1*y2-y1*x2;
    if (x*x+y*y+z*z < 1e-18) return;
    if (x*towards[0]+y*towards[1]+z*towards[2]<0) [q,r]=[r,q];
    const u=abs(x)>max(abs(y),abs(z)) ? 2 : 0;
    const v=abs(y)>=max(abs(x),abs(z)) ? 2 : 1;
    const c = colour.isColor ? colour : tint(colour);
    for (const a of [p,q,r]) {
      b.coords.push(...a);
      b.colors.push(c.r,c.g,c.b);
      b.uv.push(.5 + a[u]/7, .5 + a[v]/7);
    }
    if (surface) {
      surface.push({p,q,r,minX:min(p[0],q[0],r[0]),maxX:max(p[0],q[0],r[0]),
        minZ:min(p[2],q[2],r[2]),maxZ:max(p[2],q[2],r[2])});
    }
  }
  function quad(b,p,q,r,s,c,direction=up,surface=null) {
    tri(b,p,q,r,c,direction,surface);
    tri(b,p,r,s,c,direction,surface);
  }
  const apron = batch('Weathered asphalt • Y0');
  const bed = batch('Cut roadbed • bitumen, ballast and subgrade');
  const pit = batch('Impact bowl • scorched earth to broken bank');
  const fracture = batch('Exposed aggregate and fracture faces');
  const chips = batch('Crushed gravel in asphalt faces');
  const grit = batch('Loose gravel and stone flecks');
  const rubble = batch('Blast ejecta');
  const markings = batch('Torn double centre and edge lines', 'Traffic paint');
  const breakup = batch('Faded paint and scuffs', 'Traffic paint');
  const cracks = batch('Radiating fissures');
  const smoke = batch('Tire scuffing and dust');
  const roadGrey=0x414b53;

  // Every sector hinges on its own irregular edge. A few sectors have lost
  // most of the surfacing, exposing the brighter, newly excavated earth.
  const wedges = [
    [6,.26,.08],[3,.14,.39],[5,.38,.00],[8,.18,.09],
    [4,.32,.16],[5,.07,.47],[6,.40,.02],[4,.25,.16],
    [7,.14,.12],[4,.52,-.03],[3,.15,.34],[6,.31,.12],
    [5,.47,-.04],[8,.20,.09],[4,.09,.40],[5,.34,.07]
  ];
  const N = wedges.reduce((s,a)=>s+a[0],0);
  const origin = .105;
  const angles = Array.from({length:N},(_,i)=>origin + turn*(i+(i ? rnd(-.24,.24) : 0))/N);
  const front = angles.map(t => polar(t, 2.07 + .13*sin(3*t) + .075*cos(7*t) + rnd(-.105,.105), 0));
  const lip = angles.map(t => 1.215 + .11*cos(3*t-.45) + rnd(-.101,.13));
  const splinter = angles.map(()=>rnd(-.036,.036));
  const angleAt = i=>angles[i%N]+(i>=N ? turn : 0);

  // Rectangular cut, with a thin wearing course over two uneven layers of
  // stone. The underside thickens locally below the impact, away from the rim.
  const corners = [[-X,0,-Z],[X,0,-Z],[X,0,Z],[-X,0,Z]];
  const edge = [];
  for (let k=0;k<4;k++) {
    const count = 17;
    for (let i=0;i<count;i++) edge.push(mix(corners[k],corners[(k+1)%4],i/count));
  }
  const shape = [...edge,...front];
  const xy = p => new T.Vector2(p[0],p[2]);
  const topFaces = T.ShapeUtils.triangulateShape(edge.map(xy), [front.map(xy)]);
  for (const [i,j,k] of topFaces)
    tri(apron,shape[i],shape[j],shape[k],tint(roadGrey,rnd(.973,1.025)),up,asphalt);

  const layers = [edge];
  for (const [d,variation] of [[.045,.005],[.153,.017],[.305,.028],[.411,.019]]) {
    layers.push(edge.map(([x,,z]) => [x*(1-.005/X),-d+rnd(-variation,variation),z*(1-.005/Z)]));
  }
  layers.push(edge.map(p=>[p[0]*.96,-.47,p[2]*.96]));
  layers.push(edge.map(p=>[p[0]*.33,-1.02,p[2]*.33]));
  for(let i=0;i<edge.length;i++) {
    const j=(i+1)%edge.length;
    for (let k=0;k<layers.length-1;k++) {
      const a=layers[k][i], b=layers[k][j], c=layers[k+1][j], d=layers[k+1][i];
      const normal = [b[2]-a[2],0,a[0]-b[0]];
      const base=[0x333a41,0x242930,0x665b51,0x483b35,0x382f2c,0x342b29][k];
      quad(bed,a,b,c,d,tint(base,rnd(.85,1.08)),k<4 ? normal : down, k<4 ? cut : null);
    }
    tri(bed,layers[6][i],layers[6][j],[0,-1.02,0],0x352e2a,down);
  }

  // Stitch rings of increasing sample count so the pit has a dark, quiet
  // floor and a coarse scalloped face, without long triangles at its centre.
  let inner = [[cx,-.873,cz]], innerAngles = [origin];
  const rings = [
    [ 9,.24,.044,-.865,.021,0x302622],
    [17,.52,.073,-.812,.053,0x412e26],
    [29,.82,.076,-.656,.081,0x60412f],
    [42,1.07,.069,-.394,.088,0x815338],
    [64,1.31,.09,-.145,.074,0x976742],
    [N,1.566,.101,-.064,.065,0xad7850],
    [N,0,0,-.171,0,0x806045]
  ];
  for(const [count,r,dr,y,dy,col] of rings) {
    const aa = count===N ? angles :
      Array.from({length:count},(_,i)=>origin+turn*(i + (i ? rnd(-.28,.28) : 0))/count);
    const outer = aa.map((a,i)=>r ? polar(a,r+rnd(-dr,dr),y+rnd(-dy,dy)) : shift(front[i],y));
    const emit = (a,b,c)=>tri(pit,a,b,c,tint(col,rnd(.74,1.18)),up,soil);
    const m = inner.length;
    if(m===1) {
      for(let i=0;i<count;i++) emit(inner[0],outer[i],outer[(i+1)%count]);
    } else {
      let i=0,j=0;
      while(i<m || j<count) {
        const a=inner[i%m],b=outer[j%count];
        const ai = i+1<m ? innerAngles[i+1] : origin+turn;
        const aj = j+1<count ? aa[j+1] : origin+turn;
        if (j===count || (i<m && ai<aj)) { i++; emit(a,b,inner[i%m]); }
        else { j++; emit(a,b,outer[j%count]); }
      }
    }
    inner=outer;innerAngles=aa;
  }
  for(let i=0;i<N;i++) {
    const j=(i+1)%N;
    quad(bed,front[i],front[j],inner[j],inner[i],0x252a30,[cx-front[i][0],0,cz-front[i][2]],cut);
  }

  let start=0;
  for (const [sector,[width,lift,recession]] of wedges.entries()) {
    const slab = batch('Heaved asphalt plate '+(sector+1));
    const axis = (angleAt(start)+angleAt(start+width))*.5;
    const localGrey=tint(roadGrey,rnd(.91,1.09));
    const ends=[], middle=[], hinges=[];
    for (let k=0;k<=width;k++) {
      const i=(start+k)%N, a=angleAt(start+k);
      const r=min(lip[i]+recession,1.72);
      const target=polar(a+splinter[i]*.45, r, 0);
      const hinge=front[i];
      const mid = mix(target,hinge,.51);
      mid[0]-=sin(a)*splinter[i]*1.48;
      mid[2]+=cos(a)*splinter[i]*1.48;
      const grade = p=> lift * (2.095 - (p[0]-cx)*cos(axis) - (p[2]-cz)*sin(axis)) / .85;
      target[1]=grade(target);
      mid[1]=max(.004,grade(mid));
      ends.push(target);middle.push(mid);hinges.push(hinge);
    }
    // Ruptured wedge gaps and a light-catching bevel along the two sides.
    function expand(points,cutback) {
      const left=points[0], right=points[width];
      return [
        shift(mix(left,points[1],cutback),-.018),
        mix(left,points[1],cutback+.155),
        ...points.slice(1,width),
        mix(right,points[width-1],cutback+.155),
        shift(mix(right,points[width-1],cutback),-.018)
      ];
    }
    const face=expand(ends,.235);
    const mid=expand(middle,.167);
    const far=expand(hinges,.058);
    const grid=[
      face.map(p=>shift(p,-.028)),
      face.map((p,k)=>mix(p,mid[k],.105)),
      mid,
      far
    ];
    const last=far.length-1;
    for(let row=0;row<3;row++) for(let col=0;col<last;col++) {
      const a=grid[row][col],b=grid[row][col+1],c=grid[row+1][col+1],d=grid[row+1][col];
      const bevel=!row || col===0 || col===last-1;
      const colour=bevel ? tint(0x626972,rnd(.78,1.15)) : tint(localGrey,rnd(.967,1.03));
      quad(slab,a,b,c,d,colour,up,asphalt);
      quad(slab,...[a,b,c,d].map(p=>shift(p,-.176)),0x28282b,down);
    }
    const boundary=[...grid[0],grid[1][last],grid[2][last],...far.slice().reverse(),grid[2][0],grid[1][0]];
    const section=[boundary,boundary.map(p=>shift(p,-rnd(.035,.063))),boundary.map(p=>shift(p,-.148)),boundary.map(p=>shift(p,-.176))];
    for(let i=0;i<boundary.length;i++) {
      const j=(i+1)%boundary.length;
      const a=boundary[i], b=boundary[j], normal=[a[2]-b[2],0,b[0]-a[0]];
      for(let k=0;k<3;k++) {
        const c=tint([0x394049,0x252b30,0x50483e][k],rnd(.77,1.24));
        quad(fracture,section[k][i],section[k][j],section[k+1][j],section[k+1][i],c,normal,cut);
      }
    }
    start+=width;
  }

  // Clip road paint, cracks and wear to the actual broken top faces. This
  // carries the original markings up the tilted plates and across the bevels.
  const at = (x,z) => [x,0,z];
  const height = (s,a) => {
    const {p,q,r}=s;
    return p[1]+((q[1]-p[1])*cross(r,p,a)+(r[1]-p[1])*cross(p,q,a))/cross(p,q,r);
  };
  function findSurface(list,x,z) {
    const t=at(x,z);
    let top=-Infinity;
    for(const s of list) {
      if(x<s.minX || x>s.maxX || z<s.minZ || z>s.maxZ) continue;
      if(cross(s.p,s.q,t)<=0 && cross(s.q,s.r,t)<=0 && cross(s.r,s.p,t)<=0)
        top=max(top,height(s,t));
    }
    return top;
  }
  function transfer(b,polygon,colour,bias=.004) {
    const xs=polygon.map(p=>p[0]), zs=polygon.map(p=>p[2]);
    const xl=min(...xs), xr=max(...xs), z0=min(...zs), z1=max(...zs);
    for(const s of asphalt) {
      if(xr<s.minX || xl>s.maxX || z1<s.minZ || z0>s.maxZ) continue;
      let poly=polygon;
      for(const [u,v] of [[s.p,s.q],[s.q,s.r],[s.r,s.p]]) {
        const clipped=[];
        for(let i=0;i<poly.length;i++) {
          const p=poly[i],q=poly[(i+1)%poly.length];
          const dp=cross(u,v,p), dq=cross(u,v,q);
          if(dp<=0) clipped.push(p);
          if((dp<0 && dq>0) || (dp>0 && dq<0)) clipped.push(mix(p,q,dp/(dp-dq)));
        }
        poly=clipped;
        if(poly.length<3) break;
      }
      if(poly.length<3) continue;
      const pts=poly.map(p=>[p[0],height(s,p)+bias,p[2]]);
      for(let i=1;i<pts.length-1;i++)
        if(abs(cross(pts[0],pts[i],pts[i+1]))>1e-7) tri(b,pts[0],pts[i],pts[i+1],colour);
    }
  }
  function stroke(b,p,q,w0,w1,c,bias) {
    const dx=q[0]-p[0],dz=q[2]-p[2],n=hypot(dx,dz);
    if(n<.0001) return;
    const off=(v,w)=>at(v[0]-dz*w/n,v[2]+dx*w/n);
    transfer(b,[off(p,w0),off(p,-w0),off(q,-w1),off(q,w1)],c,bias);
  }
  for(const [x,width,col] of [[-.031,.171,0xedb23d],[.257,.171,0xecac36],[-2.844,.112,0xc7c9bc],[2.844,.112,0xc7c9bc]]) {
    const l=x-width/2,r=x+width/2;
    const stripe=(a,b,c,h)=>transfer(markings,[at(a,-Z),at(b,-Z),at(b,Z),at(a,Z)],c,h);
    stripe(l,r,tint(col,.68),.003);
    stripe(l+.013,r-.009,col,.005);
    for(let i=0;i<66;i++) {
      const u=rnd(l-.004,r+.004),z=rnd(-Z,Z);
      const w=rnd(.003,.014),len=rnd(.008,.07);
      stroke(breakup,at(u,z),at(u+rnd(-.025,.025),z+len),w,.001,
        rnd()<.76 ? tint(roadGrey,rnd(.8,1.15)) : tint(col,rnd(.55,1.24)),.0069);
    }
    for(let i=0;i<15;i++) {
      const sign=pick([-1,1]), u=x+sign*(width/2+.006),z=rnd(-Z,Z);
      transfer(breakup,[at(u,z-.025),at(u-sign*rnd(.018,.06),z),at(u,z+rnd(.03,.136))],roadGrey,.0076);
    }
  }

  // Paired tire scars, scuffed down to the aggregate on one side.
  for(const x of [-2.39,-.895]) {
    for(let i=0;i<6;i++) {
      const a=x+i*.033, z=-Z+rnd(0,.39), end=rnd(-1.94,-1.03);
      stroke(smoke,at(a,z),at(a+.095,end),rnd(.008,.019),rnd(.002,.012),
        tint(0x29333a,rnd(.8,1.36)),.00165 + .00012*i);
    }
  }
  function branch(origin,a,len,width,fork) {
    let p=origin,angle=a;
    const n=Math.ceil(len/.123);
    for(let j=0;j<n;j++) {
      angle=a+rnd(-.57,.57);
      const step=len/n*rnd(.75,1.27);
      const q=at(p[0]+cos(angle)*step,p[2]+sin(angle)*step);
      const w=width*(1-j/n);
      stroke(cracks,p,q,w,w*.64,0x171c20,.009);
      if(w>.013) {
        const edge=p=>at(p[0]-sin(angle)*w,p[2]+cos(angle)*w);
        stroke(cracks,edge(p),edge(q),.0045,.0012,0x707476,.0093);
      }
      if(fork && j===Math.floor(.4*n))
        branch(p,angle+pick([-1,1])*rnd(.72,1.29),len*rnd(.3,.58),width*.39,false);
      p=q;
    }
  }
  start=0;
  for(const [width] of wedges) {
    const a=angles[start], p=front[start];
    const length=min((X-Math.sign(cos(a))*cx)/abs(cos(a)),(Z-Math.sign(sin(a))*cz)/abs(sin(a)))-hypot(p[0]-cx,p[2]-cz);
    branch(p,a+rnd(-.26,.26),length*rnd(.5,1.34),rnd(.016,.032),true);
    if(rnd()<.71) {
      const k=start+Math.floor(width*.47);
      const t=angles[k];
      branch(polar(t,lip[k]+.05,0),t+rnd(-.46,.49),rnd(.29,.69),rnd(.009,.017),false);
    }
    start+=width;
  }

  // Dots of light basalt and pale crushed stone in the exposed edges.
  for(const {p,q,r} of cut) {
    const u=new T.Vector3().subVectors(new T.Vector3(...q),new T.Vector3(...p));
    const v=new T.Vector3().subVectors(new T.Vector3(...r),new T.Vector3(...p));
    const n=new T.Vector3().crossVectors(u,v);
    const count=Math.floor(n.length()*41+rnd());
    n.normalize();
    for(let j=0;j<count;j++) {
      const t=mix(mix(p,q,rnd(.14,.86)),r,rnd(.08,.81));
      const base=new T.Vector3(...t).addScaledVector(n,.002);
      const w=rnd(.007,.033);
      const pt=(x,y)=>base.clone().addScaledVector(new T.Vector3(-n.z,0,n.x),x*w)
        .addScaledVector(new T.Vector3(0,1,0),y*w).toArray();
      const cols=t[1]<-.165 ? [0x3d3531,0x917a61,0x554739,0x75634f] :
        [0x515357,0x6b6962,0x3f4245,0x232529,0x898780];
      const points=[pt(-1,0),pt(.43,.51),pt(.83,-.45)],colour=pick(cols);
      if(points.every(p=>abs(p[0])<=X && abs(p[2])<=Z))
        tri(chips,...points,colour,n.toArray());
    }
  }
  for(let i=0;i<820;i++) {
    const x=rnd(-X+.035,X-.035),z=rnd(-Z+.032,Z-.032);
    if(hypot(x-cx,z-cz)<1.21) continue;
    const w=rnd(.005,.025),d=w*rnd(.4,1.16);
    const tinting=pick([0x707576,0x5a6368,0x343c42,0x586067,0x303940]);
    transfer(grit,[at(x-w,z),at(x+w*.24,z+d),at(x+w,z-d*.42)],tint(tinting,rnd(.79,1.12)),.0081);
  }

  // Irregular clipped rocks, with their lowest vertices sunk into the
  // sampled surface. Dark plates thrown back into the pit contrast with clay.
  function stone(x,z,w,d,h,a,col,tar=false,paint=false) {
    const top=max(findSurface(soil,x,z),findSurface(asphalt,x,z));
    if(!Number.isFinite(top)) return;
    const place=(u,v,y)=>[x+u*w*cos(a)-v*d*sin(a),top+y*h,z+u*w*sin(a)+v*d*cos(a)];
    const low=[],high=[],n=tar?6:5;
    const dx=rnd(-.26,.26),dz=rnd(-.2,.2);
    for(let k=0;k<n;k++) {
      const t=turn*(k+rnd(-.12,.12))/n, l=rnd(.77,1.17), u=cos(t)*l,v=sin(t)*l;
      const taper=tar ? .92 : rnd(.54,.85);
      low.push(place(u,v,-.33+u*dx+v*dz));
      high.push(place(u*taper,v*taper,.78+u*dx+v*dz+(tar?0:rnd(-.26,.21))));
    }
    const bottom=place(0,0,-1.03), cap=place(.03,-.08,tar?.78:1.08);
    for(let k=0;k<n;k++) {
      const j=(k+1)%n,p=low[k],q=low[j];
      const out=[p[0]-x+q[0]-x,0,p[2]-z+q[2]-z];
      quad(rubble,p,q,high[j],high[k],tint(col,rnd(.54,.84)),out);
      tri(rubble,cap,high[k],high[j],tint(col,rnd(.89,1.14)));
      tri(rubble,bottom,p,q,tint(col,.48),down);
      if(paint) {
        // Part of the old centre line survives on a displaced fragment.
        const dist=v=>(v[0]-x)*cos(a)+(v[2]-z)*sin(a)-.14*w;
        const piece=[], poly=[cap,high[k],high[j]];
        for(let m=0;m<3;m++) {
          const u=poly[m], v=poly[(m+1)%3], du=dist(u),dv=dist(v);
          if(du>=0) piece.push(shift(u,.004));
          if(du*dv<0) piece.push(shift(mix(u,v,du/(du-dv)),.004));
        }
        for(let i=1;i<piece.length-1;i++) tri(markings,piece[0],piece[i],piece[i+1],0xe3aa38);
      }
    }
  }
  for(let i=0;i<246;i++) {
    const a=rnd(0,turn);
    const radius=i<76 ? rnd(.14,1.39) : rnd(1.36,2.83);
    const [x,,z]=polar(a,radius,0);
    const w=.018+Math.pow(rnd(),2.6)*(radius<1.36?.096:.073);
    const c=radius<.75 ? pick([0x72513d,0x423631,0x513e30,0x333438]) :
      pick([0x9e744c,0x806349,0xb58a62,0x746052,0x6b5a4b,0x353a3e,0x52565a]);
    stone(x,z,w,w*rnd(.5,1.11),w*rnd(.57,1.32),a+rnd(-1,1),c);
  }
  for(const [x,z,w,d,h,a] of [
    [-.75,-.34,.22,.12,.15,.52],[.39,-.16,.174,.095,.14,-1.1],
    [-.41,.38,.247,.164,.16,1.27],[.05,.66,.121,.082,.088,.72],
    [-1.77,1.48,.16,.101,.085,.87],[-1.62,1.76,.111,.083,.069,.37],
    [1.86,-.68,.196,.113,.131,-.41],[1.93,-.42,.093,.064,.068,.59],
    [-1.04,-2.18,.212,.112,.113,-.53],[.77,2.33,.212,.112,.122,.45],
    [.88,2.541,.106,.082,.062,1.12],[2.134,1.614,.139,.105,.106,-.05]
  ]) stone(x,z,w,d,h,a,pick([0x42484c,0x535b5d,0x333a40,0x474c52]),true,x===-.41);

  // Fine sprays of ochre dust thin out with distance from the fracture.
  for (let i=0;i<19;i++) {
    const angle=rnd(0,turn), reach=rnd(1.85,2.79);
    for (let j=0;j<15;j++) {
      const a=angle+rnd(-.09,.09),r=rnd(1.18,reach);
      const w=rnd(.005,.04)*(1.65-r*.39),l=rnd(.02,.16);
      const colour=pick([0x6f6154,0x94806b,0x393536,0x4b443f,0x856c51]);
      transfer(smoke,[polar(a-w/r,r,0),polar(a+w/r,r+w,0),polar(a,r+l,0)],colour,.0086);
    }
  }
  for(let i=0;i<76;i++) {
    const a=rnd(0,turn),[x,,z]=polar(a,rnd(.87,1.49),0);
    const w=rnd(.018,.067);
    stone(x,z,w,w*rnd(.53,1.12),w*rnd(.8,1.51),a,
      pick([0x715139,0x8d6646,0x514334,0xb1865c,0x4a4945,0x393633]));
  }

  const shoe=batch('Recessed marker housings','Housing');
  const lens=batch('Amber cat eyes','Reflector');
  for(const z of [-2.79,2.79]) {
    const ring = (w,d,y)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,dz])=>[.113+x,y,z+dz]);
    const a=ring(.052,.079,0), b=ring(.042,.046,.027);
    quad(shoe,...b,0x84837c);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(shoe,a[i],a[j],b[j],b[i],0x393c3d);
    }
    for(const sign of [-1,1]) {
      const p=(x,d,y)=>[.113+x,y,z+d*sign];
      quad(lens,p(-.034,.074,.007),p(.034,.074,.007),p(.032,.052,.025),p(-.032,.052,.025),0xff9410);
    }
  }
  for (const b of batches.values()) {
    if(!b.coords.length) continue;
    // Soot clings to the inner lip. Dust also dulls the paint and settles
    // unevenly across the old asphalt. Keep the outer seams clean to tile.
    if (b.name.startsWith('Heaved') || b===markings || b===apron) {
      const dust=tint(0x96816a);
      for(let i=0;i<b.coords.length;i+=3) {
        const x=b.coords[i]-cx,z=b.coords[i+2]-cz;
        const r=hypot(x,z),a=Math.atan2(z,x);
        const edge=r+.1*sin(7*a)+.05*cos(a*11);
        const soot=min(1,max(0,(1.79-edge)/.5));
        const film=max(0,1-abs(edge-1.79)/.68)*(.17+.098*cos(a*12));
        const c=new T.Color().fromArray(b.colors,i).lerp(dust,film).multiplyScalar(1-soot*.54);
        c.toArray(b.colors,i);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.coords,3));
    g.setAttribute('color',new T.Float32BufferAttribute(b.colors,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    g.computeVertexNormals();
    const mesh = new T.Mesh(g,b.material);
    mesh.name=b.name;
    road.add(mesh);
  }
  return road;
}
