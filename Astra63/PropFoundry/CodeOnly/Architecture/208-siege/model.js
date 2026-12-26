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
function timber() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const w = canvas.width = 1024, h = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const rand = randomStream(805);
  ctx.fillStyle = '#ebdfcc';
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

// 경비병 사다리 · top step at y=3.94 m for a 4 m walk; put the wall face
// at z=-0.312 m relative to the feet. Positive Z faces the climber.
export const view = [.485,.39,1];

export function createProp() {
  const {rand,mat,loft,rect,beam,turned,tube,finish} = workshop(208);
  const grain=timber();
  const oak=mat('Quarter-sawn walnut stiles',0x99603b,.72,0,grain);
  const ash=mat('Boot-polished ash treads',0xce9454,.65,0,grain);
  const dark=mat('Dark pegs and mortises',0x4b3028,.8,0,grain);
  const iron=mat('Hammered blue iron straps',0x445469,.45,.65);
  const edge=mat('Worn steel shoes and rolled edges',0x798ba0,.4,.7);
  const brass=mat('Aged brass fasteners',0xd59b51,.46,.64);
  const red=mat('Oxide red guard paint',0xbf4031,.67,0,grain);
  const flax=mat('Flax-cord hand grips',0xd8ad6d,.9);
  const xAt=y=>.419-.049*y/4.6;
  const stile=(side,y)=>v(xAt(y)*side,y,0);
  const rectRail=rect(.21,.18);
  function ferrule(m,s,y,h,w=.079,d=.097) {
    loft(m,[-.5,-.435,.435,.5].map((t,i)=>{
      const inset=i===1||i===2?0:Math.min(.006,h*.1);
      return [stile(s,y+t*h),v(w-inset,0,0),v(0,0,d-inset),inset?.83:1];
    }),rectRail,{wrap:.28,shade:.92+rand()*.1});
  }
  function stud(m,pt,axis,r=.021) {
    turned(m,pt.clone().addScaledVector(axis,-.005),pt.clone().addScaledVector(axis,.017),
      [[0,r],[.48,r],[.79,r*.87],[1,r*.55]],8,{shade:.81+rand()*.32});
  }
  for(const s of [-1,1]) {
    // Rounded handhold shoulders, narrower above the landing.
    const profile=[[.03,1],[.34,1],[.7,.99],[1.62,1.005],[2.4,.98],[3.24,1],[3.92,1],
      [4.028,1],[4.08,.77],[4.115,.72],[4.407,.72],[4.45,.95],[4.556,.96],[4.574,.78]];
    loft(oak,profile.map(([y,w])=>[stile(s,y),v(.07*w,0,0),v(0,0,.087*w,0),.69+Math.min(.34,y*.48)]),
      rectRail,{band:.255,light:(t,q,j)=>j%2?1.14:1});
    // Armoured feet with a broad, flanged sole and chafe bands.
    ferrule(iron,s,.154,.288,.082,.101);
    ferrule(edge,s,.026,.052,.092,.112);
    ferrule(edge,s,.286,.038,.086,.106);
    ferrule(red,s,.391,.167,.072,.09);
    ferrule(brass,s,.329,.017,.075,.093);
    ferrule(red,s,.523,.034,.073,.09);
    for(const y of [.088,.217]){
      stud(brass,v(s*xAt(y),y,.101),Z);
      stud(edge,v(s*(xAt(y)+.082),y,0),X.clone().multiplyScalar(s));
    }
    // The top is capped and wrapped in hand-spliced flax.
    ferrule(red,s,4.036,.099,.073,.09);
    ferrule(iron,s,4.107,.062,.063,.079);
    ferrule(brass,s,4.137,.026,.066,.084);
    ferrule(iron,s,4.45,.074,.072,.085);
    ferrule(red,s,4.507,.088,.073,.089);
    ferrule(iron,s,4.568,.09,.079,.098);
    ferrule(brass,s,4.543,.018,.082,.102);
    stud(brass,v(s*xAt(4.579),4.579,.097),Z);
    stud(edge,v(s*xAt(4.579),4.579,-.097),v(0,0,-1));
    const grip=samples(180,t=>{
      const y=4.143+.273*t, a=t*tau*10;
      const square=q=>Math.sign(q)*Math.abs(q)**.49;
      return stile(s,y).add(v(.059*square(Math.cos(a)),0,.071*square(Math.sin(a))));
    });
    tube(flax,grip,.014,210,7,.94+.12*rand());
    for(const h of [1.491,2.709,3.924]){
      ferrule(iron,s,h,.168);
      for(const d of [-1,1]) ferrule(edge,s,h+.081*d,.023,.082,.099);
      if(h>3) {
        ferrule(red,s,h-.174,.172,.073,.09);
        ferrule(brass,s,h-.26,.019,.075,.092);
        ferrule(red,s,h-.307,.034,.073,.09);
      }
    }
    // Three triangular, forged stand-offs bolt directly to the masonry.
    for(const y of [.196,2.709,3.924]){
      const x=s*xAt(y);
      beam(iron,v(x,y,-.079),v(x,y,-.299),.11,.073,X,.008);
      beam(iron,v(x,y-.135,-.089),v(x,y-.026,-.259),.055,.046,X,.006);
      beam(edge,v(x,y-.106,-.291),v(x,y+.106,-.291),.215,.042,X,.009);
      for(const d of [-1,1]){
        stud(brass,v(x+s*.073,y+d*.064,-.27),Z,.017);
        stud(edge,v(x-s*.073,y+d*.064,-.27),Z,.017);
      }
    }
  }
  for(let i=0;i<13;i++){
    const y=.275+i*.304, w=xAt(y), ironbound=i===4||i===8||i===12;
    const variation=.86+rand()*.25;
    const breadth=i===12?.084:.073+rand()*.004;
    // Tenoned treads with shallow depressions worn by boots and lighter edges facing up.
    const stations=[[-1,1],[-.87,1],[-.7,.99],[-.52,.945],[-.21,.914],[.036,.948],[.39,.901],[.65,.964],[.84,1],[1,1]];
    loft(ash,stations.map(([u,f])=>{
      const wear=(1-f)*.048;
      return [v((w-.056)*u,y-wear,0),v(0,0,breadth),v(0,.047-wear,0),.78+.27*(1-u*u)];
    }),rect(.18,.34),{wrap:.65,band:.36,shade:variation,light:(t,q,j)=>j%2?1.19:.94+.135*q[1]});
    for(const s of [-1,1]){
      const x=s*w;
      const tip=s*(w+.098);
      beam(dark,v(x,y,0),v(tip,y,0),.095,.068,Z,.009,{wrap:.17});
      beam(ash,v(s*(w+.083),y,0),v(tip+s*.006,y,0),.079,.055,Z,.006,{shade:.91,wrap:.1});
      for(const d of [-1,1]) {
        const axis=v(0,0,d);
        const p=v(x,y,(ironbound?.096:i===0?.101:.087)*d);
        if(ironbound) {
          stud(edge,p,axis,.038);
          stud(brass,p.clone().addScaledVector(axis,.014),axis,.022);
        } else if(i>0) {
          turned(dark,p.clone().addScaledVector(axis,-.007),p.clone().addScaledVector(axis,.006),
            [[0,.023],[.65,.023],[1,.019]],9,{wrap:.12});
          stud(i%3===2?brass:iron,p,axis,.016);
        }
      }
    }
  }
  return finish('경비병 사다리');
}
