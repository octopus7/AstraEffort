import * as THREE from 'three';

// 고산 쿠션식물 — a wind-pruned moss campion (Silene acaulis).
// The tight mat sits on y=0. Only the crowded leaf tips and short flowering
// shoots are free to move much in the wind. Scale in metres.
export const view = [.28,.82,1];
const P=(...a)=>new THREE.Vector3(...a);
const C=c=>new THREE.Color(c);
const mix=(a,b,t)=>C(a).lerp(C(b),t);
const {sin,cos,PI}=Math, tau=2*PI;
const Y=P(0,1,0);
const sat=n=>Math.min(1,Math.max(0,n));

function batch(){
  const positions=[], paint=[], weight=[], tex=[], index=[];
  function vertex(p,c,w,u,v){
    positions.push(p.x,p.y,p.z);
    paint.push(c.r,c.g,c.b);
    weight.push(sat(w));tex.push(u,v);
    return weight.length-1;
  }
  function finish(g,name,roughness,double=false){
    const geo=new THREE.BufferGeometry();
    for(const [key,data,n] of [['position',positions,3],['color',paint,3],['uv',tex,2],['windWeight',weight,1]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    geo.setIndex(index);
    geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;g.add(mesh);
  }
  return {vertex,index,finish};
}

// Flattened crown with a rolled-under margin. The three main hummocks share
// their skirt, allowing leaves and flower stems to grow over the saddles.
const arc=PI*.57;
function surface(t,a){
  const r=sin(t*arc);
  const length=r*(1+r*(.081*cos(3*a+.42)+.072*sin(5*a-.31)+.04*cos(8*a+.3)));
  const x=cos(a)*length,z=-sin(a)*length;
  const bump=(u,v,s)=>Math.exp(-((x-u)**2+(z-v)**2)/s);
  const h=.049+.036*bump(-.3,-.22,.245)+.025*bump(.56,.03,.15)+.017*bump(-.41,.61,.135)
        -.009*bump(.08,.31,.063)+.003*sin(8*x+2*z)*cos(7*z-x);
  return P(x*.14,(1-t**3.8)*h,z*.113);
}
function normal(t,a){
  const s=.001;
  const d=surface(t+s,a).sub(surface(t-s,a));
  const e=surface(t,a+s).sub(surface(t,a-s));
  return d.cross(e).normalize();
}
function axes(n){
  const u=(Math.abs(n.x)<.87?P(1,0,0):P(0,0,1));
  u.addScaledVector(n,-u.dot(n)).normalize();
  return [u,n.clone().cross(u)];
}
function along(u,v,a){
  return u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
}
function patch(p){
  return .5+.22*cos(p.x*71+p.z*21)+.21*sin(p.z*89-p.x*39)+.069*sin(182*p.x+p.z*70);
}
function matColor(p){
  const soil=mix('#413f22','#4f5123',patch(p));
  const greens=mix('#144634','#48661c',patch(p));
  return soil.lerp(greens,sat((p.y-.003)*51));
}
const fixed=p=>.065*sat(p.y/.067);

export function createProp(){
  const group=new THREE.Group();
  group.name='고산 쿠션식물';
  const mat=batch(),shoots=batch(),sepals=batch(),flowers=batch();
  let seed=585;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const vary=()=>2*rand()-1;

  // Closed cushion. Slightly staggered rings prevent straight radial furrows.
  const around=40,levels=11;
  const top=surface(0,0);
  const crown=mat.vertex(top,matColor(top),fixed(top),.5,.5);
  let prev;
  for(let j=1;j<=levels;j++){
    const t=j/levels;
    let first;
    for(let i=0;i<around;i++){
      const a=tau*(i+.31*(j%2))/around;
      const p=surface(t,a);
      p.y+=vary()*.0016*(j===levels?0:1);
      const k=mat.vertex(p,matColor(p).multiplyScalar(.89+.18*rand()),fixed(p),.5+p.x*3,.5+p.z*3);
      if(!i)first=k;
    }
    for(let i=0;i<around;i++){
      const k=(i+1)%around;
      if(j===1)mat.index.push(crown,first+i,first+k);
      else mat.index.push(prev+i,first+i,first+k,prev+i,first+k,prev+k);
    }
    prev=first;
  }
  const root=mat.vertex(P(0,0,0),C('#523723'),0,.5,.5);
  for(let i=0;i<around;i++)mat.index.push(root,prev+(i+1)%around,prev+i);

  // A tiny linear leaf, folded over a pale keel and hooked at the tip.
  // The younger, inner pairs sit more upright than the previous year's pair.
  function blade(base,n,d,reach,rise,width,c,tip,weight,flex){
    const tangent=n.clone().cross(d).normalize();
    const low=base.clone().addScaledVector(n,-.0031);
    const mid=base.clone().addScaledVector(n,rise*.675).addScaledVector(d,reach*.53);
    const end=base.clone().addScaledVector(n,rise).addScaledVector(d,reach)
      .addScaledVector(tangent,vary()*width*.55);
    const add=(p,color,w,u,v)=>{
      p.y=Math.max(.00012,p.y);
      return shoots.vertex(p,color,w*sat(p.y/.004),u,v);
    };
    const k=add(low,mix(c,'#123f2e',.59),weight,.5,0);
    add(mid.clone().addScaledVector(tangent,-width),C(c).multiplyScalar(.82),weight+flex*.41,0,.5);
    add(mid.clone().addScaledVector(n,width*.66),mix(c,tip,.27),weight+flex*.52,.5,.61);
    add(mid.clone().addScaledVector(tangent,width),C(c),weight+flex*.41,1,.5);
    add(end,tip,weight+flex,.5,1);
    shoots.index.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3);
  }

  // Area-weighted spiral of compact shoots, each composed of decussate pairs.
  // Dark olive in the fissures, teal in the lower layers, warm fresh ends.
  const count=438;
  for(let i=0;i<count;i++){
    const a=i*2.39996323+vary()*.024;
    const t=.983*Math.pow((i+.39)/count,.662);
    const base=surface(t,a);
    const n=normal(t,a).lerp(Y,.16+.1*t).normalize();
    const [u,v]=axes(n);
    const phase=rand()*tau;
    const warmth=patch(base);
    const exposed=sat(base.y/.047);
    const old=base.y<.011&&rand()<.63;
    const length=.87+.24*rand();
    const mid=mix('#1a6846','#78912a',warmth).multiplyScalar(.61+.37*exposed);
    const tip=mix('#57a54e','#b9c949',warmth).multiplyScalar(.62+.34*exposed);
    for(let k=0;k<6;k++){
      const age=Math.floor(k/2);
      const d=along(u,v,phase+age*1.282+PI*(k%2)+vary()*.176);
      const reach=(.0134-.00324*age)*length*(.95+.112*vary());
      const rise=(.0042+.00375*age)*length+.0013*vary();
      const c=old?mix('#685026','#837531',rand()):C(mid).multiplyScalar(.77+.178*age+.093*vary());
      const end=old?C('#b29243'):C(tip).multiplyScalar(.74+.12*age+.11*vary());
      blade(base,n,d,reach,rise,.00289*length*(1-.085*age),c,end,fixed(base),.167+.046*age+.034*rand());
    }
  }

  // A tapering red-veined calyx is common to both open blooms and closed buds.
  function tube(origin,n,u,v,rings,sides){
    let previous;
    for(const [j,[height,radius,color,w]] of rings.entries()){
      let head;
      for(let k=0;k<sides;k++){
        const d=along(u,v,tau*k/sides);
        const p=origin.clone().addScaledVector(n,height).addScaledVector(d,radius);
        const id=sepals.vertex(p,C(color).multiplyScalar(k%2?1.16:.89),w,k/sides,j/(rings.length-1));
        if(!k)head=id;
      }
      if(j)for(let k=0;k<sides;k++){
        const i=(k+1)%sides;
        sepals.index.push(previous+k,previous+i,head+i,previous+k,head+i,head+k);
      }
      previous=head;
    }
    for(let k=1;k<sides-1;k++)sepals.index.push(previous,previous+k,previous+k+1);
  }
  function bloom(x,z,size,bud=false){
    const t=Math.asin(Math.hypot(x,z))/arc;
    const a=Math.atan2(-z,x);
    const origin=surface(t,a);
    const n=normal(t,a).lerp(Y,.49).add(P(.25*vary(),0,.24*vary())).normalize();
    const [u,v]=axes(n);
    const phase=rand()*tau;
    const radius=.0115*size;
    const h=(bud?.0158:.0188)+.003*vary()+.001*size;
    const w=fixed(origin),stemFlex=.43+.097*rand();
    const rings=[[-.0028,.00069,'#285336',w],[h*.53,.0009,'#718939',stemFlex*.41],
      [h*.7,.00236,'#893834',stemFlex*.68],[h,.00198,'#a82a4b',stemFlex]];
    if(bud)rings.push([h+.002,.00218,'#eb4674',.68],[h+.0046,.0005,'#fd8c97',.87]);
    tube(origin,n,u,v,rings,6);
    if(bud)return;
    const center=origin.clone().addScaledVector(n,h);
    const pink=rand();
    const heart=mix('#ba174f','#db225f',pink);
    const blush=mix('#e63376','#ff6689',pink);
    const margin=mix('#ff75a2','#ffb2b4',pink);

    // Five shallow, notched petals. A soft raised central fold and twin
    // rounded lobes give each limb a slightly different opening angle.
    for(let k=0;k<5;k++){
      const d=along(u,v,phase+k*tau/5+.024*vary()),b=n.clone().cross(d);
      const L=radius*(.97+.047*vary()),curl=.086*vary();
      const point=(x,y,z,c)=>{
        const p=center.clone().addScaledVector(d,x*L).addScaledVector(b,y*L)
          .addScaledVector(n,(z+x*curl)*L);
        return flowers.vertex(p,C(c),stemFlex+(1-stemFlex)*x,.5+y*1.34,x);
      };
      const id=point(.045,0,-.11,'#ffcfad');
      point(.26,-.134,.011,heart);
      point(.26,.134,.011,heart);
      point(.588,-.304,.076,blush);
      point(.603,0,.14,mix(heart,blush,.49));
      point(.588,.304,.076,blush);
      point(.868,-.295,.162,margin);
      point(1,-.139,.18,margin);
      point(.898,0,.126,blush);
      point(.994,.148,.191,margin);
      point(.86,.30,.163,margin);
      for(const i of [0,1,2,1,3,4,1,4,2,2,4,5,3,6,4,4,6,7,4,7,8,4,8,9,4,9,10,4,10,5])
        flowers.index.push(id+i);
    }
    // An ivory throat and short pollen-tipped filaments.
    tube(center,n,u,v,[[-.0006,radius*.145,'#aa2540',stemFlex],[.00069,radius*.188,'#ffd399',stemFlex+.045],
      [.00113,radius*.109,'#e09b32',stemFlex+.071]],6);
    for(let k=0;k<3;k++){
      const d=along(u,v,phase+k*tau/3);
      const b=n.clone().cross(d);
      const pos=(h,r,t)=>center.clone().addScaledVector(n,h).addScaledVector(d,r).addScaledVector(b,t);
      const id=flowers.vertex(pos(.00049,.00076,0),C('#fff3ca'),stemFlex,.5,0);
      flowers.vertex(pos(.00207,.00138,-.00041),C('#ffe290'),.775,0,.6);
      flowers.vertex(pos(.00207,.00138,.00041),C('#ffe290'),.775,1,.6);
      flowers.vertex(pos(.0024,.00189,0),C('#ffce40'),.807,.5,.76);
      flowers.vertex(pos(.00284,.00138,0),C('#fff2b2'),.88,.5,1);
      for(const i of [0,1,2,1,3,2,1,4,3,2,3,4])flowers.index.push(id+i);
    }
  }

  // Small flowering patches on the exposed crests; intervening runs of
  // uninterrupted foliage make the cushion legible at a distance.
  for(const data of [
    [-.44,.037,1.07],[-.63,-.112,.91],[-.708,.118,.87],[-.552,.278,1.02],
    [-.32,.249,.87],[-.251,-.061,.97],[-.42,-.246,.86],
    [.332,-.358,.96],[.528,-.518,.87],[.621,-.279,1.09],[.805,-.081,.78],
    [.433,-.094,.93],[.634,.123,.89],
    [.348,.481,.87],[.432,.694,.94],[.162,.776,1.04],[.112,.541,.91],[-.084,.444,.81],
    [-.174,-.742,.91],[.028,-.576,.86],[-.714,.554,.88],
    [.738,.532,.93],[-.484,.821,.82]
  ])bloom(...data);
  for(const [x,z] of [[-.547,-.29],[-.798,.025],[-.342,.445],[-.665,.68],
    [.43,-.661],[.524,.068],[.739,.278],[.25,.64],[.066,-.741]])bloom(x,z,.84,true);
  mat.finish(group,'Campion • dense evergreen cushion and winter thatch',.96);
  shoots.finish(group,'Campion • folded alpine leaf pairs',.77,true);
  sepals.finish(group,'Campion • short stems, ribbed calyces and buds',.8);
  flowers.finish(group,'Campion • cleft rose petals and pollen tips',.69,true);
  return group;
}
