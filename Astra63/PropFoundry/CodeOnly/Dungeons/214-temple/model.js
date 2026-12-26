import * as THREE from 'three';

const V=(...xyz)=>new THREE.Vector3(...xyz);
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const TAU=Math.PI*2;
const {cos,sin}=Math;
function workshop(seed){
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const materials=[];
  const root=new THREE.Group();
  function swatch(name,roughness=.75,metalness=0,map=null){
    const mat=new THREE.MeshStandardMaterial({roughness,metalness,map,vertexColors:true});
    mat.name=name;
    const buf={mat,p:[],n:[],uv:[],c:[]};
    materials.push(buf);
    return buf;
  }
  const col=(base,k=1)=>new THREE.Color(base).multiplyScalar(k);
  const uv0=[0,0],uv1=[1,0],uv2=[1,1],uv3=[0,1];
  function tri(m,a,b,c,ca,cb=ca,cc=ca,u=uv0,v=uv1,w=uv2,normals){
    const normal=V().subVectors(b,a).cross(V().subVectors(c,a));
    if(normal.lengthSq()<1e-19)return;
    normal.normalize();
    m.p.push(...a.toArray(),...b.toArray(),...c.toArray());
    for(const n of normals||[normal,normal,normal])m.n.push(...n.toArray());
    m.c.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b);
    m.uv.push(...u,...v,...w);
  }
  function quad(m,a,b,c,d,ca,cb=ca,cc=ca,cd=ca,u=uv0,v=uv1,w=uv2,t=uv3){
    tri(m,a,b,c,ca,cb,cc,u,v,w);
    tri(m,c,d,a,cc,cd,ca,w,t,u);
  }
  function finish(){
    for(const {p,c,uv,n,mat} of materials){
      if(!p.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [label,data,k] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])
        g.setAttribute(label,new THREE.Float32BufferAttribute(data,k));
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=mat.name;
      root.add(mesh);
    }
    return root;
  }
  return {root,rand,swatch,col,tri,quad,finish};
}

function toolsOfTrade({rand,col,tri,quad}){
  function frame(dir,ref){
    const helper=ref&&Math.abs(dir.dot(ref))<.995?ref:Math.abs(dir.y)<.96?Y:Z;
    const h=V().crossVectors(dir,helper).normalize();
    return [V().crossVectors(h,dir).normalize(),h];
  }
  function join(m,base,rings,wash=1){
    const rev=rand()>.5,u0=rev?1-rand()*.2:rand()*.2,v0=.53*rand(),du=(rev?-1:1)*(.62+rand()*.17);
    const n=rings[0].points.length;
    const last=rings.at(-1).u||1;
    for(let j=1;j<rings.length;j++){
      const A=rings[j-1],B=rings[j];
      const u=u0+du*A.u/last,v=u0+du*B.u/last;
      for(let i=0;i<n;i++){
        const ii=(i+1)%n;
        const tint=(A.tone?.[i]??1)*wash;
        const ca=col(base,tint*(A.k??1)),cb=col(base,tint*(B.k??1));
        const s=v0+.46*i/n,t=v0+.46*(i+1)/n;
        quad(m,A.points[i],A.points[ii],B.points[ii],B.points[i],ca,ca,cb,cb,[u,s],[u,t],[v,t],[v,s]);
      }
    }
    for(const r of [rings[0],rings.at(-1)]){
      const c=col(base,(r.k??1)*.85);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        const a=r===rings[0]?j:i,b=r===rings[0]?i:j;
        tri(m,r.o,r.points[a],r.points[b],c,c,c,[.5,.5],
          [.5+.14*cos(a*TAU/n),.5+.20*sin(a*TAU/n)],[.5+.14*cos(b*TAU/n),.5+.2*sin(b*TAU/n)]);
      }
    }
  }
  function turn(m,base,o,axis,profile,n=12,ref=Y){
    const d=axis.clone().normalize();
    const [h,s]=frame(d,ref);
    const rings=profile.map(([u,r,k=1])=>{
      const center=o.clone().addScaledVector(d,u);
      const points=Array.from({length:n},(_,i)=>{
        const a=(i+.5)*TAU/n;
        return center.clone().addScaledVector(h,r*cos(a)).addScaledVector(s,r*sin(a));
      });
      return {points,u,o:center,k};
    });
    join(m,base,rings);
  }
  function pin(m,base,o,axis,r=.013,n=6){
    turn(m,base,o,axis,[[0,r,.62],[r*.31,r],[r*.55,r*.77,1.28]],n);
  }
  return {turn,pin};
}

