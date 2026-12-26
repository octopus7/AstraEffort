import * as T from 'three';

export const view = [.71, .66, 1];

// Plan coordinates here are [east, south]. Each slab carries its own inclined datum.
const V = (x,y,z) => new T.Vector3(x,y,z);
const delta = ([x,z],[a,b]) => [x-a,z-b];
const cross = ([x,z],[a,b]) => x*b-z*a;
const mix = ([x,z],[a,b],f) => [x+(a-x)*f,z+(b-z)*f];
const dist = (p,q) => Math.hypot(...delta(p,q));
const center = poly => poly.reduce(([x,z],[a,b])=>[x+a/poly.length,z+b/poly.length],[0,0]);
const positive = poly => poly.reduce((a,p,i)=>a+cross(p,poly[(i+1)%poly.length]),0)>0 ? poly : poly.slice().reverse();
function inside(p,poly){
  let hit=false;
  for(let i=0;i<poly.length;i++){
    const a=poly[i], b=poly[(i+1)%poly.length];
    if((a[1]>p[1])!==(b[1]>p[1]) && p[0]<a[0]+(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])) hit=!hit;
  }
  return hit;
}

// Cut the ceramic polygons against the fracture line, including disconnected islands.
function intersect(a,b){
  const edges=[];
  function split(P,Q){
    P.forEach((p,i)=>{
      const q=P[(i+1)%P.length], d=delta(q,p), stops=[0,1];
      Q.forEach((r,j)=>{
        const e=delta(Q[(j+1)%Q.length],r), det=cross(d,e);
        if(Math.abs(det)<1e-10)return;
        const u=cross(delta(r,p),d)/det, t=cross(delta(r,p),e)/det;
        if(u>=-1e-9 && u<=1+1e-9 && t>0 && t<1)stops.push(t);
      });
      stops.sort((x,y)=>x-y);
      for(let k=1;k<stops.length;k++){
        const l=stops[k-1], h=stops[k];
        if(h-l>1e-8 && inside(mix(p,q,.5*(l+h)),Q))edges.push([mix(p,q,l),mix(p,q,h)]);
      }
    });
  }
  a=positive(a); b=positive(b);
  split(a,b); split(b,a);
  const pieces=[];
  while(edges.length){
    const loop=edges.pop();
    while(dist(loop.at(-1),loop[0])>1e-7){
      const i=edges.findIndex(e=>dist(e[0],loop.at(-1))<1e-7);
      if(i<0)break;
      loop.push(edges.splice(i,1)[0][1]);
    }
    if(loop.length<4 || dist(loop.at(-1),loop[0])>1e-7)continue;
    loop.pop();
    const clean=loop.filter((p,i)=>dist(p,loop[(i+1)%loop.length])>.0005);
    if(clean.length>=3 && Math.abs(clean.reduce((s,p,i)=>s+cross(p,clean[(i+1)%clean.length]),0))>.0005)
      pieces.push(positive(clean));
  }
  return pieces;
}

