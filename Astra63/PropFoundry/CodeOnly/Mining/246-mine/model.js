import * as THREE from 'three';

// 철광석 노두 — a bedding plane of specular hematite in broken graywacke.
// The hewn base sits flush at Y=0. X follows the long axis of the exposure.
export const view=[.51,.49,1];
const v=(...a)=>new THREE.Vector3(...a), color=c=>new THREE.Color(c);
const plus=(a,b,t)=>a.clone().addScaledVector(b,t);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const sub=(a,b)=>a.clone().sub(b);
const avg=ps=>ps.reduce((s,p)=>s.add(p),v()).multiplyScalar(1/ps.length);
const normal=ps=>sub(ps[1],ps[0]).cross(sub(ps[2],ps[0])).normalize();
const X=v(1,0,0),Y=v(0,1,0);

export function createProp(){
  const root=new THREE.Group();root.name='철광석 노두';
  let seed=609275;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const r=(a,b)=>a+(b-a)*rnd(), pick=arr=>arr[Math.floor(rnd()*arr.length)];
  const palettes=[];
  function surface(name,roughness,metalness){
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    const bin={mat,position:[],normal:[],color:[],uv:[]};palettes.push(bin);
    return bin;
  }
  const host=surface('Broken graywacke',.89,.015);
  const rust=surface('Iron oxide and ochre',.84,.065);
  const ore=surface('Steel blue specular hematite',.37,.59);
  const glint=surface('Fresh iron fracture',.28,.64);

  // Planar mapping for each cut, with a coherent cool-to-warm height grade.
  function patch(bin,col,ps,normals=null){
    if(ps.length<3)return;
    const n=normal(ps);
    if(!n.lengthSq())return;
    const u=(Math.abs(n.y)>.86?X:Y).clone().cross(n).normalize(),w=n.clone().cross(u);
    const colors=ps.map(p=>{
      const t=Math.min(1,p.y/.97);
      const c=col.clone().multiplyScalar(.68+.32*t+.055*Math.cos(4*p.x-2*p.z+5*p.y));
      if(bin===host)c.lerp(color(0x40394a),(1-t)*.2);
      return c;
    });
    for(let i=1;i<ps.length-1;i++)for(const j of [0,i,i+1]){
      const p=ps[j],m=normals?normals[j]:n;
      bin.position.push(p.x,Math.max(0,p.y),p.z);bin.normal.push(...m);
      bin.color.push(...colors[j]);bin.uv.push(p.dot(u),p.dot(w));
    }
  }

  // Construct an irregular convex stone by intersecting a set of cutting
  // planes. Shared triple intersections also give the adjacent bevel edges.
  function solid(point,base,bin,bevel,bed=null,ground=false){
    const planes=[];
    const P=(x,y,z,h)=>planes.push([v(x,y,z),h]);
    const jitter=()=>bin===host?r(-.105,.105):r(-.31,.31);
    for(const s of [-1,1]){
      P(s,r(.02,.15),jitter(),1);
      P(jitter(),jitter(),s,1);
    }
    if(ground)P(0,-1,0,1);
    else P(jitter(),-1,jitter(),1);
    P(r(-.22,.17),1,jitter(),1);
    const stone=bin===host;
    for(const x of [-1,1])for(const z of [-1,1]){
      P(x,jitter(),z*r(.72,1.21),r(1.23,1.68));
      if(stone||rnd()<.55)P(x*r(.39,1),1,z*r(.4,.93),r(1.48,2.05));
    }
    if(stone)P(r(-.45,.37),1,r(.58,1.11),r(1.09,1.48));
    else P(r(-.19,.33),r(.67,1.35),1,r(1.12,1.45));
    const pts=[], faces=planes.map(()=>[]);
    for(let i=0;i<planes.length;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
      const [a,da]=planes[i],[b,db]=planes[j],[c,dc]=planes[k];
      const p=v().crossVectors(b,c),d=a.dot(p);
      if(Math.abs(d)<1e-6) continue;
      p.multiplyScalar(da).addScaledVector(v().crossVectors(c,a),db)
        .addScaledVector(v().crossVectors(a,b),dc).multiplyScalar(1/d);
      if(planes.some(([axis,h])=>p.dot(axis)>h+.000001))continue;
      for(const idx of [i,j,k])faces[idx].push(pts.length);
      pts.push({p:point(p),corners:[]});
    }
    const edges=new Map();
    for(let fi=0;fi<faces.length;fi++){
      const ids=faces[fi];
      if(ids.length<3)continue;
      const center=avg(ids.map(i=>pts[i].p)),x=sub(pts[ids[0]].p,center).normalize();
      const n=normal(ids.map(i=>pts[i].p));
      if(n.dot(sub(center,point(v())))<0)n.negate();
      const y=n.clone().cross(x);
      const angle=i=>Math.atan2(sub(pts[i].p,center).dot(y),sub(pts[i].p,center).dot(x));
      ids.sort((a,b)=>angle(a)-angle(b));
      const ring=ids.map(i=>{
        const p=pts[i].p;
        const q=mix(p,center,Math.min(.33,bevel/p.distanceTo(center)));
        pts[i].corners.push({p:q,n});
        return q;
      });
      const k=stone?r(.87,1.09):r(.73,1.23);
      const tint=base.clone().multiplyScalar(k*(1+.125*n.y));
      for(let i=0;i<ids.length;i++){
        const j=(i+1)%ids.length;
        const code=Math.min(ids[i],ids[j])*1000+Math.max(ids[i],ids[j]);
        const prev=edges.get(code);
        if(prev){
          const a=prev.a,b=prev.b,c=ring[i],d=ring[j];
          const q=[b,a,d,c];
          const ns=[prev.n,prev.n,n,n].map(m=>mix(m,m===n?prev.n:n,.34).normalize());
          const col=tint.clone().lerp(prev.tint,.5).multiplyScalar(stone?1.17:1.31);
          if(bed)stain(q,col,bed);
          else patch(bin===ore?glint:bin,col,q,ns);
        }else edges.set(code,{a:ring[i],b:ring[j],n,tint});
      }
      if(bed){
        stain(ring,tint,bed);
        if(n.y>-.45) accretion(ring,n,bed);
      }
      else patch(bin,tint,ring);
    }
    for(const {p,corners} of pts){
      if(corners.length!==3)continue;
      const vs=corners.map(c=>c.p);
      if(normal(vs).dot(sub(p,avg(vs)))<0)vs.reverse();
      const col=base.clone().multiplyScalar(1.15);
      if(bed)stain(vs,col,bed);else patch(bin,col,vs);
    }
  }

  function split(ps,level){
    const below=[],above=[];
    for(let i=0;i<ps.length;i++){
      const a=ps[i],b=ps[(i+1)%ps.length],x=level(a),y=level(b);
      if(x<=0)below.push(a);
      if(x>=0)above.push(a);
      if(x*y<0){
        const m=mix(a,b,x/(x-y));below.push(m);above.push(m);
      }
    }
    return [below,above];
  }
  function stain(ps,tint,bed){
    const cuts=[-.98,-.71,-.46,-.28,-.04,.36,.54,.77,1.01,1.23];
    for(const s of cuts){
      if(ps.length<3)break;
      const [lo,hi]=split(ps,p=>bed.fault(p)-s);
      if(lo.length>2)strata(lo,tint,bed);
      ps=hi;
    }
    if(ps.length>2)strata(ps,tint,bed);
  }
  function strata(ps,tint,bed){
    // Oxidation leaches into the country rock, picking out the strata.
    const list=[
      [-3.45,host,tint,.94],[-3.32,host,tint,.79],[-1.63,host,tint,1],
      [-1.32,host,tint.clone().lerp(color(0x92583c),.4),.91],
      [-.97,rust,color(0x9b5237),1],[-.78,rust,color(0xc28044),1],
      [.63,ore,color(0x3a3842),.9],[.86,rust,color(0x853a29),1],
      [1.35,rust,color(0xb25f35),1],[1.65,host,tint.clone().lerp(color(0xa47049),.4),1],
      [3.13,host,tint,1.05],[3.28,host,tint,1.22],[Infinity,host,tint,1.08]
    ];
    for(const [cut,bin,c,k] of list){
      if(ps.length<3)break;
      const [lo,hi]=split(ps,p=>bed.level(p)-cut*bed.thick);
      if(lo.length>2)patch(bin,c.clone().multiplyScalar(k),lo);
      ps=hi;
    }
  }

  function accretion(ps,n,bed){
    const cross=[];
    for(let i=0;i<ps.length;i++){
      const a=ps[i],b=ps[(i+1)%ps.length],x=bed.level(a),y=bed.level(b);
      if(x*y<0)cross.push(mix(a,b,x/(x-y)));
    }
    if(cross.length!==2)return;
    const [a,b]=cross,L=a.distanceTo(b);
    if(L<bed.thick*.9)return;
    const x=sub(b,a).normalize(),y=n.clone().cross(x);
    const pieces=Math.max(1,Math.round(L/(2.51*bed.thick)));
    for(let i=0;i<pieces;i++){
      const f=(i+r(.42,.58))/pieces;
      const w=L/pieces*r(.33,.7), h=bed.thick*r(.55,1.44),d=Math.min(w,h)*r(.49,1.09);
      const offset=r(-.54,.54);
      const origin=plus(mix(a,b,f),y,offset*h);
      const quaternion=new THREE.Quaternion().setFromEuler(new THREE.Euler(r(-.38,.38),r(-.32,.32),r(-.56,.56)));
      const pos=p=>{
        p.applyQuaternion(quaternion);
        return origin.clone().addScaledVector(x,p.x*w).addScaledVector(y,p.y*h).addScaledVector(n,p.z*d);
      };
      solid(pos,color(pick([0x55596a,0x687585,0x536373,0x4d5968,0x758596])),ore,Math.min(w,h)*.16);
      if(rnd()<.86){
        const side=offset>0?-1:1;
        const small=plus(plus(origin,y,side*h*1.17),x,w*r(-.92,.92));
        solid(p=>small.clone().addScaledVector(x,p.x*w*.38).addScaledVector(y,p.y*h*.34)
          .addScaledVector(n,p.z*d*.51),color(pick([0x8b8891,0x585b64,0x6c6f7d])),ore,d*.12);
      }
    }
  }
  function crag(x,z,w,h,d,turn,drift,base,layer){
    const s=Math.sin(turn),c=Math.cos(turn);
    const pos=p=>{
      const a=(p.y+1)*.5;
      return v(x+c*p.x*w+s*p.z*d+drift*a,h*a,z-s*p.x*w+c*p.z*d-.065*a);
    };
    const fault=p=>p.x-.51*p.z;
    const knots=[-.98,-.71,-.46,-.28,-.04,.36,.54,.77,1.01,1.23];
    const k=[.26,-.25,.085,-.48,.45,.14,-.56,.23,.04,.46];
    const shift=t=>{
      for(let i=1;i<knots.length;i++)if(t<knots[i]){
        const u=Math.max(0,(t-knots[i-1])/(knots[i]-knots[i-1]));
        return k[i-1]+(k[i]-k[i-1])*u;
      }
      return k.at(-1);
    };
    const bed=layer?{fault,level:p=>p.y-layer[0]-layer[1]*(p.x-x)-layer[2]*(p.z-z)+layer[3]*shift(fault(p)),thick:layer[3]}:null;
    solid(pos,color(base),host,Math.min(w,h,d)*.12,bed,true);
  }
  // Offsets on adjacent blocks interrupt the seam like a small normal fault.
  crag(-.02,-.18,.68,1.55,.56,.13,.18,0x777478,[1.03,.48,-.17,.154]);
  crag(-.78,-.09,.52,1.07,.48,-.26,.23,0x716c69,[.58,.28,-.33,.114]);
  crag(.71,.02,.49,1.05,.43,.44,.18,0x736e6a,[.62,.62,-.31,.107]);
  crag(-.04,.44,.64,.75,.33,-.22,.13,0x8a7e78,[.39,.36,-.29,.114]);
  crag(.61,.43,.37,.55,.29,.39,.14,0x877569,[.26,.43,-.38,.063]);
  crag(-.83,.34,.43,.47,.32,-.43,.11,0x87776c,[.25,.32,-.35,.059]);
  crag(.04,-.66,.54,.71,.29,.25,.12,0x7e7670,[.37,.45,-.31,.083]);
  for(const [x,z,w,h,turn] of [
    [-1.21,-.14,.22,.39,-.6],[-.61,-.61,.32,.49,.21],[1.05,-.36,.24,.44,.63],
    [1.1,.29,.24,.28,.67],[-.45,.73,.23,.22,.32],[.24,.8,.19,.17,-.37],
    [-.93,.69,.14,.13,-.39],[.77,-.58,.21,.21,.72],[-1.26,.32,.14,.11,.6]
  ])crag(x,z,w,h,w*.79,turn,w*.15,pick([0x8a7770,0x776665,0x696468,0x867569]));
  for(const bin of palettes){
    const g=new THREE.BufferGeometry();
    for(const k of ['position','normal','color','uv'])
      g.setAttribute(k,new THREE.Float32BufferAttribute(bin[k],k==='uv'?2:3));
    const mesh=new THREE.Mesh(g,bin.mat);mesh.name=bin.mat.name;root.add(mesh);
  }
  const bounds=new THREE.Box3().setFromObject(root),center=bounds.getCenter(v());
  for(const mesh of root.children) mesh.position.set(-center.x,-bounds.min.y,-center.z);
  return root;
}

