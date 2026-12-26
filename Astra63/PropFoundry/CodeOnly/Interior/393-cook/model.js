import * as THREE from 'three';

// 점토 덮개 화덕. Ground plane y=0, centred on the hearth, stoke from +Z.
export const view=[.515,.335,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='점토 덮개 화덕';
  const C=c=>new THREE.Color(c);
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const {PI,sin,cos,hypot,abs,max,min,pow}=Math, tau=PI*2;
  let seed=393;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const choose=a=>a[Math.floor(rand()*a.length)];
  const scale=(c,k)=>c.clone().multiplyScalar(k);
  const lerp=(a,b,t)=>a+(b-a)*t;
  function wash(){
    if(typeof document==='undefined')return null;
    const el=document.createElement('canvas');
    el.width=el.height=512;
    const ctx=el.getContext('2d');
    ctx.fillStyle='#f6f3ec';ctx.fillRect(0,0,512,512);
    for(let i=0;i<610;i++){
      const x=rand()*512, y=rand()*512,r=range(5,45);
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,rand()<.49?'rgba(97,65,48,.15)':'rgba(255,253,240,.4)');
      g.addColorStop(1,'rgba(248,238,227,0)');
      ctx.fillStyle=g;
      ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let j=0;j<1450;j++){
      const x=rand()*512,y=rand()*512,dx=range(4,69),dy=range(-7,6);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+dx*.5,y+dy,x+dx,y+dy*.7);
      ctx.lineWidth=range(.35,1.9);
      ctx.strokeStyle=rand()<.64?'rgba(87,53,35,.072)':'rgba(255,255,247,.4)';
      ctx.stroke();
    }
    const map=new THREE.CanvasTexture(el);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;
    return map;
  }
  const slip=wash(), batches=[];
  function batch(name,roughness,map=slip){
    const obj={mat:new THREE.MeshStandardMaterial({roughness,vertexColors:true,side:THREE.DoubleSide,map}),
      p:[],i:[],col:[],uv:[]};
    obj.mat.name=name;
    batches.push(obj);
    return obj;
  }
  const clay=batch('Straw-tempered ochre clay',.86);
  const lid=batch('Thrown red clay cover and cream slip',.55);
  const sandstone=batch('Smoke-darkened hearthstones',.82);
  const bricks=batch('Hand-cut terracotta arch',.8);
  const ash=batch('Ash, charcoal and beech bark',.93);
  const coal=batch('Banked coals',.83,null);
  coal.mat.emissive.set(0xe13b08);
  coal.mat.emissiveIntensity=.85;
  function vertex(m,[x,y,z],col,u=x+z*.43,v=y-z*.76){
    m.p.push(x,y,z);
    // A warm reflected wash stays inside the throat and on the cut ends of the logs.
    const warmth=m===coal?0:Math.exp(-((x*x/.068)+(y-.283)**2/.05+(z-.404)**2/.10));
    m.col.push(col.r+warmth*(m===ash?.14:.36),col.g+warmth*.042,col.b+warmth*.006);
    m.uv.push(u,v);
    return m.p.length/3-1;
  }
  function strip(m,a,b,loop=false){
    for(let i=0;i<a.length-(loop?0:1);i++){
      const j=(i+1)%a.length;
      if(a[i]!==a[j])m.i.push(a[i],a[j],b[j]);
      if(b[i]!==b[j])m.i.push(a[i],b[j],b[i]);
    }
  }
  function cap(m,ids,center){
    for(let i=0;i<ids.length;i++)m.i.push(center,ids[i],ids[(i+1)%ids.length]);
  }
  function spin(m,profile,n=48,ox=0,oz=0){
    let a;
    for(const [y,r,tint] of profile){
      const b=[];
      for(let i=0;i<n;i++){
        if(r===0&&i){b.push(b[0]);continue;}
        const theta=tau*i/n;
        const k=r*(1+.0031*sin(theta*3+.1)+.0019*cos(theta*7+y));
        b.push(vertex(m,[ox+k*sin(theta),y,oz+k*cos(theta)],scale(C(tint),.98+.025*sin(theta*5))));
      }
      if(a)strip(m,a,b,true);
      a=b;
    }
  }
  // Cut stone and brick from a chamfered polygon. Local depth can point up or forward.
  function inset(poly,w){
    const n=poly.length;
    const sign=poly.reduce((a,[x,y],i)=>a+x*poly[(i+1)%n][1]-y*poly[(i+1)%n][0],0)>0?-1:1;
    return poly.map(([x,y],i)=>{
      const [ax,ay]=poly[(i+n-1)%n],[bx,by]=poly[(i+1)%n];
      const l=hypot(x-ax,y-ay),r=hypot(x-bx,y-by);
      const nx=(y-ay)/l,ny=(ax-x)/l,mx=(by-y)/r,my=(x-bx)/r;
      const f=w*sign/max(.42,1+nx*mx+ny*my);
      return [x+(nx+mx)*f,y+(ny+my)*f];
    });
  }
  const up=(x,z,y)=>[x,y,z],facing=(x,y,z)=>[x,y,z];
  function dress(m,p,lo,hi,bevel,hex,axis=facing){
    const color=C(hex);
    const rings=[[lo,bevel,.54],[lo+bevel,0,.64],[hi-bevel,0,.84],[hi-bevel*.3,bevel*.3,1.08],[hi,bevel,1.12]];
    let a;
    for(const [z,r,v] of rings){
      const row=inset(p,r).map(([x,y])=>vertex(m,axis(x,y,z),scale(color,v)));
      if(a)strip(m,a,row,true);
      a=row;
    }
    for(const z of [lo,hi]){
      const pts=inset(p,bevel),col=scale(color,z===lo?.48:1);
      const center=pts.reduce(([a,b],[x,y])=>[a+x/pts.length,b+y/pts.length],[0,0]);
      const row=pts.map(([x,y])=>vertex(m,axis(x,y,z),scale(col,.97)));
      cap(m,row,vertex(m,axis(center[0],center[1],z),scale(col,1.06)));
    }
  }
  const rect=(x0,y0,x1,y1,r)=>[[x0+r,y0],[x1-r,y0],[x1,y0+r],[x1,y1-r],[x1-r,y1],[x0+r,y1],[x0,y1-r],[x0,y0+r]];
  // Fieldstone sockets and projecting loading shelf.
  spin(sandstone,[[0,0,0x362925],[0,.593,0x4d3b2c],[.144,.598,0x574339],[.163,.568,0x674d39],
    [.176,.527,0x765343],[.182,.4,0x482823],[.183,0,0x51261b]]);
  const stones=[0x71665f,0x8d7d72,0x837469,0x907768,0x836954,0x77685c];
  for(let j=0;j<14;j++){
    const a=(j-.5)*tau/14+.007,b=(j+.5)*tau/14-.007,r=range(.618,.651);
    const xy=(a,l)=>[sin(a)*l,cos(a)*l];
    dress(sandstone,[xy(a,.463),xy(a,r-.034),xy(a+.046,r),xy((a+b)*.5,r+.006),
      xy(b-.043,r-.004),xy(b,r-.035),xy(b,.463)],0,range(.147,.16),.014,choose(stones),up);
  }
  dress(sandstone,rect(-.437,.26,.437,.78,.061),.112,.19,.016,0xaf8861,up);
  for(const s of [-1,1]){
    const x=.224*s;
    dress(sandstone,rect(x-.196,.404,x+.196,.727,.035),0,.121,.012,0x826451,up);
  }
  // The firebox has a real throat cut through both skins. Angular spacing changes
  // with the circular arch so there are no triangles stretched across its mouth.
  const shellProfile=[
    [.157,.554,0x6a3b2a],[.168,.571,0x905133],[.184,.59,0xb96b3d],[.217,.595,0xc67b47],
    [.233,.593,0xbd6b3b],[.239,.588,0x9d5130],[.249,.582,0xc57c4e],[.281,.585,0xd39a5e],
    [.333,.589,0xe3b575],[.396,.59,0xe6b978],[.45,.586,0xe7b978],[.505,.58,0xeac183],
    [.576,.563,0xe6b979],[.613,.55,0xe7ba7e],[.645,.533,0xe7b777],[.669,.519,0xe1b174],
    [.686,.508,0xe2b475],[.698,.5,0xdeac70],[.703,.496,0xddab70],[.706,.494,0xdeac71],
    [.74,.466,0xdca568],[.77,.435,0xc99359],[.794,.406,0xbc8253],[.811,.376,0xb37945],
    [.818,.352,0x99562f],[.841,.347,0x774023],[.853,.327,0x4e2b20],[.847,.284,0x34211e]];
  function warp(a,y){
    return .003*sin(a*4+6*y)+.0028*sin(a*7.0-3*y)+.001*cos(a*13+2*y);
  }
  function throat(profile,interior){
    let last;
    for(const [y,r,tint] of profile){
      const k=max(0,(y-.396)/.31);
      const opening=k>=1?0:Math.asin(.31*Math.sqrt(1-k*k)/r);
      const row=[];
      for(let i=0;i<=64;i++){
        const a=opening+(tau-2*opening)*i/64;
        const size=r+warp(a,y);
        const wave=1+.037*sin(6*a+y*10)+.023*cos(10*a+y*8);
        const x=size*sin(a),z=size*cos(a);
        const soot=max(0,cos(a))**7*max(0,1-abs(y-.706)*5);
        const tintHere=scale(C(tint),wave*(interior?1:(1-.64*soot)));
        row.push(vertex(clay,[x,y,z],tintHere,a/tau*4,y*1.37));
      }
      if(last)strip(clay,last,row);
      last=row;
    }
  }
  throat(shellProfile,false);
  throat(shellProfile.filter(([y])=>y<.82).map(([y,r])=>[y,r-.09,y<.42?0x59251b:0x321d19])
    .concat([[.835,.284,0x30201d],[.847,.284,0x362320]]),true);
  // Double clay collar, warm brick-red apron and overhanging lid.
  spin(bricks,[[.811,.338,0x72391f],[.815,.37,0x8b4326],[.824,.378,0xbc683c],[.85,.376,0xb85931],
    [.859,.362,0xcf7b42],[.86,.328,0x714027],[.868,.324,0x493124]]);
  spin(lid,[[.854,0,0x2e1d1b],[.856,.319,0x623324],[.866,.349,0x70351f],[.868,.388,0x9b452a],
    [.878,.403,0xc16337],[.889,.41,0xcd6939],[.904,.41,0xd87949],[.915,.397,0xe29356],
    [.918,.38,0xb15934],[.922,.366,0x9c4124],[.933,.354,0xb65730],[.949,.34,0xce6a3e],
    [.954,.333,0xd27445],[.957,.329,0xf0bb7a],[.962,.322,0xfbd394],[.965,.318,0xd77d4c],
    [.985,.284,0xcf6238],[1.006,.238,0xc45d35],[1.024,.172,0xd37440],[1.034,.113,0xbd562e],
    [1.041,.087,0x8c402b],[1.043,0,0xa2462b]],56);
  // Thrown loop handle with pressed-in ears at each foot.
  const handlePath=t=>{
    const a=PI*t;
    return V(-.121*cos(a),1.014+.157*sin(a),.005*sin(2*a));
  };
  let section;
  for(let j=0;j<=24;j++){
    const t=j/24, p=handlePath(t);
    const tangent=handlePath(t+.001).sub(handlePath(t-.001)).normalize();
    const perpendicular=V(-tangent.y,tangent.x,0),r=.032+.015*pow(abs(cos(t*PI)),6);
    const ring=[];
    for(let i=0;i<10;i++){
      const a=i*tau/10,q=p.clone().addScaledVector(perpendicular,r*cos(a));
      q.z+=r*sin(a)*1.15;
      ring.push(vertex(lid,q.toArray(),C(0xb75832).lerp(C(0xe29b57),.42+.37*cos(a)+.12*sin(t*PI))));
    }
    if(section)strip(lid,section,ring,true);
    section=ring;
  }
  for(const s of [-1,1])spin(lid,[[1.022,.057,0x7d3522],[1.031,.059,0xa14b2a],
    [1.046,.052,0xd67e48],[1.052,.042,0xb65831],[1.054,.031,0xa44f2e]],20,.121*s);
  const baked=[0xb35b37,0xbd7045,0xb75933,0xc7774a,0xa95232,0xb56137];
  for(const s of [-1,1]){
    dress(bricks,rect(.291,.188,.38,.409,.008).map(([x,y])=>[s*x,y]),.238,.64,.004,0x713d2d);
    for(let i=0;i<2;i++){
      const y=.19+i*.105;
      dress(bricks,rect(.277,y,.403,y+.104,.014).map(([x,y])=>[s*x,y]),.243,range(.653,.668),.009,choose(baked));
    }
  }
  // Tapered voussoirs and a slightly larger limestone keystone.
  for(const z of [.244,.63]){
    let prev;
    for(let j=0;j<=36;j++){
      const t=j*PI/36;
      const row=[.286,.379].map(r=>vertex(bricks,[r*cos(t),.397+r*sin(t),z],C(0x78422a)));
      if(prev)strip(bricks,prev,row);
      prev=row;
    }
  }
  for(let i=0;i<9;i++){
    const a=i*PI/9+.003,b=(i+1)*PI/9-.003;
    const ri=range(.274,.28),ro=i===4?.41:range(.392,.404);
    const polar=(a,r)=>[cos(a)*r,.397+sin(a)*r];
    const poly=[polar(a,ri+.012),polar(a,ro-.014),polar(a+.032,ro),polar((a+b)*.5,ro+.004),
      polar(b-.032,ro),polar(b,ro-.014),polar(b,ri+.012),polar(b-.03,ri),polar(a+.03,ri)];
    dress(bricks,poly,.216,i===4?.685:range(.653,.669),.009,i===4?0xd38b57:choose(baked));
  }
  // Fine, broken shrinkage marks run around the shell, following its curvature.
  function skin(a,y,offset=0){
    const i=shellProfile.findIndex(v=>v[0]>=y);
    const [a0,r0]=shellProfile[i-1], [a1,r1]=shellProfile[i];
    const r=lerp(r0,r1,(y-a0)/(a1-a0))+warp(a,y)+offset;
    return [r*sin(a),y,r*cos(a)];
  }
  function fissure(nodes,w){
    let row;
    nodes.forEach(([a,y],j)=>{
      const k=w*(.12+.88*sin(PI*j/(nodes.length-1)));
      const next=[vertex(clay,skin(a-k,y,.0015),C(0x8a5032)),vertex(clay,skin(a+k,y,.0017),C(0xad6b3c)),
        vertex(clay,skin(a+k*2,y,.0015),C(0xf3cd89))];
      if(row)strip(clay,row,next);
      row=next;
    });
  }
  fissure([[1.27,.68],[1.31,.642],[1.294,.618],[1.34,.585],[1.337,.563],[1.43,.514],[1.447,.486]],.0035);
  fissure([[1.337,.563],[1.32,.532],[1.28,.513],[1.267,.486]],.0023);
  fissure([[-.85,.245],[-.84,.30],[-.9,.328],[-.90,.349],[-.941,.385]],.0035);
  fissure([[3.22,.48],[3.3,.51],[3.31,.56],[3.36,.592],[3.352,.616]],.0033);
  for(let i=0;i<31;i++){
    const a=range(.8,tau-.8), y=range(.266,.703), len=range(.016,.085);
    const row=[vertex(clay,skin(a,y,.0018),C(0xcf9352)),vertex(clay,skin(a+len*.38,y-.0032,.002),C(0xd19259)),
      vertex(clay,skin(a+len,y+.001,.0018),C(0xffcc87))];
    clay.i.push(...row);
  }
  // Embers and wood sit on the firebrick floor; there is no light or ground decal.
  function clod(x,y,z,r,m,color){
    let row;
    const n=7, width=range(.81,1.38);
    for(const [dy,k,v] of [[-.68,.44,.36],[-.17,1,.65],[.34,.86,1],[.83,0,1.21]]){
      const ring=[];
      for(let i=0;i<n;i++){
        const a=i*tau/n,d=range(.86,1.13)*r*k;
        if(!k&&i){ring.push(ring[0]);continue;}
        ring.push(vertex(m,[x+d*sin(a)*width,y+r*dy,z+d*cos(a)],scale(C(color),v)));
      }
      if(row)strip(m,row,ring,true);
      row=ring;
    }
  }
  for(let j=0;j<66;j++){
    const x=range(-.23,.23), z=range(.08,.643), r=range(.014,.042);
    const hot=rand()<.53;
    clod(x,.192+r*.44,z,r,hot?coal:ash,hot?choose([0xff6218,0xff981c,0xe9440b]):choose([0x39251f,0x5c3c30,0x77503f]));
  }
  for(let i=0;i<17;i++){
    const r=range(.004,.011);
    clod(range(-.273,.274),.19+r*.39,range(.62,.736),r,ash,choose([0x49332a,0x8d745b,0x756153]));
  }
  function log(a,b,radius){
    const d=b.clone().sub(a).normalize(),u=V().crossVectors(d,V(0,1,0)).normalize();
    const v=V().crossVectors(d,u),n=11;
    const side=Array.from({length:n},()=>[range(.86,1.09),choose([0x36241e,0x533026,0x684030,0x49281d,0x995032])]);
    const point=(j,t,k)=>a.clone().lerp(b,t).addScaledVector(u,radius*k*sin(tau*j/n)).addScaledVector(v,radius*k*cos(tau*j/n)).toArray();
    let ring;
    const sections=[];
    for(const [t,r] of [[0,.87],[.08,1],[.64,.96],[.94,1],[1,.89]]){
      const next=side.map(([l,c],j)=>vertex(ash,point(j,t,l*r),scale(C(c),.73+.35*t)));
      sections.push([t,r]);
      if(ring)strip(ash,ring,next,true);
      ring=next;
    }
    for(const t of [0,1]){
      const ring=side.map(([l],j)=>vertex(ash,point(j,t,.89*l),C(0x4d271b)));
      const core=side.map(([l],j)=>vertex(ash,point(j,t,.72*l),C(0xc88755)));
      strip(ash,ring,core,true);
      cap(ash,core,vertex(ash,point(0,t,0),C(0x89432b)));
    }
    for(const rad of [.26,.51]){
      const rings=[rad,rad+.038].map(r=>side.map(([l],j)=>vertex(ash,point(j,1.002,r*l),C(0x753d2a))));
      strip(ash,rings[0],rings[1],true);
    }
    for(const j of [2,7,10]){
      const p=vertex(ash,point(j,1.005,.72),C(0x301c15));
      const q=vertex(ash,point(j+.25,1.005,.71),C(0x342017));
      const r=vertex(ash,point(j+.47,1.005,.1),C(0x552b1b));
      ash.i.push(p,q,r);
    }
    // Chiselled bark lines and a few embers caught between ridges.
    const face=(j,u,t)=>{
      const at=sections.findIndex(([k])=>k>=t);
      const [t0,r0]=sections[at-1],[t1,r1]=sections[at];
      const k=lerp(r0,r1,(t-t0)/(t1-t0))+.012;
      const p=point(j,t,k*side[j][0]),q=point(j+1,t,k*side[(j+1)%n][0]);
      return p.map((c,i)=>lerp(c,q[i],u));
    };
    for(let j=0;j<n;j++){
      let row;
      for(const [t,u,w] of [[.024,.6,0],[.09,.64,.11],[.32,.34,.17],[.46,.55,.087],[.64,.39,.15],[.89,.36,.106],[.94,.44,.13],[.976,.33,0]]){
        const next=[vertex(ash,face(j,u-w,t),C(0x1d1410)),vertex(ash,face(j,u+w,t),C(0x492619))];
        if(row)strip(ash,row,next);
        row=next;
      }
    }
    for(let i=0;i<4;i++){
      const j=Math.floor(rand()*n),t=range(.12,.62);
      const p=vertex(coal,face(j,.21,t),C(0xe4460d));
      const q=vertex(coal,face(j,.39,t+.18),C(0xf46c0a));
      const r=vertex(coal,face(j,.19,t+.26),C(0xd44d0a));
      coal.i.push(p,q,r);
    }
  }
  log(V(-.21,.259,.107),V(-.147,.254,.583),.063);
  log(V(.21,.256,.163),V(.076,.25,.566),.057);
  log(V(-.197,.328,.223),V(.155,.326,.426),.047);
  // Short tongues of flame, shaped from three nested sweeps.
  function flame(x,z,h,r,lean){
    let ring;
    for(const [k,f,c] of [[0,.78,0xc92507],[.27,1,0xff8115],[.52,.68,0xffb92d],[.79,.41,0xff7411],[1,0,0xff5a07]]){
      const next=[];
      for(let i=0;i<8;i++){
        const a=i*tau/8;
        const a0=x+lean*k*k-r*.4*sin(tau*k);
        next.push(!f&&i?next[0]:vertex(coal,[a0+sin(a)*r*f,.224+k*h,z+cos(a)*r*f*.69],C(c)));
      }
      if(ring)strip(coal,ring,next,true);
      ring=next;
    }
  }
  flame(-.124,.204,.232,.056,.052);
  flame(.097,.188,.204,.059,-.015);
  flame(-.044,.264,.335,.075,.1);
  flame(.032,.31,.216,.049,-.057);
  for(const {mat,p,i,col,uv} of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(i);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name;
    mesh.castShadow=mesh.receiveShadow=true;
    root.add(mesh);
  }
  return root;
}
