import * as THREE from 'three';

// 작은 꿀병. A squat, soft-cornered six-sided jar, drawn here in centimetres.
export const view = [.48,.405,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='작은 꿀병';
  const {PI,sin,cos,abs,sqrt,min,max}=Math, tau=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0), Z=V(0,0,1);
  const add=(a,b,k=1)=>a.clone().addScaledVector(b,k);
  const sub=(a,b)=>a.clone().sub(b);
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const radial=t=>V(sin(t),0,cos(t));
  const tang=t=>V(cos(t),0,-sin(t));
  const shade=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
  const materials=[];
  function batch(name,roughness,metalness=0,settings={}) {
    const m={params:{name,roughness,metalness,vertexColors:true,...settings},p:[],c:[],uv:[],index:[]};
    materials.push(m);
    return m;
  }
  // The cloth coordinates below follow the distance down the folds. Crossed
  // warp and weft bands make a small repeating berry-and-cream check.
  function gingham() {
    const n=64,data=new Uint8Array(n*n*4);
    const palette=[[255,239,198],[239,124,94],[178,41,34]];
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const a=(x<31?1:0)+(y<31?1:0);
      const thread=.946+.035*cos(x*PI*.5)+.018*sin(y*PI+.36)+.024*sin(x*.66+y*.78);
      const i=(y*n+x)*4;
      for(let k=0;k<3;k++) data[i+k]=min(255,palette[a][k]*thread);
      data[i+3]=255;
    }
    const texture=new THREE.DataTexture(data,n,n);
    texture.name='Woven gingham | wild strawberry';
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.magFilter=THREE.LinearFilter;
    texture.minFilter=THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps=true;
    texture.needsUpdate=true;
    return texture;
  }
  const honey=batch('Clover honey | amber and orange blossom',.235,0,{emissive:0x722500,emissiveIntensity:.23});
  const syrup=batch('Honey droplets | caramel gloss',.155,.045);
  const glass=batch('Glass | clear handblown walls',.14,.12,{transparent:true,opacity:.103,depthWrite:false});
  const lip=batch('Glass heel | warm reflected amber',.185,.24);
  const glint=batch('Glass | pale reflected light',.18,.07,{transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide});
  const linen=batch('Cotton | red gingham',.91,0,{map:gingham(),side:THREE.DoubleSide});
  const hemp=batch('Twisted flax cord and blanket stitches',.85);
  const paper=batch('Kraft paper | stamped bumblebee tag',.69,0,{side:THREE.DoubleSide});
  const cream=0xffedb5, white=0xfffcdf, gold=0xffbc32, amber=0xe98213, sugar=0xffd564;
  const brown=0x734222, espresso=0x452524, straw=0xdeab64, linenWhite=0xf3d591;
  function v(m,p,color,u=p.x/12+.5,w=p.y/12) {
    const c=new THREE.Color(color);
    m.p.push(p.x*.01,p.y*.01,p.z*.01);
    m.c.push(c.r,c.g,c.b);
    m.uv.push(u,w);
    return m.p.length/3-1;
  }
  const quad=(m,a,b,c,d)=>m.index.push(a,b,c,a,c,d);
  function stitch(m,a,b,loop=true) {
    for(let i=0;i<a.length-(loop?0:1);i++) {
      const j=(i+1)%a.length;
      quad(m,a[i],a[j],b[j],b[i]);
    }
  }
  function cap(m,q,rev) {
    for(let j=2;j<q.length;j++) m.index.push(q[0],q[rev?j:j-1],q[rev?j-1:j]);
  }
  function sweep(m,path,r,c,n=6,closed=false,axis=Z,twists=0,flatness=1) {
    let first,last,up=axis;
    const count=path.length;
    path.forEach((p,i)=>{
      const t=i/(closed?count:count-1);
      const tangent=sub(path[closed?(i+1)%count:min(count-1,i+1)],path[closed?(i-1+count)%count:max(0,i-1)]).normalize();
      if(abs(tangent.dot(up))>.99) up=abs(tangent.y)>.85?Z:Y;
      const b=tangent.clone().cross(up).normalize();
      up=b.clone().cross(tangent);
      const radius=typeof r==='function'?r(t,i):r;
      const col=typeof c==='function'?c(t,i):c;
      const row=seq(n,j=>{
        const u=tau*j/n;
        const k=twists?cos(u*3-t*twists*tau):0;
        const size=radius*(1+.113*k);
        const a=add(add(p,up,cos(u)*size*flatness),b,sin(u)*size);
        return v(m,a,new THREE.Color(col).multiplyScalar(1+.24*k),j/n,t);
      });
      if(last) stitch(m,last,row); else first=row;
      last=row;
    });
    if(closed) stitch(m,last,first);
    else {cap(m,first,true);cap(m,last,false);}
  }
  function cord(path,r=.11,twists=12,closed=false) {
    sweep(hemp,path,r,t=>shade(0xb47739,0xe8be74,.42+.23*sin(t*tau*2)),8,closed,Y,twists);
  }
  const line=(pts,n,closed=false)=>{
    const p=new THREE.CatmullRomCurve3(pts,closed,'catmullrom',.5);
    return seq(closed?n:n+1,j=>p.getPoint(j/n));
  };
  // Each flat face blends into a curved corner over the last six degrees.
  const angle=.11;
  function radius(t,r,shape=1) {
    const h=PI/6, d=abs(((t-angle+12*tau+h)%(h*2))-h);
    const a=d<h-.119?d:h-.0595-(h-d)**2/.238;
    return r*(1+shape*.89*(1/cos(a)-1));
  }
  const orbit=(t,y,r)=>add(V(0,y,0),radial(t),r);
  function profile(m,rows,capped=true) {
    let last;
    for(const [y,r,s,c] of rows) {
      const ring=seq(84,j=>{
        const t=tau*j/84;
        const col=new THREE.Color(c).multiplyScalar(1+.047*sin(t*12+y*1.3)+.065*cos(t*6+y*.36));
        if(m===honey) {
          const corner=max(0,-cos(6*(t-angle)))**5;
          const light=.79+.2*cos(y*1.09+t*4);
          col.lerp(new THREE.Color(0x9d3208),corner*.39*light);
        }
        return v(m,orbit(t,y,radius(t,r,s)),col,j/84,y/12);
      });
      if(last) stitch(m,last,ring);
      else if(capped) cap(m,ring,true);
      last=ring;
    }
    if(capped) cap(m,last,false);
  }
  profile(honey,[[.36,3.7,.85,0x913911],[.58,3.98,.98,0x9b3507],[.91,4.039,1,0xb53c06],[1.42,4.054,1,0xd35404],
    [2.08,4.05,1,0xf17a05],[3.82,4.044,1,0xffa60a],[5.86,4.039,1,0xec7603],[6.86,4.027,1,0xcb4c04],
    [7.21,3.99,1,0xb94703],[7.54,3.91,.87,0xe86702],[7.9,3.78,.55,0xe8820b],
    [8.05,3.66,.42,0xffba21],[7.998,3.43,.38,0xf0900d],[8.003,2.86,.28,0xffbd1b]]);
  profile(lip,[[0,3.84,.86,0x753f21],[.066,4.02,.96,0xb97033],[.186,4.184,1,0xf3bc66],[.31,4.223,1,0xfce4b4],
    [.4,4.223,1,0xc2b690],[.54,4.18,1,0x833b16],[.716,4.126,1,0xe16e06],[.89,4.014,1,0x983905]]);
  profile(glass,[[.25,4.218,1,0xc59761],[.61,4.241,1,0xffe6a3],[1.01,4.225,1,0xfbf3cb],[1.39,4.179,1,0xf9db9e],
    [4.1,4.178,1,0xfdecc0],[6.91,4.185,1,0xffefcb],[7.45,4.133,.91,0xffebc7],[7.92,3.98,.64,white],
    [8.36,3.721,.29,0xf8d9b2],[8.66,3.532,.04,0xdecbaf],[9.52,3.45,0,0xffe4bc]],false);
  profile(lip,[[8.04,3.674,.4,amber],[8.32,3.59,.26,0xc47015],[8.67,3.46,.02,0x773822],
    [8.92,3.49,0,0x54271c],[9.18,3.72,0,0xb98654],[9.52,3.67,0,0xe4c491]]);

  function gleam(t,y,end,width,c=white) {
    const path=seq(10,i=>{
      const u=i/9,h=y+u*(end-y);
      const a=t+.012*sin(u*PI);
      const r=4.192+.055*max(0,1.36-h)-.143*max(0,h-6.93)**2;
      return orbit(a,h,radius(a,r,1-.205*max(0,h-6.93)));
    });
    sweep(glint,path,t=>width*(.05+.92*sin(t*PI)**.52),c,5,false,radial(t),0,.34);
  }
  for(const a of [-.68,.434,1.56,2.61,3.66,4.71]) {
    gleam(a,.74,2.02,.079);
    gleam(a,5.4,7.58,.111);
    gleam(a+.054,6.32,7.49,.046);
  }
  // Quiet bubbles caught just behind the glass.
  let seed=19061;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<41;i++) {
    const a=rand()*tau,y=.97+rand()*6.23,r=.042+.096*rand()**2;
    const p=orbit(a,y,radius(a,4.055));
    const center=v(syrup,add(p,radial(a),r*.59),0xd87d05);
    const rim=seq(9,j=>{
      const t=j*tau/9;
      const q=add(add(p,tang(a),r*cos(t)),Y,r*1.06*sin(t));
      return v(syrup,q,shade(0xd46c04,0xffdf6f,.5+.49*sin(t-.46)));
    });
    for(let j=0;j<9;j++) syrup.index.push(center,rim[j],rim[(j+1)%9]);
  }
  // A thread of honey has escaped the mouth and rounded over the shoulder.
  function drop(a,end,width) {
    const h=(end+8.66)*.5;
    const rows=[[8.97,3.57,.63],[8.52,3.61,.96],[8.17,3.88,1],[7.85,4.026,.72],[h,4.164,.49],
      [end+.87*width,4.198,.66],[end+.21*width,4.198,1],[end-.38*width,4.184,.92],[end-.82*width,4.182,.61],[end-width,4.18,.16]];
    const path=rows.map(([y,r],i)=>orbit(a+.015*sin(i*.92),y,radius(a,r,min(1,max(0,(8.75-y)*.78)))));
    sweep(syrup,path,(t,i)=>width*rows[i][2],t=>shade(0xe27809,0xffbb25,.36+.53*t),10,false,radial(a),0,.8);
    const sparkle=rows.slice(5,9).map(([,r,s],j)=>add(add(path[j+5],radial(a),s*width*.765),tang(a),-width*.178));
    sweep(glint,sparkle,t=>.044*(.27+.72*sin(t*PI)),cream,5);
  }
  drop(-.115,5.74,.299);
  drop(-.301,6.43,.163);

  // The skirt gathers tightly at the neck, with a wavy edge and a stitched
  // hem. Its UV radius measures cloth length across the lid and down the side.
  const rows=[
    [8.58,4.68,.415,.213,7.11,.69],[8.706,4.601,.391,.214,6.98,.98],[8.854,4.505,.367,.196,6.82,1],
    [9.12,4.277,.271,.112,6.47,.93],[9.48,3.875,.134,.081,5.99,.79],[9.68,3.708,.037,.032,5.73,.63],
    [9.96,3.704,.027,.029,5.43,.71],[10.16,3.938,.104,.062,5.17,.9],[10.42,4.019,.109,.04,4.88,1],
    [10.65,3.979,.083,.041,4.6,1],[10.887,3.81,.047,.036,4.31,1],[11.021,3.526,.026,.026,3.91,1],
    [11.088,3.28,.011,.011,3.57,1],[11.13,2.64,0,.01,2.86,1],[11.136,1.42,0,.01,1.51,1],[11.145,.28,0,0,.28,1]];
  function cloth([h,r,g,b],a) {
    const t=a*15+.81*sin(a*3)+.8*(h-9);
    const fold=.83*cos(t)+.33*sin(a*8+.5)+.15*cos(t*2+1);
    const y=h+b*(-.8*cos(t)+.66*cos(5*a+.48)+.32*sin(3*a));
    return orbit(a,y,r+g*fold);
  }
  let prev;
  const skirt=120;
  for(const row of rows) {
    const ring=seq(skirt,j=>{
      const a=tau*j/skirt, p=cloth(row,a),f=row[4]/1.55;
      const t=a+.019*sin(5*a)*max(0,row[4]-3)/4-.08;
      const d=row[5]*(1+.09*cos(15*a)*row[2]);
      return v(linen,p,new THREE.Color(d,d,d),f*sin(t)+.11,f*cos(t)+.44);
    });
    if(prev) stitch(linen,prev,ring);
    prev=ring;
  }
  cap(linen,prev,false);
  sweep(hemp,seq(skirt,j=>cloth(rows[0],tau*j/skirt)),.059,linenWhite,5,true,Y);
  for(let j=0;j<70;j++) {
    const pts=seq(3,k=>{
      const a=tau*(j+k*.3)/70;
      return add(cloth(rows[1],a),radial(a),.027);
    });
    sweep(hemp,pts,.024,cream,4);
  }
  for(const s of [-1,1]) {
    const string=seq(126,j=>{
      const a=tau*j/126;
      return orbit(a,9.831+s*.146+.045*sin(2*a+.37)+s*.03*cos(a*5),3.843+.023*cos(9*a));
    });
    cord(string,.164,36,true);
  }
  // Twine bow. The two tails clear the pleats before curling downwards.
  const knot=.813;
  const local=(x,y,z)=>add(orbit(knot,y,z),tang(knot),x);
  function tie(pts,r,n,turns) {
    cord(line(pts.map(q=>local(...q)),n),r,turns);
  }
  tie([[0,9.87,4.04],[-.71,10.66,4.22],[-1.67,11.07,4],[-2.28,10.87,3.79],
    [-2.37,10.38,3.87],[-1.87,9.99,4.08],[-.88,9.91,4.33],[0,9.78,4.23]],.126,31,8);
  tie([[0,9.85,4],[.92,10.34,4.29],[1.93,10.43,4.03],[2.39,10.04,3.93],[2.26,9.51,4.01],
    [1.66,9.32,4.26],[.63,9.55,4.36],[0,9.81,4.25]],.125,28,8);
  tie([[0,9.78,4.17],[-.83,9.61,4.28],[-1.57,9.23,4.58],[-1.95,8.63,4.88],[-2.05,8.11,4.86],[-2.43,7.89,4.64]],.12,21,6);
  tie([[0,9.79,4.29],[.67,9.1,4.89],[1.29,8.75,5.04],[1.92,8.31,4.93],[2.18,7.51,4.72],[2.11,6.82,4.32]],.111,23,6);
  tie([[-.28,10,3.91],[-.17,10.19,4.36],[-.02,10.08,4.58],[.11,9.63,4.64],[.04,9.51,4.12],
    [-.23,9.57,4.21],[-.25,9.91,4.55],[-.08,10.04,4.51],[.25,9.98,4.21]],.166,24,5);

  const tagAngle=.731;
  const tag=(x,y,z=0)=>{
    const u=x*.985+y*.171, h=y*.985-x*.171;
    return add(orbit(tagAngle,5.38+h,4.75+z+.032*h),tang(tagAngle),u);
  };
  function flat(shape,z,c,project=tag) {
    const idx=shape.map(([a,b])=>v(paper,project(a,b,z),c,a*.24+.5,b*.21+.5));
    for(const [a,b,d] of THREE.ShapeUtils.triangulateShape(shape.map(p=>new THREE.Vector2(...p)),[]))
      paper.index.push(idx[a],idx[b],idx[d]);
  }
  const oval=(x,y,w,h,tilt=0,n=18)=>seq(n,i=>{
    const a=tau*i/n;
    return [x+w*cos(a)*cos(tilt)-h*sin(a)*sin(tilt),y+w*cos(a)*sin(tilt)+h*sin(a)*cos(tilt)];
  });
  const outline=[[-1.55,-2.16],[1.55,-2.16],[1.76,-1.93],[1.76,1.29],[.83,2.24],[-.83,2.24],[-1.76,1.29],[-1.76,-1.93]];
  let card;
  for(const [scale,z,c] of [[1,-.096,brown],[1,.008,straw],[.964,.046,0xf9d080]]) {
    const q=outline.map(([x,y])=>v(paper,tag(scale*x,scale*y,z),c));
    if(card) stitch(paper,card,q);
    else cap(paper,q,true);
    card=q;
  }
  cap(paper,card,false);
  const border=outline.map(([x,y])=>[x*.884,y*.885]);
  flat(border,.051,0xab5d2d);
  flat(outline.map(([x,y])=>[x*.839,y*.847]),.056,0xffe2a0);
  flat(oval(0,1.67,.303,.303),.067,brown);
  flat(oval(0,1.67,.222,.222),.072,straw);
  flat(oval(0,1.67,.153,.153),.078,espresso);
  // The small printed bee is made of actual ink-coloured faces. Cut arcs of
  // one ellipse keep the stripes perfectly registered with the abdomen.
  const bee=(x,y,z)=>tag(x*.927-.01,y*.927-.48,z);
  const disc=(x,y,w,h,z,c,t=0)=>flat(oval(x,y,w,h,t),z,c,bee);
  function ink(pts,r,z) {
    sweep(paper,line(pts.map(([x,y])=>bee(x,y,z)),9),r,espresso,5,false,radial(tagAngle));
  }
  ink([[-.88,.28],[-1.02,.74],[-1.3,.83]],.042,.088);
  ink([[-.81,.38],[-.78,.78],[-.91,1.04]],.04,.088);
  disc(-1.3,.83,.079,.079,.104,espresso);
  disc(-.91,1.04,.079,.079,.104,espresso);
  disc(.58,.655,.789,.427,.092,espresso,.75);
  disc(.58,.655,.687,.318,.106,linenWhite,.75);
  disc(-.039,.814,.692,.39,.122,espresso,1.57);
  disc(-.039,.814,.586,.295,.136,white,1.57);
  flat([[.84,-.13],[1.504,-.22],[.87,-.58]],.141,espresso,bee);
  disc(.147,-.147,1.096,.736,.149,espresso,-.027);
  for(const [left,right] of [[-.46,-.023],[.237,.681],[.894,1.124]]) {
    const arc=(t,s)=>{
      const x=left+(right-left)*t;
      const y=.621*sqrt(max(0,1-((x-.147)/.99)**2))*s;
      return [x+.087*(.36-y*y),-.147+y];
    };
    flat([...seq(8,i=>arc(i/7,-1)),...seq(8,i=>arc(1-i/7,1))],.154,gold,bee);
  }
  disc(-.78,.031,.546,.52,.16,espresso);
  disc(-.993,.163,.076,.082,.165,white);
  const eye=tag(0,1.67,.169);
  cord(line([local(-.115,9.7,4.12),local(-.225,9.21,4.53),local(-.16,8.47,5.37),
    local(-.074,7.78,5.23),eye,add(eye,radial(tagAngle),-.287)],22),.073,7);
  cord(line([local(.124,9.71,4.35),local(.173,9.06,4.91),local(.097,8.57,5.28),
    local(.083,7.69,4.73),add(eye,radial(tagAngle),-.26)],17),.073,6);
  for(const b of materials) {
    if(!b.p.length) continue;
    const g=new THREE.BufferGeometry();
    for(const [key,values,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]]) g.setAttribute(key,new THREE.Float32BufferAttribute(values,n));
    g.setIndex(b.index);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial(b.params));
    mesh.name=b.params.name;
    root.add(mesh);
  }
  return root;
}
