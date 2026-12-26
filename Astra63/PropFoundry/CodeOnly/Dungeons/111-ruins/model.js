import * as THREE from 'three';

// 잔돌 무더기 | An old fall of limestone mixed with laminated blue shale.
// The small chips are part of the scatter. Place the origin directly on grade.
export const view = [.53,.56,1];
export function createProp() {
  const pile = new THREE.Group();
  pile.name = '잔돌 무더기';
  const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const rgb = c=>new THREE.Color(c);
  let seed=13479;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+rand()*(b-a);
  const palette = [
    ['#928379','#c9b79a'], ['#aa8a6a','#e0c19b'], ['#726961','#b69d83'],
    ['#58606b','#9098a0'], ['#737780','#abb2af'], ['#7d6654','#b78d6a'],
    ['#64636a','#9b9796'], ['#a69177','#d4c4a8']
  ];
  const p=[],n=[],col=[],uv=[],masses=[];
  let owner=0;
  const belongs=[];
  function vert(a,b,c){
    belongs.push(owner);
    p.push(...a.toArray()); n.push(...b.toArray());col.push(...c.toArray());
    const k=Math.abs(b.y)>.65?1:Math.abs(b.x)>.7?0:2;
    uv.push(2*(k===0?a.z:a.x),2*(k===1?a.z:a.y));
  }
  function tri(a,b,c){
    const u=b[0].clone().sub(a[0]).cross(c[0].clone().sub(a[0]));
    if(u.lengthSq()<1e-21)return;
    vert(...a);
    if(u.dot(a[1])>0){vert(...b);vert(...c)}else{vert(...c);vert(...b)}
  }
  const mean=pts=>pts.reduce((sum,a)=>sum.add(a),V()).multiplyScalar(1/pts.length);
  const key=v=>v.toArray().map(x=>Math.round(x*1e6)).join('/');
  function sortPlane(pts,normal){
    const c=mean(pts), a=pts[0].clone().sub(c).normalize(), b=normal.clone().cross(a);
    function angle(v){const d=v.clone().sub(c);return Math.atan2(d.dot(b),d.dot(a))}
    return pts.sort((a,b)=>angle(a)-angle(b));
  }
  // Intersect a set of uneven cleavages. Each cut leaves one planar facet.
  function cut(faces,N,d){
    const result=[],ring=new Map();
    for(const face of faces){
      const out=[];
      face.forEach((a,i)=>{
        const b=face[(i+1)%face.length],h=N.dot(a)-d,j=N.dot(b)-d;
        if(h<=0)out.push(a);
        if((h<=0)!==(j<=0)){
          const v=a.clone().lerp(b,h/(h-j));out.push(v);ring.set(key(v),v);
        }
      });
      if(out.length>=3)result.push(out);
    }
    if(ring.size>=3)result.push(sortPlane([...ring.values()],N));
    return result;
  }
  function rock(x,y,z,w,h,d,turn,kind,lean=0,bank=0,lichen=false){
    const box=[];
    for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])box.push(V(2*i,j,2*k));
    let faces=[];
    for(const axis of ['x','y','z'])for(const s of [-1,1]){
      const normal=V();normal[axis]=s;
      faces.push(sortPlane(box.filter(a=>Math.sign(a[axis])===s),normal));
    }
    const sides=5+Math.floor(rand()*3),offset=range(-.4,.4);
    for(let i=0;i<sides;i++){
      const a=offset+i*Math.PI*2/sides+range(-.19,.19);
      faces=cut(faces,V(Math.cos(a),range(-.16,.16),Math.sin(a)),range(.78,.99));
    }
    for(const s of [1,-1]){
      const count=s===1?5:4;
      for(let i=0;i<count;i++){
        const a=2*Math.PI*i/count+range(-.44,.44),q=range(.48,1.12);
        faces=cut(faces,V(Math.cos(a),s*q,Math.sin(a)),q+range(.37,.76));
      }
    }
    faces=cut(faces,V(range(-.28,.28),1,range(-.29,.29)),range(.84,1.05));
    const bevel=Math.min(w,h,d)*range(.052,.086);
    const scale=V(w/2-bevel,h/2-bevel,d/2-bevel);
    const rot=new THREE.Euler(bank,turn,lean,'YXZ');
    faces=faces.map(f=>f.map(v=>v.clone().multiply(scale).applyEuler(rot)));
    const ys=faces.flat().map(v=>v.y),bot=Math.min(...ys),height=Math.max(...ys)-bot;
    const shift=V(x,y-bot+bevel,z);
    owner=masses.length;
    masses.push({x,y:y+height*.51,z,r:.48*w,h:.51*height,d:.48*d,turn});
    const [base,lid]=palette[kind].map(rgb), corners=new Map(),edges=new Map();
    const tide=range(.86,1.06);
    function paint(a,N,gain){
      const t=(a.y-bot)/height;
      return base.clone().lerp(lid,Math.min(1,.66*t+.27*Math.max(0,N.y)+.05))
        .multiplyScalar((.47+.34*t)*gain*tide);
    }
    function rim(a,N){return [a.clone().add(shift).addScaledVector(N,bevel),N,paint(a,N,1.09)]}
    for(const f of faces){
      const c=mean(f),N=f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0])).normalize();
      const gain=range(.90,1.06);
      const main=f.map(v=>[v.clone().add(shift).addScaledVector(N,bevel),N,paint(v,N,gain)]);
      for(let i=2;i<f.length;i++)tri(main[0],main[i-1],main[i]);
      f.forEach((a,i)=>{
        const b=f[(i+1)%f.length],id=key(a),eid=[id,key(b)].sort().join('|');
        if(!corners.has(id))corners.set(id,{a,ns:[]});
        corners.get(id).ns.push(N);
        if(!edges.has(eid)){edges.set(eid,N);return}
        const prev=edges.get(eid),M=prev.clone().add(N).normalize();
        for(const [A,B] of [[prev,M],[M,N]]){
          tri(rim(a,A),rim(a,B),rim(b,A));tri(rim(b,A),rim(a,B),rim(b,B));
        }
      });
      if(w<.15||N.y<-.35)continue;
      // Fine veins on chipped surfaces. Their paths stay inside each split face.
      let longest=0,start,end;
      f.forEach((a,i)=>{
        const b=f[(i+1)%f.length],l=a.distanceTo(b);
        if(l>longest){longest=l;start=a;end=b}
      });
      const width=end.clone().sub(start).normalize();
      const side=N.clone().cross(width);
      const span=Math.abs(side.dot(c.clone().sub(start)));
      if(span<.014||longest<.047)continue;
      const ink=(v,tint,bias=.00017)=>[v.clone().add(shift).addScaledVector(N,bevel+bias),N,tint];
      const mid=paint(c,N,gain);
      if(rand()<.5){
        const origin=c.clone().lerp(start,range(.15,.6));
        const patina=mid.clone().multiplyScalar(range(1.17,1.36));
        const a=origin.clone().lerp(end,.64),b=origin.clone().lerp(end,.31).addScaledVector(side,.004);
        tri(ink(origin,patina),ink(b,patina),ink(a,patina));
        tri(ink(origin.clone().lerp(c,.14),patina),ink(b,patina),ink(origin,patina));
      }
      if(span>.038&&longest>.09&&Math.sin(1200*c.x+370*c.z)>.23){
        const dark=mid.clone().multiplyScalar(.48),lit=mid.clone().multiplyScalar(1.32);
        const o=start.clone().lerp(end,.32);
        const path=[o,o.clone().lerp(c,.32).addScaledVector(width,.009),
          o.clone().lerp(c,.48).addScaledVector(width,.005),o.clone().lerp(c,.9)];
        function split(a,b,s,t){
          const at=a.clone().addScaledVector(width,s);
          const bt=b.clone().addScaledVector(width,t);
          tri(ink(a,dark,.00028),ink(b,dark,.00028),ink(at,dark,.00028));
          tri(ink(b,dark,.00028),ink(bt,dark,.00028),ink(at,dark,.00028));
          tri(ink(a,lit,.0003),ink(b,lit,.0003),ink(a.clone().addScaledVector(width,-s*.42),lit,.0003));
        }
        for(let j=0;j<3;j++)split(path[j],path[j+1],.0038-j*.0012,j===2?0:.0025-j*.0012);
        split(path[1],path[1].clone().lerp(end,.32).lerp(c,.21),.0018,0);
      }
      if(lichen&&N.y>.35&&span>.026){
        const root=c.clone().lerp(end,.49);
        for(let j=0;j<9;j++){
          const center=root.clone().lerp(c,rand()*.6).lerp(start,rand()*.23);
          const r=range(.06,.31)*span;
          const tone=mid.clone().lerp(rgb(rand()>.5?'#a0ad59':'#707d42'),.83);
          const blobs=[];
          for(let k=0;k<7;k++){
            const a=k*Math.PI*2/7,rr=r*range(.74,1.2);
            blobs.push(ink(center.clone().addScaledVector(width,rr*Math.cos(a)).addScaledVector(side,rr*Math.sin(a)),tone,.00019+j*.000025));
          }
          for(let k=2;k<blobs.length;k++)tri(blobs[0],blobs[k-1],blobs[k]);
        }
      }
    }
    for(const {a,ns} of corners.values()){
      const average=mean(ns).normalize(),order=sortPlane(ns,average);
      order.forEach((A,i)=>{
        const B=order[(i+1)%order.length],C=A.clone().add(B).normalize();
        tri(rim(a,average),rim(a,A),rim(a,C));tri(rim(a,average),rim(a,C),rim(a,B));
      });
    }
  }
  // Compact foot, leaning wedges, then the two freshly broken crown stones.
  rock(-.34,0,-.095,.43,.20,.34,.29,2);
  rock(.055,0,-.212,.45,.24,.34,-.2,4);
  rock(.372,0,-.13,.30,.16,.29,.23,0);
  rock(-.18,0,.18,.42,.215,.32,-.48,3);
  rock(.152,0,.145,.39,.18,.31,.38,5);
  rock(.433,0,.096,.245,.105,.213,-.61,6);
  rock(-.495,0,.115,.194,.15,.223,.65,7);
  rock(-.2,.153,-.105,.427,.203,.32,-.32,1,.16,.05,true);
  rock(.17,.132,-.045,.41,.235,.322,.37,3,-.34,-.13);
  rock(-.037,.145,.203,.297,.131,.24,.22,0,.12,.43);
  rock(.321,0,.296,.213,.115,.159,-.66,7,-.231,.57);
  rock(-.39,0,.196,.245,.098,.159,-.47,4,.60,.32);
  rock(-.003,.304,-.08,.31,.155,.251,-.19,7,-.18,.1,true);
  rock(-.085,0,.394,.21,.091,.129,.29,1);
  rock(.085,0,.33,.145,.065,.138,.8,6);
  rock(.527,0,-.162,.186,.094,.15,.61,1);
  rock(-.237,0,-.329,.222,.104,.164,-.81,6);
  rock(-.53,0,-.198,.147,.06,.144,-.66,4);
  for(const [x,z,w,k] of [
    [-.55,.29,.11,5],[-.45,.328,.097,7],[-.316,.36,.095,0],[-.3,.29,.063,4],
    [.225,.405,.121,2],[.422,.372,.073,0],[.506,.22,.079,7],[.59,.17,.063,3],
    [.63,.072,.089,1],[.58,-.055,.067,6],[.21,-.381,.099,3],[-.43,-.3,.077,0],
    [-.638,-.02,.116,2],[-.61,.115,.063,3],[.063,.46,.067,7],[.168,.411,.047,1]
  ])rock(x,0,z,w,w*range(.31,.67),w*range(.65,1),rand()*6,k);
  // Recessed paint in the gaps between individual pieces of the pile.
  for(let i=0;i<p.length;i+=3){
    let shade=.8+.2*Math.min(1,p[i+1]*18);
    for(let j=0;j<masses.length;j++){
      if(j===belongs[i/3])continue;
      const m=masses[j],a=p[i]-m.x,b=p[i+1]-m.y,c=p[i+2]-m.z;
      if(Math.abs(a)>m.r*2||Math.abs(c)>m.d*2||Math.abs(b)>m.h*2)continue;
      const sn=Math.sin(m.turn),cs=Math.cos(m.turn);
      const dist=((a*cs-c*sn)/m.r)**2+(b/m.h)**2+((a*sn+c*cs)/m.d)**2;
      shade*=1-.48*THREE.MathUtils.clamp((2.2-dist)/1.6,0,1);
    }
    for(let k=0;k<3;k++)col[i+k]*=Math.max(.35,shade);
  }
  const geo=new THREE.BufferGeometry();
  for(const [attr,array,size] of [['position',p,3],['normal',n,3],['color',col,3],['uv',uv,2]])
    geo.setAttribute(attr,new THREE.Float32BufferAttribute(array,size));
  const stone=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89});
  stone.name='Weathered limestone, blue shale and pinhead lichen';
  geo.computeBoundingBox();
  const center=geo.boundingBox.getCenter(V());
  geo.translate(-center.x,-geo.boundingBox.min.y,-center.z);
  pile.add(new THREE.Mesh(geo,stone));
  return pile;
}
