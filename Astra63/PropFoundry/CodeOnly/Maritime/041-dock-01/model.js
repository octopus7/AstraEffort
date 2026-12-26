import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [1,.47,.68];

export function createProp(){
  const group=new THREE.Group();
  group.name='Single screw steam harbour tug';
  const V=(...v)=>new THREE.Vector3(...v), PI=Math.PI, TAU=2*PI;
  const {sin,cos,sqrt,abs,max}=Math;
  const up=V(0,1,0), batches=new Map();
  function paint(name,color,roughness=.58,metalness=.15){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const hull=paint('Deep bottle green topsides',0x18474a), side=paint('Sun worn bulwarks',0x276263),
    dark=paint('Tarred iron',0x212f34,.61,.38), rubber=paint('Pitch soaked fender rope',0x292827,.88,.02),
    boot=paint('Submerged red oxide',0x963c30,.74), keel=paint('Antifouling shadow',0x6a2b27),
    brick=paint('Fresh waterline paint',0xc2543e), cream=paint('Warm enamel',0xffe3ad,.46),
    white=paint('Ivory trim',0xfff3d2,.45), turquoise=paint('Marine green roof',0x26706b,.48),
    scarlet=paint('Safety vermilion',0xdb452d), ochre=paint('Buff funnel paint',0xd88c3c,.56,.26),
    copper=paint('Aged copper pipes',0xbd693e,.4,.62), brass=paint('Polished gunmetal brass',0xe6ae5d,.34,.7),
    bronze=paint('Sea worn propeller bronze',0x9f7144,.48,.61), trim=paint('Oiled mahogany moulding',0x66311e,.46,.05),
    cabin=paint('Varnished teak',0xa95326,.46,.06), plank=paint('Honey teak',0xc57c41,.55,.04),
    wood=paint('Deck planks',0xac7349,.8,.02), wear=paint('Weather exposed planks',0xc89058,.78,.03),
    joint=paint('Caulking',0x503c31,.8,.03), glass=paint('Pilot house blue glass',0x224456,.23,.39),
    glint=paint('Reflected sky',0x558499,.32,.37), cord=paint('Old coir',0x976235,.89,.01),
    rope=paint('Manila rope',0xd19c57,.86,.02), rig=paint('Steel stays',0x354248,.69,.42),
    green=paint('Starboard lens',0x15936f,.25,.25);
  function add(g,m,p=[0,0,0],e=null){
    if(e instanceof THREE.Quaternion)g.applyQuaternion(e);
    else if(e)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...e)));
    g.translate(...p);
    if(!batches.has(m))batches.set(m,{p:[],n:[],i:[]});
    const a=batches.get(m),off=a.p.length/3;
    const v=g.getAttribute('position'),n=g.getAttribute('normal');
    for(let i=0;i<v.count;i++){
      a.p.push(v.getX(i),v.getY(i),v.getZ(i));
      a.n.push(n.getX(i),n.getY(i),n.getZ(i));
    }
    for(let i=0;i<(g.index?.count??v.count);i++)a.i.push(off+(g.index?g.index.getX(i):i));
    g.dispose();
  }
  function mesh(rows,m,loop=true){
    const g=new THREE.BufferGeometry(),idx=[],n=rows[0].length;
    g.setAttribute('position',new THREE.Float32BufferAttribute(rows.flat(2),3));
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-(loop?0:1);i++){
      const a=j*n+i,b=j*n+(i+1)%n;
      idx.push(a,b,b+n,b+n,a+n,a);
    }
    g.setIndex(idx);g.computeVertexNormals();add(g,m);
  }
  function box(m,p,size,r=0,rot=null){
    add(r ? new RoundedBoxGeometry(...size,1,r) : new THREE.BoxGeometry(...size),m,p,rot);
  }
  function pipe(m,a,b,r,R=r,n=10){
    const d=V(...b).sub(V(...a)),q=new THREE.Quaternion().setFromUnitVectors(up,d.clone().normalize());
    add(new THREE.CylinderGeometry(R,r,d.length(),n),m,d.multiplyScalar(.5).add(V(...a)).toArray(),q);
  }
  function post(m,x,y,z,r,h,n=14,R=r){pipe(m,[x,y,z],[x,y+h,z],r,R,n)}
  function tube(m,pts,r,steps=16,n=7){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v=>V(...v))),steps,r,n,false),m);
  }
  function ring(m,p,r,t,n=20,axis=[0,0,1],s=7){
    add(new THREE.TorusGeometry(r,t,s,n),m,p,new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(...axis).normalize()));
  }
  function oval(m,p,size,rot=null,n=14){
    add(new THREE.SphereGeometry(1,n,8).scale(...size),m,p,rot);
  }
  function rect(m,x,y,z,w,h,d,r,b=.035){
    const path=(Y,k)=>Array.from({length:24},(_,i)=>{
      const j=Math.floor(i/6),a=j*PI/2+i%6*PI/10;
      return [x+(j<2?1:-1)*(w/2-r)+(r-k)*sin(a),Y,z+(j===0||j===3?1:-1)*(d/2-r)+(r-k)*cos(a)];
    });
    const q=path(y,b),t=path(y+h,b);
    mesh([q,path(y+b,0),path(y+h-b,0),t],m);
    for(const [p,q1] of [[t,1],[q,-1]]){
      const g=new THREE.BufferGeometry(),ix=[];
      g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));
      for(let i=2;i<p.length;i++)ix.push(0,q1>0?i-1:i,q1>0?i:i-1);
      g.setIndex(ix);g.computeVertexNormals();add(g,m);
    }
  }
  // A fuller run aft, pinched forefoot, and rising bow sheer.
  const half=8.4, beam=2.60, stationCount=88;
  const width=c=>beam*(1+.37*c*c-.32*c*c*c-.09*c);
  const rise=c=>.20*c*c+.62*max(0,c)**3+.11*max(0,-c)**3;
  const deck=c=>3.04+rise(c);
  function section(y,w=1,k=1,f=half,a=half){
    return Array.from({length:stationCount},(_,i)=>{
      const t=TAU*i/stationCount,c=cos(t);
      return [sin(t)*width(c)*w,y+k*rise(c),c*(c>0?f:a)];
    });
  }
  const courses=[
    [keel,[.055,.06,0,5.32,5.04],[.18,.34,0,5.85,5.20],[.42,.58,0,6.48,5.62]],
    [boot,[.42,.58,0,6.48,5.62],[.80,.78,0,7.10,6.03],[1.23,.895,0,7.63,6.38],[1.58,.945,0,7.89,7.28]],
    [brick,[1.58,.945,0,7.89,7.28],[1.94,.968,.02,8.06,7.84],[2.1,.974,.05,8.12,8.02]],
    [dark,[2.1,.974,.05,8.12,8.02],[2.22,.978,.12,8.16,8.14]],
    [hull,[2.22,.978,.12,8.16,8.14],[2.49,.989,.52,8.27,8.27],[2.82,1,.95],[2.94,1]],
    [dark,[2.72,1,.9],[2.75,1.046,.91,8.48,8.48],[2.92,1.046,.97,8.48,8.48],[2.96,1]],
    [cream,[2.62,.997,.79,8.38,8.38],[2.702,1.006,.88,8.43,8.43]],
    [side,[2.94,1],[3.54,1],[3.54,.968,1,8.31,8.31],[3.018,.968,1,8.31,8.31]],
    [trim,[3.47,.97],[3.48,1.033,1,8.47,8.47],[3.56,1.034,1,8.47,8.47],[3.59,1.01],[3.59,.943,1,8.25,8.25],[3.55,.938,1,8.24,8.24],[3.48,.938,1,8.24,8.24]],
    [plank,[3.57,1.034,1,8.47,8.47],[3.606,1.01],[3.606,.939,1,8.24,8.24],[3.55,.938,1,8.24,8.24]]
  ];
  for(const [m,...profiles] of courses)mesh(profiles.map(p=>section(...p)),m);
  const bottom=section(.055,.06,0,5.32,5.04);
  for(let j=1;j<stationCount/2-1;j++)mesh([[bottom[j],bottom[stationCount-j]],[bottom[j+1],bottom[stationCount-j-1]]],keel,false);
  box(keel,[0,.092,.12],[.36,.184,10.41],.06);
  function span(z,h=0){
    const c=z/8.34,w=max(.008,.98*width(c)*sqrt(max(0,1-c*c)));
    return [[-w,deck(c)+h,z],[w,deck(c)+h,z]];
  }
  for(let i=0;i<87;i++){
    const z=8.34-i*16.68/87,e=z-16.68/87;
    mesh([span(z),span(e)],joint,false);
    mesh([span(z-.007,.007),span(e+.007,.007)],i%4===1||i%7===2?wear:wood,false);
  }
  for(const s of [-1,1])for(let j=1;j<21;j++){
    const c=cos(j*PI/21),X=width(c)*sqrt(1-c*c)*s,Z=8.31*c;
    pipe(side,[X*.934,deck(c),Z*.976],[X*.973,deck(c)+.48,Z],.048);
  }
  // Rudder, propeller shaft and three pitched bronze blades.
  pipe(keel,[0,.82,-5.16],[0,.82,-7.14],.17,.11,16);
  pipe(bronze,[0,.82,-6.55],[0,.82,-6.97],.185,.12,18);
  for(let i=0;i<3;i++){
    const a=i*TAU/3;
    oval(bronze,[.39*sin(a),.82+.39*cos(a),-6.77],[.19,.34,.053],[0,.63,-a,'ZXY']);
  }
  post(keel,0,.18,-7.29,.103,1.74);
  box(boot,[0,.84,-7.67],[.13,1.31,.86],.061,[.10,0,0]);
  pipe(keel,[0,.10,-4.9],[0,.15,-7.35],.095);
  // Bow fender laid in successive wrapped courses of coir.
  function fender(t){
    const c=cos(t);
    return [1.078*sin(t)*width(c),deck(c)+.11+.34*abs(t),8.63*c];
  }
  tube(cord,Array.from({length:21},(_,i)=>fender((i-10)*.052)),.235,34,10);
  for(let j=-17;j<=17;j++){
    const t=j*.0305,p=fender(t),dir=V(...fender(t+.005)).sub(V(...fender(t-.005))).normalize();
    ring(j%4===0?cord:rope,p,.203+.070*cos(3*t),.065,12,dir.toArray(),6);
  }
  for(const s of [-1,1]){
    for(const z of [-4.9,-.60,3.55]){
      const c=z/half,x=width(c)*sqrt(1-c*c),y=deck(c);
      const tilt=(width(c+.01)*sqrt(1-(c+.01)**2)-width(c-.01)*sqrt(1-(c-.01)**2))/.168;
      const X=(x+.245)*s,norm=[s,0,-tilt];
      ring(rubber,[X,y-.22,z],.43,.151,24,norm,10);
      ring(dark,[X+.099*s,y-.22,z],.43,.044,22,norm,6);
      for(const u of [-1,1]){
        tube(cord,[[x*.91*s,y+.32,z+.40*u],[x*1.014*s,y+.64,z+.36*u],[X+.06*s,y+.43,z+.29*u],[X+.08*s,y+.046,z+.234*u]],.046,8);
        pipe(rope,[X-.12*s,y+.198,z+u*.17],[X+.16*s,y+.198,z+u*.17],.062);
      }
    }
    // The bronze lip of each recessed hawse follows the bow flare.
    for(const z of [5.46,6.4,-6.9]){
      const c=z/half,x=width(c)*sqrt(1-c*c),y=deck(c)+.234;
      const tilt=(width(c+.01)*sqrt(1-(c+.01)**2)-width(c-.01)*sqrt(1-(c-.01)**2))/.168;
      const n=V(s,0,-tilt).normalize(),p=V(x*s,y,z);
      pipe(dark,p.clone().addScaledVector(n,-.035).toArray(),p.clone().addScaledVector(n,.027).toArray(),.141,.141,16);
      ring(bronze,p.clone().addScaledVector(n,.035).toArray(),.145,.034,16,n.toArray(),6);
    }
  }
  // Stepped deckhouses, rounded coamings, eyebrow roof.
  rect(side,0,3,.03,3.69,.32,9.06,.50);
  rect(cream,0,3.29,2.23,3.52,1.89,4.52,.43);
  rect(cream,0,3.29,-2.13,3.40,1.01,4.59,.43);
  rect(turquoise,0,4.26,-2.16,3.60,.16,4.72,.46);
  rect(white,0,5.10,2.05,4.04,.18,5.10,.54);
  rect(side,0,5.28,2.05,4.08,.115,5.13,.54);
  rect(plank,0,5.393,2.05,3.96,.058,5.02,.52,.018);
  rect(trim,0,5.428,2.07,3.11,.145,3.67,.33);
  rect(cabin,0,5.55,2.07,3,1.69,3.61,.29);
  rect(plank,0,6.097,2.07,3.112,.102,3.72,.32);
  rect(trim,0,7.19,2.07,3.25,.14,3.87,.31);
  rect(cream,0,7.29,2.07,3.79,.187,4.18,.414);
  rect(turquoise,0,7.45,2.07,3.85,.169,4.26,.43,.062);
  rect(side,0,7.6,2.07,3.46,.068,3.87,.38,.03);
  rect(trim,0,7.663,1.65,1.46,.111,1.18,.14);
  rect(turquoise,0,7.757,1.65,1.52,.084,1.234,.135,.029);
  for(const x of [-.42,.42])box(brass,[x,7.85,1.109],[.126,.039,.218],.012);
  post(copper,.603,7.66,3.11,.071,.365);
  pipe(brass,[.603,8.012,2.85],[.603,8.012,3.342],.072,.098,16);
  pipe(brass,[.603,8.012,3.342],[.603,8.012,3.665],.098,.249,20);
  pipe(trim,[.603,8.012,3.665],[.603,8.012,3.669],.218,.218,20);
  ring(brass,[.603,8.012,3.666],.235,.023,20);
  function port(p,n){
    const A=V(...p),N=V(...n);
    pipe(trim,A.toArray(),A.clone().addScaledVector(N,.068).toArray(),.242,.231,20);
    pipe(glass,A.clone().addScaledVector(N,.064).toArray(),A.clone().addScaledVector(N,.079).toArray(),.19,.19,20);
    ring(brass,A.clone().addScaledVector(N,.083).toArray(),.199,.035,22,n);
  }
  function windowPane(x,z,w,s,front){
    const B=(m,y,t,W,H,D)=>box(m,[x+(front?0:s*t),y,z+(front?s*t:0)],front?[W,H,D]:[D,H,W]);
    B(trim,6.69,.022,w,.995,.069);
    B(plank,6.69,.062,w-.046,.923,.038);
    B(glass,6.68,.089,w-.132,.813,.026);
    B(glint,6.96,.105,w-.133,.193,.012);
    B(brass,6.87,.117,w-.10,.031,.026);
  }
  for(const s of [-1,1]){
    for(const z of [.98,1.707,2.434,3.161])windowPane(1.497*s,z,.704,s,false);
    for(const x of [-.90,-.30,.30,.90])windowPane(x,2.07+s*1.804,.596,s,true);
    for(const z of [1.42,2.24,3.06])port([1.754*s,4.34,z],[s,0,0]);
    for(const z of [-1.32,-2.39,-3.46])port([1.694*s,3.81,z],[s,0,0]);
    port([s*.68,4.31,4.487],[0,0,1]);
    for(const z of [.98,1.71,2.44,3.17]){
      box(trim,[1.506*s,5.84,z],[.048,.44,.64]);
      box(plank,[1.532*s,5.84,z],[.025,.367,.57]);
    }
    for(const x of [-.91,-.305,.305,.91]){
      box(trim,[x,5.84,2.07+s*1.804],[.555,.434,.038]);
      box(plank,[x,5.84,2.07+s*1.83],[.48,.36,.022]);
    }
    // Raised-panel lower doors, hinges, thumb latches and a ladder.
    box(trim,[1.77*s,4.18,.606],[.13,1.73,.888],.054);
    box(cabin,[1.82*s,4.18,.606],[.084,1.60,.764],.04);
    box(wood,[1.871*s,3.79,.606],[.045,.591,.59],.02);
    port([1.855*s,4.54,.606],[s,0,0]);
    for(const y of [3.62,4.69])box(brass,[1.898*s,y,.263],[.06,.103,.14]);
    pipe(brass,[1.902*s,4.112,.754],[1.902*s,4.112,.937],.039);
    for(const j of [-1,1])pipe(brass,[s*2.27,3.051,-.94+j*.271],[s*1.973,5.58,-.24+j*.271],.039);
    for(let j=0;j<=7;j++)box(plank,[s*(2.262-j*.038),3.25+j*.282,-.878+j*.079],[.178,.063,.634],.014);
    // Lifebelts lashed to the wheelhouse.
    const p=[1.659*s,5.97,2.72];
    ring(scarlet,p,.355,.108,28,[1,0,0],9);
    for(let j=0;j<4;j++){
      const a=(j+.5)*PI/2;
      const b=Array.from({length:5},(_,i)=>[p[0],p[1]+.355*cos(a+.087*(i-2)),p[2]+.355*sin(a+.087*(i-2))]);
      tube(white,b,.113,5,8);
    }
    // Sidelight in a painted copper screen.
    box(trim,[s*1.57,7.70,3.37],[.46,.08,.53],.038);
    post(s>0?green:scarlet,s*1.62,7.74,3.41,.146,.231);
    post(brass,s*1.62,7.97,3.41,.174,.083,12,.08);
    box(side,[s*1.469,7.889,3.37],[.039,.35,.52]);
  }
  // Stanchions, top rail and intermediate life-line.
  for(const s of [-1,1]){
    const points=[[s*1.921,5.43,.27],[s*1.921,5.43,1.47],[s*1.921,5.43,2.65],[s*1.921,5.43,3.77],[s*1.85,5.43,4.228],[s*1.50,5.43,4.478],[s*.761,5.43,4.478],[0,5.43,4.478]];
    for(const [x,y,z] of points)post(cream,x,y,z,.028,.676,8);
    for(const h of [.35,.68])tube(h>.5?brass:cream,points.map(([x,y,z])=>[x,y+h,z]),h>.5?.037:.023,20,6);
  }
  // Boiler casing, sloped lights, and paired bell-mouthed windscoops.
  rect(trim,0,4.41,-3.83,2.385,.197,.989,.13);
  for(const s of [-1,1]){
    box(cabin,[s*.556,4.735,-3.83],[1.185,.12,.974],.052,[0,0,-s*.27]);
    for(const z of [-4.061,-3.599]){
      box(glass,[s*.563,4.793,z],[1.035,.047,.36],.018,[0,0,-s*.27]);
    }
    const X=s*1.07,Z=-2.96,dir=V(s*.7,0,.714).normalize();
    post(trim,X,4.417,Z,.311,.105);
    post(cream,X,4.49,Z,.208,1.08,18);
    post(brass,X,4.614,Z,.228,.078);
    const L=(a,r,u=0)=>Array.from({length:22},(_,i)=>{
      const t=-TAU*i/22,x=r*cos(t),z=r*sin(t),D=.39*(1-cos(a))+u;
      return [X+dir.z*x+dir.x*(D+z*cos(a)),5.55+.39*sin(a)-z*sin(a),Z-dir.x*x+dir.z*(D+z*cos(a))];
    });
    const p=PI/2;
    mesh([L(0,.209),L(.4,.21),L(.81,.219),L(1.22,.256),L(p,.32),L(p,.43,.185),L(p,.43,.237),L(p,.375,.239)],cream);
    mesh([L(p,.375,.239),L(p,.286,.064),L(1.23,.187)],scarlet);
    const B=V(X,5.89,Z).addScaledVector(dir,.277);
    oval(dark,B.toArray(),[.182,.182,.182]);
    ring(brass,V(X,5.94,Z).addScaledVector(dir,.222).toArray(),.419,.028,24,dir.toArray());
  }
  const stackAt=h=>[0,4.41+h,-1.38-.107*h];
  for(const [m,y,h,a,b] of [
    [dark,0,.21,1.12,1.12],[side,.19,.50,1.055,.861],[brass,.642,.125,.90,.90],
    [ochre,.735,2.645,.834,.80],[copper,1.113,.073,.85,.85],[brass,2.68,.071,.845,.845],
    [dark,3.35,1.435,.81,.823],[cream,3.57,.129,.828,.828],[scarlet,3.70,.504,.832,.832],
    [cream,4.204,.123,.835,.835],[dark,4.67,.106,.85,.899]]){
    pipe(m,stackAt(y),stackAt(y+h),a,b,32);
  }
  const soot=paint('Carbon lining',0x100f11,.99,0);
  pipe(soot,stackAt(4.779),stackAt(4.787),.81,.81,32);
  ring(dark,stackAt(4.78),.839,.087,36,[0,1,-.107],9);
  ring(bronze,stackAt(4.65),.835,.024,36,[0,1,-.107]);
  for(const s of [-1,1]){
    const A=[s*.904,5.12,-1.329], B=[s*.904,8.56,-1.699];
    pipe(copper,A,B,.068,.068,12);
    pipe(brass,[s*.904,8.43,-1.68],[s*.904,8.78,-1.72],.112,.112,14);
    pipe(dark,[s*.904,8.76,-1.716],[s*.904,8.87,-1.725],.12,.082);
    for(const y of [5.53,7.13,8.13])pipe(bronze,[s*.74,y,-1.33-(y-5.12)*.107],[s*.976,y,-1.33-(y-5.12)*.107],.052);
    pipe(rig,[s*.59,8.09,-2.31],[s*1.858,3.59,-5.21],.021,.021,7);
    pipe(rig,[s*.59,8.09,-1.234],[s*1.416,7.65,.44],.021,.021,7);
  }
  // Tow drum, forged Samson posts, and rounded stern towing bow.
  for(const s of [-1,1]){
    box(side,[s*.776,3.585,-5.283],[.168,.785,.89],.055);
    pipe(dark,[s*.638,3.93,-5.283],[s*.79,3.93,-5.283],.445,.445,20);
    pipe(brass,[s*.76,3.93,-5.283],[s*.94,3.93,-5.283],.183,.121,12);
  }
  pipe(cord,[-.699,3.93,-5.283],[.699,3.93,-5.283],.306,.306,20);
  for(let j=-6;j<=6;j++)ring(rope,[j*.101,3.93,-5.283],.309,.051,16,[1,0,0],6);
  tube(side,[[-1.58,3.275,-6.647],[-1.447,3.99,-6.647],[0,4.102,-6.647],[1.447,3.99,-6.647],[1.58,3.275,-6.647]],.078,21,8);
  for(const z of [-7.34,6.486]){
    const y=deck(z/half);
    box(side,[0,y+.054,z],[1.48,.18,.56],.058);
    for(const s of [-1,1]){
      post(dark,s*.439,y+.13,z,.158,.523);
      post(brass,s*.439,y+.614,z,.211,.087);
    }
  }
  const capY=deck(5.52/half);
  post(dark,0,capY,5.52,.46,.124,18);
  post(side,0,capY+.108,5.52,.383,.362,18,.236);
  post(brass,0,capY+.47,5.52,.355,.13,18,.39);
  post(dark,0,capY+.591,5.52,.271,.086,18);
  // Raked jack mast with a sewn swallowtail company pennant.
  const mast=y=>[0,y,5.022-.065*(y-3.18)];
  pipe(plank,mast(3.17),mast(9.00),.132,.073,14);
  pipe(cream,mast(8.96),mast(10.02),.077,.056,12);
  for(const h of [3.28,4.22,7.96,8.97,9.87])pipe(brass,mast(h),mast(h+.097),h<5?.16:.109,h<5?.16:.109,12);
  oval(brass,mast(10.05),[.119,.123,.119]);
  pipe(trim,[-1.2,8.68,mast(8.68)[2]],[1.2,8.68,mast(8.68)[2]],.053);
  for(const s of [-1,1]){
    pipe(rig,[s*1.18,8.68,mast(8.68)[2]],mast(9.32),.018,.018,6);
    pipe(rig,mast(8.71),[s*1.674,3.62,5.894],.018,.018,6);
    pipe(cord,[s*1.046,8.68,mast(8.68)[2]],[s*1.53,5.479,4.32],.014,.014,6);
  }
  pipe(rig,mast(8.93),[0,3.952,7.697],.021,.021,7);
  const banner=paint('Crimson bunting',0xcc3926,.78,0),stripe=paint('Natural canvas band',0xffe0ab,.89,0);
  banner.side=stripe.side=THREE.DoubleSide;
  for(let i=0;i<12;i++){
    const col=j=>[0,.5,1].map(v=>{
      const t=j/12,len=1.65*t-(v===.5?.35:0)*t**5;
      return [.13*sin(t*7.4)+len*.14,9.851-.70*v-.21*t+.035*sin(9*t),mast(9.851-.70*v)[2]-len-.042];
    });
    mesh([col(i),col(i+1)],i===2||i===3?stripe:banner,false);
  }
  for(const [mat,data] of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(data.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(data.n,3));
    g.setIndex(data.i);
    const child=new THREE.Mesh(g,mat);child.name=mat.name;group.add(child);
  }
  return group;
}
