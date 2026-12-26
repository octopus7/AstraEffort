import * as THREE from 'three';

// 함몰된 계단. Free-standing ruined flight, 3.24 m wide, 3.60 m run.
// Place at floor level. The sound end at -Z meets a landing at y = 1.89 m.
export const view = [.345,.68,1];

export function createProp(){
  const group = new THREE.Group();
  group.name='함몰된 계단';
  let seed = 22947;
  const rnd=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const choose=arr=>arr[Math.floor(rnd()*arr.length)];
  const {sin,cos,PI}=Math;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const color=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);
  const mesh=(name,roughness)=>({p:[],u:[],c:[],material:
    new THREE.MeshStandardMaterial({name,roughness,side:THREE.DoubleSide,vertexColors:true})});
  const stone=mesh('Hand-hewn limestone | worn arrises',.89);
  const dark=mesh('Weathered blue gray masonry and mortar',.97);
  const plants=mesh('Soft moss, creeping ivy and ferns',.84);
  const palette=['#989990','#a6a59a','#a4a296','#aaa693','#949991','#a19d92','#94968e'];
  const base=['#717878','#73797a','#828680','#777c7b','#81807b'];
  const moss=['#6b873b','#80943c','#7e8d38','#647f38','#8b9d43'];
  const crack=color('#454440');
  function tri(m,a,b,c,ca,cb=ca,cc=ca) {
    m.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    m.c.push(...ca.toArray(),...cb.toArray(),...cc.toArray());
    m.u.push(0,0,a.distanceTo(b),0,0,a.distanceTo(c));
  }
  function quad(m,a,b,c,d,ca,cb=ca,cc=ca,cd=ca){
    tri(m,a,b,d,ca,cb,cd);
    tri(m,b,c,d,cb,cc,cd);
  }
  function polygon(m,q,cols,reverse=false) {
    const poly=q.map(v=>new THREE.Vector2(v.x,v.z));
    const idx=THREE.ShapeUtils.triangulateShape(poly,[]);
    for(const [a,b,c] of idx) {
      if(reverse) tri(m,q[a],q[b],q[c],cols[a],cols[b],cols[c]);
      else tri(m,q[a],q[c],q[b],cols[a],cols[c],cols[b]);
    }
  }
  // The slab is defined in its own tread plane. The same local coordinate
  // system places chips and lichen on surfaces as they tip into the cavity.
  function block(x,y,z,w,h,d,opts={}) {
    const {body=false,edge=false,chip=false,fault=0,rot=[0,0,0],dirt=1}=opts;
    const mat=body?dark:stone;
    const col=opts.tint || choose(body?base:palette);
    const bevel=Math.min(opts.bevel??(chip?.019:body?.018:.032),w*.122,h*.22,d*.125);
    const W=w*.5,D=d*.5;
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot,'YXZ'));
    const to=(a,b,c)=>V(a,b,c).applyQuaternion(q).add(V(x,y,z));
    const tint=f=>color(col,f*dirt);
    function cut(){ return Math.min(W*.57,D*.53,rnd(1,chip?3.7:2.8)*bevel); }
    const p=[[-W+cut(),-D],[W-cut(),-D],[W,-D+cut()]];
    if(fault>0) p.push([W-rnd(.043,.12),-.34*D],[W+rnd(.01,.064),.18*D],[W-rnd(.04,.15),D*.59]);
    p.push([W,D-cut()],[W-cut(),D]);
    if(!body&&!chip&&rnd()<.72&&w>.35) {
      const at=rnd(-.51,.51)*W, span=rnd(.03,.066);
      p.push([at+span,D],[at+rnd(-.012,.016),D-rnd(.017,.051)],[at-span*.72,D]);
    }
    p.push([-W+cut(),D],[-W,D-cut()]);
    if(fault<0) p.push([-W+.08,D*.42],[-W-rnd(.01,.068),-.07*D],[-W+rnd(.065,.12),-.64*D]);
    p.push([-W,-D+cut()]);
    const wear=p.map(()=>rnd(.72,1.28));
    const outline=(b,yy)=>p.map(([a,c],i)=>to(a*(1-b*wear[i]/W),yy,c*(1-b*wear[i]/D)));
    const rings=[outline(bevel*.74,-h),outline(0,-h+bevel),outline(0,-bevel),outline(bevel,0)];
    const shades=[.48,.65,.89,1.08];
    for(let j=0;j<3;j++) for(let k=0;k<p.length;k++) {
      const n=(k+1)%p.length;
      const v=j===2?rnd(.89,1.21):rnd(.89,1.06);
      const lo=tint(v*shades[j]), hi=tint(v*shades[j+1]);
      quad(mat,rings[j][k],rings[j+1][k],rings[j+1][n],rings[j][n],lo,hi,hi,lo);
    }
    const tops=p.map(([a,c])=>tint((edge?1.06:1)+.04*a/W+.065*c/D+rnd(-.036,.036)));
    polygon(mat,rings[3],tops);
    polygon(mat,rings[0],p.map(()=>tint(.51)),true);
    if(!chip&&!body){
      // Warm weathering in the top plane, with a few fine branching fractures
      // carried down the bullnose of the most damaged steps.
      for(let i=0;i<4;i++){
        const a=rnd(-.51,.51)*W,b=rnd(-.47,.47)*D,l=rnd(.04,.22)*W,t=rnd(.012,.041);
        const tone=tint(rnd(.85,1.15));
        quad(mat,to(a-l,.001,b),to(a,.001,b+t),to(a+l,.001,b+.003),to(a+l*.35,.001,b-t*.21),tone);
      }
      if((fault||rnd()<.42)&&w>.36){
        const at=(fault?fault*rnd(.1,.44):rnd(-.41,.41))*W;
        const end=at+rnd(-.19,.19)*W;
        const pts=[[at,-h*.73,D+.001],[at-.008,-bevel,D+.001],
          [at,.002,D-bevel*1.35],[end-.021,.002,.41*D],[end+.025,.002,.22*D],
          [end-.039,.002,-.45*D]];
        const trace=(a,b,r,s)=>{
          const [ax,ay,az]=a,[bx,by,bz]=b;
          quad(mat,to(ax-r,ay,az),to(ax+r,ay,az),to(bx+s,by,bz),to(bx-s,by,bz),crack);
          quad(mat,to(ax+r,ay,az),to(ax+r*2.2,ay,az),to(bx+s*2.2,by,bz),to(bx+s,by,bz),tint(1.36));
        };
        const width=[.001,.008,.013,.009,.007,.0004];
        for(let i=0;i<pts.length-1;i++) trace(pts[i],pts[i+1],width[i],width[i+1]);
        trace(pts[3],[end+.122,.002,-.13*D],.004,.0002);
      }
    }
    return to;
  }
  function lump(p,w,h,d,green=false,tone=null){
    const mat=green?plants:stone, hue=tone??choose(green?moss:palette);
    const {x,y,z}=p,count=green?7:5, off=rnd(0,6);
    const rim=[],top=[];
    for(let i=0;i<count;i++){
      const a=off+i*2*PI/count,r=rnd(.75,1.14);
      rim.push(V(x+sin(a)*r*w,y,z+cos(a)*r*d));
      top.push(V(x+sin(a)*r*w*.69+.09*w,y+rnd(.5,.98)*h,z+cos(a)*r*d*.71));
    }
    const cap=V(x,y+h,z),bot=V(x,y-h*.2,z);
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      const lo=color(hue,.53),hi=color(hue,rnd(.77,1.04));
      quad(mat,rim[i],rim[j],top[j],top[i],lo,lo,hi,hi);
      tri(mat,top[i],top[j],cap,hi,hi,color(hue,1.17));
      tri(mat,rim[i],bot,rim[j],lo);
    }
  }
  function mossPatch(p,w,d){
    lump(p,w,.044,d,true);
    for(let i=0;i<6;i++){
      const a=rnd(-w,w),b=rnd(-d,d);
      lump(p.clone().add(V(a,.007,b)),rnd(.019,.079),rnd(.012,.068),rnd(.037,.088),true);
    }
  }
  function leaves(p,sz,n=8) {
    for(let j=0;j<n;j++){
      const angle=2*PI*(j+rnd(0,.72))/n;
      const h=sz*rnd(.65,1.26),w=sz*rnd(.073,.136);
      const forward=V(sin(angle),0,cos(angle)),side=V(cos(angle),0,-sin(angle));
      const bow=sz*rnd(.41,.99);
      const root=color('#364924'),mid=color(choose(['#659033','#738f38','#579343'])),tip=color('#b5c553');
      let L=p,R=p,K=p;
      for(let i=1;i<=3;i++){
        const v=i/3, r=p.clone().addScaledVector(forward,bow*v*v);
        r.y+=h*(v*1.63-v**3*.79);
        const extent=w*(1-v**3),l=r.clone().addScaledVector(side,extent),b=r.clone().addScaledVector(side,-extent);
        const k=r.clone().addScaledVector(forward,-.46*extent);
        const shade=i===1?root:mid, tone=i===3?tip:mid;
        quad(plants,L,K,k,l,shade,shade,tone,tone);
        quad(plants,K,R,b,k,shade,shade,tone.clone().multiplyScalar(.74),tone);
        L=l;R=b;K=k;
      }
    }
  }
  const rise=.21,run=.4;
  const level=j=>(j+1)*rise,front=j=>1.8-j*run;
  function masonry(left,right,back,near,y,ns,opts){
    let a=left;
    for(let k=0;k<ns;k++) {
      const b=k===ns-1?right:left+(right-left)*(k+1+rnd(-.27,.27))/ns;
      block((a+b)*.5,y,(back+near)*.5,b-a-.009,.208,near-back-.008,opts);
      a=b;
    }
  }
  // Footings and retaining cheeks. A wedge of missing rubble opens toward
  // the front of the flight rather than leaving a solid underneath the break.
  for(let j=0;j<8;j++){
    const y=level(j), f=front(j+1);
    const n=Math.ceil((f+1.8)/.89);
    const inner=.656+(j%2?.14:-.13);
    for(const side of [-1,1]) {
      for(let i=0;i<n;i++){
        const d=(f+1.8)/n,stagger=j%2?.206:-.167;
        const a=f-d*i+(i>0?stagger:0),b=f-d*(i+1)+(i<n-1?stagger:0);
        block(side*(1.616+inner)/2,y,(a+b)/2,1.616-inner,.21,a-b-.012,
          {body:true,dirt:.63+.032*j});
      }
    }
    const offset=[1,3,5,6,7,8,8,8][j];
    const end=front(offset);
    if(end> -1.79) masonry(-inner,inner,-1.8,end,y,j%2?2:1,
      {body:true,dirt:.46+.038*j});
  }
  const gaps=[[0,0],[0,0],[-.47,.23],[-.60,.58],[-.76,.83],[-.53,.82],[-.33,.81],[-.2,.45],[0,0]];
  for(let j=0;j<9;j++){
    const y=level(j), f=front(j)+.012,z=f-.202,[a,b]=gaps[j];
    if(a===b) masonry(-1.295,1.295,f-.41,f,y,j===1?4:3,{edge:true});
    else {
      for(const side of [-1,1]){
        const edge=side<0?a:b;
        const angle=side*(j===4?.13:rnd(.029,.089));
        const w=1.29-Math.abs(edge);
        block((side*1.292+edge)*.5,y-Math.abs(angle)*w*.45,z,w,.202,.410,
          {fault:-side,rot:[rnd(-.048,.049),rnd(-.039,.042),angle]});
      }
    }
    // Segmented coping. The right-hand stringer has lost two of its stones.
    for(const s of [-1,1]){
      const broken=s>0&&(j===3||j===4);
      const lift=broken?.014:rnd(.104,.127),x=s*1.459;
      block(x,y+lift,z-.012,.322,.21+lift,.397,
        {edge:true,rot:[rnd(-.022,.022),rnd(-.016,.016),s*rnd(-.055,.013)],
          tint:choose(['#9b9685','#b1a994','#a49f8c','#a5a693'])});
      if(!broken){
        block(x,y+lift+.065,z-.006,.362,.077,.424,
          {bevel:.022,edge:true,tint:choose(['#b1aa93','#b3ad98','#ada997'])});
      }
      if((j+3*s)%4===0||j===8&&s<0){
        mossPatch(V(x-s*.094,y+lift+.056,z),.176,.102);
        leaves(V(x-s*.115,y+lift+.069,z),.184,7);
      }
    }
  }

  // Fallen treads, heaved ends and the deeper shadowed fragments below.
  const broken=[
    [-.17,.489,.816,.719,.35,-.19,.059,-.129],
    [.02,.517,.472,.78,.39,-.145,-.067,.039],
    [-.34,.686,.086,.537,.361,-.269,.1,-.43],
    [.283,.642,.151,.629,.34,.234,-.17,.25],
    [-.12,.818,-.341,.72,.385,-.448,.239,-.218],
    [.486,.964,-.393,.527,.425,-.319,-.235,.531],
    [.243,1.178,-.772,.94,.43,-.709,.178,.473],
    [.09,1.474,-1.161,.715,.472,-.722,-.09,-.257],
    [-.66,1.023,-.521,.33,.496,-.25,.366,-.609],
    [.03,.903,-.035,.303,.376,-.59,-.11,.76]
  ];
  for(const [x,y,z,w,d,rx,ry,rz] of broken){
    const to=block(x,y,z,w,.193,d,{fault:x<0?1:-1,rot:[-rx,ry,rz],dirt:rnd(.58,.86)});
    for(let i=0;i<7;i++) {
      const r=rnd(.014,.089);
      lump(to(rnd(-w*.38,w*.38),.003,rnd(-.26,.26)*d),r,r*rnd(.4,.9),r*.81,false,choose(base));
    }
  }
  for(const j of [0,1,2,3,4,6,7,8]){
    const a=gaps[j],y=level(j),z=front(j)-.21;
    for(const s of [-1,1]) {
      const x=s*1.212, near=1.19-Math.abs(a[s<0?0:1]);
      const h=y-(a[0]!==a[1]?.025:0);
      if(rnd()<.65||j===0) {
        mossPatch(V(x,h,z-.058),.16,.103);
        if(rnd()<.62) leaves(V(x,h,z-.074),rnd(.144,.296));
      }
      for(let k=0;k<5;k++) {
        const w=rnd(.015,.057);
        lump(V(x-s*near*rnd(0,.75),h-.006,z+rnd(-.162,.13)),w,w*.68,w*.76);
      }
    }
  }
  for(const s of [-1,1]){
    const x=s*1.48;
    for(let k=0;k<12;k++){
      const w=rnd(.026,.147);
      lump(V(x+rnd(-.351,.318),.2*w,1.8+rnd(-.066,.223)),w,w*.86,w*.85);
    }
    mossPatch(V(x,.021,1.799),.221,.11);
    leaves(V(x+s*.082,.021,1.867),rnd(.291,.455),13);
    for(const j of [2,4,7]){
      const z=front(j)-.042;
      mossPatch(V(1.628*s,.019,z),.162,.229);
      leaves(V(1.651*s,.017,z),rnd(.177,.42),11);
    }
  }
  // Rubble bedding that has settled in the void under the tilted blocks.
  for(let j=0;j<7;j++){
    const z=.862-j*.35, y=[.356,.389,.463,.56,.802,1.01,1.22][j];
    for(let k=0;k<6;k++){
      const x=-.651+k*.254+rnd(-.048,.045);
      const top=y+.265*Math.abs(x)+rnd(-.058,.064);
      block(x,top,z+rnd(-.059,.059),rnd(.28,.411),.263,.439,
        {chip:true,body:true,dirt:rnd(.26,.55),rot:[rnd(.02,.51),rnd(-.28,.26),rnd(-.42,.42)]});
      for(let l=0;l<4;l++) {
        const r=rnd(.048,.156);
        lump(V(x+rnd(-.107,.118),top-.007,z+rnd(-.156,.149)),r,r*rnd(.52,1.14),r*.84,
          false,choose(['#595751','#716c64','#726a59','#706752','#777a6b']));
      }
    }
  }
  // Trailing ivy follows the outer wall and curls over its coping.
  function ivy(x,y,z,len,side=1) {
    for(let i=0;i<len;i++) {
      const v=i/len, r=(1-v*.49)*rnd(.063,.124);
      const dir=i%2?1:-1;
      const k=V(x+side*.016*cos(i*3),y-i*.069,z+sin(i*.54)*.044);
      const point=(a,b,c)=>k.clone().add(V(c*r*side,b*r,a*r*dir));
      const root=point(-.22,.34,-.21), end=point(.66,-1.13,.18), mid=point(.42,-.28,.49);
      const m=color(choose(['#4c6c30','#5e7d2e','#71933b','#85a241']));
      for(const s of [-1,1]){
        const tip=point(.37+s*.66,-.13+s*.19,.23);
        const knuckle=point(.14+s*.37,.41+s*.13,.11);
        const hi=color(m,s<0?.72:1.24);
        quad(plants,root,knuckle,tip,mid,m,hi,m,hi);
        tri(plants,mid,tip,end,hi,m,color(m,1.54));
      }
    }
  }
  for(const [j,l] of [[7,15],[6,8],[4,9],[2,5]]) {
    const h=level(j)+(j===4?0:.158),z=front(j)-.27;
    mossPatch(V(1.561,h,z),.127,.178);
    ivy(1.636,h,z,l);
    ivy(1.652,h-.043,z+.106,Math.ceil(l*.61));
  }
  ivy(-1.631,1.631,-.88,14,-1);
  for(const m of [stone,dark,plants]){
    for(let i=1;i<m.p.length;i+=3)m.p[i]=Math.max(0,m.p[i]);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.u,2));
    g.computeVertexNormals();
    group.add(new THREE.Mesh(g,m.material));
  }
  return group;
}
