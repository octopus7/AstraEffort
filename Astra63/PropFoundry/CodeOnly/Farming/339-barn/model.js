import * as THREE from 'three';

// 닭 모이 바구니 — oval split-willow feed basket. Meters. +Y up, foot sits at Y=0.
export const view=[.36,.63,1];
export function createProp() {
  const root=new THREE.Group();root.name='닭 모이 바구니';
  const {PI,cos,sin,pow,abs,sqrt,max}=Math,TAU=2*PI,V=THREE.Vector3,C=THREE.Color;
  let seed=749334;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const color=(c,f=1)=>new C(c).multiplyScalar(f);
  const mats=[];
  function material(name,roughness,reverse=false){
    const o={p:[],c:[],uv:[],f:[],m:new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
      side:reverse?THREE.DoubleSide:THREE.FrontSide})};
    mats.push(o);return o;
  }
  const cane=material('Golden willow and bark',.64);
  const core=material('Dark osier lining',.79);
  const dye=material('Madder dyed rush',.8);
  const wood=material('Oiled fruitwood scoop',.5);
  const cereal=material('Cracked maize, barley and millet',.73);
  const husk=material('Dry straw',.86,true);
  cane.m.color.set(0xe9dfd0);
  core.m.color.set(0xe8d7c9);
  wood.m.color.set(0xe4dfd6);
  dye.m.color.set(0xe0d3c9);
  cereal.m.color.set(0xf5e8e1);
  function vertex(b,p,c,u=0,v=0){
    b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);b.uv.push(u,v);return b.p.length/3-1;
  }
  function grid(b,n,m,fn,inv=false) {
    const k=b.p.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,[p,c]=fn(u,v,i,j);vertex(b,p,c,u,v);
      if(i*j){
        const d=k+j*(n+1)+i,a=d-n-2;
        if(inv)b.f.push(a,d,a+1,a,d-1,d);
        else b.f.push(a,a+1,d,a,d,d-1);
      }
    }
  }
  function fan(b,p,list,c,inv=false) {
    const k=vertex(b,p,color(c),.5,.5);
    for(const q of list)vertex(b,q,color(c),.5+q.x-p.x,.5+q.z-p.z);
    for(let i=0;i<list.length;i++){
      const a=k+i+1,d=k+1+(i+1)%list.length;
      if(inv)b.f.push(k,d,a);else b.f.push(k,a,d);
    }
  }
  function tube(b,line,n,rad,c,segments=6,closed=false){
    const curve=new THREE.CatmullRomCurve3(line,closed);
    const {normals,binormals}=curve.computeFrenetFrames(n,closed);
    const samples=curve.getSpacedPoints(n);
    grid(b,segments,n,(u,v,i,j)=>{
      const r=typeof rad==='function'?rad(v):rad;
      const p=samples[j].clone().addScaledVector(normals[j],r*cos(TAU*u)).addScaledVector(binormals[j],r*sin(TAU*u));
      return [p,color(c,.92+.11*cos(PI*2*u))];
    });
  }
  const bowl=(a,t,dr=0,dy=0)=>{
    const scale=.686+.314*sin(Math.PI*t*.53)+.026*sin(t*3.2);
    const variance=.0015*sin(5*a+.9*t)+.0014*sin(a*7-3*t);
    return new V((.266*scale+dr+variance)*sin(a),.018+t*.184+dy+.0019*cos(a*3+.9)*t,(.207*scale+dr+variance)*cos(a));
  };
  // The inner wall and dark core sit inside a real over-under weave.
  grid(core,52,6,(u,v)=>[bowl(TAU*u,v,-.0038),color(0x733b1d,.73+.33*v)]);
  grid(core,52,1,(u,v)=>[bowl(TAU*u,1,-.0038-.0122*v),color(0xbd7538)]);
  grid(core,52,3,(u,v)=>[bowl(TAU*u,v,-.016),color(0x89502e,.63+.62*v)],true);
  const rimPoints=(t,dr,dy)=>Array.from({length:52},(_,i)=>bowl(TAU*i/52,t,dr,dy));
  fan(core,new V(0,.018,0),rimPoints(0,-.005,0),0x784225,true);
  fan(core,new V(0,.022,0),rimPoints(0,-.01,.004),0x87502c);
  const foot=[[.018,.003,0x7e4525],[.008,.003,0x6d3317],[0,-.005,0x89502a],[0,-.018,0x6c331a],[.006,-.023,0x975a2d],[.021,-.02,0xac6936]];
  grid(cane,44,5,(u,v,i,j)=>[bowl(u*TAU,0,foot[j][1],foot[j][0]-.018),color(foot[j][2])],true);
  const stakes=26,rows=10;
  for(let k=0;k<stakes;k++){
    const tint=.86+.23*rand(),a=k/stakes*TAU;
    grid(cane,4,8,(u,v,i)=>{
      const q=a+(.043-.005*v)*(u*2-1)+.003*sin(v*5+k);
      return [bowl(q,v,.003*sin(PI*u)-.001),color([0x7c471f,0xb9702e,0xd18b47,0xc38342,0x8c5024][i],tint)];
    });
  }
  for(let row=0;row<rows;row++){
    const red=row===2||row===7, straw=row===3||row===6;
    const colors=red?[0x76271c,0xa73921,0xbd4d2f,0xd66538,0x84261b]:
      straw?[0x8e5229,0xcc9955,0xe2af6c,0xeec182,0x9e632f]:[0x88481e,0xb96f33,0xca803d,0xd99048,0xa15b2a];
    const tint=.91+.17*rand();
    grid(red?dye:cane,stakes*4,4,(u,v,i,j)=>{
      const a=u*TAU;
      const bend=cos(PI*(u*stakes+row));
      const t=(row+.028+.954*v+.034*cos(6*a+row)+.031*sin(a*12+row*.63))/rows;
      const r=.0022+.0063*bend+.0019*sin(PI*v);
      return [bowl(a,t,r),color(colors[j],tint*(.95+.11*bend+.045*cos(a*9+row)))];
    });
  }
  // Twisted twin welt with occasional crossing lashings.
  for(const s of [-1,1]){
    grid(cane,6,180,(u,v)=>{
      const theta=v*TAU, k=theta*25;
      const delta=s*.0061*cos(k)+.0072*cos(TAU*u);
      return [bowl(theta,1,delta-.001,s*.0061*sin(k)+.0072*sin(TAU*u)),color(s===1?0xdfa366:0xbd793a,.91+.09*cos(TAU*u))];
    },true);
  }
  for(const k of [0,5,8,13,18,21]){
    for(let j=-1;j<=1;j++){
      const a=TAU*k/stakes+j*.022;
      tube(dye,Array.from({length:9},(_,i)=>bowl(a,1,.0145*cos(i/9*TAU)-.001,.0141*sin(i/9*TAU))),10,.0027,j?0x944522:0xbd5836,4,true);
    }
  }
  // A bent hazel handle, fixed beneath the rim and wrapped with madder-dyed bast.
  const handle=(a,r=0,z=0)=>new V((.277+r)*cos(a),.18+(.337+r)*sin(a),-.018+z+.008*sin(a*2));
  const handleBand=(b,left,right,r,c,n)=>{
    grid(b,8,n,(u,v)=>{
      const a=left+(right-left)*v;
      const p=handle(a,cos(TAU*u)*r,sin(TAU*u)*r);
      return [p,color(c,.89+.08*sin(u*TAU)+.11*sin(PI*v))];
    },true);
  };
  handleBand(cane,-.17,PI+.17,.014,0x9b5024,40);
  for(const z of [-.01,.01]){
    const path=Array.from({length:25},(_,i)=>handle(-.149+(PI+.298)*i/24,.004,z));
    tube(cane,path,30,.0063,0xd88a3e);
  }
  handleBand(dye,PI*.375,PI*.625,.02,0x75311f,14);
  for(let i=0;i<16;i++) {
    const a=PI*(.375+.25*i/16);
    grid(dye,10,3,(u,v)=>{
      const angle=a+.25*PI*v/16+.009*cos(TAU*u);
      const r=.020+.0025*sin(PI*v);
      const c=i===1||i===14?0xe4ad67:i%3?0xad3e27:0xbc4d30;
      return [handle(angle,r*cos(TAU*u),r*sin(TAU*u)),color(c,.8+.29*sin(PI*v))];
    },true);
  }
  for(const s of [-1,1]){
    const side=(x,y,z)=>new V(s*x,y,z-.018);
    for(let j=0;j<4;j++){
      const r=.017+.0003*j;
      const line=Array.from({length:8},(_,i)=>side(.263+.03*cos(TAU*i/8),.146+.011*j,r*sin(TAU*i/8)));
      tube(dye,line,10,.005, j===1?0xd9914a:0x8b3e25,5,true);
    }
    tube(dye,[side(.293,.14,-.01),side(.297,.16,.002),side(.292,.18,.014)],4,.004,0xc06d35);
    const a=s===1?-.17:PI+.17;
    fan(cane,handle(a),Array.from({length:8},(_,i)=>handle(a,.014*cos(TAU*i/8),.014*sin(TAU*i/8))),0x885024,s<0);
  }
  // Grain mound and irregular cereal grains. Kernels are intentionally enlarged a little
  // so a mixed feed still reads clearly when seen in a farmyard from several meters away.
  const height=(x,z)=>.174+.062*max(0,1-(x/.255)**2-(z/.196)**2)+.011*sin(17*x+6*z)*cos(z*22)-.005*cos(33*x-9*z);
  const mound=(u,v)=>{
    const r=1.007-.99*v,x=.253*r*sin(u*TAU),z=.193*r*cos(u*TAU);
    return new V(x,height(x,z),z);
  };
  grid(cereal,44,11,(u,v)=>[mound(u,v),color(0xaa7026,.73+rand()*.5)]);
  fan(cereal,new V(0,height(0,0),0),Array.from({length:44},(_,i)=>mound(i/44,1)),0xb97d29);
  function kernel(b,p,l,w,h,a,c,blunt=false,n=5) {
    const base=b.p.length/3;
    const loc=(x,y,z)=>new V(p.x+cos(a)*x+sin(a)*z,p.y+y,p.z-sin(a)*x+cos(a)*z);
    vertex(b,loc(0,h,0),color(c,1.19),.5,.5);
    for(let i=0;i<n;i++){
      const k=TAU*i/n;
      vertex(b,loc(w*sin(k),-.001,l*cos(k)),color(c,.78+.19*cos(k)),.5+.5*sin(k),.5+.5*cos(k));
    }
    const floor=vertex(b,loc(0,-h,0),color(c,.68),.5,.5);
    if(blunt)for(let i=0;i<n;i++){
      const k=TAU*i/n;
      vertex(b,loc(w*.65*sin(k),h*.81,l*.68*cos(k)),color(c,1+.12*cos(k)),.5+.34*sin(k),.5+.34*cos(k));
    }
    for(let i=0;i<n;i++){
      const x=base+1+i,z=base+1+(i+1)%n;
      const a=x+n+1,d=z+n+1;
      if(blunt)b.f.push(base,a,d,a,x,z,a,z,d);
      else b.f.push(base,x,z);
      b.f.push(floor,z,x);
    }
  }
  const grains=[0xf3b027,0xe88719,0xf5c548,0xe79d1c,0x99522a,0xd79b45,0xf2d497,0xf0c27c,0xb36c2e];
  for(let i=0;i<384;i++){
    const r=sqrt((i+.38)/384)*.98, a=i*2.39996+.052*rand();
    const x=.248*r*sin(a),z=.193*r*cos(a);
    const k=Math.floor(rand()*grains.length),s=.007+.005*rand();
    kernel(cereal,new V(x,height(x,z)+.001+.002*rand(),z),s*1.28,s*(k<5?.89:.52),s*.67,TAU*rand(),grains[k],k<4);
  }
  // Wooden meal scoop: a thin, hollowed blade, rounded heel, and turned thumb grip.
  const center=new V(.049,.267,.05),axis=new V(.428,.573,-.69).normalize();
  const side=new V(-axis.z,0,axis.x).normalize(), up=side.clone().cross(axis);
  const scoop=(x,y,z)=>center.clone().addScaledVector(side,x).addScaledVector(up,y).addScaledVector(axis,z);
  const cup=[[-.096,.051,0xe2a15a],[-.089,.056,0xc57c38],[-.069,.058,0xba6330],[.013,.056,0xa15329],
    [.047,.048,0x8e4021],[.06,.032,0x8b4326],[.063,.008,0x9e5025],[.052,.007,0x834219],[.048,.027,0x9a5026],
    [.039,.037,0xa95a2b],[.016,.045,0xad6228],[-.065,.047,0xbb7536],[-.089,.046,0xe6a65d],[-.096,.051,0xe2a15a]];
  const scoopSurface=(t,i)=>{
    const [z,r]=cup[i],a=(t*1.06-.03)*PI;
    return scoop(cos(a)*r,-sin(a)*r,z-.007*sin(a)*max(0,-z/.1));
  };
  grid(wood,14,cup.length-1,(u,v,i,j)=>[scoopSurface(u,j),color(cup[j][2],1+.063*sin(i*2))]);
  for(const s of [0,1]) {
    grid(wood,1,6,(u,v,i,j)=>[scoopSurface(s,i?13-j:j),color(0xe6a25e,.91+.08*sin(7*v))],s===0);
  }
  const handleProfile=[[.04,.016,0x7f361b],[.055,.022,0x90471f],[.064,.021,0xbd783a],[.073,.017,0xbf7131],
    [.088,.013,0x944019],[.143,.013,0xb9632b],[.177,.016,0xce7f3c],[.184,.018,0x9d5123],[.188,.018,0xce8a46],
    [.197,.019,0xd99550],[.205,.017,0xbf6d2f],[.211,.013,0xe6a662],[.213,.008,0xdd9553]];
  const grip=(a,z,r)=>scoop(r*cos(a),r*sin(a)-.009,z-max(0,z-.085)*.289);
  grid(wood,12,handleProfile.length-1,(u,v,i,j)=>{
    const [z,r,c]=handleProfile[j];
    return [grip(TAU*u,z,r),color(c,1+.072*cos(5*u*TAU))];
  },true);
  fan(wood,grip(0,.214,0),Array.from({length:12},(_,i)=>grip(TAU*i/12,.213,.008)),0xdd9553,true);
  for(let i=0;i<37;i++){
    const z=-.08+.092*rand(), x=(rand()-.5)*.062;
    const y=-.03+.01*rand()+.012*abs(x/.03);
    kernel(cereal,scoop(x,y,z),.011,.007,.006,TAU*rand(),grains[i%grains.length]);
  }
  // A few unthreshed ears tucked beneath the handle.
  for(let k=0;k<2;k++){
    const stem=new V(-.04-.025*k,.225,.06-.016*k);
    const vec=new V(-.159-.008*k,.051+.014*k,-.046-.052*k);
    const grainP=(t,d=0)=>stem.clone().addScaledVector(vec,t).add(new V(0,.018*sin(2.8*t),d));
    tube(husk,[grainP(0),grainP(.5),grainP(1.1)],7,.0023,0xdda14e,4);
    for(let j=0;j<9;j++){
      const t=.51+.055*j,d=(j%2?1:-1)*.008;
      kernel(husk,grainP(t,d),.019,.007,.007,1.49-.39*k+(j%2?.49:-.49),j%3?0xe9b04b:0xf4c560);
      const p=grainP(t,d);
      grid(husk,1,2,(u,v)=>[p.clone().add(new V(-v*.041,v*.012,(u-.5)*.004*(1-v*.93)+d*v*1.6)),color(0xffcf78)]);
    }
    grid(husk,2,5,(u,v)=>[grainP(.25+.6*v,.05*v*(k?1:-1)+(u-.5)*.018*sin(.03+PI*v)).add(new V(0,(.019+.006*sin(PI*u))*sin(PI*v),0)),color(k?0xba8c35:0xaca243)]);
  }
  for(const b of mats){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.f);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.m);mesh.name=b.m.name;root.add(mesh);
  }
  return root;
}
