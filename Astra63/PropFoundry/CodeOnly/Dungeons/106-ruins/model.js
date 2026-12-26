import * as THREE from 'three';

// 폐허 벽 모서리 • Elbow pivot (0,0,0). Half-metre courses, one-metre wall.
// Both open cuts are on the 2 m grid, down the negative X and Z arms.
export const view = [.82,.54,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '폐허 벽 모서리';
  let seed = 102947;
  const rnd = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0) / 4294967296;
  const span = (a,b) => a + rnd()*(b-a);
  const pick = a => a[Math.floor(rnd()*a.length)];
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const color = (hex,k=1) => new THREE.Color(hex).multiplyScalar(k);
  const mix = (a,b,k) => a.clone().lerp(b,k);
  const bin = (name,roughness=1,both=false) => ({name,roughness,both,p:[],n:[],c:[],uv:[]});
  const rock = bin('Weathered warm limestone',.92);
  const join = bin('Recessed dark lime mortar');
  const green = bin('Soft cushion moss',1,true);
  const leaf = bin('Glossy ivy and wall ferns',.72,true);

  function tri(batch,a,b,c,base,grades=[1,1,1],inside) {
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq() < 1e-14) return;
    n.normalize();
    if(inside && n.dot(a.clone().sub(inside))<0) {
      [b,c]=[c,b]; grades = [grades[0],grades[2],grades[1]]; n.negate();
    }
    const axis = Math.abs(n.y) > Math.max(Math.abs(n.x),Math.abs(n.z)) ? 'y'
      : Math.abs(n.x)>Math.abs(n.z) ? 'x' : 'z';
    [a,b,c].forEach((v,i)=>{
      batch.p.push(v.x,v.y,v.z); batch.n.push(n.x,n.y,n.z);
      const m = grades[i];
      batch.c.push(base.r*m,base.g*m,base.b*m);
      batch.uv.push(axis==='x'?v.z:v.x,axis==='y'?v.z:v.y);
    });
  }
  function quad(batch,a,b,c,d,col,q=[1,1,1,1],inside) {
    tri(batch,a,b,c,col,[q[0],q[1],q[2]],inside);
    tri(batch,c,d,a,col,[q[2],q[3],q[0]],inside);
  }

  const pos = (side,x,y,z) => side ? vec(z,y,x) : vec(x,y,z);
  // Hewn perimeter stations. The cutter can bite deeper into either arris.
  function block(s,l,r,y,h0,h1=h0,d=.5,kind='wall') {
    const broken = h0 !== h1, quoin = r>0;
    l+=l===-2?0:.009;
    r-=quoin?0:.009;
    const width=r-l, b=Math.min(.073,Math.min(h0,h1)*.21)*span(.83,1.14);
    const dawn=span(-.026,.026),fall=broken?span(-.075,.075):0;
    const height = (x,z) => y + h0 + (h1-h0)*(x-l)/width + fall*z;
    const stone=color(pick(kind==='base'?['#817c70','#928a7a','#827f78']:
      ['#99927f','#aca797','#aaa08b','#928e82','#958e7e','#a7a394','#a0937d','#8c8c82']),span(.94,1.05));
    const world=(x,y,z)=>pos(s,x,y+(kind==='cap'? .171*(z-.43):0),z);
    const center=world((l+r)/2,y+(h0+h1)/4,0);
    const depth=d+(kind==='base'?0:span(-.014,.01));
    const cut=()=>Math.min(width*.18,span(.043,.13));
    const corners=[
      [l+cut(),-depth],[r-cut(),-depth],[r,-depth+cut()],[r,depth-cut()],
      [r-cut(),depth],[l+cut(),depth],[l,depth-cut()],[l,-depth+cut()]
    ];
    const stations=[];
    corners.forEach(([x,z],i)=>{
      const [xx,zz]=corners[(i+1)%8];
      const bite=i%2===0 && rnd()<.63 && Math.hypot(x-xx,z-zz)>.34;
      const mid=span(.28,.74), w=span(.06,.17);
      const steps= i%2 ? [0] : bite?[0,mid-w,mid,mid+w]:[0,mid];
      const fromTop=rnd()<.59;
      for (const t of steps) {
        const xx0=THREE.MathUtils.lerp(x,xx,t), zz0=THREE.MathUtils.lerp(z,zz,t);
        const nick=bite && t===mid ? b*span(.6,1.8) : 0;
        const bottom=b*span(.59,1.12)+(fromTop?0:nick), top=b*span(.55,1.19)+(fromTop?nick:0);
        const dx=(xx0-(r+l)/2)/(width*.5), dz=zz0/d;
        const x0=xx0+(xx0===-2?0:span(-.009,.005)), z0=zz0+span(-.01,.006);
        const bot=y+(y===0?0:span(.003,.015)),cap=height(xx0,zz0)+span(-.022,.004);
        const by=bot+Math.min(bottom,(cap-bot)*.43);
        const ty=cap-Math.min(top,(cap-bot)*.46);
        const baseInset=Math.min(bottom*.77,width*.16), upperInset=Math.min(top*.86,width*.16);
        const v=[
          world(x0-baseInset*dx,bot,z0-baseInset*dz),
          world(x0,by,z0),
          world(x0+(x0===-2?0:dawn*.4),ty,z0+span(-.014,.009)),
          world(x0-upperInset*dx,cap,z0-upperInset*dz)
        ];
        const shade = span(.91,1.04);
        const grades=[.55, y===0?.65:.84,1.02,1.13].map(g=>shade*g);
        stations.push({v,grades,x:x0,z:z0});
      }
    });
    const down=world((l+r)/2,y+.002,0),up=world((l+r)/2,height((l+r)/2,0)+.006,0);
    // The narrow inset beds close through-joints without lifting broken stones.
    const seat = (x,z,hh) => world(THREE.MathUtils.lerp(x,(l+r)/2,.12),hh,z*.85);
    for(let i=0;i<stations.length;i++) {
      const a=stations[i],k=stations[(i+1)%stations.length];
      for(let j=0;j<3;j++) {
        const stoneTone=stone.clone().multiplyScalar(span(.97,1.032)*(j===2?1.075:1));
        quad(rock,a.v[j],k.v[j],k.v[j+1],a.v[j+1],stoneTone,
          [a.grades[j],k.grades[j],k.grades[j+1],a.grades[j+1]],center);
      }
      tri(rock,a.v[0],k.v[0],down,stone,[.74,.74,.68],center);
      tri(rock,a.v[3],k.v[3],up,stone,[a.grades[3],k.grades[3],.98],center);
      if(y>0) {
        const tone=color('#564f43');
        const lo = Math.max(0,y-.062),hi=y+.066;
        const u=seat(a.x,a.z,lo),v=seat(k.x,k.z,lo);
        quad(join,u,v,seat(k.x,k.z,hi),seat(a.x,a.z,hi),tone,[.8,.8,1,1],center);
        tri(join,u,v,world((l+r)*.5,lo,0),tone,[1,1,1],world((l+r)*.5,y,0));
      }
    }
    // A broken seam with a narrow edge of fresh stone catches raking light.
    if(kind==='wall' && width>.61 && h0+h1>.77 && rnd()<.81) {
      const u=span(.27,.71), v=span(-.17,.17);
      const strip=stations.filter(p=>p.z>depth-.025).sort((p,q)=>p.x-q.x);
      if(strip.length>=2) {
        const project=(x,h)=>{
          const i=THREE.MathUtils.clamp(strip.findIndex(p=>p.x>x),1,strip.length-1);
          const p=strip[i-1],q=strip[i],t=THREE.MathUtils.clamp((x-p.x)/(q.x-p.x),0,1);
          return mix(mix(p.v[1],q.v[1],t),mix(p.v[2],q.v[2],t),h).add(world(0,0,.006));
        };
        let x=l+width*u;
        const path=[project(x,1)];
        for(let j=0;j<5;j++) {
          x+=span(-.055,.055)+v*.2;
          path.push(project(x,1-(j+1)*.176)); 
        }
        path.forEach((a,j)=>{
          if(!j) return;
          const prev=path[j-1],w=.017*(1-j/6);
          const delta=world(w,0,0);
          quad(join,prev,a,a.clone().add(delta),prev.clone().add(delta),color('#5d5141'),[1,1,1,1],center);
          if(j===2 && s) {
            const branch=a.clone().add(pos(s,-.061,-.039,.001));
            tri(join,a,branch,a.clone().add(delta),color('#655a49'),[1,.92,1],center);
          }
        });
      }
    }
    return {s,l,r,depth,height:(x,z)=>height(x,z)+(kind==='cap'?.171*(z-.43):0)};
  }

  function tuft(s,x,y,z,sz=1,n=9) {
    for(let i=0;i<n;i++) {
      const phi=i*2.4, ang=Math.sin(phi), c=Math.cos(phi);
      const root=pos(s,x+ang*.038*sz,y-.024,z+c*.034*sz);
      const vx=pos(s,ang,0,c),wide=pos(s,-c,0,ang);
      const reach=sz*span(.09,.25),h=sz*span(.11,.28),width=sz*span(.014,.031);
      const at=t=>root.clone().addScaledVector(vx,reach*t*t).add(vec(0,h*(t+Math.sin(t*3.1)*.31),0));
      const col=color(pick(['#8aab43','#bbc058','#709b40','#a1ac41']));
      let a=root,b=root;
      for (let j=1;j<=4;j++) {
        const t=j*.25, m=at(t),r=width*Math.sin(t*Math.PI);
        const u=m.clone().addScaledVector(wide,-r),v=m.clone().addScaledVector(wide,r);
        quad(leaf,a,b,v,u,col,[t*.9+.09,t*.9+.24,t+.58,t+.42]);
        a=u;b=v;
      }
    }
  }

  function cushion(bl,offset,radius=.4,front=1) {
    const {s,l,r,depth,height}=bl;
    const cx=THREE.MathUtils.lerp(l,r,offset),d=depth*front;
    const left=Math.max(cx-radius,l+.05),right=Math.min(cx+radius,r-.05);
    const col=color(pick(['#6d8638','#728438','#768737','#657d38']));
    let prev;
    for(let i=0;i<=13;i++) {
      const t=i/13,x=THREE.MathUtils.lerp(left,right,t);
      const shape=Math.sin(t*Math.PI)**.52;
      const lo=height(x,d);
      const width=shape*span(.25,.52);
      const drop=span(.06,.13)+shape*span(.02,.117);
      const slice=[
        pos(s,x,height(x,d-front*width)-.032,d-front*width),
        pos(s,x,height(x,d-front*width*.65)+.035*shape,d-front*width*.65),
        pos(s,x,lo+span(.03,.068)*shape,d-.05*front),
        pos(s,x,lo-.047,d+.023*front),
        pos(s,x,lo-drop,d+span(.002,.025)*front),
        pos(s,x,lo-drop-.024,d-front*.054)
      ];
      const q=[.66,1.13,1.24,.92,.65,.45].map(v=>v*span(.91,1.09));
      if(prev) for(let j=0;j<5;j++) {
        quad(green,prev.slice[j],slice[j],slice[j+1],prev.slice[j+1],col,
             [prev.q[j],q[j],q[j+1],prev.q[j+1]]);
      }
      prev={slice,q};
    }
    tuft(s,cx,height(cx,d*.61),d*.61,span(.57,.9));
  }
  function ivy(s,x,y,z,len,sweep,count,size=.14) {
    const phi=span(0,6),front=Math.sign(z);
    const at=t=>pos(s,x+sweep*t+.043*Math.sin(t*7+phi),y-t*len,z+(.028*Math.sin(t*5+phi)+.028)*front);
    const nodes=Array.from({length:count+2},(_,i)=>at(i/(count+1)));
    const dark=color('#45602a');
    for(let i=1;i<nodes.length;i++) {
      const w=pos(s,.014,0,0);
      const a=nodes[i-1],b=nodes[i];
      quad(leaf,a,b,b.clone().add(w),a.clone().add(w),dark);
      const t=i/nodes.length,sign=i%2?-1:1;
      const spanLeaf=size*span(.74,1.36)*(1-.54*t);
      const bend=sign*span(.25,1.18);
      const along=pos(s,Math.sin(bend),-Math.cos(bend),front*span(.23,.61)).normalize();
      const wide=pos(s,Math.cos(bend),Math.sin(bend),span(-.29,.29)).normalize();
      const p=(u,v,w)=>b.clone().addScaledVector(along,u*spanLeaf)
          .addScaledVector(wide,v*spanLeaf).add(pos(s,0,0,front*w*spanLeaf));
      const tone=color(pick(['#4b792c','#5f9135','#91a541','#6b972d','#51843b','#97ae4b']),span(.82,1.08));
      const mid=p(.39,0,.17),end=p(1,0,.065);
      for(const k of [-1,1]) {
        const a1=p(-.08,.265*k,.078),a2=p(.21,.47*k,.015),a3=p(.52,.31*k,.093);
        const f=k>0?1:.78;
        tri(leaf,b,a1,mid,tone,[.58,.89*f,.95]);
        tri(leaf,mid,a1,a2,tone,[1.13,.94*f,1.04*f]);
        tri(leaf,mid,a2,a3,tone,[1.16,1.04*f,.88*f]);
        tri(leaf,mid,a3,end,tone,[1.15,.88*f,1.29]);
        tri(leaf,b,mid,p(.42,k*.036,.158),tone,[.8,1.55,1.15]);
      }
    }
  }

  // Alternating through-stones bind the two faces. Ledges stay on the ruins.
  for(const [s,cuts] of [[0,[-2,-1.16,-.39,.55]],[1,[-2,-1.23,-.55]]]) {
    for(let i=1;i<cuts.length;i++)
      block(s,cuts[i-1],cuts[i],0,.34,.34,.55,'base');
  }
  for(const [s,cuts] of [[1,[-2,-.96,.57]],[0,[-2,-1.37,-.57]]]) {
    for(let i=1;i<cuts.length;i++)
      block(s,cuts[i-1],cuts[i],.34,.16,.16,.57,'base');
  }
  const a=block(0,-2,-1.32,.5,.135,.34);
  block(0,-1.32,-.5,.5,.5);
  block(1,-2,-1.31,.5,.39,.5);block(1,-1.31,-.58,.5,.5);
  block(1,-.58,.5,.5,.5);
  const b=block(1,-1.81,-1.26,1,.15,.405);
  block(1,-1.26,-.5,1,.5);
  const c=block(0,-1.4,-.39,1,.48);
  block(0,-.39,.5,1,.5);
  const d=block(0,-1.18,-.5,1.5,.14,.45);
  block(1,-1.26,-.59,1.5,.31,.5);block(1,-.59,.5,1.5,.5);
  const e=block(1,-1.036,-.5,2,.17,.44);
  const f=block(0,-.84,.5,2,.37,.5);
  const g=block(1,-.641,.495,2.5,.27,.49);
  const h=block(0,-.35,.41,2.98,.134,.32,.396,'cap');

  cushion(a,.52,.26);cushion(b,.58,.2);cushion(c,.31,.27);
  cushion(d,.63,.35,-1);cushion(e,.54,.24);
  cushion(f,.24,.38);cushion(g,.69,.33,-1);cushion(h,.65,.29);
  ivy(0,-.491,2.44,.504,1.14,-.12,15,.163);
  ivy(0,-.367,2.46,.519,.79,.14,10,.173);
  ivy(0,-.615,2.42,.516,.61,-.19,8);
  ivy(0,-1.18,1.5,.527,.54,-.065,7,.13);
  ivy(1,-.73,2.32,.515,.85,-.22,12,.14);
  ivy(1,-.799,2.3,.527,.47,.095,6,.17);
  ivy(1,.09,2.94,-.558,.98,-.18,12,.143);
  ivy(1,-.02,2.94,-.567,.61,.1,7,.132);
  tuft(0,-1.41,.496,.4,1.03);tuft(1,-1.169,1.5,.193,.73);
  tuft(1,-1.83,.95,-.296,.77);tuft(0,.05,2.85,-.35,.75);

  for (const batch of [rock,join,green,leaf]) {
    const geo=new THREE.BufferGeometry();
    for(const [key,data,n] of [['position',batch.p,3],['normal',batch.n,3],['uv',batch.uv,2],['color',batch.c,3]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:batch.roughness,
      side:batch.both?THREE.DoubleSide:THREE.FrontSide});
    mat.name=batch.name;
    const mesh=new THREE.Mesh(geo,mat);mesh.name=batch.name;root.add(mesh);
  }
  return root;
}
