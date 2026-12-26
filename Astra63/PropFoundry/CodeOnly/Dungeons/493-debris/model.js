import * as THREE from 'three';

// 산산이 깨진 석상 — pieces of a monumental limestone figure, as found.
// A reclining carved head, sheared drapery and shoulder, a broken stone hand.
export const view=[.26,.72,1];
export function createProp(){
  const root=new THREE.Group();root.name='산산이 깨진 석상';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=c=>new THREE.Color(c);
  const {sin,cos,PI,exp,sqrt,pow,abs,min,max,acos}=Math,T=PI*2;
  let seed=503103;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const rand=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(a.length*rnd())];
  const clamp=t=>min(1,max(t,0)), G=x=>exp(-x*x), gain=(c,k)=>c.clone().multiplyScalar(k);
  const stone=C('#a19c89'), freshlyCut=C('#c0ae8e'), hair=C('#838172'), cloth=C('#93917f');
  const shade=C('#5b574a'), deep=C('#454339');
  const surfaces=[];
  function newStone(name,roughness){
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness});mat.name=name;
    const q={mat,points:[],colours:[],uv:[],indices:[],seams:[]};
    surfaces.push(q);return q;
  }
  const carving=newStone('Patinated limestone with worn satin high points',.79);
  const broken=newStone('Rough fractures and chalky exposed stone',.95);
  const fissure=newStone('Deep recessed chisel lines and mineral staining',.94);
  function vertex(q,p,c,u=p.x+.54*p.y,v=p.z-.41*p.y){
    const n=q.points.length;
    q.points.push(p);q.colours.push(c);q.uv.push(u,v);return n;
  }
  function tri(q,a,b,c){q.indices.push(a,b,c)}
  function face(q,a,b,c,x,y=x,z=x){
    tri(q,vertex(q,a.clone(),x),vertex(q,b.clone(),y),vertex(q,c.clone(),z));
  }
  function lattice(q,m,n,f,flip=false){
    const grid=[];
    for(let j=0;j<=n;j++){
      const row=[];
      for(let i=0;i<=m;i++){
        const [p,c]=f(i/m,j/n,i,j);
        row.push(vertex(q,p,c,i/m,j/n));
        if(i&&j){
          const prev=grid[j-1],a=prev[i-1],b=prev[i],c=row[i],d=row[i-1];
          if(flip){tri(q,a,c,b);tri(q,a,d,c)}
          else {tri(q,a,b,c);tri(q,a,c,d)}
        }
      }
      if(q.points[row[0]].distanceToSquared(q.points[row.at(-1)])<1e-9)q.seams.push([row[0],row.at(-1)]);
      grid.push(row);
    }
    return grid;
  }
  // Each sculpted section is broken off independently and settles on its
  // lowest point. This keeps the damaged sculpture usable on a level floor.
  let start=surfaces.map(()=>0);
  function settle(x,z,s,rx,ry,rz){
    const rotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ'));
    let floor=Infinity;
    for(let k=0;k<surfaces.length;k++){
      const q=surfaces[k];
      for(let i=start[k];i<q.points.length;i++){
        const p=q.points[i];p.multiplyScalar(s).applyQuaternion(rotation);floor=min(floor,p.y);
      }
    }
    for(let k=0;k<surfaces.length;k++){
      const q=surfaces[k];
      for(let i=start[k];i<q.points.length;i++){
        const p=q.points[i];p.x+=x;p.z+=z;p.y-=floor;
        const c=q.colours[i];
        let light=1-.47*exp(-p.y*5)+.046*sin(24*p.x+5*p.z)*sin(29*p.y+p.z*9);
        const oxide=G((p.y-.086)/.181)*(.26+.19*sin(p.z*12+p.x*7))
          +.16*G((p.y-.77-.095*sin(p.z*9))/ .102)*G((p.x-.891)/.26);
        q.colours[i]=gain(c,light).lerp(C('#666744'),oxide);
      }
    }
    start=surfaces.map(q=>q.points.length);
  }
  function interpolate(table,y,k){
    let i=0;while(i<table.length-2&&table[i+1][0]<y)i++;
    const a=table[i],b=table[i+1],t=clamp((y-a[0])/(b[0]-a[0]));
    return a[k]+t*(b[k]-a[k]);
  }
  // Rounded ribbons, with a shallow shadow down the flanks of the carving.
  function relief(path,normal,width,height,col,steps=13,sides=8){
    lattice(carving,sides,steps,(u,v)=>{
      const p=path(v),dir=path(clamp(v+.002)).sub(path(clamp(v-.002))).normalize();
      const sideways=dir.clone().cross(normal(p,v)).normalize();
      const out=sideways.clone().cross(dir).normalize();
      const a=u*T;
      p.addScaledVector(sideways,width(v)*cos(a)).addScaledVector(out,height(v)*sin(a));
      return [p,gain(col,.87+.145*sin(a))];
    },true);
  }
  function fracture(points,toFace,w=.01){
    let A,B;
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],p=points[max(i-1,0)],q=points[min(i+1,points.length-1)];
      const d=V(q[0]-p[0],q[1]-p[1],0).normalize();
      const scale=w*(.04+.98*pow(sin(PI*i/(points.length+.01)),.57))*rand(.64,1.24);
      const a=toFace(x-d.y*scale,y+d.x*scale),b=toFace(x+d.y*scale,y-d.x*scale);
      if(i){
        face(fissure,A,B,b,deep);face(fissure,A,b,a,deep);
        face(fissure,A,b,B,deep);face(fissure,A,a,b,deep);
      }
      A=a;B=b;
    }
  }
  // Facial planes. Variable nose cross section, inset orbits, cheekbones,
  // filtrum and chin are all continuous with the face.
  const outline=[
    [-.389,.027,.067,.079],[-.374,.102,.129,.059],[-.341,.166,.187,.017],
    [-.28,.228,.227,.002],[-.22,.266,.256,-.004],[-.147,.298,.273,-.003],
    [-.056,.317,.299,-.003],[.023,.323,.304,-.004],[.099,.336,.317,-.005],
    [.179,.34,.322,-.009],[.253,.328,.311,-.022],[.333,.297,.277,-.024],
    [.399,.214,.214,-.024],[.465,.034,.044,-.023]
  ];
  const nose=[
    [-.15,0,.034],[-.137,.023,.034],[-.126,.078,.053],[-.108,.131,.051],
    [-.081,.128,.047],[-.046,.101,.044],[.017,.062,.041],[.087,.023,.05],[.141,0,.061]
  ];
  function detail(x,y){
    const a=abs(x);
    const socket=G((a-.141)/.108)*G((y-.027)/.064);
    const brow=G((a-.152)/.116)*G((y-.086-.02*sin((a-.037)*14))/.032);
    const cheek=G((a-.169)/.112)*G((y+.082)/.066);
    const ala=G((a-.056)/.028)*G((y+.113)/.024);
    const d=interpolate(nose,y,1)*G(x/interpolate(nose,y,2));
    const muzzle=.028*G(x/.121)*G((y+.206)/.056);
    const chin=.034*G(x/.134)*G((y+.311)/.045);
    return [.018*brow-.039*socket+.027*cheek+.045*ala+d+muzzle+chin
      +.008*G((a-.026)/.012)*G((y+.158)/.037),
      1-.175*socket+.046*cheek+.046*brow-.143*G((y+.137)/.018)*G(x/.093)];
  }
  function faceAt(x,y,lift=0){
    const rx=interpolate(outline,y,1),rz=interpolate(outline,y,2),z=interpolate(outline,y,3);
    const a=sqrt(max(.001,1-(x/rx)**2));
    return V(x,y,z+rz*a+detail(x,y)[0]*a+lift);
  }
  const levels=[-.389,-.38,-.366,-.345,-.33,-.31,-.289,-.265,-.247,-.23,-.217,
    -.206,-.191,-.18,-.169,-.153,-.144,-.136,-.128,-.121,-.11,-.095,-.079,
    -.064,-.05,-.034,-.02,-.005,.012,.027,.044,.06,.077,.095,.114,.138,
    .161,.188,.215,.251,.294,.338,.383,.422,.465];
  const head=lattice(carving,78,levels.length-1,(u,v,i,j)=>{
    const a=(u-.5)*2;
    const t=Math.sign(a)*(abs(a)<.76?abs(a)*1.74:1.3224+(abs(a)-.76)*(PI-1.3224)/.24);
    const y=levels[j],x=sin(t)*interpolate(outline,y,1),z=interpolate(outline,y,2)*cos(t)+interpolate(outline,y,3);
    const [relief,shade]=detail(x,y),fade=max(0,cos(t));
    return [V(x,y,z+relief*fade),gain(stone,(1+(shade-1)*fade)*(.94+.069*fade-.18*G((y+.385)/.038)))];
  });
  const chin=vertex(carving,V(0,-.395,.079),gain(stone,.7));
  for(let i=0;i<78;i++)tri(carving,chin,head[0][i+1],head[0][i]);
  const normal=()=>V(0,0,1);
  const end=v=>.029+.97*pow(max(0,sin(PI*v)),.59);
  for(const sign of [-1,1]){
    // A closed eye is defined by an upper plane and a deep tapered groove.
    const eye=(u,dy=0,h=0)=>{
      const x=sign*(.054+.19*u),y=.006-.014*sin(PI*u)+.012*u+dy;
      return faceAt(x,y,h);
    };
    lattice(carving,21,5,(u,v)=>{
      const p=eye(u,.0506*v*end(u),(.017+.01*sin(v*PI)-.017*v)*end(u)+.0002);
      return [p,gain(stone,.847+.103*sin(v*PI))];
    },sign<0);
    lattice(fissure,21,2,(u,v)=>{
      const p=eye(u,(v-1)*.0121*end(u),(.017+.003*v)*end(u)+.0012);
      return [p,gain(shade,.73+.32*v)];
    },sign<0);
    relief(u=>eye(u,-.0094*end(u),.006*end(u)),normal,
      u=>.0087*end(u),u=>.009*end(u),gain(stone,.88),20,6);
    relief(u=>faceAt(sign*(.055+.207*u),.082+.032*sin(PI*u)-.017*u,-.002),
      normal,u=>.019*end(u),u=>.016*end(u),gain(stone,.86),19,7);
    relief(u=>faceAt(sign*(.026+.044*u),-.129+.011*sin(PI*u),.0007),
      normal,u=>.0047*end(u),u=>.0034*end(u),shade,10,5);
    // Partly covered ear.
    relief(u=>V(sign*.324,-.058+.081*cos(T*u),-.007+.044*sin(T*u)),
      ()=>V(sign,0,0),()=>.023,()=>.029,gain(stone,.86),16,6);
  }
  function lip(u,dy,dz){
    const x=(u-.5)*.214,y=-.207-.0036*cos(4*PI*u)+.0027*cos(2*PI*u);
    return faceAt(x,y+dy,dz);
  }
  for(let s of [-1,1]){
    lattice(carving,24,6,(u,v)=>{
      const width=(s===1?.027-.007*G((u-.5)/.086):.031);
      const h=end(u)*(.017*(1-v)+.011*sin(PI*v));
      return [lip(u,s*(.003+v*width)*end(u),h+.0006),gain(stone,s>0?.874:.966)];
    },s<0);
  }
  lattice(fissure,24,1,(u,v)=>[lip(u,(v-.5)*.008*end(u),.017*end(u)+.0008),shade]);
  // Carved locks sweep back from the part. The ridged crown has a chipped
  // hairline, a dark recess at its root and wide smooth chisel channels.
  function crown(t,f){
    const edge=.014+.25*cos(t)-.038*G(t/.235)+.023*sin(4*t+.62);
    const phi=(1-f)*acos((edge-.055)/.492);
    const bands=(abs(t)+.51*sin(f*PI)+f*.4)*12;
    const ridge=.013*cos(bands)+.005*cos(bands*2)+.0045*sin(t*7+f*9);
    const k=ridge*(1-f);
    return V((.397+k)*sin(t)*sin(phi),.055+(.492+k)*cos(phi),(.437+k)*cos(t)*sin(phi)-.043);
  }
  lattice(carving,76,14,(u,v)=>{
    const t=(u-.5)*T,f=.995*v;
    return [crown(t,f),gain(hair,.89+.095*cos((abs(t)+.51*sin(f*PI)+f*.4)*12)-.1*G(v/.12))];
  });
  lattice(carving,76,2,(u,v)=>{
    const p=crown((u-.5)*T,0);
    return [p.multiplyScalar(.72+.28*v),gain(hair,.54+.34*v)];
  });
  const radial=p=>V(p.x,p.y-.05,p.z+.04).normalize();
  for(const sign of [-1,1]){
    for(let j=0;j<5;j++){
      const path=v=>{
        const t=sign*(.016+v*(2.37+.105*j));
        const f=.026+.184*j*(1-.86*v)+.115*sin(PI*v)+.041*sin(3*PI*v+.33*j);
        let p=crown(t,f);
        return p.addScaledVector(radial(p),.006+.009*sin(T*v));
      };
      relief(path,radial,u=>(.012+.051*end(u))*(1-.25*u),u=>.009+.033*end(u),
        gain(hair,1+rand(-.04,.084)),19,8);
      const groove=u=>{
        const p=path(u);return p.addScaledVector(radial(p),.0105+.034*end(u));
      };
      relief(groove,radial,u=>.0049*end(u),u=>.0032*end(u),gain(hair,.69),19,4);
    }
  }
  const crackFace=(x,y)=>faceAt(x,y,.0037);
  fracture([[.091,.254],[.089,.185],[.107,.168],[.091,.13],[.123,.089],[.118,.055]],crackFace,.0058);
  fracture([[.097,.144],[.14,.158],[.168,.135],[.201,.144],[.239,.119]],crackFace,.0035);
  fracture([[-.265,-.113],[-.208,-.137],[-.191,-.163],[-.162,-.168],[-.139,-.234],[-.103,-.278],[-.11,-.315],[-.095,-.36]],crackFace,.0078);
  fracture([[-.148,-.212],[-.192,-.219],[-.199,-.235],[-.226,-.263]],crackFace,.003);
  // Ragged open end of the neck.
  const throat=lattice(carving,34,5,(u,v)=>{
    const t=T*u,r=.192+.027*v+.013*cos(t*4);
    const y=-.505+.045*cos(t*3)+.022*sin(t*7);
    return [V(r*sin(t),y*(1-v)-.187*v,r*cos(t)-.053),gain(stone,.69+.105*cos(t)+.21*v)];
  });
  function cap(q,ids,center,up){
    for(let i=0;i<ids.length-1;i++){
      const a=q.points[ids[i]],b=q.points[ids[i+1]];
      face(broken,center,up?a:b,up?b:a,gain(freshlyCut,.76),gain(freshlyCut,rand(.81,1.07)),gain(freshlyCut,.9));
    }
  }
  cap(carving,throat[0],V(0,-.492,-.05),false);
  settle(-.652,.144,1.28,-.54,.18,1.1);
  // A sheared shoulder and fluted, gathered mantle. The folds are cut in
  // one volume, and terminate at the lower irregular break.
  function toga(t,v){
    const lower=.046+.13*sin(t+.3)+.084*cos(4*t)+.032*sin(9*t)+.013*sin(13*t-.7);
    const upper=.732-.089*cos(t)+.106*sin(t+.88)-.12*G((sin(t)+.91)/.25);
    let y=lower*(1-v)+upper*v;
    const k=1-.199*G((v-.002)/.42)-.128*pow(v,10);
    let fold=(v+.331*cos(t-.31)+.158*cos(2*t-.7)+.012*sin(3*t))*4.86;
    const section=sin(fold*PI);
    const pleat=(.048*section-.012*cos(fold*2*PI))*(1-.77*pow(v,5));
    const w=.71*k+pleat;
    return [V(w*sin(t),y,(.354*k+pleat)*cos(t)),gain(cloth,.92+.135*section-.08*G(v/.084))];
  }
  const mantle=lattice(carving,76,27,(u,v)=>toga(u*T,v));
  cap(carving,mantle[0],V(0,.015,0),false);
  const shoulder=lattice(carving,76,6,(u,v)=>{
    const t=T*u;
    const p=toga(t,1)[0],b=V(.226*sin(t),.841+.017*cos(2*t),.21*cos(t)-.044);
    p.lerp(b,v);p.y+=.085*sin(v*PI);
    return [p,gain(stone,.92+.04*cos(t*2))];
  },false);
  const stump=lattice(carving,76,4,(u,v)=>{
    const t=T*u;
    const p=V(.226*sin(t),.841+.017*cos(2*t),.21*cos(t)-.044);
    const y=.956+.051*sin(3*t)+.035*cos(6*t)+.013*sin(11*t);
    const b=V(.198*sin(t),y,.174*cos(t)-.048);
    return [p.lerp(b,v),gain(stone,.88+.12*v)];
  });
  cap(carving,stump.at(-1),V(0,.926,-.05),true);
  function cloakEdge(t,v){
    const p=toga(t,v)[0];
    return p.addScaledVector(V(sin(t),0,cos(t)),.014);
  }
  fracture([[-.47,.99],[-.42,.89],[-.44,.85],[-.34,.81],[-.37,.7],[-.285,.62],[-.29,.56],[-.18,.52],[-.193,.438]],cloakEdge,.012);
  fracture([[-.33,.704],[-.22,.68],[-.11,.726],[-.097,.76],[.002,.82]],cloakEdge,.0067);
  for(const [v0,scale,tint] of [[.921,.044,cloth],[.828,.022,hair]]){
    const edgePath=u=>toga((u-.5)*T,v0-.029*cos((u-.5)*T))[0];
    relief(edgePath,(p,u)=>V(sin((u-.5)*T),0,cos((u-.5)*T)),()=>scale,()=>scale*.774,tint,66,7);
  }
  settle(.431,-.34,1.09,-.17,.029,-.4);
  // Broken-off right hand. Thumb and the two outside fingers have split
  // away. Elliptical cross sections taper from the wrist to each joint.
  function handPart(profile,rough=0){
    const tube=lattice(carving,14,profile.length-1,(u,v,i,j)=>{
      const t=T*u,[x,y,z,h,w]=profile[j];
      let r=1-.036*cos(4*t+.12);
      return [V(x+(j===0?rough*(sin(t*4)+.42*cos(5*t)):0),
        y+h*r*cos(t),z+w*r*sin(t)),gain(stone,.875+.118*cos(t)-.06*G(v/.12))];
    },true);
    const center=d=>V(d[0],d[1],d[2]);
    cap(carving,tube[0],center(profile[0]),true);
    cap(carving,tube.at(-1),center(profile.at(-1)),false);
  }
  handPart([[.456,.094,-.027,.17,.164],[.35,.086,-.027,.154,.151],[.226,.057,-.008,.126,.141],[.133,.048,0,.122,.155],[.051,.044,0,.117,.182],[-.059,.037,.001,.116,.189],[-.127,.021,.002,.101,.184],[-.16,.013,.006,.066,.166]],.032);
  for(let j=0;j<4;j++){
    const z=(j-1.5)*.092,w=[.039,.044,.049,.046][j], length=[.13,.29,.325,.248][j];
    let p=[[-.099,.02,z,.06,w*1.11],[-.175,.017,z,.061,w*1.018],
      [-.218,-.003,z*1.03,.053,w*.941]];
    if(j)p.push([-.27,-.019,z*1.09,.051,w],[-.318,-.047,z*1.12,.044,w*.907]);
    if(j>0&&j<3)p.push([-.079-length,-.065,z*1.15,.043,w*.882],
      [-.119-length,-.067,z*1.16,.029,w*.747],[-.13-length,-.065,z*1.158,.014,w*.482]);
    handPart(p);
  }
  handPart([[.166,.013,.081,.065,.059],[.104,.006,.147,.079,.074],
    [.043,-.009,.194,.064,.071],[-.006,-.032,.233,.064,.057],
    [-.071,-.051,.261,.054,.052],[-.124,-.056,.265,.048,.048],
    [-.153,-.051,.267,.026,.033]]);
  settle(.756,.591,1.08,.1,.26,.16);
  // Faceted chips and rough masses broken from the same aggregate.
  function shard(x,z,r,h,base){
    const n=Math.floor(rand(4,8)),angle=rand(0,T);
    const shape=[];
    for(let i=0;i<n;i++){
      const t=angle+T*(i+rand(-.16,.16))/n;
      shape.push([r*rand(.84,1.14)*sin(t),r*rand(.6,.95)*cos(t),rand(.6,1.15)]);
    }
    let last;
    for(const [f,v] of [[.92,0],[1,.28],[.825,.83],[.656,1]]){
      const ring=shape.map(([dx,dz,s])=>V(x+dx*f+r*.17*v,v*h*s,z+dz*f));
      for(let i=0;i<n;i++){
        const k=(i+1)%n,c=gain(base,rand(.86,1.08));
        if(last){
          const a=gain(c,.51+.37*v),b=gain(c,.66+.38*v);
          face(broken,last[i],last[k],ring[k],a,a,b);face(broken,last[i],ring[k],ring[i],a,b,b);
        }else face(broken,V(x,0,z),ring[k],ring[i],gain(base,.48));
        if(v===1)face(broken,ring[i],ring[k],V(x+r*.17,h*.946,z),gain(base,1.065),c,base);
      }
      last=ring;
    }
  }
  for(const [x,z,r,h] of [[-.18,-.707,.389,.321],[-1.241,-.234,.286,.278],
    [-1.189,.59,.142,.137],[-.61,.775,.185,.093],[-.196,.509,.227,.151],
    [.121,.645,.181,.176],[.148,.274,.289,.231],[1.14,.093,.212,.239],
    [.95,-.936,.238,.196],[1.321,.163,.156,.091],[-.842,-.456,.216,.186]]){
    shard(x,z,r,h,pick([stone,cloth,hair]));
    for(let j=0;j<6;j++){
      const t=rand(0,T),d=r*rand(.86,1.67),rad=r*rand(.082,.343);
      shard(x+d*cos(t),z+d*sin(t),rad,rad*rand(.47,1.08),pick([stone,freshlyCut,cloth,hair]));
    }
  }
  shard(.446,.003,.323,.444,hair);
  shard(.724,.116,.207,.259,stone);
  shard(-.131,.132,.223,.21,cloth);
  shard(-.424,-.314,.264,.302,cloth);
  for(const q of surfaces){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(q.points.flatMap(p=>p.toArray()),3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(q.colours.flatMap(c=>c.toArray()),3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(q.uv,2));
    geo.setIndex(q.indices);
    geo.computeVertexNormals();
    const ns=geo.getAttribute('normal');
    for(const [a,b] of q.seams){
      const n=V().fromBufferAttribute(ns,a).add(V().fromBufferAttribute(ns,b)).normalize();
      for(const id of [a,b])ns.setXYZ(id,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(geo,q.mat);mesh.name=q.mat.name;root.add(mesh);
  }
  const center=new THREE.Box3().setFromObject(root).getCenter(V());
  for(const m of root.children)m.geometry.translate(-center.x,0,-center.z);
  return root;
}
