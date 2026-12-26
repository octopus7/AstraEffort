import * as THREE from 'three';

// 매화나무 — an old garden plum in its first flush, before leaf-out.
// The centre of the root flare is the origin. Dimensions in metres.
export const view=[.366,.208,1];
const V=(...p)=>new THREE.Vector3(...p);
const TAU=Math.PI*2,{sin,cos}=Math;
const Y=V(0,1,0);
const tint=(h,l=1)=>new THREE.Color(h).multiplyScalar(l);
function basis(t){
  const x=V().crossVectors(t,Math.abs(t.y)>.94?V(0,0,1):Y).normalize();
  return [x,x.clone().cross(t).normalize()];
}
function radial(x,z,a){
  return x.clone().multiplyScalar(sin(a)).addScaledVector(z,cos(a));
}

export function createProp(){
  const tree=new THREE.Group();tree.name='매화나무';
  let seed=571;
  const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const all=[];
  function layer(name,two=false){
    const m={name,two,p:[],c:[],wind:[],uv:[],i:[]};
    all.push(m);return m;
  }
  const bark=layer('Purple umber and lichen on old ume bark');
  const petals=layer('Blush petals with carmine eyes',true);
  const flowers=layer('Anthers and swelling red buds',true);
  const leaf=layer('Bronze green budbreak',true);
  function point(m,p,c,w,u,v){
    const k=m.wind.length;
    m.p.push(p.x,p.y,p.z);m.c.push(c.r,c.g,c.b);
    m.wind.push(Math.min(1,w/.93));m.uv.push(u,v);
    return k;
  }
  function quad(m,a,b,c,d){m.i.push(a,b,c,b,d,c);}

  // Fluted sections follow the branch without twisting at the bends.
  // The stored centre lines also serve as exact graft sites for the shoots.
  function branch(nodes,n,base,tip,old=false){
    let x;
    const start=bark.wind.length;
    const rows=nodes.map(([a,b,c,r],i)=>{
      const v=i/(nodes.length-1);
      return {p:V(a,b,c),r,w:base+(tip-base)*v};
    });
    const angle=rnd()*TAU;
    for(let j=0;j<rows.length;j++){
      const {p,r,w}=rows[j],v=j/(rows.length-1);
      const t=rows[Math.min(j+1,rows.length-1)].p.clone().sub(rows[Math.max(0,j-1)].p).normalize();
      if(!x)x=basis(t)[0];
      const z=x.clone().cross(t).normalize();x=t.clone().cross(z);
      const pale=old?0x896047:0x9d4b3a,shade=old?0x392b34:0x5c2731;
      for(let i=0;i<n;i++){
        const a=i*TAU/n,dir=radial(x,z,a);
        const k=.48+.33*cos(a*5+angle+v*3)+.19*sin(a*9-v);
        const size=r*(old?.88+.21*k+.035*rnd():.95+.096*rnd());
        const q=p.clone().addScaledVector(dir,size);
        if(base===0&&j===0)q.y=0;
        const c=tint(shade).lerp(tint(pale),.15+.62*k+.13*v);
        const stain=.44+.33*cos(q.x*12-q.y*4)+.26*sin(q.y*16+q.z*8)+dir.y*.45;
        if(old&&stain>.52)c.lerp(tint(0x78934e),Math.min(.88,(stain-.52)*1.38));
        c.multiplyScalar((old?.69+.44*k:1)*(.83+.21*dir.y+.14*dir.z)*(.78+v*.22));
        const id=point(bark,q,c,w,i/n,v);
        if(j){
          const next=start+j*n+(i+1)%n;
          quad(bark,id-n,next-n,id,next);
        }
      }
    }
    const end=bark.wind.length-n;
    for(let j=1;j<n-1;j++){
      bark.i.push(start,start+j+1,start+j,end,end+j,end+j+1);
    }
    if(old&&rows.length>=4){
      // Broken raised bark ridges run obliquely up the old stem.
      const sample=(row,k)=>{
        const id=3*(start+row*n+(k+n)%n);
        return V(bark.p[id],bark.p[id+1],bark.p[id+2]);
      };
      for(let k=0;k<n;k++){
        const first=k%3,last=Math.min(rows.length-1,first+(base===0?8+k%6:3));
        const ridge=tint(k%4===0?0x697542:k%2?0x674734:0x442d2c);
        let prev;
        for(let j=first;j<=last;j++){
          const f=Math.sin(Math.PI*(j-first)/(last-first));
          const peak=sample(j,k),r=rows[j],w=f*(.275+.118*cos(j*1.42+k*5))+.023;
          const ground=new THREE.Color().fromArray(bark.c,3*(start+j*n+k));
          const streak=ground.clone().lerp(ridge,.32+.25*cos(k*9.1+j*1.6));
          const p=peak.clone().lerp(sample(j,k-1),w);
          const q=peak.clone().lerp(sample(j,k+1),w*.74);
          const lift=peak.clone().sub(r.p).multiplyScalar(.077*f);
          if(!j)lift.y=0;
          const a=point(bark,p,ground.clone().multiplyScalar(.8),r.w,0,j/last);
          point(bark,peak.add(lift),streak.clone().multiplyScalar(1.19+.23*cos(k*2+j)),r.w,.56,j/last);
          point(bark,q,ground.clone().multiplyScalar(.72),r.w,1,j/last);
          if(prev!==undefined){
            quad(bark,prev,prev+1,a,a+1);
            quad(bark,prev+1,prev+2,a+1,a+2);
          }
          prev=a;
        }
      }
    }
    return rows;
  }

  // A five-lobed, round-ended flower borne directly on a short spur.
  function bloom(start,axis,size,wind,variety,angle){
    const [x,z]=basis(axis);
    const h=start.clone().addScaledVector(axis,.095*size),twist=rnd()*TAU;
    const ivory=variety>.79;
    const core=ivory?0xf67a7a:0xbc1648;
    const edge=ivory?0xfff4e1:variety<.27?0xf96488:0xffb0c0;
    const light=.87+.19*rnd()+.09*axis.y;
    const base=point(flowers,start,tint(0x8c233d),wind,.5,.5);
    for(let j=0;j<4;j++){
      const a=twist+j*TAU*.25;
      const p=h.clone().addScaledVector(radial(x,z,a),size*.375).addScaledVector(axis,size*.08);
      point(flowers,p,tint(0xc44357),wind+.02,.5+.5*sin(a),.5+.5*cos(a));
      flowers.i.push(base,base+1+j,base+1+(j+1)%4);
    }
    const throat=point(petals,h,tint(core,.68),wind,.5,.5);
    for(let j=0;j<5;j++){
      const a=twist+j*TAU/5,r=size*(.91+.15*rnd());
      const tilt=.17+.31*rnd();
      let prev;
      for(let i=0;i<=4;i++){
        const delta=(i-2)*.318,t=Math.abs(delta)/.636;
        const rad=r*(1-.26*t*t);
        const p=h.clone().addScaledVector(radial(x,z,a+delta),rad)
          .addScaledVector(axis,r*(tilt+.15*t*t+.06*sin(j*2.4)));
        const c=tint(edge,light*(1.18-.41*t*t));
        const id=point(petals,p,c,wind+.12,.5+.5*sin(a+delta),.5+.5*cos(a+delta));
        if(i)petals.i.push(throat,prev,id);
        prev=id;
      }
    }
    // A little raised, saffron-coloured crown catches the light.
    const cap=h.clone().addScaledVector(axis,size*.37);
    const centre=point(flowers,cap,tint(0xffb422),wind+.08,.5,.5);
    for(let i=0;i<6;i++){
      const a=angle+i*TAU/6;
      const p=h.clone().addScaledVector(radial(x,z,a),size*.3).addScaledVector(axis,size*(i%2?.135:.27));
      point(flowers,p,tint(i%2?0xe66528:0xffed79),wind+.06,.5+.5*sin(a),.5+.5*cos(a));
      flowers.i.push(centre,centre+1+i,centre+1+(i+1)%6);
    }
    if(size>.05){
      for(let j=0;j<4;j++){
        const a=twist+j*TAU/4,dir=radial(x,z,a);
        const tip=h.clone().addScaledVector(dir,size*.39).addScaledVector(axis,size*(.43+.14*rnd()));
        const b=point(flowers,h,tint(0xff8921),wind,0,.5);
        for(const s of [-1,1]){
          point(flowers,tip.clone().addScaledVector(radial(x,z,a+Math.PI*.5),size*s*.075),tint(0xffe46c),wind+.13,1,(s+1)*.5);
        }
        flowers.i.push(b,b+1,b+2);
      }
    }
  }
  function bud(p,d,r,w){
    const [x,z]=basis(d);
    const root=point(flowers,p,tint(0x771e32),w,.5,0);
    for(let i=0;i<5;i++){
      const q=p.clone().addScaledVector(d,r*.8).addScaledVector(radial(x,z,i*TAU/5),r*.77);
      point(flowers,q,tint(i%2?0xb61b41:0xe94359),w+.03,i/5,.5);
    }
    const end=point(flowers,p.clone().addScaledVector(d,r*1.84),tint(0xff94a9),w+.12,.5,1);
    for(let i=0;i<5;i++){
      const a=root+1+i,b=root+1+(i+1)%5;
      flowers.i.push(root,b,a,a,b,end);
    }
  }
  function sprout(p,d,l,w){
    const side=basis(d)[0];
    const b=point(leaf,p,tint(0x6a4426),w,.5,0);
    const q=p.clone().addScaledVector(d,l*.56);
    point(leaf,q.clone().addScaledVector(side,-l*.26),tint(0x5a8438),w+.035,0,.56);
    point(leaf,q.clone().addScaledVector(Y,l*.12),tint(0xb8c74f),w+.048,.5,.56);
    point(leaf,q.clone().addScaledVector(side,l*.26),tint(0x81a23c),w+.035,1,.56);
    const tip=p.clone().addScaledVector(d,l);tip.y-=.12*l;
    point(leaf,tip,tint(0xcf8c3c),w+.15,.5,1);
    leaf.i.push(b,b+1,b+2,b,b+2,b+3,b+1,b+4,b+2,b+2,b+4,b+3);
  }
  function dress(path,n,from=0){
    const phase=rnd()*TAU;
    const k=path.length-1;
    for(let i=0;i<n;i++){
      const t=from+(1-from)*(.06+.92*(i+.53*rnd())/n);
      const idx=Math.min(k-1,Math.floor(t*k)),u=t*k-idx;
      const a=path[idx],b=path[idx+1];
      const p=a.p.clone().lerp(b.p,u),w=a.w+(b.w-a.w)*u;
      const tangent=b.p.clone().sub(a.p).normalize();
      const [x,z]=basis(tangent);
      const angle=phase+i*2.38;
      const count=rnd()<.78?2:1;
      for(let j=0;j<count;j++){
        const dir=radial(x,z,angle+2.04*j+.46*rnd());
        dir.addScaledVector(tangent,.6*rnd()-.095).addScaledVector(Y,.34).normalize();
        const q=p.clone().addScaledVector(dir,(a.r+(b.r-a.r)*u)*.67);
        if(i===n-1||rnd()<.095)bud(q,dir,.017+rnd()*.012,w);
        else bloom(q,dir,.039+.024*rnd(),w,rnd(),angle);
        if(rnd()<.09)sprout(p,dir.clone().addScaledVector(tangent,.43).normalize(),.072+.042*rnd(),w);
      }
    }
  }
  // Young flowering wood stands up from the old horizontal scaffold.
  function shoot(row,offset,sites=6){
    const d=V(...offset),p=row.p;
    const side=basis(d.clone().normalize())[0];
    const pts=[[...p.toArray(),.012]];
    for(let j=1;j<=4;j++){
      const f=j/4;
      const q=p.clone().addScaledVector(d,f);
      q.y-=.058*sin(Math.PI*f);
      q.addScaledVector(side,(j%2===1?1:-1)*(.012+.025*rnd()));
      pts.push([...q.toArray(),.012*(1-f)+.002]);
    }
    const s=branch(pts,5,row.w,.78+.09*rnd());
    dress(s,sites);
    if(sites>=7){
      const b=s[2];
      const c=b.p.clone().addScaledVector(side,(rnd()<.5?-1:1)*.17).addScaledVector(d,.18);
      const e=c.clone().addScaledVector(Y,.12).addScaledVector(d,.09);
      dress(branch([[...b.p.toArray(),.007],[...c.toArray(),.005],[...e.toArray(),.001]],4,b.w,.83),4);
    }
  }
  function spray(branchRows,layout){
    layout.forEach(([site,x,y,z,n])=>shoot(branchRows[site],[x,y,z],n));
  }
  // The low double elbow is deliberately left bare to show the old wood.
  const trunk=branch([
    [0,.0,0,.177],[-.03,.084,.002,.145],[-.112,.201,.017,.128],
    [-.173,.326,.01,.112],[-.154,.421,-.014,.123],[-.073,.5,-.046,.104],
    [.082,.567,-.028,.093],[.226,.69,-.006,.092],[.29,.815,.008,.084],
    [.308,.946,.011,.067],[.253,1.055,.018,.066],[.124,1.162,.039,.053],
    [.041,1.268,.041,.05],[.066,1.371,-.01,.042],[.191,1.525,-.07,.032],
    [.32,1.582,-.055,.026],[.409,1.723,-.036,.018],[.382,1.884,.007,.01],
    [.448,2.004,.054,.002]],14,0,.36,true);
  // Asymmetric spreading roots settle flat at y = 0.
  for(let j=0;j<7;j++){
    const a=j*TAU/7+.18*rnd(),r=.22+.115*rnd();
    const f=V(sin(a),0,cos(a)),s=V(cos(a),0,-sin(a));
    const rows=[[.062,.149,.065],[.126,.071,.059],[.173,.037,.047],[r-.036,.012,.025],[r,.001,.002]];
    const start=bark.wind.length;
    for(let b=0;b<rows.length;b++){
      const [u,v,w]=rows[b];
      for(let i=0;i<7;i++){
        const k=i/7*TAU;
        const p=f.clone().multiplyScalar(u+w*.54*cos(k)).addScaledVector(s,w*sin(k)+.017*sin(b*.9+j));
        p.x-=.07*(1-b/4);p.y=Math.max(0,v+w*cos(k));
        const id=point(bark,p,tint(.5+.42*sin(k)>0.7?0x584139:0x604235,.68+.3*cos(k)),0,i/7,b/4);
        const next=start+7*b+(i+1)%7;
        if(b)quad(bark,next-7,id-7,next,id);
      }
    }
  }
  function bough(row,rows){
    const path=branch([[...row.p.toArray(),rows[0][3]*1.14],...rows],8,row.w,Math.min(.59,row.w+.23),true);
    dress(path,Math.ceil(rows.length*1.4),.46);
    return path;
  }
  const low=bough(trunk[4],[[-.28,.565,.045,.074],[-.44,.63,.082,.057],[-.567,.723,.073,.051],
    [-.703,.727,.071,.042],[-.829,.693,.111,.035],[-.971,.754,.11,.024],[-1.096,.897,.05,.016],[-1.219,.952,.057,.005]]);
  const left=bough(low[3],[[-.604,.874,-.051,.038],[-.569,1.022,-.17,.03],[-.638,1.135,-.241,.026],
    [-.789,1.192,-.29,.019],[-.883,1.363,-.374,.011],[-.984,1.413,-.433,.004]]);
  const right=bough(trunk[8],[[.504,.869,.071,.062],[.66,.914,.061,.051],[.793,1.019,.091,.045],
    [.945,1.076,.055,.036],[1.069,1.049,-.032,.031],[1.196,1.112,-.019,.023],
    [1.286,1.252,-.04,.015],[1.345,1.374,-.089,.006]]);
  const back=bough(trunk[7],[[.193,.755,-.224,.059],[.033,.827,-.391,.046],[-.11,.933,-.536,.038],
    [-.163,1.077,-.645,.029],[-.123,1.176,-.796,.02],[-.169,1.279,-.924,.011],[-.246,1.359,-1.005,.006]]);
  const rear=bough(trunk[11],[[.211,1.263,-.156,.036],[.386,1.301,-.307,.03],[.479,1.373,-.523,.024],
    [.487,1.461,-.735,.016],[.52,1.597,-.809,.006]]);
  const front=bough(trunk[10],[[.331,1.098,.219,.043],[.41,1.08,.379,.032],[.543,1.152,.55,.023],
    [.69,1.196,.661,.015],[.782,1.342,.762,.006]]);
  const top=bough(trunk[13],[[-.099,1.481,.089,.032],[-.221,1.514,.137,.024],[-.327,1.652,.165,.018],
    [-.339,1.831,.212,.011],[-.441,1.912,.251,.004]]);
  const foreLeft=bough(low[2],[[-.403,.723,.278,.029],[-.356,.736,.475,.022],[-.465,.791,.651,.016],[-.462,.889,.797,.006]]);
  const foreRight=bough(right[3],[[.865,.982,.291,.029],[.99,.965,.459,.019],[1.102,1.036,.62,.009]]);
  spray(low,[[4,-.175,.193,.17,4],[5,-.204,.062,.245,5],[6,-.059,.369,.086,6],[7,-.351,.138,.009,6],[8,-.197,.312,-.028,6]]);
  spray(left,[[2,.167,.347,.062,6],[3,-.24,.243,.1,6],[4,-.39,.068,-.079,6],[5,.12,.333,-.048,6],[6,-.246,.174,.008,5]]);
  spray(right,[[2,.146,.328,-.146,5],[4,-.038,.451,.068,7],[5,.285,.24,.153,6],[6,.334,.043,-.12,5],[7,.355,.234,-.064,6],[8,-.118,.386,-.048,7]]);
  spray(back,[[2,-.304,.209,-.09,5],[3,.276,.263,-.069,5],[4,-.328,.102,-.176,5],[5,.058,.279,.074,5],[6,.241,.14,-.238,5],[7,-.102,.284,-.128,5]]);
  spray(rear,[[2,.242,.271,.135,6],[3,.327,.167,-.16,6],[4,-.11,.24,-.116,5],[5,.18,.158,.138,5]]);
  spray(front,[[1,-.182,.194,.223,5],[2,-.272,.171,.207,6],[3,.069,.247,.331,6],[4,.24,.176,.086,5],[5,.031,.28,-.023,5]]);
  spray(top,[[1,-.167,.381,-.075,6],[2,-.315,.085,.136,5],[3,-.047,.149,-.224,5],[4,.213,.238,.147,5],[5,-.233,.25,.018,6]]);
  spray(foreLeft,[[1,.104,.209,.204,5],[2,-.064,.32,.007,6],[3,-.21,.27,.161,5],[4,.205,.203,.094,5]]);
  spray(foreRight,[[1,.236,.008,.175,5],[2,.122,.247,.254,6],[3,.252,.06,.032,4]]);
  dress(trunk,11,.79);
  spray(trunk,[[12,-.191,.161,-.234,4],[14,.083,.193,.301,5],[15,.329,.191,.154,6],[16,.325,.248,-.047,7],
    [17,-.261,.226,-.08,5],[18,.109,.337,-.125,6],[18,-.151,.183,.114,4]]);
  spray(left,[[2,.054,.162,-.193,5],[5,-.084,.353,.079,6]]);
  spray(low,[[6,-.236,.204,.191,6],[3,-.278,.107,.368,6]]);
  spray(front,[[2,-.206,.317,.238,6]]);
  spray(right,[[5,.231,.402,-.007,6],[7,.182,.336,.162,5]]);
  spray(top,[[4,-.156,.263,-.097,6]]);
  spray(trunk,[[15,.29,.374,-.177,6],[17,.155,.252,.112,6]]);

  // Exposed heartwood on the old tree's pruned spurs.
  function pruning(row,delta,r){
    const d=V(...delta),a=row.p,w=row.w;
    const points=[[0,1.21],[.52,1.13],[.76,.83],[1,.69]].map(([t,s])=>[...a.clone().addScaledVector(d,t).toArray(),r*s]);
    branch(points,9,w,w+.014,true);
    const n=d.clone().normalize(),[x,z]=basis(n);
    const face=a.clone().add(d).addScaledVector(n,.0015);
    const c=point(bark,face,tint(0x74452f),w+.014,.5,.5);
    for(let i=0;i<9;i++){
      const theta=i*TAU/9;
      point(bark,face.clone().addScaledVector(radial(x,z,theta),r*.54),tint(0xc78d55),w+.014,.5+.5*sin(theta),.5+.5*cos(theta));
      bark.i.push(c,c+1+i,c+1+(i+1)%9);
    }
  }
  pruning(trunk[4],[-.041,.121,.149],.056);
  pruning(trunk[7],[-.013,.105,.15],.041);
  pruning(right[3],[.041,.087,.084],.023);

  for(const m of all){
    const g=new THREE.BufferGeometry();
    for(const [key,values,size] of [['position',m.p,3],['color',m.c,3],['uv',m.uv,2],['windWeight',m.wind,1]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    }
    g.setIndex(m.i);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name:m.name,vertexColors:true,
      roughness:.84,side:m.two?THREE.DoubleSide:THREE.FrontSide}));
    mesh.name=m.name;tree.add(mesh);
  }
  return tree;
}
