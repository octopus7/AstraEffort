import * as THREE from 'three';

export const view=[.39,.4,1];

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

export function createProp() {
  const group=new THREE.Group(), random=sampler(12764);
  group.name='Foxtails on the ballast shoulder';
  const blades=surface(group,'Summer couch grass'),stalks=surface(group,'Straw and joint sheaths');
  const spikes=surface(group,'Ripe foxtail spikelets'),dock=surface(group,'Curled dock leaves');
  const rock=surface(group,'Broken slate and ironstone',.96);

  // A windward margin along X, half-metre depth. No track or ground plane.
  const crowns=[
    [-.54,.024,.47,24],[-.42,-.042,.7,30],[-.284,.065,.49,26],
    [-.19,-.08,1.03,36],[.014,.017,.82,33],[.137,-.074,.6,25],
    [.26,.06,.43,22],[.376,-.013,.76,32],[.515,.038,.37,19]
  ];
  const greens=[0x768a38,0x6e963d,0x57803f,0x417159,0x8a943e,0x639242];
  function blade(p,a,h,b,w,sun,dry=false) {
    const f=ray(a),right=ray(a-PI/2),lean=random(-.05,.025)*h;
    const start=C(dry?0x774924:0x224639),tip=C(dry?0xf2ce80:0xd5cf60);
    const roll=random(-1.1,1.1), drop=random(.12,.37)*h;
    const left=[],other=[];
    for(let i=0;i<=7;i++) {
      const t=i/7;
      const mid=offset(p,f,b*t*(.32+.68*t));
      mid.x+=lean*t*t-.115*h*t**2;
      mid.y+=h*(1.58*t-.58*t*t)-drop*t**4;
      const width=w*(.72+.35*sin(t*PI)-.69*t**2.4);
      const across=right.clone().multiplyScalar(cos(t*roll)).addScaledVector(f,sin(t*roll)*.8);
      across.y=.5*sin(t*roll);
      const center=offset(mid,f,-width*.35); center.y-=width*.32;
      const c=blend(blend(start,sun,t*1.9),tip,(t-.53)*(dry?1.79:1.25));
      left.push([[offset(mid,across,-width),tone(c,.91)],[center,tone(c,1.22)]]);
      other.push([[center,tone(c,.89)],[offset(mid,across,width),tone(c,1.05)]]);
    }
    blades.strip(left);blades.strip(other);
  }
  for(const [x,z,s,n] of crowns) {
    for(let j=0;j<n;j++) {
      const a=j*golden+random(-.3,.3);
      const p=V(x+random(-.038,.038),0,z+random(-.032,.032));
      const outer=j/n;
      const h=s*(.47-outer*.37)*random(.82,1.31);
      const b=(.09+.178*outer)*random(.6,1.1)*s**.65;
      const dry=random()<.13;
      blade(p,a,h,b,random(.005,.011)*s**.35,
        C(dry?0xbf843f:greens[Math.floor(random(0,greens.length))]),dry);
    }
  }

  // Bristles continue the helical ranks of grains, with a gently bowed tip.
  function foxtail(x,z,h,dx,dz,len,r,late) {
    const stem=t=>V(x+dx*(t*.4+t*t*.6)+.04*sin(PI*t),h*t,z+t*dz);
    const nodes=Array.from({length:9},(_,i)=>stem(i/8));
    const oat=C(late?0xd5943a:0xa6a23e), straw=C(late?0xffdc80:0xe4d36c);
    tube(stalks,nodes,t=>.0046-.0017*t,t=>blend(C(0x466233),oat,t));
    for(const t of [.38,.67]) {
      tube(stalks,[stem(t-.009),stem(t),stem(t+.014)],k=>.0054+.0007*sin(k*PI),k=>blend(C(0x83522b),straw,k));
      blade(stem(t),random(0,tau),random(.125,.198),random(.105,.179),.007,C(0x99a346));
    }
    const dir=stem(1).sub(stem(.97)).normalize();
    const axis=t=>offset(stem(1),dir,len*t).add(V(-.25*t*t*len,-(t**3)*.1*len,.08*t*t*len));
    const spine=Array.from({length:8},(_,i)=>axis(i/7));
    tube(spikes,spine,t=>r*(.32+.35*sin(t*PI)-.235*t),t=>blend(C(0x9b6127),straw,t),7);
    const phase=random(0,tau);
    for(let k=0;k<46;k++){
      const t=k/46,a=phase+golden*k;
      const d=axis(t+.01).sub(axis(t)).normalize();
      const [ex,ez]=axes(d);
      const u=ex.multiplyScalar(cos(a)).addScaledVector(ez,sin(a));
      const v=V().crossVectors(d,u);
      const radius=r*(.51+.47*sin(t*PI)**.58-.25*t);
      const root=offset(axis(t),u,radius*.22);
      const heart=offset(axis(t+.075),u,radius*.88);
      const end=offset(axis(t+.154),u,radius*1.06);
      const edged=offset(heart,u,radius*.27),l=offset(heart,v,-.44*radius),b=offset(heart,v,.44*radius);
      const c=tone(blend(oat,straw,random(.07,.86)),random(.8,1.11));
      spikes.face(root,l,edged,tone(c,.68),c);
      spikes.face(root,edged,b,tone(c,.82),c);
      spikes.face(l,end,edged,tone(c,1.05),tone(c,1.2));
      spikes.face(edged,end,b,c,tone(c,.85));
      const awn=offset(axis(t+random(.186,.285)),u,radius*random(1.39,1.86));
      spikes.face(offset(edged,v,-.00155),offset(edged,v,.00155),awn,c,straw);
    }
  }

  for (const spec of [
    [-.43,-.04,.4,-.105,.045,.13,.024,true],
    [-.2,-.08,.573,-.132,-.055,.155,.025,false],
    [-.178,-.064,.678,-.005,.01,.169,.028,true],
    [-.143,-.073,.511,.085,.041,.154,.024,true],
    [.026,.04,.416,-.207,.166,.115,.022,false],
    [.015,.015,.535,.124,-.045,.143,.023,false],
    [.381,-.01,.447,-.045,.009,.153,.025,true],
    [.372,.019,.375,.105,-.065,.114,.019,true]
  ]) foxtail(...spec);

  // Broad, chestnut-edged dock rosettes break up the finer grass rhythm.
  function rosette(x,z,size) {
    for(let j=0;j<10;j++) {
      const a=golden*j+x*10,f=ray(a),v=ray(a-PI/2),end=j/10;
      const b=random(.146,.212)*size*(1-end*.47),h=(.074+end*.174)*size;
      const red=j%6===0,p=V(x,0,z),w=random(.025,.043)*size;
      const left=[],right=[];
      for(let i=0;i<=12;i++) {
        const t=i/12,mid=offset(p,f,b*t);
        mid.y=h*(t+.35*sin(PI*t))-.04*size*t**3;
        const span=w*(.047+sin(PI*t)**.74*(.94+.092*sin(t*PI*7+j)));
        const c=blend(C(0x2a4331),C(red?0xb05b33:0x498557),t*1.5);
        const rim=blend(c,C(red?0xe4a445:0xbeda64),.12+.42*t*t);
        const vein=blend(C(0x9e4431),C(0xbfa944),t);
        for(const side of [-1,1]) {
          const q=offset(mid,v,side*span); q.y+=span*(.14+.21*sin(PI*5*t+side));
          const rib=offset(mid,v,span*side*.11);rib.y-=span*.035;
          const row=[[mid,vein],[rib,c],[q,rim]];
          (side<0?left:right).push(side<0?row.reverse():row);
        }
      }
      dock.strip(left);dock.strip(right);
    }
  }
  rosette(-.341,.112,.85);rosette(.114,.128,1.04);rosette(.477,-.071,.72);rosette(-.087,-.16,.92);

  // Chipped aggregate caught between crowns.
  for(let i=0;i<116;i++){
    const x=random(-.636,.635),z=(i%2?1:-1)*random(.046,.162);
    const r=i<36?random(.013,.049):random(.009,.029),h=r*random(.54,1.25),a=random(0,tau);
    const c=C([0x596065,0x857468,0x4e5657,0x7e817c,0x955b3c][i%5]);
    const foot=[],ridge=[],cap=V(x+.24*r,h,z-.07*r);
    for(let j=0;j<6;j++) {
      const f=ray(a+tau*j/6),w=r*random(.83,1.34);
      foot.push(V(x+f.x*w,0,z+f.z*w*.72));
      ridge.push(V(x+f.x*w*.8,h*random(.28,.89),z+f.z*w*.57));
    }
    for(let j=0;j<6;j++) {
      const k=(j+1)%6,t=tone(c,random(.65,1.02));
      rock.face(foot[j],ridge[j],foot[k],tone(t,.68),t);
      rock.face(foot[k],ridge[j],ridge[k],t);
      rock.face(ridge[j],cap,ridge[k],tone(c,random(.94,1.27)));
    }
  }
  for(let i=0;i<19;i++){
    const x=(i-9)*.062,z=(i%2?1:-1)*random(.064,.124);
    for(let j=0;j<11;j++){
      const dry=random()<.18;
      blade(V(x+random(-.028,.028),0,z+random(-.024,.024)),j*golden,
        random(.051,.143),random(.037,.15),random(.004,.007),
        C(dry?0xc88748:greens[i%greens.length]),dry);
    }
  }
  for(const m of [rock,blades,dock,stalks,spikes])m.finish();
  return group;
}
