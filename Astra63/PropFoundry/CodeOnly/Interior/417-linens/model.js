import * as THREE from 'three';

// 빨래 바구니. Y=0 is the underside of the oval foot, +Z faces the hanging towel.
export const view=[.485,.493,1];

const {sin,cos,PI,sqrt,abs,max,min}=Math,TAU=PI*2;
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
const col=(hex,b=1)=>new THREE.Color(hex).multiplyScalar(b);
const mix=(c,d,t)=>c.clone().lerp(d,t);
export function createProp(){
  const group=new THREE.Group();group.name='빨래 바구니';
  let seed=417311;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function material(name,rough){
    return {name,rough,p:[],n:[],uv:[],c:[]};
  }
  const split=material('Split willow | alternating over-and-under courses',.71);
  const cane=material('Honey cane | staves, bound rim and rounded handles',.62);
  const linen=material('Unbleached cotton | double woven indigo stripe',.93);
  const colors=material('Laundered linen | madder, sea glass and blue',.89);
  const all=[split,cane,linen,colors];
  const point=(p,c,u=0,t=0,n=null)=>({p,c,u,t,n});
  function tri(buf,a,b,c,shade=1) {
    const n=a.n||b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize();
    for(const q of [a,b,c]){
      const nn=q.n||n;
      buf.p.push(q.p.x,q.p.y,q.p.z);buf.n.push(nn.x,nn.y,nn.z);
      buf.c.push(q.c.r*shade,q.c.g*shade,q.c.b*shade);
      buf.uv.push(q.u,q.t);
    }
  }
  const patch=(buf,a,b,c,d,shade=1)=>{
    tri(buf,a,b,c,shade);tri(buf,a,c,d,shade);
  };
  // Retain the smooth bends of the cane between warp stakes. Local sections
  // remain distinct, so a pressed edge can still catch its own narrow highlight.
  function grid(buf,nu,nv,build,loopU=false,loopV=false) {
    const g=[];
    for(let i=0;i<=(loopU?nu-1:nu);i++){
      const row=[];
      for(let j=0;j<=(loopV?nv-1:nv);j++){
        const q=build(i,j,i/nu,j/nv);
        q.u=i/nu;q.t=j/nv;row.push(q);
      }
      g.push(row);
    }
    const at=(i,j)=>g[loopU?(i+nu)%nu:min(nu,max(0,i))][loopV?(j+nv)%nv:min(nv,max(0,j))];
    for(let i=0;i<g.length;i++)for(let j=0;j<g[i].length;j++){
      const a=at(i+1,j).p.clone().sub(at(i-1,j).p);
      const b=at(i,j+1).p.clone().sub(at(i,j-1).p);
      at(i,j).n=a.cross(b).normalize();
    }
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)
      patch(buf,at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));
    return at;
  }
  function tube(buf,path,r,color,seg=12,rings=7,closed=false){
    const curve=new THREE.CatmullRomCurve3(path,closed);
    const frames=curve.computeFrenetFrames(seg,closed);
    const g=grid(buf,seg,rings,(i,j,u,t)=>{
      const a=-TAU*t,rr=typeof r==='function'?r(u):r;
      const p=curve.getPointAt(u).addScaledVector(frames.normals[i],rr*cos(a))
        .addScaledVector(frames.binormals[i],rr*sin(a));
      const c=typeof color==='function'?color(u,t):color;
      return point(p,c);
    },closed,true);
    if(!closed)for(let j=1;j<rings-1;j++){
      tri(buf,g(0,0),g(0,j),g(0,j+1));
      tri(buf,g(seg,0),g(seg,j+1),g(seg,j));
    }
    return curve;
  }
  const xRad=y=>.247+.074*(y/.321)+.010*sin(PI*y/.321);
  const zRad=y=>.153+.068*(y/.321)+.010*sin(PI*y/.321);
  function ellipse(a,y,r=0){
    return v((xRad(y)+r)*sin(a),y,(zRad(y)+r)*cos(a));
  }
  function roundRim(y,rx,rz,wide,high,color,res=52,cuts=8) {
    grid(cane,res,cuts,(i,j,u,t)=>{
      const a=TAU*u,b=TAU*t,radial=cos(b)*wide;
      const p=v((rx+radial)*sin(a),y+sin(b)*high,(rz+radial)*cos(a));
      return point(p,col(color,(.82+.15*sin(b))*(.94+.08*sin(6*a+2*y))));
    },true,true);
  }
  const stakes=26;
  // Raised oval base with a shallow cross-laid, closed bottom.
  roundRim(.012,.251,.157,.014,.012,0x9d572b);
  roundRim(.026,.253,.160,.009,.007,0xd58e44);
  for(let j=0;j<48;j++){
    const a=TAU*j/48,b=TAU*(j+1)/48;
    const p=angle=>v(.252*sin(angle),.009,.158*cos(angle));
    tri(split,point(v(0,.009,0),col(0xbd7a37)),point(p(b),col(0x91502a,.80+.16*cos(5*b))),point(p(a),col(0xa2622e)));
  }
  for(let i=0;i<stakes;i++){
    const a=TAU*i/stakes;
    const tone=.88+.15*rng();
    grid(cane,6,4,(j,k,u,t)=>{
      const b=-TAU*u,y=.014+.304*t;
      const p=ellipse(a,y,.0064*sin(b)).addScaledVector(v(cos(a),0,-sin(a)),.0112*cos(b));
      return point(p,col(0xc57833,tone*(.19+.81*sin(.17+2.54*t))*(.97+.13*sin(b))));
    },true,false);
  }
  // Weavers are flattened strips. Their high and low points alternate at
  // every stake, including the seam at the centre of the front.
  const cross=[[-.0154,-.003],[-.0151,.0025],[-.0117,.0046],[.0117,.0046],[.0151,.0025],[.0154,-.003]];
  for(let row=0;row<9;row++){
    const tint=[0xb96c32,0xc97e35,0xd88d3d,0xc77e39,0xd58b3f,0xce7932,0xd88c3b,0xc57937,0xd9964a][row];
    const shade=.67+.30*sin(row*.32);
    grid(split,stakes*4,6,(i,j,u)=>{
      const a=TAU*u,turn=cos(a*stakes/2+row*PI);
      const [h,r]=cross[j];
      const y=.043+row*.03095+h+.0013*sin(5*a+row*.58)+.0008*sin(a*2+row);
      const w=.0117*turn+r;
      const color=col(tint,shade*(.85+.14*turn)*(.97+.07*sin(a*7+row))*
        [.64,.74,1,1.12,1.07,.67][j]);
      return point(ellipse(a,y,w),color);
    },true,true);
  }
  // Darker reeds behind the open intervals of the weave.
  grid(split,48,2,(i,j,u,t)=>point(ellipse(TAU*u,.015+.296*t,-.019),col(0x7c4024,.82+.12*sin(3*u))),true,false);
  roundRim(.304,.32,.222,.014,.010,0x9c5226);
  roundRim(.321,.323,.224,.016,.014,0xe3a458);
  roundRim(.333,.323,.224,.011,.006,0xda9343,52,6);
  // Short bindings clasp the doubled rim.
  for(let i=0;i<stakes;i+=2){
    const a=TAU*i/stakes+.09;
    for(let d=-1;d<=1;d+=2){
      const loop=[];
      for(let j=0;j<10;j++){
        const b=TAU*j/10;
        loop.push(v((.323+.017*cos(b))*sin(a),.319+.021*sin(b),(.224+.017*cos(b))*cos(a))
          .addScaledVector(v(cos(a),0,-sin(a)),.004*d+.005*sin(b)));
      }
      tube(cane,loop,.0037,col(0xb97133),10,5,true);
    }
  }
  for(const side of [-1,1]) {
    const handle=[[-.100,.259,.266],[-.100,.335,.301],[-.091,.398,.344],[-.061,.433,.353],
      [0,.443,.354],[.061,.433,.353],[.091,.398,.344],[.100,.335,.301],[.100,.259,.266]];
    const path=handle.map(([z,y,x])=>v(x*side,y,z));
    const bow=tube(cane,path,t=>.0125+.004*sin(PI*t),t=>col(0xaf622b,.73+.32*sin(PI*t)),26,9);
    // The grip is wrapped in lighter split cane.
    const bundle=Array.from({length:9},(_,i)=>bow.getPointAt(.305+i*.04875));
    tube(cane,bundle,.0188,col(0xd38e46),12,8);
    for(let j=0;j<9;j++){
      const t=.32+j*.045,center=bow.getPointAt(t),axis=bow.getTangentAt(t);
      const n=v(1,0,0).cross(axis).normalize(),b=n.clone().cross(axis);
      const wrap=Array.from({length:9},(_,k)=>center.clone()
        .addScaledVector(n,.0188*cos(TAU*k/9)).addScaledVector(b,.0188*sin(TAU*k/9)));
      tube(cane,wrap,.00265,col(0xe0a95c),9,4,true);
    }
    for(const sign of [-1,1])for(const dy of [0,.0075]){
      const wrap=Array.from({length:10},(_,i)=>{
        const a=TAU*i/10;
        return v(side*(.299+dy*.46+.021*sin(a)),.332+dy-.005*sin(a),.1*sign+.019*cos(a));
      });
      tube(cane,wrap,.0043,col(0xcd8338),10,5,true);
    }
  }

  // A loose muslin lining shows between folded pieces at the mouth.
  grid(linen,48,5,(i,j,u,t)=>{
    const a=TAU*u,rr=1-t*.196;
    return point(v(.304*rr*sin(a),.302+.010*sin(6*a)*rr+.021*t,.20*rr*cos(a)),
      col(0xc6a47d,.71+.20*sin(4*a+.53*t)));
  },true,false);
  // A tucked fold supports the high arch of the loose towel.
  grid(linen,24,5,(i,j,u,t)=>{
    const a=TAU*u,r=1-t*.97;
    return point(v(-.151+.111*r*sin(a),.294+.098*sin(t*PI*.5),.004+.142*r*cos(a)),
      col(0xf0c897,.52+.26*t+.055*sin(6*a)));
  },true,false);

  // Cross section of a thick towel folded back on itself. The crease on
  // the front runs continuously from one rounded end to the other.
  const section=[[-.84,.961],[-.55,1],[-.16,.99],[-.082,.87],[.051,.94],[.19,1],
    [.57,1],[.89,.958],[.973,.853],[1,.62],[1,.27],[1,-.11],[1,-.50],
    [.95,-.85],[.69,-.973],[.15,-1],[-.42,-.99],[-.85,-.946],[-1,-.66],[-1,.01],[-1,.82]];
  function folded(x,y,z,w,h,d,yaw,ink,edge,phase){
    const steps=[-1,-.977,-.926,-.80,-.63,-.43,-.18,.08,.32,.53,.58,.64,.74,.79,.85,.934,.979,1];
    function local(u,yy,zz) {
      const dx=u*w*.5,dz=zz*d*.5;
      return v(x+dx*cos(yaw)+dz*sin(yaw),
        y+yy*h*.5+.0045*sin(3*u+phase)+.0032*sin(5.1*zz+phase+u*.2)+.005*cos(2*zz-u),
        z+dz*cos(yaw)-dx*sin(yaw));
    }
    const g=grid(colors,steps.length-1,section.length,(i,j)=>{
      const u=steps[i],q=section[j];
      const fillet=1-max(0,(abs(u)-.927)/.073)**2*.33;
      const ridge=1+.064*cos(7*u+phase+q[1])+.050*sin(q[1]*6+u*4+phase);
      const p=local(u,q[0]*ridge*fillet,q[1]*(.945+.055*fillet)+.016*sin(6*u+phase));
      const hem=i===10||i===11||i===13;
      const shade=(j===3?.40:.85+.17*q[0])*(.91+.08*cos(u*6-1+phase)+.09*ridge);
      const paint=hem?mix(col(ink),col(edge),i===13?.49:.88):col(ink);
      return point(p,paint.multiplyScalar(shade));
    },false,true);
    for(const i of [0,steps.length-1]){
      const a=point(local(steps[i],0,0),col(ink,.66));
      for(let j=0;j<section.length;j++){
        const b=g(i,j),c=g(i,j+1);
        if(i===0)tri(colors,a,b,c);else tri(colors,a,c,b);
      }
    }
  }
  folded(.076,.328,-.007,.30,.069,.26,-.06,0x355f75,0x9ec7ba,.71);
  folded(.09,.378,-.005,.267,.056,.252,.04,0x498e90,0xa5d4c9,2.38);
  folded(.094,.421,.003,.233,.049,.236,-.106,0xb84a38,0xffd196,4.42);

  // The lengthwise folds soften over the lip, then deepen towards the hem.
  function draped() {
    const profile=[[.290,-.139],[.343,-.146],[.398,-.140],[.440,-.088],[.452,-.028],[.430,.058],[.402,.119],
        [.384,.177],[.368,.223],[.348,.249],[.316,.266],[.263,.266],[.213,.267],[.135,.271]];
    const rail=new THREE.CatmullRomCurve3(profile.map(([y,z])=>v(0,y,z)));
    const tint=0xe1caab, stripes=0x2b6784;
    const g=linen;
    const steps=[0,.045,.093,.15,.21,.27,.33,.39,.44,.50,.55,.60,.65,.70,.75,.80,.839,.845,.864,.870,.889,.896,.919,.925,.945,.950,.958,.966,.980,1];
    const n=26;
    const at=grid(g,n,steps.length-1,(i,j,u)=>{
      const s=2*u-1,t=steps[j],p=rail.getPointAt(t);
      const over=min(1,max(0,(t-.455)/.20));
      const x=-.151+.034*over+s*(.098+.010*over)+(.005+.010*over)*sin(t*5+s*.8)
        +.008*over*sin(t*9+.4)-.031*max(0,1-t/.14);
      const fold=sin(9.8*s+1.7*t)+.55*sin(17*s-2.58*t)+.27*cos(22*s+1.9*t);
      const low=min(1,max(0,(t-.52)/.20)),crest=1-low;
      const dz=p.z*sqrt(max(.28,1-(x/.364)**2))+.012*fold*low+.013*s*s*low;
      const dy=p.y+.012*fold*crest+.007*sin(3*s+1.2)+.008*cos(3.8*s+2*t)+t**4*(.021*s-.012*cos(s*6));
      const band=[17,18,21,22,25,26].includes(j);
      const accent=j>=25?.67:.94;
      const color=(band?mix(col(tint),col(stripes),accent):col(tint))
        .multiplyScalar((.87+.066*fold+.065*crest)*(i===0||i===n?.83:1));
      return point(v(x,dy,dz),color);
    });
    // Cloth is thin and fully two sided, with a sewn round hem.
    const other=(p)=>point(p.p,p.c,p.u,p.t,p.n.clone().negate());
    for(let i=0;i<n;i++)for(let j=0;j<steps.length-1;j++)
      patch(g,other(at(i,j)),other(at(i,j+1)),other(at(i+1,j+1)),other(at(i+1,j)),.92);
    const edge=Array.from({length:n+1},(_,i)=>at(i,steps.length-1).p);
    tube(g,edge,.0036,col(tint,.85),n,6);
    for(const i of [0,n])tube(g,steps.map((_,j)=>at(i,j).p),.0023,col(tint,.89),steps.length-1,5);
  }
  draped();
  for(const b of all) {
    const meshGeo=new THREE.BufferGeometry();
    meshGeo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    meshGeo.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
    meshGeo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    meshGeo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:b.rough});
    const mesh=new THREE.Mesh(meshGeo,mat);mesh.name=b.name;group.add(mesh);
  }
  return group;
}
