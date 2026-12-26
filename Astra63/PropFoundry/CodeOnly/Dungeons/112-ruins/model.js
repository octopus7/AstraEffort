import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(s,k=1)=>new THREE.Color(s).multiplyScalar(k);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const PI=Math.PI, TAU=2*PI;
function randomStream(seed){
  return (lo=0,hi=1)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return lo+(hi-lo)*seed/4294967296;
  };
}

// Batch the hand-painted triangles by surface finish.
function surface(root,name,roughness=.85,metalness=0,double=false){
  const xyz=[],rgb=[],uv=[],norm=[];
  function tri(a,b,c,ca,cb=ca,cc=ca,na,nb,nc){
    const n=V(0,0,0).subVectors(b,a).cross(V(0,0,0).subVectors(c,a));
    if(n.lengthSq()<1e-19) return;
    n.normalize();
    const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
    function add(p,col,N){
      xyz.push(p.x,p.y,p.z); rgb.push(col.r,col.g,col.b);
      norm.push(N.x,N.y,N.z);
      if(y>x&&y>z) uv.push(p.x,-p.z);
      else if(x>z) uv.push(-p.z,p.y);
      else uv.push(p.x,p.y);
    }
    add(a,ca,na||n); add(b,cb,nb||n); add(c,cc,nc||n);
  }
  function quad(a,b,c,d,c1,c2=c1,c3=c1,c4=c1){
    tri(a,b,c,c1,c2,c3);tri(a,c,d,c1,c3,c4);
  }
  function finish(){
    if(!xyz.length)return;
    const geo=new THREE.BufferGeometry();
    for(const [key,list,n] of [['position',xyz,3],['color',rgb,3],['normal',norm,3],['uv',uv,2]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(list,n));
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;
    root.add(mesh);
  }
  return {tri,quad,finish};
}

// Extrude a counterclockwise XY contour with a clipped arris on both faces.
function ashlar(batch,contour,z,d,bevel,tint,weather=true){
  const n=contour.length;
  const inner=contour.map(([x,y],i)=>{
    const a=contour[(i+n-1)%n],b=contour[(i+1)%n];
    const e=new THREE.Vector2(a[1]-y,x-a[0]).normalize();
    const f=new THREE.Vector2(y-b[1],b[0]-x).normalize();
    const m=bevel/Math.max(.57,1+e.dot(f));
    return [x+m*(e.x+f.x),y+m*(e.y+f.y)];
  });
  const tris=THREE.ShapeUtils.triangulateShape(inner.map(([x,y])=>new THREE.Vector2(x,y)),[]);
  const ys=contour.map(p=>p[1]), ymin=Math.min(...ys), yr=Math.max(...ys)-ymin;
  const shades=contour.map(([x,y])=>tint.clone().multiplyScalar(weather?.80+.24*(y-ymin)/yr+.032*Math.sin(47*x+38*y):1));
  let prev,prevC;
  for(const [pts,depth,lum] of [[inner,-d/2,1],[contour,-d/2+bevel,.96],[contour,d/2-bevel,.96],[inner,d/2,1]]){
    const ring=pts.map(([x,y])=>V(x,y,z+depth));
    const colors=shades.map(c=>C(c,lum));
    if(prev){
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        batch.quad(prev[i],prev[j],ring[j],ring[i],prevC[i],prevC[j],colors[j],colors[i]);
      }
    }
    if(pts===inner)for(const [a,b,c] of tris){
      if(depth>0)batch.tri(ring[a],ring[b],ring[c],colors[a],colors[b],colors[c]);
      else batch.tri(ring[a],ring[c],ring[b],colors[a],colors[c],colors[b]);
    }
    prev=ring;prevC=colors;
  }
}

function tendril(surface,points,base,tip,color,steps=10,sides=6){
  const curve=new THREE.CatmullRomCurve3(points);
  const frame=curve.computeFrenetFrames(steps,false);
  let prev;
  for(let i=0;i<=steps;i++){
    const t=i/steps,p=curve.getPointAt(t),r=base+(tip-base)*t, ring=[];
    for(let j=0;j<sides;j++){
      const a=TAU*j/sides;
      ring.push(p.clone().addScaledVector(frame.normals[i],r*Math.cos(a)).addScaledVector(frame.binormals[i],r*Math.sin(a)));
    }
    if(i){
      for(let j=0;j<sides;j++){
        const k=(j+1)%sides;
        surface.quad(prev[j],prev[k],ring[k],ring[j],color);
      }
    }
    prev=ring;
  }
  for(let i=2;i<sides;i++)surface.tri(prev[0],prev[i-1],prev[i],color);
  return curve;
}

