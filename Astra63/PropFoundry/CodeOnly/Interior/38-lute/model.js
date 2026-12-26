import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The Wyrmlark — dimensions at the bench are centimetres.
export const view = [0.50, 0.30, 1];
const {sin,cos,sqrt,PI} = Math, TAU=2*PI;
const V=(...a)=>new THREE.Vector3(...a);
const width=(t)=>18.7*sqrt(Math.max(0,1-t*t))*(1-.415*t-.048*t*t+.06*t*t*t);
const outline=(a)=>[Math.sign(cos(a))*width(sin(a)),-1+26*sin(a)];
const polar=(r,a,y=3.1)=>[r*cos(a),y+r*sin(a)];

function paintedWood() {
  let seed=1871;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function canvas(w,h) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=4;
    return [c.getContext('2d'),t];
  }
  function grain(c,w,h,count,gain) {
    c.save();
    c.scale(w,h);
    for (let i=0;i<count;i++) {
      const x=rand(),y=1.4*rand()-.58,len=.055+rand()*.72;
      const broad=i%5===0;
      const d=rand()-.5;
      const amp=gain*(.003+rand()*.005);
      const f=(v)=>x+amp*(.58*sin(7*v+9*x)+.44*sin(16*v-6*x)+.26*sin(32*v+21*x));
      c.fillStyle=d<0?'#661c0a':'#fff8c0';
      c.globalAlpha=(broad?.048:.10)*(.4+1.15*Math.abs(d));
      c.beginPath();
      for (let side of [1,-1]) for (let j=0;j<=20;j++) {
        const t=side>0?j/20:1-j/20,v=y+len*t;
        c.lineTo(f(v)+side*sin(t*PI)*gain*(broad?.0037:.00082),v);
      }
      c.fill();
    }
    c.restore();
  }
  const [g,wood]=canvas(384,1024);
  g.fillStyle='#ffebd9';g.fillRect(0,0,384,1024);
  grain(g,384,1024,550,2);
  wood.wrapS=wood.wrapT=THREE.RepeatWrapping;
  const [b,stave]=canvas(256,1536);
  const bg=b.createLinearGradient(0,0,256,0);
  for (const [t,col] of [[0,'#27141e'],[.025,'#51242a'],[.038,'#fff5ce'],[.07,'#e9b899'],[.135,'#fff6e8'],[.44,'#fffdf0'],[.8,'#f7dac4'],[.959,'#e5aa84'],[.975,'#7a3d32'],[1,'#241320']]) bg.addColorStop(t,col);
  b.fillStyle=bg; b.fillRect(0,0,256,1536);
  grain(b,256,1536,520,3.4);
  for(let i=0;i<60;i++){
    const yy=rand()*1536;
    b.fillStyle=rand()<.5?'#5b1d1410':'#fff8d027';
    b.beginPath();b.moveTo(0,yy);
    b.bezierCurveTo(125,yy-27,170,yy+18,256,yy-7);
    b.bezierCurveTo(184,yy+35,53,yy-9,0,yy);b.fill();
  }
  const [c,face]=canvas(1176,1512);
  const honey=c.createRadialGradient(529,719,25,593,711,720);
  for(const [t,col] of [[0,'#ffe09b'],[.46,'#ffca79'],[.79,'#e99547'],[1,'#b4542b']]) honey.addColorStop(t,col);
  c.fillStyle=honey;c.fillRect(0,0,1176,1512);
  grain(c,1176,1512,1950,.87);
  c.translate(588,728); c.scale(28,-28);
  c.lineCap='round';c.lineJoin='round';
  function rim(s) {
    c.beginPath();
    for(let j=0;j<=160;j++){
      const [x,y]=outline(j*TAU/160);
      c.lineTo(x*s,(y+1)*s-1);
    }
    c.closePath();
  }
  for(let i=0;i<24;i++){
    rim(.84+i*.006);
    c.strokeStyle='rgba(123,42,17,'+(.001+.00082*i)+')';
    c.lineWidth=3.6-i*.12;c.stroke();
  }
  for(const [s,d,col] of [[.932,.095,'#8e3e23'],[.914,.045,'#a25128'],[.927,.045,'#ffdf86']]){
    rim(s); c.strokeStyle=col;c.lineWidth=d;c.stroke();
  }
  const shade=(x,y,w,h,a)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const grad=c.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,'rgba(65,10,9,'+a+')');grad.addColorStop(1,'rgba(100,21,18,0)');
    c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
  };
  shade(0,3.1,10.3,10.3,.91);
  shade(.3,-13.2,13.5,3.9,.8); shade(.1,18,6.1,9.5,.74);
  for(let i=0;i<8;i++)shade((i-3.5)*.81+.21,0,.115,20,.24);
  const dark='#61252a', red='#a24124', jade='#147472', light='#ffdd8c';
  const fill=(d,col=dark,edge,size=.055)=>{
    const p=new Path2D(d);
    c.fillStyle=col;c.fill(p);
    if(edge){c.strokeStyle=edge;c.lineWidth=size;c.stroke(p);}
  };
  function drop(x,y,w,h,a,col,outline=dark){
    c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);
    fill('M 0 1 Q .32 .24 1 0 Q .23 -.25 0 -1 Q -.23 -.25 -1 0 Q -.32 .24 0 1',col,outline,.11);
    c.restore();
  }
  for(const side of [1,-1]) {
    c.save(); c.scale(side,1);
    // Bookmatched running acanthus cut into the spruce, with a peacock-eye at the tail.
    fill('M .35 -22.1 C 5.8 -24.3 8.9 -17.9 12.7 -18.15 C 8.55 -16.9 5.05 -23.1 1.46 -21.24 Q .9 -21.43 .35 -22.1');
    fill('M 1.4 -21.7 C 4.65 -21.4 4.95 -17.77 8.48 -17.5 C 5.31 -16.65 4.4 -19.32 1.4 -21.7',red);
    fill('M 3.1 -21.97 C 6.5 -22.75 7.19 -21.8 9.1 -21.47 Q 7.3 -22.93 3.1 -21.97',red);
    fill('M 7.25 -20.35 C 10.27 -18.4 11.7 -20.54 14.3 -17.4 Q 11.76 -21.35 7.25 -20.35',dark);
    fill('M 1.8 -20.04 Q 3.38 -19.31 3.86 -17.55 Q 2.36 -17.71 1.8 -20.04',jade,dark,.12);
    fill('M 9.18 -18.3 Q 10.3 -16.63 12.68 -16.62 Q 11.92 -18 9.18 -18.3',jade,dark,.12);
    fill('M 1.63 -21.73 Q 3.98 -22.12 7.81 -19.83 Q 4.16 -21.89 1.63 -21.73',light);
    fill('M 2.29 -19.44 L 3.23 -18.08 L 3.05 -18.56 Z',light);
    fill('M 9.8 -17.9 L 12.1 -16.97 L 10.6 -17.43 Z',light);
    fill('M 12.81 -18.46 C 14.05 -17.33 15.39 -14.57 14.29 -13.74 C 16.33 -13.83 15.52 -16.74 12.81 -18.46',red);
    drop(15.63,-12.6,.36,.8,-.46,light);
    drop(5.47,-22.82,.31,.6,1.55,dark);
    // Cut-away leaves where the fingerboard meets the body.
    fill('M 2.2 12.31 Q 4.84 10.45 6.8 13.15 Q 6.45 10.43 3.47 9.89 Z');
    fill('M 4.12 10.5 C 7.71 10.81 7.9 8.29 10.09 7.89 C 8.14 6.92 6.8 10.3 4.12 10.5',red);
    fill('M 7.7 9.64 Q 7.66 11.3 9.45 11.79 Q 9.19 10.24 7.7 9.64',jade,dark,.1);
    fill('M 6.02 9.83 C 9.43 9.22 7.86 8.09 11.66 7.57 Q 8.77 7.25 7.87 5.16 Q 8.78 7.32 10.52 7.59 Q 8.74 7.62 7.7 9.68 Q 6.76 10.14 6.02 9.83');
    fill('M 7.78 9.88 Q 8.73 10.48 9.09 11.37 Q 8.31 10.43 7.78 9.88',light);
    drop(11.7,6.45,.2,.4,.43,light);
    fill('M 10.63 6.27 Q 8.8 7.51 8.53 5.17 Q 8.12 3.65 10.55 1.63 Q 8.12 5.15 10.63 6.27',red);
    drop(10.22,4.6,.45,.75,-.18,jade);
    c.restore();
  }
  fill('M 0 -16 L .56 -18.11 C 1.24 -19.38 2.57 -20.3 1.39 -21.57 L 0 -23.8 L -1.39 -21.57 C -2.57 -20.3 -1.24 -19.38 -.56 -18.11 Z');
  fill('M 0 -18 Q .39 -19.26 1.45 -20.5 Q .29 -21.66 0 -22.67 Q -.29 -21.66 -1.45 -20.5 Q -.39 -19.26 0 -18',jade,light,.13);
  drop(0,-20.49,.52,1.18,0,light);
  return {wood,face,stave};
}

