import * as THREE from 'three';

export const view=[.35,.31,1];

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
  const group=new THREE.Group(),random=sampler(21381);
  group.name='Thistle on the coal tips';
  const coal=surface(group,'Anthracite fractured faces',.49);
  const leaves=surface(group,'Glaucous toothed leaves',.73);
  const rind=surface(group,'Ribbed thistle stalks');
  const barbs=surface(group,'Straw spines and milk veins');
  const hull=surface(group,'Bronzed overlapping bracts');
  const puff=surface(group,'Mauve tubular florets');
  const pollen=surface(group,'Lilac forked styles');

  // Scattered pieces of slack with diagonal bedding planes and fresh facets.
  for(let i=0;i<58;i++) {
    const alpha=i*golden,D=random(.026,.19),sz=random(.013,.043)*(i%7===0?1.45:1);
    const p=V(D*cos(alpha)*1.24,0,D*sin(alpha)*.86);
    const h=sz*random(.63,1.48),rise=ray(alpha+1.7);
    const lower=[],middle=[],upper=[],n=i%3+5;
    const glint=C([0x344553,0x303540,0x3e454c,0x212d38][i%4]);
    const top=offset(p,rise,.28*sz).add(V(0,h,0));
    for(let k=0;k<n;k++){
      const a=tau*k/n+alpha+random(-.17,.17),r=random(.90,1.24)*sz;
      const f=V(cos(a),0,sin(a)*.72);
      lower.push(offset(p,f,r*.76));
      middle.push(offset(p,f,r).add(V(0,h*random(.25,.51),0)));
      upper.push(offset(p,f,r*random(.45,.79)).addScaledVector(rise,.22*sz)
        .add(V(0,h*(.83+.19*cos(a+alpha)),0)));
    }
    for(let k=0;k<n;k++) {
      const j=(k+1)%n,tint=tone(glint,random(.55,1));
      coal.face(lower[k],middle[k],lower[j],tone(tint,.65),tint);
      coal.face(lower[j],middle[k],middle[j],tint);
      coal.face(middle[k],upper[k],middle[j],tone(tint,1.24));
      coal.face(middle[j],upper[k],upper[j],tone(glint,random(.83,1.6)));
      coal.face(upper[k],top,upper[j],tone(glint,random(1,1.87)));
    }
  }

  // Each lobe has a folded plane, a silvery vein and two ochre-tipped barbs.
  function leaf(root,angle,length,lift,hang,width,old=false) {
    const f=ray(angle),v=ray(angle-PI/2),sway=random(-.26,.26);
    const body=C(old?0x686137:[0x2b6657,0x377258,0x357b63,0x396f68][Math.floor(random(0,4))]);
    const edge=C(old?0xc08a46:0x94ba74),vein=C(old?0xb59051:0xb6ca8c);
    const center=t=>offset(root,f,t*length).addScaledVector(v,length*sway*t*t)
      .add(V(0,length*(lift*t+.26*sin(t*PI)-hang*t**3),0));
    const profile=[[0,.05,0],[.052,.22,0]];
    for(let j=0;j<5;j++){
      const k=.08+.155*j;
      profile.push([k,.31,0],[k+.035,.76,-.021],[k+.055,.59,-.015],
        [k+.09,1,.062],[k+.127,.61,.02]);
    }
    profile.push([.855,.41,0],[.913,.67,.017],[.95,.32,0],[1,.012,0]);
    const left=[],right=[],rib=[];
    for(const [t,frac,shift] of profile) {
      const mid=center(t),w=width*(.7+.34*sin(t*PI)-.32*t**3);
      const bone=length*(.011-.0105*t*t);
      const core=blend(tone(body,.48),body,t*2.6);
      const lip=blend(core,edge,.38*frac+.23*t);
      const pale=blend(tone(vein,.49),vein,t*2.2);
      const l=offset(mid,v,-bone),r=offset(mid,v,bone);
      rib.push([[l,pale],[r,pale]]);
      for(const side of [-1,1]){
        const a=side<0?l:r;
        const outer=offset(center(t+shift),v,side*w*frac);
        outer.y+=w*frac*(.25+.32*sin(14*t+side*1.7));
        const ridge=blend(a,outer,.47);
        ridge.y-=w*frac*.2;
        const stripe=[[a,tone(core,1.16)],[ridge,tone(core,.89)],[outer,lip]];
        (side<0?left:right).push(side<0?stripe.reverse():stripe);
        if(frac===1||frac===.76||frac===.67){
          const span=length*(frac===1?.092:.052);
          const tip=offset(outer,v,side*span*.66).addScaledVector(f,span*(shift<0?-.41:.7));
          tip.y+=.35*span;
          const reach=blend(ridge,outer,.72);
          barbs.face(offset(reach,f,-length*.014),offset(reach,f,length*.014),tip,edge,C(0xe5c478));
          barbs.face(reach,offset(reach,V(0,1),length*.014),tip,C(0xabb067),C(0xffda8c));
          if(frac===1) {
            const near=offset(a,V(0,1),.0007),point=offset(ridge,V(0,1),.0008);
            barbs.face(offset(near,f,-bone*.8),offset(near,f,bone*.7),point,pale,vein);
            barbs.face(offset(point,f,-bone*.56),offset(point,f,bone*.49),reach,vein,lip);
          }
        }
      }
    }
    leaves.strip(left);leaves.strip(right);leaves.strip(rib);
    const end=offset(center(1),f,length*.054);
    end.y-=hang*.07*length;
    barbs.face(offset(center(.964),v,-.04*width),offset(center(.964),v,.04*width),end,vein,C(0xffdf8e));
  }

  // Stiff fluted stems with decurrent prickly wings below the leaf joints.
  function branch(start,bend,top,rad,angle,n) {
    const path=t=>start.clone().multiplyScalar((1-t)**2).addScaledVector(bend,2*t*(1-t)).addScaledVector(top,t*t);
    const stalk=Array.from({length:13},(_,i)=>path(i/12));
    const radius=t=>rad*(1.1-.51*t);
    const base=C(0x804e38),green=C(0x527246);
    tube(rind,stalk,radius,t=>blend(base,green,Math.sqrt(t)),10);
    for(let j=0;j<n;j++){
      const a=angle+j*golden,at=.16+.73*(j+.34)/n;
      const p=path(at),forward=ray(a),side=ray(a-PI/2),wing=[];
      for(let m=0;m<=7;m++){
        const t=at-(.9/n)*(1-m/7),r=radius(t);
        const stem=path(t);
        const u=offset(stem,forward,r*.69);
        const out=offset(stem,forward,r*(1.34+.68*m/7+(m%2)*.65));
        const c=C(0x51784f);
        wing.push([[offset(u,side,-r*.65),c],[out,C(0xa7ab6d)],[offset(u,side,r*.65),c]]);
      }
      rind.strip(wing);
      const len=rad*random(17,22)*(1.07-.54*at)*(n===8&&j===6?.69:1);
      leaf(p,a,len,.42+.51*at,.36-.2*at,len*.254);
    }
    return top.clone().sub(bend).normalize();
  }

  function head(p,d,size,stage) {
    const [x,z]=axes(d),s=size;
    const point=(t,r,a)=>ringPoint(p,d,x,z,t*s,r*s,a);
    const berry=t=>.009+.031*Math.sin(t*PI)**.7+.003*t;
    const isBud=stage===0;
    const profile=Array.from({length:8},(_,k)=>{
      const t=k/7;
      return [s*.083*t,s*berry(t),[0x476032,0x586f45,0x597239,0x466640,0x55653b,0x735539,0x88465d,0x762852][k]];
    });
    cup(hull,p,d,profile,13);
    // Imbricate scales rise from green to a plum-colored neck.
    for(let tier=0;tier<6;tier++){
      const count=10+(tier%3),t=tier*.132;
      for(let j=0;j<count;j++) {
        const a=tau*j/count+tier*.34,sd=tau/count;
        const r=berry(t),R=berry(t+.152);
        const hue=blend(C(0x548044),C(0x97445f),t**2);
        const tint=tone(hue,random(.77,1.4)),dry=C(0xd5ac67);
        const base=point(t*.083,r-.004,a),rim=point((t+.152)*.083,R+.002,a);
        const l=point((t+.105)*.083,R-.001,a-sd*.54);
        const h=point((t+.105)*.083,R-.001,a+sd*.54);
        const end=point((t+.256)*.083,R+.006,a);
        const thorn=point((t+.3)*.083+random(.002,.007),R+.011,a);
        hull.face(base,l,rim,tone(tint,.71),tint);
        hull.face(base,rim,h,tint,tone(tint,.66));
        hull.face(rim,l,end,tone(tint,1.28),dry);
        hull.face(h,rim,end,tint,C(0xaca057));
        barbs.face(blend(rim,l,.28),blend(rim,h,.28),thorn,C(0x8e7741),C(0xefe0ab));
      }
    }
    if(isBud) {
      cup(hull,p,d,[[.078*s,.018*s,0x6b4b62],[.085*s,.012*s,0x953c79],[.089*s,.0002,0xb46798]],10);
      return;
    }
    const mature=stage===2,count=mature?106:71;
    for(let k=0;k<count;k++) {
      const a=k*golden,t=Math.sqrt((k+.11)/count),f=radial(x,z,a),v=radial(x,z,a+PI*.5);
      const root=point(.067,.019*t,a);
      const mid=point(.09,.029*t,a);
      const H=(mature?.135:.116)-.028*t*t+random(-.006,.006);
      const radius=(mature?.052:.034)*t;
      const tip=point(H,radius,a+random(-.08,.08));
      const w=random(.0031,.00495)*s;
      const purple=blend(C(0x963490),C(0xcf47ab),random());
      const rose=blend(C(0xd85dc6),C(0xf6aadd),random(.14,.75)-.21*t);
      const mouth=blend(mid,tip,.72);
      puff.strip([[[offset(root,v,-w*.58),C(0x592452)],[offset(root,v,w*.58),C(0x782360)]],
        [[offset(mid,v,-w),purple],[offset(mid,v,w),tone(purple,.83)]],
        [[offset(mouth,v,-w*.83),rose],[offset(mouth,v,w*.83),purple]]]);
      puff.face(offset(mouth,v,-w*.83),mouth,offset(tip,v,-w),purple,rose);
      puff.face(mouth,offset(mouth,v,w*.83),offset(tip,v,w),rose,C(0xfac2e7));
      const style=offset(tip,d,.006*s).addScaledVector(f,s*.003);
      pollen.face(offset(mouth,f,-.0014*s),offset(mouth,f,.0014*s),style,rose,C(0xffd5ef));
      pollen.face(offset(mouth,v,-.0013*s),offset(mouth,v,.0013*s),style,rose,C(0xf4bddf));
      if(k%2===0) {
        const fork=offset(style,v,.004*s);
        pollen.face(blend(mouth,style,.68),style,fork,C(0xf2b0d1),C(0xffe4b9));
      }
    }
  }

  for(let j=0;j<12;j++){
    const length=random(.228,.34);
    leaf(V(0,.026+j*.005,0),golden*j,length,.34+.032*j,.26+.014*j,length*.242,j%5===0);
  }
  const main=V(-.057,.675,-.014),bend=V(.031,.326,-.088),foot=V();
  const anchor=t=>foot.clone().multiplyScalar((1-t)**2).addScaledVector(bend,2*t*(1-t)).addScaledVector(main,t*t);
  head(main,branch(foot,bend,main,.016,1.51,8),1.06,2);
  const left=V(-.237,.437,.043),right=V(.213,.518,-.041);
  head(left,branch(anchor(.31),V(-.189,.292,-.026),left,.0112,2.66,5),.97,2);
  head(right,branch(anchor(.44),V(.191,.361,-.092),right,.011,.52,5),.91,2);
  const bud=V(.131,.351,.184),spare=V(-.259,.57,-.106);
  head(bud,branch(anchor(.225),V(.093,.254,.158),bud,.0095,.73,4),.79,1);
  head(spare,branch(anchor(.68),V(-.211,.493,-.102),spare,.0089,4.9,3),.74,0);
  const newBud=V(.295,.325,.028);
  head(newBud,branch(anchor(.18),V(.224,.179,-.04),newBud,.009,-1.8,3),.7,0);

  for(const m of [coal,rind,leaves,barbs,hull,puff,pollen])m.finish();
  return group;
}
