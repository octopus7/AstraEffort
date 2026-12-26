// 쓰러진 기둥 몸통 • a broken 0.85 m limestone shaft.
// The remaining astragal and the far end each rest on the ground.
import * as THREE from 'three';

export const view=[.8,.48,1];
const {sin,cos,PI,abs,exp,max,min,sqrt}=Math;
const turn=2*PI;
const clamp=x=>min(1,max(x,0));
const sq=x=>x*x;
const C=s=>new THREE.Color(s);

function stonePaint(rand){
  if(typeof document==='undefined')return null;
  const paper=document.createElement('canvas');
  paper.width=paper.height=1024;
  const g=paper.getContext('2d');
  g.fillStyle='#ebebea';g.fillRect(0,0,1024,1024);
  const stroke=(points,shade,width)=>{
    g.strokeStyle=shade;g.lineWidth=width;g.lineJoin=g.lineCap='round';g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  };
  // Drift of pale mineral, parallel tooling marks and old water streaks.
  for(let i=0;i<890;i++){
    const x=rand()*1100-100,y=rand()*1024,l=10+rand()**2*230;
    const w=.6+rand()**3*13;
    stroke([[x,y],[x+l*.41,y+rand()*w],[x+l,y+rand()*w]],
       i%3===0?'rgba(150,132,113,.071)':'rgba(255,254,245,.24)',w);
  }
  // Broken dappled areas of surface lichen stay low on the shaft.
  for (const [x,y,r] of [[170,257,54],[293,323,44],[515,222,57],[846,263,66],[955,328,32],
    [150,671,51],[459,793,72],[858,677,70],[405,490,17],[264,457,28]]){
    for(let i=0;i<190;i++){
      const a=rand()*turn,d=rand()*r;
      const cx=x+cos(a)*d*1.5,cy=y+sin(a)*d*.84,w=1+rand()**2*12;
      g.fillStyle=['rgba(124,130,67,.24)','rgba(161,160,85,.32)','rgba(107,115,60,.21)','rgba(217,212,137,.45)'][i%4];
      g.beginPath();g.ellipse(cx,cy,w*1.29,w,-.1,0,turn);g.fill();
    }
  }
  function fracture(pts,w){
    for(let i=1;i<pts.length;i++){
      const path=[pts[i-1],pts[i]],q=w*(1-(i-1)/pts.length);
      stroke(path.map(([x,y])=>[x+2,y-2]),'#fffbec',q*1.38);
      stroke(path,'rgba(126,110,92,.83)',q+2);
      stroke(path,'#67574b',q*.7);
    }
  }
  fracture([[1026,424],[957,455],[931,457],[891,468],[847,467],[795,503],[803,525],[761,559],[687,593]],8);
  fracture([[891,468],[866,423],[841,415],[823,396],[757,378],[741,354]],5);
  fracture([[795,503],[774,507],[724,496],[711,502],[630,488]],4);
  fracture([[42,323],[92,354],[120,347],[137,354],[201,363],[236,386],[251,381],[311,401]],6);
  fracture([[1026,753],[985,717],[949,701],[900,662],[812,634],[804,639],[765,629]],6);
  fracture([[949,701],[900,723],[820,729],[789,758]],3);
  const tex=new THREE.CanvasTexture(paper);
  tex.colorSpace=THREE.SRGBColorSpace;tex.wrapT=THREE.RepeatWrapping;
  tex.name='Limestone grain, fissures and golden lichen';
  return tex;
}

