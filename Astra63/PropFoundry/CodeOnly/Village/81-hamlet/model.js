import * as THREE from 'three';

// 지붕 없는 돌우물. Ground origin at the shaft centre. 2.23 m across the coping.
export const view = [.48, .69, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '지붕 없는 돌우물';
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  const {sin,cos,PI}=Math, tau = PI*2;
  let seed=8124137;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+rand()*(b-a), pick=a=>a[Math.floor(rand()*a.length)];
  const batches=[];
  function layer(name,roughness,metalness=0) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    const b={mat,p:[],n:[],uv:[],c:[]};
    batches.push(b); return b;
  }
  const rock=layer('Hand-dressed river limestone and lime joints',.91);
  const oak=layer('Chestnut heartwood and cut grain',.78);
  const metal=layer('Weathered blued iron and worn rivets',.42,.65);
  const cord=layer('Hemp winding',.89);
  const pond=layer('Cold spring water',.23,.19);
  const vine=layer('Young ivy',.8);
  const C=(hex,f=1)=>new THREE.Color(hex).multiplyScalar(f);
  const tint=(c,k)=>c.clone().multiplyScalar(k);
  function tri(B,a,b,c,ca,cb=ca,cc=ca) {
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if(n.lengthSq()<.5)return;
    const d=Math.abs(n.y)>.65?1:Math.abs(n.x)>.7?0:2;
    for(const v of [a,b,c]){
      B.p.push(v.x,v.y,v.z); B.n.push(n.x,n.y,n.z);
      B.uv.push(d===0?v.z:v.x,d===1?v.z:v.y);
    }
    for(const col of [ca,cb,cc])B.c.push(col.r,col.g,col.b);
  }
  function strip(B,A,D,c1,c2=c1,tones=null,close=true) {
    for(let i=0;i<A.length-(close?0:1);i++){
      const j=(i+1)%A.length,k=tones?tones[i]:1;
      const l=tint(c1,k),h=tint(c2,k);
      tri(B,A[i],A[j],D[j],l,l,h); tri(B,A[i],D[j],D[i],l,h,h);
    }
  }
  function lid(B,R,c,up,center) {
    const mid=center||R.reduce((s,v)=>s.add(v),V(0,0,0)).divideScalar(R.length);
    R.forEach((v,i)=>{const w=R[(i+1)%R.length];tri(B,mid,up?v:w,up?w:v,c)});
  }
  const ring=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i));
  const polar=(a,r,y)=>V(r*sin(a),y,r*cos(a));
  function axisFrame(a,b) {
    const Y=b.clone().sub(a).normalize();
    const X=V(0,Math.abs(Y.z)>.98?1:0,Math.abs(Y.z)>.98?0:1).cross(Y).normalize();
    const Z=X.clone().cross(Y);
    return (x,y,z)=>a.clone().addScaledVector(X,x).addScaledVector(Y,y).addScaledVector(Z,z);
  }
  function turned(B,a,b,r,col,n=12,bevel=.003,r2=r,grain=0) {
    const h=a.distanceTo(b), f=axisFrame(a,b),e=Math.min(bevel,h*.4,r*.35,r2*.35);
    const tones=ring(n,()=>1+grain*(rand()-.5));
    let P,pc;
    for(const [y,radius,light] of [[0,r-e,.8],[e,r,.92],[h-e,r2,1],[h,r2-e,1.18]]){
      const Q=ring(n,t=>f(sin(t)*radius,y,cos(t)*radius));
      const color=tint(col,light);
      if(P)strip(B,P,Q,pc,color,tones);else lid(B,Q,color,false);
      P=Q;pc=color;
    }
    lid(B,P,pc,true);
  }
  function line(B,pts,r,c,n=6) {
    let A,X;
    pts.forEach((v,i)=>{
      const T=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize();
      if(!X)X=Math.abs(T.x)>.9?V(0,0,1):V(1,0,0);
      X.addScaledVector(T,-X.dot(T)).normalize();
      const Z=X.clone().cross(T);
      const D=ring(n,t=>v.clone().addScaledVector(X,r*sin(t)).addScaledVector(Z,r*cos(t)));
      if(A)strip(B,A,D,c);else lid(B,D,c,false);
      A=D;
    });
    lid(B,A,c,true);
  }
  const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const ink=C(0x503326),dark=C(0x35434b),iron=C(0x53636a),pewter=C(0x9aa6a0);
  // Rings of separate voussoirs. Subdivision along the arc lets the mortar
  // stay in shadow even at the middle of a long, battered block.
  const palette=[0xb9b2a1,0xb9ab95,0x948e85,0xb0a79a,0xa6a5a1,0xc3b7a3,0xa39a8a,0x9fa2a0];
  function stone(a,b,bottom,top,r0,r1,base) {
    const y0=bottom,y1=top;
    const w=(b-a)*.45,cz=between(.023,.04),cx=between(.021,.048);
    const offset=between(-.008,.008),lip=between(.012,.027);
    const shape=[
      [-1,0],[ -1,1],[-.53,1],[0,1],[.57,1],[1,1],[1,0],
      [1,-2],[1,-1],[.5,-1],[0,-1],[-.5,-1],[-1,-1],[-1,-2]
    ];
    const wear=shape.map(()=>[between(-.007,.007),between(-.006,.006),between(-.005,.005)]);
    const chip=1+Math.floor(rand()*5);
    const tones=shape.map(()=>between(.94,1.05));
    let P,pc;
    for(const [y,cut,lit] of [[y0,lip,.7],[y0+lip,0,.85],[y1-lip,0,1.02],[y1,lip,1.16]]) {
      const over=y>(y0+y1)/2;
      const Q=shape.map(([s,t],i)=>{
        const inside=t<0,corner=t===0||t===-2;
        const nick=i===chip&&over?.014:0;
        const rad=inside?r0+cut+(corner?cz:0):r1-cut-(corner?cz:0)-nick;
        const u=s*(w-cut-(corner?0:cx));
        const alt=over?wear[i][1]+offset-(cut?nick*.36:nick):bottom?wear[i][1]:0;
        return polar((a+b)*.5+(u+wear[i][2])/.9,rad+wear[i][0],y+alt);
      });
      const c=tint(base,lit);
      if(P)strip(rock,P,Q,pc,c,tones);
      else lid(rock,Q,c,false);
      P=Q;pc=c;
    }
    lid(rock,P,pc,true);
  }
  const heights=[0,.196,.4,.603,.852];
  for(let level=0;level<4;level++){
    const cap=level===3, count=[13,15,14,14][level],start=[.17,.39,.105,.335][level];
    const turns=samples(count,t=>start+tau*t+(t===0||t===1?0:between(-.048,.048)));
    for(let k=0;k<count;k++){
      const inner=(cap?.67:.72)+between(-.01,.01),outer=(cap?1.107:level===0?1.078:1.04)+between(-.012,.012);
      stone(turns[k]+.005,turns[k+1]-.005,heights[level]+(level?.006:0),heights[level+1]-.004,
        inner,outer, C(pick(cap?[0xc2b5a0,0xcaba9d,0xb6aa96,0xb1aa9a]:palette),[.67,.9,.98,.87][level]));
    }
  }
  let prev;
  for(const [r,y,k] of [[.744,.019,.32],[.998,.019,.59],[.998,.615,.77],[1.048,.63,.8],[1.048,.825,.9],[.696,.825,.67],[.696,.63,.52],[.744,.61,.38],[.744,.019,.32]]){
    const q=ring(56,a=>polar(a,r,y));
    if(prev)strip(rock,prev,q,C(0x665e51,k));
    prev=q;
  }
  // Water lies well below the rim. The reflected opening shifts off centre.
  let lastColor;prev=null;
  for(const [r,t] of [[.766,0x112d35],[.58,0x114751],[.435,0x15717a],[.295,0x25868c],[.14,0x3b9691]]){
    const q=ring(40,a=>polar(a,r,.576).add(V(.09*(.766-r),0,-.12*(.766-r))));
    if(prev)strip(pond,prev,q,lastColor,C(t));prev=q;lastColor=C(t);
  }
  lid(pond,prev,lastColor,true);
  for(const [r,a,b,x,z] of [[.18,.15,1.8,-.17,-.03],[.24,-2.6,-.6,-.17,-.03],[.32,.1,1.12,-.17,-.03],[.1,-1,.65,.24,-.31]]){
    const arc=d=>samples(12,t=>polar(a+(b-a)*t,r+sin(t*PI)*d,.58).add(V(x,0,z)));
    strip(pond,arc(.012),arc(0),C(0x85c7bd),C(0x509d9f),null,false);
  }
  // Hewn uprights with octagonal corner cuts and individually tapered grain.
  const winch=1.57,zBar=-.105;
  for(const side of [-1,1]) {
    const x=side*.889;
    const postRing=(y,w,d,e)=>[[-w+e,d],[w-e,d],[w,d-e],[w,-d+e],[w-e,-d],[-w+e,-d],[-w,-d+e],[-w,d-e]].map(([u,v])=>V(x+u,y,zBar+v));
    function sleeve(profile,B,base) {
      let L,p;
      for(const [y,w,d,f] of profile) {
        const R=postRing(y,w,d,.023),col=tint(base,f);
        if(L)strip(B,L,R,p,col,[1,1.14,.86,1.1,.95,1.08,.89,1.12]);else lid(B,R,col,false);
        L=R;p=col;
      }
      lid(B,L,p,true);
    }
    sleeve([[.811,.098,.119,.51],[.962,.098,.119,.85],[1.5,.098,.119,1],[1.735,.098,.119,1.08],[1.773,.075,.095,1.26]],oak,C(0x965932));
    for(const s of [-1,1])for(let g=0;g<7;g++) {
      const h=between(.09,.45),y=between(.93,1.67-h);
      const a=(g-3)*.02,k=between(.003,.009);
      const streak=w=>samples(6,t=>{
        const u=a+.006*sin(5*t+g)+w*sin(PI*t);
        return V(x+u*s,y+h*t,zBar+s*.11965);
      });
      strip(oak,streak(k),streak(0),C(pick([0x743918,0x713a1d,0xbe7842])),C(0x9f5d30),null,false);
      const sidegrain=w=>streak(w).map(p=>V(x+s*.09865,p.y,zBar-(p.x-x)));
      strip(oak,sidegrain(k),sidegrain(0),C(0x784024),C(0x995831),null,false);
    }
    for(const d of [-1,1]){
      const f=(u,v)=>V(x+u,side<0?1.231+v:1.35+v,zBar+d*.1201);
      const knot=(r,t)=>f(.016+sin(t)*r*d+.34*r*cos(t),cos(t)*r*2.66);
      const p=ring(10,t=>knot(.015,t)),q=ring(10,t=>knot(.020,t));
      strip(oak,p,q,C(0x6f391e),C(0x8b4822));
      lid(oak,ring(10,t=>knot(.008,t)),C(0x64371e),false);
      const bolt=v=>V(x,winch,zBar+d*v);
      turned(metal,bolt(.118),bolt(.129),.034,dark,10,.004);
      turned(metal,bolt(.126),bolt(.143),.022,pewter,6,.005);
    }
    for(const y of [.911,1.692]){
      sleeve([[y-.035,.1,.121,.76],[y-.03,.108,.128,1],[y+.03,.108,.128,1],[y+.035,.1,.121,1.42]],metal,dark);
      for(const d of [-1,1])turned(metal,V(x,y,zBar+d*.125),V(x,y,zBar+d*.143),.018,pewter,7,.005);
    }
    for(const k of [-1,1]){
      const f=d=>V(x+k*d,winch,zBar);
      turned(metal,f(.094),f(.123),.112,iron,12,.007);
      turned(metal,f(.118),f(.14),.081,dark,12,.006);
    }
  }
  const axis=x=>V(x,winch,zBar);
  turned(oak,axis(-1.089),axis(1.162),.058,C(0x75462b),12,.007,.058,.25);
  turned(oak,axis(-.724),axis(.724),.102,C(0x9f5f32),16,.014,.102,.27);
  for(const s of [-1,1]){
    turned(metal,axis(s*.621),axis(s*.684),.109,iron,16,.007);
    turned(oak,axis(s*.327),axis(s*.37),.139,C(0x814523),16,.01);
    turned(metal,axis(s*.32),axis(s*.345),.143,dark,16,.006);
  }
  turned(metal,axis(-1.061),axis(-1.102),.072,iron,10,.007);
  turned(metal,axis(-1.097),axis(-1.116),.033,pewter,8,.005);
  const crank=axis(1.127).add(V(0,-.292,.141));
  turned(metal,axis(1.127),crank,.048,iron,8,.009,.039);
  turned(metal,axis(1.052),axis(1.182),.081,dark,10,.012);
  turned(metal,axis(1.18),axis(1.201),.036,pewter,6,.005);
  turned(metal,crank.clone().add(V(-.04,0,0)),crank.clone().add(V(.104,0,0)),.055,dark,10,.006);
  turned(oak,crank.clone().add(V(.075,0,0)),crank.clone().add(V(.316,0,0)),.047,C(0xb37140),12,.012,.054,.2);
  turned(metal,crank.clone().add(V(.274,0,0)),crank.clone().add(V(.308,0,0)),.057,iron,12,.005);
  // Tightly packed single length of cord and free end leading to the pail.
  const rope=C(0xc69553);
  line(cord,samples(20*14,t=>{
    const ang=20*tau*t+.36;
    return axis(-.303+.606*t).add(V(0,cos(ang)*.117,sin(ang)*.117));
  }),.0155,rope,6);
  const bx=.304,bz=.846,by=.851;
  const pail=(a,r,y)=>polar(a,r,y+by).add(V(bx,0,bz));
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    const plank=C(pick([0xb4713a,0xab622d,0x945028,0xb96b30]));
    let last,lc;const edge=between(-.005,.004);
    for(const [y,r,h,lit] of [[0,.128,.227,.59],[.009,.133,.248,.74],[.275+edge,.169,.25,1],[.282+edge,.165,.225,1.35]]){
      const R=[pail(a-h,r,y),pail(a+h,r,y),pail(a+h,r-.022,y),pail(a-h,r-.022,y)];
      const col=tint(plank,lit);
      if(last)strip(oak,last,R,lc,col,[1,.65,.55,.73]);else lid(oak,R,col,false);
      last=R;lc=col;
    }
    lid(oak,last,lc,true);
  }
  turned(oak,pail(0,0,0),pail(0,0,.025),.129,ink,12,.003);
  for(const y of [.051,.222]){
    const r=.137+.132*y;
    let last;
    for(const [dr,h] of [[-.012,-.02],[0,-.02],[.003,-.016],[.007,.016],[.004,.02],[-.013,.02]]){
      const Q=ring(12,a=>pail(a+PI/12,r+dr,y+h));
      if(last)strip(metal,last,Q,iron);last=Q;
    }
    for(let i=0;i<6;i++)turned(metal,pail(i*PI/3,r-.003,y),pail(i*PI/3,r+.009,y),.009,pewter,7,.002);
  }
  for(const s of [-1,1]){
    const f=d=>V(bx+s*d,by+.236,bz);
    turned(metal,f(.144),f(.183),.032,dark,10,.003);
    turned(metal,f(.18),f(.202),.016,pewter,8,.004);
  }
  const bail=samples(18,t=>V(bx-.187*cos(t*PI),by+.24+.245*sin(PI*t),bz));
  line(metal,bail,.011,dark,7);
  const hook=bail[9];
  line(cord,samples(21,t=>V(bx+.018*sin(t*PI),winch+.110*(1-t)+t*(hook.y-winch)-.097*sin(t*PI),zBar+.041+(bz-zBar-.041)*t)),.0158,rope,7);
  line(cord,samples(36,t=>hook.clone().add(V((t-.5)*.083,.024*cos(6*PI*t),.024*sin(6*PI*t)))),.014,C(0xb67c40),6);
  // Ivy on the cool side. Folded blades, a stem at the notch, lighter tips.
  function leaf(o,size,slant,a) {
    const f=(u,v,w)=>polar(a,w*size,-size*(v*cos(slant)-u*sin(slant)))
      .add(V(cos(a),0,-sin(a)).multiplyScalar(size*(u*cos(slant)+v*sin(slant)))).add(o);
    const M=f(0,.39,.21),P=f(0,0,0),T=f(0,1,.32);
    const color=C(pick([0x709438,0x87a243,0x55853b,0x4f753c]));
    for(const s of [-1,1]){
      const edge=[P,f(s*.32,-.09,.05),f(s*.5,.19,.03),f(s*.39,.54,.08),T];
      for(let i=0;i<4;i++){
        const u=edge[i],v=edge[i+1],c=tint(color,.74+i*.17);
        tri(vine,M,u,v,tint(c,1.21),c,c);tri(vine,M,v,u,tint(c,.85));
      }
    }
  }
  for(const [a,h,k] of [[-.41,.646,1.07],[-.232,.36,.98],[-.559,.306,.91],[2.46,.424,.87]]){
    const f=t=>polar(a+.045*sin(t*8+a),1.117+.011*sin(t*PI)-.057*THREE.MathUtils.smoothstep(h*t,.225,.305),.853-h*t);
    const path=samples(14,f);
    path.unshift(polar(a,.964,.843),polar(a,1.044,.875),polar(a,1.093,.876));
    line(vine,path,.007,C(0x677238),5);
    for(const s of [-1,1])leaf(polar(a+s*.021,1.066,.879),k*.139,s*1.26,a);
    for(let i=0;i<8;i++)leaf(f(i/8),k*between(.117,.166)*(1-.47*i/8),i%2?-.87:.83,a);
    leaf(f(1),k*.078,.18,a);
  }
  for(const B of batches){
    const geo=new THREE.BufferGeometry();
    for(const [name,arr,width] of [['position',B.p,3],['normal',B.n,3],['uv',B.uv,2],['color',B.c,3]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,width));
    const mesh=new THREE.Mesh(geo,B.mat);mesh.name=B.mat.name;root.add(mesh);
  }
  return root;
}
