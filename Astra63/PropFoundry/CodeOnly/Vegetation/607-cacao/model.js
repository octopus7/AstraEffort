import * as THREE from 'three';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const Y=V(0,1,0), TAU=2*Math.PI;
const polar=a=>V(Math.cos(a),0,Math.sin(a));
const tint=(c,l)=>new THREE.Color(c).multiplyScalar(l);
const fade=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);

// A pruned bearing cacao tree, with a first jorquette at 1.5 metres.
// The root collar sits at the origin. All the whorls are authored in world metres.
export function createProp(){
  const tree=new THREE.Group();
  tree.name='카카오나무';
  let seed=607;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const pick=items=>items[Math.floor(random()*items.length)];
  const batches=[];
  function batch(name,roughness,sided=false){
    const p=[],rgb=[],uv=[],w=[],ix=[];
    const material=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
      side:sided?THREE.DoubleSide:THREE.FrontSide});
    const vertex=(point,c,weight,u,v)=>{
      p.push(point.x,point.y,point.z); rgb.push(c.r,c.g,c.b);
      w.push(Math.max(0,Math.min(1,weight)));uv.push(u,v);
      return w.length-1;
    };
    const tri=(a,b,c)=>ix.push(a,b,c);
    function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
    batches.push(()=>{
      const g=new THREE.BufferGeometry();
      for(const [attr,a,n] of [['position',p,3],['color',rgb,3],['uv',uv,2],['windWeight',w,1]])
        g.setAttribute(attr,new THREE.Float32BufferAttribute(a,n));
      g.setIndex(ix);
      g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,material);mesh.name=name;tree.add(mesh);
    });
    return {vertex,tri,quad};
  }
  const bark=batch('Fluted cinnamon-grey cacao bark',.92);
  const leaf=batch('Leathery cacao foliage and copper flush',.62,true);
  const fruit=batch('Ribbed cacao husks',.7);
  const petal=batch('Ivory star flowers',.75,true);

  function axisFrame(dir,axis){
    const a=(axis||V(0,0,1)).clone();
    if(Math.abs(a.dot(dir))>.97)a.set(1,0,0);
    a.addScaledVector(dir,-dir.dot(a)).normalize();
    return [a,dir.clone().cross(a)];
  }
  function knit(batch,last,ring){
    const n=ring.length;
    for(let k=0;k<n;k++){
      const j=(k+1)%n;
      batch.quad(last[k],last[j],ring[j],ring[k]);
    }
  }
  // Parallel-transported sections preserve the long grain on curved limbs.
  function limb(points,radii,sides,col,w0,w1,fluted=false){
    const grain=Array.from({length:sides},()=>.69+.44*random());
    const layers=[];
    let last,prev;
    const end=points.length-1;
    for(let j=0;j<=end;j++){
      const centre=points[j],t=j/end;
      const tangent=points[Math.min(end,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize();
      const [a,b]=axisFrame(tangent,prev);prev=a;
      const ring=[],skin=[];
      const w=w0+(w1-w0)*t;
      for(let k=0;k<sides;k++){
        const theta=TAU*k/sides+.09*Math.sin(t*5);
        const foot=fluted?Math.max(0,1-centre.y/.6):0;
        const flute=fluted&&k%3===0?1:0;
        const r=radii[j]*(1+.07*Math.sin(3*theta+t*5)+.045*Math.cos(7*theta-t*9)+foot*flute*(.72+.25*Math.cos(theta*4+1.14)));
        const pos=centre.clone().addScaledVector(a,r*Math.cos(theta)).addScaledVector(b,r*Math.sin(theta));
        if(fluted)skin.push(pos);
        const light=grain[k]*(.84+.24*t+.09*Math.cos(theta*3+t*11))*(1-foot*(.45-.41*flute));
        const tone=fluted?fade(col,0x75624a,.12+.21*Math.sin(theta*3+t*9)**2):new THREE.Color(col);
        ring.push(bark.vertex(pos,tone.multiplyScalar(light),w,k/sides,t));
      }
      if(fluted)layers.push(skin);
      if(last)knit(bark,last,ring);
      if(j===0||j===end){
        const cap=bark.vertex(centre,tint(col,j?.98:.62),w,.5,.5);
        for(let k=0;k<sides;k++){
          const a=ring[k],b=ring[(k+1)%sides];
          if(j)bark.tri(cap,a,b);else bark.tri(cap,b,a);
        }
      }
      last=ring;
    }
    if(fluted){
      // Thin breaks in the lichened bark follow the very same ruled sections.
      for(let k=0;k<sides;k++)for(let j=1;j<end;j++){
        if((k*7+j*5)%9>3)continue;
        const off=layers[j][k].clone().sub(points[j]).normalize().multiplyScalar(.0035);
        const mark=(t,s,c)=>{
          const lo=layers[j][k].clone().lerp(layers[j][(k+1)%sides],s);
          const hi=layers[j+1][k].clone().lerp(layers[j+1][(k+1)%sides],s);
          const pos=lo.lerp(hi,t).add(off);
          return bark.vertex(pos,new THREE.Color(c),w0+(w1-w0)*(j+t)/end,s,t);
        };
        const t=.21+.11*((j+k*3)%4),s=.25+.21*((2*j+k)%3);
        const c=(j+k)%4===0?0x946c50:0x553b30;
        bark.quad(mark(t-.16,s,c),mark(t,s+.092,c),mark(t+.39,s-.021,c),mark(t+.12,s-.04,c));
      }
    }
  }

  const spine=[
    [0,0,0,.244],[0,.061,0,.181],[-.015,.18,.017,.151],[-.058,.40,.04,.138],
    [-.105,.68,.034,.128],[-.128,.916,.013,.124],[-.094,1.177,.014,.113],
    [-.031,1.411,.022,.118],[.009,1.557,.009,.143],[-.018,1.705,-.043,.109],
    [.043,1.906,-.116,.079],[.137,2.123,-.17,.065],[.205,2.349,-.176,.049],
    [.283,2.579,-.095,.034],[.232,2.796,.04,.019]
  ];
  const centres=spine.map(([x,y,z])=>V(x,y,z));
  const weights=[0,0,0,.003,.008,.014,.026,.033,.043,.061,.093,.129,.17,.23,.28];
  limb(centres.slice(0,10),spine.slice(0,10).map(p=>p[3]),18,0x80533b,0,.062,true);
  limb(centres.slice(9),spine.slice(9).map(p=>p[3]),9,0x865439,.062,.28);

  // Each blade has a folded profile, a contrasting midrib, a rolled margin
  // and a tapering drip tip. Newly emerged leaves hang before stiffening.
  const greens=[0x326b31,0x36732e,0x2a713b,0x4d862f,0x1a593e,0x477b2f,0x54862f];
  const young=[0xab5532,0xd47b3b,0x985030,0xc76a34];
  function blade(attach,angle,length,pitch,roll,weight,flush){
    const d=polar(angle),right=d.clone().cross(Y);
    const petiole=attach.clone().addScaledVector(d,.042).addScaledVector(Y,.014+.033*random());
    limb([attach,petiole],[.006,.0038],3,flush?0xa55a2e:0x84943c,weight,weight+.03);
    const width=length*(flush?.131+.038*random():.165+.06*random());
    const palette=flush?pick(young):pick(greens);
    const light=(.78+.31*random())*(.87+.17*(attach.y-1.75));
    const base=fade(palette,flush?0x783728:0x154333,.45);
    const tip=fade(palette,flush?0xeaa252:0x96b344,flush?.46:.22);
    const rib=flush?0xfdbd76:0xb4c963;
    const bend=random()*.165+.103, curl=(random()-.5)*.22, twist=(random()-.5)*.92;
    const rows=[[0,.023],[.155,.65],[.39,1],[.636,.88],[.825,.445],[.931,.123],[1,.009]];
    const point=t=>{
      const reach=length*t*Math.cos(pitch)*(1-.066*t);
      const rise=length*(t*Math.sin(pitch)+bend*Math.sin(t*Math.PI)-.121*t*t);
      return petiole.clone().addScaledVector(d,reach).addScaledVector(Y,rise)
        .addScaledVector(right,length*curl*t*t);
    };
    let prev,veins;
    for(const [t,r] of rows){
      const c=point(t),tan=point(t+.001).sub(point(t-.001)).normalize();
      const u=right.clone().applyAxisAngle(tan,roll+twist*t);
      const normal=u.clone().cross(tan).normalize();
      const ribWidth=.007+(.027-.024*t)*r;
      const col=fade(base,tip,Math.min(1,1.32*t)).multiplyScalar(light*(.95+.13*Math.sin(t*2.7)));
      const v=weight+.03+(.995-weight-.03)*(.82+.18*Math.sin(angle)**2)*t;
      const at=(k,l)=>c.clone().addScaledVector(u,k*width).addScaledVector(normal,l*width);
      const ring=[],sides=[];
      for(const sign of [-1,1]){
        const side=at(r*sign,-r*(.21+.07*Math.sin(t*8+sign*angle)));
        const mid=at(ribWidth*sign,0);
        sides.push({side,mid,v});
        ring.push(leaf.vertex(side,tint(col,sign===1?.93:.79),v,(sign+1)/2,t));
        ring.push(leaf.vertex(mid,tint(col,1.04),v,.5+sign*.014,t));
        ring.push(leaf.vertex(mid,fade(col,rib,.62-.32*t),v,.5+sign*.014,t));
      }
      if(prev){
        for(const [a,b] of [[0,1],[2,5],[4,3]])leaf.quad(prev[a],prev[b],ring[b],ring[a]);
        if((t===.39||t===.636||t===.825)&&length>.345){
          // Pin the pale lateral veins to a single lamina triangle apiece.
          for(let i=0;i<2;i++){
            const start=veins[i].mid, end=i?sides[i].side:veins[i].side;
            const along=i?veins[i].side:sides[i].mid;
            const dir=end.clone().sub(start).cross(along.clone().sub(start)).normalize();
            if(dir.dot(normal)<0)dir.negate();
            const ink=fade(col,rib,.285);
            const mark=(f,q)=>{
              const pos=start.clone().multiplyScalar(1-f-q).addScaledVector(end,f).addScaledVector(along,q).addScaledVector(dir,.00083);
              return leaf.vertex(pos,ink,veins[i].v+(v-veins[i].v)*(i?f:q),.5+(i?1:-1)*f*.5,t);
            };
            leaf.tri(mark(.005,.003),mark(.078,.016),i?mark(.37,.32):mark(.654,.297));
          }
        }
      }
      prev=ring;veins=sides;
    }
  }

  // Alternate distichous leaves on lateral branches; copper-red flushes are
  // concentrated on a few actively lengthening shoots.
  function shoot(root,via,end,radius,count,baseW,youngCount=0){
    const spine=[root,V(...via),V(...end)],axis=new THREE.CatmullRomCurve3(spine);
    const n=radius>.052?6:4;
    const points=[],radii=[];
    for(let j=0;j<=n;j++){
      const t=j/n;
      points.push(axis.getPoint(t));radii.push(.007+(radius-.007)*(1-t)**1.25);
    }
    const w=baseW+(radius>.052?.236:.182);
    limb(points,radii,radius>.052?7:5,radius>.052?0x855238:0x79603b,baseW,w);
    const tilt=random()*.38;
    for(let j=0;j<count;j++){
      const f=(j+.32*random())/count;
      const t=Math.min(1,(radius>.052?.37:.14)+f*(radius>.052?.66:.92));
      const tangent=axis.getTangent(t);
      const offset=(j%2?1:-1)*(1.41-1.1*f+random()*.45)+tilt-.19;
      const dir=Math.atan2(tangent.z,tangent.x)+offset;
      const flush=j+youngCount>=count;
      const len=flush?.313+.09*random():.349+.206*random();
      const drop=flush?-.86-random()*.45:.25-.95*random()-.14*(1-f);
      const roll=(random()-.5)*1.34;
      blade(axis.getPoint(t),dir,len,drop,roll,baseW+(w-baseW)*t,flush);
    }
    return {at:t=>axis.getPoint(t),weight:t=>baseW+(w-baseW)*t};
  }
  function twig(branch,t,via,end,n,red=0){
    return shoot(branch.at(t),via,end,.029,n,branch.weight(t),red);
  }
  const left=shoot(centres[8],[-.504,1.779,.146],[-1.132,2.028,.092],.099,8,weights[8]);
  twig(left,.58,[-.868,1.923,-.12],[-1.078,2.038,-.417],6);
  twig(left,.54,[-.68,2.032,.404],[-.787,2.044,.725],7,3);
  const right=shoot(centres[8],[.489,1.947,.048],[1.179,2.162,.208],.089,8,weights[8]);
  twig(right,.59,[.88,2.263,-.194],[1.111,2.313,-.485],6);
  twig(right,.52,[.656,2.082,.468],[.883,2.093,.843],7);
  const back=shoot(centres[8],[-.29,1.993,-.523],[-.603,2.167,-1.006],.074,7,weights[8]);
  twig(back,.61,[-.617,2.216,-.627],[-.913,2.252,-.778],6,2);
  const backRight=shoot(centres[9],[.382,2.039,-.51],[.67,2.119,-.989],.067,8,weights[9]);
  twig(backRight,.62,[.09,2.196,-.82],[-.012,2.235,-1.088],5);
  const near=shoot(centres[9],[-.067,2.031,.439],[-.253,2.279,.93],.063,7,weights[9]);
  twig(near,.58,[.13,2.242,.642],[.361,2.293,.937],6);
  const highLeft=shoot(centres[11],[-.348,2.506,-.249],[-.728,2.674,.058],.055,8,weights[11]);
  twig(highLeft,.53,[-.525,2.672,-.49],[-.722,2.613,-.704],6);
  const highRight=shoot(centres[12],[.655,2.593,-.344],[.959,2.707,-.077],.049,8,weights[12],3);
  twig(highRight,.57,[.625,2.69,-.532],[.585,2.746,-.816],5);
  shoot(centres[13],[.198,2.799,.297],[.004,2.753,.58],.036,7,weights[13]);
  shoot(centres[14],[.081,2.932,-.133],[-.114,2.998,-.277],.025,7,weights[14],2);
  twig(left,.78,[-1.024,2.17,.229],[-1.116,2.246,.46],6);
  twig(right,.78,[.971,2.325,.363],[1.059,2.452,.519],6);
  twig(near,.32,[.201,2.243,.389],[.459,2.527,.595],7);
  twig(highLeft,.68,[-.581,2.792,-.214],[-.575,2.842,.15],6);
  twig(highRight,.51,[.458,2.845,-.203],[.551,2.94,.124],6);
  shoot(centres[13],[-.152,2.618,.102],[-.471,2.527,.502],.031,6,weights[13]);
  // Fruit grows on short cushions on the old wood. The ten ribs alternate
  // in relief, with deeper valleys between each pair and a small curved beak.
  const amber=[0xa34209,0xe17609,0xffad26,0xfbc64a];
  const crimson=[0x6a1831,0x9e1c22,0xce381b,0xf57524];
  const lime=[0x4d6222,0x758e2c,0xb4bd39,0xbacb4b];
  function pod(anchor,dir,size,colors,weight){
    const out=V(...dir).normalize(), side=out.clone().cross(Y).normalize();
    const origin=anchor.clone().addScaledVector(out,.077);
    const growth=out.clone().multiplyScalar(.55).addScaledVector(Y,-.78).normalize();
    const [a,b]=axisFrame(growth,side), phase=random()*.5;
    const stem=anchor.clone().lerp(origin,.58).addScaledVector(Y,.009);
    limb([anchor,stem,origin],[.022,.011,.017],6,0x8a6b36,weight,weight+.012);
    const rows=[[0,.09],[.059,.52],[.206,.889],[.403,1],[.611,.934],[.766,.729],
      [.898,.428],[.964,.17],[1,.033]];
    let prev;
    for(const [t,r] of rows){
      const centre=origin.clone().addScaledVector(growth,size*t)
        .addScaledVector(a,size*.039*Math.sin(3.6*t)).addScaledVector(out,size*.053*t*t);
      const ring=[],w=weight+.012+.114*t;
      const col=fade(colors[1],colors[2],Math.sin(t*3));
      for(let k=0;k<20;k++){
        const theta=k*TAU/20+phase+.17*Math.sin(t*2.44);
        const R=size*.268*r*(k%2?.829:k%4===0?1.032:.967);
        const p=centre.clone().addScaledVector(a,R*Math.cos(theta)).addScaledVector(b,R*Math.sin(theta));
        const c=k%2?fade(colors[0],col,.44):fade(col,colors[3],k%4?.28:.53);
        const shade=.77+.203*Math.sin(t*3.4)+.07*Math.cos(theta+1.8*t);
        ring.push(fruit.vertex(p,tint(c,shade),w,k/20,t));
      }
      if(prev)knit(fruit,prev,ring);
      if(t===0||t===1){
        const cap=fruit.vertex(centre,tint(colors[0],.62),w,.5,.5);
        for(let k=0;k<20;k++){
          if(t)fruit.tri(cap,ring[k],ring[(k+1)%20]);
          else fruit.tri(cap,ring[(k+1)%20],ring[k]);
        }
      }
      prev=ring;
    }
  }
  pod(V(-.207,.837,.077),[-.965,-.145,.52],.347,amber,.016);
  pod(V(-.006,1.107,.088),[.753,-.183,.813],.367,crimson,.026);
  pod(V(-.057,1.444,.12),[-.336,-.197,.88],.333,amber,.034);
  pod(V(-.014,.685,.057),[.815,-.33,.362],.239,lime,.018);
  pod(V(-.126,1.303,-.078),[-.51,.22,-.97],.287,crimson,.026);
  pod(V(-.138,.934,-.083),[-.24,-.087,-.937],.331,amber,.015);
  pod(V(.005,1.329,-.05),[.882,.048,-.481],.27,lime,.032);
  pod(left.at(.54),[-.235,-.654,.777],.322,crimson,left.weight(.54));
  pod(right.at(.535),[.376,-.594,.764],.358,amber,right.weight(.535));
  pod(back.at(.395),[-.123,-.81,-.637],.283,crimson,back.weight(.395));

  function blossom(base,dir,w){
    const d=V(...dir).normalize(), [a,b]=axisFrame(d);
    for(let j=0;j<4;j++){
      const phase=j*2.4;
      const centre=base.clone().addScaledVector(d,.046+.018*random())
        .addScaledVector(a,.038*Math.cos(phase)).addScaledVector(b,.042*Math.sin(phase));
      limb([base,centre],[.003,.0014],3,0x946541,w,w+.034);
      const heart=petal.vertex(centre,tint(0xa64a27,1),w+.035,.5,.5);
      const point=(theta,r,h,col)=>petal.vertex(centre.clone().addScaledVector(a,r*Math.cos(theta))
        .addScaledVector(b,r*Math.sin(theta)).addScaledVector(d,h),new THREE.Color(col),w+.068,
        .5+.49*Math.cos(theta),.5+.49*Math.sin(theta));
      for(let k=0;k<5;k++){
        const t=k*TAU/5+phase;
        const l=point(t-.54,.012,.009,0xffc998),r=point(t+.54,.012,.009,0xffdaa4);
        const tip=point(t,.023,.002,0xffefc8);
        petal.quad(heart,l,tip,r);
      }
    }
  }
  blossom(V(-.105,.962,.124),[.23,.36,.97],.02);
  blossom(V(.087,1.461,.043),[.734,.103,.695],.04);
  blossom(V(-.141,.55,.142),[-.215,.279,.934],.012);
  blossom(V(-.175,.764,-.063),[-.32,.16,-.89],.015);
  for(const finish of batches)finish();
  return tree;
}

export const view=[.385,.222,1];
