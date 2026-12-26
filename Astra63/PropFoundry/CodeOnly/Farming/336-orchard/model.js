import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const v = (x,y,z) => new THREE.Vector3(x,y,z);
const X = v(1,0,0), Y = v(0,1,0), Z = v(0,0,1);
const tau = 2*Math.PI;
const mix = (a,b,t) => a + (b-a)*t;
const samples = (n, fn) => Array.from({ length:n+1 }, (_,i) => fn(i/n,i));
function randomStream(seed) {
  return () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
}

// Long, tapered brush marks, growth lines and occasional closed knots in the timber.
function timber(paint = false) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const w = canvas.width = 1024, h = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const rand = randomStream(paint ? 311 : 1597);
  ctx.fillStyle = paint ? '#74934d' : '#ebdfcc';
  ctx.fillRect(0,0,w,h);
  const marks = [[198,59,35,11],[681,186,48,13],[838,86,24,7],[368,223,29,8]];
  function wave(x,y) {
    let f = 3*Math.sin(.019*x+y*.085)+2*Math.sin(.035*x-y*.025);
    for (const [cx,cy,a,b] of marks) {
      const dy = (y-cy)/b, dx = (x-cx)/a;
      f += b*dy*1.8*Math.exp(-.68*(dx*dx+dy*dy));
    }
    return f;
  }
  function streak(x,y,l,r,ink) {
    ctx.fillStyle = ink; ctx.beginPath();
    const n = Math.ceil(l/9)+3, phase = 6*rand();
    for (const side of [-1,1]) for (let i=0;i<=n;i++) {
      const t = side<0 ? i/n : 1-i/n;
      const u = x+l*t;
      const d = Math.sin(Math.PI*t)**.64*(.9+.12*Math.sin(.21*u+phase));
      ctx.lineTo(u,y+wave(u,y)+d*r*side);
    }
    ctx.closePath(); ctx.fill();
  }
  for (let i=0;i<145;i++) {
    streak(-200+rand()*1200,rand()*h,140+rand()*740,1+rand()**3*9,
      i%2 ? 'rgba(255,251,218,.19)' : 'rgba(79,45,31,.10)');
  }
  for (const [cx,cy,a,b] of marks) {
    for(let i=5;i>0;i--) {
      ctx.beginPath();
      ctx.ellipse(cx,cy,a*.16*i,b*.16*i,-.05,0,tau);
      ctx.fillStyle = i%2 ? 'rgba(69,31,20,.35)' : 'rgba(246,225,176,.35)';
      ctx.fill();
    }
  }
  if(paint) for(let i=0;i<95;i++){
    const x = rand()*w-50, y = i%3 ? Math.floor(rand()*5)*64 + rand()*20-10 : rand()*h;
    const l = 20+rand()**1.8*190, r = .5+rand()**2*6;
    streak(x,y,l,r+1.3,'#4c5c33');
    streak(x+3,y-.4,l*.91,r,'#b08254');
    streak(x+rand()*20,y-1,l*.75,.8,'#dfae75');
  }
  for(let i=0;i<515;i++){
    streak(rand()*1190-140,rand()*h,10+rand()**2*250,.3+rand()**3*1.7,
      i%3 ? 'rgba(64,26,13,.23)' : 'rgba(255,240,206,.46)');
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function workshop(seed) {
  const rand = randomStream(seed), bins = new Map();
  function mat(name,color,roughness=.77,metalness=0,map=null) {
    return new THREE.MeshStandardMaterial({ name,color,roughness,metalness,map,vertexColors:true });
  }
  function add(g,m,shade=1) {
    if(!g.attributes.color) {
      const colors = new Float32Array(g.attributes.position.count*3).fill(shade);
      g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    }
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(g);
  }
  function finish(name) {
    const group = new THREE.Group();
    group.name = name;
    for (const [m,parts] of bins) {
      const mesh = new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name = m.name;
      group.add(mesh);
    }
    return group;
  }
  // Closed lofts with independent face strips, smooth along the length and crisp at the bevels.
  function loft(m,frames,shape,{shade=1,wrap=1,band=.34,light=()=>1}={}) {
    const g = new THREE.BufferGeometry();
    const p=[],uv=[],tint=[],idx=[];
    const n=shape.length, end=frames.length-1;
    const start = rand()*(1-wrap), v0 = rand()*(1-band);
    const distances = frames.map(([c],i) => i ? c.distanceTo(frames[i-1][0]) : 0);
    for(let i=1;i<=end;i++) distances[i] += distances[i-1];
    const rings = frames.map(([c,u,b])=>shape.map(([a,d])=>c.clone().addScaledVector(u,a).addScaledVector(b,d)));
    const flip = frames[0][1].clone().cross(frames[0][2]).dot(frames[1][0].clone().sub(frames[0][0]))<0;
    function vert(pt,u,b,s){
      p.push(pt.x,pt.y,pt.z); uv.push(u,b); tint.push(s,s,s);
    }
    function face(a,b,c){ if(flip) idx.push(a,c,b); else idx.push(a,b,c); }
    for(let j=0;j<n;j++) {
      const k=(j+1)%n, base=p.length/3;
      const axis = Math.abs(shape[j][0]-shape[k][0])>Math.abs(shape[j][1]-shape[k][1]) ? 0 : 1;
      for(let i=0;i<=end;i++){
        for(const q of [j,k]){
          const t=distances[i]/distances[end];
          vert(rings[i][q],start+t*wrap,v0+band*(shape[q][axis]+1)/2,
            shade*(frames[i][3]??1)*light(t,shape[q],j));
        }
        const b=base+2*i;
        if(i<end) {face(b,b+1,b+2); face(b+1,b+3,b+2);}
      }
    }
    for(const i of [0,end]){
      const b=p.length/3;
      for(let j=0;j<n;j++){
        vert(rings[i][j],.5+shape[j][0]*.05,.5+shape[j][1]*.1,.69*shade);
      }
      for(let j=1;j<n-1;j++) i===end ? face(b,b+j,b+j+1) : face(b,b+j+1,b+j);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    g.setIndex(idx); g.computeVertexNormals(); add(g,m);
  }
  function rect(a=.14,b=.14) {
    return [[-1+a,-1],[1-a,-1],[1,-1+b],[1,1-b],[1-a,1],[-1+a,1],[-1,1-b],[-1,-1+b]];
  }
  function beam(m,a,b,width,depth,axis=Z,bevel=.008,options={}) {
    const dir=b.clone().sub(a), length=dir.length(); dir.normalize();
    const u=axis.clone().addScaledVector(dir,-dir.dot(axis)).normalize();
    const cross=dir.clone().cross(u);
    const r=Math.min(bevel,width*.32,depth*.32,length*.2);
    const frames=[0,r,length-r,length].map((d,i)=>{
      const f=i===0||i===3 ? r*.8 : 0;
      return [a.clone().addScaledVector(dir,d),u.clone().multiplyScalar(width/2-f),cross.clone().multiplyScalar(depth/2-f),f ? .84 : 1];
    });
    loft(m,frames,rect(2*r/width,2*r/depth),options);
  }
  function turned(m,a,b,profile,sides=10,opts={}) {
    const dir=b.clone().sub(a).normalize();
    const u=dir.clone().cross(Math.abs(dir.y)<.97 ? Y : Z).normalize(), cross=dir.clone().cross(u);
    const frames=profile.map(([t,r,s])=>[a.clone().lerp(b,t),u.clone().multiplyScalar(r),cross.clone().multiplyScalar(r),s]);
    loft(m,frames,Array.from({length:sides},(_,i)=>[Math.cos(i*tau/sides),Math.sin(i*tau/sides)]),opts);
  }
  function tube(m,path,radius,steps,sides=7,shade=1) {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),steps,radius,sides,false);
    add(g,m,shade);
  }
  return {rand,mat,loft,rect,beam,turned,tube,finish,add};
}

