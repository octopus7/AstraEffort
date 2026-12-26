import * as THREE from 'three';

export const view=[.48,.71,1];

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const {sin,cos,PI}=Math, tau=PI*2, golden=2.39996323;
const ray=a=>V(cos(a),0,sin(a));
const offset=(p,d,m)=>p.clone().addScaledVector(d,m);
const blend=(a,b,t)=>a.clone().lerp(b,Math.min(1,Math.max(0,t)));
const tone=(c,k)=>c.clone().multiplyScalar(k);
function sampler(seed) {
  return (a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return a+(b-a)*seed/4294967296};
}

// Each material has a shared indexed mesh. Share vertices along a strip
// to smooth the bend, separate the two halves for a crisp folded edge.
function surface(parent,name,roughness=.86) {
  const pos=[],rgb=[],idx=[];
  function vertex(p,c) {
    pos.push(p.x,Math.max(0,p.y),p.z); rgb.push(c.r,c.g,c.b);
    return pos.length/3-1;
  }
  function strip(rows,wrap=false) {
    let prev;
    for (const row of rows) {
      const next=row.map(([p,c])=>vertex(p,c)),n=next.length;
      if(prev) for(let i=0;i<n-(wrap?0:1);i++) {
        const j=(i+1)%n;
        idx.push(prev[i],next[i],prev[j],prev[j],next[i],next[j]);
      }
      prev=next;
    }
  }
  function face(a,b,c,tint,tc=tint) {
    idx.push(vertex(a,tint),vertex(b,tint),vertex(c,tc));
  }
  function finish() {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setIndex(idx); g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m);
    mesh.name=name; parent.add(mesh);
  }
  return {strip,face,finish};
}

function axes(d) {
  const x=V().crossVectors(d,Math.abs(d.z)>.92?V(1):V(0,0,1)).normalize();
  return [x,V().crossVectors(x,d).normalize()];
}
function tube(batch,path,radius,color,sides=6) {
  const rows=[];
  for(let i=0;i<path.length;i++) {
    const p=path[i],t=i/(path.length-1);
    const d=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize();
    const [x,z]=axes(d),r=radius(t),c=color(t);
    rows.push(Array.from({length:sides},(_,k)=>{
      const a=k*tau/sides;
      return [offset(p,x,r*cos(a)).addScaledVector(z,r*sin(a)),c];
    }));
  }
  batch.strip(rows,true);
}

function radial(x,z,a) {
  return x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a));
}
function ringPoint(p,d,x,z,h,r,a) {
  return offset(p,d,h).addScaledVector(radial(x,z,a),r);
}
function cup(batch,p,d,profile,n=10) {
  const [x,z]=axes(d);
  batch.strip(profile.map(([h,r,color])=>Array.from({length:n},(_,i)=>
    [ringPoint(p,d,x,z,h,r,tau*i/n),C(color)])),true);
}

