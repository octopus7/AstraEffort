import * as THREE from 'three';

// 신전 주춧돌. 1.58 m square footing. A Ø0.75 m column seats on y = 0.764.
// Square central dowel socket is 164 mm wide. The floor pivot is under its centre.
export const view = [.57, .62, 1];

export function createProp(){
  const base = new THREE.Group();
  base.name='신전 주춧돌';
  const V=(...p)=>new THREE.Vector3(...p);
  const {PI,cos,sin,abs,max,min}=Math, tau=PI*2;
  const C=(c,v=1)=>new THREE.Color(c).multiplyScalar(v);
  const tint=(c,k)=>c.clone().multiplyScalar(k);
  const batches=[];
  function layer(name,roughness){
    const b={p:[],n:[],c:[],uv:[],mat:new THREE.MeshStandardMaterial({name,roughness,vertexColors:true})};
    batches.push(b);return b;
  }
  const masonry=layer('Weathered honey marble',.85);
  const relief=layer('Honed limestone carving',.71);
  const cuts=layer('Dark stone fissures',.97);
  const moss=layer('Oxidised lichen and velvet moss',1);
  const stone=C(0xb7ae97),light=C(0xccbea4),cream=C(0xd4c9b1),umber=C(0x7a7060),deep=C(0x594f44);
  function triangle(B,a,b,c,ca,cb=ca,cc=ca,face){
    const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if(normal.lengthSq()<.01)return;
    if(face&&normal.dot(face)<0){[b,c]=[c,b];[cb,cc]=[cc,cb];normal.negate()}
    const d=abs(normal.y)>.68?1:abs(normal.x)>.71?0:2;
    for(const v of [a,b,c]){
      B.p.push(v.x,v.y,v.z);B.n.push(normal.x,normal.y,normal.z);
      B.uv.push(d===0?v.z:v.x,d===1?v.z:v.y);
    }
    for(const k of [ca,cb,cc])B.c.push(k.r,k.g,k.b);
  }
  function band(B,P,Q,c1,c2=c1,loop=true,face){
    P.forEach((p,i)=>{
      const j=(i+1)%P.length;
      if(!j&&!loop)return;
      const a=Array.isArray(c1)?c1[i]:c1,b=Array.isArray(c1)?c1[j]:c1;
      const d=Array.isArray(c2)?c2[i]:c2,e=Array.isArray(c2)?c2[j]:c2;
      triangle(B,p,P[j],Q[j],a,b,e,face);
      triangle(B,p,Q[j],Q[i],a,e,d,face);
    });
  }
  const ring=(count,fn)=>Array.from({length:count},(_,i)=>fn(i*tau/count,i));
  const turn=(side,x,y,z)=>[V(x,y,z),V(z,y,-x),V(-x,y,-z),V(-z,y,x)][side%4];
  const upward=V(0,1,0);
  function seal(B,P,c,up){
    const m=V(0,P[0].y,0);
    for(let i=0;i<P.length;i++)triangle(B,m,P[i],P[(i+1)%P.length],c,c,c,V(0,up?1:-1,0));
  }
  let seed=209243;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  // The edges recede at a few old knocks. Four unequal chamfers keep the
  // corners broad and flat, so the foundation also reads from a distance.
  const values=[-1,-.94,-.83,-.78,-.72,-.61,-.53,-.24,.09,.24,.35,.41,.53,.64,.72,.78,.9,.96,1];
  const dents=[[.72,.144,.039],[-.78,.088,.025],[.31,.195,.025],[-.6,.146,.038]];
  function tier(profile,chamfers,aged,cover=true){
    let last,lc;
    for(const [y,w,col] of profile){
      let P=[],D=[];
      for(let s=0;s<4;s++) {
        const [loc,size,depth]=dents[s],h=chamfers[s],h2=chamfers[(s+1)%4];
        for(const u of values){
          const hit=max(0,1-abs(u-loc)/size)*depth;
          const chip=hit*aged*(y>.115?1:.28);
          const x=u*(w-(u<0?h:h2));
          const p=turn(s,x,y-(y===0?0:.43*chip),w-chip);
          P.push(p);
          const damp=1-.36*max(0,1-y/.13)*(.58+.42*cos(9*u+s*3));
          const age=.5+.5*sin(6.1*p.x+1.2)*cos(7.5*p.z-2.4);
          const patina=y<.14?.63:y>.377?.28:.032;
          D.push(tint(col,damp*(.982+.04*rand())*(1-2*hit)).lerp(C(0x696d48),patina*age));
        }
      }
      if(last)band(masonry,last,P,lc,D);else if(cover)seal(masonry,P,col,false);
      last=P;lc=D;
    }
    if(cover)seal(masonry,last,profile[profile.length-1][2],true);
  }
  tier([
    [0,.755,C(0x817969)],[.034,.79,C(0x999484)],[.116,.79,stone],
    [.139,.774,light],[.159,.74,light],[.166,.709,umber]
  ],[.078,.124,.064,.095],1);
  tier([ [.151,.721,umber],[.164,.738,stone],[.18,.738,light],[.191,.724,cream],
    [.192,.697,umber],[.201,.687,C(0x807765)],[.317,.687,C(0x7d7564)],[.327,.694,umber],
    [.338,.726,stone],[.35,.747,light],[.374,.749,light],[.391,.733,cream],[.399,.712,light]
  ],[.062,.115,.071,.101],0);
  // Low relief running key, swept over square turns with mitred corners.
  // It ends at a chamfer on each face to leave room for the mason's joint.
  for(let s=0;s<4;s++) {
    const coords=[[-.586,.213]];
    for(let i=0;i<8;i++){
      const x=-.586+.1465*i;
      for(const [u,v] of [[3,0],[3,2],[2,2],[2,1],[1,1],[1,3],[4,3],[4,0]]){
        coords.push([x+u*.036625,.213+v*.0307]);
      }
    }
    const out=turn(s,0,0,1),left=[],right=[],floorLeft=[],floorRight=[];
    const tangent=(a,b)=>new THREE.Vector2(b[0]-a[0],b[1]-a[1]).normalize();
    for(let i=0;i<coords.length;i++){
      const p=coords[i],a=tangent(coords[i-1]||p,p),b=tangent(p,coords[i+1]||p);
      const t=a.add(b);
      const width=.0075+.0011*sin(i*3.3+s);
      function at(d,h){return turn(s,p[0]-d*t.y,p[1]+d*t.x,h)}
      left.push(at(width,.697));right.push(at(-width,.697));
      floorLeft.push(at(.0105,.6865));floorRight.push(at(-.0105,.6865));
    }
    band(relief,right,left,stone,light,false,out);
    band(relief,left,floorLeft,light,stone,false);
    band(relief,floorRight,right,umber,stone,false);
    for(const i of [0,left.length-1]){
      triangle(relief,left[i],right[i],floorLeft[i],stone,stone,stone,turn(s,i?1:-1,0,0));
      triangle(relief,right[i],floorRight[i],floorLeft[i],stone,stone,stone,turn(s,i?1:-1,0,0));
    }
  }
  // The echinus is carved in the round. Raised central ribs taper out at
  // each petal tip, with a shaded undercut along the lower torus.
  const count=144;
  const fillets=[
    [.388,.622,umber],[.4,.66,umber],[.418,.673,stone],[.439,.673,light],[.451,.661,cream],
    [.453,.625,stone],[.467,.609,umber],[.48,.619,stone],[.499,.62,light],[.511,.602,cream],
    [.513,.579,umber],[.523,.566,C(0x89806b)],[.541,.556,stone],[.602,.509,light],[.651,.465,stone],
    [.655,.435,umber],[.666,.437,stone],[.672,.46,stone],[.685,.475,light],
    [.706,.48,light],[.719,.473,cream],[.726,.449,stone],[.73,.433,umber],[.748,.433,stone],
    [.762,.42,cream],[.764,.388,light],[.759,.375,stone],[.764,.364,C(0xb4a88e)],
    [.764,.221,C(0xaaa18d)],[.764,.104,C(0xafa28b),'square'],[.747,.082,umber,'square'],
    [.664,.082,deep,'square']
  ];
  function point(angle,index,lift=0){
    const [y,r,,mode]=fillets[index];
    const rattle=(.002*sin(7*angle+.5)+.0023*cos(12*angle-.1))*min(1,max(0,26-index));
    const flaw=max(0,1-abs(angle-.96)/.13)*max(0,1-abs(index-19)/3)*.021;
    const radius=mode?r/max(abs(sin(angle)),abs(cos(angle))):r+rattle-flaw;
    return V(sin(angle)*(radius+lift),y+lift,cos(angle)*(radius+lift));
  }
  let P,D;
  for(let i=0;i<fillets.length;i++){
    const Q=ring(count,t=>point(t,i));
    const G=ring(count,t=>tint(fillets[i][2],.94+.052*cos(t*5)+.043*sin(t*9+1.73)+.028*rand()).lerp(
      C(0x767149),Math.max(0,cos(4*t-2.93))**4*(i<6?.57:i<16?.29:.061)));
    if(P)band(masonry,P,Q,D,G);
    P=Q;D=G;
  }
  seal(masonry,P,C(0x463e33),true);
  const flutes=24;
  for(let i=0;i<flutes;i++){
    const a=(i+.5)*tau/flutes;
    const worn=i===3||i===9||i===18;
    let last,lc;
    for(const [y,r,half,raise,shade] of [[.52,.564,.021,.002,.55],[.535,.559,.081,.016,.8],
      [.552,.545,.118,.021,.97],[.591,.516,.123,.023,1.04],[.634,.476,.102,.017,1.01],[.65,.464,.065,.003,.87]]){
      const row=[],cols=[];
      for(const [s,lightness,height] of [[-1,.74,-.007],[-.82,.96,raise*.28],[-.38,1,raise*.58],[0,1.08,raise],[.38,.99,raise*.58],[.82,.94,raise*.28],[1,.75,-.007]]){
        const h=worn&&y===.552?height*.36:height;
        const rad=r+h,t=a+s*half;
        row.push(V(sin(t)*rad,y,cos(t)*rad));
        cols.push(tint(light,lightness*shade*(worn?.72:.9)));
      }
      if(last)band(relief,last,row,lc,cols,false);
      last=row;lc=cols;
    }
  }
  // Hairline splits on the seat run over the edge, following each fillet.
  function split(surface,pts,width,face){
    const section=k=>pts.map(([u,v],i)=>{
      const d=width*k*(.07+sin(PI*(i+.1)/pts.length)*(.75+.2*sin(i*3.75)));
      return surface(u+d,v);
    });
    band(cuts,section(-1),section(1),deep,C(0x82725f),false,face);
    band(cuts,section(1),section(1.45),cream,stone,false,face);
  }
  const splitTop=[[.91,29],[.78,28],[.64,27],[.632,26],[.609,25],[.617,24],[.598,23],[.591,22],[.597,21],[.61,20],[.598,19],[.624,18],[.633,17],[.615,16]];
  split((u,i)=>point(u,i,.0017),splitTop,.012,V(.43,.74,.85));
  split((x,z)=>V(x,.765,z),[[.151,.16],[.177,.161],[.201,.176],[.23,.173],[.262,.179]],.0028,upward);
  const surface=(x,z)=>V(x,.4,z);
  split(surface,[[-.68,.71],[-.635,.663],[-.576,.632],[-.559,.584],[-.528,.58],[-.498,.509],[-.439,.472]],.005,upward);
  split(surface,[[-.575,.632],[-.513,.635],[-.487,.617],[-.448,.628]],.003,upward);
  for(const [s,x] of [[0,.243],[1,-.22],[2,.49],[3,-.5]]){
    split((u,y)=>turn(s,u,y,.7907),[[x,.115],[x+.019,.091],[x+.017,.077],[x+.04,.063],[x+.029,.042],[x+.045,.034]],.004,turn(s,0,0,1));
  }
  // Small colonies growing out of the exposed ledge seams, kept clear of
  // the column seat and of the bottom plane.
  const patches=[[.551,.447,.087],[-.46,.545,.062],[.502,-.481,.084],[-.574,-.497,.051],[-.652,.285,.035]];
  function pad(x,y,z,r,h,c){
    const scale=.48+.5*rand(),a=rand()*tau;
    let q;
    const shape=ring(9,t=>[sin(t)*(.76+rand()*.37),cos(t)*scale*(.77+rand()*.38)]);
    for(const [offset,fac] of [[-.25,.91],[.24,1],[.78,.74]]){
      const p=shape.map(([u,v])=>V(x+r*fac*(cos(a)*u+sin(a)*v),y+offset*h,z+r*fac*(cos(a)*v-sin(a)*u)));
      if(q)band(moss,q,p,tint(c,.59+offset*.28),tint(c,.78+offset*.35));
      q=p;
    }
    for(let i=0;i<q.length;i++)triangle(moss,q[i],q[(i+1)%q.length],V(x,y+h,z),c,c,tint(c,1.17));
  }
  for(const [x,z,r] of patches) {
    for(let i=0;i<18;i++){
      const u=x+r*(rand()-.5)*2.1,v=z+r*(rand()-.5)*1.7;
      const size=r*(.14+.46*rand());
      if(Math.hypot(u,v)<.655||abs(u)+size>.71||abs(v)+size>.71)continue;
      pad(u,.399,v,size,size*.46,C([0x7e8c43,0x788043,0x86934c,0x606c3c][i%4]));
    }
  }
  for(const B of batches){
    if(B===masonry||B===relief){
      for(let i=0;i<B.c.length;i+=3){
        B.c[i]*=.61; B.c[i+1]*=.636; B.c[i+2]*=.705;
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [key,array,n] of [['position',B.p,3],['normal',B.n,3],['uv',B.uv,2],['color',B.c,3]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(array,n));
    const mesh=new THREE.Mesh(g,B.mat);
    mesh.name=B.mat.name;base.add(mesh);
  }
  return base;
}
