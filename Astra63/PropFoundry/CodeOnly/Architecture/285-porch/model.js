import * as THREE from 'three';

// 외벽 수리 비계 • freestanding repair scaffold for a 4 m house bay.
// Deck Y = 2.04 m. The open rear faces the wall, which can sit at Z = -.665.
// Origin midway between the six feet. Allow 1.11 m in front for the ladder.
export const view=[.51,.397,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=h=>new THREE.Color(h);
const TAU=2*Math.PI;
const {sin,cos,min,max,sqrt,abs,exp,floor}=Math;
const clamp=x=>min(1,max(0,x));
const up=V(0,1,0),front=V(0,0,1),right=V(1,0,0);

function canvasWeave() {
  const n=192,px=new Uint8Array(n*n*4);
  const chalk=[[.29,.173,.151,.015],[.246,.2,.088,.009],[.276,.145,.052,.012],
    [.09,.239,.033,.021],[.124,.261,.019,.009],[.666,.297,.018,.015],
    [.693,.262,.032,.015],[.745,.236,.018,.006],[.7,.187,.01,.007],[.48,.071,.027,.019]];
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) {
    const u=i/n,v=j/n;
    const weave=sin(u*230)*cos(v*220);
    let pigment=0;
    for(const [x,y,w,h] of chalk) {
      const dx=u-x,dy=v-y;
      const dist=(dx/w)**2+((dy-dx*.3)/h)**2;
      pigment=max(pigment,clamp((1-dist+.51*weave+.33*sin(95*u+32*v))*4));
    }
    const stripe=(v>.061&&v<.078)||(v>.087&&v<.095)||(v>.905&&v<.918);
    const stitch=(u<.025||u>.975)&&sin(v*167)>0;
    const dye=C(stripe?0xd5ae6a:stitch?0x7fa5a3:0x39707a);
    dye.lerp(C(0xe6d7b8),pigment*.98).multiplyScalar(.94+.057*weave+.04*cos(52*u+21*v));
    const k=(j*n+i)*4;
    px[k]=min(255,dye.r*255);px[k+1]=min(255,dye.g*255);px[k+2]=min(255,dye.b*255);px[k+3]=255;
  }
  const map=new THREE.DataTexture(px,n,n);
  map.name='Repair cloth • inch stripes and dry plaster';
  map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.needsUpdate=true;
  return map;
}

function timber() {
  let seed=99142;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function noise(w,h) {
    const samples=Float32Array.from({length:w*h},()=>rng()-.5);
    const get=(i,j)=>samples[(i+w)%w+((j+h)%h)*w];
    return (x,y)=>{
      x*=w;y*=h;
      const i=floor(x),j=floor(y);
      x-=i;y-=j;
      x*=x*(3-2*x);y*=y*(3-2*y);
      return (1-y)*((1-x)*get(i,j)+x*get(i+1,j))+y*((1-x)*get(i,j+1)+x*get(i+1,j+1));
    };
  }
  const waves=noise(6,5),tone=noise(8,15),grain=noise(23,86),grain2=noise(4,36),fine=noise(47,173);
  const knots=[[.11,.2,.021,.067],[.493,.759,.028,.098],[.868,.55,.017,.077],[.638,.308,.013,.05]];
  const w=512,h=192,data=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
    const u=i/w,v=j/h;
    let x=u,y=v+.034*waves(u,v),pit=0;
    for(const [a,b,rx,ry] of knots) {
      const sx=(u-a)/rx,sy=(v-b)/ry;
      const d=sqrt(sx*sx+sy*sy);
      if(d>3.7) continue;
      y-=sy*ry*.88*exp(-d*d*.34);
      pit+=(d<.61?73:0)+26*cos(d*9)*exp(-.59*d)+28*exp(-d*d);
    }
    const g=grain(x,y),broad=grain2(x,y),small=fine(x,y);
    const v1=208+62*broad+42*tone(x,y)+65*g+23*small-87*clamp((-g-.29)*6)*max(0,small+.36)-pit;
    const k=(j*w+i)*4;
    data[k]=max(9,min(255,v1));data[k+1]=max(8,min(255,v1+21*broad));
    data[k+2]=max(7,min(255,v1+44*broad+25*g));data[k+3]=255;
  }
  const t=new THREE.DataTexture(data,w,h);
  t.name='Riven pine • knots and wavy grain';
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.magFilter=THREE.LinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;
  return t;
}

