import * as THREE from 'three';

// 뗏목. Eight 3.2 m cedar logs. The origin rests on the underside lashings
// with the forward ends facing +Z. A typical light waterline is Y = .15.
export const view = [.65,1.11,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='뗏목';
  const batches=[];
  function mat(name,roughness){
    const m={name,roughness,p:[],c:[],uv:[]};
    batches.push(m);
    return m;
  }
  const timber=mat('Split and sun-bleached cedar',.86);
  const endWood=mat('Hand sawn end grain',.92);
  const grain=mat('Sapwood streaks and knots',.91);
  const rope=mat('Three-strand rush fibre rope',.97);
  const painted=mat('Worn blue-green milk paint',.76);
  const oak=mat('Oiled oak and pitch',.73);
  const TAU=2*Math.PI;
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const A=(p,q,k)=>p.clone().lerp(q,k);
  let seed=367;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  function tri(m,a,b,c,u,w=u,h=u){
    const norm=b.clone().sub(a).cross(c.clone().sub(a));
    if(norm.lengthSq()<1e-15)return;
    const y=Math.abs(norm.y)>Math.max(Math.abs(norm.x),Math.abs(norm.z));
    const x=Math.abs(norm.x)>Math.abs(norm.z);
    for(const [p,v] of [[a,u],[b,w],[c,h]]){
      m.p.push(p.x,p.y,p.z);m.c.push(v.r,v.g,v.b);
      m.uv.push(!y&&x?p.z:p.x,y?p.z:p.y);
    }
  }
  function quad(m,a,b,c,d,u,w=u,h=u,f=u){
    tri(m,a,b,c,u,w,h);tri(m,a,c,d,u,h,f);
  }
  // Tubes parallel-transport their cross sections. A restrained alternating
  // crown on the strands suggests the twist of the hemp around each bend.
  function cord(knots,r,hex,steps,n=7,closed=false,m=rope,twist=true) {
    const curve=new THREE.CatmullRomCurve3(knots,closed);
    const sample=curve.getSpacedPoints(steps),frame=curve.computeFrenetFrames(steps,closed);
    const turns=Math.round(curve.getLength()/(r*5.3));
    let last,colors;
    for(let j=0;j<=steps;j++){
      const ring=[],shades=[];
      for(let k=0;k<n;k++){
        const theta=k*TAU/n,lay=twist?Math.cos(theta*3-TAU*turns*j/steps):0;
        const radius=r*(1+.065*lay);
        const normal=frame.normals[j].clone().multiplyScalar(Math.cos(theta))
          .addScaledVector(frame.binormals[j],Math.sin(theta));
        ring.push(sample[j].clone().addScaledVector(normal,radius));
        shades.push(C(hex,(.94+.16*lay)*(.95+normal.y*.12)));
      }
      if(j>0)for(let k=0;k<n;k++){
        const l=(k+1)%n;
        quad(m,last[k],last[l],ring[l],ring[k],colors[k],colors[l],shades[l],shades[k]);
      }
      if(!closed&&(j===0||j===steps))for(let k=0;k<n;k++){
        const l=(k+1)%n;
        tri(m,sample[j],ring[j===0?l:k],ring[j===0?k:l],C(hex,.72));
      }
      last=ring;colors=shades;
    }
  }
  const logs=[];
  const centers=Array.from({length:8},(_,i)=>(i-3.5)*.244);
  const shades=['#8e4f2d','#b2723d','#b1753b','#97572e','#874728','#c58347','#a46535','#8e502c'];
  function log(index){
    const x=centers[index],y=.128+rand()*.009,z0=-1.51-rand()*.17,z1=1.49+rand()*.19;
    const hue=shades[index],rad=.114+rand()*.008;
    const N=16,phase=rand()*TAU,bend=rand()*.017-.008;
    const ringRadius=Array.from({length:N},()=>.955+rand()*.073);
    const screen=Array.from({length:N},()=>.77+rand()*.37);
    const profile=[0,.009,.023,.089,.16,.27,.38,.49,.6,.73,.86,.93,.979,.991,1];
    const rings=[],cols=[];
    function axis(t){
      return V(x+bend*Math.sin(t*3.14),y+.006*Math.sin(t*7+phase),z0+(z1-z0)*t);
    }
    for(let j=0;j<profile.length;j++){
      const t=profile[j],row=[],tints=[];
      const rim=j===0||j===profile.length-1;
      const size=rim?.79:j===1||j===profile.length-2?.944:1;
      const a=axis(t);
      for(let k=0;k<N;k++){
        const theta=k*TAU/N+.027*Math.sin(10*t+phase+k*.8)+.02*Math.sin(17*t+k);
        const radius=size*rad*ringRadius[k]*(1-.052*t+.022*Math.sin(9*t+phase+k));
        const p=a.clone().add(V(radius*Math.cos(theta),radius*Math.sin(theta),0));
        if(!rim&&(j===1||j===profile.length-2))p.z+=.014*(rand()-.5);
        row.push(p);
        const s=screen[k]*(.83+.19*Math.sin(theta))*(.93+rand()*.14);
        const shade=C(hue,s);
        if(rim)shade.lerp(C('#e5ae66'),.68);
        if(j===1||j===profile.length-2)shade.lerp(C('#dca15d'),.33);
        if(Math.sin(theta)<-.22)shade.lerp(C('#563921'),.35);
        tints.push(shade);
      }
      if(j>0)for(let k=0;k<N;k++){
        const q=(k+1)%N,a=rings[j-1],b=cols[j-1];
        quad(timber,a[k],a[q],row[q],row[k],b[k],b[q],tints[q],tints[k]);
      }
      rings.push(row);cols.push(tints);
    }
    // The grain follows the actual irregular surface, including the underside.
    function on(j,k,u,lift=.001){
      const p=A(rings[j][k],rings[j][(k+1)%N],u);
      return p.addScaledVector(p.clone().sub(axis(profile[j])).normalize(),lift);
    }
    for(let k=0;k<N;k++) {
      for(let mark=0;mark<2;mark++){
        const first=1+Math.floor(rand()*8),n=2+Math.floor(rand()*Math.min(5,12-first));
        const side=.25+.47*rand(),w=.024+rand()*.104;
        const indexColor=screen[k]*(.82+.17*Math.sin(k*TAU/N))*(rand()<.36?1.37:.54);
        let before;
        for(let j=0;j<=n;j++){
          const d=w*Math.sin(Math.PI*j/n),u=side+.079*Math.sin(1.6*j+phase);
          const pair=[on(first+j,k,u-d,.0017),on(first+j,k,u+d,.0017)];
          if(j>0)quad(grain,before[0],before[1],pair[1],pair[0],C(hue,indexColor));
          before=pair;
        }
      }
    }
    for(let i=0;i<3;i++){
      const k=i===0?3+Math.floor(rand()*3):Math.floor(rand()*N),j=3+Math.floor(rand()*8);
      const large=rand()*.25+.18;
      const sample=(t,r)=>A(on(j,k,.5+Math.sin(t)*r*.44,.0023),
        on(j+1,k,.5+Math.sin(t)*r*.44,.0023),.5+Math.cos(t)*r*large);
      for(let a=0;a<12;a++){
        const u=TAU*a/12,w=TAU*(a+1)/12;
        tri(grain,sample(u,0),sample(w,.52),sample(u,.52),C(hue,.38));
        quad(grain,sample(u,1),sample(u,.83),sample(w,.83),sample(w,1),C(hue,.48));
      }
    }
    // Separate cut faces with irregular tree rings and radial checking.
    for(const side of [-1,1]){
      const p=side>0?rings.at(-1):rings[0],hub=axis(side>0?1:0);
      hub.x+=rad*.11*Math.sin(index+side);hub.y-=rad*.056;
      const tint=pick(['#de9f55','#d89950','#dca762','#d69a5f']);
      const fs=[0,.105,.231,.282,.468,.5,.729,.766,.944,1];
      const factors=[.47,.92,.63,1,.59,.98,.72,1,.88];
      for(let a=0;a<N;a++){
        const k=side>0?a:N-1-a,l=(k+side+N)%N;
        for(let i=0;i<fs.length-1;i++){
          const f=fs[i],g=fs[i+1],t=C(tint,factors[i]);
          quad(endWood,A(hub,p[k],f),A(hub,p[k],g),A(hub,p[l],g),A(hub,p[l],f),t);
        }
      }
      for(let k=0;k<3;k++){
        const a=rand()*TAU,r=rad*.74;
        const v=(t,w)=>V(hub.x+Math.cos(a+w)*r*t,hub.y+Math.sin(a+w)*r*t,hub.z+.0008*side);
        tri(grain,v(.31+rand()*.41,0),v(.91,-.065*side),v(.91,.042*side),C('#774424'));
      }
    }
    logs.push({x,rad,y});
  }
  for(let i=0;i<8;i++)log(i);

  // Crossbeams have split, slightly crowned tops with old marine paint
  // surviving in the centre of the grain. The end cuts stay ochre.
  function beam(z){
    const xs=[-1.065,-1.046,-.927,-.62,-.31,0,.31,.62,.927,1.046,1.065];
    const shape=[[-.084,-.05],[-.061,-.071],[.061,-.071],[.084,-.053],[.084,.049],[.064,.07],[-.065,.07],[-.084,.047]];
    const colors=['#69472f','#815132','#a66e39','#825333','#c18449','#bb8145','#8d6037','#624021'];
    const rings=xs.map((x,i)=>{
      const d=i===0||i===xs.length-1?.8:1;
      return shape.map(([a,b])=>V(x,.313+b*d+.003*Math.sin(11*x),z+a*d+.003*Math.cos(7*x)));
    });
    for(let i=0;i<xs.length-1;i++){
      for(let k=0;k<8;k++){
        const l=(k+1)%8,a=rings[i],b=rings[i+1];
        const base=C(colors[k],.86+rand()*.24);
        quad(oak,a[k],b[k],b[l],a[l],base,base.clone().multiplyScalar(1.05),base,base.clone().multiplyScalar(.93));
      }
    }
    for(const i of [0,xs.length-1]){
      const r=rings[i],center=V(xs[i],.313,z);
      for(let k=0;k<8;k++){
        const l=(k+1)%8;
        tri(endWood,center,r[i?l:k],r[i?k:l],C('#c18f54',.84+rand()*.17));
      }
    }
    // Weathered paint, leaving exposed edges and tapered scratches.
    for(const k of [3,5,7]){
      const n=(k+1)%8,tint=k===5?'#368f87':'#31756d';
      const point=(i,u)=>{
        const p=A(rings[i][k],rings[i][n],u);
        if(k===5)p.y+=.001;else p.z+=(k===3?.001:-.001);
        return p;
      };
      let prev;
      for(let i=1;i<xs.length-1;i++){
        const border=[.08+.17*rand(),.83+.13*rand()],v=[point(i,border[0]),point(i,border[1])];
        if(prev){
          quad(painted,prev[0],v[0],v[1],prev[1],C(tint,.88),C(tint,1.06),C(tint,.95),C(tint,1.05));
          for(let a=0;a<3;a++){
            const u=.23+.52*rand(),q=point(i-1,u),r=point(i,u+.022);
            const raise=p=>p.add(k===5?V(0,.001,0):V(0,0,k===3?.001:-.001));
            const p=raise(A(q,r,rand()*.21)),h=raise(A(q,r,.61+.39*rand()));
            tri(painted,p,h,raise(A(point(i-1,u+.05),point(i,u+.07),rand()*.52)),
              C(rand()<.38?'#c0935a':'#1e554e'));
          }
        }
        prev=v;
      }
    }
  }
  const hemp='#d2a566',cordage='#b88047';
  for(const s of [-1,1]){
    const z=s*1.046;
    beam(z);
    for(const i of [0,2,5,7]){
      const {x}=logs[i];
      const path=[];
      // A full square lashing goes below the log on both sides of the beam.
      for(const f of [-1,1]){
        const at=(dx,y,dz)=>path.push(V(x+dx,y,z+f*dz));
        at(-.125,.24,.146);at(-.108,.354,.113);at(-.083,.398,.075);
        at(0,f===1?.428:.4,0);at(.082,.397,-.074);at(.116,.349,-.115);
        at(.129,.182,-.148);at(.13,.112,-.158);at(.097,.042,-.163);
        at(.032,.005,-.167);at(-.043,.009,-.164);at(-.109,.056,-.157);
        at(-.134,.132,-.154);
      }
      cord(path,.0175,hemp,54,7,true);
      const bind=[[-.12,.314],[-.105,.385],[-.072,.401],[.072,.401],[.106,.38],[.115,.31],[.086,.225],[-.085,.225]];
      for(const f of [-1,1]){
        cord(bind.map(([dz,y])=>V(x+f*.065,y,z+dz)),.012,cordage,23,6,true);
      }
    }
    // A continuous belly rope holds the row together beyond each thwart.
    const knots=centers.map(x=>V(x,.266+rand()*.004,z+s*.235));
    knots.push(V(.949,.233,z+s*.237),V(.986,.139,z+s*.238),V(.95,.042,z+s*.244));
    for(const x of [...centers].reverse())knots.push(V(x,.002,z+s*.241));
    knots.push(V(-.955,.044,z+s*.243),V(-.988,.139,z+s*.24),V(-.943,.239,z+s*.235));
    cord(knots,.0155,hemp,54,7,true);
  }

  // A worked oak sculling oar, resting diagonally on the two crosspieces.
  const dir=V(-.31,0,1).normalize(),right=V(dir.z,0,-dir.x);
  const oar=(u,h,w)=>V(.193,.422,0).addScaledVector(dir,u).addScaledVector(right,w).add(V(0,h,0));
  const shaft=(a,b,r,c)=>cord([oar(a,0,0),oar((a+b)*.5,0,0),oar(b,0,0)],r,c,5,12,false,oak,false);
  shaft(-1.46,1.29,.034,'#ab692f');
  shaft(-1.48,-1.218,.04,'#644127');
  shaft(-1.475,-1.453,.047,'#d8a360');
  shaft(-1.239,-1.216,.045,'#dba866');
  for(let i=0;i<8;i++){
    const u=-1.439+i*.026;
    shaft(u,u+.019,.043,'#a16d3d');
  }
  const blade=[
    [.728,.032,.028],[.825,.061,.033],[.934,.131,.03],[1.043,.157,.03],
    [1.158,.168,.029],[1.193,.169,.028],[1.236,.17,.026],[1.253,.17,.025],
    [1.383,.165,.022],[1.455,.144,.018],[1.479,.108,.013]
  ];
  let prev;
  for(let j=0;j<blade.length;j++){
    const [u,w,h]=blade[j],dy=.007*Math.max(0,u-1);
    const ring=[[-w,.002],[-w*.92,-.011],[0,-h],[w*.92,-.011],[w,.002],[w*.91,.013],[0,h*1.34],[-w*.91,.013]]
      .map(([d,y])=>oar(u,y+dy,d));
    if(prev) for(let k=0;k<8;k++){
      const n=(k+1)%8;
      const edge=k===0||k===3||k===4||k===7;
      const hue=edge?'#ba7b3e':j<=2?'#b47235':j===5||j===7?'#ead49d':j>=9?'#165552':'#1e7974';
      quad(painted,prev[k],prev[n],ring[n],ring[k],C(hue,.92),C(hue,1.03),C(hue,.9),C(hue,1.03));
      if(j>2 && (k===5||k===6)){
        const top=(a,b)=>A(A(prev[k],prev[n],a),A(ring[k],ring[n],a),b).add(V(0,.0012,0));
        const u=k===5?.025:.975,sign=k===5?1:-1;
        tri(oak,top(u,.02),top(u+sign*.16,sign===1?.55:.64),top(u,.9),C('#ba8043'));
        for(let i=0;i<4;i++){
          const f=.11+.72*rand(),b=rand()*.39;
          tri(painted,top(f,b),top(f+.01+.038*rand(),b+.14),top(f,Math.min(1,b+.65)),
            C(rand()<.6?'#aa743d':'#1d5550'));
        }
      }
    }
    if(j===0||j===blade.length-1)for(let k=0;k<8;k++){
      const n=(k+1)%8;
      tri(oak,oar(u,dy,0),ring[j===0?n:k],ring[j===0?k:n],C('#bc874b'));
    }
    prev=ring;
  }
  // The spine of the blade is a high unpainted ridge tapering to the tip.
  let last;
  for(const [u,w,h] of blade.slice(0,-1)){
    const lift=.007*Math.max(0,u-1),half=.033*(1.47-u)/.742;
    const rim=h*1.34+(.013-h*1.34)*half/(w*.91)+lift;
    const next=[oar(u,rim+.0015,-half),oar(u,h*1.34+lift+half*.33,0),oar(u,rim+.0015,half)];
    if(last)for(let i=0;i<2;i++){
      const shade=C(i?'#a16632':'#d59a55');
      quad(oak,last[i],next[i],next[i+1],last[i+1],shade);
    }
    last=next;
  }
  // Leather keeper around the oar at the rear beam.
  for(const t of [-.032,0,.032]){
    const u=-1.096+t;
    const path=[[0,.048,0],[.043,.024,.037],[.046,-.065,.115],[.027,-.18,.097],
      [0,-.19,0],[-.023,-.185,-.089],[-.048,-.07,-.11],[-.043,.025,-.038]];
    cord(path.map(([w,h,d])=>oar(u,h,w).add(V(0,0,d+t*-.4))),.013,'#d6ac70',18,6,true);
  }
  // Bow mooring pin, belayed tail and coil on the logs.
  const peg=(y,h,r,hex)=>cord([V(.61,y,1.05),V(.61,(y+h)/2,1.05),V(.61,h,1.05)],r,hex,3,11,false,oak,false);
  peg(.326,.545,.04,'#794728');peg(.503,.549,.056,'#a06436');
  const tail=[];
  for(let i=0;i<=85;i++){
    const t=i/85,r=.054+.185*t,a=-t*TAU*4;
    tail.push(V(.5+Math.cos(a)*r,.273+.005*Math.sin(a*2),.329+1.32*r*Math.sin(a)));
  }
  tail.push(V(.715,.272,.222),V(.78,.275,.266),V(.804,.271,.449),
    V(.767,.278,.701),V(.676,.346,.906));
  for(let i=0;i<=20;i++){
    const a=(i/20*1.93-.17)*TAU;
    tail.push(V(.61+.063*Math.cos(a),.402+i*.0043,1.05+.063*Math.sin(a)));
  }
  tail.push(V(.525,.46,.996),V(.497,.397,.9),V(.54,.31,.816));
  cord(tail,.021,'#dcb26c',153,7);
  let minY=Infinity,maxZ=-Infinity,minZ=Infinity;
  for(const b of batches)for(let i=0;i<b.p.length;i+=3){
    minY=Math.min(minY,b.p[i+1]);
    minZ=Math.min(minZ,b.p[i+2]);maxZ=Math.max(maxZ,b.p[i+2]);
  }
  for(const b of batches){
    const geo=new THREE.BufferGeometry();
    for(const [name,data,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    geo.translate(0,-minY,-(maxZ+minZ)/2);
    geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,vertexColors:true});
    const mesh=new THREE.Mesh(geo,material);mesh.name=b.name;root.add(mesh);
  }
  return root;
}
