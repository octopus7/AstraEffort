import * as THREE from 'three';

// 화살 박힌 방책. Portable 2 m mantlet section, supported on two skids.
// Set the pivot on the field. +Z faces the attack. Allow 1 m for the arrows.
export const view = [.675,.38,1];

export function createProp() {
  const root = new THREE.Group();root.name='화살 박힌 방책';
  const {sin,cos,PI,max,min,abs}=Math,tau=PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=(v,k=1)=>new THREE.Color(v).multiplyScalar(k);
  const tint=(c,k)=>c.clone().multiplyScalar(k);
  let seed=465861;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const rng=(a,b)=>a+(b-a)*random(),pick=a=>a[Math.floor(random()*a.length)];
  const layers=[];
  function layer(name,roughness,metalness=0){
    const b={mat:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true}),p:[],n:[],c:[],uv:[]};
    layers.push(b);return b;
  }
  const logs=layer('Split pine and axe-cut sapwood',.86);
  const rail=layer('Aged oak braces',.8);
  const iron=layer('Hand-forged iron spikes and washers',.49,.57);
  const hemp=layer('Plied flax lashings',.9);
  const shaft=layer('Ash shafts and waxed thread',.62);
  const feather=layer('Madder and ivory goose fletching',.79);
  const up=V(0,1,0),face=V(0,0,1),right=V(1,0,0);
  const gold=C(0xcb8b4c),pine=C(0x95502d),rust=C(0x72402a),cut=C(0x512d20);
  const coal=C(0x3e3029),grey=C(0x344149),steel=C(0x869395);
  function tri(B,a,b,c,ca,cb=ca,cc=ca,expected) {
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if(n.lengthSq()<.01)return;
    if(expected&&n.dot(expected)<0){[b,c]=[c,b];[cb,cc]=[cc,cb];n.negate()}
    const d=abs(n.y)>.675?1:abs(n.x)>.68?0:2;
    for(const v of [a,b,c]){
      B.p.push(v.x,v.y,v.z);B.n.push(n.x,n.y,n.z);
      B.uv.push(d===0?v.z:v.x,d===1?v.z:v.y);
    }
    for(const k of [ca,cb,cc])B.c.push(k.r,k.g,k.b);
  }
  function strip(B,A,D,c0,c1=c0,close=true,dir) {
    const get=(c,i)=>Array.isArray(c)?c[i]:c;
    for(let i=0;i<A.length-(close?0:1);i++){
      const j=(i+1)%A.length;
      tri(B,A[i],A[j],D[j],get(c0,i),get(c0,j),get(c1,j),dir);
      tri(B,A[i],D[j],D[i],get(c0,i),get(c1,j),get(c1,i),dir);
    }
  }
  function cap(B,L,c,normal,mid){
    const m=mid||L.reduce((a,v)=>a.add(v),V(0,0,0)).divideScalar(L.length);
    L.forEach((p,i)=>tri(B,p,L[(i+1)%L.length],m,c,c,c,normal));
  }
  const ring=(n,f)=>Array.from({length:n},(_,i)=>f(i*tau/n,i));
  const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const frame=(o,d,x=abs(d.x)>.91?face:right)=>{
    const Y=d.clone().normalize(),X=x.clone().addScaledVector(Y,-Y.dot(x)).normalize(),Z=X.clone().cross(Y);
    const point=(x,y,z)=>o.clone().addScaledVector(X,x).addScaledVector(Y,y).addScaledVector(Z,z);
    return {X,Y,Z,point};
  };
  function turned(B,o,d,profile,n=10,rot=0){
    const {Y,point}=frame(o,d);
    let A,c0;
    for(const [y,r,c] of profile){
      const D=ring(n,a=>point(sin(a+rot)*r,y,cos(a+rot)*r));
      if(A)strip(B,A,D,c0,c);else cap(B,D,c,Y.clone().negate());
      A=D;c0=c;
    }
    cap(B,A,c0,Y);
  }
  function rope(pts,r,c,closed=false){
    let A,initial,X=right.clone();
    pts.forEach((p,i)=>{
      const post=pts[closed?(i+1)%pts.length:min(i+1,pts.length-1)];
      const pre=pts[closed?(i+pts.length-1)%pts.length:max(i-1,0)];
      const F=frame(p,post.clone().sub(pre),X);X=F.X;
      const D=ring(7,a=>F.point(r*sin(a),0,r*cos(a)));
      if(A)strip(hemp,A,D,c);
      else{initial=D;if(!closed)cap(hemp,D,c,F.Y.clone().negate())}
      if(!closed&&i===pts.length-1)cap(hemp,D,c,F.Y);
      A=D;
    });
    if(closed)strip(hemp,A,initial,c);
  }
  const spine=y=>.022-.076*y;
  const PX=i=>(i-4.5)*.194;
  const heights=[1.29,1.532,1.38,1.471,1.232,1.071,1.393,1.328,1.565,1.372];
  const hues=[0x865133,0x75472c,0x9f6138,0x8c4f2d,0x75432c,0x95613e,0x805338,0x8a482b,0x9c5b31,0x79452c];
  // Axe-peeled trunks with different shoulder cuts. The cracked short
  // stake still shows the torn fibres on its high side.
  for(let i=0;i<10;i++){
    const x=PX(i),h=heights[i],splinter=i===5,color=C(hues[i]);
    const cx=rng(-.019,.019),cz=rng(-.014,.014),top=splinter?h-.092:h-rng(.215,.318);
    const n=11,rx=ring(n,()=>rng(.096,.106)),rz=ring(n,()=>rng(.09,.103));
    const d=ring(n,()=>rng(.88,1.14)),hewn=ring(n,()=>rng(-.038,.038));
    const theta=ring(n,a=>a-PI/n+rng(-.04,.04));
    const peak=ring(n,(_,j)=>h+(splinter?(j%2===0?.065:-.042):.009)*rng(.5,1.24));
    const contours=[];
    for(const [y,s,t,val,lift] of [[0,.92,0,.45,0],[.029,1,0,.55,0],[.17,1,0,.81,0],[.64,1.01,0,.96,0],
      [top-.05,1,0,1,.7],[top,.984,0,1.13,1],[top+.033,.89,.18,.88,1],[h,splinter?.87:.058,1,1.13,0]]){
      const pts=theta.map((a,j)=>{
        const ht=y===h?peak[j]:y+hewn[j]*lift;
        const flare=.004*sin(i*7+ht*5);
        return V(x+rx[j]*s*sin(a)+cx*ht/h+flare,ht,spine(ht)+rz[j]*s*cos(a)+cz*ht/h);
      });
      const cols=d.map((k,j)=>{
        const side=tint(color,k*val);
        return t>0?tint(gold,(.93+.17*cos(2.4*j+i))*val):side;
      });
      if(contours.length){
        const last=contours[contours.length-1];
        const prev=t===.18?d.map(v=>tint(gold,v*.68)):last.cols;
        strip(logs,last.pts,pts,prev,cols);
      }else cap(logs,pts,cut,V(0,-1,0));
      contours.push({pts,cols});
    }
    cap(logs,contours[7].pts,tint(gold,.96),up);
    for(let k=0;k<n;k++){
      if(k===2||k===8)continue;
      const anchor=(j,t,u)=>{
        const a=contours[j].pts,b=contours[j+1].pts;
        const p=a[k].clone().lerp(a[(k+1)%n],u);
        const q=b[k].clone().lerp(b[(k+1)%n],u);
        return p.lerp(q,t).addScaledVector(V(sin(k*tau/n),0,cos(k*tau/n)),.0012);
      };
      for(let z=0;z<4;z++){
        const j=z<2?2:3,start=rng(.02,.48),end=rng(.65,.99),p=rng(.16,.83);
        const grain=amount=>sample(5,t=>anchor(j,start+(end-start)*t,p+.04*sin(t*7+k)+amount*sin(PI*t)));
        const chamfer=tint(color,pick([.54,.62,.74,1.37]));
        strip(logs,grain(0),grain(rng(.041,.15)),chamfer,color,false,V(sin(k*tau/n),0,cos(k*tau/n)));
      }
      if(k%3===0){
        const offset=.063+random()*.112;
        tri(logs,anchor(6,.01,.4),anchor(6,.01,.4+offset),anchor(6,.78,.53),rust,rust,gold,V(sin(k*tau/n),0,cos(k*tau/n)));
      }
    }
  }
  // Timbers use a chamfered rectangular sweep. Local run is Y, broad
  // flat face is +Z. The same cut stock forms the rear triangular knees.
  function timber(a,b,w,depth,bevel,c,across,detail) {
    const delta=b.clone().sub(a),len=delta.length(),{X,Y,Z,point}=frame(a,delta,across);
    const section=(y,k)=>{
      const h=w*.5-k,d=depth*.5-k,e=bevel;
      return [[-h+e,d],[h-e,d],[h,d-e],[h,-d+e],[h-e,-d],[-h+e,-d],[-h,-d+e],[-h,d-e]].map(([u,v])=>point(u,y,v));
    };
    let L,lc;
    for(const [t,k,v] of [[0,bevel*.57,.68],[bevel,0,.93],[len*.31,0,.98],[len*.63,0,1.05],[len-bevel,0,.94],[len,bevel*.57,1.12]]){
      const P=section(t,k);
      const col=[.8,1.08,1.33,1.12,.93,.91,.68,.67].map(m=>tint(c,m*v));
      if(L)strip(rail,L,P,lc,col);else cap(rail,P,tint(c,.77),Y.clone().negate());
      L=P;lc=col;
    }
    cap(rail,L,tint(c,1.04),Y);
    if(detail){
      for(const s of [-1,1]){
        const front=Z.clone().multiplyScalar(s),d=s*(depth*.5+.0007);
        const tex=(u,v)=>point(u,v,d);
        const knot=detail===2?.724:1.324;
        let R,rcol;
        for(const [r,col] of [[.048,1],[.043,.65],[.036,1.23],[.031,.8],[.021,.41],[.015,.61]]){
          const Q=ring(14,t=>tex(.008+r*.49*sin(t),knot+r*cos(t)+.005*sin(t)));
          if(R)strip(rail,R,Q,rcol,tint(c,col),true,front);
          R=Q;rcol=tint(c,col);
        }
        cap(rail,R,tint(c,.38),front);
        for(let i=0;i<30;i++){
          const u=rng(-w*.34,w*.34),start=rng(.026,len-.17),span=min(len-.02-start,rng(.063,.436)),phase=random()*tau;
          const grain=k=>sample(7,t=>{
            const v=start+span*t;
            const warp=Math.sign(u-.008)*.026*max(0,1-abs(u-.008)/.04)*Math.exp(-((v-knot)**2)/.0032);
            return point(u+warp+.0028*sin(phase+6*t)+k*sin(PI*t),v,d+s*.0002);
          });
          strip(rail,grain(0),grain(rng(.002,.007)),tint(c,pick([.52,.69,1.29])),c,false,front);
        }
      }
    }
    return {X,Y,Z,point};
  }
  const bolt=(p,n,r=.024)=>{
    turned(iron,p,n,[[-.004,r*1.4,coal],[.002,r*1.45,grey],[.006,r*1.28,tint(grey,1.42)]],4,.35);
    turned(iron,p,n,[[.005,r*.69,grey],[.012,r*.67,steel],[.017,r*.53,tint(steel,1.09)]],7,.12);
  };
  for(const side of [-1,1]){
    const x=PX(side===1?8:1);
    timber(V(x,.055,-.768),V(x,.055,.314),.177,.11,.015,C(0x724125),right);
    timber(V(x,.081,-.651),V(x,.853,-.124),.12,.136,.014,C(0x8f5732),right);
    for(const s of [-1,1])for(const [y,z] of [[.177,-.583],[.772,-.18]])
      bolt(V(x+s*.059,y,z),V(s,0,0),.019);
    bolt(V(x,.11,.236),up,.023);
  }
  for(const high of [false,true]){
    const y=high?.83:.302,slope=high?-.026:.016,w=high?.177:.146,depth=.089;
    const z=spine(y)+.126;
    const A=V(-1,y-slope,z),B=V(1,y+slope,z);
    const plank=timber(A,B,w,depth,.013,C(high?0x995934:0x854b2b),V(0,-1,0),high?1:2);
    for(let i=0;i<10;i++){
      if(i===1||i===8)continue;
      const offset=i%2?.018:-.012;
      const p=plank.point(offset,PX(i)+1,depth*.5);
      bolt(p,plank.Z,i===0||i===9?.028:.021);
    }
    // Square lashings sandwich rail and picket. Each loop has its own
    // slant and passes around behind the upright.
    for(const index of [1,8]){
      const x=PX(index),h=y+slope*x,sgn=index===8?-1:1;
      const reach=w*.5,front=z+depth*.5+.014,back=spine(h)-.106;
      for(let j=-1;j<=1;j++){
        const path=[[reach-.026,front],[-reach+.021,front],[-reach+.002,front-.006],[-reach-.014,front-.022],
          [-reach-.021,front-.058],[-reach-.028,back+.076],[-reach-.026,back+.022],[-reach-.011,back],[reach-.013,back-.013],
          [reach+.006,back-.006],[reach+.019,back+.022],[reach+.024,back+.138],[reach+.019,front-.032],[reach+.01,front-.012],[reach-.004,front-.003]];
        const pts=path.map(([u,v])=>V(x+j*.031+.17*u*sgn,h+u,v));
        rope(pts,.0162,C(0xc18c4b,j===0?.94:1.02),true);
      }
      const knot=[[-.072,-.019,-.021],[-.047,-.012,.011],[-.02,-.006,.025],[.017,.003,.028],[.046,.011,.015],[.069,.023,-.024]];
      for(const t of [-.012,.011])rope(knot.map(([a,b,c])=>V(x+sgn*a,h+b+t,front+c)),.013,C(0xd2a160));
      if(high)rope([V(x+.038*sgn,h+.013,front+.01),V(x+.055*sgn,h-.024,front+.025),V(x+.071*sgn,h-.073,front+.019),V(x+.056*sgn,h-.131,front+.024)],.012,C(0xbc8043));
    }
  }
  // Shafts enter from the front. The broadheads are buried, leaving
  // dark compression marks, bright fresh splinters and the odd broken stub.
  function arrow(o,v,short=false){
    const len=v.length(),{X,Y,Z,point}=frame(o,v);
    const red=C(0xa22d26),cream=C(0xf0d49c),brown=C(0x64412c);
    const wood=C(short?0xc48542:0xb37435);
    turned(shaft,o,v,[[-.065,.011,cut],[.037,.011,brown],[.081,.0105,wood],[len-.012,.0095,wood],[len,.008,C(0xe2b577)]],9);
    turned(logs,o,face,[[-.014,.032,cut],[.001,.026,coal],[.004,.014,cut]],8);
    for(let k=0;k<6;k++){
      const t=k*1.047+rng(-.2,.2),sz=rng(.027,.071),p=(r,d,z)=>o.clone().add(V(r*sin(t)+d*cos(t),r*cos(t)-d*sin(t),z));
      const a=p(.012,-.006,.002),b=p(.012,.004,.005),c=p(sz,0,.0008),d=p(.033,.003,rng(.008,.025));
      tri(logs,a,b,d,cut,rust,gold,face);
      tri(logs,a,d,c,rust,gold,gold,face);tri(logs,b,c,d,rust,pine,gold,face);
      tri(logs,a,c,d,cut,rust,pine,V(0,0,-1));tri(logs,b,d,c,rust,gold,gold,V(0,0,-1));
    }
    if(short){
      for(let j=0;j<4;j++){
        const a=j*PI*.5;
        const p=point(.009*cos(a),len-.008,.009*sin(a)),q=point(-.009*sin(a),len-.007,.009*cos(a)),r=point(.007*cos(a),len+rng(.012,.047),.009*sin(a));
        tri(shaft,p,q,r,wood,wood,cream);tri(shaft,p,r,q,brown,cream,brown);
      }
      return;
    }
    for(const [start,end,c] of [[.042,.071,coal],[len-.256,len-.232,red],[len-.231,len-.214,cream],[len-.063,len-.03,red],[len-.031,len-.019,cream]]){
      turned(shaft,o,v,[[start,.0114,c],[end,.0114,c]],9);
    }
    const rotation=rng(-.28,.28);
    for(let i=0;i<3;i++){
      const a=i*tau/3+rotation;
      const dir=X.clone().multiplyScalar(cos(a)).addScaledVector(Z,sin(a));
      const normal=dir.clone().cross(Y);
      const pt=(h,width,t)=>o.clone().addScaledVector(Y,len-h).addScaledVector(dir,width).addScaledVector(normal,t);
      const outline=[[.225,.011],[.196,.025],[.157,.036],[.149,.034],[.144,.039],[.121,.043],[.091,.047],[.086,.04],[.082,.048],[.056,.046]];
      for(let j=0;j<outline.length-1;j++){
        const [a,u]=outline[j],[b,w]=outline[j+1],side=j<5?cream:red;
        for(const s of [-1,1]){
          const d=normal.clone().multiplyScalar(s);
          const p=pt(a,.009,.0018*s),q=pt(b,.009,.0018*s),r=pt(a,u,0),t=pt(b,w,0);
          tri(feather,p,q,r,tint(side,.69),tint(side,.82),side,d);
          tri(feather,q,t,r,tint(side,.82),tint(side,1.08),side,d);
        }
      }
      const p=pt(.056,.046,0),q=pt(.056,.009,.0018),r=pt(.056,.009,-.0018);
      tri(feather,p,q,r,red,red,red,Y);
    }
  }
  const onStake=(i,y)=>V(PX(i),y,spine(y)+.088);
  const onRail=(x,high)=>V(x,high?.83-.026*x:.302+.016*x,spine(high?.83:.302)+.171);
  arrow(onStake(3,1.058),V(-.285,.312,.653));
  arrow(onRail(-.405,true),V(-.265,.135,.573));
  arrow(onStake(4,.581),V(-.177,.233,.727));
  arrow(onRail(.391,true),V(-.181,.438,.646));
  arrow(onStake(8,1.141),V(-.168,.219,.605));
  arrow(onRail(.566,false),V(-.145,.205,.682));
  arrow(onStake(0,.493),V(-.101,.104,.157),true);
  arrow(onRail(.188,true),V(-.083,.089,.173),true);
  for(const B of layers){
    const geo=new THREE.BufferGeometry();
    for(const [name,array,n] of [['position',B.p,3],['normal',B.n,3],['uv',B.uv,2],['color',B.c,3]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(array,n));
    const mesh=new THREE.Mesh(geo,B.mat);mesh.name=B.mat.name;root.add(mesh);
  }
  return root;
}
