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
  const rand = randomStream(paint ? 179 : 805);
  ctx.fillStyle = paint ? '#347676' : '#ebdfcc';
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
    streak(x,y,l,r+1.3,'#305354');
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

// 낡은 나룻배 · single scull, 4.66 m hull; place the keel at ground level,
// or submerge approximately 0.24 m. Bow at the negative X end.
export const view = [1.01,.94,1];

export function createProp() {
  const {rand,mat,loft,rect,beam,turned,tube,finish} = workshop(4150);
  const grain = timber(), flaking = timber(true);
  const oak = mat('Sun-bleached elm decking',0xb18a64,.84,0,grain);
  const aged = mat('Salt-stained chestnut strakes',0x896045,.83,0,grain);
  const tar = mat('Pitch-soaked keel and stem timbers',0x593d32,.78,0,grain);
  const rim = mat('Hand-polished gunwales',0xc28953,.62,0,grain);
  const sea = mat('Worn verdigris green exterior paint',0xd5f3f4,.73,0,flaking);
  const iron = mat('Blackened iron pegs and crutches',0x46505a,.49,.64);
  const copper = mat('Old bronze rowlock collars',0xca8746,.46,.58);
  const cord = mat('Waxed hemp mooring line',0xc79b60,.92);
  const cordShadow = mat('Twisted hemp strands',0xa97644,.87);
  function hull(s,h,side=1) {
    const a=1-s;
    const bot=.075+.205*a**5+.110*s**5;
    const top=.741+.384*a**5+.166*s**5;
    const half=.039+3.03*a*s+.454*s**1.84;
    return v(-2.245+4.42*s+(.392*a**4-.134*s**5)*(1-h),
      mix(bot,top,h),side*half*(.687+.468*h-.155*h*h));
  }
  function strake(m,side,h,h1,z,width,shade,drift=0) {
    loft(m,samples(26,(s)=>{
      const a=hull(s,h,side), b=hull(s,h1,side);
      const offset=b.clone().sub(a).multiplyScalar(.5);
      offset.z+=side*drift;
      const center=a.lerp(b,.5); center.z+=z*side;
      return [center,v(0,0,width/2),offset,.83+.17*Math.sin(Math.PI*(.04+.92*s))];
    }), rect(.25,.1),{shade,band:.23,light:(t,q,j)=>j===0?.57:j===4?1.08:.86+.14*q[1]});
  }
  for (const side of [-1,1]) {
    for(let i=0;i<5;i++) {
      strake([tar,aged,aged,sea,sea][i],side,i/5-.008,(i+1)/5+.003,.006,.06,[.87,.74,1.02,.83,1.13][i],-.008);
    }
    strake(tar,side,.93,1.005,.012,.093,1);
    strake(rim,side,.995,1.073,.001,.129,1.06);
    strake(rim,side,.563,.602,.04,.033,.94,-.001);
  }
  // Broad transom. Its seams continue the five laps of the planking.
  for (let i=0;i<5;i++) {
    const h=(i+.5)/5, p=hull(1,h), half=p.z+.015;
    const u=v(.032,-.006,0), b=v(.013,.072,0);
    loft(i<1?tar:i<3?aged:sea,samples(4,t=>[v(p.x+.002,p.y,(2*t-1)*half),u,b,.86+.17*Math.sin(t*Math.PI)]),
      rect(.26,.13),{shade:.91+rand()*.13,wrap:.55});
  }
  const end=hull(1,1);
  beam(rim,v(end.x,end.y+.022,-.557),v(end.x,end.y+.022,.557),.125,.065,X,.011);
  // Flat bottom boards follow the rocker and taper into the stems.
  for(let j=-3;j<=3;j++){
    loft(j%2 ? aged : oak,samples(23,s=>{
      const q=hull(s,.013); const w=q.z/3.5;
      return [v(q.x,q.y,w*j),v(0,0,w*.5),v(0,.03,0),.74+.21*Math.sin(s*Math.PI)];
    }),rect(.07,.18),{shade:j%2?.81:.57,band:.22});
  }
  loft(tar,samples(26,s=>{
    const p=hull(s,0);return [v(p.x,p.y-.034,0),v(0,0,.06),v(0,.041,0)];
  }),rect(.16,.23));
  const stem=samples(9,t=>{
    const h=-.06+1.25*t;
    const p=hull(0,h);
    return [v(p.x-.023,p.y,0),v(.067,.03,0),v(0,0,.098-.02*t)];
  });
  loft(tar,stem,rect(.2,.19));
  const stemTop=stem[9][0];
  beam(rim,stemTop.clone().add(v(.008,-.017,0)),stemTop.clone().add(v(-.016,.038,0)),.169,.146,Z,.012);
  function nail(pos,axis,size=.013) {
    turned(iron,pos.clone().addScaledVector(axis,-.011),pos.clone().addScaledVector(axis,.008),
      [[0,size],[.63,size*1.1],[1,size*.71]],7,{shade:.81+.38*rand()});
  }
  for (const s of [.1,.205,.31,.405,.52,.622,.725,.848,.942]){
    const low=hull(s,.09),w=low.z-.042;
    beam(tar,v(low.x,low.y,-w),v(low.x,low.y,w),.082,.063,X,.008);
    for (const side of [-1,1]) {
      loft(aged,samples(6,t=>{
        const q=hull(s,.064+t*.936,side); q.z-=.054*side;
        return [q,v(.041,0,0),v(0,0,.039),.57+.43*t];
      }),rect(.21,.24),{wrap:.48});
      for (const i of [1,2,3,4]) {
        const q=hull(s,i*.2+.052,side); q.z+=.041*side;
        nail(q,Z.clone().multiplyScalar(side),.0128);
      }
      const head=hull(s,1.073,side);
      nail(head,Y,.014);
    }
  }
  for (const side of [-1,1]) {
    for(let i=1;i<5;i++) {
      const q=hull(1,.2*i+.062,side);
      q.x+=.034; q.z-=side*.06;
      nail(q,X);
    }
  }
  // Floor battens and three cross benches, with timber knees below the thwarts.
  for(let j=-2;j<=2;j++) {
    const from=.206+.05*Math.abs(j), to=.89-.044*Math.abs(j);
    beam(oak,v(hull(from,.2).x,.202,j*.153),v(hull(to,.2).x,.202,j*.153),
      .145,.043,Z,.009,{shade:.76+rand()*.24,band:.29});
  }
  const seatY=.592;
  for (const s of [.31,.52,.725]){
    const q=hull(s,.75),half=q.z-.075;
    beam(aged,v(q.x,.531,-half+.016),v(q.x,.531,half-.016),.161,.064,X,.011);
    for(const side of [-1,1]){
      beam(aged,v(q.x,.5,side*(half-.178)),v(q.x,.237,side*(half-.052)),.081,.071,X,.009);
    }
    for(let j=0;j<2;j++) {
      const x=q.x+(j-.5)*.169;
      const w=Math.min(hull(s+(j-1)*.076,.742).z,hull(s+j*.076,.742).z)-.044;
      beam(oak,v(x,seatY,-w),v(x,seatY,w),.165,.059,X,.009,{shade:.91+rand()*.28,wrap:.78,band:.44});
      for(const side of [-1,1]) nail(v(x,seatY+.029,side*(w-.058)),Y);
    }
  }
  // Replaceable stem guards and a short, stitched-in repair to the starboard lap.
  for (const side of [-1,1]) {
    const base=hull(1,-.005,side), crown=hull(1,.995,side);
    beam(aged,base,crown,.114,.108,X,.014,{shade:.8,wrap:.53});
    for (const h of [.117,.49,.889]){
      const q=base.clone().lerp(crown,h);
      q.x+=.056;
      nail(q,X,.017);
    }
  }
  loft(aged,samples(6,t=>{
    const a=hull(.584+.107*t,.708); a.z+=.047;
    return [a,v(0,0,.019),v(0,.066,-.006),.93+.14*Math.sin(t*Math.PI)];
  }),rect(.36,.16),{wrap:.37,shade:1.35});
  for (const t of [.596,.68]) for(const h of [.66,.755]){
    const q=hull(t,h); q.z+=.066; nail(q,Z,.012);
  }
  // Aft platform and small foredeck. The latter follows the rising sheer.
  const deck=s=>.918-s*.997;
  for (const [n,from,to,y] of [[5,.026,.225,deck],[3,.89,.988,()=>.701]]){
    for(let i=0;i<n;i++){
      const a=mix(from,to,(i+.012)/n), b=mix(from,to,(i+.988)/n);
      const qs=[a,b].map(s=>{const q=hull(s,.87); q.y=y(s);return q;});
      const half=qs[1].clone().sub(qs[0]);const d=half.z;half.z=0;half.multiplyScalar(.5);
      const c=qs[0].clone().lerp(qs[1],.5);
      loft(oak,samples(4,t=>{
        const f=2*t-1;
        return [v(c.x,c.y,c.z*f*.948),v(half.x,half.y,f*d*.473),v(0,.029,0)];
      }),rect(.094,.24),{wrap:.55,shade:.87+rand()*.26});
    }
  }
  // Paired U-shaped crutches on bronze socket plates.
  for(const side of [-1,1]){
    const q=hull(.443,1.074,side);
    beam(iron,q.clone().add(v(-.11,.006,0)),q.clone().add(v(.11,.006,0)),.133,.026,Z,.006);
    turned(copper,q,q.clone().add(v(0,.118,0)),[[0,.047],[.4,.047],[.47,.031],[1,.031]],10);
    const fork=[[-.077,.217],[-.075,.143],[-.052,.105],[0,.085],[.052,.105],[.075,.143],[.077,.217]];
    tube(iron,fork.map(([x,y])=>q.clone().add(v(x,y,0))),.019,14,8);
    for(const sign of [-1,1]) {
      const a=q.clone().add(v(sign*.077,.195,0));
      turned(copper,a,a.clone().add(v(0,.03,0)),[[0,.022],[.82,.024],[1,.019]],8);
    }
  }
  // Sculling oar laid across the thwarts. Flatten the spoon towards the tip.
  const a=v(-1.205,.66,-.491), b=v(1.52,.65,.285);
  const oar=t=>a.clone().lerp(b,t);
  const edge=b.clone().sub(a).cross(Y).normalize();
  turned(rim,a,oar(.775),[[0,.034],[.008,.041],[.018,.031],[.085,.027],[.104,.038],[.58,.037],[.9,.032],[1,.025]],12);
  for(const [s,e,m,r] of [[.086,.104,sea,.039],[.466,.556,tar,.043],[.463,.473,copper,.045],[.551,.561,copper,.045],[.708,.739,sea,.038]]){
    turned(m,oar(s),oar(e),[[0,r*.95],[.08,r],[.92,r],[1,r*.95]],12);
  }
  const blade=[[.724,.026,.031],[.763,.052,.028],[.81,.09,.025],[.92,.116,.023],[.984,.109,.018],[1,.088,.012]];
  loft(rim,blade.map(([t,w,h])=>[oar(t),edge.clone().multiplyScalar(w),v(0,h,0)]),
    rect(.1,.52),{wrap:.64,band:.55,light:(t,q)=>.88+.12*q[1]});
  for(const [s,e] of [[.927,.942],[.951,.978]]) {
    const stripe=t=>[oar(t),edge.clone().multiplyScalar(.118-(t-.92)*.114),v(0,.025-(t-.92)*.078,0)];
    loft(sea,[stripe(s),stripe(e)],rect(.1,.5),{wrap:.13,shade:1.35});
  }
  // A short bollard with a hitch and loose flaked line, held clear of the passenger space.
  const cleat=v(hull(.086,.85).x,deck(.086),0);
  turned(tar,cleat.clone().add(v(0,-.06,0)),cleat.clone().add(v(0,.231,0)),
    [[0,.058],[.79,.054],[.81,.079],[.94,.08],[1,.061]],10);
  const coil=v(hull(.177,.86).x,deck(.177)+.048,.017);
  const ropePath=samples(26,t=>cleat.clone().add(v(.077*Math.cos(2*tau*t),.07+.078*t,.077*Math.sin(2*tau*t))));
  ropePath.push(cleat.clone().add(v(.108,.122,.117)),coil.clone().add(v(-.139,.055,.128)));
  for(const p of samples(65,t=>{
    const theta=tau*(.29-3.55*t), r=.198-.136*t;
    const x=r*Math.cos(theta),z=r*Math.sin(theta);
    return coil.clone().add(v(x,-.235*x+.007*Math.sin(theta*3),z));
  })) ropePath.push(p);
  ropePath.push(coil.clone().add(v(.069,.067,-.039)),coil.clone().add(v(.18,.016,.105)),coil.clone().add(v(.225,-.134,.135)));
  tube(cord,ropePath,.0195,188,8);
  const spline=new THREE.CatmullRomCurve3(ropePath), frames=spline.computeFrenetFrames(390,false);
  const twist=samples(390,(t,i)=>spline.getPointAt(t)
    .addScaledVector(frames.normals[i],.0185*Math.cos(t*tau*73))
    .addScaledVector(frames.binormals[i],.0185*Math.sin(t*tau*73)));
  tube(cordShadow,twist,.0027,426,4);
  const result=finish('낡은 나룻배');
  const bounds=new THREE.Box3().setFromObject(result,true), center=bounds.getCenter(new THREE.Vector3());
  for(const child of result.children) child.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return result;
}
