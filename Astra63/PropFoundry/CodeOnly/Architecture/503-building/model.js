import * as THREE from 'three';

// 생선 훈제 오두막 · standalone village smokehouse. 3.70 × 2.90 m
// timber enclosure, +Z door and hearth, y = 0 on the stone footing.
export const view = [.47,.27,1];

const v = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const X=v(1), Y=v(0,1), Z=v(0,0,1);
const TAU = Math.PI*2;
const shade = (hex, amount=1) => new THREE.Color(hex).multiplyScalar(amount);
function axes(up,normal=Z) {
  const y=up.clone().normalize();
  const x=v().crossVectors(y,Math.abs(y.dot(normal))>.997?Y:normal).normalize();
  return [x,y,x.clone().cross(y)];
}
function workshop(name) {
  const layers=[];
  function layer(name,roughness,metalness=0,map=null,extras={}) {
    const material=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true,...extras});
    const g={p:[],uv:[],c:[],idx:[],material};
    layers.push(g);
    return g;
  }
  function put(g,p,c,u=0,t=0){
    g.p.push(...p); g.c.push(c.r,c.g,c.b);g.uv.push(u,t);
    return g.p.length/3-1;
  }
  function face(g,points,outward,c,uv,tones){
    const s=g.p.length/3;
    points.forEach((p,i)=>put(g,p,tones?shade(c,tones[i]):c,...(uv?.[i]||[[0,0],[1,0],[1,1],[0,1]][i]||[.5,.5])));
    const normal=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]));
    const positive=normal.dot(outward)>0;
    for(let j=2;j<points.length;j++) {
      if(positive)g.idx.push(s,s+j-1,s+j); else g.idx.push(s,s+j,s+j-1);
    }
  }
  // A plane on each arris, with tiny cut corners to catch the light.
  function block(g,p,size,r,col,frame=[X,Y,Z]) {
    const half=size.map(n=>n*.5);
    const cut=Math.min(r,.94*Math.min(...half));
    const point=(sign,i)=> {
      const a=p.clone();
      frame.forEach((d,k)=>a.addScaledVector(d,sign[k]*(half[k]-(k===i?0:cut))));
      return a;
    };
    const normal=sign=>frame.reduce((a,d,k)=>a.addScaledVector(d,sign[k]),v());
    const grain=size.indexOf(Math.max(...size)), off=p.x*.81+p.y*1.37+p.z*.76;
    for(let i=0;i<3;i++){
      const j=(i+1)%3,k=(i+2)%3;
      for(const side of [-1,1]){
        const signs=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>{
          const s=[];s[i]=side;s[j]=a;s[k]=b;return s;
        });
        const points=signs.map(s=>point(s,i));
        const uv=signs.map(s=> {
          const u=k===grain?k:j,w=k===grain?j:k;
          return [off+s[u]*half[u]*.48,off+s[w]*half[w]*1.7];
        });
        const tones=points.map(pt=>1+(pt.y-p.y)*.16);
        face(g,points,frame[i].clone().multiplyScalar(side),shade(col,i===grain?.79:1),uv,tones);
      }
      if(!cut) continue;
      for(const a of [-1,1])for(const b of [-1,1]){
        const s=[];s[j]=a;s[k]=b;s[i]=1;
        const t=s.slice();t[i]=-1;
        const n=normal(s).add(normal(t));
        face(g,[point(s,j),point(t,j),point(t,k),point(s,k)],n,shade(col,1.11+.115*n.y),[[0,0],[.1,0],[.1,.04],[0,.04]]);
      }
    }
    if(cut)for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){
      const s=[i,j,k];
      face(g,s.map((_,a)=>point(s,a)),normal(s),shade(col,1.17));
    }
  }
  function beam(g,a,b,w,d,r,col,normal=Z){
    block(g,a.clone().lerp(b,.5),[w,a.distanceTo(b),d],r,col,axes(b.clone().sub(a),normal));
  }
  function bridge(g,a,b,n,reverse=false) {
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      if(reverse)g.idx.push(a+j,a+k,b+j,a+k,b+k,b+j);
      else g.idx.push(a+j,b+j,a+k,a+k,b+j,b+k);
    }
  }
  function turn(g,p,up,profile,n=12,cap=true,angle=0) {
    const [x,y,z]=axes(up);
    let prev;
    profile.forEach(([h,r,col,amount=1],i)=>{
      const center=p.clone().addScaledVector(y,h), s=g.p.length/3;
      for(let j=0;j<n;j++){
        const a=TAU*j/n+angle;
        const pt=center.clone().addScaledVector(x,Math.cos(a)*r).addScaledVector(z,Math.sin(a)*r);
        put(g,pt,shade(col,amount),j/n,h);
      }
      if(i)bridge(g,prev,s,n);
      if(cap&&(i===0||i===profile.length-1)){
        const m=put(g,center,shade(col,amount),.5,.5);
        for(let j=0;j<n;j++){
          const k=(j+1)%n;
          if(i===0)g.idx.push(m,s+j,s+k);else g.idx.push(m,s+k,s+j);
        }
      }
      prev=s;
    });
  }
  function finish() {
    const root=new THREE.Group();root.name=name;
    for(const b of layers){
      if(!b.idx.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [key,values,k] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(values,k));
      g.setIndex(b.idx);g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,b.material);
      mesh.name=b.material.name;
      root.add(mesh);
    }
    return root;
  }
  return {layer,put,face,block,beam,bridge,turn,finish};
}

