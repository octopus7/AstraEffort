import * as THREE from 'three';

// The Regalia of the Undertow. Model coordinates are in decimetres, with the
// centre line along Y and the carved face of the sea king looking along +Z.
export const view = [0.24, 0.10, 1];

const PI = Math.PI, TAU = 2 * PI;
const { sin, cos, max, min, abs, pow } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const color = c => c.isColor ? c.clone() : new THREE.Color(c);
const tint = (c, f) => color(c).multiplyScalar(f);
const mix = (a, b, t) => color(a).lerp(color(b), min(1, max(0, t)));
const gradient = (...list) => t => {
  const f = min(1, max(0, t)) * (list.length - 1);
  const i = min(Math.floor(f), list.length - 2);
  return mix(list[i], list[i+1], f-i);
};
const add = (a, b, s=1) => a.clone().addScaledVector(b, s);
const sub = (a, b) => a.clone().sub(b);
const cross = (a, b) => a.clone().cross(b).normalize();
const unit = a => a.clone().normalize();
const point = (p,c) => ({p,c});
const axial = V(0,1,0), forward = V(0,0,1);
const mirrored = (pts, side) => pts.map(([x,...tail])=>[side*x,...tail]);

export function createProp(){
  const prop = new THREE.Group();
  prop.name = 'Regalia of the Undertow';
  const batches = new Map();
  function material(name, metalness, roughness, extra={}) {
    const mat = new THREE.MeshStandardMaterial({
      name, metalness, roughness, vertexColors:true, ...extra
    });
    batches.set(mat,{pos:[],nor:[],uv:[],rgb:[],idx:[]});
    return mat;
  }
  const steel = material('Pearlescent tide steel', .60, .255);
  const gold = material('Chased honey gold', .68, .285);
  const brass = material('Antiqued bronze recesses', .58, .37);
  const enamel = material('Deep lapis cloisonne', .38, .265);
  const wood = material('Blue-black lacquered ash', .26, .34);
  const grip = material('Indigo stingray leather', .07, .57);
  const scales = material('Jade and malachite dragon scales', .28, .325);
  const folds = material('Shadow beneath the dragon scales', .20, .44);
  const coral = material('Polished living vermilion coral', .08, .385);
  const ivory = material('Whalebone and fangs', .13, .335);
  const crystal = material('Faceted lagoon beryl', .35, .145, {emissive:0x00565a,emissiveIntensity:.38});
  const eyes = material('Amber dragon eyes', .14, .18, {emissive:0xff5403,emissiveIntensity:.56});
  const obsidian = material('Polished obsidian', .19, .22);

  // Surface patches share buffers by finish. At a polished arris the adjacent
  // patches have their own normals, while a rolled lip uses a continuous patch.
  function grid(mat, rows, cols, fn, loop=false, flip=false){
    const {pos,nor,uv,rgb,idx}=batches.get(mat);
    const k=pos.length/3, stride=cols+1;
    const at=(i,j)=>k+i*stride+j;
    const p=[];
    for(let i=0;i<=rows;i++){
      p[i]=[];
      for(let j=0;j<=cols;j++){
        const u=j/cols, v=i/rows, pt=fn(u,v,i,j), c=pt.c.isColor?pt.c:color(pt.c);
        p[i][j]=pt.p;
        pos.push(pt.p.x,pt.p.y,pt.p.z);
        rgb.push(c.r,c.g,c.b);
        uv.push(u,v);
        if(i<rows&&j<cols){
          const a=at(i,j), b=a+1, d=a+stride, e=d+1;
          if(flip) idx.push(a,d,b,d,e,b);
          else idx.push(a,b,d,d,b,e);
        }
      }
    }
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const u=sub(p[i][j===cols?(loop?1:cols):j+1],p[i][j===0?(loop?cols-1:0):j-1]);
      const v=sub(p[min(i+1,rows)][j],p[max(0,i-1)][j]);
      const n=flip?cross(v,u):cross(u,v);
      if(n.lengthSq()<.1)n.copy(forward);
      nor.push(n.x,n.y,n.z);
    }
  }
  function oval(mat, xyz, radius, c, roll=0, sides=18, rings=10){
    const [x,y,z]=xyz, [rx,ry,rz]=radius;
    const ca=cos(roll),sa=sin(roll);
    grid(mat,rings,sides,(u,v)=>{
      const a=TAU*u-PI,b=PI*(v-.5)*.9999;
      const dx=rx*sin(a)*cos(b), dy=ry*sin(b);
      const shade=typeof c==='function'?c(v):tint(c,.74+.32*v);
      return point(V(x+dx*ca-dy*sa,y+dx*sa+dy*ca,z+rz*cos(a)*cos(b)),shade);
    },true);
  }
  function lathe(mat,profile,c,sides=24,flute=0,depth=0){
    grid(mat,profile.length-1,sides,(u,v,i)=>{
      const a=TAU*u-PI, [y,r,f=1]=profile[i];
      const k=flute?cos(flute*a):0;
      const radius=r*(1+depth*k);
      const base=typeof c==='function'?c(v):c;
      return point(V(radius*sin(a),y,radius*cos(a)),tint(base,f*(.97+.075*k+.04*cos(a*3))));
    },true);
  }
  function band(y,h,r,bottom=.86,c=0xf2b752){
    const b=min(.047,h*.21),lo=y-.5*h,hi=y+.5*h;
    lathe(gold,[[lo,r*bottom,.52],[lo,r-b,.65],[lo+b,r,1.12],[hi-b,r,.95],
      [hi-.25*b,r-.55*b,1.28],[hi,r-b,1.13],[hi,r*bottom,.73]],c);
  }
  function path(controls,steps=3){
    const curve=new THREE.CatmullRomCurve3(controls.map(c=>V(...c)));
    const count=(controls.length-1)*steps;
    const frames=[];
    let front=forward;
    for(let i=0;i<=count;i++){
      const t=i/count,p=curve.getPoint(t),a=curve.getTangent(t);
      if(abs(a.dot(front))>.996)front=abs(a.y)>.97?V(1,0,0):axial;
      const x=cross(a,front);
      front=cross(x,a);
      const k=min(controls.length-2, Math.floor(i/steps)), f=i/steps-k;
      const c=controls[k],d=controls[k+1];
      const r=c[3]*(1-f)+d[3]*f, s=(c[4]??c[3])*(1-f)+(d[4]??d[3])*f;
      frames.push({p,a,x,z:front,r,s,t});
    }
    return frames;
  }
  const radial = (frame,angle,dr=0) => add(add(frame.p,frame.x,sin(angle)*(frame.r+dr)),frame.z,cos(angle)*(frame.s+dr));
  function pipe(mat,controls,c,sides=9,steps=3){
    const frames=path(controls,steps);
    grid(mat,frames.length-1,sides,(u,v,i)=>{
      const a=TAU*u-PI, base=typeof c==='function'?c(v):c;
      return point(radial(frames[i],a),tint(base,.91+.10*cos(a)));
    },true);
    // End caps sit inside fittings for most strokes. Round the few exposed
    // tips by tapering their cross sections in the profile itself.
    for(const i of [0,frames.length-1]){
      const f=frames[i], base=typeof c==='function'?c(f.t):c;
      if(f.r>.014)grid(mat,1,sides,(u,v)=>point(f.p.clone().lerp(radial(f,TAU*u-PI),.0001+v*.9999),base),true,i!==0);
    }
    return frames;
  }
  const amber=gradient(0x8f471f,0xffb739,0xffe39a);
  const sea=gradient(0x023650,0x08758a,0x39cfbd);
  const pearl=gradient(0x9e6334,0xffdd91,0xfff6d4);
  const ink=0x14203b;

  // A rose cut with an outline of twice as many vertices as its table.
  function jewel(x,y,z,w,h,depth,dir=1,kind='blue',n=8,angle=0){
    const palette=kind==='red'?[0x771f34,0xd23839,0xff7342,0xffae74]:
      [0x026986,0x00a9be,0x34efdc,0x9afff3];
    const mat=kind==='red'?coral:crystal;
    const rings=[[.001,.01],[.72,.40],[1,.65],[1.12,.95],[1.21,1.012],[1.36,.84],[1.41,.16],
      [1.35,-.32],[.88,-1.37],[.002,-1.44]];
    const ringPointAt=(k,a,rings)=>{
      const [r,f]=rings[k], t=a+angle;
      return V(x+w*r*sin(t),y+h*r*cos(t),z+depth*f*dir);
    };
    grid(gold,rings.length-1,n,(u,v,i)=>point(ringPointAt(i,u*TAU,rings),[0x8c3e1a,0xdf903c,0xffc561,0xffe395,0xffdc71,0xd57d2d,0x843a1e,0xc26e29,0x9c5022,0x72351c][i]),true,dir<0);
    const cut=[[.008,1.55],[.42,1.49],[1,.85]];
    for(let i=0;i<n;i++){
      const a=i/n*TAU,b=(i+1)/n*TAU,l=[2,1,2,3,1,2,1,0];
      const v1=palette[l[i%8]], v2=palette[l[(i+1)%8]];
      grid(mat,1,1,(u,v)=>point(ringPointAt(v,a+u*(b-a),cut),v?palette[1]:palette[2]),false,dir<0);
      grid(mat,1,1,(u,v)=>point(ringPointAt(1+v,a+u*(b-a),cut),v?(u?v2:v1):palette[2]),false,dir<0);
    }
  }

  // Each station follows both cutting edges and the high central arris. The
  // swept barbs therefore carry the same bevel as the tip. The groove is
  // narrowest at the point and opens into the blue enamel of the socket.
  function forge(rows,side,mid){
    const butt=rows[0][3]<0;
    const blue=gradient(0x0c2846,0x084369,0x057e9c,0x18b8c1,0x77dbde,0xeffff6);
    const silver=gradient(0xaf5d32,0xeb9e39,0xfcd380,0x9dd6ec,0xf5f8ef,0xe7fcff);
    const stops=[0,.084,.33,.60,.647,.704,1];
    const heights=[1,.94,.70,.46,.43,.398,.018];
    function vertex(row,half,j,face){
      const [a,b,x,y,d,e,h]=row, left=half<0;
      const k=stops[j];
      return V(side*(x+((left?a:d)-x)*k),y+((left?b:e)-y)*k,face*h*heights[j]);
    }
    for(const face of [1,-1])for(const half of [-1,1]){
      const light=half*side*face<0;
      for(let q=0;q<stops.length-1;q++){
        grid(steel,rows.length-1,1,(u,v,i,j)=>{
          const row=rows[i];
          const t=butt?.249+(-12.72-row[3])*.222:(row[3]-(mid?6.75:4.5))/(mid?9.1:8.3);
          const base=blue(t);
          const edge=silver(min(1,t*1.53+.1));
          const glow=1+.09*sin(v*17+u*.45)+.045*cos(v*37);
          let c;
          if(q===0)c=mix(base,edge,j?.18:.63);
          if(q===1)c=tint(base,j?.86:1.15);
          if(q===2)c=tint(base,j?.67:.85);
          if(q===3)c=mix(base,0x10213e,.50*(1-t));
          if(q===4)c=tint(edge,j?1.1:.83);
          if(q===5)c=tint(edge,j?1.14:.78);
          const f=light?(q===5?1.08:1.13):(q===5?.84:.66);
          return point(vertex(row,half,q+j,face),tint(c,f*glow));
        },false,side*half*face<0);
      }
      if(face===1)grid(steel,rows.length-1,1,(u,v,i,j)=>
        point(vertex(rows[i],half,6,j?1:-1),0xcbe9e8),false,side*half>0);
      // Fine forged grain inside the fuller, kept off the silver edge.
      if(!butt)for(const [w,q,k,o] of [[.058,2,1,.739],[.028,2,0,.498],[.066,1,1,.528]]){
        const from=mid?6+k:9+k;
        grid(steel,3,1,(u,v,i)=>{
          const row=rows[from+i];
          const A=vertex(row,half,q,face),B=vertex(row,half,q+1,face);
          const p=A.lerp(B,.79*o+(.5-u)*w*(.02+sin(v*PI))+.23*cos(PI*v));
          p.z+=face*.0027;
          return point(p,tint(0x83e2db,(.37+.59*v)*(half*face*side>0?.69:1.01)));
        },false,side*half*face>0);
      }
    }
  }
  forge([
    [-.76,4.98, 0,4.98, .76,4.98,.57],
    [-.78,6.40, 0,6.36, .78,6.40,.62],
    [-.65,7.38, 0,7.56, .65,7.38,.49],
    [-.51,8.24, 0,8.68, .51,8.24,.41],
    [-.55,8.85, 0,9.58, .55,8.85,.39],
    [-.69,9.41, 0,10.34, .69,9.41,.41],
    [-1.47,8.82, 0,10.75, 1.47,8.82,.44],
    [-1.35,9.68, 0,11.19, 1.35,9.68,.40],
    [-1.04,10.82, 0,11.82, 1.04,10.82,.34],
    [-.70,12.1, 0,12.60, .70,12.1,.285],
    [-.43,13.4, 0,13.6, .43,13.4,.19],
    [-.20,14.66, 0,14.76, .20,14.66,.11],
    [-.006,15.89, 0,15.89, .006,15.89,.006],
  ],1,true);
  const fluke=[
    [.28,5.78, .56,4.95, .92,3.76,.48],
    [.94,6.00, 1.35,5.06, 1.70,3.96,.56],
    [1.45,6.15, 2.02,5.32, 2.65,4.25,.565],
    [2.14,6.38, 2.72,5.65, 3.40,4.64,.545],
    [2.64,6.74, 3.24,6.13, 3.93,5.12,.50],
    [2.99,7.13, 3.62,6.72, 4.35,5.77,.47],
    [3.20,7.61, 3.89,7.33, 4.60,6.44,.44],
    [3.28,8.10, 4.07,7.88, 5.38,5.85,.425],
    [3.25,8.58, 4.12,8.47, 5.18,7.14,.403],
    [3.13,8.99, 4.10,9.19, 4.98,8.19,.37],
    [3.01,9.16, 4.06,9.77, 4.86,9.05,.356],
    [2.57,8.76, 4.02,10.01, 4.72,9.78,.33],
    [2.98,9.74, 3.93,10.55, 4.50,10.48,.292],
    [3.25,10.66, 3.84,11.1, 4.23,11.26,.241],
    [3.42,11.59, 3.72,11.8, 3.92,11.91,.17],
    [3.54,12.84, 3.546,12.84, 3.552,12.84,.006],
  ];
  for(const side of [-1,1]){
    forge(fluke,side,false);
    const stroke=(mat,pts,c,n=9,k=3)=>pipe(mat,mirrored(pts,side),c,n,k);
    // The lower prong curls into a second, smaller wave.
    stroke(gold,[[.44,4.56,0,.43],[1.68,4.3,0,.51],[2.72,4.29,0,.36],[3.65,4.51,0,.18],[4.38,4.92,0,.008]],amber,14);
    stroke(enamel,[[.85,4.72,0,.71,.44],[1.94,4.49,0,.64,.31],[2.88,4.02,0,.41,.27],[3.66,3.94,0,.25,.185],[4.26,4.12,0,.13,.11],[4.68,4.52,0,.008]],sea,14);
    stroke(gold,[[1.61,4.11,0,.10],[2.78,3.65,0,.115],[3.66,3.68,0,.088],[4.27,3.99,0,.072],[4.68,4.52,0,.006]],amber,9);
    for(const face of [1,-1]){
      const g=(m,pts,c,s=9)=>stroke(m,pts.map(([x,y,z,...r])=>[x,y,z*face,...r]),c,s);
      // Raised gill with a split quill in the centre.
      g(enamel,[[.67,4.91,.43,.28,.21],[1.66,4.96,.46,.67,.26],[2.56,5.44,.44,.56,.24],
        [3.30,5.99,.414,.34,.193],[3.85,6.79,.39,.194,.135],[4.11,7.57,.398,.08,.065],[4.18,8.27,.417,.005]],gradient(0x051b33,0x163965,0x046a89),14);
      g(gold,[[1,5.54,.49,.13],[1.84,5.78,.46,.132],[2.54,6.08,.44,.1],[3.24,6.56,.438,.074],
        [3.75,7.30,.424,.045],[4.00,8.07,.43,.008]],amber);
      g(gold,[[1.33,4.32,.47,.14],[2.10,4.58,.484,.143],[2.88,5.04,.48,.127],
        [3.51,5.7,.435,.098],[3.99,6.63,.39,.075],[4.45,7.75,.31,.006]],amber);
      g(gold,[[1.54,4.85,.64,.075],[2.26,5.04,.704,.145,.083],[2.87,5.49,.65,.117,.076],
        [3.36,6.04,.622,.079,.055],[3.80,6.81,.536,.005]],gradient(0xfac562,0xf9d57b,0xf4f8cb));
      g(gold,[[3.99,7.27,.48,.040],[4.10,7.96,.444,.085,.061],[4.14,8.66,.4,.06,.038],[4.05,9.53,.355,.008]],amber);
      g(gold,[[.42,6.48,.532,.17],[.68,7.07,.41,.134],[.63,7.55,.333,.10],[.42,8.26,.228,.006]],amber);
    }
  }
  for(const face of [1,-1]){
    pipe(gold,[[0,6.16,.62*face,.39,.17],[0,7.40,.51*face,.32,.145],
      [0,8.45,.45*face,.112,.08],[0,9.28,.42*face,.058,.048],[0,9.99,.42*face,.008]],amber,10);
    jewel(0,7.48,.615*face,.31,.64,.178,face,'blue',6);
    jewel(0,10.61,.445*face,.128,.343,.069,face,'blue',4);
  }
  // A fluted lacquer shaft, with two ferrules and a counterweight in the
  // shape of a smaller, inverted leaf blade.
  lathe(wood,[[-12.91,.28],[-12.4,.425],[-11.94,.436],[-11.21,.38],[-10.23,.355],
    [-9.45,.379],[-4.22,.382],[-3.48,.386],[-2.17,.435],[-1.65,.415],
    [.91,.421],[3.78,.49],[4.8,.71],[5.68,.61]],gradient(0x061738,0x143b56,0x194765,0x135779),48,12,.038);
  for(const [y,sign] of [[-10.04,-1],[-4.44,1]]){
    const y0=y-.37,y1=y+.37;
    lathe(brass,[[y0,.36],[y0+.09,.465],[y-.16,.483],[y,.488],[y+.16,.483],[y1-.09,.465],[y1,.36]],
      gradient(0xa75924,0xed9633,0xffcc64));
    band(y-sign*.255,.16,.546);
    band(y+sign*.22,.135,.532);
    band(y+sign*.472,.092,.423);
    lathe(enamel,[[y-.168,.478],[y-.14,.511],[y+.114,.511],[y+.15,.478]],gradient(0x15445d,0x20b3ae));
    for(const face of [1,-1])jewel(0,y,.504*face,.105,.116,.045,face,'red',4);
  }
  // Eight overlapping turns of leather with a skived rolled edge.
  lathe(grip,[[-9.765,.411],[-9.67,.476],[-9.18,.488],[-6.3,.468],[-4.72,.47]],ink);
  const weave=[[-.499,.462,.25],[-.41,.509,.54],[-.325,.515,.99],[.15,.526,1.11],[.204,.529,1.42],
    [.245,.525,.71],[.30,.524,1.18],[.36,.518,.72],[.416,.51,.98],[.50,.462,.44]];
  grid(grip,weave.length-1,8*28,(u,v,i)=>{
    const [t,r,d]=weave[i],a=TAU*8*u;
    const y=max(-9.75,min(-4.70,-10.10+(5.78*u)+t*.71));
    const trim=min(1,(y+9.75)*16,(-4.7-y)*16);
    const radius=.435+(r-.435)*trim;
    return point(V(sin(a)*radius,y,cos(a)*radius),
      tint(mix(0x173254,0x24506a,.5+.42*sin(u*11)),d*(.95+.049*cos(11*a))));
  });
  for(const sign of [-1,1]){
    const y=sign>0?-4.76:-9.699;
    lathe(coral,[[y-.09,.456],[y-.072,.519],[y,.533],[y+.072,.519],[y+.09,.456]],gradient(0x9f2a33,0xf55240,0xff925d));
    for(const sy of [1,-1])band(y+.096*sy,.04,.518);
  }
  for(const [a,b,sign] of [[-11.935,-10.56,-1],[-3.93,-1.15,1]]){
    for(let i=0;i<8;i++){
      const angle=TAU*i/8;
      const x=sin(angle),z=cos(angle);
      const y=sign>0?b:a, dy=-sign*(b-a);
      pipe(gold,[[.41*x,y,.41*z,.041],[.41*x,y+.16*dy,.41*z,.035],
        [.387*x,y+.445*dy,.387*z,.021],[.377*x,y+.84*dy,.377*z,.005]],gradient(0xd28234,0xeab554),6,2);
    }
  }
  band(-1.60,.10,.477);
  band(-1.433,.057,.469);
  band(-1.013,.158,.544);
  lathe(enamel,[[-1.41,.418],[-1.354,.49],[-1.16,.49],[-1.02,.452]],gradient(0x039297,0x21e4c8));
  lathe(enamel,[[-.99,.47],[-.82,.484],[-.68,.522],[-.498,.55],[.69,.476],[1.29,.438],
    [1.81,.438],[2.54,.487],[3.86,.51]],gradient(0x073044,0x216882,0x143664,0x082043),36,12,.036);
  for(const y of [1.318,1.644])band(y,.08,.483);
  lathe(gold,[[1.372,.441],[1.426,.469],[1.55,.47],[1.595,.441]],gradient(0xbc6728,0xf1bf64,0xaa572a),24);
  band(-.63,.135,.573);
  band(-11.51,.083,.441);
  band(-11.77,.138,.482);
  lathe(gold,[[-12.95,.30,.55],[-12.87,.52,.66],[-12.63,.715,.87],[-12.30,.653,1.14],
    [-12.1,.543,1.06],[-11.99,.452,.96],[-11.78,.414,.54]],0xedac4f,32,8,.083);
  band(-11.967,.104,.51);
  band(-12.853,.15,.618);
  forge([
    [-.006,-15.31,0,-15.31,.006,-15.31,.006],
    [-.27,-14.45,0,-14.56,.27,-14.45,.16],
    [-.566,-13.81,0,-13.95,.566,-13.81,.28],
    [-.624,-13.44,0,-13.53,.624,-13.44,.33],
    [-.53,-13.1,0,-13.15,.53,-13.1,.29],
    [-.38,-12.72,0,-12.72,.38,-12.72,.246],
  ],1,false);
  for(const face of [1,-1]){
    jewel(0,-12.555,.686*face,.21,.336,.143,face,'blue',6);
    pipe(gold,[[0,-12.48,.72*face,.12],[0,-12.92,.506*face,.132],
      [0,-13.28,.31*face,.083],[0,-13.964,.271*face,.01]],amber,8);
  }
  for(const side of [-1,1]){
    const m=pts=>mirrored(pts,side);
    pipe(gold,m([[.385,-12.32,0,.149],[.70,-12.60,0,.153],[.796,-12.962,0,.126],[.74,-13.33,0,.081],[.56,-13.97,0,.007]]),amber,10);
    pipe(coral,m([[.49,-12.58,0,.119],[.79,-12.39,0,.166],[.881,-12.156,0,.125],[.82,-11.955,0,.029]]),
      gradient(0xad2837,0xff6648,0xffb279),10);
  }
  // Wind the guardian round the handle. The sweep frames here use the
  // handle as their local centre so the large ventral scutes stay on the
  // inner bend and the dorsal sail always faces out of the spiral.
  const neck=path([
    [-1.08,-2.19,.182,.054],[-1.46,-1.58,.18,.214],[-1.71,-.91,.16,.297],
    [-1.55,-.37,.32,.353],[-.88,.029,.72,.415],[.14,.324,1.03,.48],
    [1.00,.622,.744,.513],[1.364,.986,-.053,.532],[1.05,1.32,-.863,.565],
    [.089,1.642,-1.174,.609],[-.99,1.97,-.912,.624],[-1.44,2.30,-.034,.675],
    [-1.16,2.652,.924,.698],[-.26,2.965,1.33,.72],[.58,3.25,1.205,.753],
    [1.079,3.64,.889,.784],[.925,4.135,.781,.815],[.27,4.93,1.11,.85]
  ],8);
  for(const f of neck){
    const outward=unit(V(f.p.x,0,f.p.z));
    f.x=cross(f.a,outward); f.z=cross(f.x,f.a);
  }
  const skinTint=gradient(0x0e5264,0x043355,0x002d43,0x073951);
  grid(folds,neck.length-1,20,(u,v,i)=>point(radial(neck[i],TAU*u-PI),skinTint(v)),true);
  function skinPoint(t,a,h){
    const i=max(0,min(neck.length-1.001,t)),j=Math.floor(i);
    return radial(neck[j],a,h*neck[j].r).lerp(radial(neck[j+1],a,h*neck[j+1].r),i-j);
  }
  const plates=[
    gradient(0xffda8a,0xffb037,0xb7612d,0x713922),
    gradient(0xc5ffda,0x36d9b9,0x038889,0x03556f),
    gradient(0x99e9d5,0x00baa9,0x046b83,0x043b68),
    gradient(0x47c5ce,0x098696,0x09517c,0x073459),
    gradient(0x0a9aa7,0x0c6f8b,0x0d4367,0x102648)
  ];
  const taper=[.13,.73,.966,1,.72], lift=[.055,.136,.118,.051,.001];
  for(let b=0;b<28;b++) for(let j=-5;j<5;j++){
    const t=2+b*4.63+(abs(j)%2)*2.315;
    const belly=j>=2&&j<=4, bank=j<0?min(4,-j):min(3,1+j);
    const paint=plates[belly?0:bank];
    grid(belly?gold:scales,4,4,(u,v,i)=>{
      const k=u*2-1;
      const angle=TAU*(j+taper[i]*k*.52)/10;
      const rise=lift[i]*(1-.81*k*k);
      const p=skinPoint(t+6.02*v,angle,.012+rise);
      return point(p,tint(paint(v),(.85+.18*cos(k*1.8))*(.99+.069*cos(b*2.57+j))));
    });
  }
  // Little finlets are wider at the base and sweep towards the tail.
  for(const i of [11,18,25,32,39,46,53,60,67,74,81,88,95,102,109]){
    const r=neck[i].r;
    const f=(dt,angle,h,w,d)=>[...skinPoint(i+dt,angle,h).toArray(),r*w,r*d];
    const fin=[f(2,-.6,.81,.014,.01),f(4,-.67,.49,.194,.106),
      f(5,-.711,.168,.275,.147),f(5.25,-.782,-.15,.31,.17)];
    pipe(scales,fin,gradient(0xa9fff2,0x02aca6,0x036778,0x063355),7,2);
  }
  // Forked tail fin. Two polished spines cradle the thin membrane.
  pipe(scales,[[-1.55,-1.45,.17,.236,.179],[-1.411,-1.93,.168,.285,.177],
    [-1.362,-2.48,.066,.47,.153],[-1.572,-3.014,.03,.264,.086],[-1.55,-3.605,.069,.005]],
    gradient(0x054e71,0x00afa4,0x95f3d3),12);
  pipe(scales,[[-1.30,-1.76,.145,.159,.1],[-1.125,-2.193,.163,.218,.114],
    [-.911,-2.53,.08,.151,.083],[-.886,-3.066,.094,.006]],
    gradient(0x06617c,0x13ccb4,0xbaffdd),9);
  for(const s of [1,-1]){
    pipe(gold,[[-1.70,-.92,.16+.216*s,.032],[-1.54,-1.49,.175+.203*s,.089],[-1.47,-1.92,.164+.17*s,.101],
      [-1.70,-2.54,.055+.106*s,.096],[-1.77,-2.998,.033+.067*s,.051],[-1.55,-3.61,.072,.007]],amber,8);
    pipe(gold,[[-1.39,-2.018,.18*s+.12,.059],[-1.26,-2.458,.142*s+.07,.062],[-1.31,-2.71,.093*s+.057,.046],[-1.561,-3.46,.065,.006]],amber,7);
  }
  // Crown of red stag-horn coral. The main boughs bend back from the
  // forehead. Small end lobes give the broken fingers their pale growth tips.
  const red=gradient(0x7a2337,0xc62e3e,0xff5741,0xff7755,0xffbf8a);
  for(const s of [-1,1]){
    function bough(pts,lo,hi){
      pipe(coral,mirrored(pts,s),v=>red(lo+(hi-lo)*v),10,3);
      const [x,y,z,r]=pts[pts.length-1];
      oval(coral,[s*x,y,z],[r,r*1.06,r],red(hi),0,10,5);
    }
    bough([[.79,6.08,.77,.353],[1.09,6.48,.672,.32],[1.49,6.95,.55,.289],
      [1.757,7.45,.402,.218],[1.84,7.889,.321,.171],[1.752,8.363,.198,.105],
      [1.83,8.62,.226,.078]],0,1);
    bough([[1.35,6.84,.55,.162],[1.797,7.074,.606,.18],[2.22,7.211,.529,.145],
      [2.427,7.484,.389,.126],[2.497,7.97,.381,.078]],.26,.94);
    bough([[1.385,6.911,.575,.18],[1.238,7.406,.693,.142],[1.279,7.887,.634,.084]],.315,.9);
    bough([[1.812,7.774,.322,.135],[2.123,8.155,.336,.104],[2.228,8.576,.286,.061]],.51,1);
    bough([[2.144,7.206,.545,.11],[2.098,7.54,.715,.079],[2.157,7.764,.69,.065]],.465,.84);
    bough([[1.778,8.26,.179,.083],[1.539,8.476,.188,.059],[1.51,8.713,.208,.05]],.64,.99);
    bough([[2.42,7.45,.40,.097],[2.721,7.526,.43,.068],[2.802,7.675,.43,.055]],.53,1);
    bough([[1.284,7.303,.65,.102],[1.06,7.461,.602,.066],[.996,7.666,.556,.05]],.39,.9);
    pipe(gold,mirrored([[.83,6.1,.749,.33],[.986,6.323,.697,.406],[1.172,6.532,.658,.315],
      [1.249,6.62,.617,.351],[1.318,6.704,.592,.28]],s),amber,14,2);
  }
  // Broad forehead and tapered cheek line, then the long nasal bridge.
  function headLoft(mat,profile,paint){
    grid(mat,profile.length-1,24,(u,v,i)=>{
      const [y,w,z,d]=profile[i],a=TAU*(u-.5);
      return point(V(w*sin(a),y,z+d*cos(a)),tint(paint(v),.91+.13*cos(a*4)));
    },true);
  }
  headLoft(scales,[
    [4.001,.031,1.67,.02],[4.118,.58,1.665,.61],[4.428,.995,1.57,.842],
    [4.948,1.189,1.376,1.04],[5.34,1.293,1.251,1.05],[5.897,1.311,1.14,1.056],
    [6.221,1.237,1.035,.962],[6.552,1.053,.936,.822],[6.799,.719,.986,.653],
    [7.022,.313,.912,.351],[7.083,.013,.802,.024]
  ],gradient(0x02223a,0x075570,0x078990,0x1abeaa,0x76e8c4));
  oval(folds,[0,4.433,2.285],[.822,.504,.559],0x11162e);
  oval(scales,[0,4.091,2.216],[.686,.316,.558],sea);
  pipe(gold,[[-.707,4.35,2.502,.047],[-.429,4.133,2.656,.087],[0,4.029,2.708,.095],
    [.429,4.133,2.656,.087],[.707,4.35,2.502,.047]],pearl,10);
  headLoft(scales,[
    [4.518,.048,2.751,.035],[4.621,.481,2.75,.465],[4.808,.704,2.684,.574],
    [5.058,.65,2.586,.544],[5.251,.489,2.413,.526],[5.657,.368,2.203,.351],
    [6.093,.369,2.035,.301],[6.313,.01,1.969,.015]
  ],gradient(0x075877,0x14aca3,0x38c7b2,0x06767f,0x06516e));
  for(const s of [-1,1]){
    const quill=(m,pts,c,n=10,steps=3)=>pipe(m,mirrored(pts,s),c,n,steps);
    const ball=(m,x,y,z,r,c,a=0,n=14,k=8)=>oval(m,[s*x,y,z],r,c,a*s,n,k);
    // Spiny ruff sweeping outward from behind the jaws.
    for(const [x,y,z,a,b,d,r] of [
      [1.01,5.951,1.211, 2.476,6.706,.858,.401],
      [1.146,5.575,1.303, 2.656,5.776,1.065,.373],
      [1.013,5.111,1.316, 2.446,4.862,1.006,.416],
      [.789,4.718,1.384, 1.906,3.996,1.385,.34]]){
      quill(scales,[[x*.681,y,z,r*.84],[x,y,z,r],
        [.61*x+.39*a,.76*y+.24*b,z+.041,r*.86,r*.699],
        [.24*x+.76*a,.347*y+.653*b,d+.074,r*.42,r*.359],[a,b,d,.008]],
        gradient(0x052642,0x005270,0x069398,0x74efd0),10);
      quill(gold,[[x,y+.19,z+r*.735,.113],[(x+a)/2,(y+b)*.5+.156,(z+d)*.5+r*.68,.072],[a,b,d,.009]],amber,7);
    }
    // Sockets inset under a continuous browswept crest.
    ball(folds,.757,5.655,2.049,[.683,.407,.267],0x032c41,.478,18,9);
    ball(obsidian,.735,5.675,2.22,[.498,.25,.146],ink,.511);
    ball(eyes,.727,5.697,2.321,[.419,.172,.106],gradient(0xff6000,0xffed5a,0xffeeb1),.531,18);
    ball(obsidian,.699,5.685,2.411,[.074,.151,.043],0x111328,.049,12);
    ball(ivory,.64,5.764,2.453,[.036,.037,.016],0xffffd1,0,9,4);
    quill(scales,[[.126,5.674,2.254,.154],[.43,5.994,2.152,.269],
      [.936,6.257,1.906,.299],[1.396,6.311,1.651,.204],[1.902,6.576,1.209,.001]],
      gradient(0x0e7881,0x22c9ac,0x52dbc2),12);
    quill(gold,[[.077,5.661,2.469,.044],[.276,5.735,2.484,.113],
      [.53,6.02,2.391,.154],[.925,6.185,2.184,.162],[1.338,6.26,1.899,.097],
      [1.684,6.396,1.612,.009]],gradient(0xbb5d26,0xffce5d,0xffe698),11);
    quill(gold,[[.376,5.414,2.307,.051],[.739,5.395,2.291,.074],
      [1.074,5.615,2.174,.097],[1.373,5.988,1.925,.083],[1.712,6.108,1.638,.007]],amber,8);
    quill(scales,[[.506,5.25,2.185,.082],[.859,5.172,2.124,.193],[1.201,5.256,1.864,.275],
      [1.58,5.484,1.638,.15],[1.903,5.926,1.45,.01]],sea,10);
    quill(gold,[[.41,4.292,2.077,.131],[.645,4.079,2.036,.206],
      [.874,3.682,1.925,.127],[1.116,3.484,1.813,.008]],amber,9);
    // Nose wings, recesses and ivory fangs.
    ball(scales,.483,4.914,2.795,[.326,.279,.312],gradient(0x075474,0x1aaf9c,0x48cead),-.44);
    ball(folds,.491,4.969,3.052,[.181,.115,.076],0x072f47,-.513);
    quill(gold,[[.271,4.941,3.143,.036],[.411,5.093,3.087,.074],
      [.614,5.091,3.02,.059],[.708,4.951,3.021,.008]],pearl,8);
    quill(ivory,[[.556,4.698,2.801,.126],[.573,4.501,2.911,.099],
      [.501,4.264,2.93,.058],[.423,4.198,2.919,.005]],pearl,10);
    quill(ivory,[[.303,4.154,2.68,.065],[.275,4.24,2.747,.054],[.233,4.376,2.79,.005]],pearl,8);
    quill(gold,[[.046,4.544,3.038,.047],[.346,4.579,3.061,.067],[.712,4.778,2.96,.114],
      [.982,4.928,2.736,.079],[1.18,5.125,2.482,.009]],pearl,9);
    // Long ribbon whiskers describe the contour in front of the flukes.
    quill(gold,[[.592,4.88,2.807,.138],[1.072,4.858,2.651,.12],[1.456,4.632,2.54,.102],
      [1.698,4.276,2.429,.095],[2.116,4.103,2.311,.082],[2.494,4.268,2.236,.067],
      [2.545,4.573,2.178,.05],[2.358,4.784,2.167,.008]],
      gradient(0xad582d,0xf9b43d,0xffdd83,0xfeeed1),10,4);
    // Brow plate surround.
    quill(gold,[[0,5.96,2.39,.081],[.297,6.244,2.18,.108],
      [.383,6.541,1.943,.107],[.329,6.824,1.74,.094],[.138,7.071,1.471,.016]],amber,9);
  }
  pipe(gold,[[0,5.067,3.101,.08],[0,5.259,2.933,.115],[0,5.631,2.559,.12],[0,6.118,2.312,.074]],amber,9);
  oval(enamel,[0,6.463,1.89],[.474,.584,.333],gradient(0x033352,0x017585,0x09506d));
  jewel(0,6.426,2.196,.275,.406,.13,1,'red',6);
  pipe(scales,[[0,4.186,2.323,.32,.249],[0,3.841,2.362,.302,.193],
    [0,3.569,2.296,.163,.12],[0,3.233,2.231,.009]],sea,10);
  pipe(gold,[[0,4.055,2.616,.129],[0,3.803,2.558,.102],[0,3.235,2.238,.006]],amber,9);
  // Reverse. A small scallop shell setting unites the three blade sockets.
  oval(brass,[0,5.26,-.463],[1.646,1.499,.512],gradient(0x773620,0xc1833b,0xfbc463),0,30,12);
  oval(enamel,[0,5.25,-.634],[1.502,1.409,.462],gradient(0x052d4b,0x0c7091,0x093f68),0,30,12);
  for(let i=-5;i<=5;i++){
    const a=i*.285,x=sin(a),y=cos(a);
    pipe(gold,[[x*.328,4.833,-1.069,.128],[x*.88,5.1+y*.82,-1.008,.106],
      [x*1.295,5.23+1.25*y,-.855,.074],[x*1.528,5.35+1.344*y,-.676,.01]],
      amber,8,3);
  }
  jewel(0,5.112,-1.083,.544,.761,.276,-1,'blue',8);
  for(const s of [-1,1]){
    pipe(gold,mirrored([[.11,3.775,-.551,.133],[.604,4.064,-.892,.144],
      [1.018,4.418,-.944,.139],[1.268,4.867,-.863,.088],[1.541,5.068,-.708,.01]],s),amber,9);
    jewel(.965*s,5.22,-.97,.157,.206,.098,-1,'red',6);
  }

  for(const [material,data] of batches) {
    if(!data.idx.length)continue;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(data.pos,3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(data.nor,3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(data.rgb,3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(data.uv,2));
    geo.setIndex(data.idx);
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=material.name;
    prop.add(mesh);
  }
  prop.rotation.z=-.727;
  prop.scale.setScalar(.1);
  return prop;
}

