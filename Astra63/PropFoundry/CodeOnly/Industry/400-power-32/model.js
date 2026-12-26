import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.576,.488,1];

export function createProp(){
  // Batch permanent parts by finish to keep draw calls low.
  const prop=new THREE.Group(), parts=new Map();
  const V=(...p)=>new THREE.Vector3(...p), tau=Math.PI*2;
  const mat=(name,color,metalness=.33,roughness=.48)=>{
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness});
    parts.set(m,{p:[],n:[],uv:[]});
    return m;
  };
  function put(g,m,center=[0,0,0],q) {
    if(q)g.applyQuaternion(q);
    g.translate(...center);
    const {p,n,uv}=parts.get(m),a=g.attributes,index=g.index;
    for(let i=0;i<(index?.count??a.position.count);i++){
      const j=index?index.getX(i):i;
      p.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j));
      n.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j));
      uv.push(a.uv?.getX(j)??0,a.uv?.getY(j)??0);
    }
    g.dispose();
  }
  function finish(){
    for (const [m,{p,n,uv}] of parts){
      if(!p.length)continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }
  const axis=(a,b)=>new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(...b).sub(V(...a)).normalize());
  const mid=(a,b)=>a.map((v,k)=>(v+b[k])*.5);
  const len=(a,b)=>V(...a).distanceTo(V(...b));
  const box=(c,s,m,r=0,q)=>put(r?new RoundedBoxGeometry(...s,1,r):new THREE.BoxGeometry(...s),m,c,q);
  const beam=(a,b,w,d,m,r=0)=>box(mid(a,b),[w,len(a,b),d],m,r,axis(a,b));
  const rod=(a,b,r,m,seg=12,end=r)=>put(new THREE.CylinderGeometry(end,r,len(a,b),seg),m,mid(a,b),axis(a,b));
  const rot=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
  function face(m,a,b,c,d){
    const normal=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize();
    const {p,n,uv}=parts.get(m);
    p.push(...a,...b,...c); uv.push(0,0,1,0,1,1);
    for(let i=0;i<3;i++) n.push(...normal);
    if(d){p.push(...a,...c,...d); uv.push(0,0,1,1,0,1);
      for(let i=0;i<3;i++) n.push(...normal);}
  }
  const at=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r];
  const cyl=(r,lo,hi,m,seg=72,r2=r)=>rod([0,lo,0],[0,hi,0],r,m,seg,r2);
  const block=(t,r,y,w,h,d,m,b=0)=>box(at(t,r,y),[w,h,d],m,b,rot(0,t));
  function section(profile,m,n=72,start=0,end=tau){
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
      for(let j=0;j<profile.length;j++){
        const [r,h]=profile[j],[s,k]=profile[(j+1)%profile.length];
        face(m,at(a,r,h),at(b,r,h),at(b,s,k),at(a,s,k));
      }
    }
  }
  function ring(inside,outside,lo,hi,m,n=72,start=0,end=tau){
    section([[inside,lo],[outside,lo],[outside,hi],[inside,hi]],m,n,start,end);
  }
  const pipe=(pts,r,m,sides=10)=>put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),pts.length*3,r,sides),m);
  prop.name='Natural draught timber cooling tower';
  const iron=mat('Blue black structural iron',0x314752,.59,.49);
  const edge=mat('Worn galvanized edges',0x779597,.65,.42);
  const tar=mat('Tarred inner timber',0x332927,.01,.89);
  const shadow=mat('Damp packing laths',0x253435,.05,.86);
  const creosote=mat('Creosoted ribs',0x75492f,.02,.75);
  const cedar=mat('Weathered cedar staves',0xcf914f,.01,.77);
  const amber=mat('Seasoned larch',0xbd7942,.02,.73);
  const chalk=mat('Limewashed pine',0xffe9b3,.03,.71);
  const timber=mat('Water stained deal',0xa37958,.04,.72);
  const bronze=mat('Yellow brass unions',0xd29c53,.58,.4);
  const red=mat('Oxide red ironwork',0xac412e,.38,.45);
  const oxide=mat('Oxide flashing',0x983c2b,.42,.51);
  const green=mat('Brunswick green pipe enamel',0x2e6c66,.43,.39);
  const pale=mat('Warm cream handrail',0xe8cc93,.32,.48);
  const curb=mat('Dressed limestone coping',0xc0af95,.03,.83);
  const stone=mat('Battered masonry',0x8d8170,.02,.88);

  // Tightly fitted, individually toned vertical staves. Grain UVs follow the flare.
  if(typeof document!=='undefined'){
    let seed=1899;
    const rnd=()=>((seed=Math.imul(seed,22695477)+1>>>0)/4294967296);
    const c=document.createElement('canvas');
    c.width=1024;c.height=512;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#eae6dc';ctx.fillRect(0,0,1024,512);
    for(let i=0;i<16;i++){
      const x=i*64;
      ctx.fillStyle='rgba(60,40,34,'+(.24*rnd())+')';ctx.fillRect(x,0,64,512);
      ctx.fillStyle='rgba(62,49,41,.63)';ctx.fillRect(x,0,3.5,512);
      ctx.fillStyle='rgba(255,255,244,.62)';ctx.fillRect(x+4,0,2.5,512);
      for(let k=0;k<52;k++){
        const u=x+7+54*rnd(),y=rnd()*620-122,h=44+rnd()*333,d=rnd()*5-2.5;
        ctx.lineWidth=.45+rnd()**4*3.18;
        ctx.strokeStyle=k%3?'rgba(74,42,34,.12)':'rgba(255,255,229,.35)';
        ctx.beginPath();ctx.moveTo(u,y);ctx.bezierCurveTo(u+d,y+.26*h,u-d,y+.77*h,u,y+h);ctx.stroke();
      }
      for(const z of [0,512]){
        const g=ctx.createLinearGradient(0,z,0,z+(z?-1:1)*(75+175*rnd()));
        g.addColorStop(0,'rgba(52,45,34,.44)');
        g.addColorStop(1,'rgba(57,49,42,0)');
        ctx.fillStyle=g;ctx.fillRect(x,0,64,512);
        for(const u of [13,51]){
          ctx.fillStyle='rgba(48,41,37,.83)';ctx.fillRect(x+u,z?489:16,4.8,5.7);
          ctx.fillStyle='rgba(255,222,171,.37)';ctx.fillRect(x+u,z?495:22,4.8,2.1);
        }
      }
    }
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    cedar.map=amber.map=chalk.map=map;
  }

  const bays=16,dt=tau/bays,ct=Math.cos(dt/2);
  function band(r,y,h,m,th=.107){
    ring(r-th,r,y-h/2,y+h/2,m,bays);
  }
  function rib(t,r,y,s,h,w,d,m){
    const q=rot(0,t).multiply(rot(Math.atan2(s-r,h-y)));
    box(at(t,(r+s)/2,(y+h)/2),[w,Math.hypot(h-y,s-r),d],m,0,q);
  }
  function railing(r,y,n,skip){
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=a+tau/n;
      block(a,r,y+.521,.069,1.113,.069,iron);
      if(i===skip)continue;
      for(const h of [.458,1.043]){
        const d=h>.5?.072:.053;
        beam(at(a,r,y+h),at(b,r,y+h),d,d,h>.5?pale:iron);
      }
    }
  }
  // The draft passage is hollow all the way down to the packing chamber.
  const stack=[[7.695,5.156],[6.461,7.429],[5.42,10.172],[4.817,13.183],
    [4.66,15.936],[4.949,18.35],[5.511,20.207],[5.837,21.243]];
  for(let j=1;j<stack.length;j++){
    const [r,y]=stack[j-1],[s,h]=stack[j];
    for(let i=0;i<bays;i++){
      const a=i*dt,b=(i+1)*dt;
      const paint=j===stack.length-1?chalk:(i+2*j)%5===0?amber:cedar;
      face(paint,at(a,r,y),at(b,r,y),at(b,s,h),at(a,s,h));
      const uv=parts.get(paint).uv,start=uv.length-12;
      const u=((i+j)%4)/4,v=u+.25;
      uv.splice(start,12,u,0,v,0,v,1,u,0,v,1,u,1);
      face(tar,at(b,r-.145,y),at(a,r-.145,y),at(a,s-.145,h),at(b,s-.145,h));
      rib(a,r+.032,y,s+.032,h,.161,.165,creosote);
      if(j>4)rib(a,r-.162,y,s-.162,h,.133,.139,shadow);
      if(j<7){
        block(a,s+.143,h,.271,.342,.091,iron);
        rod(at(a,s+.159,h),at(a,s+.24,h),.078,edge,6,.066);
      }
    }
    band(s+.159,h,.195,iron,.275);
    band(s+.175,h+.079,.036,edge,.082);
    if(j>4)band(s-.112,h,.168,shadow,.18);
  }
  // Lipped discharge, weather flashing and a narrow rim walk.
  band(5.652,20.188,.294,oxide,.22);
  band(5.923,21.091,.211,red,.37);
  band(6.302,21.285,.263,iron,.695);
  band(6.331,21.429,.089,red,.738);
  band(5.764,21.374,.254,shadow,.221);
  railing(6.22,21.46,32,5);
  for(let i=0;i<bays;i++){
    const a=i*dt;
    rib(a,5.56,20.269,6.244,21.203,.155,.147,iron);
    beam(at(a,5.737,21.477),at(a,6.337,21.477),.062,.07,edge);
  }
  for(let i=0;i<4;i++){
    const a=dt*2*i;
    beam(at(a,5.387,19.907),at(a+Math.PI,5.387,19.907),.111,.135,iron);
  }
  band(5.364,19.895,.177,shadow,.193);
  cyl(.316,19.792,20.015,iron,12);

  // Canted shutter blades surround the wetted fill. Their overlaps stay open.
  cyl(8.878,0,.246,stone,bays,8.839);
  cyl(8.723,.232,.837,stone,bays,8.614);
  cyl(8.785,.798,1.046,curb,bays);
  cyl(8.602,1.042,1.173,iron,bays);
  cyl(7.732,1.133,4.963,shadow,bays,6.622);
  cyl(6.641,4.963,5.274,tar,bays);
  for(let i=0;i<bays;i++){
    const a=i*dt,b=a+dt,mid=a+dt/2;
    block(mid,8.552,.541,.074,.508,.163,stone);
    for(let k=0;k<8;k++){
      const y=1.477+.435*k,r=8.149-.121*k;
      const q=rot(0,mid).multiply(rot(-.561));
      const width=2*r*Math.sin(dt/2)-.063;
      box(at(mid,r*ct,y),[width,.381,.092],k%3===0?creosote:timber,0,q);
      box(at(mid,r*ct+.118,y-.157),[width,.041,.073],creosote,0,q);
    }
    block(a,8.283,1.234,.793,.219,.651,iron,.057);
    block(a,8.281,1.417,.524,.193,.546,green);
    rib(a,8.35,1.273,7.412,5.081,.268,.299,iron);
    rib(a,8.492,1.499,7.542,5.071,.137,.069,edge);
    beam(at(a,8.421,1.428),at(b,7.476,4.929),.158,.173,iron);
    beam(at(b,8.354,1.428),at(a,7.407,4.929),.137,.153,iron);
    block(mid,7.808,3.176,.331,.321,.194,green);
    rod(at(mid,7.872,3.179),at(mid,7.963,3.179),.105,bronze,6);
    rib(a,7.766,3.613,8.662,4.969,.193,.216,iron);
    block(a,7.439,4.792,.641,.273,.559,iron);
    block(a,8.436,.527,.689,.593,.726,curb,.035);
  }
  band(7.798,4.833,.286,green,.808);
  band(8.809,5.019,.263,iron,2.36);
  band(8.837,5.136,.101,red,.974);
  band(7.889,5.311,.294,oxide,.446);
  band(7.75,5.549,.118,pale,.416);
  railing(8.719,5.17,32,7);
  // Inclined access ladder with a small rest balcony at the waist.
  const tL=5.5*tau/32,first=7.5*tau/32;
  function ladder(t,r,y,s,h,n){
    const v=V(Math.cos(t),0,-Math.sin(t));
    const point=(u,dx)=>V(...at(t,r+(s-r)*u,y+(h-y)*u)).addScaledVector(v,dx).toArray();
    for(const q of [-1,1])beam(point(0,q*.328),point(1,q*.328),.081,.081,red);
    for(let k=1;k<=n;k++)beam(point(k/n,-.375),point(k/n,.375),.064,.06,edge);
  }
  ladder(first,9.033,.089,9.038,5.264,14);
  block(first,9.031,.079,.961,.158,.544,curb,.028);
  for(const y of [1.28,3.371,5.037])block(first,8.111,y,.36,.1,1.857,iron);
  for(let j=1;j<stack.length;j++){
    const [r,y]=stack[j-1],[s,h]=stack[j];
    const rr=r*ct+.451,ss=s*ct+(j===7?.824:.451);
    ladder(tL,rr,y,ss,h,j===7?3:Math.round((h-y)/.347));
    if(j<7)block(tL,ss-.202,h,.701,.08,.468,iron);
  }
  ladder(tL,6.55,21.214,6.55,22.435,3);
  block(tL,6.359,21.341,.669,.069,.489,iron);
  for(const j of [7.3125,5.3125,5.6875,7.6875]){
    const a=j*tau/32,top=j<6;
    const r=top?6.548:9.033,h=top?21.48:5.244;
    beam(at(a,r,h),at(a,r,h+.973),.077,.078,red);
    beam(at(a,r,h+.973),at(a,r-.454,h+.973),.081,.078,red);
    beam(at(a,r-.454,h+.973),at(a,r-.454,h),.075,.075,iron);
  }
  const rest=tL-.102;
  ring(4.813,5.998,13.032,13.205,iron,3,rest-.199,rest+.02);
  for(const t of [rest-.196,rest+.017]){
    rib(t,4.996,12.211,5.879,13.056,.109,.117,iron);
    block(t,5.942,13.699,.078,1.061,.078,red);
  }
  for(const y of [13.672,14.199])
    beam(at(rest-.196,5.942,y),at(rest+.017,5.942,y),.083,.083,pale);
  // Rising circulating main with riveted split flanges and an outboard gate valve.
  const t=.291,rp=9.743;
  pipe([at(t,rp,.184),at(t,rp,3.092),at(t,rp-.054,3.728),at(t,rp-.361,4.039),
    at(t,rp-.816,4.176),at(t,7.225,4.176)],.459,green,16);
  for(const [y,h,r,m] of [[0,.201,.742,iron],[.182,.201,.626,red],[.54,.129,.547,edge],
    [1.021,.134,.654,oxide],[1.153,.579,.546,green],[1.729,.132,.654,red],
    [2.678,.103,.591,iron],[2.783,.117,.594,red],[3.402,.103,.49,pale]]){
    rod(at(t,rp,y),at(t,rp,y+h),r,m,16);
  }
  for(const u of [7.999,8.185])rod(at(t,u,4.178),at(t,u+.134,4.178),.598,u<8?iron:red,16);
  for(const y of [2.874,1.839,.177]){
    const center=at(t,rp,y);
    for(let k=0;k<10;k++){
      const [x,_,z]=at(k*tau/10,y<.2?.646:.527,0);
      rod([center[0]+x,y,center[2]+z],[center[0]+x,y+.104,center[2]+z],.055,bronze,6);
    }
  }
  rod(at(t,10.011,1.444),at(t,10.551,1.444),.326,green,14,.179);
  rod(at(t,10.514,1.444),at(t,10.676,1.444),.263,bronze,14);
  rod(at(t,10.657,1.444),at(t,11.004,1.444),.103,iron,10);
  put(new THREE.TorusGeometry(.529,.074,7,20),red,at(t,10.933,1.444),rot(0,t));
  const valve=V(...at(t,10.933,1.444));
  for(let i=0;i<5;i++){
    const a=i*tau/5;
    const p=V(.52*Math.cos(a),.52*Math.sin(a),0).applyQuaternion(rot(0,t)).add(valve);
    rod(p.toArray(),valve.toArray(),.042,red,6);
  }
  rod(at(t,10.896,1.444),at(t,11.118,1.444),.144,bronze,8);
  // Paired low return pipes at the cold-water basin.
  for(const a of [.592,.739]){
    pipe([at(a,8.404,.613),at(a,9.392,.613),at(a,9.917,.546),at(a,10.119,.327),at(a,10.119,.136)],.249,green,12);
    rod(at(a,8.611,.613),at(a,8.844,.613),.379,iron,16);
    rod(at(a,9.168,.613),at(a,9.312,.613),.324,red,16);
    rod(at(a,10.119,0),at(a,10.119,.173),.387,iron,16);
  }
  return finish();
}
