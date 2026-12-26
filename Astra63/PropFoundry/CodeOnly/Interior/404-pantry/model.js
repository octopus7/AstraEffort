import * as THREE from 'three';

// 양파 망. A standing market sack, with the bottom of the weave at floor level.
// Construction dimensions are in centimetres.
export const view = [.38,.255,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='양파 망';
  const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),color=h=>new THREE.Color(h);
  const {PI,sin,cos}=Math, tau=PI*2,up=v(0,1,0);
  let seed=8404;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const parts=[];
  function part(name,roughness,side=THREE.FrontSide){
    const d={pos:[],uv:[],colors:[],index:[],mat:new THREE.MeshStandardMaterial({name,roughness,side,vertexColors:true})};
    parts.push(d);return d;
  }
  const skin=part('Honey and tawny onion skins',.5,THREE.DoubleSide);
  const husk=part('Dried papery stalks and roots',.8,THREE.DoubleSide);
  const net=part('Vermilion market net',.74);
  const ribbon=part('Gathered red selvage',.78,THREE.DoubleSide);
  const twine=part('Straw drawstring and white binding',.82);
  function grid(d,U,T,point){
    const start=d.pos.length/3;
    for(let j=0;j<=T;j++)for(let i=0;i<=U;i++){
      const u=i/U,t=j/T,[p,col]=point(u,t,i,j);
      d.pos.push(p.x,p.y,p.z);d.colors.push(col.r,col.g,col.b);d.uv.push(u,t);
      if(i<U&&j<T){
        const k=start+j*(U+1)+i;
        d.index.push(k,k+1,k+U+1,k+U+1,k+1,k+U+2);
      }
    }
  }
  // Parallel transport keeps the strand cross section continuous at tight turns.
  function strand(d,path,sides,radius,col){
    let x=v(0,0,1);
    const frame=path.map((p,i)=>{
      const t=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      if(Math.abs(x.dot(t))>.96)x=v(1,0,0);
      const z=t.clone().cross(x).normalize();
      x=z.clone().cross(t).normalize();
      return [x,z];
    });
    grid(d,sides,path.length-1,(u,t,i,j)=>{
      const [a,b]=frame[j],w=typeof radius==='number'?radius:radius(t);
      const p=path[j].clone().addScaledVector(a,w*cos(tau*u)).addScaledVector(b,w*sin(tau*u));
      return [p,color(col).multiplyScalar(.92+.13*cos(u*tau)+.04*sin(23*t))];
    });
  }
  const cloud=[];
  const profiles=[
    [.01,-.824],[.322,-.811],[.617,-.691],[.847,-.48],[.973,-.20],[1,.08],
    [.919,.354],[.769,.559],[.554,.723],[.331,.854],[.192,.975],[.102,1.145]
  ];
  const palette=[[0x9f4317,0xed9c41],[0xad5923,0xf9be69],[0x973e16,0xdc862a],[0xa04515,0xf5ae48]];
  function onion(center,r,angle,lean,type){
    const n=v(sin(angle)*sin(lean),cos(lean),cos(angle)*sin(lean));
    const x=v(cos(angle),0,-sin(angle)),z=x.clone().cross(n);
    const phase=rand()*tau;
    const [dark,light]=palette[type];
    const streaks=Array.from({length:24},()=>.62+rand()*.56);
    const point=(a,w,h)=>{
      const shape=1+.017*sin(5*a+phase)+.011*cos(7*a+phase)+.021*sin(a*2-h)*sin(h*3);
      const p=center.clone().addScaledVector(n,r*h).addScaledVector(x,r*(w*shape*sin(a)+.064*h*h))
        .addScaledVector(z,r*(w*shape*cos(a)-.036*h*h));
      p.y=Math.max(.27,p.y);return p;
    };
    grid(skin,24,profiles.length-1,(u,t,i,j)=>{
      const [w,h]=profiles[j],a=tau*u+.045*sin(t*4+phase);
      const p=point(a,w,h);
      if(i<24)cloud.push(p);
      const blend=[.04,.08,.18,.28,.44,.62,.78,.88,.89,.75,.56,.41][j];
      const c=color(dark).lerp(color(light),blend).multiplyScalar(streaks[i%24]*(1+.085*cos(5*a+phase)));
      if(j===0)c.set(0x683417);
      if(j>9)c.lerp(color(0xb3692d),.26);
      const outside=Math.min(1,Math.hypot(p.x,p.z)/8.7);
      return [p,c.multiplyScalar(.48+.52*outside)];
    });
    // Ragged collars and the papery leaves of the neck.
    for(let k=0;k<4;k++){
      const a=phase+k*PI/2,h=1.217+.126*rand(),w=.091+.109*rand();
      grid(husk,2,3,(u,t,i,j)=>{
        const radius=[.306,.128,.104,w][j],axial=[.877,1.071,1.186,h][j];
        const p=point(a+(u-.5)*1.99+.27*t,radius*(1+.16*(i===1)),axial+.041*t*sin(u*PI+k));
        if(j>1)cloud.push(p);
        return [p,color(0x733017).lerp(color(0xd99f4f),.09+.69*t+.16*sin(i))];
      });
    }
    for(let k=0;k<8;k++){
      const a=phase+k*tau/8;
      const path=[point(a,.112,-.81),point(a+.08,.166,-.859),point(a-.14,.175+.084*rand(),-.88-.064*rand())];
      strand(husk,path,3,t=>.083-.068*t,0x93572d);
    }
    // A few narrow streaks and lifted flakes follow the bulb curvature.
    for(let k=0;k<6;k++){
      const a=(k*4+Math.floor(2*rand()))*tau/24,first=1+Math.floor(3*rand()),count=3+Math.floor(rand()*3);
      const col=k%2?0xfac378:0xa45521;
      grid(husk,1,count,(u,t,i,j)=>{
        const [w,h]=profiles[first+j];
        const angle=a+.045*sin((first+j)/11*4+phase)+(u-.5)*(.006+.025*sin(t*PI));
        return [point(angle,w+.0064,h),color(col).lerp(color(light),.18)];
      });
    }
  }
  // Alternating layers of bulbs. Some rest on their sides.
  const stack=[
    [.68,6.96,4.24,4.79,.34,.28,1],[2.27,6.96,4.28,4.71,3.55,.55,2],
    [3.82,6.97,4.2,4.83,5.23,.26,0],[5.39,6.93,4.73,4.54,5.25,1.05,0],
    [.075,6.68,12.12,4.64,.80,1.106,3],[1.66,6.62,12.47,4.57,1.22,.56,1],
    [3.22,6.64,12.23,4.54,3,.46,2],[4.78,6.76,12.36,4.59,5.4,.52,1],
    [.89,5.33,19.94,4.46,.27,.41,2],[2.98,5.35,19.9,4.41,3.65,.24,0],
    [5.105,5.25,19.91,4.49,5.9,.44,3]
  ];
  for(const [a,r,h,w,b,l,t] of stack)onion(v(r*sin(a),h,r*cos(a)),w,b,l,t);

  // A convex envelope is computed for each row of the net from the actual
  // bulb surfaces. The sloping support planes let the cloth bridge the gaps.
  const columns=20,steps=48;
  const normals=Array.from({length:48},(_,i)=>[sin(i*tau/48),cos(i*tau/48)]);
  function profileAt(y){
    return normals.map(([nx,nz])=>{
      let max=0;
      for(const p of cloud){
        const dy=Math.abs(p.y-y);
        if(dy>8) continue;
        const slope=.22*dy+.58*Math.max(0,dy-1.1)+.14*Math.max(0,dy-3.6);
        max=Math.max(max,p.x*nx+p.z*nz-slope+.337);
      }
      return max;
    });
  }
  const rows=Array.from({length:steps+1},(_,j)=>{
    const y=j<5?.12: .12+(j-4)*(28.36/(steps-4));
    return {h:y,bounds:profileAt(y)};
  });
  function location(row,a,dir){
    const {h,bounds}=rows[row],x=sin(a),z=cos(a);
    let r=100;
    for(let k=0;k<normals.length;k++){
      const [nx,nz]=normals[k],d=x*nx+z*nz;
      if(d>.09)r=Math.min(r,bounds[k]/d);
    }
    if(row<4)r*=.042+.238*row;
    const gather=THREE.MathUtils.smoothstep(h,25,28.48);
    r=r*(1-gather)+gather*(1.5+.121*cos(7*a));
    r+=dir*.065*cos(PI*row*.5);
    return v(r*x-.48*gather,h+.059*sin(3*a+row*.19)*sin(PI*row/steps)**2,r*z-.23*gather);
  }
  for(let i=0;i<columns;i++)for(const dir of [-1,1]){
    const path=rows.map(({h},j)=>{
      const a=tau*(i+dir*j*.25)/columns;
      const p=location(j,a,dir);
      if(j>5&&j<steps-2){
        const smooth=location(j-2,a,dir).add(location(j+2,a,dir)).multiplyScalar(.5);
        p.lerp(smooth,.37);
      }
      return p;
    });
    strand(net,path,4,t=>.119+.011*sin(PI*t),dir===1?0xd32019:0xb51312);
  }
  // Red double-woven cuff flaring out above the tie.
  function cuff(a,t){
    const w=1.43+.91*t+.65*t*t+(.125+.47*t)*sin(a*8+1.7*t)+.138*cos(a*3);
    return v(-.48-.66*t+w*sin(a),28.29+3.92*t+t*(.38*sin(5*a)+.29*cos(2*a)),-.23-.22*t+w*cos(a));
  }
  grid(ribbon,64,6,(u,t)=>{
    const a=u*tau;
    return [cuff(a,t),color(0x9a1319).lerp(color(0xeb4124),.24+.33*sin(a*8+1.7*t)+.26*t)];
  });
  const lip=Array.from({length:65},(_,i)=>cuff(i*tau/64,1));
  strand(net,lip,5,.139,0xd92521);
  const rope=0xf5cb76,dark=0xb67b38;
  const knot=v(.09,28.74,1.67);
  const curve=(d,pts,r,col,count,n=6)=>{
    const path=new THREE.CatmullRomCurve3(pts.map(p=>v(...p))).getPoints(count);
    strand(d,path,n,r,col);
  };
  for(let i=0;i<3;i++){
    const pts=Array.from({length:25},(_,j)=>{
      const a=tau*j/24;
      return v(-.52+1.81*sin(a),28.32+i*.422+.135*sin(a+.48*i),-.24+1.77*cos(a));
    });
    strand(twine,pts,6,.256,i===1?0xe3a34c:rope);
  }
  // Running loop, knot, and a pair of loose ends, one with a dark whipping.
  curve(twine,[[.5,28.73,1.27],[2.31,29.88,1.24],[3.57,32.88,1.39],[3.12,35.74,.66],[1.42,36.51,-.24],[-.84,35.82,-2.4],[-2,32.1,-4.17],[-1.88,30.1,-2.91],[-1.34,29,-1.89]],.25,rope,32,7);
  curve(twine,[[-1.88,29.32,.8],[-.21,29.54,1.84],[.45,28.67,2.21],[-.1,28.19,1.96],[-.75,29.03,1.79],[.09,29.79,1.15],[1.53,29.18,.02]],.351,rope,18,7);
  for(const [a,dy] of [[-1,0],[1,.71]]){
    const path=new THREE.CatmullRomCurve3([knot,v(.96*a,28.1,2.93),v(1.95*a,26.89,4.73),v(2.18*a,25.38+dy,6.74)]).getPoints(12);
    strand(twine,path,6,.238,rope);
    strand(twine,path.slice(-4,-1),6,.273,dark);
    for(let k=0;k<4;k++){
      const p=path.at(-1), b=k*PI*.5;
      strand(twine,[p,p.clone().add(v(.24*sin(b),-.44,.23*cos(b)+.39))],4,t=>.096-.072*t,rope);
    }
  }
  for(const d of parts){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(d.pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(d.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(d.colors,3));
    g.setIndex(d.index);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,d.mat);mesh.name=d.mat.name;group.add(mesh);
  }
  group.scale.setScalar(.01);
  return group;
}
