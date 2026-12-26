import * as THREE from 'three';

// 목교 바닥 — repeat at 4 m intervals along X. Footprint 4 x 4 m.
// The walking surface is at Y=0, with a clear path from Z=-1.5 to +1.5.
// The two 50 cm shoulders include the flush straps and the outer stringers.
export const view=[.66,.91,1];

function grainTexture(){
  // Eight hewn faces and a ninth end-grain tile. The grain forks around
  // elongated knots and disappears intermittently on the raised fibres.
  const W=768,S=72,H=9*S, data=new Uint8Array(W*H*4);
  const {sin,cos,pow,exp,sqrt,abs,min,max}=Math;
  for(let j=0;j<H;j++){
    const slot=Math.floor(j/S), v=(j%S+.5)/S;
    const q=slot*7.34;
    for(let i=0;i<W;i++){
      const u=(i+.5)/W;
      let shade;
      if(slot===8){
        const x=(u-.36)*1.27,y=v-.24;
        const r=sqrt(x*x+y*y)+.006*sin(14*u+9*v)+.009*cos(17*v-8*u);
        shade=.79+.052*sin(47*r)-.18*pow(.5+.5*sin(103*r+.65*sin(41*r)),6);
      }else{
        const dx=(u-.22-.09*sin(q+2))*5.4, dy=v-.48-.23*sin(q*.41);
        const ax=(u-.72-.13*cos(q+1))*6.6, ay=v-.52-.27*cos(q);
        const d=dx*dx+dy*dy,a=ax*ax+ay*ay;
        const line=v+.016*sin(9*u+q)+.007*cos(24*u+4*v+q)+.002*sin(83*u+q)
          -.013*dy/(d+.017)-.007*ay/(a+.011);
        const g=line*50+q+1.4*sin(14*line+q)+.44*cos(u*8+v*11+q);
        const grain=.5+.5*sin(g);
        const cut=.5+.5*cos(4.7*g+.4*cos(40*u+q));
        const fade=.52+.28*cos(11*u+16*v)+.20*cos(31*u+q);
        shade=.815+.070*sin(14*line+q)+.047*cos(27*line+u*7)
          -.235*pow(grain,8)*fade+.104*pow(.5+.5*sin(g+1.36),6)
          -.070*pow(cut,7)*(.5+.5*sin(16*u-v*9+q));
        const r=sqrt(min(d,a*1.37));
        if(r<.212) shade-=.41*exp(-r*r*118)+.36*pow(.5+.5*sin(r*143),4)*(1-r/.212);
        shade*=1-.29*exp(-min(v,1-v)*18);
        shade+=.009*sin((u*21+v*2321)+.9*sin(v*192+u*7))+.007*cos(u*431+v*1311);
      }
      const k=4*(i+j*W);
      data[k]=data[k+1]=data[k+2]=Math.round(min(1,max(.22,shade))*255);
      data[k+3]=255;
    }
  }
  const map=new THREE.DataTexture(data,W,H);
  map.name='Saw marks, grain and knots • oak';
  map.generateMipmaps=true; map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter; map.anisotropy=4; map.needsUpdate=true;
  return map;
}