export function createProp() {
  const texture=paintedWood();
  function mat(name,color,roughness=.5,metalness=0,map=null,extra={}) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,side:THREE.DoubleSide,...extra});
  }
  const honey=mat('French-polished spruce with vine marquetry',0xdec7b7,.5,.015,texture.face);
  const ribs=mat('Striped tiger maple and padauk staves',0xffffff,.36,.015,texture.stave,{vertexColors:true});
  const amber=mat('Ginger maple',0xe98740,.4,0,texture.wood);
  const red=mat('Rosewood',0x994127,.36,.025,texture.wood);
  const rose=mat('Ruby padauk',0x752b25,.36,.02,texture.wood);
  const ebony=mat('Violet ebony',0x35202b,.34,.015,texture.wood);
  const dark=mat('Burnished umber recesses',0x321321,.62);
  const black=mat('Hollow sound chamber',0x140c1a,.96);
  const gold=mat('Hammered yellow gold',0xf3ad48,.29,.69);
  const gilt=mat('Pale gold highlights',0xffd783,.26,.61);
  const bronze=mat('Antique brass',0xaa5025,.36,.56);
  const bone=mat('Aged ivory',0xffdc9b,.31,.055);
  const pearl=mat('Cream nacre',0xffefc7,.26,.13);
  const string=mat('Silver-wound strings',0xfff3ce,.26,.34,null,{emissive:0x674324,emissiveIntensity:.38});
  const gut=mat('Honey-gold gut courses',0xffbf5d,.33,.33,null,{emissive:0x8b4923,emissiveIntensity:.31});
  const green=mat('Lacquered deep verdigris',0x145058,.33,.08);
  const teal=mat('Malachite lacquer',0x108080,.31,.12);
  const turquoise=mat('Turquoise cloisonne',0x23ccbc,.24,.15);
  const gem=mat('Sea-glass cabochons',0x35efd9,.17,.22,null,{emissive:0x039478,emissiveIntensity:.34});
  const eye=mat('Honey amber eyes',0xff9719,.23,.19,null,{emissive:0xe94b08,emissiveIntensity:.49});
  const root=new THREE.Group();
  root.name='The Wyrmlark | carved travelling lute';
  let bench=root;
  function add(geo,m,x=0,y=0,z=0) {
    const ob=new THREE.Mesh(geo,m);
    ob.position.set(x,y,z);bench.add(ob);return ob;
  }
  function sub(x,y,z) {
    const g=new THREE.Group();g.position.set(x,y,z);bench.add(g);return g;
  }
  function grid(n,k,f,m) {
    const pos=[],uv=[],index=[],color=[];
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
      const [x,y,z,u=i/n,v=j/k,c]=f(i/n,j/k,i,j);
      pos.push(x,y,z);uv.push(u,v);
      if(c)color.push(c.r,c.g,c.b);
      if(i<n&&j<k){
        const a=j*(n+1)+i,b=a+n+1;
        index.push(a,a+1,b,b,a+1,b+1);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(color.length)geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    geo.setIndex(index);geo.computeVertexNormals();
    const N=geo.attributes.normal;
    for(let j=0;j<=k;j++){
      const a=j*(n+1),b=a+n;
      if(V(...pos.slice(a*3,a*3+3)).distanceToSquared(V(...pos.slice(b*3,b*3+3)))>1e-9)continue;
      const norm=V().fromBufferAttribute(N,a).add(V().fromBufferAttribute(N,b)).normalize();
      N.setXYZ(a,norm.x,norm.y,norm.z);N.setXYZ(b,norm.x,norm.y,norm.z);
    }
    return add(geo,m);
  }
  function disk(x,y,z,r,depth,m,n=32,top=r) {
    const ob=add(new THREE.CylinderGeometry(top,r,depth,n),m,x,y,z);
    ob.rotation.x=PI/2;return ob;
  }
  function oval(x,y,z,rx,ry,rz,m,n=12,k=8) {
    const ob=add(new THREE.SphereGeometry(1,n,k),m,x,y,z);
    ob.scale.set(rx,ry,rz);return ob;
  }
  function rod(a,b,r,m,end=r,n=10){
    const dir=V(...b).sub(V(...a));
    const o=add(new THREE.CylinderGeometry(end,r,dir.length(),n),m,...V(...a).lerp(V(...b),.5).toArray());
    o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return o;
  }
  function ring(x,y,z,r,d,m,n=48,k=7){
    return add(new THREE.TorusGeometry(r,d,k,n),m,x,y,z);
  }
  function carving(contour,z,h,b,m){
    const s=new THREE.Shape(contour.map(([x,y])=>new THREE.Vector2(x,y)));
    const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5});
    return add(geo,m,0,0,z);
  }
  function jewel(x,y,z,rx,ry,h,m,n=8,angle=0){
    const o=grid(n,2,(u,v,i,j)=>{
      const a=TAU*u, f=[1,.77,.30][j];
      return [f*rx*cos(a),f*ry*sin(a),h*[0,.53,1][j]];
    },m);
    o.position.set(x,y,z);o.rotation.z=angle;
    const top=disk(x,y,z+h,.3,.018,m,n);
    top.scale.set(rx,1,ry);top.rotateY(angle);return o;
  }
  // A parallel-transport sweep keeps every carved tip smooth through tight turns.
  function flourish(nodes,radii,m,steps=16,sides=7,flat=1){
    const path=new THREE.CatmullRomCurve3(nodes.map(p=>V(...p)),false,'catmullrom',.48);
    const centers=path.getPoints(steps);
    let lateral=null;
    const frames=centers.map((p,i)=>{
      const t=centers[Math.min(steps,i+1)].clone().sub(centers[Math.max(i-1,0)]).normalize();
      if(!lateral)lateral=V(0,0,1).cross(t);
      if(lateral.lengthSq()<1e-9)lateral=V(1,0,0);
      lateral=lateral.clone().addScaledVector(t,-t.dot(lateral)).normalize();
      return [lateral,t.clone().cross(lateral).multiplyScalar(flat)];
    });
    return grid(sides,steps,(u,v,i,j)=>{
      let r=radii;
      if(Array.isArray(r)){
        const t=v*(r.length-1),k=Math.min(r.length-2,Math.floor(t));
        r=THREE.MathUtils.lerp(r[k],r[k+1],t-k);
      }
      return centers[j].clone().addScaledVector(frames[j][0],r*cos(TAU*u)).addScaledVector(frames[j][1],r*sin(TAU*u)).toArray();
    },m);
  }

  // Thirteen bent staves. The transverse arc of each is slightly proud of the glue lines.
  const ribCount=13;
  const stains=[0x953c23,0xf1a352,0xc45b2e,0xffbe67,0x9e3624,0xe89144,0x792525];
  for(let rib=0;rib<ribCount;rib++){
    const stain=new THREE.Color(stains[Math.min(rib,12-rib)]);
    grid(7,46,(u,v)=>{
      const a=PI/2-PI*(rib+u)/ribCount,t=-cos(PI*v),w=width(t);
      const r=w*(1+.005*sin(PI*u));
      const light=(.78+.23*sin(PI*u))*(.78+.22*sin(v*PI));
      return [r*sin(a),26*t-1,-1.15-.927*r*cos(a),u,v,stain.clone().multiplyScalar(light)];
    },ribs);
  }
  const outlineBand=(sections,m)=>grid(112,sections.length-1,(u,v,i,j)=>{
    const [x,y]=outline(u*TAU),[s,z]=sections[j];
    return [x*s,(y+1)*s-1,z,5*u,v];
  },m);
  outlineBand([[1,-1.16],[1.008,-1.04],[1.009,-.76],[1.009,-.24],[1.002,-.03],[.993,.09],[.956,.09],[.95,-.09]],ebony);
  outlineBand([[1.007,-.96],[1.011,-.88],[1.011,-.61],[1.007,-.55]],amber);
  outlineBand([[1.008,-.52],[1.011,-.46],[1.011,-.37],[1.008,-.31]],gold);
  outlineBand([[.992,.085],[.988,.138],[.977,.138],[.973,.085]],bone);
  outlineBand([[.966,.08],[.963,.135],[.954,.135],[.949,-.015]],gold);
  // A pierced soundboard. UV coordinates stay in the plane of the wood.
  grid(128,1,(u,v)=>{
    let [x,y]=outline(u*TAU);
    x*=.96;y=(y+1)*.96-1;
    if(!v){
      const a=Math.atan2(y-3.1,x);
      [x,y]=polar(6,a);
    }
    return [x,y,0,(21+x)/42,(y+28)/54];
  },honey);

  function endCap(t1,t2,m,offset){
    grid(52,5,(u,v)=>{
      const a=PI*u-PI/2;
      const curl=.013*cos(4*a)-.018*cos(2*a);
      const t=THREE.MathUtils.lerp(t1===-1?-1:t1+curl,t2+curl,v);
      const r=width(t)+offset*(t1===-1?v:1);
      return [r*sin(a),26*t-1-.055,-1.15-.927*r*cos(a)];
    },m);
  }
  endCap(-1,-.884,rose,.11);
  endCap(-.921,-.885,ebony,.18);
  endCap(-.897,-.886,gold,.22);
  endCap(-.912,-.907,bone,.22);
  rod([0,-26.85,-1.12],[0,-27.4,-1.12],.88,gold,.58,16);
  rod([0,-27.4,-1.12],[0,-27.84,-1.12],.62,ebony,.94,16);
  oval(0,-27.82,-1.12,.8,.29,.8,bronze);
  oval(0,-28.03,-1.12,.45,.16,.45,teal);

  // Gilt fern on the centre stave.
  const backZ=(x,y,d=.1)=>-1.15-.927*sqrt(Math.max(0,(1.005*width((y+1)/26))**2-x*x))-d;
  for(const side of [-1,1]){
    const curl=(pts,r,m)=>flourish(pts.map(([x,y])=>[side*x,y,backZ(x,y)]),r,m,18,5);
    curl([[.18,-12],[1.28,-9.7],[1.24,-6],[.07,-3.2],[1.1,.7],[.98,4.1],[.01,7.6]],[.035,.133,.14,.065,.12,.065,.014],gold);
    curl([[1.49,-5.25],[2.27,-2.02],[2,1.8],[1.39,3.2]],[.05,.2,.13,.018],bone);
    curl([[.22,-12],[1.32,-14.6],[1.13,-17.1],[.06,-20.3]],[.07,.14,.14,.008],gold);
    curl([[.2,-13],[.63,-15.1],[.08,-17.6]],[.025,.25,.01],turquoise);
  }
  const backCenter=backZ(0,-8);
  ring(0,-8,backCenter,1.26,.14,gilt,32);
  oval(0,-8,backCenter,1.13,1.13,.26,teal);
  oval(0,-8,backCenter-.12,.44,.8,.3,turquoise);

  // Rose window: a deep, stepped soundhole with two intersecting layers of tracery.
  const cy=3.1;
  function surround(points,m,n=80){
    grid(n,points.length-1,(u,v,i,j)=>[...polar(points[j][0],u*TAU),points[j][1]],m);
  }
  surround([[6.4,-2.1],[5.82,-1.98],[5.82,.17],[5.94,.31],[7.43,.31],[7.62,.09],[7.62,-.04]],rose);
  disk(0,cy,-2.04,6.18,.11,black,64);
  surround([[5.82,.26],[5.87,.42],[6.01,.46],[6.17,.37],[6.17,.26]],gold);
  surround([[6.24,.26],[6.34,.38],[7.19,.38],[7.26,.27]],green);
  surround([[7.34,.26],[7.4,.37],[7.54,.32],[7.64,.07]],gilt);
  surround([[7.74,.01],[7.92,.01]],rose);
  surround([[5.77,-1.14],[5.8,-.81]],bronze);
  for(let i=0;i<32;i++){
    const a=TAU*i/32;
    const [x,y]=polar(6.77,a);
    jewel(x,y,.37,i%2?.25:.38,i%2?.29:.68,.105,i%2?turquoise:gilt,4,a);
  }
  const count=8;
  for(let i=0;i<count;i++){
    const a=TAU*i/count+PI/8;
    const petal=(r,offset,z)=>[...polar(r,a+offset*PI/8),z];
    flourish([petal(.79,0,.035),petal(2.5,-.78,.065),petal(3.92,-.59,.085),petal(5.97,0,.12),
      petal(3.92,.59,.085),petal(2.5,.78,.065),petal(.79,0,.035)],.158,bone,24,7);
    flourish([petal(2.54,.84,-.17),petal(4,1.34,-.14),petal(5.14,1.73,-.16),petal(5.8,2.1,-.16)],.133,amber,10,6);
    flourish([petal(2.54,1.16,-.17),petal(4,.66,-.14),petal(5.14,.27,-.16),petal(5.8,-.1,-.16)],.133,amber,10,6);
    const [x,y]=polar(5.35,a+PI/8);
    jewel(x,y,-.13,.71,.39,.18,gilt,4,a);
    const p=polar(2.04,a);
    jewel(...p,.06,.75,.33,.14,gold,4,a);
  }
  disk(0,cy,.03,1.42,.37,bronze,16,1.25);
  ring(0,cy,.225,1.13,.148,gilt,32);
  jewel(0,cy,.18,1.06,1.06,.52,gem,10);

  const bilateral=half=>half.concat(half.slice().reverse().map(([x,y])=>[-x,y]));
  // The bridge is a pair of carved wings with inset pearl eyes.
  carving(bilateral([[.01,-15.86],[1.24,-15.14],[3.73,-15.14],[4.19,-14.3],[6.9,-13.78],
    [9.07,-13.8],[10.72,-13.2],[11.42,-11.71],[11.11,-10.49],[10.28,-9.91],[8.93,-10.1],
    [7.56,-11.36],[6.42,-11.95],[4.26,-11.59],[3.75,-11.12],[.01,-11.12]]),.16,.47,.16,ebony);
  carving([[-3.82,-14.77],[3.82,-14.77],[3.62,-11.77],[-3.62,-11.77]],.71,.42,.16,red);
  carving([[-3.32,-12.22],[3.32,-12.22],[3.32,-11.86],[-3.32,-11.86]],1.19,.65,.095,bone);
  for(const s of [-1,1]){
    const line=(nodes,r,m,z=.825)=>flourish(nodes.map(([x,y])=>[s*x,y,z]),r,m,18,6);
    line([[3.8,-13.9],[6.08,-12.75],[8.75,-13.19],[10.34,-12.85],[10.95,-11.9],[10.43,-10.67],[9.37,-10.82]],[.03,.17,.19,.18,.16,.12,.04],gold);
    line([[4.21,-12.07],[5.68,-12.42],[7.7,-12.36],[8.93,-11.11]],[.05,.08,.15,.03],bone);
    line([[3.8,-14.13],[5.21,-13.74],[7.52,-13.64]],[.015,.107,.011],turquoise);
    ring(9.52*s,-11.75,.819,.65,.097,bronze,18,5);
    oval(9.52*s,-11.75,.817,.56,.55,.265,turquoise);
    jewel(4.32*s,-13.1,.78,.35,.61,.15,gilt,4);
  }
  jewel(0,-15.02,.84,.58,.81,.23,gold,4);
  jewel(0,-15.02,1.05,.31,.54,.18,turquoise,4);

  // Rounded heel, planed neck and a fluted fingerboard tongue.
  const neckPoints=[[18.75,3.52,6.9],[20.3,3.72,6],[21.9,3.49,4.59],[24.3,3.33,3.17],
    [27.4,3.18,2.75],[33,3.02,2.56],[41.6,2.84,2.48],[45.5,2.78,2.66],[47.35,2.77,3.37]];
  function neckSection(u,j,d=0){
    const [y,r,h]=neckPoints[j],a=u*PI;
    return [(r+d)*cos(a),y,.27-(h+d)*sin(a)**.8];
  }
  grid(24,neckPoints.length-1,(u,v,i,j)=>neckSection(u,j),red);
  for(const [a,b,m] of [[.394,.607,ebony],[.43,.57,amber],[.484,.516,rose],[.182,.205,gold],[.795,.818,gold]]){
    grid(8,neckPoints.length-1,(u,v,i,j)=>neckSection(a+(b-a)*u,j,.028+(.24-(b-a))*.32),m);
  }
  // The chased heel and ferrule wrap completely underneath the neck.
  function cuff(y,r,h,thickness,m){
    const profile=[[-.5,-.08],[-.43,.07],[-.35,.12],[.35,.12],[.43,.07],[.5,-.08]];
    grid(24,profile.length-1,(u,v,i,j)=>{
      const [d,k]=profile[j],a=u*PI;
      return [(r+k)*cos(a),y+d*thickness,.27-(h+k)*sin(a)**.8];
    },m);
  }
  cuff(24.99,3.37,3.34,1.95,green);
  cuff(24.19,3.44,3.44,.39,gold);
  cuff(25.6,3.42,3.42,.27,gold);
  cuff(26.2,3.27,3.04,.16,bronze);
  cuff(45.65,2.82,2.85,.67,ebony);
  cuff(45.35,2.86,2.84,.19,gold);
  cuff(46.05,2.85,3.02,.21,amber);
  oval(0,46.93,-1.09,2.85,.81,1.81,rose);
  const fretHalf=y=>3.49-.023*(y-14);
  const tongue=bilateral([[.01,11.83],[.95,13.15],[2.7,13.07],[3.42,13.78],[2.72,46.9],[.01,46.9]]);
  carving(tongue,.158,.76,.125,ebony);
  for(const s of [-1,1]){
    const edge=(y,d,z)=>[s*(fretHalf(y)-d),y,z];
    rod(edge(13.95,.11,.96),edge(46.9,.11,.96),.107,bone);
    rod(edge(13.69,.34,1.033),edge(46.95,.34,1.033),.035,gold,.035,6);
    rod(edge(21.55,-.02,.29),edge(46.86,-.02,.29),.094,amber);
    flourish([[0,12.13,1.06],[s*.88,13.43,1.08],[s*2.65,13.34,1.08],[s*3.35,14.1,1.04]],[.05,.087,.08,.03],gold,10,6);
  }
  function fingerMark(y,scale){
    jewel(0,y,1.048,.46*scale,.84*scale,.039,gold,4);
    jewel(0,y,1.091,.27*scale,.57*scale,.031,turquoise,4);
    for(const s of [-1,1])jewel(.84*s*scale,y,1.047,.27*scale,.17*scale,.046,bone,4);
  }
  fingerMark(13.94,1.04);
  const fret=n=>46.47-58.52*(1-2**(-n/12));
  for(let i=1;i<=13;i++){
    const y=fret(i),w=fretHalf(y)-.14;
    rod([-w,y,1.065],[w,y,1.065],.092,gilt,.092,8);
    if([3,5,7,10,12].includes(i))fingerMark((y+fret(i-1))/2,i===7?1.25:.85);
  }
  carving([[-2.75,46.24],[2.75,46.24],[2.75,46.74],[-2.75,46.74]],1.08,.39,.11,bone);
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.802,t=(i-3.5)*.561;
    const r=.054-.0034*i,m=i===0||i===3||i===6?gut:string;
    disk(x,-13.99,1.312,.257,.134,bronze,10,.205);
    disk(x,-13.99,1.402,.151,.12,dark,10,.122);
    rod([x,-13.94,1.45],[x,-12.12,1.956],r,m,r,7);
    rod([x,-12.12,1.956],[t,46.5,1.622],r,m,r,8);
  }

  // Slotted pegbox, bent back at the nut. Each course winds to its own spindle.
  const box=bench=sub(0,46.65,.45);
  const tilt=-.515;
  box.rotation.x=tilt;
  const frame=bilateral([[.015,-.68],[2.51,-.68],[2.93,.6],[3.38,12.11],[3.43,14.49],[.015,14.49]]);
  carving(frame,-3.04,.51,.17,rose);
  carving([[-2.9,-.47],[2.9,-.47],[2.9,1.17],[-2.9,1.17]],-2.53,2.8,.15,ebony);
  carving([[-3.64,13.61],[3.64,13.61],[3.64,14.74],[-3.64,14.74]],-3.15,3.49,.16,green);
  carving(bilateral([[.01,1.82],[1.28,6.86],[1.92,8.9],[.83,10.27],[.01,12.91]]),-3.27,.085,.059,gold);
  carving(bilateral([[.01,2.91],[.94,6.87],[1.63,8.91],[.62,10.19],[.01,12.16]]),-3.35,.069,.05,green);
  oval(0,8.74,-3.37,.8,1.66,.16,bronze);
  oval(0,8.74,-3.46,.59,1.35,.202,turquoise);
  for(const s of [-1,1]){
    flourish([[2.54*s,.9,-3.19],[2.43*s,3.19,-3.24],[1.84*s,5.87,-3.24],[1.21*s,7.01,-3.24]],[.024,.131,.116,.022],gold,13,6);
    flourish([[2.66*s,13.99,-3.21],[2.44*s,10.82,-3.24],[1.19*s,9.24,-3.24]],[.032,.13,.046],gold,12,6);
    const rail=[[2.13,.23],[2.74,.18],[3.38,13.68],[2.54,13.76]].map(([x,y])=>[x*s,y]);
    carving(rail,-2.67,2.99,.153,red);
    rod([2.42*s,.29,.479],[2.99*s,13.76,.479],.133,gold);
    rod([2.17*s,1.2,.44],[2.51*s,13.75,.44],.062,bone);
    rod([2.98*s,.79,-2.35],[3.49*s,13.75,-2.35],.086,gold);
    for(let i=0;i<4;i++){
      const y=2.12+i*2.79+(s<0?0:1.32),right=3+.044*y;
      const x=s*(1.8-.48*i),t=s*(3.5-i)*.561;
      const p=(d)=>[s*d,y,-.89],far=right+(i<2?3.67:3.88);
      rod(p(-2.64),p(right+.49),.337,ebony,.393);
      rod(p(right-.17),p(right+.37),.79,bronze,.68,12);
      rod(p(right+.32),p(right+1.47),.46,gold,.362);
      rod(p(right+1.21),p(right+1.63),.59,gilt,.68,12);
      const button=bench=sub(...p((far+right+1.53)/2));
      button.rotation.x=.27*(i%3-1)*s;
      oval(0,0,0,1.38,1.02,.661,ebony,12,7);
      for(const sign of [-1,1]){
        oval(0,0,.46*sign,1.037,.714,.22,gold,10,5);
        oval(0,0,.541*sign,.879,.57,.227,teal,10,5);
        oval(0,0,.675*sign,.398,.204,.124,gilt,8,4);
      }
      bench=box;
      rod([x-.29,y,-.89],[x+.29,y,-.89],.401,i%2?bone:gilt,.401,9);
      rod([t,-.653,.949],[x,y,-.48],.052,string,.052,6);
    }
  }
  for(const y of [13.4,14.63])rod([-3.75,y,.36],[3.75,y,.36],.194,gilt);
  for(const s of [-1,1]){
    const side=(x,y,z)=>[s*x,y,z];
    rod(side(2.98,.55,-1.12),side(3.29,.55,-1.12),.93,bronze,.79,14);
    rod(side(3.28,.55,-1.12),side(3.42,.55,-1.12),.691,gilt,.58,14);
    oval(...side(3.39,.55,-1.12),.26,.54,.54,teal);
  }
  // Faceted gilt collar enclosing the throat at the end of the two rails.
  for(const [low,high,r0,r1,m] of [[14.4,14.91,3.72,3.87,bronze],[14.92,16.11,3.84,3.71,green],
      [14.79,15.09,3.98,3.98,gilt],[16.02,16.39,3.89,3.97,gold]]){
    grid(18,1,(u,v)=>[cos(TAU*u)*(v?r1:r0),v?high:low,-1.3+sin(TAU*u)*(v?r1:r0)*.675],m);
  }
  for(const a of [0,.66,1.25,1.89,2.5,PI,3.8,4.74,5.68]){
    oval(3.793*cos(a),15.54,-1.3+2.532*sin(a),.268,.234,.243,gold,8,5);
  }
  bench=root;

  // The figurehead is turned toward the player. The throat grows directly out of
  // the pegbox crown; two swept antlers and overlapping fins break the silhouette.
  const dragon=bench=sub(0,61.5,-7.5);
  dragon.rotation.y=.30;
  function headLoft(rows,m,n=20) {
    const smooth=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
    grid(n,(rows.length-1)*3,(u,v)=>{
      const i=v*(rows.length-1),j=Math.min(Math.floor(i),rows.length-2);
      const [x,y,ry,rz]=rows[j].map((_,k)=>smooth(rows[Math.max(0,j-1)][k],rows[j][k],rows[j+1][k],rows[Math.min(j+2,rows.length-1)][k],i-j));
      return [x,y+cos(u*TAU)*ry,sin(u*TAU)*rz];
    },m);
  }
  flourish([[0,-4.76,-1.21],[.23,-2.81,-.82],[1.18,-.34,-.45],[1.17,2.73,0]],[2.72,3.23,3.5,3.02],green,12,18,.83);
  headLoft([[-9.39,1.98,.02,.018],[-9.27,2.11,.85,1.02],[-8.66,2.33,1.34,1.57],[-7.43,2.28,1.22,1.82],
    [-6,2.23,1.11,1.59],[-4.59,2.44,1.71,2.18],[-3.69,2.87,2.49,2.58],[-2.11,2.92,3.14,2.96],
    [.48,2.74,3.38,3.35],[2.68,2.58,2.97,2.93],[4.25,2.48,1.87,1.99],[4.77,2.12,.01,.01]],teal);
  headLoft([[-8.47,-.47,.03,.05],[-8.2,-.47,.51,1.02],[-7.06,-.71,.62,1.33],[-5.7,-1.02,.59,1.51],
    [-4.22,-1.12,.87,1.61],[-2.51,-.98,1.44,2.31],[-.31,-.14,2,2.71],[1.68,.34,.01,.01]],green,14);
  oval(-3.32,.21,0,1.88,.91,1.56,dark);
  flourish([[-4.69,3.21,0],[-4.79,4.23,0],[-4.45,5.49,0],[-3.68,6.82,0]],[1.23,.88,.62,.019],gold,12,10);
  flourish([[-7.83,-.78,0],[-7.32,-1.85,0],[-5.78,-3.09,0],[-5.41,-4.15,0]],[.76,.64,.37,.01],gold,11,9);
  for(const s of [-1,1]){
    const side=(x,y,z)=>[x,y,s*z];
    const swept=(pts,r,m,k=14,n=8,f=1)=>flourish(pts.map(p=>side(...p)),r,m,k,n,f);
    const lens=(x,y,z,rx,ry,rz,m,a=0,n=12,k=7)=>{
      const o=oval(x,y,z*s,rx,ry,rz,m,n,k);o.rotation.z=a;return o;
    };
    const horn=[[-.36,4.5,1.68],[.79,5.97,2.22],[2.6,6.8,2.95],[5.13,7.26,3.33],[7.19,8.58,3.52],[7.96,10.21,3.53]];
    if(s<0)for(const p of horn){p[0]-=.66;p[1]+=.57;}
    swept(horn,[1.17,1.15,1.01,.72,.39,.012],bone,20,12);
    swept(horn.slice(0,3),[1.39,1.26,1.056],gold,10,12);
    const band=(a,b,r,m)=>rod(side(...a),side(...b),r,m,r*.985,12);
    band([.19,5.14,2.04],[.48,5.46,2.12],1.364,bronze);
    band([.41,5.39,2.12],[.6,5.62,2.16],1.382,gilt);
    band([1.62,6.37,2.58],[1.83,6.48,2.66],1.249,gilt);
    // The outer swept crest and several layers of scale plates.
    swept([[.25,3.36,1.85],[2.99,4.38,2.34],[5.64,5.16,2.41],[8.94,5.56,1.82]],[1.15,1.87,1.18,.025],green,14,9,.59);
    swept([[.95,3.48,2.61],[2.92,4.26,3.15],[5.61,5.18,2.93],[8.83,5.6,1.92]],[.29,.85,.68,.013],gold,14,9,.46);
    swept([[2.3,4.19,3.46],[4.74,4.98,3.27],[8.11,5.55,2.24]],[.073,.42,.02],teal,12,7,.49);
    for(let i=0;i<4;i++){
      const y=2.29-i*1.58,x=8.6-i*.68;
      const pts=[[.41,y+.57,1.94],[3.22,y+.37,2.36],[x-2.02,y-.42,1.95],[x,y+.41,.71]];
      swept(pts,[1.32,1.75,1.02,.025],green,12,8,.6);
      const top=pts.map(([a,b,c])=>[a,b+.21,c+.52]);
      swept(top,[.71,1.38,.74,.026],i%2?teal:turquoise,12,8,.49);
      swept([[1.1,y+.72,2.98],[3.87,y+.15,3.56],[x-2,y-.19,2.84],[x-.24,y+.34,1.58]],[.03,.174,.16,.008],i%2?gilt:green,12,5);
    }
    // Recessed amber almond under a heavy gold brow.
    lens(-2.24,3.01,2.78,1.49,1.13,.37,dark,.26);
    lens(-2.34,3.06,3.03,1.141,.814,.286,gold,.26);
    lens(-2.41,3.08,3.17,.911,.714,.303,eye,.25);
    lens(-2.58,3.02,3.43,.206,.647,.117,black,-.13);
    lens(-2.89,3.36,3.49,.192,.175,.094,pearl,0,8,5);
    swept([[-4.35,3.48,1.85],[-3.52,3.52,2.76],[-2.55,3.96,3.15],[-.87,4.43,3.33],[1.56,5.16,3.13]],[.095,.37,.509,.51,.025],gold,16,9,.76);
    swept([[-3.91,2.48,2.16],[-3.04,2.08,2.85],[-1.79,2.32,3.21],[-.69,2.95,3.34]],[.064,.16,.185,.017],turquoise,12,7);
    swept([[-1.46,1.62,2.8],[-.25,2.44,3.4],[1.15,3.55,3.37],[3.9,3.94,3.49]],[.19,.83,.95,.011],teal,14,8,.57);
    swept([[-1.72,.67,2.65],[.44,1.33,3.38],[2.46,2.39,3.67],[4.39,2.96,3.84]],[.06,.72,.62,.012],turquoise,13,9,.59);
    swept([[-2.36,-.32,2.39],[.14,.23,3.36],[2.04,.84,3.89],[3.82,1.66,3.94]],[.06,.32,.38,.017],gold,13,8,.6);
    // Nostrils, gold whisker and separated, carved teeth.
    lens(-8.05,2.61,1.42,.93,.564,.294,gold,.43);
    lens(-8.08,2.62,1.67,.584,.347,.134,dark,.43);
    swept([[-9.19,1.85,.78],[-8,1.42,1.39],[-6.11,1.38,1.43],[-3.62,1.42,2.48],[-1.05,.72,2.95]],[.048,.17,.115,.19,.061],gilt,14,7);
    swept([[-8.12,1.49,1.07],[-8.06,.69,1.19],[-7.72,.12,1.25],[-7.42,-.19,1.26]],[.424,.337,.19,.011],pearl,10,8);
    swept([[-5.81,1.42,1.08],[-5.59,.75,1.2],[-5.11,.14,1.21]],[.379,.247,.02],bone,8,8);
    swept([[-6.74,-.55,1.07],[-6.78,-.019,1.15],[-6.66,.43,1.17]],[.254,.194,.012],pearl,8,7);
    swept([[-8.14,-.64,.79],[-7.11,-1.01,1.21],[-4.71,-1.46,1.45],[-2.01,-1.11,2.46],[.73,-.68,3.28]],[.043,.153,.211,.274,.037],gold,14,7);
  }
  bench=root;

  // Batch the fixed joinery by finish. All surfaces keep their own UVs and normals.
  root.updateMatrixWorld(true);
  const batches=new Map();
  root.traverse(part=>{
    if(!part.isMesh)return;
    const g=part.geometry;
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    g.applyMatrix4(part.matrixWorld);
    if(!batches.has(part.material))batches.set(part.material,[]);
    batches.get(part.material).push(g);
  });
  root.clear();
  for(const [m,geos] of batches){
    const g=mergeGeometries(geos,false);
    g.translate(0,-20,4);
    g.scale(.01,.01,.01);
    add(g,m).name=m.name;
    for(const piece of geos)piece.dispose();
  }
  function basis(camera,angle){
    const normal=camera.normalize();
    const R=V(0,1,0).cross(normal).normalize();
    const U=normal.clone().cross(R);
    return new THREE.Matrix4().makeBasis(
      R.clone().multiplyScalar(cos(angle)).addScaledVector(U,-sin(angle)),
      U.clone().multiplyScalar(cos(angle)).addScaledVector(R,sin(angle)),normal);
  }
  root.quaternion.setFromRotationMatrix(basis(V(...view),.674).multiply(basis(V(.71,-.34,1),0).transpose()));
  return root;
}
