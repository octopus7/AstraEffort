import * as THREE from 'three';

// 둑길 징검돌 — repeat at 4 m along X. Place the roots at bed level.
// The five dry crowns sit 27–34 cm above the bed. Wade line ~0.10 m.
export const view = [1.09, 1.22, 0.93];

const V = (x,y,z) => new THREE.Vector3(x,y,z);
const C = hex => new THREE.Color(hex);
const tau = 2*Math.PI;
const mix = (a,b,t) => a.clone().lerp(b,t);
const clamp = t => Math.min(1,Math.max(0,t));

function batch(group, name, roughness, twoSided=false) {
  const pos=[], colors=[], uv=[], faces=[];
  return {
    point(v,color,s=0,t=0) {
      pos.push(...v.toArray()); colors.push(...color.toArray()); uv.push(s,t);
      return pos.length/3 - 1;
    },
    tri(a,b,c){ faces.push(a,b,c); },
    join(lower,upper) {
      lower.forEach((a,i) => {
        const j=(i+1)%lower.length;
        faces.push(a,upper[i],lower[j],lower[j],upper[i],upper[j]);
      });
    },
    finish() {
      const geom = new THREE.BufferGeometry();
      for(const [k,list,n] of [['position',pos,3],['color',colors,3],['uv',uv,2]])
        geom.setAttribute(k,new THREE.Float32BufferAttribute(list,n));
      geom.setIndex(faces);
      geom.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,side:twoSided?THREE.DoubleSide:THREE.FrontSide});
      const mesh = new THREE.Mesh(geom,mat);
      mesh.name=name;
      group.add(mesh);
    }
  };
}

