import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The Wayfinder's pack. All pattern dimensions below are in centimetres.
export const view = [0.49, 0.345, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = "Wayfinder's expedition pack";
  const pi = Math.PI, TAU = 2 * pi, sin = Math.sin, cos = Math.cos;
  const { abs, pow, max, min, exp, sqrt } = Math;
  const mix = (a,b,u) => a + u*(b-a);
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const xyz = v => V(v[0],v[1],v[2]);
  const sample = (n, f) => Array.from({length:n+1}, (_,i) => f(i/n));
  const part = (owner,name,x=0,y=0,z=0) => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x,y,z);
    owner.add(g);
    return g;
  };
  const dye = (name,color,roughness=.75,metalness=0) => {
    const m = new THREE.MeshStandardMaterial({name, color, roughness, metalness, vertexColors:true});
    return m;
  };
  const canvas = dye("Juniper • waxed canvas",0x216970);
  const sea = dye("Kingfisher • sun-faded canvas",0x298685);
  const shadow = dye("Deep teal • gusset and lining",0x133f49);
  const tealEdge = dye("Verdigris • folded canvas piping",0x4eaba0);
  const hide = dye("Cinnamon • oiled saddle leather",0x974326,.56);
  const saddle = dye("Cognac • burnished leather",0xb55d2e,.54);
  const ox = dye("Oxblood • leather backing",0x642e22,.6);
  const cut = dye("Leather • polished cut edge",0xe18c49,.59);
  const recess = dye("Dark welt and punch holes",0x361f23,.8);
  const stitch = dye("Flax • waxed saddle thread",0xffdb8c);
  const lace = dye("Honey • braided linen",0xffcc78,.86);
  const hemp = dye("Golden hemp • twisted rope",0xd89546,.89);
  const brass = dye("Warm brass • cast hardware",0xeba44a,.34,.62);
  const gilt = dye("Polished brass • bright edges",0xffd575,.3,.57);
  const bronze = dye("Antique bronze • patina",0x894329,.49,.55);
  const fir = dye("Midnight blue • vitreous enamel",0x103954,.3,.25);
  const stone = dye("Amazonite • compass cabochon",0x30ebcc,.19,.26);
  const wool = dye("Madder • fulled wool",0xc13b32,.89);
  const woolHi = dye("Vermilion • blanket face",0xd94331,.88);
  const woolTurn = dye("Coral • folded selvedge",0xff8060,.85);
  const woolLo = dye("Wine • wool lining",0x762232,.88);
  const paper = dye("Vellum • expedition charts",0xffdc94,.82);
  const parchment = dye("Ochre • rolled chart edges",0xc28349,.8);
  const silver = dye("Pewter • spun travel cup",0x9dbccc,.32,.65);
  const steel = dye("Pewter • interior patina",0x466476,.49,.54);
  const rim = dye("Pewter • raised and worn edges",0xd5e6ee,.26,.63);

  // Seamless dry-brush glazing and subtle cross-thread weave. Low contrast
  // keeps the fine grain from competing with the cut silhouettes.
  function wash(name,cloth,seed) {
    const n=256, rgba=new Uint8Array(n*n*4);
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const x=i*TAU/n,y=j*TAU/n;
      const warp=.3*sin(5*x+3*y+seed)+.15*cos(13*y-4*x);
      const pool=cos(3*x+warp+seed)*sin(4*y+2*x+warp)+.47*sin(9*y+3*warp)*cos(13*x-2*y);
      const dry=sin(29*y-6*x+2*warp)+.47*sin(57*y-19*x+warp);
      const fibre=cloth?cos(96*x+warp)*cos(64*y-warp):sin(49*y+12*x+3*warp);
      const b=229+11*pool+5*dry+(cloth?16:5)*fibre;
      const k=(i+n*j)*4;
      rgba[k]=min(255,b+5*pool); rgba[k+1]=min(255,b);
      rgba[k+2]=min(255,b-4*pool); rgba[k+3]=255;
    }
    const t=new THREE.DataTexture(rgba,n,n);
    t.name=name;
    t.magFilter=THREE.LinearFilter;
    t.minFilter=THREE.LinearMipmapLinearFilter;
    t.generateMipmaps=true;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.needsUpdate=true;
    return t;
  }
  const weave=wash('Two-ply canvas weave',true,.6);
  const grain=wash('Scumbled leather grain',false,1.46);
  for(const m of [sea,canvas,shadow,wool,woolHi]) m.map=weave;
  for(const m of [ox,hide,saddle]) m.map=grain;
  const soft=(d,w)=>exp(-pow(d/w,2));

  function mesh(g,geo,m) {
    const obj = new THREE.Mesh(geo,m);
    g.add(obj);
    return obj;
  }
  function paint(rgb,d) {
    rgb.push(pow(d,1.1), d, pow(d,.88));
  }
  // Sample a cloth pattern. The fourth coordinate carries painted folds and
  // contact shading. Weld coincident edge normals but retain the UV seams.
  function surface(g,m,nu,nv,at,flip=false,closeU=false,closeV=false) {
    const pos=[],uv=[],rgb=[],ix=[];
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
      const u=i/nu, v=j/nv, p=at(u,v,i,j);
      pos.push(p[0],p[1],p[2]);
      uv.push(u,v);
      paint(rgb,p[3]??1);
      if(i<nu && j<nv) {
        const a=j*(nu+1)+i, b=a+nu+1;
        if(flip) ix.push(a,b,a+1,a+1,b,b+1);
        else ix.push(a,a+1,b,a+1,b+1,b);
      }
    }
    const geo = new THREE.BufferGeometry();
    const set=(key,arr,size)=>geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,size));
    set('position',pos,3); set('uv',uv,2); set('color',rgb,3);
    geo.setIndex(ix);
    geo.computeVertexNormals();
    const n=geo.getAttribute('normal');
    function join(a,b) {
      const norm = V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,b)).normalize();
      n.setXYZ(a,norm.x,norm.y,norm.z);
      n.setXYZ(b,norm.x,norm.y,norm.z);
    }
    if(closeU) for(let j=0;j<=nv;j++) join(j*(nu+1),j*(nu+1)+nu);
    if(closeV) for(let i=0;i<=nu;i++) join(i,nv*(nu+1)+i);
    return mesh(g,geo,m);
  }
  function oval(g,m,p,r,n=10,h=6) {
    const o = mesh(g,new THREE.SphereGeometry(1,n,h),m);
    o.position.copy(xyz(p));
    o.scale.copy(xyz(r));
    return o;
  }
  function pin(g,m,p,r=.4) {
    return oval(g,m,p,[r,r,.47*r],10,5);
  }
  function path(pts,loop=false) {
    return new THREE.CatmullRomCurve3(pts.map(xyz),loop);
  }
  function cord(g,m,pts,r,n=pts.length*2,k=7,loop=false) {
    const curve = pts.length===2
      ? new THREE.LineCurve3(xyz(pts[0]),xyz(pts[1]))
      : path(pts,loop);
    return mesh(g,new THREE.TubeGeometry(curve,n,r,k,loop),m);
  }
  function stitchLine(g,pts,count,r=.08,span=.57,m=stitch) {
    const c=path(pts);
    for(let i=0;i<count;i++) {
      const a=c.getPointAt((i+.5-.5*span)/count);
      const b=c.getPointAt((i+.5+.5*span)/count);
      const o=oval(g,m,a.clone().lerp(b,.5).toArray(),[r,r,.5*a.distanceTo(b)+.035],5,3);
      o.quaternion.setFromUnitVectors(V(0,0,1),b.sub(a).normalize());
    }
  }
  function ring(g,m,p,r,t,axis='z',n=24,k=7) {
    const o = mesh(g,new THREE.TorusGeometry(r,t,k,n),m);
    o.position.copy(xyz(p));
    if(axis==='y') o.rotation.x=pi/2;
    if(axis==='x') o.rotation.y=pi/2;
    return o;
  }
  // Superellipse lofts for the inflated canvas sections and turned metal.
  function section(a,n) {
    const x=sin(a), z=cos(a), s=pow(pow(abs(x),n)+pow(abs(z),n),-1/n);
    return [s*x,s*z];
  }
  function loft(g,m,rows,n=5,steps=36,change=null) {
    return surface(g,m,steps,rows.length-1,(u,v,i,j)=>{
      const a=u*TAU, [y,w,d,l=1,zc=0] = rows[j];
      const [x,z]=section(a,n);
      const p=[w*x, y, d*z+zc, l];
      return change?change(p,a,v,x,z):p;
    },false,true);
  }
  function turn(g,m,profile,n=32) {
    return loft(g,m,profile.map(([y,r,s])=>[y,r,r,s]),2,n);
  }
  // Thick strips with eased bevels. Cross-sections follow the local tangent.
  function band(g,m,pts,width,thick=.55,axis=[1,0,0],steps=pts.length*2) {
    const c=path(pts);
    const frames=sample(steps,t=>{
      const a=c.getPoint(t), f=c.getTangent(t);
      const d=xyz(axis).cross(f).normalize(), x=f.cross(d).normalize();
      return [a,x,d];
    });
    const profile=[[-.9,1,1],[.9,1,1],[1,.55,1.08],[1,-.55,.85],
      [.9,-1,.72],[-.9,-1,.72],[-1,-.55,.85],[-1,.55,1.08],[-.9,1,1]];
    const pos=(t,s,h)=>{
      const [a,x,d]=frames[Math.round(t*steps)];
      const w=typeof width==='function'?width(t):width;
      return a.clone().addScaledVector(x,.5*w*s).addScaledVector(d,.5*h*thick).toArray();
    };
    surface(g,m,8,steps,(u,v,i)=>{
      const [s,h,l]=profile[i]; return [...pos(v,s,h),l*(.89+.11*sin(v*pi))];
    },false,true);
    for(const t of [0,1]) {
      surface(g,m,1,1,(u,v)=>pos(t,u*1.92-.96,v*1.88-.94),t===1);
    }
    return (s,h=1)=>sample(steps,t=>pos(t,s,h));
  }
  function buckle(g,x,y,z,w,h,wire=.42) {
    const b=part(g,'Forged roller buckle',x,y,z);
    const a=w/2,c=h/2,r=.72;
    const edge=[[-a+r,c,0],[a-r,c,0],[a-.17,c-.17,0],[a,c-r,0],
      [a,-c+r,0],[a-.17,-c+.17,0],[a-r,-c,0],[-a+r,-c,0],
      [-a+.17,-c+.17,0],[-a,-c+r,0],[-a,c-r,0],[-a+.17,c-.17,0]];
    cord(b,brass,edge,wire,32,8,true);
    cord(b,gilt,[[-a+.75,-c,.03],[a-.75,-c,.03]],wire*1.21,1,9);
    cord(b,gilt,[[0,.34,-.21],[0,.4,.24],[0,-c+.52,.46],[0,-c-.08,.29]],wire*.67,8,7);
    pin(b,recess,[0,.38,-.09],wire*.94);
    return b;
  }

  const sack=part(root,'Juniper canvas • frame bag');
  function crumple([x,y,z,l],a,v) {
    const f=sin(pi*v);
    const bump=(.23*sin(4*a+y*.45)+.17*sin(9*a-y*.18)+.13*cos(17*a+y*.51))*f;
    return [x+bump*sin(a),y+.23*sin(a*5+y*.2)*f,z+bump*cos(a),
      l*(1+.21*bump+.043*sin(9*a+y*.47))];
  }
  loft(sack,canvas,[
    [.9,.01,.01,.56],[1,17,9,.64],[2.5,19.2,10.7,.76],[4.5,20.1,11.3,.82],
    [6,20.3,11.5,.65],[9.4,20.9,11.8,.83],[12.8,21.4,12,.95],
    [16.2,21.2,12.1,.92],[19.5,21.6,12.2,.93],[23,21.2,12.15,.91],
    [26.7,21.55,12.25,.83],[29.7,21.8,12.35,.73],[32.5,21.5,12.3,.82],
    [35.5,20.9,12,.97],[39.2,21.2,11.8,.95],[42,20.6,11.5,.87],
    [45.5,20.1,11,.7],[48,19.5,10.6,.71],[50.7,16.6,9.8,.72],[51.4,.01,.01,.7]
  ],5.6,52,crumple);
  loft(sack,hide,[[-.15,.01,.01,.75],[-.11,15.3,8.5,.79],[.3,18.8,10.1,.81],
      [1.3,20.1,11.2,.94],[3.7,20.7,11.83,1],[5.6,20.95,11.99,1.09],
      [5.92,20.65,11.85,.95],[5.45,19.65,11.1,.7]],5.4,48);
  for(const [y,t,m] of [[5.67,.27,saddle],[1.35,.18,ox]]) {
    cord(sack,m,sample(47,s=>{
      const [x,z]=section(s*TAU*47/48,5.4);
      return [x*(y>3?20.9:20.1),y,z*(y>3?12:11.25)];
    }),t,60,6,true);
  }
  for(const sign of [-1,1]) {
    const seam=[[sign*16,5,10.95],[sign*17.6,12.5,11.25],[sign*18,23,11.3],
      [sign*17.9,30,11.26],[sign*17.4,39,11],[sign*16.9,46,10.2]];
    cord(sack,shadow,seam,.37,16);
    cord(sack,canvas,seam.map(([x,y,z])=>[x,y,z+.17]),.25,16);
  }

  // Shaped, leather-bound lid. The lower point continues over the shoulders
  // as one pattern with a curved return at the back of the bag.
  const lid=part(root,'Shield flap • compass clasp');
  function flap(s,t,d=0) {
    const a=abs(s), q=pow(a,4), f=max(0,1-t);
    const low=26.35+4.95*sqrt(s*s+.012)+2.9*pow(a,14);
    const edge=3.35*q+.51*s*s;
    const x=s*(21.55-1.88*pow(f,4));
    const rear=7.2-1.42*q;
    let y,z;
    if(t<=1) {
      y=mix(low,44,t)+.16*cos(6*s)*sin(pi*t);
      z=15.5-edge-.52*pow(f,6)-.65*t*t+.17*cos(3*pi*s)*f+d;
    } else if(t<=1.25) {
      const a=(t-1)*TAU;
      y=44+(5.9+d)*sin(a);
      z=8.95-edge+(5.9+d)*cos(a);
    } else if(t<=1.75) {
      y=49.9+d;
      z=mix(8.95-edge,-rear,2*(t-1.25));
    } else {
      const a=(t-1.75)*TAU;
      y=44.5+(5.4+d)*cos(a);
      z=-rear-(5.4+d)*sin(a);
    }
    const r=sqrt(x*x+(y-37.95)**2);
    const shade=t>1.25?.9:(1-.53*soft(abs(x)-13.26,3.22))
      *(1-.52*soft(r-6.63,1.66))*(1-.39*soft(t-1.13,.22));
    return [x,y,z,(.9+.21*cos(2.75*s)+.061*cos(12*s+4*t))*(1-.61*pow(f,4))
      *(d>.024?1:shade)];
  }
  surface(lid,sea,48,32,(u,v)=>flap(2*u-1,2*v));
  surface(lid,shadow,24,16,(u,v)=>flap(2*u-1,2*v,-.7),true);
  surface(lid,ox,40,1,(u,v)=>flap(2*u-1,0,v-.74));
  surface(lid,hide,40,3,(u,v)=>flap(2*u-1,.148*v,.18+.14*sin(v*pi)));
  for(const s of [-1,1]) {
    surface(lid,ox,1,22,(u,v)=>flap(s,2*v,.18-.89*u),s<0);
    surface(lid,hide,2,22,(u,v)=>flap(s*(.928+.072*u),2*v,.2+.12*sin(u*pi)),s<0);
    cord(lid,saddle,sample(22,v=>flap(s,2*v,.08)),.31,32,6);
    cord(lid,ox,sample(20,v=>flap(s*.928,.14+1.86*v,.22)),.16,30,6);
  }
  cord(lid,saddle,sample(34,u=>flap(2*u-1,0,.1)),.34,46,7);
  cord(lid,ox,sample(34,u=>flap(1.86*u-.93,.148,.21)),.18,44,6);
  stitchLine(lid,sample(34,u=>flap(1.88*u-.94,.092,.35)),30,.104);
  for(const s of [-1,1]) {
    const x=s*13.2;
    const keeper=band(lid,ox,[[x,30.86,14.71],[x,32.4,14.9],[x,38,14.94],
      [x,40.15,14.78],[x,40.86,14.69]],t=>5.57-.75*pow(2*t-1,6),.71,[1,0,-s*.17],14);
    cord(lid,hide,keeper(.9),.14,12,6);
    cord(lid,hide,keeper(-.9),.14,12,6);
    const strap=band(lid,saddle,[[x,27.54,14.91],[x,28.4,15.3],[x,30.7,15.31],
      [x,34,15.43],[x,36.7,15.46],[x,38.9,15.58],[x,41.5,15.28],
      [x,44,14.98],[x,46.7,14.42],[x,50.02,13.13],[x,53.4,12.03],[x,55.83,11.53]],
      t=>4.02-2.36*pow(1-t,18),.64,[1,0,-s*.093],28);
    for(const a of [-.89,.89]) cord(lid,cut,strap(a),.098,20,5);
    for(const y of [29.12,31,33]) pin(lid,recess,[x,y,15.77],.27);
    band(lid,hide,[[x-2.7,32.12,14.56],[x-2.42,32.12,15.88],
      [x,32.12,16.07],[x+2.42,32.12,15.88],[x+2.7,32.12,14.56]],1.52,.5,[0,1,0],9);
    buckle(lid,x,37.32,16.08,5.76,5.42,.53);
    pin(lid,brass,[x,43.22,15.44],.62);
    const stud=flap(s*.865,.274,.04);
    pin(lid,brass,stud,.56);
  }

  const crest=part(lid,'Guild insignia • star of the north',0,37.95,15.43);
  function face(g,m,profile,n=36) {
    const f=part(g,'Turned bezel');
    f.rotation.x=pi/2;
    turn(f,m,profile,n);
  }
  face(crest,ox,[[-.64,.1,.8],[-.5,6.17,.76],[-.04,7.19,.8],[.46,7.13,1.2],
    [.65,6.78,1.23],[.66,.05,.86]]);
  ring(crest,saddle,[0,0,.56],6.87,.22);
  face(crest,brass,[[.46,.1],[.5,6.21],[.8,6.42],[1.19,6.19],[1.27,.01]]);
  face(crest,fir,[[1.19,.02],[1.23,5.9],[1.47,5.56,1.03],[1.56,4.86,1.4],[1.66,.1,1.19]]);
  ring(crest,gilt,[0,0,1.36],5.81,.28,'z',40);
  ring(crest,brass,[0,0,1.56],4.53,.105,'z',32,5);
  for(let i=0;i<16;i++) {
    const a=i*pi/8;
    if(i%2) pin(crest,gilt,[5.12*sin(a),5.12*cos(a),1.51],.16);
    const ray=j=>j%2?1.92:j%8===0?6.67:j%4===0?6.03:3.93;
    surface(crest,i%2?brass:gilt,1,1,(u,v)=>{
      const r=mix(.6,ray(i+u),v), b=a+u*pi/8;
      return [sin(b)*r,cos(b)*r,mix(2.67,(i+u)%2?1.63:1.92,v),i%2?.79:1.18];
    });
  }
  ring(crest,bronze,[0,0,2.59],1.42,.36);
  ring(crest,gilt,[0,0,2.86],1.36,.21);
  oval(crest,stone,[0,0,2.86],[1.18,1.18,.84],11,7);

  // Paired draw-front pockets. Each crossover has its own over / under pass
  // and the two free ends finish in individual ferrules.
  for(const s of [-1,1]) {
    const pouch=part(root,'Lace-up field pocket',9.79*s,0,14.24);
    pouch.rotation.y=.073*s;
    pouch.rotation.z=-.021*s;
    function crease([x,y,z,l],a,v,X,Z) {
      const w=(.21*sin(4*a+y*.88)+.24*cos(6*a-y*.45))*sin(v*pi);
      const gather=pow(abs(X),3)*max(Z,0);
      const dent=gather*.42*sin(y*.91+a)*sin(v*pi);
      const pleat=soft(abs(x)-3.33,1.8)*max(0,Z);
      return [x+X*w, y+.17*sin(a*3+.43*y), z+Z*w-dent-.24*pleat,
        l*(1+.34*w-.52*dent)*(.99-.4*pow(abs(X),5))*(1-.57*pleat)];
    }
    loft(pouch,sea,[[3.3,.01,.01,.56],[4.1,7.5,4.9,.68],[5.1,8.69,5.53,.73],
      [6.9,8.76,5.68,.66],[8.2,8.87,5.86,.87],[10.8,9.05,5.96,1.04],
      [13.4,8.86,5.9,1],[16,9.17,5.91,.97],[18.6,8.95,5.63,1.03],
      [20.3,8.5,5.31,.81],[22.38,8.59,5.29,.61],[22.79,7.7,4.5,.61],
      [22.72,5.1,2.27,.77],[22.56,.02,.02,.78]],4.2,32,crease);
    loft(pouch,hide,[[3.16,.01,.01,.67],[3.3,6.72,4.23,.78],[3.84,8.02,5.04,.9],
      [4.86,8.95,5.84,1],[6.87,9.12,6.01,1.11],[7.15,8.9,5.86,1.19],
      [6.36,8.35,5.33,.78]],4.2,32);
    loft(pouch,saddle,[[20.03,8.3,5.25,.79],[20.48,8.89,5.78,.91],
      [22.63,8.97,5.87,1.05],[23.34,8.73,5.72,1.1],[23.59,7.86,4.85,1.07],
      [23.38,7.42,4.21,.61],[22.89,.01,.01,.36]],4.2,32);
    loft(pouch,canvas,[[23.14,7.66,4.5,.38],[23.69,7.28,4.17,.83],
      [24.12,6.51,3.18,.98],[24.38,4.86,1.87,.97],[24.42,.02,.02,.92]],3.4,28);
    for(const [y,w,d,r,m] of [[6.8,9.1,6.01,.22,saddle],[20.58,8.89,5.79,.23,ox],
      [23.18,8.79,5.8,.17,cut],[23.4,7.47,4.31,.19,shadow]]) {
      cord(pouch,m,sample(31,t=>{
        const [x,z]=section(t*TAU*31/32,4.2);
        return [x*w,y,z*d];
      }),r,36,6,true);
    }
    stitchLine(pouch,sample(16,u=>{
      const [x,z]=section(1.98*(u-.5),4.2); return [9.04*x,21.33,5.91*z];
    }),15,.088);
    for(const side of [-1,1]) {
      const seam=[[side*7.43,6.78,5.31],[side*7.48,9.4,5.35],[side*7.56,13.4,5.23],
        [side*7.69,17.64,5.1],[side*7.31,20.51,4.83]];
      cord(pouch,canvas,seam,.274,10,6);
      cord(pouch,tealEdge,seam.map(([x,y,z])=>[x-.08*side,y,z+.17]),.118,10,5);
    }
    // Bellow pleat underneath the crossed laces.
    band(pouch,canvas,[[0,7,5.71],[0,13,6.02],[0,17.4,5.91],[0,20.45,5.48]],5.95,.39);
    for(const side of [-1,1]) {
      const x=side*3.32;
      const stay=band(pouch,hide,[[x,6.51,5.91],[x,7.67,6.11],[x,12.8,6.27],
        [x,16.3,6.2],[x,19.21,5.92],[x,20.92,5.73]],2.33,.48);
      cord(pouch,saddle,stay(side*.85),.125,11,5);
      for(let j=0;j<3;j++) {
        const y=8.92+4.91*j, z=j===0?6.54:j===1?6.61:6.29;
        pin(pouch,recess,[x,y,z-.07],.61);
        ring(pouch,brass,[x,y,z],.62,.21,'z',12,5);
      }
      for(let j=0;j<2;j++) {
        const h=8.92+j*4.91;
        const depth=side===s?7.8:7.11;
        cord(pouch,lace,[[x,h,6.6],[x*.92,h+.28,7.04],[0,h+2.47,depth],
          [-x*.92,h+4.6,6.96],[-x,h+4.9,j?6.32:6.63]],.31,9,7);
      }
    }
    cord(pouch,lace,[[-3.32,8.96,6.42],[-2.98,8.72,6.89],[0,8.46,6.91],
      [2.94,8.72,6.89],[3.32,8.96,6.42]],.31,10,6);
    cord(pouch,lace,[[-3.32,18.74,6.38],[-2.8,19.02,6.78],[0,19.15,6.96],
      [2.8,19.02,6.78],[3.32,18.74,6.38]],.29,10,7);
    oval(pouch,lace,[s*3.24,18.91,7.03],[.65,.57,.56]);
    for(const i of [0,1]) {
      const x=(5.13+1.32*i)*s, y=14.1+1.49*i;
      cord(pouch,lace,[[s*3.22,19.04,6.94],[s*(4.67+i),19.16+i*.67,6.81],
        [x,17.67,6.43],[x,y,6.2]],.225,8,6);
      cord(pouch,brass,[[x,y+.6,6.24],[x,y-.43,6.19]],.31,1,7);
      oval(pouch,bronze,[x,y-.43,6.2],[.3,.13,.3],7,4);
    }
  }
  // The wool compresses under the two belts and billows at each selvage.
  const blanket=part(root,'Madder wool • travel roll',0,59.05,2.61);
  function radius(x,a) {
    const u=abs(x);
    return 9.68-.96*exp(-pow((u-13.2)/3.02,4))+.2*cos(x*.265)+.13*sin(a*3+x*.14)
      +.13*cos(a*4-x*.06)+.29*exp(-pow((u-26.5)*.84,2));
  }
  function rolled(x,a,offset=0) {
    const r=radius(x,a)+offset;
    const depth=.13*cos(x*.22)+.18*sin(x*.102);
    const w=soft(abs(x)-13.2,4.37);
    return [x,r*sin(a)+depth,r*cos(a),1.04+.126*cos(x*.69+a)+.068*sin(x*1.5-2*a)
      -(offset>.29?.16:.61)*w+.23*sin(a)];
  }
  function beltRing(m,left,right,d,n=3,k=40) {
    surface(blanket,m,n,k,(u,v)=>rolled(mix(min(left,right),max(left,right),u),v*TAU,
      typeof d==='function'?d(u,v):d),false,false,true);
  }
  beltRing(wool,-27.4,27.4,-.07,50,40);
  const fold=x=>-.42+.041*cos(.49*x)+.02*sin(.73*x);
  surface(blanket,woolHi,46,23,(u,v)=>{
    const x=54.77*u-27.39;
    return rolled(x,mix(fold(x),pi*1.08,v),.087+.098*exp(-v*10));
  });
  cord(blanket,woolTurn,sample(56,t=>{
    const x=54.8*t-27.4; return rolled(x,fold(x),.053);
  }),.243,65,7);
  stitchLine(blanket,sample(36,t=>{
    const x=54.7*t-27.35; return rolled(x,fold(x)+.093,.19);
  }),37,.104,.59,lace);
  for(const s of [-1,1]) {
    // Bright cut wool over a dark, recessed spiral seam.
    const height=.13*cos(s*27.4*.22)+.18*sin(s*27.4*.102);
    surface(blanket,wool,42,4,(u,v)=>{
      const a=u*TAU, r=radius(27.4*s,a)*v+.009;
      return [s*27.35,r*sin(a)+height,r*cos(a),.33+.5*v];
    },s<0,true);
    const spiral=(t,v)=>{
      const a=mix(-.42-2.55*TAU,-.42,t);
      const tail=pow(t,49);
      const base=.48+7.97*t+1.36*tail, w=min(1.5,base*.86)-1.31*tail;
      const r=base+(v*2-1)*w+.08*sin(3*a);
      return [s*(27.33+.61*sin(pi*v)+.12*sin(a*2+.84)*sin(pi*v)+.14*t),
        r*sin(a)+height,r*cos(a),(.45+.66*sin(pi*v))*(.74+.33*t+.084*sin(a*3))];
    };
    surface(blanket,woolHi,92,6,spiral,s<0);
    oval(blanket,wool,[s*27.53,height,0],[.39,1.18,1.18],9,6);
    cord(blanket,woolTurn,sample(80,t=>spiral(t,.74)),.197,82,6);
    cord(blanket,woolTurn,sample(39,t=>rolled(s*27.36,t*TAU*39/40,.02)),.22,40,6,true);
    for(const [m,lo,hi,h] of [[woolLo,21.41,25.8,.265],[lace,21.45,21.96,.33],
      [lace,25.25,25.76,.33],[woolTurn,20.4,20.89,.22]]) {
      beltRing(m,s*lo,s*hi,h,1,44);
    }
    for(let j=0;j<16;j++) {
      const a=j*TAU/16;
      surface(blanket,lace,2,2,(u,v)=>{
        return rolled(s*23.6+1.26*(u+v-1),a+.133*(v-u),.38);
      });
    }
    const x=13.2*s;
    beltRing(ox,x-2.47,x+2.47,u=>.36+.16*sin(pi*u),4,40);
    beltRing(hide,x-2.14,x+2.14,u=>.49+.19*sin(pi*u),6,40);
    for(const off of [-1.81,1.81]) {
      cord(blanket,saddle,sample(39,t=>rolled(x+off,t*TAU*39/40,.59)),.118,40,6,true);
    }
    for(const a of [-.09,.27]) {
      const p=rolled(x,a,.78);
      const rivet=pin(blanket,brass,p,.57);
      rivet.rotation.x=-a;
    }
    band(blanket,hide,[[x-2.51,-3.27,7.62],[x-2.28,-3.33,9.16],
      [x,-3.33,9.59],[x+2.28,-3.33,9.16],[x+2.51,-3.27,7.62]],1.62,.55,[0,1,0],10);
  }
  // Padded back, carry loop, and load-bearing shoulder harness.
  const back=part(root,'Leather harness • padded shoulder stays');
  back.rotation.y=pi;
  const pad=part(back,'Quilted back cushion',0,0,10.41);
  loft(pad,shadow,[[6,.01,.01,.68],[6.4,13.6,2.58,.71],[8,16.57,3.82,.92],
    [15,17.27,4.08,.98],[23.6,17.3,4.36,1.1],[33.2,16.9,3.99,1],
    [39,16.53,3.55,.93],[42.1,15.42,3.3,.79],[43.37,12.9,2.5,.73],
    [43.39,.01,.01,.69]],5.6,36);
  for(const s of [-1,1]) {
    for(let j=0;j<2;j++) {
      const stripe=s*(2.81+j*7.87);
      const q=part(pad,'Quilted stay',stripe,0,3.28);
      const w=j?3.95:2.58;
      loft(q,canvas,[[7.1,.02,.02,.47],[7.31,w*.63,.68,.53],[8.53,w*.9,1.3,.81],
        [11.71,w,1.69,1],[23.42,w,2.01,1.18],[32.29,w,1.63,1.06],
        [38.28,w*.93,1.1,.9],[40.17,w*.82,.7,.73],[40.62,.02,.02,.6]],2.95,20);
      cord(q,sea,[[.77*w,8.6,1.04],[.85*w,14,1.29],[.86*w,23,1.46],
        [.86*w,32,1.18],[.74*w,39.12,.64]],.097,12,5);
    }
    const x=13.2*s;
    const retainer=band(back,hide,[[x,40.36,13.15],[x,41.7,14.11],[x,45.7,14.1],
      [x,49.6,12.56],[x,53.28,9.53],[x,55.94,7.2],[x,57.72,6.4]],
      t=>4.21-.85*pow(1-t,9),.73,[1,0,0],18);
    for(const edge of [-.87,.87]) cord(back,saddle,retainer(edge),.128,18,5);
    pin(back,brass,[x,45.47,14.58],.57);
    const base=band(back,ox,[[s*15.31,4.91,9.55],[s*15,7.64,13.93],
      [s*13.38,12.68,17.98],[s*12.29,18.8,20.64],[s*11.79,23.4,21.43]],3.92,.71);
    for(const edge of [-.87,.87]) cord(back,hide,base(edge),.136,11,5);
    const route=[[s*11.86,20.24,21.4],[s*11.6,26.29,22.45],[s*10.86,34.7,22.42],
      [s*9.54,41.81,20.62],[s*8.76,45.05,17.94],[s*8.44,46.06,14.26],
      [s*8.28,45.76,10.67]];
    const strap=band(back,hide,route,t=>5.61+1.31*sin(pi*t),1.75,[1,0,0],22);
    band(back,shadow,route.map(([x,y,z],i)=>[x,y-(i>3?.58:0),z-(i<5?.72:0)]),
      t=>6+1.47*sin(pi*t),1.54,[1,0,0],17);
    for(const edge of [-1,1]) {
      cord(back,saddle,strap(edge*.91),.195,22,6);
      stitchLine(back,strap(edge*.72,1.019),17);
    }
    band(back,saddle,[[s*12.64,13.71,19.9],[s*12.18,17.52,21.08],
      [s*11.93,21.25,22.49],[s*11.7,26.39,23.53]],3.19,.64);
    pin(back,brass,[s*11.71,25.26,23.82],.59);
    buckle(back,s*12.13,18.02,21.83,4.69,4.34,.403).rotation.x=.34;
    pin(back,brass,[s*9.51,41.99,21.57],.63);
  }
  const handle=band(back,ox,[[-6,43.08,12.56],[-6.23,50,13.12],[-4.74,54.69,13.94],
    [0,56.24,14.68],[4.74,54.69,13.94],[6.23,50,13.12],[6,43.08,12.56]],2.72,1,[0,0,1],19);
  cord(back,saddle,handle(.89),.19,20,6);
  cord(back,hide,handle(-.89),.19,20,6);

  // The chart sleeve carries two different lengths of parchment.
  const sleeve=part(root,'Route charts • gusseted carrier',-23.43,0,-.33);
  sleeve.rotation.y=-pi/2;
  loft(sleeve,canvas,[[4,.01,.01,.6],[4.2,6.75,3.7,.78],[7.5,8.14,4.9,.79],
    [13,8.65,5.16,.91],[20.1,8.43,5.27,1],[25.9,8.36,5.54,.84],
    [28.05,8.44,5.91,.83],[28.66,7.81,5.5,.54],[27.7,.02,.02,.34]],3.46,32,crumple);
  for(const [y,w,d,h,m] of [[4.2,8.44,5.32,5.1,hide],[22.84,8.69,5.89,2.78,saddle],
    [27.15,8.93,6.43,1.9,hide]]) {
    loft(sleeve,m,[[y,w-.65,d-.38,.76],[y+.38,w,d,1],[y+h-.33,w,d,1.06],
      [y+h,w-.48,d-.31,1.15],[y+h-.39,w-1,d-1,.6]],3.47,32);
    cord(sleeve,cut,sample(27,t=>{
      const [x,z]=section(t*TAU*27/28,3.47); return [x*w,y+h-.42,z*d];
    }),.142,32,5,true);
  }
  band(sleeve,hide,[[0,6,5.07],[0,18,5.53],[0,25.7,6.07],[0,28.22,6.57],[0,29.01,5.92]],3.76,.54);
  buckle(sleeve,0,20.15,6.29,4.69,4.64,.38);
  for(const y of [10,27.91]) pin(sleeve,brass,[0,y,y<11?5.59:6.89],.55);
  for(const s of [-1,1]) {
    const chart=part(sleeve,'Rolled vellum',s*3.58,23,-1.13);
    const h=s===1?21.3:28.49,r=s===1?3.28:3.4;
    chart.rotation.x=s===1?.281:.43;
    chart.rotation.z=-s*.061;
    turn(chart,paper,[[-.5,.1,.6],[0,r,.6],[5,r,.44],[8.38,r,.76],
      [h-1.4,r,.95],[h-.33,r+.21,1.18],[h,r,1.1],[h-.16,r-.21,.74],
      [h-1,r-.34,.48],[h-1,.04,.33]],24);
    turn(chart,wool,[[9.1,r-.2],[9.35,r+.19],[12.24,r+.19],[12.46,r-.08]],24);
    for(const y of [9.29,12.3,h-.77]) ring(chart,y<h-1?lace:parchment,[0,y,0],r+.11,.127,'y',20,5);
    const spiral=sample(48,t=>{
      const a=2.65*TAU*t,b=.32+(r-.6)*t;
      return [b*sin(a),h-.14-.09*t,b*cos(a)];
    });
    cord(chart,paper,spiral,.36,50,7);
    cord(chart,parchment,[[r*.45,5.47,r*.89],[r*.5,13,r*.866],[r*.58,h-.33,r*.85]],.108,8,5);
  }

  // A three-laid hawser: twisting lobes in the cross-section produce the
  // rope ridges without overlapping a cloud of individual fibre meshes.
  const coil=part(root,'Hemp trail rope • three-laid twist',25.21,32.11,-2.91);
  coil.rotation.y=1.161;
  function hawser(points,r,steps,turns,loop=true) {
    const curve=path(points,loop);
    const frame=curve.computeFrenetFrames(steps,loop);
    const centers=curve.getSpacedPoints(steps);
    surface(coil,hemp,9,steps,(u,v,i,j)=>{
      const a=u*TAU+v*turns*TAU/3, t=cos(3*u*TAU);
      const f=r*(.94+.129*t);
      const pt=centers[j].clone().addScaledVector(frame.normals[j],f*cos(a))
        .addScaledVector(frame.binormals[j],f*sin(a));
      return [pt.x,pt.y,pt.z,(.93+.41*t)*(.88+.11*cos(v*TAU)+.085*pt.z)
        *(1-.43*soft(pt.y-5.28,2.47))];
    },false,true,loop);
  }
  for(let j=0;j<4;j++) {
    const w=[8.67,6.86,5.07,7.52][j], h=[14.01,12.38,10.72,13.17][j];
    hawser(sample(27,t=>{
      const a=t*TAU*27/28;
      const y=h*cos(a)+.35*sin(2*a+j);
      const x=w*sin(a)*(1-.14*exp(-pow((y-6.18)/3.98,2)))+.43*sin(2*a);
      return [x,y,(j===3?1.46:.14*j)+.31*cos(a+j*.65)+.15*sin(3*a)];
    }),.977,[148,130,112,138][j],[21,18,15,18][j]);
  }
  for(let j=0;j<3;j++) {
    cord(coil,hemp,sample(27,t=>{
      const [x,z]=section(t*TAU*27/28,3.5);
      return [(7.85-j*.38)*x,4.29+j*1.21+.38*x,z*2.4+.76];
    }),.68,32,8,true);
  }
  band(coil,hide,[[0,9.84,-5.74],[0,14.92,-4.52],[0,15.83,.71],[0,14.5,2.83],
    [0,11.74,3.35],[0,9.63,2.8],[0,8.87,.61],[0,9.81,-3.4]],4.28,.64);
  pin(coil,brass,[0,12.17,3.73],.73);
  pin(coil,gilt,[0,12.25,4],.37);
  hawser([[1.07,3.48,1.28],[2.13,3.91,2.93],[2.7,3.69,3.67],[3.18,2.2,3.85],
    [3.77,-.91,3.9],[3.8,-3.43,3.72],[3.62,-4.98,3.52]],.84,27,5,false);
  const whipping=part(coil,'Whipped rope end',3.66,-4.74,3.54);
  whipping.rotation.z=-.107;
  whipping.rotation.x=.12;
  turn(whipping,ox,[[-.46,.02,.73],[-.36,.76,.82],[-.05,.84,.92],[.91,.84],[1.24,.63]],12);
  for(const y of [-.11,.34,.79]) ring(whipping,lace,[0,y,0],.81,.161,'y',13,5);

  // A spun pewter camp mug, held by its rolled handle in a leather loop.
  const cup=part(root,'Tin cup • hollow with rolled lip',27.04,10.79,10.96);
  cup.rotation.order='YXZ';
  cup.rotation.set(.32,.65,.43,'YXZ');
  loft(cup,silver,[[-5.02,.01,.81],[-5.04,4.06,.78],[-4.91,4.65,.97],
    [-4.38,4.83,1.02],[-3.95,4.74,.56],[-2.47,4.83,.72],[2.61,5.11,1.14],
    [4.13,5.2,1.09],[4.74,5.31,1.04],[4.99,5.14,1.15],[4.88,4.87,.9]]
    .map(([h,r,d])=>[h,r,r,d]),2,48,([x,y,z,d],a)=>
      [x,y,z,d*(1+.22*sin(a*3+.77)+.71*pow(abs(cos(a*2+1.2)),13))]);
  turn(cup,steel,[[4.91,4.93,1.1],[4.46,4.88,.98],[-3.93,4.43,.53],
    [-4.47,3.93,.57],[-4.53,.01,.43]],32);
  ring(cup,rim,[0,4.83,0],5.18,.341,'y',36,8);
  ring(cup,brass,[0,3.72,0],5.17,.234,'y',32);
  ring(cup,steel,[0,-3.89,0],4.704,.141,'y',32,5);
  ring(cup,rim,[0,-4.58,0],4.77,.223,'y',32);
  const emboss=part(cup,'Stamped four-point mark',-.81,-.31,4.8);
  emboss.rotation.y=-.17;
  emboss.rotation.x=.058;
  for(let i=0;i<8;i++) {
    surface(emboss,i%2===0?rim:steel,1,1,(u,v)=>{
      const a=pi*(i+u)/4, r=v*((i+u)%2?.61:1.92)+.065;
      return [r*sin(a),r*cos(a),mix(.28,.12,v)-.1*pow(r*sin(a),2)];
    });
  }
  cord(cup,rim,[[4.86,-2.83,0],[6.42,-2.37,0],[8.67,.16,0],[9.04,2.41,0],
    [8.56,4.07,0],[7.64,4.64,0],[6.16,4.3,0],[5.13,3.53,0]],.573,20,9);
  for(const y of [-2.81,3.42]) oval(cup,brass,[y<0?4.8:5.11,y,0],[.53,.9,.95]);
  const tab=part(cup,'Cup suspension loop',7.67,4.61,0);
  band(tab,hide,[[.13,2.97,-.27],[.24,.17,-1.11],[0,-.82,-.04],[-.06,.11,.93],
    [-.14,1.83,.81],[-.23,3.33,.22]],2.21,.44);
  pin(tab,brass,[0,1.56,1.04],.458);
  const link=V(0,2.66,0).add(tab.position).applyEuler(cup.rotation).add(cup.position);
  const tether=band(sack,hide,[[21.41,27.03,10.48],[22.34,26.23,11.15],
    [24.98,24.16,11.09],[link.x-1.19,link.y+.94,link.z],link.toArray()],2.37,.65,[.71,.69,0],15);
  for(const edge of [-.91,.91]) cord(sack,saddle,tether(edge,-1),.093,15,5);
  const anchor=part(sack,'Leather D-ring anchor',20.85,30.67,9.78);
  anchor.rotation.y=.78;
  cord(anchor,brass,[[-1.62,-1.14,1.09],[0,-1.07,1.09],[1.62,-1.14,1.09],
    [1.87,-2.36,1.09],[1.45,-3.52,1.09],[0,-3.9,1.09],
    [-1.45,-3.52,1.09],[-1.87,-2.36,1.09]],.41,22,8,true);
  band(anchor,hide,[[0,5,-1.51],[0,2.44,.51],[0,.42,1.47],[0,-1.16,1.59],
    [0,-1.69,1.04],[0,-1.12,.42],[0,2.25,-.25]],2.96,.52,[1,0,0],15);
  pin(anchor,brass,[0,.53,1.72],.67);

  // Combine individual stitches and hardware with their material siblings.
  // Keep the large assemblies separately named and independently editable.
  for(const assembly of root.children) {
    const batches=new Map();
    assembly.updateMatrixWorld(true);
    const local=assembly.matrixWorld.clone().invert();
    assembly.traverse(o=>{
      if(!o.isMesh) return;
      const g=o.geometry;
      g.applyMatrix4(local.clone().multiply(o.matrixWorld));
      if(!g.getAttribute('color')) {
        const c=new Float32Array(g.getAttribute('position').count*3).fill(1);
        g.setAttribute('color',new THREE.BufferAttribute(c,3));
      }
      if(!batches.has(o.material)) batches.set(o.material,[]);
      batches.get(o.material).push(g);
    });
    if(assembly.isMesh) continue;
    assembly.clear();
    for(const [material,batch] of batches) {
      const g=batch.length===1?batch[0]:mergeGeometries(batch);
      const child=mesh(assembly,g,material);
      child.name=assembly.name+' / '+material.name;
      if(batch.length>1) for(const src of batch) src.dispose();
    }
  }
  root.scale.setScalar(.01);
  return root;
}
