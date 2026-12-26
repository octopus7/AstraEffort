import * as THREE from 'three';

// 보라색 자카란다 • spring flowering Jacaranda mimosifolia.
// Z faces the street. The crown spreads out in three tiers from a low fork.
export const view = [.385,.222,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(c,s=1)=>new THREE.Color(c).multiplyScalar(s);
const plus=(p,a,s=1)=>p.clone().addScaledVector(a,s);
const diff=(p,q)=>p.clone().sub(q);
const mix=(p,q,t)=>p.clone().lerp(q,t);
const Y=V(0,1,0);
const radial=a=>V(Math.cos(a),0,Math.sin(a));
const TAU=2*Math.PI;
function stream(seed) {
  return ()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
}

function paint(name,w,h,painter){
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  painter(canvas.getContext('2d'),w,h);
  const map=new THREE.CanvasTexture(canvas);
  map.name=name;map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

function fissures(g,w,h) {
  const rand=stream(83642);
  g.fillStyle='#cfb8a2';g.fillRect(0,0,w,h);
  for(let i=0;i<442;i++){
    const x=rand()*(w+42)-21;
    const y=i<70?-7:rand()*h;
    const high=i<70?h+18:16+rand()*136;
    const width=i<70?4+rand()*23:2+rand()*7;
    const a=rand()*TAU;
    const line=[];
    for(let j=0;j<=15;j++){
      const t=j/15,z=y+t*high;
      const u=x+8*Math.cos(z*.022+x*.054)+4*Math.sin(z*.043+x*.07+a)+rand()*2;
      const d=width*Math.sin(Math.PI*t)*(.66+.5*rand());
      line.push([u,u+d,z]);
    }
    g.globalAlpha=i<70 ? .155 : .19+rand()*.25;
    g.fillStyle=i%3?'#6d4543':'#ffe0a7';
    g.beginPath();
    for (const [u,,y] of line) g.lineTo(u,y);
    for (const [,u,y] of line.reverse()) g.lineTo(u,y);
    g.fill();
  }
}

// Small bells are painted in branched, irregular panicles. Six different
// sets of flower heads, each with its own distribution of sun and shade.
function flowers(g,w,h){
  const rand=stream(93023);
  const size=w/3;
  const purple=[
    ['#422c7d','#6041ae','#8457d4','#a875f1','#c19cff'],
    ['#392e82','#574cc4','#7d68f0','#9680ff','#c1b5ff'],
    ['#55348f','#754bc9','#995be6','#af7df8','#d9a4ff']
  ];
  function bell(x,y,angle,r,palette,t,open) {
    g.save();g.translate(x,y);g.rotate(angle);g.scale(r,r);
    const idx=Math.max(0,Math.min(2,t));
    const a=palette[idx],b=palette[idx+1],c=palette[idx+2];
    g.fillStyle=a;
    g.beginPath();
    g.moveTo(-.12,.07);
    g.bezierCurveTo(-.28,-.58,-.71,-.8,-.7,-1.16);
    g.bezierCurveTo(-.76,-1.58,.4,-1.73,.62,-1.33);
    g.bezierCurveTo(.68,-.88,.23,-.17,.11,.07);
    g.fill();
    g.fillStyle=b;
    g.beginPath();g.moveTo(-.07,-.16);
    g.quadraticCurveTo(-.13,-.77,-.49,-1.12);
    g.quadraticCurveTo(-.17,-1.56,.45,-1.33);
    g.quadraticCurveTo(.35,-.58,-.07,-.16);g.fill();
    g.translate(0,-1.28);
    g.scale(1,open ? .98 : .48);
    g.fillStyle=c;
    g.beginPath();
    const angle0=rand()*TAU;
    for(let i=0;i<5;i++){
      const t=angle0+i*TAU/5;
      if(!i)g.moveTo(.51*Math.cos(t),.51*Math.sin(t));
      g.quadraticCurveTo(1.08*Math.cos(t+TAU/10),1.08*Math.sin(t+TAU/10),
        .51*Math.cos(t+TAU/5),.51*Math.sin(t+TAU/5));
    }
    g.fill();
    g.fillStyle=b;g.beginPath();g.ellipse(0,.075,.455,.42,.2,0,TAU);g.fill();
    g.fillStyle=a;g.beginPath();g.ellipse(-.026,.115,.235,.25,0,0,TAU);g.fill();
    if(open&&rand()<.35) {
      g.fillStyle='#f4dbbc';g.beginPath();g.ellipse(.06,.19,.089,.136,-.2,0,TAU);g.fill();
    }
    g.restore();
  }
  for(let i=0;i<6;i++){
    g.save();g.translate(size*(i%3),size*Math.floor(i/3));g.scale(size/512,size/512);
    g.beginPath();g.rect(5,5,502,502);g.clip();
    const paint=purple[i%3];
    const sprays=[];
    const lean=(rand()-.5)*58;
    const cluster=(x,y,a,n,span,light)=>{
      const dx=Math.sin(a),dy=-Math.cos(a);
      const endX=x+dx*span,endY=y+dy*span;
      g.strokeStyle='#705072';
      g.lineCap='round';g.lineWidth=4.3;
      g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo((x+endX)*.5,(y+endY)*.5+12,endX,endY);g.stroke();
      for(let k=0;k<n;k++){
        const t=.14+.86*k/n;
        const length=(12+rand()*24)*(1-.51*t);
        const s=(k%2?1:-1)*length;
        const px=x+span*t*dx+dy*s;
        const py=y+span*t*dy-dx*s;
        const theta=a+(rand()-.5)*1.97;
        const lit=light+(rand()<.53?0:1);
        sprays.push([px,py,theta,15+rand()*13,lit,rand()>.46]);
      }
    };
    g.strokeStyle='#5b5545';g.lineWidth=6;g.lineCap='round';
    g.beginPath();g.moveTo(256,509);
    g.bezierCurveTo(252,368,275+lean,266,256+lean,128);g.stroke();
    for(let j=0;j<6;j++) {
      for(const side of [-1,1]){
        const y=431-j*51+rand()*12;
        const x=255+lean*(1-y/500);
        const a=side*(1.22-.095*j+.08*rand());
        const span=139+rand()*53-5*j;
        cluster(x,y,a,13+Math.floor(5*rand()),span,j>2 ? 1 : 0);
      }
    }
    cluster(256+lean,232,(rand()-.5)*.36,18,165,1);
    // The base of each spray is shaded by the racemes above it.
    for(const [x,y,a,r,t,o] of sprays){
      bell(x,y,a,r,rand()<.14 ? purple[(i+1)%3] : paint,t,o);
    }
    g.restore();
  }
}

// Bright, twice-divided new leaves grow between the flower panicles.
function fronds(g,w,h){
  const rand=stream(6791);
  for(let i=0;i<3;i++){
    g.save();g.translate(w/3*i,0);g.scale(w/1536,h/736);
    const bend=(i-1)*26;
    const mid=t=>[256+bend*Math.sin(t*Math.PI),724-657*t];
    g.lineCap='round';
    g.strokeStyle='#74914a';g.lineWidth=6;
    g.beginPath();g.moveTo(256,735);
    for(let j=0;j<=24;j++)g.lineTo(...mid(j/24));
    g.stroke();
    for(let j=0;j<9;j++){
      for(const side of [-1,1]){
        const t=.108+j*.109+rand()*.017;
        const [x,y]=mid(t);
        const span=59+148*Math.sin(t*2.92+.37);
        const slope=.32+t*.48;
        const endX=x+side*span*Math.cos(slope),endY=y-span*Math.sin(slope);
        g.strokeStyle='#77a155';g.lineWidth=3.7;
        g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+endX)*.5,(y+endY)*.5+12,endX,endY);g.stroke();
        const count=5+Math.floor(span/49);
        for(let k=1;k<=count;k++){
          const u=k/count,px=x+(endX-x)*u,py=y+(endY-y)*u+24*u*(1-u);
          for(const d of [-1,1]) {
            const a=-slope+d*(1.16-u*.36);
            const len=(24+rand()*17)*(1-.48*u*u);
            const width=11.4-3.3*u;
            g.save();g.translate(px,py);g.scale(side,1);g.rotate(a);
            g.fillStyle=['#557f45','#70a34d','#80b14d','#9fc25c','#b1cf69'][Math.min(4,Math.floor(2*t+2*u+rand()))];
            g.beginPath();g.moveTo(-3,0);
            g.bezierCurveTo(len*.27,-width,len*.94,-width*.95,len,0);
            g.bezierCurveTo(len*.88,width*.86,len*.25,width*.9,-3,0);g.fill();
            g.restore();
          }
        }
      }
    }
    g.restore();
  }
}