export function createProp(){
  const group = new THREE.Group();
  group.name = '둑길 징검돌';
  let seed=617;
  const r=() => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const rand=(a,b)=>a+(b-a)*r();
  const rock=batch(group,'Silver river slate • worn crowns',.79);
  const damp=batch(group,'Dark water-polished slate',.38);
  const stain=batch(group,'Quartz seams & crustose lichen',.93,true);
  const moss=batch(group,'Cushion moss • yellow-green tips',.97);
  const rush=batch(group,'Bank sedge • folded blades',.72,true);
  const outline = [
    [[-1,-.12],[-.77,-.72],[-.18,-1],[.62,-.9],[.97,-.45],[.92,.46],[.29,.99],[-.39,.91],[-.92,.55]],
    [[-.92,-.63],[-.18,-.97],[.54,-.88],[.99,-.22],[.83,.54],[.18,1],[-.72,.71],[-.98,.35]],
    [[-.92,-.41],[-.47,-.88],[.39,-.97],[.94,-.63],[.98,.19],[.49,.87],[-.29,.98],[-.9,.61]],
    [[-.91,-.54],[-.31,-.96],[.37,-.91],[.88,-.56],[.93,.38],[.53,.78],[-.17,1],[-.69,.84],[-1,.21]]
  ];
  function cushion(v,rx,ry,rz,color){
    const n=7, phase=r()*tau, size=Array.from({length:n},()=>rand(.84,1.18));
    const bottom=moss.point(V(v.x,v.y-ry*.7,v.z),color.clone().multiplyScalar(.38));
    let last;
    for(const [h,f,l] of [[-.35,.8,.48],[.28,1,.84],[.79,.63,1.10]]) {
      const row=size.map((s,i)=>{
        const a=phase+tau*i/n;
        return moss.point(V(v.x+rx*s*f*Math.cos(a),v.y+ry*h*rand(.9,1.12),v.z+rz*s*f*Math.sin(a)),color.clone().multiplyScalar(l),i/n,h);
      });
      if(last) moss.join(last,row);
      else row.forEach((j,i)=>moss.tri(bottom,j,row[(i+1)%n]));
      last=row;
    }
    const top=moss.point(V(v.x,v.y+ry,v.z),mix(color,C(0xc9d95c),.26));
    last.forEach((j,i)=>moss.tri(top,last[(i+1)%n],j));
  }
  function stone(x,z,w,d,h,rotation,tone,shape,details) {
    const cs=Math.cos(rotation),sn=Math.sin(rotation);
    const base=outline[shape];
    const pts=[];
    base.forEach(([u,v],i)=>{
      const prev=base[(i+base.length-1)%base.length], next=base[(i+1)%base.length];
      const t=rand(.12,.26);
      for(const [a,b] of [[t,0],[.033,.033],[0,t]]){
        const q=(u*(1-a-b)+prev[0]*a+next[0]*b)*w;
        const p=(v*(1-a-b)+prev[1]*a+next[1]*b)*d;
        pts.push(V(q*cs-p*sn,0,q*sn+p*cs));
      }
    });
    if(!details) for(let i=pts.length-2;i>=0;i-=3)pts.splice(i,1);
    const n=pts.length;
    const sx=rand(-.052,.052), sz=rand(-.04,.04);
    const height=(a,b)=>h+sx*a+sz*b;
    const light=C(tone).multiplyScalar(.65), vein=C(0xa3b7ab);
    const jitter=pts.map((p,i)=>Math.sin(i*.87+shape*.85)*.036+rand(-.014,.014));
    const bruise=Math.floor(r()*n);
    const cuts=pts.map((_,i)=>Math.max(0,1-Math.min(Math.abs(i-bruise),n-Math.abs(i-bruise))/2));
    const levels=[
      [.82,0,.19],[.94,.09,.26],[.987,.31,.37],[.993,.37,.52],
      [1,.52,.57],[.992,.68,.68],[.981,.76,.60],[.94,.886,.90],[.857,.977,1.12],[.775,1,1.04],[.369,1,.99]
    ];
    // Individual rings erode differently, with a shallow spall on one shoulder.
    const bands=levels.map(([width,Y,lit],j)=>pts.map((p,i)=>{
      const bite=cuts[i]*[0,0,0,0,0,0,.022,.07,.089,.08,.016][j];
      const q=p.clone().multiplyScalar(width+jitter[i]*Math.sin(Math.PI*Y)-bite);
      q.y=Y*height(q.x,q.z) + ((j>=9 || j===0) ? 0 : (j===8?.32:1)*h*(jitter[i]*1.1+.027*Math.sin(i*.45+j*.55)));
      const col=mix(light,C(0x4a817d),j<=2?.29:j<=4?.1:0);
      col.multiplyScalar(lit*(1+jitter[i]*(j<9 ? 1.82 : .39))+Math.sin(i*.46+j)*.013);
      if(j===8)col.lerp(C(0xede2bd),.09);
      return [q.add(V(x,0,z)),col];
    }));
    for(const [part,from,to] of [[damp,0,2],[rock,2,levels.length-1]]){
      let last;
      for(let j=from;j<=to;j++){
        const row=bands[j].map(([v,c],i)=>part.point(v,c,i/n,j*.1));
        if(last)part.join(last,row);
        if(!j){
          const b=part.point(V(x,0,z),light.clone().multiplyScalar(.15));
          row.forEach((a,i)=>part.tri(b,a,row[(i+1)%n]));
        }
        last=row;
      }
      if(part===rock){
        const t=part.point(V(x,h,z),light);
        last.forEach((a,i)=>rock.tri(t,last[(i+1)%n],a));
      }
    }
    if(!details)return;
    const at=(i,j)=>{
      const k=Math.floor(i+n)%n, a=Math.floor(j);
      const p=idx=>mix(bands[idx][k][0],bands[idx][(k+1)%n][0],i-Math.floor(i));
      return mix(p(a),p(a+1),j-a);
    };
    // Short broken inclusions following the bedding plane, never a full stripe.
    for(let i=0;i<n;i++){
      const j=(i+5*shape)%n;
      if(j>7&&j<13||j>16)continue;
      const half=.038*Math.sin(j*1.32)+.067;
      const ids=[];
      for(let end=0;end<2;end++)for(const delta of [-1,1]){
        const q=at(i+end,5.68+.16*Math.sin(i+end)+delta*half);
        q.x+=(q.x-x)*.012;q.z+=(q.z-z)*.012;
        ids.push(stain.point(q,mix(vein,light,.61).multiplyScalar(.83),end,delta));
      }
      stain.tri(ids[0],ids[1],ids[2]);stain.tri(ids[2],ids[1],ids[3]);
    }
    const flat=(a,b,y=.0012)=>V(x+a,height(a,b)+y,z+b);
    function flake(a,b,s,col) {
      const ctr=stain.point(flat(a,b,.0017),col,.5,.5);
      const ids=[];
      for(let k=0;k<8;k++){
        const c=Math.cos(k*tau/8),v=Math.sin(k*tau/8),radius=s*rand(.71,1.27);
        ids.push(stain.point(flat(a+radius*c,b+radius*.73*v),col.clone().multiplyScalar(rand(.78,1.04)),c,v));
      }
      ids.forEach((u,i)=>stain.tri(ctr,ids[(i+1)%ids.length],u));
    }
    for(let j=0;j<3;j++){
      const a=at(rand(0,n),9).sub(V(x,0,z)).multiplyScalar(rand(.57,.84));
      const col=j===1?C(0xa9a453):mix(light,C(0xe8e1c0),.24);
      for(let i=0;i<6;i++){
        flake(a.x+rand(-.041,.041),a.z+rand(-.056,.056),rand(.004,.024),col);
      }
    }
    if(details.crack!=null) {
      const start=details.crack, dir=at(start,9).sub(V(x,0,z));dir.y=0;
      const side=V(-dir.z,0,dir.x).normalize();
      const path=[at(start,7),at(start,8),at(start,9)];
      for(const [factor,offset] of [[.82,-.016],[.64,.013],[.59,.008],[.38,.064],[.24,.064]]){
        const v=dir.clone().multiplyScalar(factor).addScaledVector(side,offset);
        path.push(flat(v.x,v.z,0));
      }
      const widths=[.009,.011,.01,.007,.008,.005,.003,.0003];
      const ink=mix(light,C(0x24383d),.72);
      let last;
      path.forEach((q,i)=>{
        const row=[-1,1,1.62].map((m,j)=>{
          const v=q.clone().addScaledVector(side,m*widths[i]);
          v.y+=i<3?.0042:.0013;
          return stain.point(v,j<2?ink:light.clone().multiplyScalar(1.43),j/2,i/path.length);
        });
        if(last)for(let k=0;k<2;k++){
          stain.tri(last[k],row[k],last[k+1]);stain.tri(last[k+1],row[k],row[k+1]);
        }
        last=row;
      });
      const a=path[4], b=a.clone().addScaledVector(side,-.038).addScaledVector(dir,-.041);
      const c=b.clone().addScaledVector(side,-.053).addScaledVector(dir,-.15);
      for(const p of [a,b,c])p.y=height(p.x-x,p.z-z)+.0015;
      const v=[a.clone().addScaledVector(dir,.023),a.clone().addScaledVector(dir,-.022),b,b.clone().addScaledVector(dir,-.024),c].map(p=>stain.point(p,ink));
      stain.tri(v[0],v[1],v[2]);stain.tri(v[1],v[3],v[2]);stain.tri(v[2],v[3],v[4]);
    }
    for(const [start,count] of details.moss){
      for(let i=0;i<count;i++){
        const f=i/(count-1), size=.022+.044*Math.sin(Math.PI*f);
        const a=start+i*.38;
        const col=mix(C(0x46743d),C(0x909b2c),r());
        const v=at(a,rand(7.25,8.45));
        cushion(v,size*rand(.87,1.3),size*.54,size*rand(.89,1.23),col);
        if(i%2===0){
          cushion(at(a+.12,rand(6.2,7.25)),size*.68,size*.68,size*.68,col);
          cushion(at(a-.13,rand(8.5,9.1)),size*.74,size*.37,size*.69,col);
        }
      }
    }
  }

  stone(-1.59,-.118,.393,.41,.264,-.145,0xa2aaa2,1,{moss:[[4,9],[18,6]]});
  stone(-.803,.082,.344,.453,.304,.19,0x8b9ba0,2,{moss:[[15,12]],crack:9});
  stone(.016,.212,.454,.559,.342,-.205,0xaba899,0,{moss:[[4,11],[19,8]],crack:15});
  stone(.848,-.045,.361,.39,.286,.355,0x839398,3,{moss:[[0,8],[12,8]]});
  stone(1.60,-.17,.368,.517,.281,-.105,0x9ca69e,2,{moss:[[12,11],[1,7]],crack:9});
  function sedge(x,z,h,count){
    for(let i=0;i<count;i++){
      const a=i*2.4+r()*.34, s=h*rand(.54,1.08);
      const dir=V(Math.cos(a),0,Math.sin(a)),side=V(-dir.z,0,dir.x);
      const origin=V(x,0,z).addScaledVector(dir,rand(0,.038));
      const spread=rand(.21,.94);
      const color=mix(C(0x508441),C(0xadbb40),r());
      const W=rand(.013,.027);
      let last;
      for(const t of [0,.28,.64,.87,1]){
        const p=origin.clone().addScaledVector(dir,spread*s*t*t);
        p.y+=s*(1.19*t-spread*.71*t*t*t);
        const width=W*(1-t*t*.99);
        const c=t<.6?mix(C(0x214d39),color,t*1.6):mix(color,C(0xd7dd68),(t-.6)*1.37);
        const row=[-1,0,1].map(k=>{
          const pt=p.clone().addScaledVector(side,k*width).addScaledVector(dir,k===0?width*.55:0);
          return rush.point(pt,c.clone().multiplyScalar(k===1?.76:1),(k+1)/2,t);
        });
        if(last)for(let k=0;k<2;k++){
          rush.tri(last[k],row[k],last[k+1]); rush.tri(last[k+1],row[k],row[k+1]);
        }
        last=row;
      }
    }
  }
  // Each tuft grows out of the wet cobbles right beside a step.
  for(const [x,z,h] of [[-1.23,.344,.455],[-.41,-.321,.333],[.48,.483,.413],[1.217,-.468,.441],[1.727,.28,.314]]){
    sedge(x,z,h,15);
    for(let k=0;k<5;k++){
      const a=(z>0?1:-1)*rand(.15,3.02),d=rand(.061,.188),width=rand(.056,.14);
      const cx=x+d*Math.cos(a),cz=z+d*Math.sin(a);
      stone(cx,cz,width,width*.79,width*rand(.76,1.08),a,k%2?0x788f88:0xa29581,k%4);
    }
  }
  for(const b of [rock,damp,stain,moss,rush])b.finish();
  return group;
}
