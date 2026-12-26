import * as THREE from 'three';

export const view=[.46,.82,1];
const TAU=Math.PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const radial=a=>V(Math.sin(a),0,Math.cos(a));
const up=V(0,1,0);

export function createProp(){
  const group=new THREE.Group();
  group.name='Curbside stump | freshly sawn, sprouting from the stool';
  let seed=377;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function batch(name){
    return {name,positions:[],colors:[],idx:[]};
  }
  const rind=batch('Oak brown bark | ridged plates and exposed root flares');
  const timber=batch('Sawn face | cambium, sapwood and annual growth');
  const marks=batch('Radial checks and crosscut tooth marks');
  const knots=batch('Healed branch collars | worn ridges');
  const moss=batch('Silver green crustose lichen');
  const buds=batch('Stool shoots | copper stems and green leaves');
  function add(b,p,c){
    b.positions.push(p.x,p.y,p.z);
    b.colors.push(c.r,c.g,c.b);
    return b.positions.length/3-1;
  }
  function mesh(b){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.colors,3));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    const obj=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name:b.name,roughness:.85,vertexColors:true,side:THREE.DoubleSide}));
    obj.name=b.name;
    group.add(obj);
  }
  function join(b,from,to,reverse=false){
    for(let i=0;i<to.length;i++){
      const j=(i+1)%to.length;
      if(reverse)b.idx.push(from[i],to[i],from[j],from[j],to[i],to[j]);
      else b.idx.push(from[i],from[j],to[i],from[j],to[j],to[i]);
    }
  }
  function fan(b,center,row,reverse=false){
    for(let i=0;i<row.length;i++){
      const j=(i+1)%row.length;
      if(reverse)b.idx.push(center,row[j],row[i]);
      else b.idx.push(center,row[i],row[j]);
    }
  }
  // The tilted cut runs true across the whole irregular outline.
  const height=(x,z)=>.529-.075*z+.019*x;
  const end=a=>.306+.014*Math.sin(3*a+.4)+.009*Math.cos(5*a+.46)+.004*Math.sin(9*a+1)+.0025*Math.cos(15*a+.27);
  function cut(a,r,h=0){
    const waviness=.005*Math.sin(6*a+r*9)*Math.sin(Math.PI*r)+.002*Math.sin(a*13+3*r)*Math.sin(Math.PI*r);
    const p=radial(a).multiplyScalar(r*end(a)+waviness);
    p.x+=.035*(1-r);
    p.z-=.021*(1-r);
    p.y=height(p.x,p.z)+h;
    return p;
  }
  const rays=104;
  let prev;
  const pith=add(timber,cut(0,0),C(0x8c4a22));
  function ring(r,c,h=0,variation=0){
    const row=[];
    for(let i=0;i<rays;i++){
      const a=TAU*i/rays;
      const radius=r+variation*(Math.sin(a*3+10*r)+.48*Math.sin(a*8-19*r));
      const tint=C(c).multiplyScalar(.764+.029*Math.sin(4*a+r*6)+.022*Math.sin(31*a+.1));
      row.push(add(timber,cut(a,radius,h),tint));
    }
    if(prev)join(timber,prev,row,true);
    else fan(timber,pith,row);
    prev=row;
  }
  ring(.031,0x9c5528);
  ring(.054,0xc4793b);
  const rings=[.091,.154,.211,.294,.361,.419,.478,.547,.62,.696,.743,.796,.848,.892,.95];
  for(const r of rings){
    const heart=C(0xc87736).lerp(C(0xe4a45b),Math.min(1,r*1.52));
    const sap=C(0xf4c882);
    const face=heart.lerp(sap,THREE.MathUtils.smoothstep(r,.68,.87));
    const grain=face.clone().lerp(C(0x8d4925),r<.78 ? .51 : .27);
    ring(r-.019,face.clone().multiplyScalar(1.04),.00015,.007);
    ring(r-.004,grain,0,.007);
    ring(r,grain,.00006,.007);
    ring(r+.008,face,.00013,.007);
  }
  ring(.98,0xf6d499);
  ring(.992,0xe7b374);
  ring(1,0xca8b48,-.0017);
  ring(1.007,0x96502c,-.0061);
  ring(1.01,0x724127,-.022);

  // Recessed heart checks with a fine bright lip on their sunward side.
  function check(a,range,width,phase,drift){
    let last;
    for(let i=0;i<range.length;i++){
      const r=range[i], t=i/(range.length-1);
      const theta=a+phase[i%phase.length]+drift*t;
      const p=cut(theta,r,.00083), dir=radial(theta+Math.PI/2);
      const w=width*(.035+t*(.76+.19*Math.sin(12*t)));
      const strip=[[-.62,0x9f5c2e],[-.46,0x542e21],[.43,0x69391e],[.53,0xd99046],[.7,0xf1bd78]]
        .map(([f,c])=>{
          const q=p.clone().addScaledVector(dir,f*w);
          q.y=height(q.x,q.z)+.0007;
          return add(marks,q,C(c));
        });
      if(last)for(let j=0;j<4;j++)
        marks.idx.push(last[j],strip[j],last[j+1],last[j+1],strip[j],strip[j+1]);
      last=strip;
    }
  }
  check(.947,[.22,.36,.405,.504,.577,.66,.706,.862,.995],.021,[.042,-.025,.012,-.034,.018],.16);
  check(1.32,[.535,.56,.64,.701],.005,[.02,.056,-.005,.025],-.25);
  check(3.32,[.51,.62,.715,.753,.84,.96,.993],.013,[.016,.004,.035,-.011],-.07);
  check(5.14,[.716,.809,.885,.907,.99],.008,[.036,.002,.029,-.012],.05);
  check(4.06,[.46,.33,.27,.21,.147,.094,.01],.008,[.035,-.04,.089,-.029],.04);
  check(1.29,[.24,.178,.074,.062,.028,.002],.006,[.048,-.11,-.09,.1],-.42);
  for(let i=0;i<49;i++){
    const x=random()*.42-.21,z=random()*.39-.195;
    const w=.016+.082*random(),v=.00033+.00062*random();
    if(Math.hypot(x+w,z-.3*w)>.272||Math.hypot(x,z)>.269)continue;
    const c=C(random()<.5?0xf3c882:0xc37c46);
    const mark=(x,z)=>add(marks,V(x,height(x,z)+.00045,z),c);
    marks.idx.push(mark(x,z),mark(x+w*.59,z-w*.177+v),mark(x+w,z-.3*w));
  }

  // Grow a single unbroken bole into broad, unequal buttresses. The paths
  // split into a few secondary toes near the pavement.
  const roots=[
    [-.18,.381,.253,.103], [.68,.227,.199,-.09],[1.17,.355,.276,.083],
    [2.02,.275,.231,-.12],[2.81,.338,.274,.095],[3.73,.32,.261,-.109],
    [4.55,.353,.244,-.08],[5.33,.255,.245,.13],[5.68,.126,.142,-.052]
  ];
  const plates=33,stops=[0,.079,.22,.52,.81,.934];
  const widths=stops.length;
  const profile=[.001,.012,.018,.02,.017,.01];
  const wall=[0,.05,.117,.21,.322,.472,.63,.765,.909,.966,.985,1];
  const baseColor=Array.from({length:plates},()=>C([0x875137,0x81492c,0x965b36,0xa36640,0x855238,0x935337][Math.floor(6*random())]));
  function barkAt(phi,t,plateHeight){
    const a=phi+(1-t)*(.035*Math.sin(5*phi+6*t)+.056*Math.sin(3*phi-5*t)+.019*Math.sin(10*phi+17*t));
    let r=end(a)+.005+.069*(1-t)**2;
    for(const [axis,length,width,curl] of roots){
      const d=Math.atan2(Math.sin(a-axis-curl*(1-t)),Math.cos(a-axis-curl*(1-t)));
      const d2=d/(width*(1+t*.87));
      r+=length*Math.exp(-d2*d2)*(.58*(1-Math.sqrt(t))**2+.42*(1-t)**3.8);
    }
    r+=plateHeight*(1+.41*(1-t));
    const p=radial(a).multiplyScalar(r);
    p.x-=.024*Math.sin(t*Math.PI);
    p.z+=.026*Math.sin(t*Math.PI);
    p.y=t*(height(p.x,p.z)-.006-.008*Math.pow(Math.sin(phi*13+.4),4));
    return p;
  }
  let previous;
  for(const t of wall){
    const row=[];
    for(let i=0;i<plates;i++){
      const ridge=baseColor[i];
      const swell=1+.26*Math.sin(11*t+i*3.72)+.14*Math.sin(i*5);
      for(let j=0;j<widths;j++){
        const phi=(i+stops[j])*TAU/plates;
        let p=barkAt(phi,t,profile[j]*swell);
        if(t>.985){
          const lip=cut(phi,1.001,-.005-.0018*Math.cos(phi*5));
          p=lip;
        }else if(t===.985){
          p.lerp(cut(phi,1.019,-.007),.39);
        }
        const shade=[.34,.71,.97,1.06,.91,.68][j]*(.49+.48*Math.sqrt(t)+.12*Math.sin(phi*4+10*t));
        const col=ridge.clone().multiplyScalar(shade);
        if(t<.33)col.lerp(C(0x616430),Math.max(0,Math.cos(phi*5-1.2+t*4))*Math.max(0,.49-1.6*t));
        if(t>.966)col.lerp(C(0xd5995c),t===1 ? .72 : .29);
        row.push(add(rind,p,col));
      }
    }
    if(previous)join(rind,previous,row);
    else fan(rind,add(rind,V(0,0,0),C(0x553923)),row,true);
    previous=row;
  }

  // Place cracks and pale lichen directly on the triangulated bark.
  function onBark(u,t,offset=.0012){
    const cell=Math.floor(u),frac=u-cell;
    let j=0,k=0;
    while(j<widths-1 && frac>stops[j+1])j++;
    while(k<wall.length-2 && t>wall[k+1])k++;
    const x=(frac-stops[j])/((stops[j+1]??1)-stops[j]),y=(t-wall[k])/(wall[k+1]-wall[k]);
    const get=(a,b)=>{
      const index=(((cell+plates)%plates*widths+j+a)%(plates*widths)+(k+b)*plates*widths)*3;
      return V(...rind.positions.slice(index,index+3));
    };
    let p;
    if(x+y<=1)p=get(0,0).multiplyScalar(1-x-y).addScaledVector(get(1,0),x).addScaledVector(get(0,1),y);
    else p=get(1,1).multiplyScalar(x+y-1).addScaledVector(get(1,0),1-y).addScaledVector(get(0,1),1-x);
    return p.addScaledVector(radial(u*TAU/plates),offset);
  }
  for(let i=0;i<plates;i++){
    for(let j=0;j<4;j++){
      const x0=i+.25+.44*random(),start=.029+random()*.756;
      const length=Math.min(.073+random()*.364,.967-start);
      const c=C(j===1?0xba8056:0x4f2a1a);
      let last;
      for(let k=0;k<=6;k++){
        const t=start+length*k/6;
        const u=x0+Math.sin(i*2+k)*.036-.09*k/6;
        const w=.035*(.07+Math.sin(Math.PI*k/6));
        const a=add(rind,onBark(u-w,t),c),b=add(rind,onBark(u+w,t),c);
        if(k)rind.idx.push(last[0],last[1],a,last[1],b,a);
        last=[a,b];
      }
    }
  }
  for(const [axis,t] of [[4.45,.35],[4.8,.26],[2.46,.18],[26.8,.52],[29.37,.23],[18.4,.43],[11.3,.27],[.04,.16]]){
    for(let i=0;i<19;i++){
      const x=axis+random()*1.15-.55,y=t+random()*.162-.081;
      const r=.032+.147*random()**2,c=C([0x728044,0x99a35e,0xb2b274,0x848744][i%4]);
      const center=add(moss,onBark(x,y,.0041),c);
      const row=[];
      for(let k=0;k<8;k++){
        const a=TAU*k/8, d=r*(.68+random()*.48);
        row.push(add(moss,onBark(x+d*Math.cos(a),y+.14*d*Math.sin(a),.0025),c.clone().multiplyScalar(.85)));
      }
      fan(moss,center,row);
    }
  }

  // Old side branches have callused rims pressed into the bark.
  function knot(u,t,size){
    const a=u*TAU/plates,dir=radial(a),x=radial(a+Math.PI/2);
    const center=onBark(u,t);
    const lips=[[1.32,-.41,0x663a26],[1.14,.04,0x754528],[.95,.32,0x9f6542],
      [.801,.336,0xb6794b],[.69,.252,0x563220],[.617,.204,0x955433],
      [.52,.213,0xd48c49],[.34,.218,0xd29459],[.31,.221,0xa9663d],[.26,.224,0xc58b51]];
    let last;
    for(const [r,h,c] of lips){
      const row=[];
      for(let i=0;i<24;i++){
        const angle=TAU*i/24,d=size*r*(1+.055*Math.cos(5*angle));
        const p=center.clone().addScaledVector(x,d*Math.cos(angle)).addScaledVector(up,d*Math.sin(angle)*1.19)
          .addScaledVector(dir,size*h-.27*d*Math.sin(angle));
        row.push(add(knots,p,C(c)));
      }
      if(last)join(knots,last,row);
      last=row;
    }
    fan(knots,add(knots,center.clone().addScaledVector(dir,.223*size),C(0x814525)),last);
  }
  knot(1.4,.674,.057);
  knot(13.3,.47,.043);

  // A small living shoot emerges from the root collar.
  function shoot(path,r){
    let last;
    for(let j=0;j<path.length;j++){
      const row=[];
      const axis=(path[j+1]||path[j]).clone().sub(path[j-1]||path[j]).normalize();
      const x=axis.clone().cross(V(1,0,0)).normalize(),y=axis.clone().cross(x);
      for(let i=0;i<6;i++){
        const a=TAU*i/6,w=r*(1-.74*j/(path.length-1));
        const p=path[j].clone().addScaledVector(x,w*Math.cos(a)).addScaledVector(y,w*Math.sin(a));
        row.push(add(buds,p,C(0xaf7137)));
      }
      if(last)join(buds,last,row);
      last=row;
    }
  }
  const stem=[onBark(30.6,.48,-.016),onBark(30.7,.55,.022),V(-.222,.362,.352),
    V(-.242,.446,.362),V(-.224,.514,.371),V(-.25,.585,.379),V(-.237,.647,.386)];
  shoot(stem,.009);
  for(let k=0;k<9;k++){
    const a=2.34*k-1.44,origin=stem[2+Math.floor(k/2)].clone();
    const x=radial(a+Math.PI/2),f=radial(a),L=.125+random()*.053;
    const base=origin.clone().addScaledVector(f,.03).addScaledVector(up,.018);
    shoot([origin,base],.0021);
    const rise=.2+random()*.54;
    const col=C([0x467527,0x7a902a,0x2d5d31,0x709225][k%4]);
    let last;
    for(const [t,w] of [[0,0],[.16,.206],[.34,.25],[.56,.234],[.78,.137],[1,0]]){
      const mid=base.clone().addScaledVector(f,t*L).addScaledVector(up,L*(rise*t+.16*Math.sin(t*Math.PI)));
      const row=(w===0?[0]:[-1,-.046,.046,1]).map((s,i)=>{
        const p=mid.clone().addScaledVector(x,w*L*s).addScaledVector(up,-Math.abs(s)*w*L*.39);
        return add(buds,p,i===1||i===2?col.clone().lerp(C(0xb6c347),.39):col.clone().multiplyScalar(.77+.39*t));
      });
      if(last)for(let i=0;i<3;i++){
        if(last.length===1)buds.idx.push(last[0],row[i],row[i+1]);
        else if(row.length===1)buds.idx.push(last[i],row[0],last[i+1]);
        else buds.idx.push(last[i],row[i],last[i+1],last[i+1],row[i],row[i+1]);
      }
      last=row;
    }
  }
  [rind,timber,marks,knots,moss,buds].forEach(mesh);
  return group;
}
