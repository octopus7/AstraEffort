import * as THREE from 'three';

export const view = [.23,.19,1];

export function createProp(){
  const tree=new THREE.Group();
  tree.name='Bare tree in winter';
  let seed=13362913;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rnd=(a,b)=>a+(b-a)*rand(), V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos;
  const up=V(0,1,0), C=c=>new THREE.Color(c);

  function batch(name,roughness){
    const points=[],colors=[],idx=[];
    function vertex(p,c){
      colors.push(c.r,c.g,c.b); points.push(p.x,Math.max(p.y,0),p.z);
      return points.length/3-1;
    }
    function connect(a,b,loop=true){
      const n=a.length;
      for(let j=0;j<(loop?n:n-1);j++){
        const k=(j+1)%n;
        idx.push(a[j],a[k],b[j],b[j],a[k],b[k]);
      }
    }
    function close(a,m,bottom=false){
      a.forEach((p,i)=>{const r=a[(i+1)%a.length];idx.push(m,bottom?r:p,bottom?p:r)});
    }
    function build(){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geo.setIndex(idx);geo.computeVertexNormals();
      const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,vertexColors:true,roughness}));
      mesh.name=name;tree.add(mesh);
    }
    return {vertex,connect,close,build};
  }
  const bark=batch('Ash grey bark and russet winter twigs',.94);
  const dust=batch('Old snow in the fork of the boughs',.76);
  const fiber=batch('Dry woven grass and osier',.9);

  // Snow collects on upward-facing ledges. Each drift narrows where the bough turns upright.
  function drift(pts,radii,lo,hi){
    let previous;
    const start=rnd(.02,.245),end=rnd(.71,.97);
    for(let j=lo;j<hi;j++){
      const d=pts[j+1].clone().sub(pts[j]).normalize();
      const u=up.clone().cross(d).normalize(), w=d.clone().cross(u).normalize();
      const steps=5;
      for(let k=0;k<=steps;k++){
        if(j!==lo && !k)continue;
        const a=j===lo?start:0,b=j===hi-1?end:1;
        const f=a+(b-a)*k/steps;
        const t=(j-lo+k/steps)/(hi-lo);
        const r=THREE.MathUtils.lerp(radii[j],radii[j+1],f);
        const factor=Math.min(1,.16+Math.pow(sin(pi*t),.56)*1.3);
        const p=pts[j].clone().lerp(pts[j+1],f).addScaledVector(w,r*.77);
        const thickness=Math.min(.093,r*.62+.019)*factor;
        const width=Math.min(.265,r*.92+.018)*factor;
        const ring=[];
        for(let i=0;i<9;i++){
          const angle=tau*i/9;
          const q=p.clone().addScaledVector(u,cos(angle)*width*rnd(.88,1.09))
            .addScaledVector(w,sin(angle)*thickness*rnd(.82,1.17)+.007*cos(i+t*19));
          ring.push(dust.vertex(q,C(0x7593ad).lerp(C(0xc2d7e2),Math.max(.04,.23+.77*sin(angle)))));
        }
        if(previous)dust.connect(previous,ring);
        else dust.close(ring,dust.vertex(p,C(0xa9c6dd)),true);
        if(j===hi-1&&k===steps)dust.close(ring,dust.vertex(p,C(0xaccadd)));
        previous=ring;
      }
    }
  }

  function sweep(path,n,allowSnow=true,broken=false){
    const pts=path.map(p=>V(...p)), radii=path.map(p=>p[3]);
    let prev,u=V(1,0,0);
    const ridges=Array.from({length:n},(_,i)=>rnd(-.06,.067)+(n>=20?.059*cos(tau*i*9/n):0));
    const shade=ridges.map(r=>rnd(.8,1.12)+r*2.6);
    const rows=[],phase=rnd(0,tau);
    for(let i=0;i<pts.length;i++){
      const here=pts[i],r=radii[i];
      const d=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize();
      if(Math.abs(d.dot(u))>.958)u=Math.abs(d.z)<.85?V(0,0,1):V(0,1,0);
      u.addScaledVector(d,-u.dot(d)).normalize();
      const w=d.clone().cross(u),ring=[],row=[];
      for(let j=0;j<n;j++){
        const a=j*tau/n+phase+.071*i, rr=r*(1+ridges[j]+.024*sin(i+j*1.1));
        const p=here.clone().addScaledVector(u,rr*cos(a)).addScaledVector(w,rr*sin(a));
        let tint=C(0x594238).lerp(C(0x837265),Math.min(1,here.y/4+.18))
          .lerp(C(0x77442a),Math.max(0,1-r*21));
        if(here.y<.59)tint.lerp(C(0x474236),.44);
        if(p.y<.105)tint.multiplyScalar(.67);
        ring.push(bark.vertex(p,tint.multiplyScalar(shade[j]*rnd(.93,1.055))));
        row.push(p);
      }
      if(prev)bark.connect(prev,ring);
      else bark.close(ring,bark.vertex(here,C(0x503932)),true);
      if(i===pts.length-1){
        if(broken){
          let edge=ring;
          for(const [rad,off,color] of [[.85,.12,0xc19a67],[.69,.144,0xb38351],[.55,.154,0xd5a873],[.39,.16,0xb88757],[.27,.166,0xb47a47]]){
            const inside=row.map(q=>bark.vertex(q.clone().lerp(here,1-rad).addScaledVector(d,r*off),C(color)));
            bark.connect(edge,inside);edge=inside;
          }
          bark.close(edge,bark.vertex(here.clone().addScaledVector(d,r*.185),C(0x6b4230)));
        }else bark.close(ring,bark.vertex(here,C(0x91593d)));
      }
      prev=ring;rows.push(row);
    }
    // Riven outer bark with dark, slender grooves.
    if(n>=10)for(let j=1;j<n;j+=n>=24?3:4){
      let previous;
      const first=j%2===0?1:0,last=rows.length-1;
      for(let i=first;i<=last;i++){
        const p=rows[i][j].clone().lerp(pts[i],-.024);
        const w=.02+.25*sin(pi*(i-first)/(last-first));
        const ids=[bark.vertex(p.clone().lerp(rows[i][j-1],w*.6),C(0x9c8062)),
          bark.vertex(p.clone().lerp(pts[i],-.012),C(0x43352e)),
          bark.vertex(p.clone().lerp(rows[i][(j+1)%n],w),C(0x56423a))];
        if(previous)bark.connect(previous,ids,false);
        previous=ids;
      }
    }
    if(allowSnow){
      let lo=-1;
      for(let i=0;i<pts.length;i++){
        const snowy=i<pts.length-1 && radii[i]>.044 && Math.abs(pts[i+1].clone().sub(pts[i]).normalize().y)<.68;
        if(snowy&&lo<0)lo=i;
        if(!snowy&&lo>=0){drift(pts,radii,lo,i);lo=-1}
      }
    }
  }

  // Winter silhouette, with long elbows left from lost branches.
  sweep([[0,.001,0,.645],[.02,.26,.035,.486],[-.09,.63,.09,.374],[-.203,.97,.115,.336],
    [-.267,1.39,.065,.294],[-.192,1.76,0,.312],[-.23,2.09,-.02,.354],[.1,2.45,-.055,.29],
    [.275,2.94,.03,.263],[.054,3.36,.078,.223],[-.13,3.79,.121,.212],[.01,4.3,.03,.16],
    [-.28,4.72,-.145,.145],[-.73,5.21,-.214,.112],[-.61,5.66,-.33,.087],[-.85,6.17,-.43,.053],
    [-.65,6.55,-.49,.04]],30);
  for(let i=0;i<8;i++){
    const a=i*tau/8+rnd(-.185,.185),l=rnd(.91,1.34),bend=rnd(-.25,.25);
    const root=(x,y,r,b=0)=>[x*cos(a+b)-.056,y,x*sin(a+b)+.038,r];
    sweep([root(.17,rnd(.52,.88),.18),root(.375,.29,.191),root(l*.57,.135,.157,bend*.44),
      root(l*.84,.058,.092,bend),root(l,.009,.011,bend*.8)],10,i%3!==0);
  }
  sweep([[-.21,1.32,.1,.122],[-.11,1.53,.36,.129],[.04,1.66,.501,.107],[.079,1.69,.566,.089]],14,true,true);

  // Only the newest growth is generated. Each twig changes plane where it forks.
  function spray(start,heading,length,r,depth){
    const lateral=up.clone().cross(heading).normalize();
    if(lateral.lengthSq()<.1)lateral.set(1,0,0);
    const side=rand()>.5?1:-1;
    const q=heading.clone().addScaledVector(lateral,rnd(.07,.32)*side).normalize();
    const a=start.clone().addScaledVector(heading,length*.37);
    const b=a.clone().addScaledVector(q,length*.32);
    const tipDir=q.clone().addScaledVector(lateral,-side*rnd(.12,.49)).addScaledVector(up,rnd(.04,.47)).normalize();
    const end=b.clone().addScaledVector(tipDir,length*.31);
    sweep([[...start,r],[...a,r*.82],[...b,r*.6],[...end,depth?r*.49:.0039]],depth?6:5,false);
    if(!depth)return;
    spray(end,tipDir.clone().addScaledVector(lateral,side*rnd(-.4,.27)).normalize(),length*rnd(.52,.79),r*.56,depth-1);
    const fork=heading.clone().multiplyScalar(.8).addScaledVector(lateral,side*rnd(.55,1.29))
      .addScaledVector(up,rnd(-.33,.61)).normalize();
    spray(a,fork,length*rnd(.56,.91),r*.61,depth-1);
    if(depth>=2 && rand()>.31) spray(b,q.clone().addScaledVector(lateral,-side*.8).addScaledVector(up,.18).normalize(),length*.63,r*.48,0);
  }
  function arm(points,depth=2,extent=.68){
    sweep(points,points[0][3]>.13?12:8);
    const last=V(...points.at(-1)),out=last.clone().sub(V(...points.at(-2))).normalize();
    spray(last,out,extent,points.at(-1)[3]*1.03,depth);
  }
  const boughs=[
    [[-.65,6.55,-.49,.041],[-.49,6.86,-.44,.03],[-.51,7.19,-.37,.025]],
    [[-.79,6.09,-.43,.056],[-1.22,6.37,-.61,.043],[-1.48,6.69,-.61,.026]],
    [[-.68,5.27,-.22,.072],[-.27,5.8,-.08,.058],[.14,5.89,.26,.043],[.43,6.25,.49,.03]],
    [[-.24,5.81,-.04,.042],[-.13,6.25,.16,.029],[.09,6.68,.08,.023]],
    [[-.05,3.65,.113,.184],[.548,4.21,.23,.154],[.72,4.76,.224,.129],[1.35,5.08,.09,.109],
      [1.76,5.57,.105,.072],[1.86,6.02,.26,.054],[2.17,6.37,.211,.031]],
    [[1.71,5.54,.105,.073],[2.42,5.83,.11,.057],[2.77,6.12,-.123,.026]],
    [[.644,4.51,.23,.094],[.655,5.04,-.11,.08],[.986,5.62,-.4,.06],[1.05,6.16,-.539,.043],[1.33,6.55,-.48,.026]],
    [[1.29,5.05,.08,.065],[1.93,5.15,-.32,.056],[2.22,5.46,-.59,.028]],
    [[.006,4.26,.033,.129],[-.63,4.52,.28,.1],[-1.27,4.67,.35,.084],[-1.66,5.26,.37,.064],[-1.71,5.76,.17,.037]],
    [[-1.22,4.64,.351,.076],[-1.8,4.74,.71,.06],[-2.23,5.13,.78,.034]],
    [[-.22,1.98,.016,.254],[-.59,2.39,.048,.212],[-1.13,2.61,.058,.186],[-1.57,2.69,.23,.162],
      [-1.99,3.21,.245,.137],[-2.67,3.32,.31,.12],[-3.18,3.73,.24,.076],[-3.33,4.05,.38,.041]],
    [[-2.63,3.32,.31,.086],[-3.15,3.36,.02,.073],[-3.73,3.56,.109,.048],[-4.01,3.89,.045,.032]],
    [[-1.91,3.12,.212,.134],[-2.12,3.75,-.036,.098],[-2.54,4.16,-.174,.079],[-2.7,4.66,-.41,.05],[-2.64,5.01,-.53,.03]],
    [[-1.12,2.61,.069,.142],[-1.35,3.16,.136,.109],[-1.3,3.62,.042,.076],[-1.64,4.05,-.12,.04]],
    [[-1.3,3.48,.042,.058],[-.98,3.92,.209,.039],[-.94,4.26,.44,.026]],
    [[.1,2.41,-.05,.253],[.57,2.52,.013,.223],[1.12,2.8,.215,.177],[1.571,3.13,.16,.149],
      [2.27,3.201,.233,.117],[2.78,3.46,.16,.092],[3.54,3.74,.34,.065],[3.85,4.07,.342,.042]],
    [[2.27,3.201,.233,.106],[2.62,3.73,.159,.087],[3.02,4.04,.097,.072],[3.14,4.52,.19,.052],[3.51,4.97,.42,.031]],
    [[1.521,3.11,.16,.116],[1.54,3.6,-.05,.09],[1.92,4.1,.006,.068],[2.08,4.63,.144,.043]],
    [[3.01,4.04,.097,.052],[3.55,4.26,-.26,.038],[3.86,4.58,-.45,.024]],
    [[.216,2.82,.042,.181],[.58,3.19,-.59,.144],[.89,3.22,-1.21,.118],[1.47,3.51,-1.77,.093],[1.59,4.1,-2.239,.047]],
    [[.876,3.22,-1.21,.088],[.74,3.59,-1.83,.063],[.385,4.19,-2.24,.042]],
    [[-.13,2.14,-.128,.203],[-.54,2.61,-.81,.137],[-.711,3.11,-1.52,.114],[-1.24,3.37,-1.95,.094],[-1.47,3.68,-2.57,.07],[-1.93,4.15,-2.84,.045]],
    [[-.736,3.1,-1.54,.101],[-.56,3.47,-1.94,.073],[-.84,4.04,-2.52,.035]],
    [[-.306,4.72,-.154,.115],[-.52,4.95,-.86,.08],[-.412,5.35,-1.46,.06],[-.84,5.75,-1.925,.04]],
    [[-.04,3.597,.12,.131],[-.24,4.04,.91,.094],[-.08,4.41,1.69,.067],[-.39,4.98,2.13,.044]],
    [[-.16,4.18,1.27,.082],[.26,4.44,1.61,.06],[.59,4.92,2.17,.028]],
    [[.092,2.49,.084,.152],[.37,2.93,.671,.118],[.964,3.31,1.118,.084],[1.37,3.37,1.817,.067],[1.56,3.91,2.32,.042]],
    [[.87,3.274,1.045,.073],[.96,3.75,1.67,.053],[.78,4.17,2.098,.032]],
    [[-.455,2.24,.045,.168],[-.71,2.54,.682,.14],[-.93,2.58,1.31,.109],[-1.471,2.92,1.84,.083],[-1.93,3.66,2.01,.043]],
    [[-.93,2.58,1.31,.102],[-.85,3.072,1.955,.077],[-1.202,3.41,2.479,.048],[-1.32,3.89,2.775,.033]]
  ];
  boughs.forEach((path,i)=>arm(path, i%5===3?1:2, rnd(.46,.75)));
  [
    [[-3.14,3.721,.25,.059],[-3.17,4.11,-.12,.043],[-3.56,4.45,-.21,.029]],
    [[-1.65,5.24,.36,.045],[-2.11,5.63,.71,.032],[-2.6,5.79,.71,.023]],
    [[-1.61,2.77,.24,.074],[-2.01,2.92,.8,.059],[-2.32,3.29,1.19,.03]],
    [[-2.67,3.28,.32,.059],[-2.98,3.13,.67,.04],[-3.38,3.09,.87,.026]],
    [[2.79,3.46,.168,.067],[3.19,3.26,.58,.045],[3.71,3.18,.75,.027]],
    [[2.79,3.46,.166,.061],[2.92,3.71,-.46,.046],[3.36,3.76,-1.03,.029]],
    [[1.53,3.58,-.05,.06],[1.24,3.81,-.36,.047],[1.15,4.24,-.74,.032]],
    [[1.86,6.02,.26,.037],[1.65,6.36,.49,.029],[1.78,6.88,.7,.022]],
    [[-.53,4.95,-.85,.053],[-1.19,5.09,-.99,.038],[-1.54,5.49,-1.29,.029]]
  ].forEach(points=>arm(points,1,.56));

  // A small empty woven nest, retained in the crook through the winter.
  const base=V(1.86,3.32,.19);
  let last;
  for(const [r,h] of [[.093,-.098],[.243,-.035],[.305,.096],[.29,.131],[.228,.114],[.18,.022],[.108,.001]]){
    const row=[];
    for(let i=0;i<18;i++){
      const a=tau*i/18;row.push(fiber.vertex(base.clone().add(V(cos(a)*r,h+.014*sin(5*a),-sin(a)*r)),C(h>.1?0x9d6b3c:0x503324)));
    }
    if(last)fiber.connect(last,row);
    else fiber.close(row,fiber.vertex(base.clone().addScaledVector(up,h),C(0x4b3427)),true);
    last=row;
  }
  fiber.close(last,fiber.vertex(base,C(0x432b1f)));
  for(let s=0;s<24;s++){
    const angle=rnd(0,tau), start=rnd(-.045,.128), radius=.304+Math.min(0,start-.063)*.67;
    const straw=C([0x9b6637,0xb77b39,0xd1a466,0x754322][s%4]);
    let prev;
    for(let j=0;j<9;j++){
      const a=angle+j*.32, r=radius+.016*cos(3*a)+Math.max(0,j-6)*.027;
      const p=base.clone().add(V(cos(a)*r,start+.017*sin(a*3)+.022*cos(a*5+s),-sin(a)*r));
      const line=[];
      for(let i=0;i<4;i++){
        const q=tau*i/4,w=j===8?.003:.013;
        line.push(fiber.vertex(p.clone().add(V(cos(a)*cos(q)*w,-sin(q)*w,-sin(a)*cos(q)*w)),straw));
      }
      if(prev)fiber.connect(prev,line);prev=line;
    }
  }
  bark.build(); dust.build(); fiber.build();
  return tree;
}
