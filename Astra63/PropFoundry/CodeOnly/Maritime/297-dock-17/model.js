import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.69,.305,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Oak stocked Admiralty anchor';
  const V=(...p)=>new THREE.Vector3(...p),PI=Math.PI,TAU=2*PI;
  const {sin,cos,abs,max,min}=Math;
  const mat=(name,color,roughness,metalness)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const iron=mat('Forged blue iron',0x445760,.65,.47),
    cheek=mat('Fluke scales',0x51666f,.57,.51),
    edge=mat('Worn bevels',0x809095,.48,.57),
    black=mat('Iron binding straps',0x293c45,.53,.53),
    ferrule=mat('Cold forged ferrule',0x536a72,.51,.55),
    scale=mat('Old oxide',0x804632,.84,.24),
    ochre=mat('Freckled rust',0xa26440,.81,.13),
    bronze=mat('Silicon bronze roves',0xc98444,.43,.64),
    brass=mat('Polished bolt heads',0xdbab62,.36,.64),
    oak=mat('Salted oak stock',0xb56a35,.77,.02),
    golden=mat('Oak sapwood',0xd79451,.72,.02),
    end=mat('Stock end grain',0x91522e,.74,.03),
    seam=mat('Timber pitch',0x533329,.8,.08),
    coir=mat('Served hemp cable',0xd59d54,.87,.01),
    leather=mat('Leather seizing',0x76402c,.75,.05);
  const batches=new Map();
  function add(m,g,p=[0,0,0],rot=null){
    if(rot)g.applyQuaternion(rot);
    g.translate(...p);g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function pipe(m,a,b,r,R=r,n=12){
    const d=V(...b).sub(V(...a));
    add(m,new THREE.CylinderGeometry(R,r,d.length(),n),d.clone().multiplyScalar(.5).add(V(...a)).toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function ring(m,p,r,t,axis=[0,0,1],n=32,k=9){
    add(m,new THREE.TorusGeometry(r,t,k,n),p,new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(...axis).normalize()));
  }
  function tube(m,points,r,count=24,sides=7){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>V(...p))),count,r,sides,false));
  }
  function strip(m,rows){
    const n=rows[0].length,I=[],g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(rows.flat(2),3));
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-1;i++){
      const a=j*n+i;I.push(a,a+1,a+1+n,a,a+1+n,a+n);
    }
    g.setIndex(I);g.computeVertexNormals();add(m,g);
  }
  // Octagonal sections from the hammer. Each broad face has its own eased arrises.
  function section(w,h,b){
    return [[-w+b,h],[w-b,h],[w,h-b],[w,-h+b],[w-b,-h],[-w+b,-h],[-w,-h+b],[-w,h-b]];
  }
  function loft(m,b,rows,cap=m){
    const n=rows[0].length;
    for(let i=0;i<n;i++)strip(i%2?b:m,rows.map(row=>[row[i],row[(i+1)%n]]));
    for(let j=0;j<2;j++){
      const a=j?rows[rows.length-1]:rows[0].slice().reverse();
      const g=new THREE.BufferGeometry(),I=[];
      for(let k=2;k<n;k++)I.push(0,k-1,k);
      g.setAttribute('position',new THREE.Float32BufferAttribute(a.flat(),3));
      g.setIndex(I);g.computeVertexNormals();add(cap,g);
    }
  }
  const pillar=(m,b,list)=>loft(m,b,list.map(([y,w,h,r])=>section(w,h,r).map(([x,z])=>[x,y,z])));
  pillar(iron,cheek,[[.075,.151,.135,.056],[.243,.159,.134,.053],[.406,.134,.103,.036],[.749,.107,.085,.031],
    [1.204,.099,.077,.023],[1.563,.091,.068,.019],[1.957,.089,.068,.026],[2.026,.078,.089,.025]]);
  // From the crown the curved arms taper continuously into two diamond-section palms.
  const arc=[
    [0,.151,.151,.145,0],[.125,.162,.141,.14,.149],[.273,.205,.128,.127,.366],
    [.441,.293,.111,.106,.567],[.583,.405,.097,.095,.788],
    [.702,.552,.084,.081,1.068],[.787,.735,.075,.071,1.247],[.844,.921,.056,.059,1.435]
  ];
  loft(iron,cheek,[...arc.slice(1).reverse().map(([x,y,h,w,a])=>[-x,y,h,w,-a]),...arc].map(
    ([x,y,h,w,a])=>section(h,w,w*.4).map(([u,v])=>[x-u*sin(a),y+u*cos(a),-v])));
  // Five forge-welded layers swell at the shoulders and run out to a chisel point.
  for(const s of [-1,1]){
    const palm=(x,y,d,h,k)=>[
      [x-d*.80,h*.19], [x-d*.53,h*.90], [x-d*.24,h], [x+d*.35,h*.95],
      [x+d*.85,h*.36], [x+d,h*.095], [x+d,-h*.095],[x+d*.85,-h*.36],
      [x+d*.35,-h*.95],[x-d*.24,-h],[x-d*.53,-h*.90],[x-d*.80,-h*.19],
      [x-d,-h*.078],[x-d,h*.078]
    ].map(([a,z])=>[s*(a-k*z),y+abs(z)*.27,s*z]);
    const blade=[
      palm(.716,.541,.068,.047,.09),palm(.769,.602,.083,.118,.105),
      palm(.805,.638,.101,.316,.128),palm(.816,.663,.112,.344,.128),
      palm(.834,.711,.108,.33,.128),palm(.861,.852,.086,.232,.125),
      palm(.878,1.073,.048,.086,.118),palm(.877,1.194,.016,.022,.112),
      palm(.876,1.207,.007,.007,.1)
    ];
    for(let i=0;i<14;i++){
      const m=[1,2,5,8,9,12].includes(i)?edge:[0,10,11,13].includes(i)?cheek:iron;
      strip(m,blade.map(row=>[row[i],row[(i+1)%14]]));
    }
    for(const k of [0,8]){
      const a=k===0?blade[k].slice().reverse():blade[k];
      const g=new THREE.BufferGeometry(),I=[];
      for(let j=2;j<a.length;j++)I.push(0,j-1,j);
      g.setAttribute('position',new THREE.Float32BufferAttribute(a.flat(),3));
      g.setIndex(I);g.computeVertexNormals();add(k===0?iron:edge,g);
    }
    // The projecting centre rib runs up the outer face of each palm.
    tube(ferrule,[[s*.676,.402,0],[s*.806,.541,0],[s*.907,.651,0],[s*.927,.771,0],[s*.931,.972,0],[s*.91,1.106,0]],.019,13,6);
    for(const z of [-.112,.112]){
      const X=.81-.128*z,Y=.714+abs(z)*.27;
      pipe(black,[(X+.068)*s,Y,s*z],[(X+.101)*s,Y,s*z],.025,.022,8);
    }
  }
  // Crown and reinforced neck.
  pillar(black,ferrule,[[.332,.138,.111,.038],[.35,.149,.124,.037],[.401,.143,.115,.035],[.416,.132,.103,.031]]);
  pillar(bronze,brass,[[.397,.144,.116,.032],[.411,.142,.115,.032]]);
  pillar(black,ferrule,[[1.434,.099,.081,.027],[1.46,.129,.1,.027],[1.542,.138,.102,.025],[1.56,.122,.102,.024]]);
  pillar(bronze,brass,[[1.473,.133,.104,.026],[1.492,.135,.107,.028]]);
  pillar(ferrule,edge,[[1.538,.154,.192,.038],[1.558,.163,.204,.029],[1.586,.163,.204,.024]]);
  pillar(black,cheek,[[1.882,.175,.204,.032],[1.912,.175,.204,.032],[1.941,.122,.16,.035],[1.961,.102,.104,.03]]);
  // Two mortised stock timbers, the lower edges swept up towards the tips.
  const stockHalf=1.188;
  function timber(z,bloat=0){
    const t=abs(z)/stockHalf;
    return {y:1.739+.029*t*t,w:.154-.047*t*t+bloat,h:.156-.059*t*t+bloat};
  }
  const beam=(z,r=0)=>{
    const {w,h,y}=timber(z,r);
    return section(w,h,.026).map(([u,v])=>[u,y-v,z]);
  };
  const cuts=[-1.188,-1.164,-.984,-.758,-.548,-.296,0,.296,.548,.758,.984,1.164,1.188];
  loft(oak,golden,cuts.map((z,i)=>beam(z,i===0||i===cuts.length-1?-.017:0)),end);
  for(const s of [-1,1]){
    // Dark narrow seams on both top and bottom edges.
    strip(seam,cuts.map(z=>{
      const {y,h}=timber(z);
      return [[-s*.005,y-s*(h+.001),z],[s*.005,y-s*(h+.001),z]];
    }));
    // Hand-planed grain; interrupted streaks taper at both ends.
    for(let i=0;i<17;i++){
      const z0=-1.119+((i*47)%79)*.0216,L=.204+.18*sin(i*2.78),b=.067*sin(i*1.92);
      const row=Array.from({length:8},(_,j)=>{
        const z=z0+j*L/7,{y,w}=timber(z),a=y+b+.006*sin(z*18+1.7*i),q=.0036*sin(PI*j/7)+.00008;
        return [[s*(w+.001),a-s*q,z],[s*(w+.001),a+s*q,z]];
      });
      strip(i%3?end:golden,row);
    }
    for(let i=0;i<6;i++){
      const z0=-1.124+i*.331;
      const row=Array.from({length:8},(_,j)=>{
        const z=z0+j*.05,{y,h}=timber(z),x=s*(.058+.022*cos(i*2.5)+.005*sin(z*25)),t=.0036*sin(j*PI/7)+.00008;
        return [[x+t,y+h+.001,z],[x-t,y+h+.001,z]];
      });
      strip(i%2?golden:end,row);
    }
    for(const z0 of [.285,.707,1.087]){
      const a=z0*s,b=z0<.3?.072:.048;
      loft(black,ferrule,[[a-b,.002],[a-b+.011,.015],[a+b-.011,.015],[a+b,.002]].map(([z,h])=>beam(z,h)));
      const {w,h,y}=timber(a,.015);
      for(const side of [-1,1]){
        const A=x=>[side*x,y,a];
        pipe(bronze,A(w-.003),A(w+.009),.038,.038,14);
        pipe(black,A(w+.009),A(w+.026),.025,.024,6);
        pipe(edge,A(w+.026),A(w+.034),.017,.013,8);
      }
      for(const side of [-1,1]){
        pipe(brass,[0,y+side*(h-.007),a],[0,y+side*(h+.01),a],.026,.022,8);
      }
    }
    const z=s*stockHalf;
    // End-grain dowels and the iron staples protecting the end of the stock.
    for(const x of [-.042,.042]){
      pipe(oak,[x,1.767,z-.007*s],[x,1.767,z+.004*s],.021,.021,12);
      pipe(black,[x,1.767,z+.004*s],[x,1.767,z+.009*s],.012,.011,8);
    }
    pipe(black,[0,1.746,z+.002*s],[0,1.746,z+.005*s],.008,.008,8);
    for(const u of [-1,1]){
      pipe(black,[.147*u,1.737,s*.103],[.166*u,1.737,s*.103],.05,.048,12);
      pipe(brass,[.165*u,1.737,s*.103],[.19*u,1.737,s*.103],.032,.028,6);
    }
  }
  // The anchor ring runs through a transverse bored head.
  const eye=2.063;
  const profile=[[.066,-.063],[.108,-.063],[.132,-.041],[.132,.041],[.108,.063],[.066,.063],[.057,.052],[.057,-.052],[.066,-.063]];
  const loop=(r,x)=>Array.from({length:29},(_,i)=>[x,eye+r*cos(i*TAU/28),r*sin(i*TAU/28)]);
  for(let i=0;i<8;i++)strip([1,3,5,7].includes(i)?edge:i===6?black:iron,[loop(...profile[i]),loop(...profile[i+1])]);
  for(const s of [-1,1])ring(bronze,[s*.064,eye,0],.071,.009,[1,0,0],24,6);
  const ringY=eye+.208;
  ring(ferrule,[0,ringY,0],.208,.039,[0,0,1],44,12);
  const band=a=>[.208*sin(a),ringY+.208*cos(a),0];
  // Leather chafe guard over the rode bearing part of the ring.
  tube(leather,Array.from({length:29},(_,i)=>band((i-14)*.111)),.043,32,10);
  for(let i=-14;i<=14;i++){
    const a=.103*i;
    ring(i%6===0?leather:coir,band(a),.044,.0109,[cos(a),-sin(a),0],14,6);
  }
  for(const s of [-1,1])for(const a of [1.469,1.547]){
    ring(black,band(s*a),.045,.012,[cos(a),-sin(a)*s,0],16,6);
  }
  // Uneven contact scars along the outside edges of the shank.
  for(const s of [-1,1])for(let j=0;j<24;j++){
    const t=(j*3.476+1.26),u=.456+.923*((j*37)%89)/89;
    const x=(.066+.005*cos(t))*(j%2===0?-1:1),size=.003+.0027*sin(2.6*t),H=.012+.037*(.5+.5*cos(t));
    const points=Array.from({length:6},(_,i)=>{
      const y=u+i*H/5;
      const w=(y<.749?.103-(y-.406)*.018/.343:y<1.204?.085-(y-.749)*.008/.455:.077-(y-1.204)*.009/.359)+.0007;
      const r=.00012+size*sin(PI*i/5),a=x+.0023*sin(3*i+t);
      return [[a-s*r,y,s*w],[a+s*r,y,s*w]];
    });
    strip(j%5===0?ochre:j%3===0?edge:scale,points);
  }
  // Hammered crown pin and dome on both cheeks.
  for(const s of [-1,1]){
    pipe(black,[0,.159,.118*s],[0,.159,.151*s],.081,.075,12);
    pipe(bronze,[0,.159,.15*s],[0,.159,.164*s],.058,.052,12);
    pipe(ferrule,[0,.159,.162*s],[0,.159,.179*s],.041,.031,8);
  }
  for(const [m,gs] of batches){
    const part=new THREE.Mesh(mergeGeometries(gs),m);part.name=m.name;root.add(part);
  }
  return root;
}
