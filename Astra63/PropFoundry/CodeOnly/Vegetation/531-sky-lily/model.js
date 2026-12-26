import * as THREE from 'three';

// 공중에 뜬 수련. Metres, Y up. Origin is the plumb point under the floating
// rhizome. The filaments end in drops of sky-water just above that plane.
export const view = [.295,.49,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const {PI,abs,sin,cos,pow}=Math;
const turn=PI*2;
const sat=t=>Math.min(1,Math.max(0,t));
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),sat(t));
const gradient=(colors,t)=>{
  const f=sat(t)*(colors.length-1), i=Math.min(Math.floor(f),colors.length-2);
  return blend(colors[i],colors[i+1],f-i);
};
const axes=y=>{
  y=y.clone().normalize();
  const x=y.clone().cross(V(0,0,1)).normalize();
  return {x,y,z:x.clone().cross(y)};
};
function polar(center,basis) {
  return (r,a,h,s=0)=>center.clone().addScaledVector(basis.y,h)
    .addScaledVector(basis.x,r*sin(a)+s*cos(a))
    .addScaledVector(basis.z,r*cos(a)-s*sin(a));
}

export function createProp() {
  const root=new THREE.Group();
  root.name='공중에 뜬 수련';
  const batches=[];
  function batch(name,roughness,options={}) {
    const b={name,roughness,options,p:[],c:[],uv:[],w:[],ix:[],seams:[]};
    batches.push(b);
    return b;
  }
  const pad=batch('Peacock green lily pads',.66);
  const stalk=batch('Jade stalks and aerial roots',.66);
  const silk=batch('Pearlescent rose and lilac petals',.53,
    {side:THREE.DoubleSide,emissive:0x671134,emissiveIntensity:.13});
  const gold=batch('Saffron pollen',.51,{emissive:0xec6f04,emissiveIntensity:.36});
  const spark=batch('Bioluminescent sky-water',.21,
    {emissive:0x15bebd,emissiveIntensity:.48,metalness:.23});
  const veil=batch('Iridescent root membranes',.45,
    {side:THREE.DoubleSide,emissive:0x104f64,emissiveIntensity:.19});

  function grid(b,n,m,sample,reverse=false,wrap=false) {
    const first=b.p.length/3;
    for (let j=0;j<=m;++j) {
      const row=first+j*(n+1);
      for (let i=0;i<=n;++i) {
        const [p,c,w]=sample(i/n,j/m,i,j);
        b.p.push(p.x,p.y,p.z);
        b.c.push(c.r,c.g,c.b);
        b.w.push(sat(w));
        b.uv.push(i/n,j/m);
        if (i && j) {
          const d=row+i, a=d-n-2;
          if (reverse) b.ix.push(a,d-1,a+1,d-1,d,a+1);
          else b.ix.push(a,a+1,d-1,d-1,a+1,d);
        }
      }
      if (wrap) b.seams.push([row,row+n]);
    }
  }
  function lathe(mat,p,axis,profile,n,weight,flutes=0) {
    const at=polar(p,axes(axis));
    grid(mat,n,profile.length-1,(u,t,i,j)=>{
      const [r,h,color,fold=0]=profile[j];
      const f=cos(flutes*turn*u);
      const c=new THREE.Color(color).multiplyScalar(.91+.06*sin(3*turn*u)+.14*f);
      return [at(r*(1+fold*f),u*turn,h),c,typeof weight==='function'?weight(t):weight];
    },false,true);
  }
  function sweep(b,points,radius,colors,n,m,weight) {
    const curve=new THREE.CatmullRomCurve3(points);
    const {normals,binormals}=curve.computeFrenetFrames(m,false);
    grid(b,n,m,(u,t,i,j)=>{
      const a=turn*u;
      const p=curve.getPointAt(t).addScaledVector(normals[j],radius(t)*cos(a))
        .addScaledVector(binormals[j],radius(t)*sin(a));
      const c=gradient(colors,t).multiplyScalar(.88+.19*cos(a+1.7*t)+.13*sin(3*a));
      return [p,c,weight(t)];
    },false,true);
    return curve;
  }

  const up=V(0,1,0), anchor=V(0,.244,0);
  lathe(stalk,anchor,up,[
    [.001,-.026,0x226076],[.017,-.020,0x28566a,.07],[.025,-.008,0x115c62,.10],
    [.029,.009,0x14836a,.11],[.017,.021,0x55a44d,.09],[.001,.023,0x94bf53]
  ],16,t=>.022*t,8);

  // Round, cleft pads. The tips of the radiating veins end in shallow cusps.
  // A second darker surface forms the exposed violet underside and rolled lip.
  function leaf(base,axis,radius,notch,phase,main=false) {
    const at=polar(base,axes(axis));
    const rays=main?13:9, div=main?6:4, n=div*rays;
    const rows=main?[.012,.135,.38,.66,.84,.94,.987,1]:[.015,.18,.48,.78,.94,1];
    const gap=main?.24:.31;
    function position(u,t,underside=0,side=0) {
      const a=notch+gap+(turn-2*gap)*u;
      const c=cos(u*turn*rays);
      const ripple=.025*sin(7*a+phase)+.046*sin(3*a+phase)+.018*sin(11*a+phase);
      const end=pow(abs(2*u-1),13);
      const r=radius*t*(1+ripple+.017*c-.17*end);
      const roll=pow(t,5)*(.095+.073*sin(a*5+phase)+.030*cos(a*10+phase))*(1-.55*end);
      const cup=.12*t*t-.069*t+.024*sin(2*a)*t-.010*end*t;
      const vein=.015*pow(.5+.5*c,5)*t*(1-t*.72);
      const angle=a+.039*sin(PI*t)+.07*sin(2*a)*t;
      const h=radius*(cup+roll+vein-.021*underside);
      return at(r,angle,h,side);
    }
    const wind=t=>.027+.46*pow(t,1.56);
    const sector=main?[0,.086,.302,.50,.698,.914]:[0,.142,.50,.858];
    const rayU=i=>(Math.floor(i/div)+sector[i%div])/rays;
    for (const under of [0,1]) {
      grid(pad,n,rows.length-1,(u,v,i,j)=>{
        u=rayU(i);
        const t=rows[j], a=notch+(turn-2*gap)*u;
        const c=gradient(under?
          [0x19445b,0x313768,0x62427d,0x795283]:
          [0x092340,0x07354e,0x08595c,0x117663,0x24946b],t);
        c.multiplyScalar(.88+.13*cos(a*3+phase)+.085*sin(8*a+phase));
        if (i%div===0) c.lerp(new THREE.Color(under?0x905988:0x82d890),.20+.086*t);
        if (i===0 || i===n || t===1) c.lerp(new THREE.Color(0x99e79c),.38);
        if (!main) c.lerp(new THREE.Color(0x0a4660),.21);
        return [position(u,t,under),c,wind(t)];
      },!under);
    }
    grid(pad,n,1,(u,t,i)=>[position(rayU(i),1,t),blend(0x99dc79,0x296c69,t),wind(1)],true);
    for (const i of [0,1]) {
      grid(pad,rows.length-1,1,(v,t,j)=>{
        const r=rows[j];
        return [position(i,r,t),blend(0x93db91,0x655081,t),wind(r)];
      },i===0);
    }
    // Beads of sky-water gather in the fluted rim of the leaf.
    for (let i=1;i<rays;++i) {
      if (main || i%3===1) {
        const t=main?.94:.78;
        const node=position(i/rays,t);
        const r=(main?.0033:.0025)*(1+.29*cos(4*i));
        lathe(spark,node,axis,[[.001,-.001,0x167773],[r,.0006,0x58e8db],
          [.001,r,0xe3ffda]],7,wind(t));
      }
    }
  }
  leaf(V(-.009,.266,.006),V(.018,.994,.08).normalize(),.164,.18,.3,true);
  const sideA=V(.146,.229,.007), sideB=V(-.139,.226,.027);
  sweep(stalk,[anchor,V(.072,.237,-.02),sideA],t=>.005-.002*t,
    [0x25634c,0x46ad6c],6,7,t=>.032*t);
  sweep(stalk,[anchor,V(-.072,.233,.009),sideB],t=>.005-.002*t,
    [0x25634c,0x46ad6c],6,7,t=>.032*t);
  leaf(sideA,V(-.24,.95,.22).normalize(),.089,1.03,3.1);
  leaf(sideB,V(.39,.89,.21).normalize(),.073,-1.55,2.0);

  const flower=V(-.023,.316,.018), face=V(.084,.951,.30).normalize();
  const bud=V(.122,.314,-.058), lean=V(.33,.94,-.01).normalize();
  const stemColors=[0x135158,0x3e9e62,0x91ba54];
  sweep(stalk,[anchor,V(-.008,.268,.004),V(-.026,.283,.016),flower],
    t=>.009-.003*t,stemColors,8,7,t=>t*.16);
  sweep(stalk,[anchor,V(.065,.273,-.047),V(.103,.286,-.056),bud],
    t=>.0054-.002*t,stemColors,7,9,t=>t*.24);

  // Outermost sepals, three widening whorls of pointed petals, then the inner
  // cup. Every blade has a folded midrib, upturned edges and a different twist.
  function whorl(origin,axis,count,phase,reach,lift,halfWidth,palette,layer) {
    const at=polar(origin,axes(axis));
    const rib=layer>=0?[-1,-.71,-.09,0,.09,.71,1]:[-1,-.36,0,.36,1];
    const steps=9;
    for (let k=0;k<count;++k) {
      const a=phase+turn*k/count;
      const seed=k*7.913+phase*13;
      const len=reach*(1+.047*sin(seed)), rise=lift*(1+.083*cos(seed));
      const curl=.109*sin(1.5*seed), twist=.21*cos(seed*3.6);
      grid(silk,rib.length-1,steps,(u,t,i)=>{
        const q=rib[i], w=halfWidth*pow(sin(PI*(.034+.965*pow(t,.96))),.76);
        const roll=q*q*w*(.16+.109*sin(PI*t));
        const fold=w*(.091*abs(q)+.072*cos(PI*q));
        const r=.004+len*(.97*t+.03*sin(PI*t))-.13*abs(q)*w;
        const y=.002*layer+rise*(.67*t+.34*t*t)+roll+fold+twist*w*q+
          .005*cos(2*a+.4*layer)*pow(t,5)-.005*sin(PI*t)*Math.max(0,1-.3*layer);
        const p=at(r,a+curl*t,y,w*q);
        const c=gradient(palette,t);
        c.multiplyScalar(.70+.10*sin(seed)+.054*q+.09*cos(PI*q*2));
        if (q===0) c.lerp(new THREE.Color(layer<0?0x95bc68:0xffdbcc),.028+.14*t);
        if (abs(q)===1) c.lerp(new THREE.Color(layer<0?0x47866c:0xffcadb),.032+.16*t*t);
        return [p,c,.16+.62*pow(t,1.37)];
      },true);
    }
  }
  const hueSepal=[0x175451,0x248365,0x438b88,0x8784bf];
  whorl(flower,face,7,.25,.106,.009,.029,hueSepal,-1);
  whorl(flower,face,12,.04,.132,.021,.028,
    [0x5c1048,0x921865,0xb72794,0xe64fb7,0xc99cf9],0);
  whorl(flower,face,11,.30,.108,.039,.025,
    [0x760d47,0xc62368,0xf64995,0xff85ca,0xfbc7fb],1);
  whorl(flower,face,9,.06,.084,.057,.022,
    [0x9f3449,0xed3f6d,0xff778e,0xffafc7,0xffdded],2);
  whorl(flower,face,8,.42,.059,.057,.014,
    [0xe3840b,0xff8c14,0xff974e,0xffb889,0xfff6d8],3);
  lathe(silk,bud,lean,[
    [.004,-.006,0x206858],[.017,.002,0x216e64],[.024,.016,0x644273,.03],
    [.026,.027,0x992260,.06],[.023,.043,0xca4272,.07],[.016,.058,0xe9608b,.08],
    [.008,.068,0xff93b7,.11],[.0003,.076,0xffd9ea]
  ],30,t=>.24+.31*t,6);
  const budAt=polar(bud,axes(lean));
  for (let i=0;i<6;++i) {
    const sepals=[[.004,-.006,.45],[.019,.002,.54],[.027,.016,.55],[.029,.027,.45],
      [.026,.042,.29],[.020,.055,.007]];
    grid(silk,6,sepals.length-1,(u,t,k,j)=>{
      const [r,h,w]=sepals[j], a=i*turn/6+w*(2*u-1)+.25*t;
      const color=gradient([0x173b5c,0x0a655f,0x2d976c,0x75c792],t);
      if (k===3) color.lerp(new THREE.Color(0xb2e789),.26);
      return [budAt(r-.002*abs(u-.5),a,h),color,.24+.25*t];
    });
  }

  const bloom=polar(flower,axes(face));
  lathe(gold,bloom(0,0,.006),face,[
    [.004,-.006,0x9a5714],[.010,.006,0xc97309],[.018,.022,0xed8b04,.09],
    [.015,.029,0xffc920,.14],[.008,.027,0xf67712],[.001,.031,0xffde57]
  ],22,.19,11);
  for (let i=0;i<23;++i) {
    const a=turn*i/23, r=.027+.005*sin(i*2.4), h=.036+.007*cos(i*3.8);
    const end=bloom(r,a,h);
    sweep(gold,[bloom(.006,a,.014),bloom(.017,a,.025),end],
      t=>.00156-.00066*t,[0xcd5d09,0xffc32a],4,2,t=>.18+.13*t);
    lathe(gold,end,face,[
      [.001,-.002,0xe57209],[.0032,.0007,0xffbb11],[.0025,.0042,0xffe254],
      [.0004,.006,0xfffa97]
    ],5,.31);
  }

  // Aerial roots coil into a loose descending spiral. Fins catch the air,
  // while the translucent-coloured terminal drops stay attached at their tips.
  const roots=[
    [[.004,.235,.004],[-.012,.174,.029],[.017,.113,.033],[.016,.080,.027],[-.004,.05,.007],[-.009,.031,.005]],
    [[.011,.24,.004],[.074,.184,.026],[.086,.14,.011],[.06,.094,-.012],[.055,.066,-.006]],
    [[-.008,.243,.007],[-.059,.202,.04],[-.091,.154,.036],[-.091,.126,.012],[-.078,.099,.009]],
    [[.015,.24,-.01],[.078,.206,-.044],[.115,.162,-.018],[.115,.129,.019],[.10,.116,.025]],
    [[-.008,.235,-.01],[-.048,.193,-.019],[-.034,.118,-.018],[-.022,.086,-.012],[-.033,.057,-.011]],
    [[.004,.232,-.011],[.028,.17,-.041],[.022,.136,-.043],[.025,.104,-.041],[.029,.08,-.038]],
    [[-.016,.24,-.005],[-.082,.205,-.015],[-.123,.188,.014],[-.128,.166,.033],[-.119,.15,.038]]
  ];
  roots.forEach((points,i)=>{
    const weight=t=>.01+(.99-.036*i)*pow(t,1.2);
    const path=sweep(stalk,points.map(p=>V(...p)),t=>.00082+.0031*pow(1-t,1.4),
      [0x184362,0x156c83,0x29b6bc,0xa0fff3],5,18,weight);
    if (i<5) {
      grid(veil,4,17,(u,t)=>{
        const f=.97*t, q=2*u-1;
        const tangent=path.getTangentAt(f);
        const across=tangent.clone().cross(V(0,0,1)).normalize()
          .applyAxisAngle(tangent,i*1.3+f*4.35);
        const width=(.0086+.002*sin(7*i))*pow(sin(PI*(.01+.989*t)),.78);
        const p=path.getPointAt(f).addScaledVector(across,q*width)
          .addScaledVector(tangent.clone().cross(across),q*q*width*.26);
        const c=gradient([0x224066,0x2b7497,0x42cbc8,0x7cf3fa],t);
        if (abs(q)===1) c.lerp(new THREE.Color(0x7eabf3),.41);
        return [p,c,weight(f)];
      });
    }
    const r=i===0?.0097:.0059+.0017*sin(4*i);
    const tip=path.getPointAt(1);
    lathe(spark,tip,up,[
      [.001,-2.45*r,0xbbffec],[.73*r,-2.22*r,0x58e7ea],[r,-1.58*r,0x2ac1da],
      [.87*r,-1.21*r,0x20b7cf],[.36*r,-.55*r,0x419bd4],[.0007,.001,0xb1fcff]
    ],8,weight(1));
  });

  let lowest=Infinity;
  for (const b of batches) {
    for (let i=1;i<b.p.length;i+=3) lowest=Math.min(lowest,b.p[i]);
  }
  for (const b of batches) {
    const g=new THREE.BufferGeometry();
    for (let i=1;i<b.p.length;i+=3) b.p[i]-=lowest;
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.w,1));
    g.setIndex(b.ix);
    g.computeVertexNormals();
    const normals=g.getAttribute('normal');
    for (const [a,d] of b.seams) {
      const n=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,d)).normalize();
      normals.setXYZ(a,n.x,n.y,n.z);
      normals.setXYZ(d,n.x,n.y,n.z);
    }
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,
      roughness:b.roughness,...b.options});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=b.name;
    root.add(mesh);
  }
  return root;
}