// 과수원 가지 사다리 · a freestanding tripod for straddling orchard branches.
// The two climbing feet and the extended rear pole all sit at Y=0.
export const view = [1.06,.45,1];

export function createProp() {
  const {rand,mat,loft,rect,beam,turned,tube,finish} = workshop(336);
  const grain=timber(), paint=timber(true);
  const bark=mat('Peeled sweet chestnut',0xb27b44,.78,0,grain);
  const sap=mat('Split ash treads',0xe4b16b,.79,0,grain);
  const cut=mat('Pale branch end grain',0xe9c28b,.87,0,grain);
  const knot=mat('Dark bark and buried knots',0x704735,.85,0,grain);
  const moss=mat('Weathered pear-leaf green paint',0xe8f1d7,.71,0,paint);
  const iron=mat('Forged hinge iron',0x4d5a61,.55,.59);
  const brass=mat('Copper rivets',0xbe8241,.51,.57);
  const rope=mat('Honey coloured sisal',0xe2b272,.92);
  const hide=mat('Saddle leather foot bindings',0x85422b,.79);
  const pole=(s,y)=>{
    const t=y/2.415;
    return v(s*(.578-.412*t-.044*Math.sin(3.8*t))+.011*Math.sin(y*5.7),
      y,.665-.724*t+.021*Math.sin(3*y+s*.41));
  };
  const prop=y=>v(.013*Math.sin(y*4),y,-.723+.716*y/2.292);
  const round=Array.from({length:12},(_,i)=>[Math.cos(tau*i/12),Math.sin(tau*i/12)]);
  const radius=y=>.064-.008*y;
  function band(m,path,base,h,r,n=4,shade=1){
    const frames=samples(n,(t,i)=>{
      const a=path(base+h*t);
      const d=path(base+h*t+.01).sub(a).normalize(), across=d.clone().cross(X).normalize();
      const width=r-(i===0||i===n ? Math.min(.004,h*.24) : 0);
      return [a,v(width,0,0),across.multiplyScalar(width*1.06),1-.08*Math.cos(t*tau)];
    });
    loft(m,frames,round,{wrap:.21,band:.48,shade});
  }
  function peg(m,start,dir,r=.017,len=.014){
    turned(m,start.clone().addScaledVector(dir,-.012),start.clone().addScaledVector(dir,len),
      [[0,r],[.76,r],[1,r*.72]],9,{wrap:.06});
  }
  function wind(path,m,y,h,r,count,thickness,tilt=0){
    const points=samples(count*14,t=>{
      const a=tau*t*count;
      const x=r*Math.cos(a), z=r*Math.sin(a);
      return path(y+h*t+tilt*x).add(v(x,0,z));
    });
    tube(m,points,thickness,count*16,7);
  }
  function branch(path,isRear,s) {
    const length=isRear?2.33:2.51+s*.018;
    const form=round.map(([x,z],i)=>[x*(.962+rand()*.079),z*(.954+rand()*.08)]);
    const stations=samples(38,t=>t*length);stations.splice(1,0,.013);stations.splice(-1,0,length-.014);
    loft(isRear?knot:bark,stations.map((y,i)=>{
      const r=radius(y)*(i===0||i===stations.length-1?.86:1+.028*Math.sin(17*y+s)+.021*Math.cos(30*y));
      return [path(i===0?.005:y),v(r,0,0),v(0,0,1.07*r),.71+Math.min(.31,y*.82)];
    }),form,{band:.65,shade:isRear?1.24:.97+rand()*.15,light:(t,q,j)=>j===3||j===8?.75:j===4||j===9?1.13:1});
    // Hardened collars protect the lower bark. A little green paint survives above them.
    loft(iron,[0,.009,.077,.089].map((y,i)=>{
      const w=i===0?.069:i===3?.071:.075;
      return [path(y),v(w,0,0),v(0,0,w*1.07),i===1?1.35:1];
    }),round);
    band(hide,path,.085,.077,.07);
    band(moss,path,.16,.114,.0655,4,1.02);
    band(moss,path,.29,.025,.0665);
    const d=isRear?v(0,0,-1):v(0,0,1);
    peg(brass,path(.122).addScaledVector(d,.071),d);
    if(!isRear) {
      band(moss,path,2.047,.163,.053);
      band(moss,path,2.37,.082,.051);
      band(iron,path,2.202,.167,.054);
      band(brass,path,2.348,.021,.055);
      const tip=path(length);
      peg(cut,tip,Y,.037,.008);
    } else {
      band(iron,path,2.172,.131,.061);
      band(moss,path,2.016,.145,.051);
      band(hide,path,.66,.129,.066);
    }
    // Trimmed-off shoots, with lighter sapwood exposed in their cuts.
    for (const [y,off,front,r,l] of (isRear ?
      [[1.39,-1,-.42,.023,.082],[.456,1,.17,.022,.085]] :
      s===1?[[.559,1,.24,.024,.095],[1.655,1,-.58,.027,.121],[1.94,-.48,.84,.016,.065]]:
        [[.415,-1,.4,.029,.113],[1.29,-1,.51,.022,.105],[1.88,-1,-.48,.018,.09]])) {
      const dir=v(off,.71,front).normalize(), base=path(y);
      const end=base.clone().addScaledVector(dir,l);
      turned(knot,base,end,[[0,r*1.95],[.53,r*1.49],[.82,r],[1,r*.85]],9,{wrap:.16});
      peg(cut,end,dir,r*.72,.002);
    }
  }
  branch(prop,true,0);
  for(const s of [-1,1]) branch(y=>pole(s,y),false,s);
  // Split limbs sit in mortises. The raised outer cheeks and small pegs retain each step.
  const split=[[.74,.93],[-.75,.93],[-.98,.7],[-1,-.09],[-.77,-.63],
    [-.32,-.94],[.18,-1],[.69,-.75],[.965,-.28],[1,.65]];
  for(let j=0;j<7;j++){
    const y=.346+j*.271;
    const a=pole(-1,y),b=pole(1,y+.007*Math.sin(j*3));
    const breadth=.061+rand()*.011;
    const r=radius(y);
    loft(sap,samples(10,t=>{
      const q=a.clone().lerp(b,t); q.y+=Math.sin(t*Math.PI)*.005*Math.sin(j*4.34);
      q.z+=.011+.004*Math.sin(t*4.5);
      return [q,v(0,0,breadth*(.97+.04*Math.sin(t*9+j))),v(0,.043+.002*Math.cos(t*8+j),0),
        .69+.37*Math.sin(Math.PI*t)**.46];
    }),split,{wrap:.76,band:.43,shade:.84+rand()*.24,light:(t,q,k)=>k===0?1.13:k===1||k===9?1.22:.89+.14*q[1]});
    for (const s of [-1,1]){
      const axis=v(s,0,0), shoulder=s<0?a:b;
      const end=shoulder.clone().addScaledVector(axis,r+.022);
      turned(bark,shoulder,end,[[0,.036],[.83,.034],[1,.028]],9,{wrap:.1});
      peg(cut,end,axis,.024,.002);
      const face=shoulder.clone().add(v(0,.002,breadth+.009));
      peg(knot,face,Z,.017,.011);
      if(j===1||j===5) {
        wind(h=>pole(s,h),rope,y-.104,.062,r+.005,3,.011,.17*s);
        wind(h=>pole(s,h),rope,y+.053,.044,r+.003,2,.011,-.15*s);
        const tie=[[-.7,-.093,.041],[-.32,-.068,.064],[.12,-.03,.082],[.63,.02,.076],[.8,.05,.048],[.79,.081,.008]];
        tube(rope,tie.map(([x,dy,z])=>shoulder.clone().add(v(s*x*r,dy,z))),.0095,10,6);
      }
    }
  }
  // Shaped green crown, cross-axle and a replaceable swinging third leg.
  const center=v(0,2.273,-.015);
  turned(iron,v(-.273,center.y,center.z),v(.273,center.y,center.z),[[0,.034],[1,.034]],12);
  for(const s of [-1,1]){
    const x=s*.255;
    const axis=v(s,0,0);
    peg(iron,v(x,2.273,center.z),axis,.056,.015);
    peg(brass,v(s*.269,2.273,center.z),axis,.031,.014);
    turned(brass,v(s*.061,2.273,center.z),v(s*.086,2.273,center.z),[[0,.048],[1,.048]],10);
    const c=pole(s,2.277); c.z+=.055;
    peg(brass,c,Z,.018);
  }
  const crown=samples(11,t=>{
    const x=(2*t-1)*.289;
    return [v(x,2.173-.07*x*x,.056),v(0,0,.045),v(0,.07-.32*x*x,0),.86+.14*Math.sin(t*Math.PI)];
  });
  loft(moss,crown,rect(.22,.19),{wrap:.68,band:.51,shade:1.07});
  for (const s of [-1,1]) peg(brass,v(s*.184,2.17,.099),Z,.018);
  // Check strap and brass keeper prevent the single leg from slipping back.
  const low=.748;
  const l=pole(-1,low),r=pole(1,low);
  l.z-=.052;r.z-=.052;
  beam(bark,l,r,.052,.066,Z,.008,{wrap:.73});
  const front=l.clone().lerp(r,.5),rear=prop(.733);
  loft(hide,samples(14,t=>{
    const p=front.clone().lerp(rear,t); p.y-=.14*Math.sin(Math.PI*t);
    return [p,v(.026,0,0),v(0,.0055,0),.87+.14*Math.sin(Math.PI*t)];
  }),rect(.14,.44));
  beam(hide,front.clone().add(v(-.036,0,0)),front.clone().add(v(.036,0,0)),.072,.084,Z,.009);
  peg(brass,front.clone().add(v(0,0,.035)),Z,.013,.007);
  peg(brass,rear.clone().add(v(0,0,-.066)),v(0,0,-1),.016,.007);
  const buckle=front.clone().lerp(rear,.43);
  buckle.y-=.14*Math.sin(Math.PI*.43);
  const loop=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]];
  for(let i=0;i<4;i++) {
    const point=([sx,sz])=>buckle.clone().add(v(sx*.034,.006+sz*.004,sz*.027));
    beam(brass,point(loop[i]),point(loop[i+1]),.011,.011,Y,.002);
  }
  peg(brass,buckle,Y,.008,.011);
  return finish('과수원 가지 사다리');
}
