import * as THREE from 'three';

// 물레방아 물받이 • a repeatable millrace on two timber trestles.
// Run along X with 3.00 m between centres. Channel bed y=1.21 m,
// waterline y≈1.45 m, Y=0 at the foot of the four stone shoes.
export const view=[.79,.63,1];

const tau=2*Math.PI;
const {sin,cos,abs,max,min}=Math;
const V=(...args)=>new THREE.Vector3(...args);
const paint=n=>new THREE.Color(n);
const tint=(c,k)=>c.clone().multiplyScalar(k);
function roll(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function woodcut(end){
  const canvas=document.createElement('canvas'), w=end?256:768,h=end?256:384;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'), random=roll(end?845:492);
  ctx.fillStyle='#efe9df';ctx.fillRect(0,0,w,h);
  if(end){
    ctx.translate(104,151);
    for(let i=0;i<24;i++){
      const r=i*9+random()*6,a=random()*tau;
      ctx.beginPath();
      for(let j=0;j<=64;j++){
        const t=tau*j/64, m=r+cos(t*3+a)*1.55+sin(t*5)*1.3;
        ctx.lineTo(m*cos(t)*1.18,m*sin(t));
      }
      ctx.strokeStyle='rgba(104,65,47,.38)';
      ctx.lineWidth=.8+random()*2.9;ctx.stroke();
    }
    for(let j=0;j<8;j++){
      const a=tau*random(), l=100*random()+50;
      ctx.beginPath();ctx.moveTo(l*cos(a),l*sin(a));
      ctx.lineTo(220*cos(a+.03),220*sin(a+.03));ctx.lineTo(220*cos(a),220*sin(a));
      ctx.fillStyle='rgba(91,54,32,.48)';ctx.fill();
    }
  }else{
    const eyes=[[127,78],[512,136],[603,298],[366,246],[215,322]];
    function distort(x,y){
      let d=sin(y*.031+x/w*tau)*3+sin(x/w*tau*3+.018*y)*2;
      for(const [cx,cy] of eyes){
        const nx=(x-cx)/72, ny=(y-cy)/22;
        d+=Math.exp(-nx*nx-ny*ny)*(y>cy?10:-10);
      }
      return y+d;
    }
    for(let i=0;i<445;i++){
      const y=random()*h,x0=random()*w,L=random()*w*.47+30;
      const W=i<50?2+random()*7:.4+random()*1.7;
      ctx.fillStyle=i%5===0?'rgba(255,253,228,.57)':i%4?'rgba(108,68,41,.155)':'rgba(114,67,42,.265)';
      for(const d of [-w,0]){
        ctx.beginPath();
        for(let j=0;j<=48;j++){
          const t=j<24?j/24:2-j/24;
          const x=x0+d+t*L;
          ctx.lineTo(x,distort(x,y)+sin(t*Math.PI)*W*(j>24?.74:-.46));
        }
        ctx.fill();
      }
    }
    for(const [x,y] of eyes){
      for(const [a,b] of [[26,7],[18,5],[9,3]]){
        ctx.beginPath();ctx.ellipse(x,distort(x,y)+9,a,b,-.032,0,tau);
        ctx.strokeStyle='rgba(109,54,35,.40)';ctx.lineWidth=1.8;
        ctx.stroke();
      }
    }
  }
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const model=new THREE.Group();
  model.name='물레방아 물받이';
  const random=roll(30937), pick=(a,b)=>a+(b-a)*random();
  const batches=[];
  function material(name,roughness,metalness,map=null){
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map});
    const b={mat,pos:[],c:[],uv:[]};batches.push(b);return b;
  }
  const oak=material('Split oak and water-stained alder',.76,.01,woodcut(false));
  const end=material('End grain • growth rings and checks',.8,.01,woodcut(true));
  const ferro=material('Oil-blackened wrought iron',.4,.65);
  const bolts=material('Hand-peened iron rivets',.32,.61);
  const feet=material('Weathered granite • stone trestle shoes',.88,.0);
  const flow=material('Millstream • blue-green current',.31,.085);
  const froth=material('Skimming foam and broken reflections',.38,.035);
  const colorList=[0x98512c,0x985930,0xad6033,0x85462b,0xb97139,0x905130].map(paint);
  const iron=paint(0x324453),grey=paint(0x8c9a9e),brass=paint(0xeaae5a);
  function triangle(batch,a,b,c,color,uv){
    if(a.distanceToSquared(b)<1e-12||b.distanceToSquared(c)<1e-12||c.distanceToSquared(a)<1e-12)return;
    const p=[a,b,c];
    for(let i=0;i<3;i++){
      const C=Array.isArray(color)?color[i]:color;
      batch.pos.push(...p[i].toArray());batch.c.push(C.r,C.g,C.b);
      if(uv)batch.uv.push(...uv[i]);else batch.uv.push(p[i].x+.47*p[i].z,p[i].y+.21*p[i].z);
    }
  }
  function quad(batch,a,b,c,d,color,uv){
    const cs=Array.isArray(color)?color:[color,color,color,color];
    triangle(batch,a,b,c,cs.slice(0,3),uv?.slice(0,3));
    triangle(batch,a,c,d,[cs[0],cs[2],cs[3]],uv&&[uv[0],uv[2],uv[3]]);
  }
  const move=(o,x,a,y,b,z,c)=>o.clone().addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,c);
  function basis(A,B,up,tilt){
    const z=B.clone().sub(A).normalize();
    const x=V(...up).cross(z).normalize().applyAxisAngle(z,tilt);
    const y=z.clone().cross(x).normalize();
    return [x,y,z];
  }
  // Local section + chamfered end cuts. Posts are slightly splayed, the sides
  // of the channel lean away from the water, and no beam uses a box primitive.
  function beam(a,b,W,H,shade,settings={}){
    const {batch=oak,tilt=0,n=3,warp=.002,bevel=.012,taper=0,axis}=settings;
    const A=V(...a),B=V(...b),L=A.distanceTo(B);
    const [X,Y,Z]=basis(A,B,axis||((abs(A.y-B.y)>.91*L)?[0,0,1]:[0,1,0]),tilt);
    const w=W*.5,h=H*.5,k=min(bevel,w*.55,h*.55);
    const path=[[-w+k,-h],[w-k,-h],[w,-h+k],[w,h-k],[w-k,h],[-w+k,h],[-w,h-k],[-w,-h+k]];
    const phase=random()*tau,bu=random()*.8,bv=random()*.8;
    let last,old,oldU;
    function shadeAt(p,u){
      const darkBottom=.47+.53*min(1,max(0,p.y*1.84));
      const darkKnee=1-.30*Math.exp(-((p.y-1.015)**2)*72);
      const weather=batch===oak?.865+.135*cos(phase+u*6):1;
      return darkBottom*darkKnee*weather;
    }
    const stops=[0];
    for(let i=0;i<=n;i++)stops.push(k+(L-k*2)*i/n);
    stops.push(L);
    for(let i=0;i<stops.length;i++){
      const s=stops[i],t=s/L;
      const cap=i===0||i===stops.length-1;
      const shrink=cap?k*.59:0;
      const R=1+(t-.5)*taper;
      const origin=move(A,X,warp*sin(t*Math.PI)*cos(phase),Y,warp*sin(t*tau),Z,s);
      const P=path.map(([x,y])=>move(origin,X,x*(1-shrink/w)*R,Y,y*(1-shrink/h)*R,Z,0));
      const colors=P.map(p=>{
        const col=tint(shade,shadeAt(p,t));
        if(batch===oak&&p.y>1.184&&abs(p.z)<.421){
          const wet=min(1,max(0,(1.518-p.y)*16));
          col.lerp(paint(0x325755),wet*.47);
        }
        if(batch===oak&&p.y<.342)col.lerp(paint(0x4b4327),.33);
        return col;
      });
      const u=bu+s*.393;
      if(last){
        for(let j=0;j<8;j++){
          const l=(j+1)%8;
          const v=bv+j*.108,V=bv+(j+1)*.108;
          const bright=(j%2?1.21:1)*(cap||i===1?1.1:1);
          quad(batch,last[j],last[l],P[l],P[j],[old[j],old[l],colors[l],colors[j]].map(c=>tint(c,bright)),[[oldU,v],[oldU,V],[u,V],[u,v]]);
        }
      }
      if(cap){
        const tex=j=>[.5+path[j][0]/W,.5+path[j][1]/H];
        const mid=paint(0);
        for(const c of colors)mid.add(c);
        mid.multiplyScalar(.125);
        for(let j=0;j<8;j++){
          const l=(j+(i?1:7))%8;
          triangle(batch===oak?end:batch,P[j],P[l],origin,[colors[j],colors[l],mid].map(c=>tint(c,batch===oak?1.13:1)),[tex(j),tex(l),[.5,.5]]);
        }
      }
      last=P;old=colors;oldU=u;
    }
  }
  function rivet(x,y,z,normal,r,gold=false){
    const A=V(x,y,z),Z=V(...normal).normalize(),up=abs(Z.y)>.9?[0,0,1]:[0,1,0];
    const [X,Y]=basis(A,A.clone().add(Z),up,0);
    const count=8,head=gold?brass:grey;
    let prev;
    for(const [dist,rr,col] of [[-.29,1.1,iron],[.04,1.1,iron],[.12,.78,head],[.31,.68,head]]){
      const origin=A.clone().addScaledVector(Z,dist*r);
      const ring=Array.from({length:count},(_,j)=>move(origin,X,cos((j+.5)*tau/count)*rr*r,Y,sin((j+.5)*tau/count)*rr*r,Z,0));
      for(let j=0;j<count;j++){
        const k=(j+1)%count;
        if(prev)quad(bolts,prev[j],prev[k],ring[k],ring[j],col);
        if(rr<.7)triangle(bolts,origin,ring[j],ring[k],head);
      }
      prev=ring;
    }
  }
  const strap={batch:ferro,bevel:.005,n:1,warp:0};
  const top=1.21, span=1.5;
  // Five close-fitting floor planks and a pair of deep longitudinal runners.
  for(let i=-2;i<=2;i++){
    const z=.1575*i;
    beam([-.999*span,1.162,z],[.999*span,1.162,z],.156,.096,colorList[i+2],{n:6,warp:.0015,bevel:.008});
  }
  const slope=.184;
  const outer=y=>.401+(y-1.19)*slope;
  for(const f of [-1,1]){
    beam([-1.47,1.096,f*.342],[1.47,1.096,f*.342],.132,.119,colorList[3],{n:6,bevel:.015});
    for(const [j,y] of [1.23,1.373,1.516].entries()){
      const z=f*outer(y);
      beam([-span,y,z],[span,y,z],.098,.142,[colorList[1],colorList[4],colorList[2]][j],{n:7,bevel:.008,warp:.001,tilt:f*Math.atan(slope)});
    }
    const z=f*outer(1.608);
    beam([-span,1.607,z],[span,1.607,z],.134,.056,paint(0xc28248),{n:7,warp:.002,bevel:.009});
    // Formed U clips and the pair of nails through each plank.
    for(const x of [-1.346,-.944,.944,1.346]){
      const W=abs(x)>.99?.067:.094;
      beam([x,1.119,f*(outer(1.119)+.062)],[x,1.636,f*(outer(1.636)+.062)],W,.032,iron,{...strap,axis:[0,0,1]});
      beam([x,1.642,f*.423],[x,1.642,f*.566],W,.027,iron,strap);
      beam([x,1.558,f*.412],[x,1.647,f*.427],W,.025,iron,strap);
      for(const y of [1.223,1.375,1.527])rivet(x,y,f*(outer(y)+.078),[0,-slope,f],W*.238,abs(x)>.99);
    }
  }
  for(const x of [-1.346,-.944,.944,1.346]){
    beam([x,1.113,-.461],[x,1.113,.461],abs(x)>.99?.067:.094,.026,iron,strap);
  }
  // The two trestles and diagonal knee braces.
  for(const s of [-1,1]){
    const x=.944*s;
    beam([x,.964,-.566],[x,.964,.566],.196,.15,colorList[0],{bevel:.015});
    for(const f of [-1,1]){
      const z=f*.412;
      beam([x,0,z],[x,.174,z],.358,.346,paint(s*f>0?0x838374:0x757d7a),
           {batch:feet,n:1,bevel:.035,taper:-.15,warp:0});
      beam([x,.161,z],[x,.92,f*.324],.18,.176,colorList[f+2],
           {n:4,warp:.003,bevel:.019,taper:-.065,axis:[0,0,1]});
      beam([x,.182,z],[x,.262,z-f*.008],.208,.211,iron,strap);
      beam([x,.816,f*.338],[x,.887,f*.329],.209,.21,iron,strap);
      rivet(x,.22,z+f*.102,[0,.116,f],.026);
      rivet(x+s*.105,.22,z,[s,0,0],.024);
      rivet(x,.965,f*.572,[0,0,f],.038,true);
      // Inclined braces sit in the mortises under the long beams.
      beam([s*.924,.477,f*.373],[s*.341,1.071,f*.345],.101,.117,colorList[2],{n:3,bevel:.01});
      beam([s*.995,.67,f*.349],[s*1.333,1.06,f*.342],.104,.112,colorList[1],{n:2,bevel:.011});
      beam([x,.885,f*.493],[x,1.045,f*.493],.211,.061,iron,strap);
      rivet(x+s*.108,.964,f*.49,[s,0,0],.022);
      rivet(x,.565,f*.46,[0,.116,f],.027);
      rivet(x,.845,f*.444,[0,.116,f],.022,true);
      rivet(x,.844,-f*.232,[0,-.116,f],.021);
    }
    beam([x,.293,-s*.38],[x,.91,s*.302],.097,.109,colorList[2],{axis:[1,0,0],n:3,bevel:.009});
    for(const f of [-1,1]){
      const y=f===-s?.314:.788,z=f*(.429-y*.112);
      rivet(x+s*.09,y,z,[s,0,0],.03,true);
    }
  }
  // Wavy crest and broken flecks on the current.
  const R=.405;
  function surface(x,z){
    const u=tau*x/3;
    return 1.444+.012*sin(4*u+z*6.3)+.007*cos(7*u-z*9)+.004*sin(u*3+cos(z*15))-.01*(z/R)**4;
  }
  function water(x,z,extra=0){return V(x,surface(x,z)+extra,z);}
  const deep=paint(0x0b5064),light=paint(0x29a7b2),pale=paint(0xbdeee4);
  function watery(x,z){
    const u=tau*x/3;
    const color=deep.clone().lerp(light,.74-.45*(z/R)**4+.159*sin(8*z-2*u));
    return color.lerp(pale,.2*max(0,sin(39*z+2.1*cos(3*u+5*z)+u)));
  }
  const nx=60,nz=22;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=3*i/nx-span,X=x+3/nx,z=R*(2*j/nz-1),Z=z+2*R/nz;
    quad(flow,water(x,z),water(x,Z),water(X,Z),water(X,z),[watery(x,z),watery(x,Z),watery(X,Z),watery(X,z)]);
  }
  for(const f of [-1,1])for(let j=0;j<nz;j++){
    const x=span*f,z=R*(2*j/nz-1),Z=z+2*R/nz;
    const a=f===1?z:Z,b=f===1?Z:z;
    const A=V(x,top,a*.86),B=V(x,top,b*.86),C=water(x,b),D=water(x,a);
    const ca=watery(x,a),cb=watery(x,b);
    const l=A.clone().lerp(D,.85),r=B.clone().lerp(C,.85);
    const m=deep.clone().lerp(light,.46);
    quad(flow,A,l,r,B,[tint(deep,.63),m,m,tint(deep,.63)]);
    quad(flow,l,D,C,r,[m,ca,cb,m]);
  }
  for(let j=0;j<95;j++){
    const len=pick(.055,.54),x=pick(-span+.007,span-len-.007),z=j<69?pick(-.37,.37):pick(.358,.392)*(j%2?1:-1);
    const w=pick(.002,.012),phi=random()*tau;
    const co=tint(pale,pick(.57,1.13));
    function line(t,f){
      const v=z+.007*sin(phi+t*6)+f*sin(Math.PI*t)*w;
      return water(x+t*len,v,.0031);
    }
    for(let i=0;i<6;i++){
      const u=i/6,v=(i+1)/6;
      quad(froth,line(u,-1),line(u,1),line(v,1),line(v,-1),co);
    }
  }
  for(const {mat,pos,c,uv} of batches){
    const g=new THREE.BufferGeometry();
    for(const [name,values,stride] of [['position',pos,3],['color',c,3],['uv',uv,2]])g.setAttribute(name,new THREE.Float32BufferAttribute(values,stride));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;
    model.add(mesh);
  }
  return model;
}
