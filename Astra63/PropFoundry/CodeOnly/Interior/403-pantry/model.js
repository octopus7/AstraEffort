import * as THREE from 'three';

// 매단 마늘. Place at the lowest root tips, centered on the plait.
// For a peg the interior of the hanging loop is at Y~.373 m.
export const view = [.38,.106,1];
const {PI,sin,cos,abs,pow} = Math, tau = PI*2;
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const sat = x=>Math.max(0,Math.min(1,x));
const mix = (a,b,t)=>a+(b-a)*t;
const blend = (c,d,t)=>new THREE.Color(c).lerp(new THREE.Color(d),sat(t));
const rand = n=>{const t=sin(35.317*n+18.494)*15849.37; return t-Math.floor(t);};

// Long capillary streaks of mauve, concentrated at the dry neck.
function skinWash() {
  const n=256, data=new Uint8Array(4*n*n);
  for (let j=0;j<n;++j) for (let i=0;i<n;++i) {
    const u=i/n*tau,v=j/n;
    const a=u+.041*sin(4.6*v+4*u)+.012*cos(7*u-7*v);
    const band=pow(.5+.5*sin(17*a+1.1*cos(5*u)),7);
    const brush=pow(.5+.5*sin(38*a+sin(7*u)),11);
    const line=pow(.5+.5*cos(74*a+1.7*sin(14*u)),9);
    const streak=(.39*band+.27*brush+.32*line)*(.4+.52*v+.26*cos(4*a+7*v));
    const base=.976+.023*sin(6*u+1.5*v)-.058*brush;
    const k=(j*n+i)*4;
    data[k]=255*(base-.31*streak);
    data[k+1]=255*(base-.74*streak);
    data[k+2]=255*(base-.41*streak);
    data[k+3]=255;
  }
  const t=new THREE.DataTexture(data,n,n);
  t.name='Purple-striped garlic skin';
  t.wrapS=THREE.RepeatWrapping;
  t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.needsUpdate=true;
  return t;
}

