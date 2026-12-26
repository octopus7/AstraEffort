import * as THREE from 'three';

export const view = [.53, .46, 1];

export function createProp() {
  const g = new THREE.Group();
  g.name = 'Split granite erratic';
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const color = c => new THREE.Color(c);
  const clamp = x => Math.min(1,Math.max(0,x));
  const {sin,cos,PI} = Math;
  let seed = 125137;
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed / 4294967296;
  }
  // Each surface is batched separately so the lichen and the soft moss
  // catch very different amounts of light from the worn mineral underneath.
  const buffers = [];
  function surface(name,roughness){
    const b = {name,roughness,p:[],n:[],c:[],uv:[]};
    buffers.push(b);
    return b;
  }
  const granite = surface('Blue grey granite and iron stain',.81);
  const vein = surface('Weathered feldspar',.68);
  const mat = surface('Velvet cushion moss',1);
  const crust = surface('Ochre and seafoam lichen',.98);
  const sprigs = surface('Russet sporophytes',.73);

  function tri(b,a,d,e,sharp=.22){
    const n = d.p.clone().sub(a.p).cross(e.p.clone().sub(a.p));
    if(n.lengthSq()<1e-16)return;
    n.normalize();
    const side=Math.abs(n.x)>Math.abs(n.z);
    const crown=Math.abs(n.y)>Math.max(Math.abs(n.x),Math.abs(n.z));
    for(const v of [a,d,e]){
      const w = v.n ? v.n.clone().lerp(n,sharp).normalize() : n;
      b.p.push(...v.p.toArray());
      b.n.push(...w.toArray());
      b.c.push(...v.c.toArray());
      b.uv.push((!crown && side ? v.p.z : v.p.x)*1.52,(crown ? v.p.z : v.p.y)*1.52);
    }
  }
  function fan(b,poly,sharp){
    for(let i=2;i<poly.length;i++)tri(b,poly[0],poly[i-1],poly[i],sharp);
  }
  function clip(poly,key,level,sign=1){
    const out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i], b=poly[(i+1)%poly.length];
      const x=(a[key]-level)*sign,y=(b[key]-level)*sign;
      if(x>=0)out.push(a);
      if((x>=0)!=(y>=0)){
        const t=x/(x-y);
        out.push({p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize(),
          c:a.c.clone().lerp(b.c,t),m:a.m+(b.m-a.m)*t,[key]:level});
      }
    }
    return out;
  }

  const grain = (x,y,z)=>.46*sin(3.1*x+1.9*y+2.7*z+sin(3.4*z-x))
    +.32*cos(1.8*x-3.6*y+2.2*z+sin(4*x+y))+.22*sin(3.4*x+2.7*y-2.1*z);
  const merge = (a,b,r)=>Math.max(a,b)+.25*r*Math.pow(Math.max(1-Math.abs(a-b)/r,0),2);
  const unit = new THREE.IcosahedronGeometry(1,0).getAttribute('position');
  function tuft(batch,p,n,width,depth,height,c,turn=0) {
    const u=(Math.abs(n.y)<.91?V(0,1,0):V(1,0,0)).cross(n).normalize().applyAxisAngle(n,turn);
    const v=n.clone().cross(u);
    const vertices=[];
    for(let i=0;i<unit.count;i++){
      const a=unit.getX(i),b=unit.getY(i),h=unit.getZ(i);
      const q=p.clone().addScaledVector(u,a*width).addScaledVector(v,b*depth).addScaledVector(n,h*height);
      const norm=u.clone().multiplyScalar(a).addScaledVector(v,b).addScaledVector(n,h*1.25).normalize();
      vertices.push({p:q,n:norm,c:c.clone().multiplyScalar(.89+.22*h)});
      if(i%3===2){tri(batch,...vertices,.38);vertices.length=0;}
    }
  }
  function stalk(p,n) {
    const axis = n.clone().multiplyScalar(.4).add(V(random()-.5,1,random()-.5)).normalize();
    const end=p.clone().addScaledVector(axis,.047+.071*random());
    const u=axis.clone().cross(V(0,0,1)).normalize(),v=axis.clone().cross(u);
    const ring=(a,r,c)=>Array.from({length:5},(_,i)=>{
      const t=2*PI*i/5;
      return {p:a.clone().addScaledVector(u,r*cos(t)).addScaledVector(v,r*sin(t)),c:color(c)};
    });
    const start=ring(p,.0032,0x925828),tip=ring(end,.0023,0xe4a447);
    for(let i=0;i<5;i++){
      const j=(i+1)%5;
      tri(sprigs,start[i],start[j],tip[j]);
      tri(sprigs,start[i],tip[j],tip[i]);
    }
    tuft(sprigs,end,axis.addScaledVector(u,1).normalize(),.008,.009,.019,color(0xe0983d));
  }
  function lichen(p,n,r){
    const base=color(random()<.38?0xe5b35e:0xb9c49a);
    const u=V(1,.18,.02).cross(n).normalize(),v=n.clone().cross(u);
    for(let k=0;k<8;k++){
      const a=2*PI*random(),s=(k===0?0:.44+random()*.61)*r;
      const w=(k===0?.6:.11+random()*.34)*r;
      const q=p.clone().addScaledVector(u,s*cos(a)).addScaledVector(v,s*sin(a)).addScaledVector(n,.0025+.002*random());
      const c=base.clone().multiplyScalar(.68+random()*.37);
      const ring=[];
      for(let i=0;i<=8;i++){
        const t=i*PI/4,rr=w*(.75+random()*.42);
        ring.push({p:q.clone().addScaledVector(u,rr*cos(t)).addScaledVector(v,rr*sin(t)),c});
      }
      ring[8]=ring[0];
      fan(crust,[{p:q.clone().addScaledVector(n,.002),n,c:c.clone().multiplyScalar(.59)},...ring],.35);
    }
  }
  const samples=[], patches=[];
  function stone(origin,rx,ry,rz,planes,split,detail) {
    // A rounded intersection of hand-cut planes, split along the same fault.
    const cuts=planes.map(([a,b,c,k])=>V(a/rx,b/ry,c/rz).multiplyScalar(1/k));
    const fault=V(1,.17,-.27).multiplyScalar(split);
    cuts.push(fault.clone().multiplyScalar(1/(split*.435-.011-fault.dot(origin))));
    cuts.push(V(0,-1/origin.y,0));
    function position(d) {
      let a=0;
      for(const h of cuts)a=merge(a,h.dot(d),.094);
      const p=d.clone().multiplyScalar(1/a).add(origin);
      const {x,y,z}=p;
      p.addScaledVector(d, .038*grain(x,y,z)+.012*grain(3*x,3*y,3*z)+.004*grain(10*x,10*y,10*z));
      if(p.y<.04)p.y=0;
      return p;
    }
    function sample(d) {
      const p=position(d);
      const a=d.clone().cross(Math.abs(d.y)>.97?V(0,0,1):V(0,1,0)).normalize();
      const b=d.clone().cross(a);
      const deriv=h=>position(d.clone().addScaledVector(h,.019).normalize())
        .sub(position(d.clone().addScaledVector(h,-.019).normalize()));
      const n=deriv(a).cross(deriv(b)).normalize();
      if(!n.lengthSq())n.set(0,-1,0);
      const {x,y,z}=p;
      const cloud=grain(x*1.47,y*1.35,z*1.77);
      const fleck=grain(x*6,y*6,z*6);
      const fine=grain(x*16,y*16,z*16);
      const faultDist=Math.abs(x+.17*y-.27*z-.435);
      const patina=clamp(y*2.6+.21+cloud*.22);
      const c=color(0x4a626e).lerp(color(0xb29f87),clamp(.40+.46*cloud+.16*fleck+.09*fine))
        .lerp(color(0x373e40),.8*(1-patina)).multiplyScalar((.74+.21*fleck+.16*fine+.26*clamp(n.y+.2))*(.58+.42*clamp(faultDist*6)));
      // Sheltered north-facing slopes keep their moss down to the toe.
      const m= (y/ry-1.42)*.73+n.y*.32+.055-.18*x+.07*z+.37*cloud+.28*fleck+.14*fine
        +.33*Math.exp(-8*faultDist)-.45*clamp((.28-y)*5);
      const q = y+.27*x+.13*z+.041*cloud+.017*fleck;
      return {p,n,c,m,q};
    }
    function moss(s){
      const {x,y,z}=s.p;
      const patch=grain(2.6*x,2.2*y,2.6*z);
      const pigment=grain(13*x,13*y,13*z);
      const t=clamp(s.m*5);
      const c=color(0x255536).lerp(color(0x93ad39),clamp(.32+.56*patch+.21*pigment+.15*s.n.y))
        .multiplyScalar((.59+.41*t)*(.79+.22*pigment+.21*s.n.y));
      const r=.012+t*(.052+.014*patch+.014*pigment);
      return {p:s.p.clone().addScaledVector(s.n,r),n:s.n,c,m:s.m};
    }
    const sphere=new THREE.IcosahedronGeometry(1,detail).getAttribute('position');
    const cache=new Map();
    const vertex=i=>{
      const d=V().fromBufferAttribute(sphere,i);
      const k=d.toArray().join(',');
      if(!cache.has(k))cache.set(k,sample(d));
      return cache.get(k);
    };
    for(let i=0;i<sphere.count;i+=3) {
      const face=[vertex(i),vertex(i+1),vertex(i+2)];
      tri(granite,...face,.53);
      const [a,b,d]=face;
      const normal=b.p.clone().sub(a.p).cross(d.p.clone().sub(a.p)).normalize();
      if(!normal.lengthSq())continue;
      const p=a.p.clone().add(b.p).add(d.p).multiplyScalar(1/3);
      if(Math.max(...face.map(s=>s.m))>=0){
        const carpet=clip(face,'m',0),top=carpet.map(moss);
        fan(mat,top,.27);
        for(let k=0;k<carpet.length;k++){
          const j=(k+1)%carpet.length;
          if(carpet[k].m===0&&carpet[j].m===0){
            const bottom=s=>({p:s.p.clone().addScaledVector(s.n,-.009),c:color(0x434824)});
            fan(mat,[bottom(carpet[k]),bottom(carpet[j]),top[j],top[k]],.72);
          }
        }
        if(top.length>=3){
          const q=top.reduce((q,s)=>q.add(s.p),V(0,0,0)).multiplyScalar(1/top.length);
          const strength=top.reduce((q,s)=>q+s.m,0)/top.length;
          samples.push({p:q,n:normal,c:top[1].c,m:strength});
        }
      } else if(p.y>.15&&normal.y>-.28&&normal.dot(a.n)>.95){
        patches.push({p,n:normal});
      }
      for(const [level,w] of [[.565,.012],[.61,.003],[1.177,.006]]){
        const stripe=clip(clip(face,'q',level-w),'q',level+w,-1);
        if(stripe.length<3)continue;
        fan(vein,stripe.map(s=>({p:s.p.clone().addScaledVector(s.n,.0016),n:s.n,
          c:s.c.clone().lerp(color(0xb7af94),.35+.16*sin(s.p.x*9+s.p.z*4))})),.5);
      }
    }
  }
  stone(V(-.32,.66,-.02),.84,.74,.83,[
    [-1,-.04,.07,1],[.18,-.04,1,.96],[-.3,.01,-1,.9],[.18,.97,.26,.92],
    [-.75,.75,.1,1.09],[-.74,-.43,.48,1.03],[-.48,.3,.92,1.04],
    [-.79,.31,-.68,1.1],[.58,.72,-.52,1.11],[.85,-.04,-.78,1.14],
    [.43,.66,.91,1.08],[.33,-.39,.93,1.04],[.02,-.75,-.66,1.08],[-.59,-.81,-.14,1.02],
    [.9,.09,.46,1.05]
  ],1,15);
  stone(V(.735,.438,-.04),.53,.57,.74,[
    [1,.23,.01,.89],[.32,.07,1,.94],[.18,.98,.31,.86],[-.18,-.14,-1,.94],
    [.64,.7,-.67,1.07],[.85,-.46,.26,.99],[-.26,.57,.81,.92],
    [.76,.18,.72,1.03],[.76,-.43,-.53,1.02],[.09,-.74,.65,.97],
    [.66,.77,.25,.97],[.2,.61,-.8,1.02]
  ],-1,11);
  for(let i=0;i<355;i++){
    const {p,n,c,m}=samples[Math.floor(random()*samples.length)];
    const r=(m<.08?.019:.013)+random()**2*.048;
    const tint=c.clone().lerp(color(0x97ae3c),random()*.49);
    tuft(mat,p,n,r,r*(.64+random()*.62),.53*r,tint,random()*6.28);
  }
  for(let i=0;i<41;i++){
    const {p,n}=patches[Math.floor(random()*patches.length)];
    lichen(p,n,.016+.045*random());
  }
  const crown=samples.filter(s=>s.n.y>.78&&s.m>.2);
  for(let j=0;j<6;j++){
    const {p,n}=crown[Math.floor(random()*crown.length)];
    for(let i=0;i<6;i++){
      const q=p.clone().add(V((random()-.5)*.07,-.016,(random()-.5)*.07));
      stalk(q,n);
    }
  }
  function mottling(moss) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const ctx=canvas.getContext('2d');
    const pixels=ctx.createImageData(512,512);
    const noise = Array.from({length:262144},()=>random()-.5);
    const at=(x,y)=>noise[(x&511)+((y&511)<<9)];
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const t=(x+512*y)*4;
      const a=at(x,y),b=at(x>>1,y>>1),c=at(x>>2,y>>2);
      const light=moss ? 215+57*a+36*b+31*c : 239+26*a+12*b+8*c;
      pixels.data[t]=light;
      pixels.data[t+1]=light;
      pixels.data[t+2]=light;
      pixels.data[t+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    for(let i=0;i<(moss ? 3800:1500);i++){
      const x=random()*512,y=random()*512,r=(moss ? 4:2)*random()+.45;
      ctx.fillStyle=random()>.35?'rgba(255,255,235,0.45)':'rgba(54,49,39,0.21)';
      ctx.beginPath();ctx.ellipse(x,y,r,r*.57,random()*PI,0,2*PI);ctx.fill();
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.name=moss ? 'Moss leaf mottling':'Feldspar grains';
    return tex;
  }
  for(const b of buffers) {
    const geo = new THREE.BufferGeometry();
    for(const [key,data] of [['position',b.p],['normal',b.n],['color',b.c]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(data,3));
    const material = new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,vertexColors:true});
    if(b===granite||b===mat){
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      if(typeof document!=='undefined')material.map=mottling(b===mat);
    }
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=b.name;
    g.add(mesh);
  }
  const center=new THREE.Box3().setFromObject(g,true).getCenter(V());
  for(const mesh of g.children)mesh.geometry.translate(-center.x,0,-center.z);
  return g;
}