export function createProp(){
  let seed=510037;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const R=(lo,hi)=>lo+(hi-lo)*rand();
  const choice=a=>a[Math.floor(rand()*a.length)];
  const group=new T.Group();
  group.name='Sheared concourse floor';
  const layers=new Map();
  function surface(name,color,roughness=.91,metalness=0){
    const mat=new T.MeshStandardMaterial({color,roughness,metalness});
    mat.name=name;
    layers.set(mat,{positions:[],uv:[]});
    return mat;
  }
  const family=(name,palette,r=.91,m=0)=>palette.map((color,i)=>surface(name+' '+(i+1),color,r,m));
  const rock=family('Fractured concrete',['#837f76','#928e83','#737371','#9b9485','#7b7770','#696d6c']);
  const pebble=family('Exposed gravel',['#535956','#bcb19a','#5a5c5c','#a19a8c','#646661','#3b4241']);
  const grout=surface('Pitted setting bed','#786d5d');
  const bed=family('Chipped mortar',['#c4b49b','#b09e84','#998d79']);
  const soot=surface('Soot-darkened underside','#514f4a');
  const tile=family('Worn limestone porcelain',['#bfb095','#b7a589','#cebda2','#b8ab98','#afa18a'],.68);
  const teal=family('Petrol blue glazed border',['#345e62','#3b6263','#2c5057','#466968'],.54);
  const gilt=surface('Ochre slip inlay','#d79648',.63);
  const clay=surface('Fired ceramic edges','#a47651');
  const chip=surface('Biscuit exposed by chipping','#e3cfa8');
  const dirt=family('Ash and bruises',['#97846b','#837961','#706752','#9f9983']);
  const iron=surface('Corroded reinforcing steel','#733d2b',.76,.36);
  const rib=surface('Oxidized ribs','#b2633a',.68,.39);
  const steel=surface('Galvanized conduit','#677474',.49,.57);
  const steelHi=surface('Abraded metal','#acb2a1',.36,.65);
  const black=surface('Split rubber jacket','#222a2d',.72);
  const orange=surface('Faded orange cable sheath','#d35921',.65);
  const copper=surface('Bare copper','#df8e4d',.41,.68);
  const bricks=family('Broken brickwork',['#99583e','#965239','#b5734e','#824d3d','#a05c40']);
  const cement=surface('Wall joints','#70665a');

  // Bake independent facets by finish, with metric UVs on the dominant face axis.
  function tri(mat,a,b,c){
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-17)return;
    const ax=Math.abs(n.x), ay=Math.abs(n.y), az=Math.abs(n.z);
    const data=layers.get(mat);
    for(const p of [a,b,c]){
      data.positions.push(p.x,p.y,p.z);
      if(ay>=ax && ay>=az)data.uv.push(p.x,p.z);
      else if(ax>=az)data.uv.push(p.z,p.y);
      else data.uv.push(p.x,p.y);
    }
  }
  function cap(mat,P,top=true){
    const indices=T.ShapeUtils.triangulateShape(P.map(p=>new T.Vector2(p.x,p.z)),[]);
    for(const [i,j,k] of indices){
      if(top)tri(mat,P[i],P[k],P[j]);
      else tri(mat,P[i],P[j],P[k]);
    }
  }
  function band(lower,upper,mats,split=false){
    const get=()=>Array.isArray(mats)?choice(mats):mats;
    lower.forEach((p,i)=>{
      const j=(i+1)%lower.length, m=get();
      tri(m,p,upper[i],lower[j]);
      tri(split?get():m,upper[i],upper[j],lower[j]);
    });
  }
  function bake(poly,h,dy=0){return poly.map(([x,z])=>V(x,h(x,z)+dy,z));}
  function scale(poly,s){
    const mid=center(poly);
    return poly.map(p=>mix(mid,p,s));
  }
  function polygon(x,z,rx,rz,n,angle=0){
    return Array.from({length:n},(_,i)=>{
      const a=angle+(i+R(-.16,.16))*2*Math.PI/n, r=R(.7,1.18);
      return [x+rx*r*Math.cos(a),z+rz*r*Math.sin(a)];
    });
  }
  function pebbleBlock(p,y,height,mats){
    const base=typeof y==='function'?y:()=>y;
    const lower=bake(scale(p,.79),base);
    const belly=p.map(([x,z])=>V(x,base(x,z)+R(.19,.47)*height,z));
    const upper=scale(p,R(.4,.76)).map(([x,z])=>V(x,base(x,z)+height*R(.77,1),z));
    cap(soot,lower,false); band(lower,belly,mats,true);
    band(belly,upper,mats,true); cap(choice(mats),upper);
  }

  const upper={
    h:(x,z)=>1.29-.31*z-.095*x,
    plan:[
      [-2.01,-1.29],[-1.87,-1.44],[-1.92,-1.56],[-1.64,-1.73],[-.72,-1.75],[-.61,-1.68],
      [-.2,-1.76],[.18,-1.7],[.42,-1.78],[1.36,-1.74],[1.51,-1.58],[1.65,-1.63],
      [1.89,-1.39],[1.84,-1.23],[1.99,-1.03],[1.83,-.84],[1.93,-.64],[1.77,-.6],
      [1.69,-.39],[1.41,-.46],[1.3,-.27],[1.18,-.31],[.87,-.1],[.61,-.2],
      [.52,.03],[.23,.09],[.13,.27],[-.07,.18],[-.24,.39],[-.56,.34],[-.61,.52],
      [-.88,.49],[-.98,.81],[-1.2,.73],[-1.27,.94],[-1.51,.89],[-1.72,1.14],
      [-1.93,1.05],[-1.85,.78],[-2.01,.58],[-2,.22],[-1.9,.08],[-2.02,-.15]
    ]
  };
  const fallen={
    h:(x,z)=>.802-.21*z+.04*x,
    plan:[
      [-1.87,1.32],[-1.66,1.34],[-1.47,1.1],[-1.18,1.16],[-1.1,.96],[-.92,.99],
      [-.74,.7],[-.49,.76],[-.42,.55],[-.19,.64],[.01,.43],[.28,.5],[.45,.22],
      [.66,.3],[.83,.08],[1.01,.16],[1.23,-.09],[1.38,-.02],[1.52,-.22],[1.73,-.17],
      [1.88,-.34],[2.01,-.1],[1.94,.18],[2.04,.32],[1.92,.65],[2.03,.89],[1.82,1.26],
      [1.6,1.24],[1.55,1.51],[1.37,1.49],[1.13,1.74],[.94,1.61],[.82,1.78],
      [.31,1.74],[.16,1.64],[-.02,1.76],[-.46,1.72],[-.58,1.61],[-.91,1.76],[-1.29,1.7],
      [-1.41,1.78],[-1.58,1.58],[-1.8,1.5]
    ]
  };

  function slab({plan,h}){
    const ring=(dy,noise,inset)=>plan.map(([x,z])=>{
      x*=1-inset;z*=1-inset;
      return V(x,h(x,z)+dy+R(-noise,noise),z);
    });
    const A=ring(-.37,0,.02), B=ring(-.326,.018,.003);
    const C=ring(-.221,.063,0), D=ring(-.105,.028,.006);
    const E=ring(-.053,.019,.012), F=ring(0,0,0);
    cap(soot,A,false); band(A,B,[rock[2],rock[4],rock[5]],true);
    band(B,C,rock,true); band(C,D,rock,true); band(D,E,[rock[0],rock[3],rock[4]],true);
    band(E,F,bed); cap(grout,F);
    // A fractured cross section reveals irregular stones embedded just past the skin.
    plan.forEach((p,i)=>{
      const q=plan[(i+1)%plan.length], L=dist(p,q);
      const tx=(q[0]-p[0])/L, tz=(q[1]-p[1])/L;
      for(let s=.045;s<L-.023;s+=R(.055,.105)){
        const cy=R(-.273,-.129), w=Math.min(R(.019,.062),s*.9,L-s), r=R(.015,.047);
        const point=(u,v,out)=>{
          const x=p[0]+(s+u)*tx+out*tz, z=p[1]+(s+u)*tz-out*tx;
          return V(x,h(x,z)+cy+v,z);
        };
        const centerPt=point(0,0,R(.012,.025)), stone=choice(pebble);
        const loop=polygon(0,0,w,r,5).map(([u,v])=>point(u,v,-.013));
        loop.forEach((a,k)=>tri(stone,centerPt,loop[(k+1)%loop.length],a));
      }
    });
  }
  slab(upper);slab(fallen);

  const bonded=[];
  function ceramic(poly,h,finish,height=.039){
    const base=bake(poly,h,-.002), rim=bake(poly,h,height-.009);
    const top=scale(poly,.966);
    const lid=bake(top,h,height);
    cap(clay,base,false); band(base,rim,clay);
    band(rim,lid,finish===gilt?clay:(teal.includes(finish)?teal[3]:chip));
    cap(finish,lid);
    if(h===upper.h||h===fallen.h)bonded.push({top,height,h});
    return top;
  }
  function patina(P,h,d,finish,amount){
    const [cx,cz]=center(P);
    for(let k=0;k<amount;k++){
      const x=cx+R(-.218,.218), z=cz+R(-.21,.21);
      const mark=polygon(x,z,R(.009,.067),R(.004,.023),5);
      if(mark.every(p=>inside(p,P)))cap(choice(finish),bake(mark,h,d+.001+k*.00012));
    }
  }
  function rectangle(x,z,w,d){
    return [[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
  }
  const missing=new Set([0,7,14,20,25,30,35,39,42,50,52]);
  const cracks=new Set([1,3,6,9,13,15,18,22,24,27,28,32,36,38,41,45,48,51,53,54]);
  function tileFloor({plan,h}){
    for(let row=0;row<7;row++)for(let col=0;col<8;col++){
      const x=col*.5-2, z=row*.5-1.75, key=8*row+col;
      const edgeX=col===1||col===6, edgeZ=row===1||row===5;
      const dark=(edgeX && row>=1 && row<=5)||(edgeZ && col>=1 && col<=6);
      const off=()=>rand()<.19?R(.064,.145):R(.043,.054);
      const a=off(),b=off(),c=off(),d=off();
      const P=[[a,.008],[.5-b,.008],[.492,b],[.492,.5-c],[.5-c,.492],
        [d,.492],[.008,.5-d],[.008,a]].map(p=>[x+p[0],z+p[1]]);
      let parts=[P];
      if(cracks.has(key) || missing.has(key)){
        const flip=key%2!==0;
        const cut=[
          [[.09,-.05],[.19,.128],[.17,.205],[.276,.26],[.25,.353],[.39,.55]],
          [[.25,-.05],[.248,.08],[.324,.22],[.288,.214],[.396,.46],[.44,.55]],
          [[.13,-.05],[.169,.164],[.232,.18],[.246,.28],[.211,.392],[.27,.55]],
          [[.32,-.05],[.21,.17],[.251,.203],[.114,.396],[.13,.41],[.098,.55]]
        ][Math.floor(key/2)%4];
        const part=(side,offset)=>{
          let local=[[side,-.05],...cut.map(([u,v])=>[u+offset,v]),[side,.55]];
          return local.map(([u,v])=>flip?[x+.5-v,z+u]:[x+u,z+v]);
        };
        parts=intersect(P,part(-.1,-.007));
        if(!missing.has(key))parts.push(...intersect(P,part(.6,.008)));
        else if(key%3===0)parts=[];
      }
      for(const piece of parts)for(const p of intersect(piece,plan)){
        const finish=choice(dark?teal:tile);
        const thick=R(.037,.043);
        const top=ceramic(p,h,finish,thick);
        if(dark){
          const strips=[];
          if(edgeX)strips.push(rectangle(x+(col===1?.386:.094),z-.02,.02,.54));
          else if(edgeZ)strips.push(rectangle(x-.02,z+(row===1?.386:.094),.54,.02));
          if(edgeX && edgeZ)strips.push([[.25,.127],[.373,.25],[.25,.373],[.127,.25]].map(([u,v])=>[x+u,z+v]));
          for(const strip of strips)for(const inset of intersect(top,strip))
            cap(gilt,bake(inset,h,thick+.0008));
        }
        patina(top,h,thick,dark?[teal[1],teal[3],dirt[0],teal[2]]:dirt,6);
      }
      if(row>0 && col>0 && rand()>.19){
        const m=.033, diamond=[[x-m,z],[x,z-m],[x+m,z],[x,z+m]];
        if(diamond.every(p=>inside(p,plan)))ceramic(diamond,h,key%2?gilt:teal[2],.037);
      }
    }
  }
  tileFloor(upper); tileFloor(fallen);

  // Two partial masonry returns retain the high corner. Their top courses
  // terminate inside the angled soffit and the open ends lose whole bricks.
  function brick(x,z,w,d,y,bottom,mat,bevel=.018){
    const p=rectangle(x-w/2,z-d/2,w,d);
    const b=scale(p,1-bevel*2/Math.min(w,d));
    const A=bake(b,()=>bottom), B=bake(p,()=>bottom+bevel*.68);
    const C=bake(p,y,-bevel*.68),D=bake(b,y);
    cap(mat,A,false); band(A,B,mat);band(B,C,mat);band(C,D,mat);cap(mat,D);
  }
  function wall(axis,start,end,offset){
    for(let row=0;row<10;row++){
      const bottom=.169*row;
      let p=start+R(-.08,.07)+.041*row;
      const limit=end-.037*row+R(-.111,.12);
      for(let col=0;p<limit-.15;col++){
        const l=Math.min(limit-p,col===0 && row%2?.23:.406);
        const x=axis==='x'?p+l/2:offset, z=axis==='x'?offset:p+l/2;
        const w=axis==='x'?l:.318, d=axis==='x'?.318:l;
        const high=(a,b)=>upper.h(a,b)-.35;
        if(bottom<high(x,z)-.06){
          const ceiling=(a,b)=>Math.min(bottom+.156,Math.max(bottom+.034,high(a,b)));
          const mortar=(a,b)=>Math.min(bottom+.17,Math.max(bottom+.035,high(a,b)+.01));
          brick(x,z,w+.001,d+.001,mortar,bottom+.002,cement,.007);
          brick(x,z,axis==='x'?w-.013:w+.039,axis==='x'?d+.039:d-.013,ceiling,bottom,choice(bricks));
        }
        p+=l;
      }
    }
  }
  wall('x',-1.59,1.61,-1.24);
  wall('z',-.976,.65,-1.54);
  for(const [x,z,rx,rz,top] of [[-1.15,.46,.58,.43,.81],[.39,-.63,.55,.55,.76],
    [1.31,-.89,.38,.32,.73],[-.54,1.12,.44,.34,.19],[1.24,.37,.53,.52,.46],
    [.37,.72,.46,.47,.32],[-1.09,-.42,.48,.39,.5]]){
    pebbleBlock(polygon(x,z,rx,rz,7),0,top,rock);
  }
  for(let i=0;i<58;i++){
    const x=R(-1.89,1.97), z=R(-1.53,1.66), r=R(.083,.313);
    let height=R(.10,.49);
    if(inside([x,z],fallen.plan))height=Math.min(height,fallen.h(x,z)-.36);
    if(height>.04)pebbleBlock(polygon(x,z,r,r*R(.71,1.3),6),0,height,i%6===0?bricks:rock);
  }

  // Sweep capped, faceted cylinders along a parallel-transport frame.
  function pipe(points,radius,mat,segments=1,sides=8,tip=mat){
    const pts=points.map(p=>p.isVector3?p:V(...p));
    const curve=pts.length===2?new T.LineCurve3(...pts):new T.CatmullRomCurve3(pts);
    const frames=curve.computeFrenetFrames(segments,false);
    let prev;
    for(let i=0;i<=segments;i++){
      const at=curve.getPointAt(i/segments);
      const circle=Array.from({length:sides},(_,j)=>{
        const a=2*Math.PI*j/sides;
        return at.clone().addScaledVector(frames.normals[i],Math.cos(a)*radius)
          .addScaledVector(frames.binormals[i],Math.sin(a)*radius);
      });
      for(let j=0;j<sides;j++){
        const k=(j+1)%sides;
        if(!i)tri(mat,at,circle[k],circle[j]);
        if(i===segments)tri(tip,at,circle[j],circle[k]);
        if(i){
          tri(mat,prev[j],prev[k],circle[j]);
          tri(mat,prev[k],circle[k],circle[j]);
        }
      }
      prev=circle;
    }
    return curve;
  }
  function collar(curve,t,radius,len,mat){
    const p=curve.getPointAt(t),d=curve.getTangentAt(t);
    pipe([p.clone().addScaledVector(d,-len*.5),p.clone().addScaledVector(d,len*.5)],radius,mat,1,8);
  }
  function bar(points,r=.015){
    const run=pipe(points,r,iron,points.length>2?9:1,7,rib);
    const l=run.getLength();
    for(let s=.069;s<l-.022;s+=.072)collar(run,s/l,r*1.24,.011,rib);
  }
  const embed=({h},x,z,depth=.193)=>[x,h(x,z)-depth,z];
  bar([embed(upper,-1.8,.96),[-1.87,.94,1.28],[-1.81,.865,1.49],[-1.68,.94,1.68]]);
  bar([embed(upper,-1.18,.61),[-1.09,.96,.91],[-.99,.75,1.13],embed(fallen,-.83,1.27,.11)]);
  bar([embed(upper,-.7,.39),[-.68,1.053,.71],[-.76,1.19,.87],[-.85,1.21,1.04]],.018);
  bar([embed(upper,-.31,.23),[-.2,.941,.53],embed(fallen,-.16,.87)]);
  bar([embed(upper,.18,.035),[.193,1.015,.32],[.098,1.057,.5],[.121,.964,.57]]);
  bar([embed(upper,1.11,-.4),[1.17,.99,-.094],[1.17,.927,.11],[1.25,.675,.28]]);
  bar([embed(upper,1.5,-.61),[1.55,1.13,-.151],[1.69,1.07,.064],[1.76,1.15,.21]]);
  bar([embed(upper,1.71,-.81),[2.022,1.175,-.78],[2.19,1.245,-.859],[2.34,1.23,-.89]]);
  bar([embed(upper,1.62,-1.27),[2.153,1.318,-1.22]]);
  bar([embed(upper,-.83,-1.61),[-.88,1.73,-1.93],[-.92,1.59,-2.1]]);
  bar([embed(upper,-1.734,-1.32),[-2.13,1.77,-1.38],[-2.24,1.67,-1.51]]);
  bar([embed(fallen,1.42,1.28),[1.52,.362,1.67],[1.6,.243,1.8],[1.76,.29,1.9]]);
  bar([embed(fallen,1.78,.91),[2.061,.459,.91],[2.28,.288,.86]]);
  bar([embed(fallen,.806,1.63),[.869,.305,1.912],[.818,.34,2.153]]);
  bar([embed(fallen,-.418,1.57,.131),[-.35,.284,1.851],[-.396,.173,2.06]]);
  bar([embed(fallen,-1.37,1.48),[-1.445,.176,1.944]]);
  bar([embed(fallen,-.49,.93),[-.509,.63,.612],[-.55,.769,.532],[-.74,.833,.458]]);

  const highCable=pipe([embed(upper,.612,-.331,.143),[.599,1.11,-.021],[.559,.976,.139],
    [.574,.89,.24]],.062,steel,9,10,black);
  collar(highCable,.61,.073,.065,steelHi);
  collar(highCable,.93,.072,.043,steelHi);
  function onTile(x,z,up=.073){return [x,fallen.h(x,z)+up,z];}
  const flex=pipe([[.578,.944,.19],[.603,.877,.266],onTile(.705,.39),onTile(.89,.541),
    onTile(.943,.748),onTile(.816,.942),onTile(.369,1.121),onTile(.167,1.365),
    onTile(.22,1.59,.092),[.29,.494,1.727],[.367,.411,1.841],[.44,.248,1.918],
    [.532,.179,1.993]],.031,orange,43,10,black);
  collar(flex,.069,.038,.036,black);
  collar(flex,.521,.037,.061,black);
  collar(flex,.948,.035,.052,black);
  pipe([[.514,.188,1.978],[.569,.163,2.04],[.589,.176,2.08]],.011,copper,5,6);
  pipe([[.513,.204,1.987],[.608,.198,2.018],[.661,.186,2.083]],.0085,black,5,6,copper);
  const lead=pipe([embed(upper,.761,-.281,.132),[.775,1.12,.022],onTile(.849,.222,.12),
    onTile(.994,.383),onTile(1.135,.75),onTile(.998,.962),onTile(.484,1.28),
    onTile(.475,1.514),onTile(.728,1.616),onTile(.968,1.491),onTile(1.106,1.316)],.019,black,41);
  collar(lead,.928,.028,.096,steel);
  pipe([onTile(1.097,1.33),onTile(1.141,1.261),onTile(1.18,1.192)],.009,copper,5,6);
  const loop=pipe([embed(upper,1.678,-1.362),[1.99,1.324,-1.349],[2.091,1.174,-1.163],
    [2.076,.897,-.933],[1.92,.799,-.827],[1.735,.842,-.853],[1.573,1.068,-.856],
    embed(upper,1.479,-.829,.285)],.023,black,28);
  collar(loop,.411,.029,.067,orange);
  const drop=pipe([embed(upper,-1.413,-1.566),[-1.365,1.77,-1.837],[-1.213,1.449,-1.923],
    [-1.008,.779,-1.864],[-.713,.614,-1.738],[-.36,.875,-1.622],[-.276,1.038,-1.512]],
    .022,black,33);
  collar(drop,.226,.026,.08,orange);
  collar(drop,.952,.033,.081,steelHi);
  brick(-.27,-1.461,.324,.151,()=>1.306,1.005,steel);
  brick(-.27,-1.542,.273,.04,()=>1.276,1.039,rock[5],.003);
  for(const x of [-.362,-.178])for(const y of [1.079,1.24])
    pipe([[x,y,-1.551],[x,y,-1.573]],.014,steelHi,1,6);
  pipe([[-.27,1.25,-1.492],[-.27,1.524,-1.492]],.03,steel,1,8);

  // Remnants of a rendered finish on the rear and side of the masonry.
  function plaster(axis,outline,paint){
    const ring=positive(outline);
    const pts=(u,y,d)=>axis==='x'?V(u,y,-1.415-d):V(-1.715-d,y,u);
    const front=ring.map(([u,y])=>pts(u,y,.036));
    const back=ring.map(([u,y])=>pts(u,y,-.029));
    const faces=T.ShapeUtils.triangulateShape(ring.map(([u,y])=>new T.Vector2(u,y)),[]);
    const facet=(mat,a,b,c)=>axis==='x'?tri(mat,a,c,b):tri(mat,a,b,c);
    for(const [i,j,k] of faces){
      facet(paint,front[i],front[j],front[k]);
      facet(cement,back[i],back[k],back[j]);
    }
    for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length;
      facet(bed[2],back[i],back[j],front[i]);
      facet(bed[2],front[i],back[j],front[j]);
    }
  }
  plaster('x',[[.035,.023],[1.282,.023],[1.226,.158],[1.251,.227],[1.058,.324],[1.103,.425],
    [.924,.423],[.842,.604],[.646,.591],[.512,.804],[.43,.747],[.37,.843],[.325,.653],
    [.169,.577],[.238,.403],[.113,.355],[.154,.251],[.006,.195]],bed[2]);
  plaster('x',[[-1.247,.288],[-.98,.444],[-.866,.417],[-.766,.614],[-.869,.849],
    [-.823,.977],[-1.106,1.087],[-1.079,.942],[-1.202,.76],[-1.184,.665]],rock[3]);
  plaster('z',[[-.687,.036],[.358,.036],[.285,.155],[.3,.258],[.166,.322],
    [.062,.56],[-.089,.502],[-.106,.472],[-.286,.592],[-.45,.837],[-.412,.944],
    [-.551,1.091],[-.601,.83],[-.565,.591],[-.685,.419],[-.593,.366]],bed[2]);

  // Spalls around the impact and close-up loose fragments with earthen edges.
  function scatter(x,z,size,floor){
    const p=polygon(x,z,size,size*R(.49,.96),Math.floor(R(4,7)));
    if(floor && !p.every(q=>inside(q,floor.plan)))return;
    const datum=floor?floor.h:()=>0;
    const support=([u,v])=>datum(u,v)+(floor?
      (bonded.find(t=>t.h===datum && inside([u,v],t.top))?.height||0):0);
    if(rand()<.51){
      const a=R(-.14,.14),b=R(-.12,.12);
      const h=(u,v)=>datum(u,v)+a*(u-x)+b*(v-z);
      const shift=Math.max(...[...p,[x,z]].map(q=>support(q)-h(...q)))+.002;
      ceramic(p,(u,v)=>h(u,v)+shift,choice([tile[1],tile[2],teal[0],tile[0],teal[3]]),R(.021,.036));
    }else{
      const offset=Math.max(...[...scale(p,.79),[x,z]].map(q=>support(q)-datum(...q)));
      pebbleBlock(p,(u,v)=>datum(u,v)+offset,size*R(.44,.94),rock);
    }
  }
  for(const [x,z,r,floor] of [
    [-1.57,-1.34,.33,upper],[-.52,.155,.235,upper],[.44,-.28,.21,upper],
    [1.474,-.752,.23,upper],[-.622,1.177,.33,fallen],[1.57,.33,.23,fallen],
    [-1.51,1.931,.254],[-.539,2.021,.282],[1.55,1.832,.22],[2.138,.99,.248],
    [2.115,-.55,.28],[-1.69,-1.819,.271],[-2.084,.423,.28]
  ]){
    for(let k=0;k<7;k++){
      const a=k*2.39, d=k===0?0:R(.54,1.03)*r;
      const u=x+d*Math.cos(a), v=z+d*Math.sin(a);
      if(!floor && inside([u,v],fallen.plan))continue;
      scatter(u,v,k===0?r*.5:R(.025,.081),floor);
    }
  }

  for(const [mat,{positions,uv}] of layers){
    if(!positions.length)continue;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  const bounds=new T.Box3().setFromObject(group,true);
  const mid=bounds.getCenter(V());
  for(const mesh of group.children)mesh.geometry.translate(-mid.x,-bounds.min.y,-mid.z);
  return group;
}