class Skin {
  constructor(name,options) {
    this.material=new THREE.MeshStandardMaterial({name,vertexColors:true,...options});
    this.p=[];this.n=[];this.uv=[];this.c=[];this.wind=[];
  }
  triangle(a,b,c){
    for(const {p,n,uv,tint,weight} of [a,b,c]){
      this.p.push(p.x,p.y,p.z); this.n.push(n.x,n.y,n.z);
      this.uv.push(...uv);this.c.push(tint.r,tint.g,tint.b);
      this.wind.push(Math.max(0,Math.min(1,weight)));
    }
  }
  patch(a,b,c,d) {
    this.triangle(a,b,d);this.triangle(b,c,d);
  }
  build(tree){
    const geo=new THREE.BufferGeometry();
    for(const [name,values,count] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.uv,2],['windWeight',this.wind,1]]) {
      geo.setAttribute(name,new THREE.Float32BufferAttribute(values,count));
    }
    const mesh=new THREE.Mesh(geo,this.material);
    mesh.name=this.material.name;
    tree.add(mesh);
  }
}

export function createProp(){
  const tree=new THREE.Group();tree.name='Purple jacaranda';
  const barkMap=paint('Jacaranda • furrowed grey bark',512,768,fissures);
  barkMap.wrapS=barkMap.wrapT=THREE.RepeatWrapping;
  const blooms=paint('Jacaranda • six branched flower panicles',1536,1024,flowers);
  const leaves=paint('Jacaranda • fernlike compound leaves',1152,552,fronds);
  const wood=new Skin('Jacaranda • fluted bark and twigs',{map:barkMap,roughness:.87});
  const cutters={side:THREE.DoubleSide,roughness:.87,alphaTest:.37,emissive:0xffffff};
  const lilac=new Skin('Jacaranda • spring blossom panicles',{...cutters,map:blooms,emissiveMap:blooms,emissiveIntensity:.22});
  const fern=new Skin('Jacaranda • new leaf flush',{...cutters,map:leaves,emissiveMap:leaves,emissiveIntensity:.13});
  const petals=new Skin('Jacaranda • scalloped violet corollas',{side:THREE.DoubleSide,roughness:.71});
  const rand=stream(879514);
  const jitter=k=>(2*rand()-1)*k;
  const flexibility=p=>Math.min(.39,Math.max(0,p.y)*(.021+.0063*Math.hypot(p.x,p.z))+.0109*Math.hypot(p.x,p.z)**2);

  // Parallel-transport branch frames let the grain follow the bend. Lower
  // limbs are fluted, while the twig ends soften to an olive-brown tint.
  function branch(rows,sides=7,splits=1,kind=0,weight0=null,weight1=null){
    const n=rows.length,points=rows.map(r=>V(...r));
    const path=new THREE.CatmullRomCurve3(points);
    const steps=(n-1)*splits;
    const phase=rand()*TAU;
    let axis,prev,travel=rand();
    const ratio=kind===2 ? .33 : kind===1 ? .78 : 1.54;
    let last;
    for(let j=0;j<=steps;j++){
      const t=j/steps,seg=Math.min(n-2,Math.floor(j/splits)),q=j/splits-seg;
      const center=path.getPoint(t), dir=path.getTangent(t);
      const r=THREE.MathUtils.lerp(rows[seg][3],rows[seg+1][3],q);
      if(!axis)axis=dir.clone().cross(Math.abs(dir.z)<.83?V(0,0,1):Y).normalize();
      else axis.addScaledVector(dir,-axis.dot(dir)).normalize();
      const side=dir.clone().cross(axis);
      const ring=[];
      if(last)travel+=center.distanceTo(last)/ratio;
      const weight=weight0===null ? flexibility(center) : weight0+(weight1-weight0)*t;
      const taper=(rows[seg][3]-rows[seg+1][3])/Math.max(.01,points[seg+1].distanceTo(points[seg]));
      for(let i=0;i<=sides;i++){
        const a=i*TAU/sides+phase;
        const d=plus(axis.clone().multiplyScalar(Math.cos(a)),side,Math.sin(a));
        const furrow=Math.cos(5*a+center.y*.68);
        const size=r*(1+(kind===2 ? .012 : .057)*furrow+.025*Math.cos(3*a+center.y));
        const p=plus(center,d,size);
        if(kind===3 || (j===0&&center.y===0))p.y=Math.max(0,p.y);
        if(j===0&&center.y===0)p.y=0;
        const normal=plus(d,dir,taper).normalize();
        const tone=.90+.088*furrow+.095*Math.cos(a*3+center.y*.9);
        const tint=kind===2?mix(C(0x90674e),C(0x9c975e),t):mix(C(0x865d52),C(0xba936d),Math.min(1,.19+.18*p.y));
        tint.multiplyScalar(tone*(.93+.19*normal.y));
        ring.push({p,n:normal,tint,uv:[i/sides,travel],weight:p.y===0?0:weight});
      }
      if(prev)for(let i=0;i<sides;i++)wood.patch(prev[i],prev[i+1],ring[i+1],ring[i]);
      if((j===0&&center.y===0)||j===steps){
        const endNormal=dir.clone().multiplyScalar(j?1:-1);
        const mid={p:center,n:endNormal,tint:C(0x926447),uv:[.5,.5],weight};
        const edge=i=>({...ring[i],n:endNormal,uv:[.5+.45*Math.cos(i*TAU/sides),.5+.45*Math.sin(i*TAU/sides)]});
        if(j)for(let i=1;i<sides-1;i++)wood.triangle(edge(0),edge(i),edge(i+1));
        else for(let i=0;i<sides;i++)wood.triangle(mid,edge(i+1),edge(i));
      }
      last=center;prev=ring;
    }
    return points.at(-1);
  }

  // Curved, folded sprays, mounted in fixed 3D directions on each twig.
  // A compound leaf has a stronger droop and more crosswise twist.
  function spray(start,angle,leaf,amount,weight,variation,tilt) {
    const d=radial(angle), cross=radial(angle+Math.PI/2);
    const axis=plus(d.clone().multiplyScalar(Math.cos(tilt)),Y,Math.sin(tilt)).normalize();
    cross.applyAxisAngle(axis,jitter(leaf ? .63 : .85));
    const normal=cross.clone().cross(axis).normalize();
    const length=amount*(leaf ? .683 : .745);
    const width=amount*(leaf ? .423 : .855);
    const droop=leaf ? .41+jitter(.095) : .145+jitter(.125);
    const fold=leaf ? .13 : .165,turn=jitter(.24);
    const startColor=leaf?C(0x69b8a2,.69):C(0x786bcd,.68);
    const endColor=leaf?C(0xc4e6d7,.91):C(0xf9edff,1.09+jitter(.15));
    const flex=.86+rand()*.14;
    let last;
    const rows=leaf?3:2;
    for(let i=0;i<=rows;i++){
      const y=i/rows;
      const center=plus(plus(start,axis,length*y),Y,length*droop*y*(1-1.63*y));
      const u=cross.clone().applyAxisAngle(axis,turn*y);
      const along=plus(axis,Y,droop*(1-3.26*y)).normalize();
      const row=[];
      for(const x of [-1,0,1]){
        const p=plus(plus(center,u,.5*width*x),normal,width*fold*x*x*(.64+.36*y));
        const n=plus(u,normal,fold*2*x).cross(along).normalize();
        const tex=leaf?[(variation+.007+.986*(x+1)*.5)/3,.005+.991*y]
          :[(variation%3+.005+.99*(x+1)*.5)/3,(1-Math.floor(variation/3)+.006+.988*y)/2];
        const tint=mix(startColor,endColor,y).multiplyScalar(.975+jitter(.055));
        row.push({p,n,tint,uv:tex,weight:weight+(flex-weight)*y});
      }
      if(last)for(let k=0;k<2;k++)(leaf?fern:lilac).patch(last[k],last[k+1],row[k+1],row[k]);
      last=row;
    }
  }

  // Loose individual bells project beyond the clustered sprays. The bent
  // tubes widen into a five-lobed lip around a pale, recessed throat.
  function corolla(p,dir,length,weight) {
    const axis=dir.clone().normalize();
    const u=axis.clone().cross(Math.abs(axis.y)>.92?V(1,0,0):Y).normalize();
    const v=axis.clone().cross(u);
    const offset=rand()*TAU;
    let last;
    const rings=[[0,.058,0x725288],[.63,.194,0x7850c2],[1,.421,0xd2adff],[.81,.209,0x7045bc]];
    for(let j=0;j<rings.length;j++){
      const [t,r,rgb]=rings[j],row=[];
      const center=plus(plus(p,axis,t*length),Y,(t*t-t)*length*.41);
      for(let k=0;k<=10;k++){
        const a=k*TAU/10+offset;
        const side=plus(u.clone().multiplyScalar(Math.cos(a)),v,Math.sin(a));
        const lobe=j===2&&k%2===1;
        const sample=plus(plus(center,side,length*r*(lobe ? .71 : 1)),axis,lobe?-.11*length:0);
        const n=plus(side.clone().multiplyScalar(j===3?-1:1),axis,j===2?1.14:-.22).normalize();
        row.push({p:sample,n,tint:C(rgb,.91+.086*Math.cos(a)),uv:[k/10,t],weight:weight+(.93-weight)*t});
      }
      if(last)for(let k=0;k<10;k++)petals.patch(last[k],last[k+1],row[k+1],row[k]);
      last=row;
    }
    const throat={p:plus(p,axis,length*.65),n:axis,tint:C(0xffdea2),uv:[.5,.56],weight:weight+(.93-weight)*.65};
    for(let k=0;k<10;k++)petals.triangle(last[k],last[k+1],throat);
  }

  // Reiterated terminal branchlets. An individual crown lobe carries
  // upward-facing panicles, younger foliage below and a few pendent blooms.
  function tuft(origin,dest,size=1,shade=0){
    const from=V(...origin),to=V(...dest);
    const a=Math.atan2(to.z-from.z,to.x-from.x);
    const joint=mix(from,to,.64);
    joint.y-=.083*size;
    joint.addScaledVector(radial(a+Math.PI*.5),jitter(.141));
    const half=mix(from,joint,.56);half.y-=.065*size;
    branch([[...origin,.037*size],[...half.toArray(),.028*size],[...joint.toArray(),.016*size]],6,1,1);
    const count=size<.88?4:5;
    const phase=rand()*TAU;
    for(let i=0;i<count;i++) {
      const az=i===0?a:phase+(i-1)*TAU/(count-1)+jitter(.39);
      const peak=plus(to,radial(az),(i===0 ? .056 : .42+jitter(.097))*size);
      peak.y+=size*(i===0 ? .147 : -.046+jitter(.16));
      const knuckle=mix(joint,peak,.6);knuckle.y-=.104*size;
      knuckle.addScaledVector(radial(az+.9),.062*size);
      const w0=flexibility(joint),w1=.47+rand()*.12;
      branch([[...joint.toArray(),.015*size],[...knuckle.toArray(),.0103*size],[...peak.toArray(),.004*size]],3,1,2,w0,w1);
      const moment=THREE.MathUtils.lerp(w0,w1,.5);
      const n=rand()<.32?4:3;
      for(let j=0;j<n;j++){
        const head=az+j*TAU/n+jitter(.48);
        const tilt=j===0 ? .25+jitter(.47) : .9+jitter(.43);
        spray(peak,head,false,size*(1.02+jitter(.194)),w1,Math.floor(rand()*6),tilt);
      }
      if(i>0 || shade>0) {
        const amount=(1+jitter(.245))*size;
        spray(knuckle,az+jitter(.67),true,amount,moment,Math.floor(rand()*3),-.032+jitter(.297));
        if(rand()<.33+shade) spray(knuckle,az+1.6+jitter(.55),true,amount*.9,moment,Math.floor(rand()*3),.15+jitter(.31));
      }
      if(i>0&&rand()<.47){
        const d=radial(az+jitter(.61));
        const tip=plus(plus(peak,d,.18*size),Y,-.096*size);
        branch([[...peak.toArray(),.0041],[...tip.toArray(),.0024]],3,1,2,w1,.74);
        corolla(tip,plus(d,Y,-.49+jitter(.29)),.126*size,.74);
      }
    }
  }

  // Root flare and the sinuous central leader.
  for(let i=0;i<8;i++){
    const angle=i*TAU/8+jitter(.175),d=radial(angle);
    const r=.56+jitter(.145);
    const tip=radial(angle+jitter(.24));
    branch([
      [d.x*.131,.54+jitter(.14),d.z*.131,.077],
      [d.x*.197,.262,d.z*.197,.115+jitter(.02)],
      [d.x*.325,.087,d.z*.325,.107+jitter(.02)],
      [tip.x*r,.024,tip.z*r,.044],
      [tip.x*(r+.09),.004,tip.z*(r+.09),.005]
    ],7,1,3,0,0);
  }
  const low=[-.136,1.457,.026],back=[.053,2.182,-.063],right=[.328,2.648,-.153];
  const crown=[.377,3.821,-.356],top=[.488,4.312,-.419],spire=[.855,5.278,-.571];
  branch([[0,0,0,.363],[.032,.268,.018,.288],[.041,.807,.051,.209],
    [...low,.199],[-.132,1.727,.017,.217],[...back,.186],[...right,.167],[.441,3.243,-.265,.133],
    [...crown,.116],[...top,.092],[.814,4.734,-.55,.063],[...spire,.039]],13,2);
  tuft(spire,[.637,5.98,-.608],1.03);
  tuft(spire,[1.46,5.77,-1.07],.89);
  tuft(spire,[.991,5.58,.412],.92);

  const tl=[-1.217,5.019,-.072];
  branch([[...crown,.097],[.048,4.182,-.247,.086],[-.525,4.465,-.29,.068],
    [-.95,4.637,-.25,.053],[...tl,.038]],8,2);
  tuft(tl,[-1.83,5.342,-.385],1);
  tuft(tl,[-.738,5.699,.234],.93);
  tuft([-.525,4.465,-.29],[-.478,5.087,1.029],.87);
  const tr=[1.831,4.912,-.783];
  branch([[...top,.078],[.928,4.511,-.741,.065],[1.482,4.682,-.903,.05],[...tr,.039]],8,2);
  tuft(tr,[2.452,5.171,-1.105],1.01);
  tuft(tr,[2.076,5.268,-.083],.86);

  // Broad left fork and its lower, overhanging branch.
  const split=[-1.212,2.851,.189],left=[-2.037,3.218,.102],upperLeft=[-1.873,4.208,-.219];
  branch([[...low,.169],[-.426,1.923,.159,.148],[-.843,2.473,.271,.126],
    [...split,.103],[-1.615,3.018,.213,.089],[...left,.057]],10,2);
  tuft(left,[-3.192,3.515,-.062],1.01,.24);
  tuft(left,[-2.788,3.681,.953],.98,.14);
  tuft(left,[-2.456,3.776,-.849],.82);
  branch([[...split,.087],[-1.319,3.285,.057,.073],[-1.486,3.832,-.089,.058],[...upperLeft,.047]],8,2);
  tuft(upperLeft,[-2.881,4.328,-.705],1.03);
  tuft(upperLeft,[-2.155,4.653,.557],.96);
  const lf=[-1.147,3.334,1.316];
  branch([[-.843,2.473,.271,.087],[-.941,2.846,.637,.076],[-1.182,3.063,1.03,.055],[...lf,.042]],8,2);
  tuft(lf,[-.841,3.592,2.364],1.02,.34);
  tuft(lf,[-1.838,3.812,1.974],.88,.12);

  // Long opposing right limb, splitting again near the edge of the canopy.
  const midR=[.991,3.095,.064],side=[1.663,3.291,.315],rTip=[2.584,3.877,.279];
  branch([[...right,.134],[.684,2.944,-.037,.118],[...midR,.107],
    [...side,.089],[2.208,3.525,.371,.065],[...rTip,.042]],9,2);
  tuft(rTip,[3.465,4.032,.054],1.1,.08);
  tuft(rTip,[2.86,4.618,.814],.935);
  tuft(rTip,[2.948,3.941,-.837],.89,.22);
  const outer=[2.308,3.381,1.277];
  branch([[...side,.059],[1.948,3.322,.886,.052],[...outer,.038]],7,2);
  tuft(outer,[3.069,3.514,1.816],.92,.3);
  const rf=[1.368,3.792,1.543];
  branch([[...midR,.078],[1.172,3.413,.554,.066],[1.13,3.634,.983,.058],[...rf,.047]],8,2);
  tuft(rf,[2.037,4.185,2.074],.95,.11);
  tuft(rf,[.812,4.053,2.248],.978,.14);

  // The rear lateral fans out across the other side of the crown.
  const rear=[-.147,3.418,-1.772],rb=[.773,3.969,-2.348],lb=[-1.216,3.918,-2.109];
  branch([[...back,.125],[-.091,2.541,-.532,.102],[-.266,2.966,-1.197,.094],[...rear,.081]],9,2);
  branch([[...rear,.069],[.17,3.686,-2.05,.062],[...rb,.044]],7,2);
  branch([[...rear,.065],[-.638,3.697,-1.949,.054],[...lb,.041]],7,2);
  tuft(rb,[.471,4.384,-3.04],1.055);
  tuft(rb,[1.793,4.366,-2.278],1.05,.22);
  tuft(lb,[-1.956,4.287,-2.328],.944,.29);
  tuft(lb,[-.745,4.704,-2.847],1.023);
  tuft([.814,4.734,-.55],[-.058,5.545,-1.35],.884);
  tuft([-.525,4.465,-.29],[-1.015,4.327,1.043],.926,.12);
  tuft([1.13,3.634,.983],[1.438,4.617,1.145],.93);
  for(const skin of [wood,lilac,fern,petals])skin.build(tree);
  return tree;
}