export function createProp() {
  let seed=285;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const root=new THREE.Group();
  root.name='외벽 수리 비계';
  const bins=[];
  const batch=(name,roughness,metalness=0,map=null)=>{
    const b={p:[],c:[],u:[],i:[],m:new THREE.MeshStandardMaterial({
      name,map,vertexColors:true,side:THREE.DoubleSide,roughness,metalness
    })};
    bins.push(b);return b;
  };
  const wood=batch('Scaffold • weathered pine',.78,0,timber());
  const iron=batch('Oxidized iron • forged fasteners',.54,.38);
  const rope=batch('Sun-bleached hemp lashings',.87);
  const textile=batch('Spattered canvas • work cloth',.94,0,canvasWeave());
  function vertex(b,p,c,u,v) {
    b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);b.u.push(u,v);
    return b.p.length/3-1;
  }
  function quad(b,a,d,e,f,colors,uv) {
    const k=b.p.length/3;
    [a,d,e,f].forEach((p,i)=>vertex(b,p,colors[i],...uv[i]));
    b.i.push(k,k+1,k+2,k,k+2,k+3);
  }
  function grid(b,n,m,fn) {
    const first=b.p.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const [p,c]=fn(i/n,j/m,i,j);
      const k=vertex(b,p,c,i/n,j/m);
      if(i&&j) b.i.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k);
    }
    return first;
  }
  // Octagonal end grain and small edge bevels keep the sawn
  // silhouette. The wide face normally looks out along the supplied normal.
  function beam(a,b,w,d,hex,normal=front,wear=.009) {
    const start=V(...a),axis=V(...b).sub(start),len=axis.length();
    axis.normalize();
    const s=normal.clone().cross(axis).normalize(),t=axis.clone().cross(s);
    const stain=C(hex).multiplyScalar(.885+.175*rand());
    const u0=rand(),v0=rand(),endA=wear*(.68+.44*rand()),endB=wear*(.69+.53*rand());
    const bow=s.clone().multiplyScalar((rand()-.5)*len*.006).addScaledVector(t,(rand()-.5)*len*.006);
    const cuts=[0,endA];
    const sections=max(1,Math.ceil(len/.69));
    for(let k=1;k<sections;k++) cuts.push(k*len/sections);
    cuts.push(len-endB,len);
    const rings=cuts.map((h,i)=>{
      const inset=i===0?endA:i===cuts.length-1?endB:0;
      const x=w*.5-inset*.73,y=d*.5-inset*.73;
      const B=wear*(.56+.62*rand());
      const ctr=start.clone().addScaledVector(axis,h).addScaledVector(bow,sin(Math.PI*h/len));
      return [[x,-y+B],[x,y-B],[x-B,y],[-x+B,y],[-x,y-B],[-x,-y+B],[-x+B,-y],[x-B,-y]]
        .map(([a,b])=>ctr.clone().addScaledVector(s,a).addScaledVector(t,b));
    });
    function shade(pt,j,k,i) {
      const edge=j%2===1;
      const v=(i===0||i===cuts.length-1)?1.23:1;
      const height=clamp(pt.y/.56);
      const result=stain.clone().lerp(C(0x524037),.56*(1-height));
      const underDeck=.22*clamp(1-abs(pt.y-1.79)/.39);
      const joint=(1-clamp(min(cuts[i],len-cuts[i])/.169))*(pt.y<1.93?.16:.055);
      return result.multiplyScalar(v*(edge?1.2:1)*(.87+.13*height+.085*sin(k*17.9+pt.y*4)-underDeck-joint));
    }
    for(let i=1;i<cuts.length;i++) {
      for(let j=0;j<8;j++) {
        const l=(j+1)%8,p=rings[i-1][j],q=rings[i-1][l],r=rings[i][l],f=rings[i][j];
        const ub=u0+cuts[i]/1.93,ua=u0+cuts[i-1]/1.93;
        const va=v0+j*.185,vb=va+q.distanceTo(p)*1.88;
        quad(wood,p,q,r,f,[shade(p,j,j,i-1),shade(q,j,l,i-1),shade(r,j,l,i),shade(f,j,j,i)],
          [[ua,va],[ua,vb],[ub,vb],[ub,va]]);
      }
    }
    for(const i of [0,cuts.length-1]) {
      const o=start.clone().addScaledVector(axis,cuts[i]);
      const cc=stain.clone().multiplyScalar(.79);
      const q=vertex(wood,o,cc,.5,.5);
      for(let j=0;j<8;j++) {
        const a=j*TAU/8;
        vertex(wood,rings[i][j],cc.clone().multiplyScalar(1.28),.5+.08*cos(a),.5+.25*sin(a));
      }
      for(let j=0;j<8;j++) {
        if(i===0) wood.i.push(q,q+1+(j+1)%8,q+1+j);
        else wood.i.push(q,q+1+j,q+1+(j+1)%8);
      }
    }
  }
  function rivet(p,n=front,size=1) {
    const x=up.clone().cross(n).normalize(),y=n.clone().cross(x);
    const rings=[[.032,-.004,0x352d29],[.033,.004,0x433e39],[.028,.009,0x817364],
      [.017,.009,0x322e2c],[.0175,.017,0x655651],[.012,.023,0x9a8c72],[.0001,.023,0x786a60]];
    grid(iron,8,rings.length-1,(u,t,i,j)=>{
      const [r,h,col]=rings[j];
      return [p.clone().addScaledVector(n,h*size).addScaledVector(x,r*size*cos(u*TAU))
        .addScaledVector(y,r*size*sin(u*TAU)),C(col)];
    });
  }
  function cord(points,r,color=0xb99152) {
    const m=points.length-1;
    let xx,yy;
    grid(rope,5,m,(u,t,i,j)=>{
      if(i===0) {
        const dir=points[min(m,j+1)].clone().sub(points[max(j-1,0)]).normalize();
        if(j===0) xx=(abs(dir.y)<.87?up:front).clone().cross(dir).normalize();
        xx.addScaledVector(dir,-xx.dot(dir)).normalize();
        yy=dir.clone().cross(xx);
      }
      const col=C(color).multiplyScalar(.85+.22*cos(u*TAU+j*.88)+.07*sin(j*3));
      return [points[j].clone().addScaledVector(xx,r*cos(u*TAU)).addScaledVector(yy,r*sin(u*TAU)),col];
    });
  }
  function binding(x,y,z,rx,rz,n=3,r=.012) {
    const pts=[];
    for(let i=0;i<=n*12;i++) {
      const a=TAU*i/12;
      const s=sin(a),c=cos(a);
      const px=rx*Math.sign(s)*abs(s)**.43,pz=rz*Math.sign(c)*abs(c)**.43;
      pts.push(V(x+px,y+r*(i/6-n)+.005*sin(a+.7),z+pz));
    }
    cord(pts,r);
    cord([V(x-rx,y-r*n+.007,z),V(x-.86*rx,y+r*(.5-n),z+rz*.87),
      V(x+.76*rx,y+r*(n-.49),z+rz),V(x+rx,y+r*(n-.6),z+.4*rz)],r*.97,0xc39b62);
  }
  const post=0x92613c,ledger=0x784a2c,tie=0x97582f,rail=0xb47c45;
  const xs=[-1.55,.559,1.55],end=.495;
  for(const x of xs) for(const z of [-end,end]) {
    const high=z<0&&x===xs[1]?2.212:3.179+.052*rand();
    beam([x-.142,.035,z],[x+.142,.035,z],.07,.231,0x75563b);
    beam([x,.064,z],[x,high,z],.124,.126,post);
    binding(x,.118,z,.069,.069,2,.011);
    if(high>3) binding(x,3.121,z,.071,.07,3,.011);
    rivet(V(x,.289,z+Math.sign(z)*.063),V(0,0,Math.sign(z)),.84);
  }
  // Deck, through joists, ledgers and the low stretcher rails.
  for(const side of [-1,1]) {
    const z=side*.366;
    beam([-1.746,1.815,z],[1.748,1.815,z],.145,.126,ledger);
    beam([-1.651,.259,z],[1.682,.259,z],.113,.122,ledger);
  }
  for(const x of [-1.699,-.987,-.18,.807,1.693]) {
    beam([x,1.928,-.584],[x,1.928,.584],.083,.117,0x976236,right);
    rivet(V(x,1.928,.584),front,.732);
  }
  const boards=[0xb47b49,0xba8b55,0x986336,0xae7346];
  for(let j=0;j<4;j++) {
    const z=(j-1.5)*.204;
    beam([-1.807-.045*rand(),2.004,z],[1.799+.04*rand(),2.004,z],.074,.191,boards[j]);
  }
  beam([-1.724,2.124,.393],[.603,2.124,.393],.166,.071,0x9c6036);
  // Two planes of cross-bracing clear each other behind and in front of the posts.
  beam([-1.672,.315,.593],[.629,1.853,.593],.122,.067,tie);
  beam([-1.627,1.734,.398],[.65,.343,.398],.133,.073,0x8c5b3f);
  for(const x of [-1.551,.559]) {
    rivet(V(x,.315+(x+1.672)*1.538/2.301,.627),front,1.17);
    rivet(V(x,1.027,.558),front,.8);
  }
  const sides=[-1,1];
  for(const sign of sides) {
    const x=sign*1.65;
    const normal=V(sign,0,0);
    beam([x,.249,-.57],[x,.249,.579],.111,.072,ledger,right);
    beam([x,.341,-.574],[x,1.793,.55],.128,.072,tie,right);
    for(const [z,y] of [[-.486,.448],[.496,1.726],[-.495,.249],[.495,.249]]) {
      rivet(V(x+sign*.036,y,z),normal,.91);
    }
    for(const y of [2.545,2.998]) {
      beam([x,y,-.639],[x,y,.652],.107,.074,rail,right);
      for(const z of [-.502,.492]) rivet(V(x+sign*.037,y,z),normal,.98);
    }
    beam([sign*1.555,1.131,-.363],[sign*.913,1.75,-.363],.117,.107,0x895c36);
  }
  for(const y of [2.545,2.998]) {
    beam([-1.702,y,.592],[.681,y+.009,.592],.115,.068,rail);
    for(const x of [-1.549,.557]) rivet(V(x,y,.626),front,1.02);
  }
  // A steep, raked access ladder at the break in the guard rail.
  const lean=.236;
  const slope=y=>1.056-y*lean;
  const outward=V(0,lean,1).normalize();
  beam([.625,1.93,.47],[1.49,1.93,.47],.09,.144,ledger);
  beam([.627,2.004,.474],[1.485,2.004,.474],.074,.151,0xb78350);
  for(const x of [.776,1.338]) {
    beam([x,.012,slope(.012)],[x,2.328,slope(2.328)],.089,.098,0xb58452,outward);
    const pts=[];
    for(let j=0;j<=36;j++) {
      const th=j*TAU/12,h=2.24+.00158*j;
      const a=sin(th),b=cos(th);
      pts.push(V(x+.05*Math.sign(a)*abs(a)**.46,h,slope(h)+.055*Math.sign(b)*abs(b)**.5));
    }
    cord(pts,.0095,0xccac72);
    // Blacksmith's straps lock the ladder heads to the landing.
    const strap=[];
    for(let j=0;j<=24;j++) {
      const h=2.055+j*.00205,a=TAU*j/12;
      const sx=sin(a),sz=cos(a);
      strap.push(V(x+.053*Math.sign(sx)*abs(sx)**.44,h,slope(h)+.057*Math.sign(sz)*abs(sz)**.43));
    }
    cord(strap,.0128,0x524841);
    rivet(V(x,2.08,slope(2.08)+.064),outward,.714);
  }
  for(let i=0;i<7;i++) {
    const y=.265+.278*i;
    const z=slope(y)+.071;
    beam([.663,y,z],[1.447,y,z],.075,.053,i%3===1?0xb38451:0x9e6a3a,outward,.007);
    for(const x of [.779,1.337]) rivet(V(x,y+.006,z+.026),outward,.68);
  }
  // Heavy painter's drop cloth folded over the rail. Two fading woven bands
  // follow the same pleats as the rest of the fabric.
  const pleat=(u,v)=>{
    const wave=sin(u*TAU*3.2+.63)+.474*sin(u*TAU*5.4+v*2.27);
    const x=-1.245+.773*u+.037*v*sin(TAU*u+.43);
    let y,z;
    if(v<.49) {
      const d=1-v/.49;
      y=3.034-d*(.803+.086*sin(4*u+.11)+.028*cos(12*u));
      z=.655+(.012+.029*d)*wave+.027*d;
    } else if(v<.685) {
      const a=Math.PI*(v-.49)/.195;
      y=3.034+.074*sin(a)+.008*wave*sin(a);
      z=.59+.065*cos(a)+.012*wave;
    } else {
      const d=(v-.685)/.315;
      y=3.034-d*(.48-.056*sin(6*u));
      z=.525+(.012+.018*d)*wave-.024*d;
    }
    return V(x,y,z);
  };
  grid(textile,32,44,(u,v,i,j)=>{
    const c=C(0xffffff).multiplyScalar(.97+.126*cos(u*13+v*3)+.096*v);
    if(i===0||i===32||j===0||j===44) c.multiplyScalar(.72);
    return [pleat(u,v),c];
  });
  for(const b of bins) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));
    g.setIndex(b.i);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.m);
    mesh.name=b.m.name;root.add(mesh);
  }
  return root;
}