export function createProp() {
  const root = new THREE.Group();
  root.name='매단 마늘';
  function batch(name,roughness,settings={}) {
    return {name,roughness,settings,p:[],c:[],uv:[],ix:[],seams:[]};
  }
  const bulbs=batch('Ivory and violet papery garlic',.66,{map:skinWash()});
  const straw=batch('Dry wheat-coloured braid and root tufts',.86,{side:THREE.DoubleSide});
  const peel=batch('Curling silver skin',.76,{side:THREE.DoubleSide});
  const cord=batch('Coarse madder-dyed flax twine',.85);
  function sheet(b,n,m,point,wrap=false,reverse=false) {
    const first=b.p.length/3;
    for (let j=0;j<=m;++j) {
      for (let i=0;i<=n;++i) {
        const [p,c,u=i/n,v=j/m]=point(i/n,j/m,i,j);
        b.p.push(p.x,p.y,p.z);
        b.c.push(c.r,c.g,c.b);
        b.uv.push(u,v);
        if (i && j) {
          const d=first+j*(n+1)+i, a=d-n-2;
          if (reverse) b.ix.push(a,d-1,a+1,d-1,d,a+1);
          else b.ix.push(a,a+1,d-1,d-1,a+1,d);
        }
      }
      if (wrap) b.seams.push([first+j*(n+1),first+j*(n+1)+n]);
    }
  }
  function strand(b,points,size,colors,m=10,n=6,twist=0,cut=false) {
    const path=new THREE.CatmullRomCurve3(points);
    const {normals,binormals}=path.computeFrenetFrames(m,false);
    sheet(b,n,cut?m+2:m,(u,v,i,j)=>{
      const t=Math.min(j,m)/m;
      const a=u*tau, r=size(t)*(1+.09*cos(3*a+twist*t));
      const k=Math.min(j,m), rad=j>m?(j===m+1?.8:.003)*r:r;
      const p=path.getPointAt(t).addScaledVector(normals[k],rad*cos(a))
        .addScaledVector(binormals[k],rad*sin(a));
      const c=blend(colors[0],colors[1],.48+.27*cos(3*a+twist*t)+.20*sin(a+t));
      if (j>m) c.setHex(j===m+1?0xf0d89a:0x825531);
      return [p,c];
    },true);
  }

  // Centres, radius, direction from root plate to stalk, and clove count.
  const heads=[
    [ .000,.042,.010,.038, -.11,.92,-.36,8],
    [-.040,.101,-.003,.036, .56,.83,-.10,7],
    [ .037,.099,-.013,.037,-.59,.81,.12,8],
    [-.004,.137,.048,.036, .03,.78,-.63,7],
    [-.009,.148,-.048,.034,.19,.74,.66,8],
    [-.049,.165,.004,.037,.65,.78,-.14,8],
    [ .046,.178,-.007,.035,-.66,.79,-.17,7],
    [ .007,.202,.050,.037,-.15,.81,-.59,8],
    [-.003,.218,-.037,.035,.08,.77,.64,7]
  ];

  // Each bulb is a single continuous lobed skin. Grooves deepen where the
  // separate cloves gather around the basal plate and taper out at the stalk.
  const shape=[
    [-.779,.205,.08,0x997450],[-.781,.352,.14,0xc59869],
    [-.732,.623,.20,0xd7b491],[-.598,.855,.20,0xe2cbb5],
    [-.371,.979,.184,0xf0ddc9],[-.137,1.017,.146,0xf7ebd6],
    [.139,.979,.133,0xf8eddb],[.395,.849,.126,0xf2ddcb],
    [.612,.674,.115,0xe3bed0],[.830,.448,.109,0xd19aaa],
    [1.031,.286,.093,0xc8968c],[1.202,.205,.051,0xd3ae7c],
    [1.433,.170,.028,0xaa874c]
  ];
  heads.forEach(([px,py,pz,r,dx,dy,dz,lobes],k)=>{
    const center=V(px,py,pz), up=V(dx,dy,dz).normalize();
    const x=up.clone().cross(V(0,0,1)).normalize(), z=x.clone().cross(up);
    const local=(s,h,a)=>center.clone().addScaledVector(up,h*r)
      .addScaledVector(x,r*s*sin(a)).addScaledVector(z,r*s*cos(a));
    const phase=k*4.19+.32, shift=rand(k+24);
    const complexion=rand(k+110);
    function jacket(u,j) {
      const [h,width,furrow,tone]=shape[j];
      const angle=tau*u;
      const a=angle+phase+.095*sin(3*angle+phase)+.083*h;
      const fold=pow(.5+.5*cos(lobes*angle),2.35);
      const plump=1+.054*cos(3*angle+phase)+.041*sin(2*a+.7);
      const rad=width*plump*(1-fold*furrow);
      const y=h+sat(1.05-abs(h))*.046*sin(a*3+k)+.029*fold;
      const color=blend(tone,0xffebc7,complexion*(.09+.34*sat(h)));
      color.lerp(new THREE.Color(0x894262),fold*(.44+.14*cos(a*2+phase)));
      color.multiplyScalar(.768+.072*cos(2*a+k)+.045*sin(5*angle+phase));
      return {a,rad,y,color};
    }
    sheet(bulbs,lobes*6,shape.length-1,(u,v,i,j)=>{
      const {a,rad,y,color}=jacket(u,j);
      const pt=local(rad,y,a);
      let shadow=0;
      heads.forEach(([ox,oy,oz,or],other)=>{
        if (other===k) return;
        const d=Math.hypot(ox-pt.x,oy-pt.y,oz-pt.z);
        shadow=Math.max(shadow,sat((or+.027-d)/.032));
      });
      color.lerp(new THREE.Color(0xa06951),.31*shadow);
      color.multiplyScalar(1-.33*shadow*shadow);
      return [pt,color,u+shift,v];
    },true);
    // Layers peeling away from the shoulder. Tapered ends split unevenly.
    for (let f=0;f<2;++f) {
      const offset=(.16+.32*rand(k*9+f))*(f?1:-1)-phase/tau;
      sheet(peel,4,6,(u,t,i,j)=>{
        const q=2*u-1;
        const a0=offset+q*(.067-.031*t)+.032*t*t;
        const s=jacket(a0,6+j);
        const lift=.041*t+.273*t*t*t-.049+.038*q*q*t;
        const p=local(s.rad+lift,s.y-.08*t*t*q-.053*q*q*t-.18*t*t*t,s.a);
        const c=blend(0xdca4a6,0xc9a264,t*t);
        c.lerp(new THREE.Color(0xffedcf),i===2?.69:.148);
        return [p,c];
      });
    }
    const disk=[[.001,-.808,0x745136],[.20,-.812,0x987042],[.273,-.790,0xb68a4a],
      [.29,-.746,0xc8a069]];
    sheet(straw,12,disk.length-1,(u,v,i,j)=>{
      const [width,h,col]=disk[j];
      return [local(width,h,u*tau),new THREE.Color(col)];
    },true);
    for (let i=0;i<21;++i) {
      const a=2.399*i+k, len=.096+.152*rand(17*k+i+3), w=.153+.095*cos(5*a);
      sheet(straw,3,2,(u,t)=>{
        const p=local(w*(1+t*.84),-.793-t*len,a+.49*t*t);
        const s=.036*(1-.83*t)*r;
        p.addScaledVector(x,s*sin(u*tau)).addScaledVector(z,s*cos(u*tau));
        return [p,blend(0x86603e,0xd7b26e,t)];
      },true,true);
    }
    const neck=local(0,1.07,0);
    const baton=V(.009*sin(k*3),Math.min(.278,py+.090),.006*cos(k*3));
    strand(straw,[neck,local(0,1.48,0),baton,V(-baton.x,baton.y+.047,-baton.z)],
      t=>.0061-.0027*t,[0x856037,0xd5b06a],7,6,4.1);
  });

  // Dried stems woven in three plies along the back of the heads.
  for (let k=0;k<3;++k) {
    const pts=[];
    for (let i=0;i<=22;++i) {
      const t=i/22, a=t*21+k*tau/3;
      pts.push(V(.0108*sin(a)-.003*t,.084+.221*t,-.004+.007*cos(a)));
    }
    strand(straw,pts,t=>.0076-.0015*t,[0x775328,0xe2c481],32,8,12,true);
  }

  // Torn dry leaf sheaths splay beyond the bulbs.
  function husk(a,b,c,d,width,twist,key) {
    const path=new THREE.CubicBezierCurve3(a,b,c,d);
    sheet(straw,4,10,(u,t,i,j)=>{
      const q=u*2-1;
      const p=path.getPoint(t);
      const along=path.getTangent(t);
      const across=V(0,0,1).cross(along).normalize().applyAxisAngle(along,twist*t);
      const front=along.clone().cross(across);
      const w=width*pow(.03+sin(PI*pow(t,.8)),.62)*(.79+.25*(1-t))*
        (.97+.076*cos(29*t+key+2*q));
      p.addScaledVector(across,q*w).addScaledVector(front,w*(.63*q*q-.11));
      const color=blend(0x745124,0xc1a04f,.17+.61*t+.15*cos(key+q)+.15*q);
      if (i===2 || i===0) color.lerp(new THREE.Color(0xf1d489),.48);
      return [p,color];
    });
  }
  husk(V(-.008,.24,0),V(-.049,.254,.024),V(-.093,.25,.05),V(-.079,.185,.026),.012,-2.18,1);
  husk(V(-.01,.242,-.009),V(-.021,.229,-.028),V(-.088,.263,-.03),V(-.093,.209,-.011),.008,2.8,2);
  husk(V(.01,.23,.001),V(.031,.253,.021),V(.084,.247,.04),V(.071,.184,.037),.011,1.78,3);
  husk(V(.008,.235,.001),V(.025,.226,.005),V(.069,.261,.019),V(.093,.233,.033),.006,-2.1,4);
  husk(V(-.02,.176,-.015),V(-.086,.148,-.014),V(-.057,.147,.025),V(-.067,.112,.049),.008,-2.5,5);
  husk(V(.014,.157,.013),V(.049,.141,.026),V(.051,.129,.044),V(.079,.093,.046),.007,1.66,6);
  for (let i=0;i<10;++i) {
    const a=i*2.399, x=.011*sin(a),z=.011*cos(a), l=.04+.031*rand(87+i);
    husk(V(x*.69,.248,z*.69),V(x,.273,z),V(x*1.02,.292,z*1.25),
      V(x*2.8,.261+l,z*1.8),.005+.005*rand(56+i),2.13*sin(i),i);
  }

  // A continuous hanging eye is captured beneath the tight diagonal whipping.
  const madder=[0x5a1b16,0xcd4025], lit=[0x73241d,0xda5728];
  const loop=[V(-.009,.249,-.007),V(-.018,.282,-.006),V(-.031,.332,.001),
    V(-.023,.36,.005),V(-.003,.377,.006),V(.013,.374,.003),V(.03,.346,.002),
    V(.024,.321,-.005),V(.010,.272,-.012),V(.004,.251,-.007)];
  strand(cord,loop,()=>.0042,madder,64,10,81);
  const wrap=[];
  for (let i=0;i<=54;++i) {
    const a=5.3*tau*i/54-1.18;
    wrap.push(V(.0157*sin(a)-.001,.254+.026*i/54+.0018*sin(a),.0159*cos(a)-.003));
  }
  strand(cord,wrap,()=>.00385,lit,83,7,98);
  const knot=[V(-.016,.253,-.004),V(-.013,.258,.016),V(.003,.265,.024),
    V(.008,.273,.017),V(.003,.274,.012),V(-.005,.268,.018),
    V(.002,.261,.022),V(.016,.254,.017),V(.02,.252,.005)];
  strand(cord,knot,()=>.0045,madder,24,8,13);
  for (const s of [-1,1]) {
    const end=V(s*(s===1?.054:.035),.223+.011*s,.045);
    strand(cord,[V(.003,.265,.017),V(.017*s,.259,.022),V(.039*s,.245,.036),end],
      t=>.0037-.001*t,lit,13,7,11);
    for (let i=0;i<5;++i) {
      const dx=.003*cos(i*2.51), dz=.003*sin(i*2.51);
      strand(cord,[end.clone().add(V(dx*.45,.006,dz*.45)),end.clone().add(V(dx,0,dz)),
        end.clone().add(V(2*dx,-.008-.004*rand(i),2*dz))],
        t=>.0016-.00148*t,i%2?lit:madder,3,4);
    }
  }

  let bottom=Infinity;
  const all=[bulbs,straw,peel,cord];
  for (const b of all) {
    for (let i=1;i<b.p.length;i+=3) bottom=Math.min(bottom,b.p[i]);
  }
  for (const b of all) {
    for (let i=1;i<b.p.length;i+=3) b.p[i]-=bottom;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.ix);
    g.computeVertexNormals();
    const normal=g.getAttribute('normal');
    for (const [a,c] of b.seams) {
      const v=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,c)).normalize();
      normal.setXYZ(a,v.x,v.y,v.z);
      normal.setXYZ(c,v.x,v.y,v.z);
    }
    const mat=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,
      vertexColors:true,...b.settings});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=b.name;
    root.add(mesh);
  }
  return root;
}