export function createProp() {
  const group=new THREE.Group(),random=sampler(501959);
  group.name='Grass in a pavement joint';
  const blades=surface(group,'Ribbon blades of annual bluegrass',.69);
  const seed=surface(group,'Rose-tinted panicle husks');
  const grassStems=surface(group,'Green culms');
  const moss=surface(group,'Cushion moss');
  const grit=surface(group,'Grit and mortar crumbs',.92);
  const runners=surface(group,'Sorrels • reddish creeping stalks');
  const leaves=surface(group,'Sorrel heart leaflets',.76);
  const bloom=surface(group,'Ivory petals with pink veins');

  // Roots follow two 7 mm flagstone joints. Place at paving surface y=0.
  // The long seam is z=-.076, the short return is x=.034.
  const long=x=>V(x,0,-.076),arm=z=>V(.034,0,z);
  const knots=[
    [long(-.226),.36,13],[long(-.166),.64,22],[long(-.105),.48,18],
    [long(-.06),1.1,38],[long(-.018),.73,29],[long(.031),.49,18],
    [long(.116),.75,29],[long(.158),.58,23],[long(.221),.25,14],
    [arm(-.012),.55,24],[arm(.056),.33,16],[arm(.094),.56,21],[arm(.157),.27,12]
  ];
  const palette=[0x507f42,0x509139,0x65872b,0x44844b,0x7a9e38];
  for(const [origin,scale,n] of knots) {
    const onArm=origin.z>-.074;
    for(let k=0;k<n;k++) {
      const a=golden*k+origin.x*24;
      const spread=random(-.011,.011),foot=random(-.0034,.0034);
      const p=origin.clone().add(onArm?V(foot,0,spread):V(spread,0,foot));
      const dir=ray(a),v=ray(a-PI/2),curl=random(-.81,.81);
      const dry=random()<.105,outer=k/n;
      const ramp=scale**.85,high=random(.126,.186)*ramp*(1-.65*outer);
      const b=random(.05,.106)*ramp*(.5+.67*outer);
      const w=random(.0033,.0059)*scale**.42,hue=C(dry?0xb88436:palette[k%5]);
      const roll=random(-1.45,1.45),flare=random(0,.37);
      const l=[],r=[];
      for(let j=0;j<9;j++){
        const t=j/8,width=w*(.56+.56*sin(t*2.64)-.81*t**3);
        const p0=offset(p,dir,b*t**1.8).addScaledVector(v,b*curl*t*t*.47);
        p0.y+=high*(1.52*t-.74*t*t-flare*t**4);
        p0.x-=high*.085*t*t;
        const fold=offset(p0,dir,-.32*width);
        fold.y-=.25*width;
        const side=v.clone().multiplyScalar(cos(roll*t)).addScaledVector(dir,.6*sin(roll*t));
        side.y=sin(roll*t)*.57;
        const g=blend(blend(C(dry?0x795030:0x234731),hue,t*1.87),
          C(dry?0xf9cd78:0xcfd95d),.84*t**3);
        l.push([[offset(p0,side,-width),tone(g,.79)],[fold,tone(g,1.19)]]);
        r.push([[fold,tone(g,.92)],[offset(p0,side,width),tone(g,1.08)]]);
      }
      blades.strip(l);blades.strip(r);
    }
  }

  // Forked panicles on thin, bowing stems above the broad folded blades.
  function panicle(p,h,lean,z) {
    const path=t=>offset(p,V(lean*t,h,z),t).add(V(.017*sin(t*PI),0,0));
    const olive=C(0x8c9b42),straw=C(0xd6be68);
    tube(grassStems,Array.from({length:10},(_,i)=>path(i/9)),t=>.00156-.0009*t,
      t=>blend(C(0x325530),straw,t),5);
    for(let i=0;i<11;i++){
      const t=.69+.027*i,a=golden*i+h*17,d=ray(a),v=ray(a-PI/2),s=h*(1-.055*i);
      const central=path(t),elbow=offset(central,d,.088*s).add(V(0,s*.044,0));
      const end=offset(central,d,.147*s).add(V(-.014*s,s*.135,0));
      tube(grassStems,[central,elbow,end],k=>.00076-.00035*k,k=>blend(olive,straw,k),4);
      for(let k=0;k<3;k++) {
        const from=k===0?elbow:k===1?blend(elbow,end,.55):end;
        const u=offset(from,d,.0046).addScaledVector(v,(k-1)*.0034).add(V(0,.009,0));
        const mid=blend(from,u,.48),w=.0024;
        const q=offset(mid,v,-w),r=offset(mid,v,w),ridge=offset(mid,d,.0021);
        const c=C(i%3===0?0xb66a42:0xb5a548);
        seed.face(from,q,ridge,olive,c);seed.face(from,ridge,r,c,straw);
        seed.face(q,u,ridge,c,straw);seed.face(ridge,u,r,straw,c);
      }
    }
  }
  panicle(long(-.062),.197,-.052,.027);
  panicle(long(-.048),.174,.032,-.021);
  panicle(long(.132),.149,.053,.008);
  panicle(arm(.093),.105,.063,.036);

  // The visible joint consists only of tiny moss cushions, dust and chips.
  for(let i=0;i<122;i++) {
    const p=i<81?long((i-40)*.00585):arm(-.073+(i-81)*.0058);
    const bare=(i%19<3||i%13===6);
    const radius=random(.0038,.0106)*(bare?.62:1);
    const tall=radius*random(.46,1.15),n=6;
    const center=offset(p,ray(i*golden),random(.001,.004));
    const rim=[],base=[],cap=offset(center,V(0,1),tall);
    const hue=bare?C(i%2?0xb69f80:0x716c5c):C([0x72933a,0x567141,0x355c39,0x879537][i%4]);
    const m=bare?grit:moss;
    for(let j=0;j<n;j++){
      const f=ray(j*tau/n+i),w=radius*random(.79,1.18);
      base.push(offset(center,f,w));
      rim.push(offset(center,f,w*.82).add(V(0,tall*random(.39,.84),0)));
    }
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      m.face(base[j],rim[j],base[k],tone(hue,.47),hue);
      m.face(base[k],rim[j],rim[k],tone(hue,.68),hue);
      m.face(rim[j],cap,rim[k],tone(hue,random(.85,1.17)));
      if(!bare){
        const bud=offset(blend(cap,rim[j],.64),V(0,1),random(.002,.008));
        moss.face(rim[j],blend(cap,rim[k],.49),bud,hue,C(0xb8c757));
        moss.face(blend(rim[j],rim[k],.5),cap,bud,tone(hue,.82),C(0x9eba4c));
      }
    }
  }

  function petiole(foot,tip,bow,scale) {
    const mid=blend(foot,tip,.44).add(bow);
    const path=Array.from({length:6},(_,i)=>{
      const t=i/5;
      return blend(blend(foot,mid,t),blend(mid,tip,t),t);
    });
    tube(runners,path,t=>scale*.00145*(1.12-.46*t),t=>blend(C(0x913f34),C(0xa48c48),t),5);
  }
  // Three paired lobes close over the slim reddish petiole.
  function sorrel(root,p,a,size,bronze=false) {
    petiole(root,p,V(.003,.012,-.003),size);
    const axis=V(random(-.38,.38),1,random(.04,.51)).normalize();
    const [x,z]=axes(axis);
    for(let k=0;k<3;k++){
      const angle=a+tau*k/3,f=radial(x,z,angle),side=radial(x,z,angle+PI/2);
      const len=random(.022,.03)*size;
      const base=C(bronze?0x7e4442:0x327141),edge=C(bronze?0xb55c40:0x66a53d);
      const patch=C(bronze?0xba803d:0x98b856);
      for(const sign of [-1,1]){
        const rows=[];
        for(const [t,w,reach] of [
          [0,.025,0],[.26,.32,0],[.45,.52,0],[.53,.59,0],
          [.62,.67,0],[.71,.69,0],[.82,.65,0],[.88,.54,.069],[.83,.34,.176]
        ]){
          const rib=offset(p,f,len*t).addScaledVector(axis,len*(.145*t+.073*sin(t*PI)));
          const border=offset(rib,side,sign*len*w).addScaledVector(axis,w*len*.24).addScaledVector(f,reach*len);
          const middle=blend(rib,border,.56);
          middle.y+=len*.042*w;
          const vein=blend(base,patch,t*.77);
          const c=t===.53||t===.62?blend(edge,patch,.74):blend(base,edge,t);
          const row=[[rib,vein],[middle,c],[border,blend(c,edge,.5)]];
          rows.push(sign<0?row.reverse():row);
        }
        leaves.strip(rows);
      }
    }
  }
  function blossom(root,p,d,s) {
    petiole(root,p,V(-.015,.016,-.003),s*1.09);
    d.normalize();
    const [x,z]=axes(d);
    cup(runners,p,d,[[-.005*s,.001*s,0x56653b],[0,.005*s,0x62933d],[.003*s,.003*s,0xa1b04d]],7);
    for(let k=0;k<5;k++) {
      const a=tau*k/5+.16,f=radial(x,z,a),side=radial(x,z,a+PI/2);
      const rows=[];
      for(const [t,w,y] of [[.1,.08,.02],[.38,.21,.28],[.68,.415,.34],[.86,.432,.39],[.97,.294,.45],[1,.083,.48]]) {
        const mid=offset(p,f,t*s*.018).addScaledVector(d,y*s*.018);
        const fill=blend(C(0xd77933),C(0xe3cabd),t*1.38);
        const vein=blend(C(0xab3451),C(0xd47e98),t*t);
        const rib=offset(mid,d,-.00078*s);
        const row=[];
        for(const sign of [-1,-.18,0,.18,1]){
          const pt=offset(blend(rib,mid,Math.abs(sign)),side,sign*w*s*.018);
          row.push([pt,sign===0?vein:Math.abs(sign)<.5?blend(fill,vein,.28):fill]);
        }
        rows.push(row);
      }
      bloom.strip(rows);
    }
    cup(bloom,p,d,[[.002*s,.005*s,0xe48d11],[.006*s,.0045*s,0xf0a408],[.008*s,.002*s,0xffdb51],
      [.0085*s,.0001*s,0xffda32]],9);
  }

  for(const [root,a,b,size,n] of [
    [long(-.183),-.023,.023,.88,6],[long(.067),.014,.016,1.03,8],
    [arm(.049),-.009,.008,.94,7],[arm(.147),.006,-.004,.64,4],[long(.186),.019,.004,.81,4]
  ]){
    for(let j=0;j<n;j++){
      const angle=golden*j+a*20;
      const p=offset(root,ray(angle),random(.023,.058)*size)
        .add(V(a,random(.024,.057)*size,b));
      sorrel(root,p,angle,size*random(.74,1.1),j===1||j===5);
    }
  }
  blossom(long(-.181),V(-.211,.088,-.041),V(-.21,1,.61),.96);
  blossom(long(.075),V(.057,.099,-.056),V(.39,1,.41),1.06);
  blossom(long(.078),V(.094,.076,-.018),V(.33,1,.67),.83);
  blossom(arm(.056),V(-.021,.078,.074),V(-.11,1,.89),1);
  blossom(arm(.049),V(.018,.082,.039),V(.04,1,.13),.73);

  for(const m of [blades,grassStems,seed,moss,grit,runners,leaves,bloom])m.finish();
  return group;
}