export function createProp(){
  let seed=88291;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const group=new THREE.Group();group.name='쓰러진 기둥 몸통';
  const fluteCount=14,steps=10,n=steps*fluteCount;
  const ang=i=>turn*i/n-PI;
  const noise=(a,x)=>sin(7*a+x*13)+sin(13*a-8.1*x)*.55+cos(23*a+18*x)*.27;
  const bump=(a,a0,w)=>exp(-2*(1-cos(a-a0))/(w*w));
  const breakX=a=>2.286-.117*cos(a)+.078*sin(a)+.058*sin(3*a-.5)
    +.015*cos(8*a+.21)+.013*sin(16*a)+.007*sin(31*a)
    -.138*bump(a,1.04,.22)-.093*bump(a,-.36,.23)+.083*bump(a,2.12,.38);
  const notch=(x,a,x0,a0,w,d,depth)=>depth*exp(-sq((x-x0)/w))*bump(a,a0,d);
  function wear(x,a){
    return (notch(x,a,.112,1.46,.13,.152,.065)+notch(x,a,.082,-.23,.1,.186,.056)
       +notch(x,a,.026,-1.7,.11,.211,.054)+notch(x,a,.65,.87,.14,.117,.037)
       +notch(x,a,1.37,.45,.16,.142,.034)+notch(x,a,1.94,1.56,.24,.215,.08)
       +notch(x,a,1.13,-.91,.23,.17,.031)+notch(x,a,2.27,-1.22,.17,.21,.047))*
        (1+.174*noise(a*2.0,x*1.72));
  }
  // Course of the thickened, worn collar followed by the fluted shaft.
  // x, outer radius, flute depth fraction, local ambient tint
  const profile=[[0,.416,0,.91],[.014,.458,0,1.01],[.033,.475,0,1.02],
    [.094,.475,0,.98],[.108,.462,0,.86],[.119,.43,0,.74],
    [.133,.423,0,.69],[.143,.432,0,.89],[.163,.453,0,1.03],[.182,.457,0,1.03],
    [.201,.45,0,.95],[.214,.432,0,.77],[.226,.415,0,.66],[.24,.416,0,.85],
    [.254,.429,0,1.04],[.281,.429,0,.98],[.305,.425,.25,.96],[.332,.425,.77,.91]];
  const p=[],tint=[],uv=[],idx=[];
  const shellPos=(i,x,r)=>[x,r*cos(ang(i)),r*sin(ang(i))];
  const at=(x,i,r,amount,bold,lip)=>{
    const a=ang(i);
    const f=powFlute(i);
    const loss=wear(x,a);
    const radius=r+.004*noise(a,x)-loss-.053*f*amount-lip;
    const col=C('#afa899').lerp(C('#867e6d'),.35+.22*sin(3*a+2*x)+.2*cos(8*x-a));
    col.lerp(C('#79694f'),.51*clamp(-cos(a)-.27)).lerp(C('#cabda3'),clamp(loss*17));
    col.lerp(C('#676a3e'),clamp((-cos(a)+.125*noise(a,x)-.43)*1.05));
    col.multiplyScalar((1+.033*noise(a*3,x*2))*bold*(1-.225*f*amount));
    p.push(...shellPos(i,x,radius));
    tint.push(...col.toArray());uv.push(x/2.62,i/n);
  };
  function powFlute(i){
    const u=i%steps/steps;
    return Math.pow(max(0,(sin(PI*u)-.2)/.8),.79);
  }
  for(const [x,r,depth,light] of profile){
    for(let j=0;j<=n;j++){
      const a=ang(j), d=clamp(1-x/.23);
      const xw=x+d*(.025*bump(a,-.22,.34)+.049*bump(a,1.47,.21)+.005*sin(9*a));
      at(xw,j,r,depth,light,0);
    }
  }
  // Chipped arrises on the broken end are radiused individually.
  const rows=32;
  for(let i=0;i<=rows+2;i++){
    for(let j=0;j<=n;j++){
      const a=ang(j),u=min(i,rows)/rows;
      const end=breakX(a);
      const x=.364+(end-.067-.364)*u+(i>rows?(i===rows+1?.045:.067):0);
      const lost=.019*bump(a,1.04,.31)+.017*bump(a,-.34,.2)+.009*(1+sin(21*a));
      const chip=lost*clamp((i-rows+3)*.22)+(i>rows?(i===rows+1?.011:.041):0);
      at(x,j,.426-.012*u+.008*sin(u*3.2),1,i===rows+1?1.14:1,chip);
    }
  }
  const rings=p.length/(3*(n+1));
  for(let i=1;i<rings;i++)for(let j=0;j<n;j++){
    const a=(i-1)*(n+1)+j,b=a+n+1;idx.push(a,a+1,b,b,a+1,b+1);
  }
  function put(name,p,uv,tint,idx,map,flat=false){
    const geo=new THREE.BufferGeometry();
    for (const [k,a,s] of [['position',p,3],['color',tint,3],['uv',uv,2]])geo.setAttribute(k,new THREE.Float32BufferAttribute(a,s));
    geo.setIndex(idx);geo.computeVertexNormals();
    if(!flat){
      const v=geo.attributes.normal;
      for(let i=0;i<rings;i++){
        const a=i*(n+1), b=a+n;
        const m=new THREE.Vector3().fromBufferAttribute(v,a).add(new THREE.Vector3().fromBufferAttribute(v,b)).normalize();
        for(const k of [a,b])v.setXYZ(k,m.x,m.y,m.z);
      }
    }
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.91,map,flatShading:flat}));
    mesh.name=name;group.add(mesh);
  }
  put('Hand-fluted, weathered limestone',p,uv,tint,idx,stonePaint(rand));
  const q=[],cols=[],st=[],faces=[];
  function facepoint([x,y,z],c){
    q.push(x,y,z);cols.push(...c.toArray());st.push(.5+y,.5+z);return q.length/3-1;
  }
  const get=(i,side)=>{
    const b=((side?rings-1:0)*(n+1)+i%n)*3;
    return p.slice(b,b+3);
  };
  function band(a,b,reverse=false){
    for(let i=0;i<a.length;i++){
      const j=Math.floor(i*b.length/a.length),k=Math.floor((i+1)*b.length/a.length);
      const x=a[i],y=a[(i+1)%a.length],z=b[j],w=b[k%b.length];
      const tri=reverse?[x,z,y]:[x,y,z];faces.push(...tri);
      if(z!==w)faces.push(...(reverse?[y,z,w]:[y,w,z]));
    }
  }
  const ring=(count,fn)=>Array.from({length:count},(_,i)=>fn(i*n/count));
  // Fractured end. Broad shear facets resolve to finer splinters at the rim.
  let last=ring(n,i=>facepoint(get(i,1),C('#c7bca4').multiplyScalar(.94+.13*rand())));
  for (const [count,r,scale,shade] of [[70,.252,.68,'#b9ab93'],[35,.195,.48,'#a8987e'],
     [14,.136,.28,'#b7aa93'],[7,.075,.17,'#ab9b84']]){
    const line=ring(count,i=>{
      const x=2.267+scale*(breakX(ang(i))-2.286)+.024*(rand()-.5);
      return facepoint(shellPos(i,x,r*(.95+.1*rand())),C(shade).multiplyScalar(.93+.14*rand()));
    });
    band(last,line);last=line;
  }
  band(last,[facepoint([2.232,.018,-.023],C('#a99b83'))]);
  // The dressed left joint has a small square dowel socket with a broken chamfer.
  last=ring(n,i=>facepoint(get(i,0),C('#afa791')));
  for(const [r,x,shade] of [[.373,.004,'#b9b09e'],[.091,.004,'#b2aa99'],
      [.073,.019,'#958672'],[.072,.122,'#473f33']]){
    const line=ring(28,i=>{
      const a=ang(i),rad=r>.2?r:r/max(abs(sin(a)),abs(cos(a)));
      return facepoint(shellPos(i,x,rad),C(shade).multiplyScalar(.97+.06*rand()));
    });
    band(last,line,true);last=line;
  }
  band(last,[facepoint([.122,0,0],C('#37302a'))],true);
  put('Split calcite core and dressed mortise',q,st,cols,faces,null,true);

  // Settle the shaft between its two natural support points.
  let angle=0;
  // Match the lower envelope of the collar and the shaft.
  let lo=-.13,hi=0;
  for(let it=0;it<16;it++){
    angle=(lo+hi)*.5;
    let left=Infinity,right=Infinity;
    for(let i=0;i<p.length;i+=3){
      const h=sin(angle)*p[i]+cos(angle)*p[i+1];
      if(p[i]<.34)left=min(left,h);else right=min(right,h);
    }
    if(left>right)lo=angle;else hi=angle;
  }
  group.children.forEach(m=>m.geometry.rotateZ(angle));
  const bounds=new THREE.Box3().setFromObject(group);
  const mid=bounds.getCenter(new THREE.Vector3());
  group.children.forEach(m=>m.geometry.translate(-mid.x,-bounds.min.y,-mid.z));
  return group;
}

