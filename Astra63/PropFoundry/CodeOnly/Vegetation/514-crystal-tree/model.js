import * as THREE from 'three';

// 결정화된 나무. Root collar at the origin. Prismatic growth follows
// the terminal buds, with smaller mineral blooms at the exposed roots.
export const view=[.38,.295,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='결정화된 나무';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const up=V(0,1,0),front=V(0,0,1),right=V(1,0,0);
  const {sin,cos,pow,max,min,PI,abs,sqrt}=Math,tau=2*PI;
  let seed=77422;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const clamp=v=>max(0,min(1,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const blend=(a,b,f)=>new THREE.Color(a).lerp(new THREE.Color(b),clamp(f));
  const lit=(c,f)=>new THREE.Color(c).multiplyScalar(f);
  const batches=[];
  function batch(name,metalness,roughness,options={}) {
    const b={positions:[],colors:[],uv:[],wind:[],faces:[],
      mat:new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true,...options})};
    batches.push(b);
    return b;
  }
  const bark=batch('Petrified heartwood • deep indigo and mulberry',.21,.61);
  const grain=batch('Spiral grain • blue-black exposed fibres',.16,.69,{side:THREE.DoubleSide});
  const seam=batch('Weathered copper-gold mineral seams',.53,.34,{side:THREE.DoubleSide});
  const gem=batch('Prismatic buds • lagoon quartz',.26,.24,{flatShading:true,emissive:0x042532,emissiveIntensity:.31});
  const light=batch('Internal glints • luminous crystal fractures',.21,.22,
    {emissive:0x4dafa8,emissiveIntensity:.37,side:THREE.DoubleSide});
  const leaf=batch('Vitreous leaves • violet and blue-green lamina',.15,.36,{flatShading:true,side:THREE.DoubleSide});
  function point(b,p,c,w,u=0,v=0) {
    const tint=new THREE.Color(c);
    b.positions.push(p.x,p.y,p.z);
    b.colors.push(tint.r,tint.g,tint.b);
    b.wind.push(clamp(w));
    b.uv.push(u,v);
    return b.wind.length-1;
  }
  function quad(b,a,c,d,e) {b.faces.push(a,c,d,a,d,e);}
  const sample=(list,t)=>{
    const k=clamp(t)*(list.length-1),i=min(list.length-2,Math.floor(k));
    return mix(list[i],list[i+1],k-i);
  };

  // The irregular, twisting flutes of the wood are also the guides
  // for the narrow mineral veins. Every fork inherits its parent weight.
  function limb(data,steps,n,w0,w1,style=0) {
    const spline=new THREE.CatmullRomCurve3(data.map(row=>V(...row)));
    const radii=data.map(row=>row[3]),start=range(-.25,.25);
    const at=t=>spline.getPoint(clamp(t));
    const weight=t=>mix(w0,w1,pow(clamp(t),1.37));
    let T=front;
    const slices=[];
    for(let j=0;j<=steps;j++) {
      const t=j/steps,p=at(t),dir=spline.getTangent(t);
      T=T.clone().addScaledVector(dir,-T.dot(dir)).normalize();
      const B=T.clone().cross(dir).normalize(),r=sample(radii,t),row=[];
      for(let k=0;k<n;k++) {
        const a=tau*k/n+start+t*(style===1?1.68:.65)+.096*sin(7*t+k*2.1);
        const normal=T.clone().multiplyScalar(cos(a)).addScaledVector(B,sin(a));
        const f=1+.108*cos(k*2.9+t*3)+.047*sin(4*a+8*t);
        const q=p.clone().addScaledVector(normal,r*f);
        if(style===2||style===1) q.y=max(0,q.y);
        const dusk=blend(0x322747,0x734353,.49+.46*sin(a+1.19));
        const sky=blend(0x51437a,0x356783,.5+.5*sin(a*2-2*t));
        const change=style===2?.13:clamp(.12+.44*t+.22*sin(t*5.5+k*2.41)+.23*min(1,w1*3));
        const c=blend(dusk,sky,change);
        const tint=lit(c,(.85+.23*sin(2.81*k+2*t)+.13*cos(t*12+.6*k))*(.66+.34*clamp(q.y/.43)));
        row.push({p:q,N:normal,i:point(bark,q,tint,weight(t),t,k/n)});
      }
      if(j) for(let k=0;k<n;k++) {
        const l=(k+1)%n;
        quad(bark,slices[j-1][k].i,row[k].i,row[l].i,slices[j-1][l].i);
      }
      slices.push(row);
    }
    for(const end of [0,steps]) {
      const i=point(bark,at(end/steps),0x382439,weight(end/steps));
      for(let k=0;k<n;k++) {
        const a=slices[end][k].i,c=slices[end][(k+1)%n].i;
        if(end) bark.faces.push(i,c,a);
        else bark.faces.push(i,a,c);
      }
    }
    function vein(k,first,last,width,metal,offset=0,drift=0,wood=false) {
      let prev;
      const b=wood?grain:metal?seam:light;
      for(let i=first;i<=last;i++) {
        const t=(i-first)/(last-first),s=i/steps;
        const A=slices[i][k],B=slices[i][(k+1)%n];
        const loc=.014+offset+drift*t;
        const f=.006+pow(max(0,sin(t*PI)),.72)*width*(.71+.29*cos(i*2.23));
        const c=wood?blend(0x2d1e40,0x4a3d5d,.47+.42*sin(5*s+k)):
          metal?blend(0x9c533f,0xffce73,.55+.45*cos(i*1.34+k)):blend(0x127a8d,0x78ffef,t);
        const pair=[loc,loc+f].map((v,j)=>{
          const p=A.p.clone().lerp(B.p,v).addScaledVector(A.N.clone().lerp(B.N,v),wood?.0039:.0048);
          if(style===2||style===1) p.y=max(0,p.y);
          return point(b,p,lit(c,wood?(j?.72:1.14):(j?.66:1)),weight(s),t,j);
        });
        if(prev) quad(b,prev[0],pair[0],pair[1],prev[1]);
        prev=pair;
      }
    }
    if(style===1) {
      for(let k=0;k<n;k++) {
        const first=k%4;
        vein(k,first,steps-2-(k%6),.235,k%3!==2);
        vein(k,first,11+k%8,.239,false,.35,.187,true);
        if(k%2===0) vein(k,3+k%4,9+k%4,.113,true,.059,.615);
        else vein(k,8+k%4,15+k%4,.107,false,.612,-.532);
        vein(k,14,steps-1,.144,false,.78,-.41,true);
      }
    } else if(style!==3) {
      for(let k=0;k<n;k+=3) {
        vein(k,0,steps-1,.161,k%2===0||style===2);
        vein(k,k%3,steps-2,.194,false,.351,.158,true);
      }
    }
    return {at,weight};
  }

  const palette=[
    [0x292757,0x2a5892,0x098eac,0x44e8dc,0xd3fff1],
    [0x372653,0x423e91,0x4769c9,0x8cb9fc,0xe0fff8],
    [0x49234e,0x773782,0x9857c5,0xe998ef,0xffefda],
    [0x18394b,0x107486,0x1abca1,0x8af8c7,0xf4ffdb]
  ];
  // An offset apex, broken shoulder and bright internal plane distinguish
  // each bud. Refraction is painted into individual triangular facets.
  function crystal(base,axis,r,scheme,w0,w1,n=5,glint=false) {
    const colors=palette[scheme],dir=axis.clone().normalize();
    const A=(abs(dir.z)>.85?right:front).clone().cross(dir).normalize();
    const B=dir.clone().cross(A);
    const phase=range(0,tau),cut=range(.585,.795);
    const peak=base.clone().add(axis).addScaledVector(A,range(-.38,.38)*r);
    const rings=[[],[],[]];
    for(let k=0;k<n;k++) {
      const angle=k/n*tau+phase;
      const N=A.clone().multiplyScalar(cos(angle)).addScaledVector(B,.85*sin(angle));
      const sc=range(.91,1.09);
      for(const [j,t,f] of [[0,0,.47],[1,.224,.99],[2,cut+.113*cos(angle+.7),.81]]) {
        const p=base.clone().addScaledVector(axis,t).addScaledVector(N,r*sc*f);
        rings[j].push({p,t});
      }
    }
    const add=(p,c,t,u)=>point(gem,p,c,mix(w0,w1,t),u,t);
    const baseIds=[];
    for(let k=0;k<n;k++) {
      const j=(k+1)%n,near=rings[0][k],far=rings[0][j];
      const m=rings[1][k],l=rings[1][j],a=rings[2][k],b=rings[2][j];
      const s=.82+.27*cos(k*2.2+phase);
      const dark=lit(colors[0],s),low=blend(colors[1],colors[2],.18+.18*cos(3*k));
      const hi=lit(blend(colors[2],colors[3],.74+.24*sin(k*2.45)),s);
      const u=add(near.p,dark,0,0),v=add(far.p,dark,0,1);
      baseIds.push(u);
      const x=add(m.p,lit(low,s*.77),m.t,0),y=add(l.p,lit(low,s*1.4),l.t,1);
      quad(gem,u,v,y,x);
      const h=add(a.p,lit(hi,1.11),a.t,0),g=add(b.p,hi,b.t,1);
      gem.faces.push(x,y,g,x,g,h);
      const cap=blend(colors[3],colors[4],.12+.28*cos(k*2.8+phase));
      gem.faces.push(add(a.p,lit(cap,.77),a.t,0),add(b.p,cap,b.t,1),add(peak,colors[4],1,.5));
      if(glint && k%2===0) {
        const normal=l.p.clone().sub(m.p).cross(a.p.clone().sub(m.p)).normalize();
        const glow=(p,t,u)=>point(light,p.clone().addScaledVector(normal,.0009),
          blend(colors[3],colors[4],u),mix(w0,w1,t),u,t);
        const anchor=a.p.clone().lerp(b.p,.033);
        light.faces.push(glow(anchor,a.t,1),glow(a.p.clone().lerp(b.p,.136),a.t,.72),
          glow(a.p.clone().lerp(m.p,.87),mix(a.t,m.t,.87),.1));
      }
    }
    for(let i=1;i<n-1;i++) gem.faces.push(baseIds[0],baseIds[i+1],baseIds[i]);
  }

  function blade(p,axis,r,scheme,w) {
    const col=palette[scheme],dir=axis.clone().normalize();
    const N=dir.clone().cross(abs(dir.y)>.86?right:up).normalize();
    const Q=N.clone().cross(dir).normalize();
    const flex=t=>mix(w,.94,t);
    const a=point(leaf,p,col[0],w,.5,0);
    let previous;
    for(const [t,width,bend] of [[.24,.696,.56],[.47,1,.735],[.74,.58,.457]]) {
      const mid=p.clone().addScaledVector(axis,t).addScaledVector(Q,bend*r);
      const row=[-1,0,1].map((side,j)=>{
        const q=mid.clone().addScaledVector(N,r*(side*width+.22*sin(t*PI)));
        q.addScaledVector(Q,r*width*(side===0?.395:side*(t-.44)));
        const tint=j===1?blend(col[1],col[3],t+.061):blend(col[0],col[j===0?2:1],t*1.4);
        return point(leaf,q,tint,flex(t),j*.5,t);
      });
      if(previous) {
        quad(leaf,previous[0],row[0],row[1],previous[1]);
        quad(leaf,previous[1],row[1],row[2],previous[2]);
      } else leaf.faces.push(a,row[0],row[1],a,row[1],row[2]);
      previous=row;
    }
    const e=point(leaf,p.clone().add(axis).addScaledVector(Q,-.26*r),col[3],1,.5,1);
    leaf.faces.push(previous[1],previous[0],e,previous[2],previous[1],e);
  }
  function bloom(limb,t,size,tilt,scheme,amount=6) {
    const base=limb.at(t),weight=limb.weight(t);
    const dir=V(...tilt).normalize();
    const A=dir.clone().cross(front).normalize();
    const B=dir.clone().cross(A);
    const phase=range(0,tau);
    crystal(base,dir.clone().multiplyScalar(size),size*.189,scheme,weight,weight+.223,6,true);
    for(let j=0;j<amount;j++) {
      const a=tau*j/amount+phase;
      const N=A.clone().multiplyScalar(cos(a)).addScaledVector(B,sin(a));
      const growth=dir.clone().multiplyScalar(range(.26,.71)).addScaledVector(N,range(.3,.66));
      const bend=growth.normalize().multiplyScalar(size*range(.51,.91));
      const tip=j===1&&scheme===1?2:j===0&&scheme===0?3:j%3===2?1:scheme;
      crystal(base,bend,size*range(.105,.151),tip,weight,weight+.24,5,size>.6&&j%2===0);
      const spray=N.clone().multiplyScalar(.78).addScaledVector(dir,.22);
      spray.y-=.3;
      blade(base,spray.normalize().multiplyScalar(size*range(.48,.87)),size*.115,tip,weight);
    }
  }
  const main=limb([[0,0,0,.435],[-.114,.38,.035,.344],[-.218,.815,.078,.259],
    [-.119,1.241,.045,.229],[.165,1.67,-.068,.223],[.434,2.117,-.08,.188],
    [.436,2.58,.016,.157],[.218,3.062,.086,.129],[-.122,3.473,.095,.098],
    [-.168,3.88,.047,.062],[.015,4.2,-.058,.037]],27,13,0,.138,1);
  const forks=[];
  function fork(parent,t,knots,r,weight,twig=false) {
    const p=parent.at(t);
    const o=limb([[...p.toArray(),r],...knots],twig?5:9,twig?5:7,parent.weight(t),weight,twig?3:0);
    forks.push(o);
    return o;
  }
  // Fan-shaped branching with the lowest bough reaching out to the west.
  const left=fork(main,.328,[[-.56,1.76,.14,.14],[-1.11,1.939,.17,.116],
    [-1.543,2.23,.114,.075],[-1.873,2.405,.215,.042]],.179,.25);
  const lower=fork(left,.55,[[-1.55,1.986,.396,.054],[-1.95,2.079,.563,.024]],.075,.32,true);
  const inner=fork(left,.43,[[-.872,2.245,-.038,.084],[-1.017,2.535,-.11,.045],[-.991,2.85,-.038,.03]],.099,.27);
  const outer=fork(main,.494,[[.846,2.347,-.124,.139],[1.348,2.445,-.093,.093],
    [1.736,2.805,.031,.071],[1.934,3.104,-.154,.032]],.156,.24);
  const high=fork(outer,.47,[[1.344,2.939,-.366,.053],[1.172,3.34,-.28,.028]],.091,.313,true);
  const east=fork(outer,.67,[[1.958,2.664,.23,.052],[2.235,2.86,.307,.024]],.07,.335,true);
  const fore=fork(main,.42,[[.579,1.878,.47,.096],[1.031,1.868,.78,.065],[1.404,2.048,.936,.034]],.121,.265);
  const crown=fork(main,.755,[[-.485,3.437,-.077,.082],[-.837,3.598,-.227,.06],[-1.249,3.671,-.17,.02]],.108,.319);
  const tip=fork(crown,.62,[[-.763,3.904,-.417,.033],[-.847,4.079,-.453,.023]],.051,.36,true);
  const stem=fork(main,.687,[[.53,3.448,.415,.092],[.691,3.758,.507,.047],[.941,4.021,.558,.027]],.105,.278);
  const back=fork(main,.413,[[-.099,2.032,-.56,.132],[-.308,2.245,-1.14,.083],[-.641,2.541,-1.51,.045]],.154,.263);
  const far=fork(main,.604,[[.66,2.918,-.59,.106],[.61,3.224,-1.08,.074],[.366,3.489,-1.332,.031]],.122,.275);
  const close=fork(main,.595,[[.275,2.899,.578,.065],[.041,3.12,.891,.032]],.096,.287,true);
  for(const [arm,t,size,direction,scheme,count] of [
    [main,1,.86,[.21,1,.047],0,7],[main,.915,.62,[-.88,.94,.47],1,5],
    [left,1,.678,[-.704,.68,.119],0,6],[left,.8,.641,[-.11,1,-.035],1,5],
    [lower,1,.475,[-.91,.41,.271],1,4],[inner,1,.591,[.11,1,.094],0,5],
    [inner,.68,.512,[-.72,.63,.061],0,4],[outer,1,.756,[.28,1,0],0,7],
    [outer,.837,.555,[.621,.81,.613],3,5],[high,1,.591,[-.18,1,.102],1,5],
    [east,1,.491,[.79,.35,-.119],1,4],[fore,1,.674,[.57,.86,.31],0,6],
    [fore,.694,.425,[.016,.81,.45],2,4],[crown,1,.599,[-.718,.679,.205],0,6],
    [crown,.546,.486,[-.7,.17,.195],1,4],[tip,1,.632,[-.252,1,.02],3,4],
    [stem,1,.622,[.588,1,.038],0,6],[stem,.68,.475,[.04,.69,.721],1,4],
    [back,1,.727,[-.516,.883,-.315],0,6],[back,.71,.516,[.435,.647,-.831],1,4],
    [far,1,.661,[.224,.74,-.782],1,5],[far,.65,.53,[.568,.453,-.451],0,4],
    [close,1,.532,[-.413,.561,.514],0,5]
  ]) bloom(arm,t,size,direction,scheme,count);

  // A few paired leaves break up the long exposed runs of wood.
  for(const arm of forks) {
    for(let i=0;i<3;i++) {
      const t=.385+.147*i,p=arm.at(t),dx=i%2?1:-1;
      const size=range(.243,.418);
      for(const j of [-1,1]) {
        const d=V(.56*dx,range(-.91,.13),.54*j).normalize().multiplyScalar(size);
        blade(p,d,.064,i%2?1:0,arm.weight(t));
      }
    }
  }
  // The heart of the growth erupts directly through the split bark.
  const heart=V(-.155,.51,.252);
  crystal(heart,V(.234,.897,.13),.168,0,.006,.081,6,true);
  crystal(heart,V(-.304,.564,.172),.115,1,.007,.09,5,true);
  crystal(heart,V(.322,.446,.172),.092,3,.007,.083,5,true);
  for(let k=0;k<8;k++) {
    const a=tau*k/8+range(-.131,.12),len=range(.89,1.287);
    const P=(d,y,r,q=0)=>[d*len*cos(a+q),y,d*len*sin(a+q),r];
    const foot=limb([P(.039,.524,.218),P(.271,.318,.198,.072),
      P(.466,.155,.159,-.021),P(.719,.089,.087,-.105),P(1,.012,.014,.036)],7,7,0,0,2);
    if(k%2===0) {
      const t=range(.41,.61),p=foot.at(t);
      for(let j=0;j<4;j++) {
        const b=a+j*1.47;
        crystal(p,V(.172*cos(b),range(.242,.545),.172*sin(b)),range(.056,.093),[1,0,2,1][j],0,.021,5,j===0);
      }
    }
  }
  for(const b of batches) {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(b.colors,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geometry.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.wind,1));
    geometry.setIndex(b.faces);
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,b.mat);
    mesh.name=b.mat.name;
    root.add(mesh);
  }
  return root;
}