// Compact, periodic grain shared by the plank faces.
function oakGrain(){
  const w=256,h=128,bytes=new Uint8Array(w*h*4);
  for(let i=0;i<w;i++) for(let j=0;j<h;j++){
    const u=TAU*i/w, t=TAU*j/h;
    const x=t+.08*Math.sin(u+t*2)+.04*Math.sin(2*u-t*3);
    const d=x*13+.57*Math.cos(3*x+u)+.73*Math.sin(5*x);
    const band=.64+.36*Math.sin(3*u+x*6);
    const val=231+10*Math.sin(x*5-u)+6*Math.cos(x*24)+band*(Math.cos(d)>.88?-34:Math.cos(d)>.55?13:-3);
    const k=4*(j*w+i);
    bytes[k]=Math.min(255,val+6);bytes[k+1]=Math.min(255,val);bytes[k+2]=Math.min(255,val-10);bytes[k+3]=255;
  }
  const map=new THREE.DataTexture(bytes,w,h);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

export function createProp() {
  const {layer,put,face,block,beam,bridge,turn,finish}=workshop('생선 훈제 오두막');
  const timber=layer('Smokehouse · seasoned cedar',.77,0,oakGrain());
  const roof=layer('Dipped coastal blue shingles',.81);
  const stone=layer('Hearth and footing · quarried sandstone',.9);
  const metal=layer('Soot-black wrought iron with copper fittings',.47,.65);
  const catchOfDay=layer('Brined fish · copper and silver skins',.4,.16);
  const ember=layer('Banked alder fire',.75,0,null,{emissive:0xd5360c,emissiveIntensity:.69});
  let state=503;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const pick=colors=>colors[Math.floor(rand()*colors.length)];
  const signs=[-1,1];
  const oak=0x97552e, brown=0x754022, dark=0x4a2c21, plank=0xbb7740, honey=0xe5a055;
  const coal=0x292833,steel=0x415057,silver=0x738889,brass=0xd89448;
  const boardColors=[0xaa6136,0xb96d3b,0xc07a43,0xcb8448,0xb66e41,0xb9774d];
  const green=[0x30706a,0x36746b,0x41877a,0x418071,0x39756a];
  const rockColors=[0x938274,0xbba584,0xbd9b78,0x9f8e80,0xb1997e,0x9d8570];
  const mortar=0x554644;
  const slates=[0x355b69,0x3e6c76,0x437380,0x385766,0x497883,0x3e646f,0x406776];
  const brick=[0x9b523b,0xa86849,0xb56540,0x854b38,0xb57b57];
  function pin(p,dir=Z,r=.029,col=brass){
    turn(metal,p,dir,[[-.008,r,steel],[.006,r,col],[.015,.67*r,col]],7,true,.23);
  }
  function ring(p,r,wire,col,normal=Z,n=16){
    const [x,y,z]=axes(normal);
    const s=metal.p.length/3;
    for(let i=0;i<n;i++){
      const a=i*TAU/n,dir=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(z,Math.sin(a));
      for(let j=0;j<6;j++){
        const b=TAU*j/6;
        put(metal,p.clone().addScaledVector(dir,r+wire*Math.cos(b)).addScaledVector(y,wire*Math.sin(b)),
          shade(col,.95+.1*Math.cos(a)),i/n,j/6);
      }
      if(i)bridge(metal,s+(i-1)*6,s+i*6,6,true);
    }
    bridge(metal,s+(n-1)*6,s,6,true);
  }
  // Squared plinths and courses. Edges of the individual blocks are
  // slightly irregular, with the joints staggered between courses.
  block(stone,v(0,.163,0),[3.735,.32,2.921],.026,mortar);
  for(const side of signs){
    for(const k of [0,1]){
      const y=.086+.166*k;
      const cuts=k?[0,.134,.325,.533,.77,.915,1]:[0,.2,.417,.637,.855,1];
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i],z=2.86*((a+b)*.5-.5);
        block(stone,v(side*1.79,y,z),[.215,.17,(b-a)*2.86-.005],.021+rand()*.011,pick(rockColors));
        if(side===-1)block(stone,v(((a+b)*.5-.5)*3.77,y,-1.437),[3.77*(b-a)-.005,.17,.148],.023,pick(rockColors));
      }
    }
  }
  block(timber,v(0,1.409,-.045),[3.552,2.219,2.707],.018,dark);
  for(const side of signs){
    const dir=v(side);
    for(let k=0;k<10;k++){
      const y=.438+.211*k;
      block(timber,v(1.794*side,y,0),[.081,.204,2.745],.012,pick(boardColors));
      if(side===-1)block(timber,v(0,y,-1.414),[3.506,.205,.083],.013,pick(boardColors));
    }
    block(timber,v(1.805*side,.39,0),[.14,.137,2.917],.017,brown);
    block(timber,v(1.807*side,2.476,0),[.167,.15,3.327],.017,brown);
    for(const d of signs){
      const p=v(1.777*side,1.406,d*1.393);
      block(timber,p,[.225,2.26,.205],.02,brown);
      block(timber,v(p.x,.395,p.z),[.25,.236,.226],.015,dark);
      block(metal,v(p.x,.52,p.z),[.248,.095,.228],.01,steel);
      pin(v(side*1.904,.52,p.z),dir);
      beam(timber,v(1.82*side,2.004,1.376*d),v(1.82*side,2.456,.902*d),.122,.152,.012,oak,X);
      beam(timber,v(1.748*side,2.039,1.456*d),v(1.239*side,2.483,1.456*d),.144,.153,.012,oak);
      pin(v(side*1.91,2.261,d*1.116),dir,.036);
    }
    // Fitted, shuttered side draught vents. A timber cill catches the rain.
    const z=.035,y=1.592;
    block(timber,v(side*1.842,y,z),[.065,1.04,1.277],.014,dark);
    for(const k of signs){
      block(timber,v(1.894*side,y,z+k*.628),[.112,1.12,.109],.016,brown);
      block(timber,v(1.926*side,y+k*.508,z),[.198,.117,1.548],.018,k<0?plank:oak);
      pin(v(2.024*side,y-.51,z+k*.629),dir);
    }
    for(let k=0;k<7;k++){
      const a=side*.56;
      block(timber,v(side*1.923,1.208+k*.127,z),[.057,.148,1.138],.008,pick(green),
        [v(Math.cos(a),Math.sin(a)),v(-Math.sin(a),Math.cos(a)),Z]);
    }
    block(timber,v(side*1.994,y,z),[.054,.926,.073],.009,oak);
    for(const d of signs){
      const z1=d*1.313,z2=d*.795;
      beam(timber,v(1.833*side,.463,z1),v(1.833*side,1.09,z2),.107,.109,.011,brown,X);
    }
  }
  block(timber,v(0,.415,-1.46),[3.43,.168,.127],.016,brown);
  block(timber,v(0,1.4,-1.464),[.168,2.12,.146],.017,brown);
  for(const s of signs){
    beam(timber,v(s*.08,.476,-1.459),v(1.697*s,2.376,-1.459),.127,.127,.016,brown);
    pin(v(s*1.618,2.28,-1.527),v(0,0,-1));
  }
  // Front service door and its forged lift latch.
  const doorX=-1.091;
  block(stone,v(doorX,.12,1.504),[1.433,.24,.502],.041,0xb5a38e);
  block(timber,v(doorX,1.298,1.403),[1.31,2.129,.14],.011,dark);
  for(let j=0;j<6;j++){
    const x=doorX+(j-2.5)*.176;
    block(timber,v(x,1.24,1.48),[.171,1.956,.084],.01,pick(green));
  }
  for(const s of signs){
    block(timber,v(doorX+.585*s,1.321,1.49),[.14,2.172,.156],.014,brown);
    const y=1.24+s*.713;
    block(timber,v(doorX,y,1.541),[1.064,.133,.083],.013,oak);
    block(metal,v(-1.418,y,1.598),[.519,.071,.042],.009,steel);
    pin(v(-1.274,y,1.621),Z,.023);
    pin(v(-1.514,y,1.621),Z,.023);
    turn(metal,v(-1.653,y,1.61),Y,[[-.116,.038,coal],[-.09,.045,silver],[-.074,.035,steel],
      [.087,.035,steel],[.093,.044,silver],[.117,.037,coal]],8);
  }
  beam(timber,v(-1.554,.593,1.547),v(-.636,1.893,1.547),.104,.064,.013,oak);
  block(timber,v(doorX,2.292,1.491),[1.32,.164,.188],.017,plank);
  block(metal,v(-.693,1.133,1.55),[.128,.237,.054],.019,steel);
  pin(v(-.693,1.188,1.592),Z,.042);
  ring(v(-.693,1.112,1.617),.075,.016,brass);
  // Arched alder firebox, stone voussoirs over the cast iron grate.
  const ox=.648;
  block(stone,v(ox,.524,1.409),[2.107,1.047,.361],.016,mortar);
  for(const s of signs){
    for(let k=0;k<4;k++){
      block(stone,v(ox+s*.865,.124+k*.25,1.553),[.39,.247,.252],.028,pick(rockColors));
    }
    block(stone,v(ox+s*.562,.146,1.59),[.221,.283,.231],.023,pick(rockColors));
    block(stone,v(ox+s*.564,.354,1.59),[.219,.14,.23],.017,pick(rockColors));
  }
  const arch=(a,r,z)=>v(ox+Math.cos(a)*r,.415+Math.sin(a)*r*.746,z);
  for(let j=0;j<9;j++){
    const a0=j*Math.PI/9+.006,a1=(j+1)*Math.PI/9-.006;
    const r=j===4?.718:.683;
    const col=shade(j===4?0xd3b186:pick(rockColors));
    const points=(a,b,ri,ro,z)=>[arch(a,ri,z),arch(a,ro,z),arch(b,ro,z),arch(b,ri,z)];
    const fore=points(a0+.019,a1-.019,.474,r-.016,1.734+(j===4?.023:0));
    const rim=points(a0,a1,.453,r,1.702);
    const back=points(a0,a1,.453,r,1.571);
    face(stone,fore,Z,col);
    for(let q=0;q<4;q++){
      const next=(q+1)%4;
      const n=fore[q].clone().lerp(fore[next],.5).sub(arch((a0+a1)/2,(r+.453)/2,fore[0].z));
      face(stone,[fore[q],fore[next],rim[next],rim[q]],n,shade(col,1.19));
      face(stone,[rim[q],rim[next],back[next],back[q]],n,shade(col,.75));
    }
  }
  block(ember,v(ox,.264,1.596),[.908,.343,.025],.01,0xd43b0b);
  const points=[v(ox,.417,1.604)];
  for(let j=0;j<=12;j++)points.push(arch(j*Math.PI/12,.453,1.604));
  face(ember,points,Z,shade(0xb93209),points.map(p=>[p.x,p.y]),points.map(p=>Math.max(.1,1.5-p.y*1.88)));
  // Split, wavering tongues behind the grate. The embers are part of
  // the mesh, so no scene lights or animation are required.
  for(let k=-3;k<=3;k++){
    const x=ox+k*.111;
    const height=.398-.045*Math.abs(k)+.094*Math.sin(k*4.8);
    const wave=.032*Math.sin(1.55*k+1);
    let prior;
    for(const [t,w,offset,color] of [[0,.118,0,0xffc143],[.27,.105,-.02,0xffaf13],
      [.56,.063,.011,0xff8813],[.81,.027,wave,0xfe5006],[1,.002,-.024,0xd43b0b]]){
      const row=signs.map(s=>v(x+offset+s*w,.182+t*height,1.6096+.00015*k));
      if(prior)face(ember,[...prior,row[1],row[0]],Z,shade(color),null,[1.25,1.21,.9,.73]);
      prior=row;
    }
  }
  for(let i=-3;i<=3;i++){
    const x=.12*i,h=.342+.33*Math.sqrt(1-(x/.47)**2);
    block(metal,v(ox+x,.091+.5*h,1.637),[.041,h,.052],.007,coal);
  }
  block(metal,v(ox,.396,1.653),[.958,.067,.063],.012,steel);
  block(stone,v(ox,.071,1.581),[1.45,.142,.406],.017,mortar);
  block(stone,v(ox,.992,1.536),[2.186,.135,.454],.021,0xb59878);
  for(let i=-4;i<=4;i++)block(metal,v(ox+.1*i,.151,1.655),[.128,.068+rand()*.129,.051],.021,pick([coal,steel,0x633220]));

  // Recessed hanging chamber. The fish are individual lofts with forked
  // tail fins, a curved lateral line, gill covers and a brine-dark back.
  block(timber,v(ox,1.698,1.318),[2.052,1.243,.081],.015,dark);
  for(let i=-4;i<=4;i++)
    block(timber,v(ox+i*.226,1.691,1.363),[.219,1.248,.052],.008,pick([0x5f3120,0x4c3024,0x67341f,0x553028]));
  for(const s of signs){
    block(timber,v(ox+1.01*s,1.716,1.503),[.132,1.335,.349],.014,brown);
    block(metal,v(ox+1.01*s,2.198,1.706),[.125,.153,.156],.012,steel);
    pin(v(ox+1.01*s,2.198,1.785),Z);
  }
  block(timber,v(ox,1.095,1.57),[2.227,.093,.338],.016,oak);
  block(timber,v(ox,2.337,1.501),[2.148,.135,.343],.018,oak);
  turn(timber,v(ox,2.178,1.689),X,[[-1.131,.04,brown],[-1.121,.05,plank],
    [-1.085,.04,honey],[1.085,.04,honey],[1.121,.05,plank],[1.131,.04,brown]],10);
  function fish(x,y,L,phase,belly,scales,fin){
    const yaw=.20+.22*Math.cos(phase*3),sw=.052*Math.sin(phase);
    const right=v(Math.cos(yaw),0,-Math.sin(yaw)),front=v(Math.sin(yaw),0,Math.cos(yaw));
    const center=v(x,y,1.687+.018*Math.cos(phase));
    function point(u,h,d){
      const p=center.clone().addScaledVector(Y,L*h);
      p.addScaledVector(right,L*(u+sw*(1-h)*Math.cos(h*2.4)));
      p.addScaledVector(front,L*d);
      return p;
    }
    const coords=[[0,.031,.014],[.032,.079,.038],[.126,.137,.075],[.226,.156,.093],
      [.35,.164,.1],[.51,.15,.093],[.661,.11,.073],[.747,.069,.042],[.812,.038,.026],[.859,.054,.023]];
    let prior;
    for(const [h,r,d] of coords){
      const s=catchOfDay.p.length/3;
      for(let j=0;j<12;j++){
        const a=j*TAU/12,c=Math.cos(a);
        const value=.88+.13*Math.sin(h*17)+.085*Math.cos(phase+j);
        let col=shade(scales,value).lerp(shade(belly),Math.max(0,Math.min(1,.44-c*1.04)));
        if(c>.65)col.lerp(shade(fin),.52);
        put(catchOfDay,point(c*r,h,Math.sin(a)*d),col,j/12,h);
      }
      if(prior!==undefined)bridge(catchOfDay,prior,s,12);
      else for(let j=1;j<11;j++)catchOfDay.idx.push(s,s+j,s+j+1);
      prior=s;
    }
    for(let j=1;j<11;j++)catchOfDay.idx.push(prior,prior+j+1,prior+j);
    function finPanel(pts,col){
      const f=pts.map(([u,h])=>point(u,h,.017)),b=pts.map(([u,h])=>point(u,h,-.017));
      face(catchOfDay,f,front,shade(col),null,pts.map((_,i)=>i===1?1.3:.94));
      face(catchOfDay,b,front.clone().negate(),shade(col,.92));
      for(let i=0;i<pts.length;i++){
        const k=(i+1)%pts.length;
        const n=f[k].clone().sub(f[i]).cross(front);
        const center=pts.reduce((p,_,j)=>p.add(f[j]),v()).multiplyScalar(1/pts.length);
        if(f[i].clone().sub(center).dot(n)<0)n.negate();
        face(catchOfDay,[f[i],f[k],b[k],b[i]],n,shade(col,.78));
      }
    }
    for(const s of signs){
      finPanel([[.008*s,.817],[.07*s,.873],[.154*s,1.032],[.058*s,1.012],[0,.942]],fin);
      const normal=front.clone().multiplyScalar(s);
      const head=point(.022,.127,.071*s);
      turn(catchOfDay,head,normal,[[-.005,.031,fin],[.005,.027,0xffc478],[.009,.0175,0x251923],[.011,.011,0x17141c]],8);
      // A small pectoral fin lies over the curved shoulder.
      face(catchOfDay,[[.015,.262,.095],[.091,.271,.078],[.075,.452,.103],[-.012,.373,.115]]
        .map(([u,h,d])=>point(u,h,d*s)),normal,shade(fin),null,[.81,1,1.68,1.23]);
      for(let j=0;j<3;j++){
        const t=.46+.071*j,d=.096-.008*j;
        face(catchOfDay,[point(-.012,t,s*d),point(.085,t+.059,s*(d-.01)),point(.036,t+.022,s*(d+.009))],
          normal,shade(belly,.89));
      }
      const ls=[[-.136,.178,.03],[-.094,.221,.076],[-.026,.239,.095],[.064,.229,.089],[.14,.178,.034]];
      for(let k=0;k<ls.length-1;k++){
        const [u,a,d]=ls[k],[u2,b,d2]=ls[k+1];
        face(catchOfDay,[point(u,a,s*d),point(u2,b,s*d2),point(u2,b+.016,s*d2),point(u,a+.016,s*d)],normal,shade(fin));
      }
    }
    finPanel([[.137,.326],[.223,.409],[.193,.55],[.14,.612],[.117,.45]],fin);
    const tail=point(0,.811,0);
    const knot=v(x,2.185,1.693),axis=knot.clone().sub(tail);
    turn(timber,tail,axis,[[0,.01,plank],[axis.length(),.01,honey]],6);
    turn(timber,knot,X,[[-.035,.05,plank],[-.028,.053,honey],[.018,.055,honey],[.031,.049,plank]],8);
    turn(timber,tail,Y,[[-.023,.048,brown],[-.014,.046,honey],[.017,.046,honey],[.026,.041,plank]],8);
  }
  fish(-.121,1.295,.758,.97,0xffcf75,0xc56c2f,0x87351f);
  fish(.264,1.182,.857,2.34,0xffe8bf,0x7da4a2,0x335563);
  fish(.647,1.263,.739,4.43,0xffdb89,0xd77d3a,0xa54029);
  fish(1.032,1.215,.844,3.15,0xffeba6,0xd68934,0x8f3a26);
  fish(1.423,1.318,.726,.23,0xeee2bd,0x809e9d,0x34555f);

  function deck(x,z){
    const u=Math.abs(x);
    return 4.022-.848*u+.064*u*u+.048*((z+.14)/2)**2;
  }
  // Slatted gable vents below a curved pair of timber barge boards.
  for(const d of signs){
    const dir=v(0,0,d),z=d*1.444;
    block(timber,v(0,2.464,z),[3.952,.176,.192],.021,brown);
    for(let i=-8;i<=8;i++){
      const x=.212*i;
      const pts=[v(x-.105,2.497,z),v(x+.105,2.497,z),v(x+.105,deck(x+.105,z),z),v(x-.105,deck(x-.105,z),z)];
      const c=shade(pick(boardColors),.91);
      face(timber,pts,dir,c,[[0,0],[0,.3],[.75,.3],[.75,0]],[.79,1,1.15,.89]);
      for(const s of signs){
        const u=x+s*.097;
        block(timber,v(u,(deck(u,z)+2.489)/2,z+.011*d),[.025,deck(u,z)-2.493,.051],.005,brown);
      }
    }
    turn(timber,v(0,3.041,z),dir,[[-.025,.359,dark],[.043,.365,0x30201d]],24);
    ring(v(0,3.041,z+.06*d),.37,.057,brass,dir,28);
    for(let j=-2;j<=2;j++){
      const w=2*Math.sqrt(.325**2-(j*.106)**2);
      block(timber,v(0,3.041+j*.106,z+.063*d),[w,.063,.096],.009,j<0?oak:plank);
    }
    for(const s of signs){
      beam(timber,v(s*.537,2.504,z),v(s*.965,3.09,z),.105,.127,.014,brown);
      pin(v(s*.584,2.568,z+.067*d),dir,.031);
      block(timber,v(s*1.793,2.47,d*1.593),[.157,.148,.568],.015,brown);
      beam(timber,v(s*1.787,1.958,d*1.494),v(s*1.787,2.428,d*1.824),.095,.105,.012,oak,X);
    }
  }
  // Roof underboards and projecting eaves. Overlaps run from the
  // ridge towards the drip edges, with alternating half-shingle offsets.
  const z0=-1.884,z1=1.884;
  for(const s of signs){
    const dir=v(s);
    for(let j=0;j<7;j++){
      const x0=j*.321,x1=(j+1)*.321;
      const p=(x,z,h)=>v(s*x,deck(x,z)+h,z);
      for(let k=0;k<4;k++){
        const a=z0+(z1-z0)*k/4,b=a+(z1-z0)/4;
        for(const h of [0,-.099]){
          const ps=[p(x0,a,h),p(x1,a,h),p(x1,b,h),p(x0,b,h)];
          face(timber,ps,v(0,h<0?-1:1),shade(h<0?brown:dark));
        }
      }
      for(const d of signs){
        const z=d*1.886;
        const a=p(x0-.017,z,-.042),b=p(x1+.017,z,-.042);
        beam(timber,a,b,.231,.174,.018,oak);
        beam(timber,p(x0-.016,z+.077*d,.013),p(x1+.016,z+.077*d,.013),.051,.052,.01,plank);
        if(j%2===1)pin(p((x0+x1)*.5,z+.088*d,-.083),v(0,0,d),.032);
      }
    }
    for(let j=-2;j<=2;j++){
      const z=j*.792;
      beam(timber,v(1.659*s,deck(1.659,z)-.089,z),v(2.27*s,deck(2.27,z)-.098,z),.142,.166,.013,brown);
    }
    block(timber,v(s*2.213,deck(2.213,0)-.034,0),[.172,.171,3.81],.018,oak);
    for(let j=0;j<7;j++){
      const x0=j*.323-.006,x1=(j+1)*.323+.062;
      const n=9, step=(z1-z0)/n;
      for(let k=0;k<n+(j%2);k++){
        const a=Math.max(z0,z0+step*(k-j%2*.5))+.005;
        const b=Math.min(z1,z0+step*(k+1-j%2*.5))-.005;
        const col=shade(pick(slates),.92+.12*rand());
        const end=x1+rand()*.035;
        const c=.034+rand()*.019;
        const base=[[x0,a],[end-c,a],[end,a+c],[end-.008,b-c],[end-c,b],[x0,b]];
        const section=(trim,h)=>base.map(([x,z])=>{
          const u=x+(x===x0?1:-1)*trim,t=z+(z<.5*(a+b)?1:-1)*trim;
          return v(s*u,deck(u,t)+h+.078*(u-x0)/.406,t);
        });
        const top=section(.013,.074),rim=section(0,.055),btm=section(0,.006);
        face(roof,top,Y,col,null,[.69,.96,1,1.03,.99,.76]);
        face(roof,btm,v(0,-1),shade(col,.63));
        for(let i=0;i<base.length;i++){
          const next=(i+1)%base.length;
          const normal=v(s*(base[next][1]-base[i][1]),0,base[i][0]-base[next][0]);
          face(roof,[top[i],top[next],rim[next],rim[i]],normal,shade(col,1.23));
          face(roof,[rim[i],rim[next],btm[next],btm[i]],normal,shade(col,.71));
        }
      }
    }
  }
  for(let j=0;j<11;j++){
    const z=(j-5)*.349;
    const y=deck(0,z);
    turn(roof,v(0,y-.035,z),Z,[[-.19,.169,0x264757],[-.163,.178,0x447080],[.131,.191,0x427585],[.177,.2,0x629094]],10,true,.285);
  }

  // Brick flue bedded through the shingle field. The rain cap leaves an
  // open draught gap on all sides and a dark throat visible from above.
  const cx=1.139,cz=-.719;
  for(const s of signs)
    block(timber,v(1.802*s,2.587,0),[.127,.193,2.899],.014,dark);
  block(stone,v(cx,3.803,cz),[.631,1.471,.592],.008,mortar);
  for(let j=0;j<7;j++){
    const y=3.281+j*.183;
    for(let k=0;k<2;k++){
      const d=k-.5;
      const p=j%2?v(cx+d*.335,y,cz):v(cx,y,cz+.317*d);
      const size=j%2?[.33,.178,.639]:[.678,.178,.313];
      block(stone,p,size,.016,pick(brick));
    }
  }
  // Folded flashing rises with the curved roof, over the bottom course.
  let prev;
  for(const [radius,rise,col] of [[.477,.058,coal],[.477,.178,steel],[.449,.196,silver],
    [.371,.205,steel],[.364,.287,0x40515a],[.356,.301,silver],[.331,.307,steel]]){
    const ring=[];
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const x=cx+i*radius,z=cz+j*(radius-.012);
      ring.push(v(x,deck(x,z)+rise,z));
    }
    if(prev)for(let i=0;i<4;i++){
      const j=(i+1)%4;
      const normal=ring[i].clone().lerp(ring[j],.5).sub(v(cx,3.21,cz));
      face(metal,[prev[i],ring[i],ring[j],prev[j]],normal,shade(col));
    }
    prev=ring;
  }
  block(stone,v(cx,4.394,cz),[.755,.102,.721],.02,0x904432);
  block(stone,v(cx,4.508,cz),[.799,.152,.751],.021,0xc58456);
  block(stone,v(cx,4.581,cz),[.579,.021,.552],.004,0x29252b);
  for(const i of signs)for(const k of signs)
    block(metal,v(cx+i*.283,4.706,cz+k*.254),[.056,.271,.056],.009,steel);
  block(metal,v(cx,4.838,cz),[.889,.077,.858],.018,steel);
  for(const s of signs){
    face(metal,[v(cx-.445,4.857,cz+s*.423),v(cx+.445,4.857,cz+s*.423),v(cx,5.037,cz+s*.423)],v(0,0,s),shade(coal));
    const a=v(cx,5.039,cz),b=v(cx+s*.461,4.855,cz);
    beam(roof,a,b,.067,.912,.013,0x365968);
  }
  turn(metal,v(cx,5.039,cz),Z,[[-.471,.035,steel],[.471,.035,silver]],8);
  return finish();
}