// 신전 제단 계단. Six 180 mm rises with 340 mm going.
// Approach from +Z, connect at the flat rear edge z=-1.24, y=1.08.
// Clear middle stair width ~2.52 m. Flanking coping and piers are integral.
export const view=[.51,.64,1];
export function createProp(){
  const shop=workshop(214);
  const {root,rand,swatch,col,tri,quad,finish}=shop;
  const {turn,pin}=toolsOfTrade(shop);
  root.name='신전 제단 계단';
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e9e7e1';ctx.fillRect(0,0,512,512);
  // Limestone bedding, broad mineral patches and small inclusions at three scales.
  for(let layer=0;layer<3;layer++){
    const r=[82,15,3.5][layer],count=[90,470,1280][layer];
    for(let j=0;j<count;j++){
      const x=rand()*512,z=rand()*512,s=(.3+rand())*r;
      ctx.beginPath();
      for(let i=0;i<11;i++){
        const a=TAU*i/11,k=.62+rand()*.65;
        ctx.lineTo(x+s*k*cos(a),z+.57*s*k*sin(a)+s*.19*cos(a));
      }
      ctx.closePath();
      ctx.fillStyle=rand()<.46?['#83725e15','#776f5c1a','#77604c34'][layer]:['#fffde968','#ffffff58','#fffff588'][layer];
      ctx.fill();
    }
  }
  const patina=new THREE.CanvasTexture(canvas);
  patina.colorSpace=THREE.SRGBColorSpace;
  patina.anisotropy=4;
  const stone=swatch('Cream limestone with warm mineral beds',.89,0,patina);
  const green=swatch('Blue serpentine frieze stone',.62,0,patina);
  const trim=swatch('Old bronze inlay',.54,.46);
  const moss=swatch('Moss in damp joints',.94);
  const fault=swatch('Chisel fractures and split stone',1);
  const chalk='#cebc9f',pale='#c9b898',sill='#b09a79',teal='#427977',ochre='#c89750';
  const shade=['#9b9484','#887f70','#a19882','#ada28d'];
  const hues=['#bfaf95','#cdb991','#b9ac90','#c2ad8b','#c5b18f'];
  const pick=a=>a[Math.floor(rand()*a.length)];
  // Each course has its own crooked corners and localized impact marks in the arris.
  function block(m,base,x,z,w,d,y,h,b=.025,slope=0,bottomSlope=0,wear=1){
    b=Math.min(b,h*.29,d*.158,w*.158);
    const u0=rand()*.125+.022,v0=rand()*.112+.036,U=.82-u0,VV=.85-v0;
    const center=y+h*.5;
    const corners=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,c])=>{
      const r=b*(.64+rand()*.94+wear*(rand()<.19?1.4:0));
      return {a,c,r:Math.min(r,w*.18,d*.21)};
    });
    const contour=[];
    for(let k=0;k<4;k++){
      const {a,c,r}=corners[k];
      const high=rand(), next=corners[(k+1)%4];
      const path=k%2===0;
      const cx=a*w/2,cz=c*d/2;
      const add=(px,pz,dent,light)=>contour.push({px,pz,dent,light});
      add(path?cx-a*r:cx,path?cz:cz-c*r,high*.28,.88+.14*rand());
      const start=path?cz-c*r:cx-a*r,end=path?-cz+c*next.r:-cx+a*next.r;
      const line=(u,dent,light)=>add(path?cx:start+(end-start)*u,path?start+(end-start)*u:cz,dent,light);
      line(0,high*.36,.92+.11*rand());
      if(wear>0&&Math.abs(end-start)>.19&&rand()<.76){
        const t=.29+rand()*.42,l=Math.min(.18,b*2/Math.abs(end-start));
        line(t-l,0,1);line(t,wear*(.32+rand()*1.58),1.08);
        line(t+l*.42,wear*.47,.9);line(t+l,0,.98);
      }
    }
    function makeRing(j){
      return contour.map(({px,pz,dent,light})=>{
        const amount=[b*.77,0,0,b*(1+dent*.54)][j];
        const xx=px*(1-amount*2/w),zz=pz*(1-amount*2/d);
        const y0=y+bottomSlope*zz,y1=y+h+slope*zz;
        const height=[y0,y0+b,Math.max(y0+b*1.1,y1-b*(1+dent*.82)),y1][j];
        const p=V(x+xx,height,z+zz);
        const shade=[.62,.8,.98,1.09][j]*(.6+.4*light);
        return {p,c:col(base,shade),uv:[u0+U*(.5+xx/w),v0+VV*(.5+zz/d)]};
      });
    }
    const rings=[0,1,2,3].map(makeRing);
    for(let i=0;i<contour.length;i++){
      const next=(i+1)%contour.length;
      for(let j=1;j<=3;j++){
        const A=rings[j-1][i],B=rings[j-1][next],C=rings[j][next],D=rings[j][i];
        const map=(P,k)=>[u0+U*k/contour.length,v0+VV*Math.max(0,Math.min(1,(P.p.y-center)/h+.5))];
        const coeff=j===3?1.11:1;
        quad(m,A.p,B.p,C.p,D.p,col(A.c,coeff),col(B.c,coeff),col(C.c,coeff),col(D.c,coeff),
          map(A,i),map(B,i+1),map(C,i+1),map(D,i));
      }
      for(const j of [0,3]){
        const A=rings[j][j===0?next:i],B=rings[j][j===0?i:next];
        tri(m,V(x,y+(j===0?0:h),z),A.p,B.p,col(base,j===0?.65:.996),A.c,B.c,[u0+U/2,v0+VV/2],A.uv,B.uv);
      }
    }
  }
  function relic(x,y,z,dir){
    const p=V(x,y,z);
    const d=dir;
    const h=d===Z?X:Z;
    turn(green,'#345e5b',p,d,[[0,.125],[.007,.127],[.02,.115]],12);
    turn(trim,ochre,p,d,[[.013,.106],[.023,.109],[.028,.101]],16);
    turn(green,'#345e5b',p,d,[[.027,.094],[.034,.091]],16);
    for(let j=0;j<8;j++){
      const a=j*TAU/8;
      const petal=(r,t,w)=>p.clone().addScaledVector(h,r*cos(t)).addScaledVector(Y,r*sin(t)).addScaledVector(d,w);
      const pts=[petal(.014,a,.034),petal(.045,a-.305,.034),petal(.084,a,.034),petal(.045,a+.305,.034)];
      if(h.clone().cross(Y).dot(d)<0)pts.reverse();
      const ridge=petal(.047,a,.049);
      for(let k=0;k<4;k++)tri(trim,pts[k],pts[(k+1)%4],ridge,col('#dba657',.8+rand()*.25));
    }
    pin(trim,'#e4ba70',p.clone().addScaledVector(d,.034),d,.022,8);
  }
  function seam(x,y,z,dx,dz,w,slope=0){
    let last=V(x,y,z);
    const light=col('#f2dbb6'),dark=col('#6d5949');
    for(let j=1;j<=5;j++){
      const a=j/5;
      const next=V(x+a*dx+rand()*.04-.02,y+slope*a*dz,z+a*dz);
      const off=V(w*(1-a*.83),0,0);
      const q=last.clone().add(off),r=next.clone().add(off);
      if(dz<0)quad(fault,last,q,r,next,dark);else quad(fault,next,r,q,last,dark);
      off.multiplyScalar(.4);
      const t=q.clone().add(off),u=r.clone().add(off);
      if(dz<0)quad(fault,q,t,u,r,light);else quad(fault,r,u,t,q,light);
      last=next;
    }
  }
  function cushion(x,y,z,scale,count=6){
    for(let k=0;k<count;k++){
      const radius=scale*(.36+.58*rand());
      const c=V(x+scale*3*(rand()-.5),y-.002,z+scale*.9*(rand()-.5));
      const l=pick(['#798043','#868a48','#62753e','#617239','#97a257']);
      const top=c.clone().add(V(0,radius*.48,0));
      const pt=(i,r,height)=>c.clone().add(V(cos(i*TAU/7)*radius*r,height*radius,sin(i*TAU/7)*radius*r*.87));
      for(let i=0;i<7;i++){
        const a=pt(i,1,0),b=pt(i+1,1,0),q=pt(i,.75,.32),r=pt(i+1,.75,.32);
        quad(moss,b,a,q,r,col(l,.5),col(l,.5),col(l,.95),col(l,.9));
        tri(moss,q,top,r,col(l),col(l,1.25),col(l));
        tri(moss,a,b,c,col(l,.43));
      }
    }
  }
  // Bonded back wall and the concealed cores behind the stair noses.
  for(let j=0;j<5;j++){
    const offsets=j%2?[-1.32,-.73,.11,.97,1.32]:[-1.32,-.38,.53,1.32];
    for(let i=0;i<offsets.length-1;i++){
      const a=offsets[i],b=offsets[i+1];
      block(stone,pick(shade),(a+b)/2,-.866,b-a-.003,.748,j*.18,.18,.012);
    }
  }
  for(let j=0;j<6;j++){
    const top=(j+1)*.18,front=1.21-.34*j,back=j===5?-1.24:front-.34;
    const width=2.61;
    if(j>0&&j<5)block(stone,'#837762',0,(front+back)/2,width,.339,0,j*.18,.008,0,0,0);
    const xcuts=[[-1.305,-.751,.183,.924,1.305],[-1.305,-.356,.551,1.305],
      [-1.305,-.76,-.096,.773,1.305],[-1.305,-.611,.372,1.305],
      [-1.305,-.758,.126,.882,1.305],[-1.305,-.472,.57,1.305]][j];
    for(let i=0;i<xcuts.length-1;i++){
      const a=xcuts[i],b=xcuts[i+1];
      block(stone,pick(hues),(a+b)/2,(front+back)/2,b-a-.005,front-back-.003,top-.18,.18,.021,0,0,1.35);
    }
    if(j<5){
      for(const s of [-1,1]){
        const x=1.116*s;
        block(green,'#417c75',x,front-.177,.082,.286,top-.004,.007,.002,0,0,0);
        block(trim,ochre,x,front-.175,.023,.255,top+.001,.005,.001,0,0,0);
      }
    }
  }
  seam(-.82,.181,1.151,.17,-.217,.015);
  seam(.93,.541,.49,-.158,-.23,.013);
  seam(-.35,.721,.157,-.18,-.176,.009);
  seam(.58,1.081,-.574,-.132,-.211,.013);
  seam(.472,1.081,-.719,.156,-.08,.009);
  // Bronze lozenges set into the narrow threshold band on the landing.
  block(green,'#396964',0,-.923,2.42,.178,1.076,.008,.002,0,0,0);
  for(const s of [-1,1])block(trim,ochre,0,-.923+s*.077,2.42,.013,1.082,.005,.001,0,0,0);
  for(let j=-8;j<=8;j++){
    const x=j*.14;
    const tip=(dx,dz)=>V(x+dx,1.085,-.923+dz);
    quad(trim,tip(-.061,0),tip(0,.051),tip(.061,0),tip(0,-.051),col('#c99b52'));
    quad(green,tip(-.022,.0001).addScaledVector(Y,.001),tip(0,.019).addScaledVector(Y,.001),
      tip(.022,.0001).addScaledVector(Y,.001),tip(0,-.019).addScaledVector(Y,.001),col('#305953'));
  }
  for(const s of [-1,1]){
    const x=s*1.505;
    // Side stringers are cut to the same pitch as the steps.
    const grad=-.18/.34;
    const face=z=>.84+grad*(z+.018);
    for(let j=0;j<4;j++){
      const z=.542-j*.378+(j===0?.022:0);
      block(stone,pick(shade),x,z,.428,j===0?.419:.375,0,face(z),.021,grad);
    }
    for(const [offset,h,w,mat,color] of [
      [-.016,.059,.463,stone,sill],[.043,.098,.44,green,teal],[.074,.013,.447,trim,ochre],
      [.141,.036,.473,stone,chalk],[.177,.097,.502,stone,pale]]){
      for(const z of [.382,-.396]){
        block(mat,color,x,z,w,z>0?.797:.753,face(z)+offset,h,.016,grad,grad,h>.08?.85:0);
      }
    }
    // Tapered fracture lines in the stringer tops.
    const z0=s<0?.58:-.28;
    seam(x-.19,face(z0)+.275,z0,.24,-.16,.012,grad);
    seam(x+.014,face(z0-.143)+.275,z0-.143,.032,-.067,.006,grad);
    // The paired terminal piers have moulded feet, a recessed shaft and a weather-softened lid.
    for(const rear of [false,true]){
      const z=rear?-.995:.978;
      const foot=rear?.90:0;
      if(rear)for(let j=0;j<3;j++)block(stone,pick(shade),x,z,.465,.49,j*.30,.3,.023);
      block(stone,sill,x,z,.536,.49,foot,.105,.018);
      block(stone,chalk,x,z,.496,.454,foot+.105,.054,.012);
      block(stone,'#c0ad8b',x,z,.438,.428,foot+.159,.317,.024);
      block(green,teal,x,z,.472,.452,foot+.472,.076,.011);
      block(trim,ochre,x,z,.483,.459,foot+.5,.016,.004);
      block(stone,chalk,x,z,.51,.479,foot+.548,.046,.012);
      block(stone,pale,x,z,.551,.49,foot+.594,.103,.027,0,0,1.18);
      block(stone,sill,x,z,.439,.395,foot+.697,.044,.012);
      if(!rear)relic(x,foot+.322,z+.209,Z);
      relic(x+s*.215,foot+.322,z,V(s,0,0));
    }
  }
  for(const [x,j,f,r] of [[-1.21,0,.21,.052],[-1.19,1,.246,.061],[-1.21,2,.18,.036],
      [1.18,0,.26,.051],[1.18,3,.27,.056],[1.205,4,.087,.044],[1.18,5,.089,.052],
      [-.74,0,.295,.036],[.87,4,.304,.03],[.89,0,.30,.04],[-1.216,5,.614,.057]]){
    cushion(x,(j+1)*.18,1.21-j*.34-f,r);
  }
  return finish();
}

