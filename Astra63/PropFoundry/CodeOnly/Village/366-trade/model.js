import * as THREE from 'three';

// 매달린 허브 다발 • The floor pivot is just beneath the lowest sprig.
// The natural suspension point is the top of the twine loop.
export const view=[.27,.125,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='매달린 허브 다발';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=h=>new THREE.Color(h);
  const axis=V(0,1,0), tau=Math.PI*2,{sin,cos,pow}=Math;
  const dir=a=>V(cos(a),0,sin(a));
  const mix=(a,b,t)=>a+(b-a)*t;
  let seed=18731;
  const rnd=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const r=(a,b)=>mix(a,b,rnd());
  const choose=a=>a[Math.floor(rnd()*a.length)];
  const batch=()=>({pos:[],rgb:[],uv:[],idx:[]});
  const stems=batch(), green=batch(), purple=batch(), rope=batch();
  let lowest=1;
  function vertex(b,p,c,u,v){
    b.pos.push(p.x,p.y,p.z);b.rgb.push(c.r,c.g,c.b);b.uv.push(u,v);
    lowest=Math.min(lowest,p.y);
    return b.pos.length/3-1;
  }
  function finish(b,name,double=false) {
    for(let i=1;i<b.pos.length;i+=3)b.pos[i]-=lowest;
    const g=new THREE.BufferGeometry();
    for(const [k,d,n] of [['position',b.pos,3],['color',b.rgb,3],['uv',b.uv,2]])
      g.setAttribute(k,new THREE.Float32BufferAttribute(d,n));
    g.setIndex(b.idx);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.81,side:double?THREE.DoubleSide:THREE.FrontSide});
    const m=new THREE.Mesh(g,mat);m.name=name;group.add(m);
  }
  // Parallel transported cross-sections keep the fibres and coloured strands continuous.
  function strand(b,path,n,segments,size,shade,cut=false){
    const start=b.pos.length/3;
    let side=V(0,0,1);
    for(let i=0;i<=n;i++){
      const t=i/n,p=path(t),tangent=path(Math.min(1,t+.001)).sub(path(Math.max(0,t-.001))).normalize();
      side.addScaledVector(tangent,-side.dot(tangent));
      if(side.lengthSq()<1e-7)side=V(1,0,0).cross(tangent);
      side.normalize();
      const up=tangent.clone().cross(side);
      for(let k=0;k<segments;k++){
        const theta=tau*k/segments,w=size(t,theta);
        const q=p.clone().addScaledVector(side,cos(theta)*w).addScaledVector(up,sin(theta)*w);
        const a=vertex(b,q,shade(t,theta),k/segments,t),d=start+i*segments+(k+1)%segments;
        if(i<n)b.idx.push(a,d,a+segments,d,d+segments,a+segments);
      }
    }
    for(let j=0;j<=1;j++){
      const off=start+j*n*segments;
      const center=vertex(b,path(j),cut&&j===0?C('#d4b465'):shade(j,0),.5,.5);
      for(let k=0;k<segments;k++){
        const a=off+k,c=off+(k+1)%segments;
        j?b.idx.push(center,a,c):b.idx.push(center,c,a);
      }
    }
  }
  // Tapered, slightly cupped blades. The central ridge is a paler, raised midrib.
  const herbs=[
    ['#334a2f','#5e7c3a','#b9ae54'],
    ['#224d40','#3d7761','#8da961'],
    ['#344c2b','#728842','#c2ad53'],
    ['#294f3e','#598766','#a2ba74'],
    ['#364434','#5a6b33','#a6a348']
  ];
  function leaf(p,a,len,breadth,palette,narrow=false) {
    const f=dir(a),s=dir(a+Math.PI/2),open=r(.47,.94),roll=r(-.69,.69),curl=r(.07,.43);
    const twist=r(-.54,.54),bend=r(-.17,.17),fade=r(.79,1.09),teeth=r(.012,.058);
    const steps=narrow?4:8, cols=narrow?[-1,0,1]:[-1,-.08,0,.08,1];
    for(let i=0;i<=steps;i++){
      const t=i/steps,arc=sin(t*Math.PI),half=breadth*(.028+.975*pow(arc,narrow?.79:.63))*(1-.2*t);
      const center=p.clone().addScaledVector(f,len*(open*(1.28*t-.52*t*t)+.12*arc))
          .addScaledVector(axis,len*(-.57*t-curl*t*t+.086*arc)).addScaledVector(s,bend*len*t*t);
      const c=C(palette[0]).lerp(C(palette[1]),Math.min(1,t*2.15));
      if(t>.56)c.lerp(C(palette[2]),pow((t-.56)/.44,1.4));
      const depth=Math.max(0,1-Math.hypot(center.x,center.z)/.104);
      c.multiplyScalar(fade*(1-.42*depth));
      for(let k=0;k<cols.length;k++){
        const u=cols[k],w=u*half*(1+(i%2?teeth:-teeth)),phi=roll+t*twist;
        const q=center.clone().addScaledVector(s,w*cos(phi)).addScaledVector(f,w*sin(phi));
        const fold=(Math.abs(u)*-.19+(u===0?.058:0)+.09*sin(7*t+u))*half;
        q.addScaledVector(f,fold).addScaledVector(axis,fold*.72+w*.25*sin(phi));
        const hue=c.clone().multiplyScalar((u<0?.84:1.04)*(Math.abs(u)===1?1.12+.08*sin(i*2+a):1));
        if(u===0)hue.lerp(C(palette[2]),(narrow?.24:.49)*(1-depth*.6));
        const j=vertex(green,q,hue,.5+.5*u,t);
        if(i<steps && k<cols.length-1){
          const m=j+cols.length;
          green.idx.push(j,j+1,m,m,j+1,m+1);
        }
      }
    }
  }

  // Lavender whorls. The flower calyx emerges from a deep violet throat and
  // turns outwards into a small, uneven lip at the end.
  function bloom(start,a,length,width,hue){
    const f=dir(a),s=dir(a+Math.PI/2);
    const tangent=f.clone().multiplyScalar(.54).addScaledVector(axis,-.84).normalize();
    const q=tangent.clone().cross(s);
    const startId=purple.pos.length/3;
    const stages=[0,.36,.8,1],w=[.23,.79,1,.51];
    const tones=['#443953','#623f81',hue,'#d5a4e6'];
    for(let i=0;i<4;i++){
      const t=stages[i],p=start.clone().addScaledVector(tangent,length*t).addScaledVector(f,.18*length*t*t);
      for(let k=0;k<5;k++){
        const b=tau*k/5,rad=width*w[i]*(1+.1*cos(3*b));
        const v=p.clone().addScaledVector(s,cos(b)*rad).addScaledVector(q,sin(b)*rad);
        if(i===3)v.addScaledVector(tangent,rad*.26*sin(2*b));
        const j=vertex(purple,v,C(tones[i]).multiplyScalar(.93+.15*sin(b)),k/5,t);
        const h=startId+i*5+(k+1)%5;
        if(i<3)purple.idx.push(j,h,j+5,h,h+5,j+5);
      }
    }
    const center=vertex(purple,start.clone().addScaledVector(tangent,length*.915).addScaledVector(f,.18*length),C('#724692'),.5,.5);
    for(let k=0;k<5;k++)purple.idx.push(center,startId+15+k,startId+15+(k+1)%5);
  }
  function blossom(path,number){
    const hue=choose(['#8753c9','#a959bd','#724baf','#985ca8']);
    for(let i=0;i<number;i++){
      const t=i/(number-1),f=.78+.22*t;
      const scale=1.15-.41*t*t;
      const count=i===0?3:4;
      for(let j=0;j<count;j++){
        const a=j*tau/count+i*1.97+r(-.15,.15);
        const pt=path(f).addScaledVector(axis,r(-.0017,.0017));
        bloom(pt,a,r(.013,.019)*scale,r(.0047,.0069)*scale,hue);
      }
    }
  }

  // Stems all pass through the narrow bound section, then fan out below it.
  const neck=.365;
  function sprig(i,a,radius,length,spread,kind){
    const root=dir(a).multiplyScalar(radius);root.y=neck;
    const angle=a+r(-.32,.32);
    const f=dir(angle), side=dir(angle+Math.PI/2);
    const end=r(.04,.083),skew=r(-.048,.048);
    const travel=(t)=>root.clone().addScaledVector(f,spread*(.14*t+.86*t*t))
        .addScaledVector(side,skew*t*t*t).addScaledVector(axis,-length*t);
    const start=root.clone().addScaledVector(axis,end).addScaledVector(f,r(.002,.018)).addScaledVector(side,r(-.012,.012));
    const path=t=>t<.18?start.clone().lerp(root,t/.18):travel((t-.18)/.82);
    const shade=choose(['#85914a','#738343','#59683d','#9a9c54','#948647']);
    const thickness=r(.0028,.0041);
    strand(stems,path,17,6,(t)=>thickness*(1.15-.67*t*t),(t,b)=>{
      const c=C(shade).lerp(C('#344731'),t).multiplyScalar(.94+.19*sin(2*b+.54*t));
      if(t<.18)c.lerp(C('#bd974d'),.6-.9*t);
      if(t>.14&&t<.24)c.multiplyScalar(.6);
      return c;
    },true);
    if(kind==='flower') {
      for(let j=0;j<7;j++){
        const t=.25+j*.072;
        leaf(travel(t),angle+(j%2?1.15:-1.15)+r(-.37,.37),r(.038,.074),r(.004,.009),herbs[1],true);
      }
      blossom(travel,7+Math.floor(rnd()*2));
    } else if(kind==='rosemary'){
      for(let j=0;j<13;j++){
        for(const side of [-1,1]){
          const t=.14+j*.071;
          leaf(travel(t),angle+side*(1.16+j*.22),r(.046,.072)*(1-.32*t),r(.004,.006),herbs[3],true);
        }
      }
    } else {
      const colors=herbs[i%herbs.length];
      for(let j=0;j<11;j++){
        const t=.091+j*.089;
        const len=(.081+.052*sin(Math.PI*t))*r(.84,1.01)*(1-.26*t);
        const ang=angle+(j%2?1:-1)*r(.59,1.74)+.37*t;
        leaf(travel(t),ang,len,len*r(.173,.24),colors);
      }
      leaf(travel(.97),angle,.058,.013,colors);
    }
  }
  for(let i=0;i<9;i++){
    const a=tau*i/9+.08;
    sprig(i,a,i%3===1?.010:.015,r(.209,.287),r(.057,.105),'sage');
  }
  for(let i=0;i<3;i++)sprig(i,1.32+tau*i/3,.008,r(.257,.31),r(.103,.125),'rosemary');
  // A staggered set of flower tips is visible from either side.
  const flowers=[[.24,.289,.134],[1.05,.336,.11],[1.73,.378,.089],[2.57,.313,.124],[3.65,.34,.101],[4.96,.31,.125],[1.49,.228,.147],[.85,.254,.139]];
  for(const [a,len,width] of flowers)sprig(1,a,.018,len,width,'flower');

  // A continuous helix, tucked ends and a doubled overhand hanger.
  const hemp=(path,n,rad=.00315,repeats=8)=>{
    strand(rope,path,n,8,(t,a)=>rad*(1+.064*cos(3*a+tau*t*repeats)),(t,a)=>{
      const fibres=.5+.5*cos(3*a+tau*t*repeats);
      return C('#956032').lerp(C('#daac65'),fibres*.85+.15*sin(t*Math.PI));
    });
  };
  const curve=pts=>{
    const arc=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
    return t=>arc.getPointAt(t);
  };
  hemp(t=>{
    const a=1.28+tau*4.3*t,R=.0233+.0013*sin(a*3);
    return V(R*cos(a),.3525+.026*t+.0026*cos(a),R*sin(a));
  },171,.00336,25);
  hemp(curve([[-.008,.36,.024],[-.023,.368,.008],[-.019,.376,-.017],[.004,.376,-.023],[.026,.367,0],[.017,.365,.021],[-.001,.357,.027]]),42,.00355,8);
  hemp(curve([[-.007,.365,.025],[-.009,.386,.026],[-.026,.45,.019],[-.028,.493,.007],[-.016,.526,.002],[.003,.535,0],[.019,.521,.001],[.025,.49,.009],[.019,.445,.021],[.011,.384,.025],[.004,.36,.026]]),104,.00327,23);
  // Knot crosses the front of the binding, with short splayed ends.
  hemp(curve([[-.015,.373,.021],[.004,.373,.031],[.011,.363,.027],[.005,.356,.028],[-.007,.359,.034],[-.013,.368,.031],[.001,.378,.025],[.007,.367,.034],[.002,.358,.033],[-.022,.345,.043],[-.047,.324,.042],[-.053,.302,.04]]),72,.00343,11);
  hemp(curve([[-.012,.359,.026],[-.007,.371,.035],[.003,.372,.035],[.013,.357,.039],[.023,.331,.05],[.041,.32,.057]]),30,.00335,6);
  for(let i=0;i<2;i++){
    const end=i?V(.041,.32,.057):V(-.053,.302,.04);
    for(let j=0;j<4;j++){
      const tip=end.clone().add(V((i?.008:-.003)+r(-.005,.005),r(-.013,-.007),r(-.004,.004)));
      hemp(t=>end.clone().lerp(tip,t),3,.0011,1);
    }
  }
  finish(stems,'Cut stalks · ochre pith');
  finish(green,'Sage and rosemary leaves',true);
  finish(purple,'Dried lavender florets');
  finish(rope,'Hand spun flax twine');
  return group;
}