export function createProp(){
  const deck=new THREE.Group();
  deck.name='목교 바닥';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const {sin,cos,PI,abs,min,max}=Math;
  const move=(p,d,k)=>p.clone().addScaledVector(d,k);
  const sub=(p,q)=>p.clone().sub(q);
  const col=(v,k=1)=>(v.isColor?v.clone():new THREE.Color(v)).multiplyScalar(k);
  const tint=(a,b,f)=>col(a).lerp(col(b),f);
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  let seed=9307297;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const batches=[];
  function material(name,metalness,roughness,map=null){
    const b={mat:new THREE.MeshStandardMaterial({name,metalness,roughness,map,vertexColors:true}),
      p:[],n:[],uv:[],c:[]};
    batches.push(b);return b;
  }
  const oak=material('Seasoned oak • silvered walking surface',0,.81,grainTexture());
  const seams=material('End checks, chips and nail recesses',0,.86);
  const metal=material('Hammered iron • cool blued faces',.59,.44);
  const rivet=material('Oxidised coach bolts and nail heads',.56,.47);
  function tri(b,a,d,e,c,hint,uv){
    const n=sub(d,a).cross(sub(e,a));
    if(n.lengthSq()<1e-18) return;
    n.normalize();
    const flip=n.dot(hint)<0;
    if(flip) n.negate();
    const pts=[a,d,e];
    for(const i of flip?[0,2,1]:[0,1,2]){
      const p=pts[i],h=Array.isArray(c)?c[i]:c,t=h.isColor?h:col(h);
      b.p.push(p.x,p.y,p.z);b.n.push(n.x,n.y,n.z);b.c.push(t.r,t.g,t.b);
      if(uv) b.uv.push(...uv[i]);
      else b.uv.push(p.x+p.z,p.y+p.z);
    }
  }
  function quad(b,a,d,e,f,c,n,uv){
    tri(b,a,d,e,Array.isArray(c)?[c[0],c[1],c[2]]:c,n,uv?[uv[0],uv[1],uv[2]]:null);
    tri(b,a,e,f,Array.isArray(c)?[c[0],c[2],c[3]]:c,n,uv?[uv[0],uv[2],uv[3]]:null);
  }
  const tex=(u,v,slot)=>[.002+.996*u,(slot+.028+.944*v)/9];

  // Cross sections run from the inner edge of the top chamfer clockwise.
  // Only the edges wander. The centre of every tread is flat.
  function timber(pos,axis,length,width,height,paint,slot,mode='joist'){
    const side=axis===X?Z:X;
    const point=(u,v,h)=>move(move(move(pos,axis,(u-.5)*length),side,v),Y,h);
    const board=mode==='tread', rim=mode==='edge';
    const ts=board?[0,.007,.076,.16,.32,.53,.68,.84,.933,.993,1]:[0,.006,.14,.33,.57,.82,.994,1];
    const bevel=board?.012:.016;
    const notch=board?2+Math.floor(rand()*(ts.length-4)):-2;
    const bitten=rand()<.5;
    const rows=ts.map((u,i)=>{
      const cut=i===0 || i===ts.length-1;
      const a=-width*.5+(board?.006*rand():0), b=width*.5-(board?.006*rand():0);
      let e1=bevel*(.74+.54*rand()),e2=bevel*(.74+.54*rand());
      if(i===notch) {if(bitten)e1+=.025;else e2+=.021;}
      const drop=cut?-.006:board && (i===2 || i===8)?-.0045:0;
      const profile=[[a+e1,drop],[b-e2,drop],[b,-e2*.81+drop],[b,-height+bevel],
        [b-bevel,-height],[a+bevel,-height],[a,-height+bevel],[a,-e1*.81+drop]];
      const pts=profile.map(([w,h])=>point(u,w,h));
      const centre=point(u,0,-height*.5);
      const wear=board?Math.exp(-Math.pow((u-.5)/.33,2)):0;
      const stain=board?.72+.24*wear+.082*sin(u*PI+slot):.87+.11*cos(15*u+slot);
      const hue=tint(paint,0xcebc98,wear*.32);
      const colors=[hue,col(hue,1.33),col(paint,.71),col(paint,.66),col(paint,.75),
        col(paint,.74),col(paint,.80),col(hue,1.25)].map((c,k)=>col(c,(k===0?stain:1)*(cut?.86:1)));
      return {pts,profile,colors,centre,u};
    });
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      for(let k=0;k<8;k++){
        const j=(k+1)%8;
        const norm=sub(a.pts[k],a.centre).add(sub(a.pts[j],a.centre));
        const c0=a.colors[k],c1=b.colors[k];
        const dark=(k===2 || k===6);
        let colors=[c0,c0,c1,c1];
        if(dark){
          const lo=rim ? .71 : .52;
          colors=k===2?[c0,col(c0,lo),col(c1,lo),c1]:[col(c0,lo),c0,c1,col(c1,lo)];
        }
        const tile=(slot+(k===0?0:k+3))%8;
        const uv=[tex(a.u,0,tile),tex(a.u,1,tile),tex(b.u,1,tile),tex(b.u,0,tile)];
        quad(oak,a.pts[k],a.pts[j],b.pts[j],b.pts[k],colors,norm,uv);
      }
    }
    for(const r of [rows[0],rows.at(-1)]){
      const n=axis.clone().multiplyScalar(r.u===0?-1:1);
      const uv=r.profile.map(([w,h])=>tex(.5+w/width,-h/height,8));
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        tri(oak,r.centre,r.pts[i],r.pts[j],col(paint,.87),n,[tex(.5,.5,8),uv[i],uv[j]]);
      }
    }
    if(board || rim){
      // A few long silver scratches and a tapered check at either cut end.
      function onFace(u,w,h){
        const i=ts.findIndex(t=>t>u);
        const a=rows[i-1].pts[0],b=rows[i].pts[0],t=(u-ts[i-1])/(ts[i]-ts[i-1]);
        return point(u,w,h+a.y*(1-t)+b.y*t-pos.y);
      }
      for(let j=0;j<(board?6:9);j++){
        const u=.04+.8*rand(),w=(rand()-.5)*width*.58,t=.029+rand()*.111;
        const h=.00012;
        const a=onFace(u,w,h), d=onFace(u+t*.36,w+.002,h), e=onFace(u+t,w-.003,h);
        const f=onFace(u+t*.36,w-.003-rand()*.005,h);
        quad(seams,a,d,e,f,col(paint,j%3===1?.48:1.16),Y);
      }
      for(const sign of [-1,1]){
        const w=(rand()-.5)*width*.59;
        const a=sign>0?.99:.01;
        const at=(v,k)=>onFace(a-sign*v,w+k,.00018);
        const t=.048+.123*rand();
        tri(seams,at(0,-.004),at(0,.007),at(t*.44,.002),0x513423,Y);
        tri(seams,at(t*.35,-.002),at(t*.4,.005),at(t,-.009),0x634132,Y);
      }
    }
  }
  function stud(p,n,r,h,small=false){
    const a=X,b=n.clone().cross(a), count=small?7:8, phase=rand()*PI;
    const circle=(radius,y)=>seq(count,i=>{
      const t=i*2*PI/count+phase;
      return move(move(move(p,n,y),a,radius*cos(t)),b,radius*sin(t));
    });
    const outer=circle(r*1.37,-.00025), ring=circle(r*1.23,h*.12),foot=circle(r,h*.15);
    const shoulder=circle(r,h*.66),cap=circle(r*.79,h);
    const base=small?0x533422:0x242b34;
    const c=small?col(0x685848,.82+.37*rand()):col(0xb57a48,.89+.2*rand());
    for(let i=0;i<count;i++){
      const j=(i+1)%count, side=sub(foot[i],p);
      quad(small?seams:metal,outer[i],outer[j],ring[j],ring[i],base,n);
      quad(small?seams:metal,ring[i],ring[j],foot[j],foot[i],small?0x382a22:0x4e5a66,n);
      quad(rivet,foot[i],foot[j],shoulder[j],shoulder[i],col(c,.72),side);
      quad(rivet,shoulder[i],shoulder[j],cap[j],cap[i],col(c,1.48),n);
      tri(rivet,cap[i],cap[j],move(p,n,h),c,n);
    }
  }

  // Stringers and through-bolted cross ties, seen from below or at a join.
  for(const z of [-1.29,-.44,.44,1.29])
    timber(V(0,-.120,z),X,4,.227,.249,0x75492e,Math.round(4+z*2));
  for(const x of [-1.56,0,1.56])
    timber(V(x,-.368,0),Z,3.912,.235,.144,0x774932,5);

  const oakColors=[0xb57647,0xab7852,0xc68a52,0x9b613d,0xc8935d,0xba8354,0xad7b50,0xad7046];
  const N=15, pitch=4/N;
  for(let i=0;i<N;i++){
    const x=(i-(N-1)/2)*pitch;
    const base=oakColors[(i*5)%8];
    timber(V(x,-.0002,0),Z,2.994,pitch-.014,.120,base,i%8,'tread');
    for(const s of [-1,1]){
      stud(V(x+(rand()-.5)*.028,-.004,1.29*s+(rand()-.5)*.024),Y,.025,.004,true);
    }
  }
  for(const s of [-1,1]){
    timber(V(0,-.035,1.598*s),X,4,.188,.335,0x9f613c,s===1?4:2,'edge');
    timber(V(0,-.035,1.83*s),X,4,.256,.335,0x935838,s===1?1:7,'edge');
    const normal=V(0,0,s);
    for(const x of [-1.56,0,1.56]){
      // Bent sheet strap over the shoulder, pinned into each cross tie.
      const path=[[1.503,-.052],[1.525,-.033],[1.55,-.016],[1.938,-.016],
        [1.963,-.026],[1.979,-.05],[1.979,-.455],[1.966,-.50],[1.936,-.525],
        [1.817,-.525],[1.795,-.507]];
      const across=[-.098,-.086,-.074,.074,.086,.098];
      const strips=path.map(([z,y],i)=>{
        const prev=path[max(i-1,0)],next=path[min(path.length-1,i+1)];
        const n=V(0,next[0]-prev[0],-(next[1]-prev[1])*s).normalize();
        return across.map((w,k)=>{
          const offset=[-.021,-.001,.002,.002,-.001,-.021][k];
          return move(V(x+w,y,z*s),n,offset);
        });
      });
      for(let i=1;i<path.length;i++){
        const lo=strips[i-1],hi=strips[i];
        const n=V(0,path[i][0]-path[i-1][0],(path[i-1][1]-path[i][1])*s).normalize();
        for(let k=0;k<across.length-1;k++){
          const norm=move(n,X,k===0?-1.7:k===4?1.7:0);
          const paint=[0x36404c,0x889097,0x495767,0x818a90,0x343f4a][k];
          quad(metal,lo[k],lo[k+1],hi[k+1],hi[k],col(paint,i===3||i===6?1:.87),norm);
        }
      }
      for(const z of [1.604,1.866]) stud(V(x,-.014,z*s),Y,.041,.014);
      for(const h of [-.13,-.423]) stud(V(x,h,1.981*s),normal,.039,.019);
    }
    for(const x of [-1.846,-.84,.84,1.846]){
      stud(V(x,-.035,1.60*s),Y,.026,.015,true);
      stud(V(x,-.035,1.862*s),Y,.026,.015,true);
    }
  }
  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [attribute,values,size] of [['position',b.p,3],['color',b.c,3],['normal',b.n,3],['uv',b.uv,2]])
      g.setAttribute(attribute,new THREE.Float32BufferAttribute(values,size));
    const obj=new THREE.Mesh(g,b.mat);
    obj.castShadow=obj.receiveShadow=true;
    obj.name=b.mat.name;
    deck.add(obj);
  }
  return deck;
}
