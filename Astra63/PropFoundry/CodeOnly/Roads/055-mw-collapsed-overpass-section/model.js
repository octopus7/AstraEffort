import * as T from 'three';

export const view = [.66, .80, 1];

export function createProp() {
  const root = new T.Group();
  root.name = 'Broken flyover';
  const concrete = {
    cast: '#ada799', edge: '#c5beab', newBreak: '#dbceb1', dent: '#988e7c', pit: '#736b5f',
    slat: '#807b72', pale: '#d4cbb4', joint: '#504c45',
    road: '#4a5055', scar: '#393f44', tar: '#20252b', chip: '#626569',
    yellow: '#f9bb43', chalk: '#efe6c8', buff: '#df9a38', black: '#282f32',
    flange: '#37454c', web: '#53626a', weld: '#262f33', seam: '#6f8189',
    zinc: '#a8b7b9', shine: '#dbe0d9', steel: '#77888f', rust: '#a34d2b',
    oxide: '#70372b', copper: '#cb7847', red: '#dc4a27', lamp: '#ffcb56'
  };
  const mats = {};
  for (const [key,color] of Object.entries(concrete)) {
    const metal = /^(zinc|shine|steel|seam|flange|web|weld|rust|oxide|copper)$/.test(key);
    const mat = new T.MeshStandardMaterial({color, roughness: metal ? .62 : .91, metalness: metal ? .39 : 0});
    mat.name = key;
    mats[key] = mat;
  }
  let seed = 3151;
  const rand = () => (seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296;
  const pick = arr => arr[Math.floor(rand()*arr.length)];
  const add = (a,b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const mul = (a,n) => [n*a[0],n*a[1],n*a[2]];
  const mid = arr => mul(arr.reduce(add,[0,0,0]), 1/arr.length);
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const unit = a => mul(a, 1/(Math.hypot(...a)||1));
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];

  // Bucket faceted surfaces by structural member and finish.
  const parts = [];
  let batch;
  function part(name, origin=[0,0,0],angle=0) {
    const group = new T.Group();
    group.name=name; group.position.set(...origin); group.rotation.z=angle;
    root.add(group);
    batch={group, faces:{}};
    parts.push(batch);
    return group;
  }
  function tri(m,a,b,c,out) {
    let n=cross(sub(b,a),sub(c,a));
    if (dot(n,n)<1e-15) return;
    if(out && dot(out,n)<0) [c,b]=[b,c];
    (batch.faces[m] ??= []).push(...a,...b,...c);
  }
  function quad(m,a,b,c,d,n) {
    tri(m,a,b,c,n); tri(m,a,c,d,n);
  }
  function flat(m,contour,out) {
    const n=unit(out), u=unit(cross(Math.abs(n[1])>.95?Z:Y,n)),v=cross(n,u);
    const uv=contour.map(p=>new T.Vector2(dot(p,u),dot(p,v)));
    for (const [a,b,c] of T.ShapeUtils.triangulateShape(uv,[])) tri(m,contour[a],contour[b],contour[c],out);
  }
  function band(m,one,two) {
    const c=mid([mid(one),mid(two)]);
    for (let i=0;i<one.length;i++) {
      const j=(i+1)%one.length;
      const q=[one[i],one[j],two[j],two[i]];
      quad(typeof m==='string'?m:m[i%m.length],...q,sub(mid(q),c));
    }
  }
  function stack(m,layers,top=m) {
    for(let i=1;i<layers.length;i++) band(m,layers[i-1],layers[i]);
    flat(top,layers.at(-1),Y);
    flat(m,layers[0],[0,-1,0]);
  }
  function oct(x,y,z,l,w,r) {
    const a=l/2, b=w/2;
    return [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]].map(([i,k])=>[x+i,y,z+k]);
  }
  function box(m,x,y,z,l,h,w,b=0) {
    const d=Math.min(l*.25,w*.25,h*.3,b);
    if(d) {
      stack(m, [oct(x,y-h/2,z,l-2*d,w-2*d,d*.45),oct(x,y-h/2+d,z,l,w,d),oct(x,y+h/2-d,z,l,w,d),oct(x,y+h/2,z,l-2*d,w-2*d,d*.45)]);
    } else {
      const ring=y=>[[x-l/2,y,z-w/2],[x+l/2,y,z-w/2],[x+l/2,y,z+w/2],[x-l/2,y,z+w/2]];
      stack(m,[ring(y-h/2),ring(y+h/2)]);
    }
  }
  function tube(m,path,r,n=6) {
    let ring,dir,axis;
    for(let i=0;i<path.length;i++){
      dir=unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]));
      const a=unit(cross(dir,axis || (Math.abs(dir[1])<.98?Y:Z)));
      const b=axis=unit(cross(a,dir));
      const next=Array.from({length:n},(_,j)=>{
        const w=j*2*Math.PI/n;
        return add(path[i],add(mul(a,r*Math.sin(w)),mul(b,r*Math.cos(w))));
      });
      if(ring) band(m,ring,next);
      else flat(m,next,mul(dir,-1));
      ring=next;
    }
    flat(m,ring,dir);
  }
  function line(m,points,width,face=Y) {
    let old;
    for(let i=0;i<points.length;i++){
      const v=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]));
      const normal=mul(unit(cross(face,v)),width*(1-.92*i/(points.length-1))*.5);
      const ends=[sub(points[i],normal),add(points[i],normal)];
      if(i)quad(m,...old,ends[1],ends[0],face);
      old=ends;
    }
  }

  // Clipped paint lives on the same fractured contour as the asphalt.
  function clip(poly,test) {
    const out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],fa=test(...a),fb=test(...b);
      if(fa>=0) out.push(a);
      if(fa*fb<0)out.push(a.map((x,j)=>x+(b[j]-x)*(fa/(fa-fb))));
    }
    return out;
  }
  const level=5.96, theta=Math.PI/6, c=Math.cos(theta),s=Math.sin(theta);
  const rampX=1.03,rampY=5.44;
  const pierX=-3.38;
  part('Hammerhead pier and bearings');
  const column=(m,values,top)=>stack(m,values.map(([y,l,w,r])=>oct(pierX,y,0,l,w,r)),top);
  column('dent',[[0,2.73,4.32,.29],[.31,2.73,4.32,.29],[.43,2.53,4.1,.24]],'cast');
  column('cast',[[.42,2.19,3.58,.16],[.53,2.19,3.58,.16],[.62,2.03,3.42,.18],[1.44,2.03,3.42,.18],[1.56,1.88,3.24,.2]]);
  column('cast',[[1.55,1.87,3.21,.2],[2.85,1.87,3.21,.2],[3.07,1.96,3.64,.2],[3.78,2.06,6.44,.21],[3.96,2.06,6.86,.22]]);
  column('joint',[[3.949,2.03,6.79,.19],[4.001,2.03,6.79,.19]]);
  column('edge',[[4.001,2.11,6.88,.2],[4.067,2.24,7.03,.23],[4.275,2.24,7.03,.23],[4.32,2.15,6.95,.23]]);
  // Scuffed warning bars wrap the lower crash collar, clipped at corners.
  for(const sign of [1,-1]){
    for (const side of [false,true]){
      const len=side?3.02:1.61, dir=mul(side?X:Z,sign);
      const map=([x,y],pad)=>side?[pierX+(1.015+pad)*sign,.71+y,x]:[pierX+x,.71+y,(1.71+pad)*sign];
      const field=[[-len/2,0],[len/2,0],[len/2,.63],[-len/2,.63]];
      flat('black',field.map(q=>map(q,.005)),dir);
      for(let x=-2.51;x<2;x+=.62){
        const inside=clip(clip(field,(a,b)=>a-b*.6-x),(a,b)=>x+.32-a+b*.6);
        if(inside.length>=3)flat('yellow',inside.map(q=>map(q,.012)),dir);
      }
      for(let i=0;i<9;i++){
        const a=rand()*(len-.25)-len*.5+.05,b=rand()*.55;
        flat('dent',[[a,b],[a+.03,b+.048],[a+.08+rand()*.09,b+.056],[a+.066,b+.024]].map(q=>map(q,.018)),dir);
      }
    }
    const front=1.605*sign;
    for(const x of [-.54,.54])for(const y of [1.8,2.59]){
      tube('slat',[[pierX+x,y,front],[pierX+x,y,front+.014*sign]],.051);
      tube('joint',[[pierX+x,y,front],[pierX+x,y,front+.017*sign]],.031);
    }
    box('dent',pierX,2.32,front,1.49,.023,.013);
    const sideX=pierX+.938*sign;
    box('dent',sideX,2.32,0,.013,.023,2.8);
    for(const z of [-1.12,1.12])for(const y of [1.8,2.59]){
      tube('slat',[[sideX,y,z],[sideX+.012*sign,y,z]],.058);
    }
    line('joint',[[.6,2.84],[.26,2.61],[.31,2.50],[.12,2.32],[.15,2.18],[-.23,1.85]].map(([x,y])=>[pierX+x,y,front+.011*sign]),.052,mul(Z,sign));
  }
  const girders=[-2.75,-.92,.92,2.75];
  for(const z of girders){
    box('flange',pierX,4.358,z,1.15,.076,.77,.022);
    box('weld',pierX,4.414,z,.91,.044,.65);
    box('steel',pierX,4.485,z,1.03,.098,.68,.02);
  }
  const cuts=[-3.95,-3.48,-3.16,-2.57,-1.84,-1.49,-1.27,-.47,-.25,.24,.68,1.24,1.86,2.51,2.74,3.37,3.95];
  const leftEdge=[-8.61,-8.72,-8.5,-8.17,-8.52,-8.38,-8.71,-8.31,-8.47,-8.22,-7.95,-8.14,-8.52,-8.78,-8.46,-8.63,-8.24];
  const fracture=[-.36,-.12,.12,-.32,-.93,-.54,-.13,-.44,.16,.29,-.11,.22,-.33,-.71,-.37,.12,.24];
  const fracture2=[-.04,.39,.35,.02,-.49,-.27,.02,-.25,.34,.63,.24,.45,-.19,-.39,-.15,.21,.47];
  const groundEdge=[9.54,9.61,9.43,9.12,9.31,9.61,9.49,9.42,9.16,9.28,9.51,9.42,9.28,9.36,9.56,9.26,9.08];
  function atZ(values,z){
    const k=Math.max(1,cuts.findIndex(v=>v>=z));
    return values[k-1]+(z-cuts[k-1])*(values[k]-values[k-1])/(cuts[k]-cuts[k-1]);
  }
  const planes=[0,-.125,-.19,-.45,-.66,-.72];
  function rim(values,side,ramp) {
    return planes.map((h,row)=>values.map((x,i)=>{
      const bottom=ramp && side===1 && row===5;
      const offset=[0,.02,-.025,-.17,-.064,-.14][row]+(rand()-.5)*[0,.08,.19,.36,.24,.20][row];
      const height=(row===3 ? (rand()-.5)*.26 : 0);
      return [bottom&&i===14?(rampY-.72*c)/s:x+offset*side,h+height,cuts[i]];
    }));
  }
  function deck(ramp){
    const a=ramp?fracture2:leftEdge,b=ramp?groundEdge:fracture;
    const name=ramp?'Fallen span':'Upper span';
    const group=title=>part(name+' / '+title,ramp?[rampX,rampY,0]:[0,level,0],ramp?-theta:0);
    group('Shattered slab');
    const A=rim(a,-1,ramp), B=rim(b,1,ramp);
    for(let i=1;i<cuts.length;i++) {
      quad('road',A[0][i-1],A[0][i],B[0][i],B[0][i-1],Y);
      quad('slat',A[5][i-1],A[5][i],B[5][i],B[5][i-1],[0,-1,0]);
      for(const [surface,dir] of [[A,-1],[B,1]]) {
        for(let j=1;j<planes.length;j++) {
          const material=()=>j===1?pick(['tar','scar','scar']):j===2?pick(['dent','pit','slat']):pick(['dent','cast','edge','edge','newBreak']);
          const [p,q,r,t]=[surface[j-1][i-1],surface[j][i-1],surface[j][i],surface[j-1][i]];
          if (rand()>.5) {
            tri(material(),p,q,r,mul(X,dir));
            tri(material(),p,r,t,mul(X,dir));
          }else{
            tri(material(),p,q,t,mul(X,dir));
            tri(material(),q,r,t,mul(X,dir));
          }
        }
      }
    }
    for(const sign of [1,-1]){
      const i=sign>0?cuts.length-1:0;
      for(let j=1;j<planes.length;j++){
        quad(['scar','edge','cast','cast','dent'][j-1],A[j-1][i],B[j-1][i],B[j][i],A[j][i],mul(Z,sign));
      }
      const x=ramp?.57:-8.14, back=ramp?8.94:-.51;
      const z=3.78*sign;
      box('edge',(x+back)/2,.093,z,back-x,.214,.378,.034);
      box('slat',(x+back)/2,-.583,sign*3.95,back-x,.076,.045,.012);
      for(let h=x+.94;h<back-.25;h+=1.88){
        box('dent',h,.095,z,.028,.214,.383);
        box('slat',h,-.34,3.954*sign,.025,.418,.011);
        box('pit',h-.12,-.275,3.957*sign,.08,.063,.014);
      }
      for(const k of [x+.1,back-.15]){
        box('buff',k,.117,3.974*sign,.19,.106,.019);
      }
      for(let i=0;i<3;i++){
        const x=ramp?1.21+i*3.46:-7.81+i*3.32;
        line('pit',[[x,-.134],[x+.22,-.326],[x+.12,-.368],[x+.34,-.6]].map(([u,v])=>[u,v,sign*3.96]),.034,mul(Z,sign));
      }
    }
    group('Road paint and broken bitumen');
    function paint(m,pts,y=.011){
      for(let k=1;k<cuts.length;k++){
        const z0=cuts[k-1],z1=cuts[k];
        let p=clip(clip(pts,(x,z)=>z-z0),(x,z)=>z1-z);
        p=clip(p,(x,z)=>x-a[k-1]-(a[k]-a[k-1])*(z-z0)/(z1-z0));
        p=clip(p,(x,z)=>b[k-1]+(b[k]-b[k-1])*(z-z0)/(z1-z0)-x);
        if(p.length>=3)flat(m,p.map(([x,z])=>[x,y,z]),Y);
      }
    }
    const stripe=(m,x,l,z,w,h)=>paint(m,[[x,z-w/2],[x,z+w/2],[x+l,z+w/2],[x+l,z-w/2]],h);
    for(const side of [-1,1]){
      stripe('chalk',-10,20,side*3.37,.13);
      stripe('yellow',-10,20,side*.135,.159);
      for(let j=0;j<14;j++){
        const x=(ramp?.88:-8.11)+7*rand(),z=(rand()>.5?3.37:.135)*side+(rand()-.5)*.16;
        paint('road',[[x,z],[x+.12,z+.038],[x+.18+rand()*.27,z+.008],[x+.07,z-.02]],.018);
      }
      for(const x of ramp?[.98,2.69,4.44,6.17,7.9]:[-7.67,-5.95,-4.23,-2.51,-.79]){
        box('buff',x,.022,side*.34,.146,.045,.094);
        box('lamp',x,.047,side*.34,.098,.013,.066);
      }
    }
    const arrow=(x,z,d)=>{
      const shaft=[[-1.64,-.176],[.17,-.176],[.17,-.69],[1.66,0],[.17,.69],[.17,.176],[-1.64,.176]];
      flat('chalk',shaft.map(([u,v])=>[x+d*u,.014,z+v]),Y);
      for(let i=0;i<9;i++){
        const u=(rand()-.5)*2.4+x,v=(rand()-.5)*.52+z;
        flat('road',[[u,.022,v],[u+.076,.022,v-.045],[u+.23,.022,v-.02]],Y);
      }
    };
    if(ramp) arrow(4.66,1.82,1); else arrow(-4.53,-1.82,-1);
    for(let j=0;j<2;j++){
      const off=(ramp?.86:-7.86)+2.38*j;
      const z=(j*.93+.82)*(ramp?-1:1);
      for(const t of [0,.17]){
        line('scar',[[off,z],[off+1,z+.11],[off+2.28,z+.17],[off+3.23,z+.43],[off+5.27,z+.5]].map(([u,v])=>[u,.006,v+t]),.12);
      }
    }
    for(let i=0;i<120;i++) {
      const x=(ramp?.9:-7.79)+7.1*rand(),z=(rand()-.5)*7.12;
      const r=.025+rand()*.062;
      tri(pick(['chip','scar']),[x,.004,z],[x+r,.004,z+r*.33],[x+r*.43,.004,z+r*.86],Y);
    }
    // Split cracks follow the deck edges; splays taper to a hairline.
    for(const edge of [-1,1]){
      const values=edge===1?b:a;
      const sites=ramp?[-2.43,.52,2.62]:[-1.92,.08,2.71];
      for(const initial of sites){
        const z=initial+(rand()-.5)*.42,x=atZ(values,z);
        const p=[[x,z]];
        let v=z;
        for(let i=1;i<=7;i++){
          const u=x-edge*(i*.32+rand()*.31);
          v=Math.max(-3.35,Math.min(3.36,v+(rand()-.52)*.98));
          p.push([edge===1?Math.min(u,atZ(values,v)-.11):Math.max(u,atZ(values,v)+.11),v]);
        }
        const [u,w]=p[3];
        const crack=(array,t,y)=>line('tar',array.map(([a,b])=>[a,y,b]),t);
        crack(p,.12,.026);
        const dz=w>0?-1:1;
        crack([[u,w],[u-.43*edge,w+.15*dz],[u-.36*edge,w+.31*dz],[u-.87*edge,w+.85*dz]],.055,.028);
        const [u2,w2]=p[1];
        tri('scar',[x,.024,z],[u2,.024,w2],[u2+edge*.19,.024,w2+.12],Y);
      }
    }
    group('Exposed steel reinforcement');
    for(const edge of [-1,1]){
      for(let i=0;i<15;i++){
        const z=-3.72+i*.524+(rand()-.5)*.18;
        const x=atZ(edge<0?a:b,z),y=rand()>.48?-.286:-.526;
        const f=edge*(ramp=== (edge<0) ? .72:1);
        const dx=.33+rand()*.79,dz=(rand()-.5)*.52,dy=-rand()*.65;
        const p=[[x-edge*.49,y,z],[x+f*.24,y,z],[x+f*.47,y+.12*dy,z+.33*dz],[x+f*(.46+dx*.53),y+.57*dy,z+.75*dz],[x+f*(.52+dx*.58),y+dy,z+dz]];
        if(ramp && edge>0)for(const v of p)v[1]=Math.max(v[1],(.076-rampY+s*v[0])/c);
        tube(i%3?'rust':'oxide',p,.029+rand()*.012,5);
      }
      for(const z of [-2.71,.44,2.82]){
        const x=atZ(edge<0?a:b,z);
        tube('oxide',[[x-edge*.54,-.34,z],[x+edge*.32,-.34,z],[x+edge*.48,-.36,z+.09],[x+edge*.48,-.4,z+.48],[x+edge*.25,-.38,z+.6],[atZ(edge<0?a:b,z+.6)-edge*.22,-.38,z+.6]],.026,5);
      }
    }
    group('Twisted W rail and road studs');
    for(const side of [-1,1]){
      const stations=ramp?[1.36,3.12,4.88,6.64,8.4]:[-7.68,-5.97,-4.26,-2.55,-.84];
      const laps=[];
      for(const x of stations){
        if(side===1&&((!ramp&&x> -1.5)||(ramp&&x>8)))continue;
        box('flange',x,.233,3.785*side,.3,.068,.294,.017);
        box('steel',x,.57,3.815*side,.139,.666,.109);
        box('zinc',x,.575,3.858*side,.17,.68,.035);
        box('zinc',x,.917,3.818*side,.182,.047,.147,.012);
        box('weld',x,.744,3.699*side,.11,.185,.158);
        for(const d of [-.102,.102]){
          tube('shine',[[x+d,.245,3.81*side],[x+d,.284,3.81*side]],.027);
        }
        laps.push([x,.75,3.623]);
      }
      const lead=ramp?
        (side===1?[[-.31,1.57,3.26],[.28,1.39,3.41],[.73,.86,3.81]]:[[-.47,.29,4.04],[.18,.54,3.83],[.74,.73,3.71]]):
        (side===1?[[-8.96,1.07,3.26],[-8.24,.87,3.57]]:[[-8.37,.67,3.8],[-8.09,.68,3.76]]);
      const end=ramp?
        (side===1?[[7.37,.74,3.68],[7.85,.47,4.11],[8.32,.16,4.43],[9.05,.01,4.66]]:[[8.97,.64,3.67],[9.62,.37,3.98]]):
        (side===1?[[-1.36,.76,3.64],[-.73,.61,3.96],[-.25,.03,4.27],[.07,-.58,4.52],[.04,-.91,4.67]]:[[-.45,.87,3.65],[.29,1.44,3.8],[.89,1.65,3.93]]);
      const path=[...lead,...laps,...end];
      const groove=[[-.194,.035],[-.144,-.069],[-.088,-.088],[.004,.026],[.098,-.089],[.151,-.07],[.194,.044]];
      const rail=path.map(([x,y,z],i)=>{
        const u=unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)]));
        const transverse=unit(cross(u,Y)),upright=unit(cross(transverse,u));
        const ring=(dy,dz)=>{
          const pt=add([x,y,z],add(mul(upright,dy),mul(transverse,dz)));
          return [pt[0],pt[1],side*pt[2]];
        };
        return [...groove.map(([a,b])=>ring(a,b)),...groove.slice().reverse().map(([a,b])=>ring(a,b+.031))];
      });
      for(let i=1;i<rail.length;i++){
        const a=rail[i-1],b=rail[i];
        for(let j=0;j<a.length;j++){
          const k=(j+1)%a.length;
          const m=['steel','zinc','zinc','shine','zinc','steel','shine','zinc','steel','steel','zinc','zinc','steel','steel'][j];
          const q=[a[j],a[k],b[k],b[j]];
          if(side<0)q.reverse();
          quad(m,...q);
        }
      }
      for(const i of [0,rail.length-1]){
        for(let j=0;j<6;j++){
          const ring=rail[i];
          quad('rust',ring[j],ring[j+1],ring[12-j],ring[13-j],mul(X,i===0?-1:1));
        }
      }
      for(const [x,y,z] of laps){
        tube('flange',[[x,y,3.539*side],[x,y,3.712*side]],.042);
        box('black',x,.967,side*3.81,.218,.14,.11,.012);
        for(const facing of [1,-1])box(facing>0?'red':'lamp',x,.973,side*3.81+.061*facing,.154,.077,.015);
        const out=z+.074;
        flat('rust',[[x-.038,.685,out*side],[x+.036,.667,out*side],[x-.004,.588,out*side]],mul(Z,side));
      }
    }
  }
  deck(false);deck(true);

  part('Buckled steel I girders');
  const warped=(x,y,z)=>[rampX+c*x+s*y,rampY-s*x+c*y,z];
  const straight=(x,y,z)=>[x,level+y,z];
  for(const z of girders){
    const path=(t,w)=>{
      const height=-1.07+t;
      return [straight(-7.98,height,w),straight(-.71,height,w),[-.083+.17*t,level+height-.069,w+.07],[.31+.48*t,level+height-.38,w+.08],warped(.48,height,w),warped(7.95,height,w)];
    };
    function ribbon(m,y1,y2,width){
      const rails=[[y1,-1],[y2,-1],[y2,1],[y1,1]].map(([y,h])=>path(y,z+h*width/2));
      const rows=rails[0].map((_,i)=>rails.map(r=>r[i]));
      for(let k=1;k<rows.length;k++)band(k===3?'rust':m,rows[k-1],rows[k]);
      flat('oxide',rows[0],[-1,0,0]);flat('rust',rows.at(-1),[c,-s,0]);
    }
    ribbon('web',-.286,.285,.14);
    ribbon('flange',-.356,-.274,.482);
    ribbon('flange',.273,.361,.482);
  }
  for(const slope of [false,true]){
    part(slope?'Sheared transverse braces':'Cross bracing',slope?[rampX,rampY,0]:[0,level,0],slope?-theta:0);
    for(const x of slope?[1.2,4.38,7.62]:[-7.43,-3.38,-1.23]){
      box('weld',x,-.949,0,.174,.39,5.56);
      box('flange',x,-1.15,0,.23,.078,5.56);
      for(const z of girders){
        box('seam',x,-1.07,z,.117,.571,.41);
      }
    }
    for(const side of [-1,1]){
      for(const x of slope?[2.75,5.98]:[-6.14,-4.88,-2.25]){
        box('flange',x,-1.079,side*2.75,.066,.572,.4);
      }
      const x=slope?3.72:-5.57;
      box('seam',x,-1.065,side*2.844,.71,.469,.057);
      for(let i=0;i<4;i++)for(const h of [-.12,.12]){
        tube('weld',[[x-.247+i*.16,-1.069+h,side*2.864],[x-.247+i*.16,-1.069+h,side*2.91]],.039);
      }
    }
  }
  part('Torn drain and utilities');
  for(const side of [-1,1]){
    const z=side*3.42;
    tube('flange',[[-7.98,5.11,z],[-1.68,5.11,z],[-.94,5.08,z],[-.38,4.84,z],[.06,4.23,z],[.31,3.48,z+.16*side]],.098,8);
    tube('joint',[[.31,3.48,z+.16*side],[.313,3.469,z+.163*side]],.071,8);
    for(const x of [-7.62,-5.39,-3.18,-1.72]){
      tube('seam',[[x,5.105,z],[x+.102,5.105,z]],.122,8);
      box('flange',x+.05,5.215,z,.104,.14,.167);
    }
    if(side===1){
      tube('weld',[[-1.93,5.33,3.24],[-1.61,4.39,3.28],[-1.36,3.96,3.34],[-1.04,3.67,3.42],[-.57,3.56,3.46],[-.12,3.59,3.45],[.5,3.796,3.44],[1.16,4.74,3.37]],.034);
      tube('oxide',[[-1.93,5.33,3.29],[-1.61,4.56,3.34],[-1.36,4.19,3.38],[-1.04,3.86,3.47],[-.54,3.59,3.48],[-.05,3.53,3.43],[.89,3.31,3.37]],.023);
    }
  }
  // Individual low, irregular spalls with broad facets at impact points.
  function rubble(x,y,z,l,w,h,asphalt=false){
    const n=5+Math.floor(rand()*3), spin=rand()*Math.PI;
    const bottom=[],top=[];
    for(let k=0;k<n;k++){
      const a=k*2*Math.PI/n+spin+(rand()-.5)*.39,r=.38+rand()*.22;
      const u=r*l*Math.cos(a),v=r*w*Math.sin(a);
      bottom.push([x+u,y,z+v]);
      top.push([x+u*.69+.11*l,y+h*(.26+rand()*.59),z+v*.71]);
    }
    const face=asphalt?'scar':pick(['cast','edge','dent','slat']);
    flat(face,bottom,[0,-1,0]);
    band(face,bottom,top);
    const crest=[x+.09*l,y+h,z+.08*w];
    for(let k=0;k<n;k++)tri(asphalt?'road':pick(['newBreak','edge','cast','dent']),top[k],top[(k+1)%n],crest,Y);
  }
  part('Impact debris');
  for(const [x,z,l,w,h] of [[8.55,3.47,1.27,1.66,.76],[8.61,-2.6,1.32,1.48,.61],[9.34,.81,1.17,1.58,.44],[.43,3.31,1.23,1.01,.71],[1.52,2.69,1.4,1.43,.48],[-1.65,2.28,1.37,1.22,.56],[-5.2,-1.91,.88,1.71,.73],[-3.45,2.19,1.74,1.04,.32],[-.47,-2.27,1.5,1.83,.55]])rubble(x,0,z,l,w,h);
  for(const [cx,cz,n] of [[9.1,3.59,16],[9.58,-.67,17],[8.79,-3.25,13],[.55,3.44,18],[-1.52,-2.1,15],[-4.13,2.59,13]]){
    for(let i=0;i<n;i++){
      const a=i*2.39,l=.11+.67*rand()**2,d=.48+rand()**.66;
      rubble(cx+Math.cos(a)*d,0,cz+Math.sin(a)*d*.868,l,l*(.48+rand()*.73),l*(.29+rand()*.47),i%4===1);
    }
  }
  for(const slope of [false,true]){
    part(slope?'Loose asphalt on ramp':'Fracture spalls',slope?[rampX,rampY,0]:[0,level,0],slope?-theta:0);
    for(const z of [-2.56,-.81,1.79,2.79]){
      for(let i=0;i<6;i++){
        const x=(slope?1.14:-1.13)+(rand()-.5)*.64,d=.072+rand()**2*.34;
        rubble(x,.001,z+rand()-.6,d,d*.92,d*.35,i%3!==0);
      }
    }
  }
  for(const {group,faces} of parts){
    for(const [m,pos] of Object.entries(faces)){
      const geom=new T.BufferGeometry();
      geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geom.computeVertexNormals();
      const uv=[];
      const normals=geom.attributes.normal.array;
      for(let i=0;i<pos.length;i+=3){
        const x=Math.abs(normals[i]),y=Math.abs(normals[i+1]),z=Math.abs(normals[i+2]);
        if(x>=y&&x>=z)uv.push(pos[i+2],pos[i+1]);
        else if(y>=z)uv.push(pos[i],pos[i+2]);
        else uv.push(pos[i],pos[i+1]);
      }
      geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      const mesh=new T.Mesh(geom,mats[m]);
      mesh.name=group.name+' / '+m;
      group.add(mesh);
    }
  }
  const pivot=new T.Box3().setFromObject(root,true).getCenter(new T.Vector3());
  for(const piece of root.children){
    piece.position.x-=pivot.x;
    piece.position.z-=pivot.z;
  }
  return root;
}