// 4 m wall centered on XZ, floor at 0. The mortar core is .44 m deep.
// The clear opening is 1.22 m wide; the bottom of its sill is .76 m up.
export const view=[.45,.26,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='담쟁이 창문 벽';
  const rnd=randomStream(112683);
  const pick=a=>a[Math.floor(rnd(0,a.length))];
  const wall=surface(group,'Weathered dove-grey fieldstone',.93);
  const trim=surface(group,'Honed honey limestone',.82);
  const plants=surface(group,'Ivy, new growth and russet runners',.71,0,true);
  const moss=surface(group,'Cushion moss and lichen',.99,0,true);
  const stone=()=>C(pick([0x928c80,0xaaa392,0xa49f95,0x9a9287,0x858585,0xb7ad9b,0x8d8e89]),rnd(.94,1.04));
  const limestone=()=>C(pick([0xd6c2a2,0xc8b699,0xbba990,0xe2cfb0,0xd1bda0]),rnd(.97,1.05));
  const mortar=C(0x514d47);
  function rect(x,y,r,h,w) {
    return [[x+w,y],[r-w,y],[r,y+w],[r,h-w],[r-w,h],[x+w,h],[x,h-w],[x,y+w]];
  }
  function core(x,y,r,h) {
    ashlar(wall,[[x,y],[r,y],[r,h],[x,h]],0,.438,.005,mortar);
  }
  // A small gouge cuts out one corner of some faces. Tiny planes adjacent
  // to it pick up the different tone of the newly exposed limestone.
  function block(x,y,r,h,depth=.5,batch=wall,tint=stone(),bevel=.024,ragged=false){
    const f=rnd(-.007,.007),w=Math.min((r-x)*.22,(h-y)*.22);
    const corners=Array.from({length:4},()=>rnd(.022,w));
    if(ragged)corners[2]=Math.min(.135,.4*(r-x),.48*(h-y));
    const [a,b,c,d]=corners;
    const face=[[x+a,y],[r-b,y],[r,y+b],[r,h-c],[r-c,h-rnd(0,.009)],[x+d,h],[x,h-d],[x,y+a]];
    ashlar(batch,face,f,depth,bevel,tint);
    if(depth<.3 || r-x<.33 || h-y<.22)return;
    for(const sign of [-1,1]){
      const z=sign*(depth/2+.0009)+f;
      if(rnd()<.19){
        let p=V(rnd(x+.17,r-.15),h-bevel,z);
        let w=rnd(.005,.013);
        const slope=rnd(-.068,.068);
        for(let i=0;i<4;i++){
          const q=V(Math.max(x+.08,Math.min(r-.08,p.x+slope+rnd(-.058,.058))),p.y-rnd(.022,.049),z);
          const actual=i===3?0:w*.77;
          moss.quad(p,q,q.clone().add(V(actual,0,0)),p.clone().add(V(w,0,0)),C(tint,.42));
          p=q;w=actual;
        }
      }
      // Mineral inclusions in short broken bands along the bedding plane.
      for(let i=0;i<2;i++){
        const px=rnd(x+.09,r-.14),py=rnd(y+.09,h-.078),len=rnd(.024,.1);
        moss.quad(V(px,py,z),V(px+len*.3,py-.012,z),V(px+len,py+.004,z),V(px+len*.64,py+.015,z),C(tint,rnd(.60,.85)));
      }
    }
  }
  function course(y,xs){
    core(xs[0]+.051,y,xs.at(-1)-.051,y+.38);
    for(let i=1;i<xs.length;i++)
      block(xs[i-1]+.008,y+.007,xs[i]-.008,y+.373,rnd(.483,.517),wall,stone(),rnd(.018,.029),rnd()<.2);
  }
  course(0,[-2,-1.35,-.52,.19,1.05,2]);
  course(.38,[-2,-1.68,-.87,-.21,.52,1.33,2]);
  for(let i=2;i<6;i++){
    const y=.38*i;
    course(y,[-2,i%2?-1.31:-1.62,-.90]);
    course(y,[.90,i%2?1.59:1.29,2]);
  }
  // A ring of radial voussoirs. The keystone is tapered, projects forward
  // and the narrow inner course continues all the way down the jamb.
  const spring=2.28;
  function polar(r,a){return [r*Math.cos(a),spring+r*Math.sin(a)]}
  function sector(a,b,lo,hi,d,col,batch=trim,bevel=.016){
    const m=(a+b)/2;
    const poly=[polar(lo,a),polar(hi,a),polar(hi,m),polar(hi,b),polar(lo,b),polar(lo,m)];
    ashlar(batch,poly,0,d,bevel,col);
  }
  for(let i=0;i<11;i++){
    const a=i*PI/11,b=(i+1)*PI/11,key=i===5;
    sector(a,b,.62,.92,.441,mortar,wall,.003);
    sector(a+.009,b-.009,key?.552:.61,key?.988:.90,key?.718:rnd(.594,.626),key?C(0xe1ceae):limestone(),trim,.021);
    if(!key)sector(a+.014,b-.014,.61,.674,.653,C(0xd9c7a9),trim,.011);
  }
  for(const s of [-1,1]){
    const pillar=(y,h,inner,outer,depth,shade,b=.017)=>{
      const x=s===1?inner:-outer;
      block(x,y,x+outer-inner,h,depth,trim,shade,b);
    };
    core(s<0?-.95:.645,1,s<0?-.645:.95,2.27);
    pillar(.988,1.134,.567,.93,.662,limestone());
    for(let i=0;i<3;i++){
      const y=1.15+i*.317;
      pillar(y,y+.304,.61,.90,.606,limestone(),.023);
      ashlar(trim,rect(s===1?.61:-.677,y+.009,s===1?.677:-.61,y+.294,.01),0,.65,.009,C(0xd6c1a1));
    }
    pillar(2.101,2.164,.579,.918,.643,C(0xaa967a),.011);
    pillar(2.165,2.273,.538,.959,.694,limestone(),.014);
  }
  // Projecting two-step sill.
  ashlar(trim,rect(-.924,.764,.924,.867,.035),0,.66,.021,C(0xb5a48a));
  ashlar(trim,[[-.981,.863],[.984,.863],[1.012,.906],[.986,.982],[-.982,.982],[-1.013,.923]],0,.79,.021,C(0xd8c8ac));
  // The arched intrados remains open all the way through the wall.
  for(const s of [-1,1]){
    function profile(poly,depth=.504,col=stone(),batch=wall,b=.021){
      const a=poly.map(([x,y])=>[s*x,y]);if(s<0)a.reverse();
      ashlar(batch,a,0,depth,b,col);
    }
    profile([[.87,2.28],[1.39,2.28],[1.39,2.66],[1.09,3.02],[.476,3.02],[.756,2.726]],.438,mortar,wall,.003);
    profile([[.923,2.29],[1.397,2.29],[1.423,2.318],[1.423,2.609],[1.382,2.651],[.875,2.651],[.846,2.608],[.901,2.46]]);
    profile([[.843,2.669],[1.134,2.669],[1.163,2.712],[1.163,2.99],[1.115,3.031],[.555,3.031],[.543,3.004],[.693,2.879]]);
    if(s<0){
      profile([[1.475,2.289],[1.937,2.289],[1.991,2.32],[1.991,2.575],[1.86,2.65],[1.51,2.65],[1.439,2.602],[1.439,2.317]]);
      profile([[1.206,2.67],[1.848,2.67],[1.924,2.704],[1.871,2.88],[1.729,3.019],[1.253,3.019],[1.182,2.963],[1.182,2.723]]);
      profile([[.872,3.043],[1.506,3.043],[1.585,3.084],[1.552,3.237],[1.415,3.293],[1.331,3.381],[.856,3.391],[.804,3.302],[.804,3.098]]);
    }else{
      profile([[1.47,2.29],[1.867,2.29],[1.903,2.329],[1.742,2.432],[1.568,2.479],[1.445,2.414]]);
    }
    profile([[.178,3.204],[.317,3.15],[.482,3.049],[.735,3.049],[.783,3.095],[.783,3.338],[.711,3.404],[.183,3.404],[.149,3.345]]);
  }
  block(-.136,3.276,.135,3.41,.489,wall,stone(),.015);
  block(-.974,3.413,-.446,3.707,.482,wall,stone(),.024,true);
  ashlar(wall,[[-.426,3.422],[.314,3.422],[.361,3.482],[.185,3.544],[.076,3.621],[-.27,3.683],[-.417,3.632]],0,.477,.03,stone());

  // Moss breaks up the exposed edges but leaves the silhouette of each
  // stone legible. Vary crown height and hanging lip together.
  function cushion(l,r,y,z,clr){
    const n=Math.ceil((r-l)*11);
    let old;
    for(let i=0;i<=n;i++){
      const x=l+(r-l)*i/n, h=(i&&i<n)?rnd(.035,.098):.004;
      const a=[V(x,y-.002,-z),V(x,y+h*.61,-z-.01),V(x,y+h,0),V(x,y+h*.79,z-.025),V(x,y-.024,z+.02),V(x,y-h*1.48,z+.023)];
      if(i)for(let j=1;j<a.length;j++){
        const g=[.4,.8,1.07,1,.79,.38];
        moss.quad(old[j-1],old[j],a[j],a[j-1],C(clr,g[j-1]),C(clr,g[j]),C(clr,g[j]),C(clr,g[j-1]));
      }
      old=a;
    }
  }
  for(const [l,r,y,z] of [[-1.755,-1.34,3.021,.251],[-1.37,-.89,3.383,.254],[-1.001,-.474,3.70,.247],[-.997,-.32,.984,.396],[.588,.986,.986,.396],[.466,1.076,3.034,.256],[1.19,1.453,2.645,.258],[1.81,1.995,2.273,.25]])
    cushion(l,r,y,z,C(pick([0x849544,0x6c883e,0x91a54e])));
  // Lobed ivy blades. A bent center and a tipped, slightly cupped plane
  // let the leaves catch light at quite different angles.
  function blade(p,len,ang,face,level){
    const dx=Math.sin(ang),dy=-Math.cos(ang);
    const curl=rnd(-.27,.39),pitch=rnd(-.28,.33),w=rnd(.8,1.16);
    const baseY=Math.max(p.y,len*Math.max(.72,Math.cos(ang))+.003);
    const at=(u,v,b=0)=>V(p.x+len*(dx*v-dy*u*w),baseY+len*(dy*v+dx*u*w),p.z+face*len*(curl*u+pitch*v+b));
    const poly=[[0,0],[.235,-.101],[.46,.06],[.33,.243],[.573,.434],[.239,.486],[0,1],[-.235,.485],[-.55,.375],[-.348,.22],[-.435,-.024],[-.199,-.106]];
    const border=poly.map(([u,v])=>at(u,v,rnd(-.066,.056)));
    const hub=at(0,.312,.163);
    const colors=[0x22513e,0x376944,0x497d49,0x6c973e,0x95af40,0xb3c74e];
    const col=C(rnd()<.028?0xc69c38:colors[Math.max(0,Math.min(5,Math.floor(level+rnd(-1.15,1.42))))],rnd(.84,1.09));
    const tones=poly.map(([u,v])=>C(col,.81+u*.18+v*.27+rnd(-.07,.11)));
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length;
      plants.tri(hub,border[i],border[j],C(col,1.14),tones[i],tones[j]);
    }
    const rib=mix(col,C(0xcee974),.28);
    const h1=at(-.026,.312,.167),h2=at(.026,.312,.167);
    plants.tri(h1,h2,border[6],rib,rib,col);
    plants.tri(h2,h1,at(0,0,.01),rib,rib,col);
  }
  function vine(knots,face,width,count,len,lush=1){
    const pts=knots.map(([x,y,z])=>V(x,Math.max(width,y),face*z));
    const curve=tendril(plants,pts,width,.004,C(width>.017?0x624730:0x738039),knots.length*3,5);
    if(!count)return;
    for(let i=0;i<count;i++){
      const t=(i+rnd(.11,.92))/count;
      for(let j=0;j<lush;j++){
        const side=(i+j)%2===0?-1:1;
        const anchor=curve.getPointAt(t),scale=len*rnd(.69,1.15)*(1-.47*t**4);
        const dir=side*rnd(.17,1.28);
        const start=anchor.clone().add(V(scale*Math.sin(dir)*rnd(.16,.67),scale*rnd(-.17,.23),face*rnd(.018,.073)));
        const c=C(0x596337);
        plants.tri(anchor,start,start.clone().add(V(.006,.006,0)),c);
        blade(start,scale,dir+rnd(-.42,.42),face,rnd(1.13,2.9)+t**2*1.87);
      }
    }
  }
  for(const f of [1,-1]){
    vine([[-1.775,.002,.15],[-1.694,.235,.298],[-1.465,.543,.306],[-1.586,.851,.277],[-1.29,1.244,.3],[-1.23,1.73,.275],[-1.432,2.128,.29],[-1.252,2.62,.33],[-1.123,3.12,.282],[-.877,3.584,.305],[-.724,3.712,.17]],f,.045,21,.192,1);
    vine([[-1.68,.038,.12],[-1.716,.238,.329],[-1.654,.649,.31],[-1.375,.959,.34],[-1.282,1.281,.325],[-1.453,1.684,.29],[-1.421,2.039,.331]],f,.024,12,.194,2);
    vine([[-1.493,1.519,.306],[-1.706,1.922,.282],[-1.727,2.45,.284],[-1.372,2.811,.319],[-1.018,3.21,.322],[-.736,3.651,.342],[-.324,3.614,.277],[.264,3.468,.306],[.586,3.241,.322],[.899,2.989,.31]],f,.022,25,.183,2);
    vine([[-.713,3.74,.189],[-.654,3.69,.309],[-.781,3.22,.322],[-.682,2.791,.376],[-.811,2.338,.377],[-.627,1.984,.369],[-.704,1.593,.389]],f,.017,17,.183,2);
    vine([[-1.11,3.392,.26],[-1.065,3.135,.35],[-1.247,2.786,.368],[-1.114,2.555,.322],[-1.185,2.163,.383],[-1.004,1.89,.342],[-1.051,1.511,.288]],f,.017,12,.201,2);
    vine([[-1.575,2.848,.23],[-1.782,2.861,.348],[-1.976,2.536,.299],[-1.854,2.063,.292],[-1.889,1.678,.34]],f,.013,10,.187,2);
    vine([[-.691,2.934,.351],[-.453,2.808,.347],[-.44,2.549,.297],[-.319,2.327,.195],[-.392,1.918,.155]],f,.011,10,.127,1);
    vine([[-1.42,1.191,.318],[-1.116,1.112,.358],[-.826,.967,.469],[-.453,.884,.423],[-.334,.561,.365],[-.39,.342,.277]],f,.011,12,.123,2);
    vine([[.216,3.471,.22],[.489,3.382,.288],[.595,3.067,.345],[.904,2.913,.318],[1.128,2.506,.319],[1.101,2.071,.314],[1.18,1.821,.305]],f,.017,14,.185,2);
    vine([[1.181,2.648,.197],[1.348,2.619,.347],[1.491,2.291,.327],[1.811,2.209,.27],[1.943,1.789,.305],[1.867,1.421,.297]],f,.013,11,.162,2);
    vine([[.802,2.981,.315],[.6,2.875,.379],[.424,2.859,.385],[.329,2.519,.321]],f,.009,8,.123,1);
    vine([[1.501,0,.18],[1.603,.19,.293],[1.459,.387,.315],[1.105,.633,.286],[.924,.977,.422],[.73,1.074,.408]],f,.017,11,.178,2);
    vine([[1.47,.356,.31],[1.255,.312,.289],[1.021,.185,.297],[.721,.263,.318],[.455,.19,.314]],f,.012,8,.148,1);
  }
  for(const side of [-1,1]){
    const top=side<0?2.606:2.265;
    vine([[side*1.79,top,.185],[side*1.925,top+.036,.093],[side*2.007,top-.118,.04],[side*2.038,top-.586,-.074],[side*2.018,top-1.12,.017]],side,.012,10,.145,2);
  }
  wall.finish(); trim.finish(); plants.finish(); moss.finish();
  return group;
}
