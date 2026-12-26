import * as THREE from 'three';

// 무너진 돌계단 — 7 courses of 23 cm, 42 cm going. Ascends toward -Z.
// Set at grade. Leave the broken right cheek and the spill of rubble clear.
export const view = [0.66, 0.67, 1];

export function createProp(){
  const root=new THREE.Group();
  root.name='무너진 돌계단';
  let seed=81942;
  const rand=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const r=(a,b)=>a+(b-a)*rand(), pick=a=>a[Math.floor(rand()*a.length)];
  const C=c=>new THREE.Color(c), V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tone=(c,f)=>c.clone().multiplyScalar(f);
  const layers=[];
  function surface(name,roughness){
    const m=new THREE.MeshStandardMaterial({roughness, vertexColors:true});
    m.name=name;
    const geo=new THREE.BufferGeometry(), mesh=new THREE.Mesh(geo,m);
    mesh.name=name;
    root.add(mesh);
    const p=[],col=[],uv=[];
    layers.push(()=>{
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.computeVertexNormals();
    });
    return (a,b,c,A,B=A,D=A)=>{
      for(const v of [a,b,c]){
        p.push(v.x,v.y,v.z);uv.push(v.x+.31*v.y,v.z-.82*v.y);
      }
      for(const color of [A,B,D]) col.push(color.r,color.g,color.b);
    };
  }
  const tri=surface('Worn buff limestone and fractured aggregate',.86);
  const green=surface('Velvet moss and soft green shoots',.83);
  const slab=['#96907c','#a09884','#afa184','#a5967a','#8b8d7e','#948f7b','#a29989'];
  const masonry=['#716f60','#73695d','#817562','#837460','#65695d','#736f6a'];
  const plant=['#668043','#798e41','#7f953a','#6a843b','#8c9c46'];
  // Stone footprints run clockwise in the XZ plane. Work the arrises by
  // hand in profile. Widening the worn bevel at a chip also lowers its lip.
  function rock(loop,y,h,base,wear=1,slope=()=>0){
    let outline=[], s=Math.min(h*.19,.043)*wear;
    for(let j=0;j<loop.length;j++){
      let p=loop[j], before=loop.at(j-1), after=loop[(j+1)%loop.length];
      const cut=(to,d)=>{
        let dx=to[0]-p[0],dz=to[1]-p[1];
        let f=Math.min(.29,d/Math.hypot(dx,dz));
        return [p[0]+dx*f,p[1]+dz*f];
      };
      if(p[2]===1) outline.push(p);
      else {
        let d=s*r(.55,1.73);
        outline.push(cut(before,d*r(.7,1.3)),cut(after,d));
      }
    }
    const n=outline.length;
    const cx=loop.reduce((u,p)=>u+p[0],0)/loop.length;
    const cz=loop.reduce((u,p)=>u+p[1],0)/loop.length;
    const col=tone(C(base),r(.94,1.045));
    const stain=C('#69703b');
    let rings=outline.map(([x,z,tag],j)=>{
      const last=outline.at(j-1), next=outline[(j+1)%n];
      const normal=(a,b)=>V(b[1]-a[1],0,a[0]-b[0]).normalize();
      const avg=normal(last,[x,z]).add(normal([x,z],next)).normalize();
      const chip=tag===1&&rand()<.35 ? r(1.4,2.05) : r(.63,1.18);
      const bed=y+slope(x,z), crown=bed+h+r(-.055,.055)*s;
      const off=(d,v)=>V(x+avg.x*s*d,v,z+avg.z*s*d);
      let c=tone(col,r(.94,1.06));
      if(rand()<.18)c.lerp(stain,r(.07,.22));
      let heel=off(.69,Math.max(0,bed));
      return [
        [heel,tone(c,.48)],
        [off(0,Math.max(.003,bed+s*r(.42,.97))),tone(c,.71)],
        [off(r(-.14,.1),crown-s*chip),tone(c,.91)],
        [off(chip*.86,crown),tone(c,1.06)]
      ];
    });
    const bottom=V(cx,Math.max(y+slope(cx,cz),0),cz), top=V(cx,y+h+slope(cx,cz)+s*.065,cz);
    for(let j=0;j<n;j++){
      const a=rings[j], b=rings[(j+1)%n];
      tri(a[3][0],b[3][0],top,a[3][1],b[3][1],tone(col,.96));
      tri(b[0][0],a[0][0],bottom,b[0][1],a[0][1],tone(col,.45));
      for(let k=0;k<3;k++){
        const [p,A]=a[k],[q,B]=b[k],[u,F]=a[k+1],[v,G]=b[k+1];
        const fade=k===2?r(.99,1.07):1;
        tri(p,q,v,tone(A,fade),tone(B,fade),tone(G,fade));
        tri(p,v,u,tone(A,fade),tone(G,fade),tone(F,fade));
      }
    }
  }
  function block(x0,x1,z0,z1,y,h,base,wear=.86){
    const j=()=>r(-.011,.011);
    rock([[x0+j(),z0],[x1+j(),z0+j()],[x1,z1+j()],[x0,z1]],y,h,base,wear);
  }
  function debris(x,y,z,rx,rz,h,c=pick(masonry),count=6){
    let a=r(0,6.28);
    rock(Array.from({length:count},(_,k)=>{
      let u=a-k*Math.PI*2/count;
      return [x+Math.cos(u)*rx*r(.77,1.18),z+Math.sin(u)*rz*r(.78,1.16)];
    }),y,h,c,.82);
  }
  function moss(x,y,z,scale,n=8){
    for(let k=0;k<n;k++){
      const a=r(0,6.28),d=r(0,scale), radius=r(.19,.53)*scale;
      const cx=x+Math.cos(a)*d, cz=z+Math.sin(a)*d*.41;
      let c=C(pick(plant)), ring=[];
      for(let i=0;i<6;i++){
        const b=a-i*1.0472;
        ring.push(V(cx+Math.cos(b)*radius,y-.009,cz+Math.sin(b)*radius*.77));
      }
      const peak=V(cx,y+radius*r(.43,.64),cz);
      for(let i=0;i<6;i++) green(ring[i],ring[(i+1)%6],peak,tone(c,.51),tone(c,.56),tone(c,1.25));
    }
  }
  function shoots(x,y,z,size,n=8){
    const a0=r(0,6);
    for(let i=0;i<n;i++){
      const a=a0+i*2.39, h=r(.48,1.25)*size;
      const dir=V(Math.sin(a),0,Math.cos(a));
      const w=V(dir.z,0,-dir.x).multiplyScalar(size*r(.035,.078));
      const foot=V(x,y-.018,z).addScaledVector(dir,size*r(.01,.17));
      let mid=foot.clone().add(V(0,h*.59,0)).addScaledVector(dir,h*.23);
      let tip=foot.clone().add(V(0,h*r(.65,1),0)).addScaledVector(dir,h*r(.33,.96));
      let L=mid.clone().sub(w), R=mid.clone().add(w), ridge=mid.clone().addScaledVector(dir,h*.056);
      const base=C('#3e542b'), c=C(pick(['#96ae48','#87993a','#a4ae56','#6e9349'])), light=C('#c6c66a');
      for(const [l,t] of [[L,R],[R,L]]){
        green(foot,l,ridge,base,c,tone(c,.7));green(foot,ridge,t,base,tone(c,.7),c);
        green(l,tip,ridge,c,light,tone(c,.7));green(ridge,tip,t,tone(c,.7),light,c);
      }
    }
  }
  const nose=i=>1.47-.42*i, rise=.23, rear=-1.465;
  const ends=[1.37,1.28,1.08,.80,.69,.51,.37,.18];
  const breaks=[[-.62,.50],[-.29,.64],[-.72,.19],[-.47,.28],[-.79,.04],[-.4],[-.61,-.10]];
  for(let i=0;i<7;i++){
    const z=nose(i), y=i*rise, h=.226;
    // Course core, exposed at the collapse and at the rear.
    if(i<6){
      let f=z-.468, n=Math.max(1,Math.round((f-rear)/.84));
      for(let j=0;j<n;j++){
        const front=f+(rear-f)*j/n,back=f+(rear-f)*(j+1)/n;
        let x0=-1.635;
        const end=ends[i]+r(-.086,.065);
        let count=Math.round((end-x0)/.73);
        for(let k=0;k<count;k++){
          let x1=k===count-1?end:-1.635+(end+1.635)*(k+1)/count+r(-.153,.153);
          block(x0,x1-.006,front-.005,back,y,h,pick(masonry));
          x0=x1;
        }
      }
    }
    const f=z, b=i===6?rear:z-.462;
    const edges=[-1.302,...breaks[i],ends[i]].map((v,j)=>{
      if(j===0) return [[v,f],[v,b]];
      const extent=j===breaks[i].length+1;
      let w=extent?r(-.165,.052):r(-.112,.12);
      return [0,.29,.48,.72,1].map((t,k)=>[
        v+w*t+(k>0&&k<4?r(-.064,.064):0),f+(b-f)*t,1
      ]);
    });
    for(let j=0;j<edges.length-1;j++){
      let left=edges[j],right=edges[j+1];
      const last=j===edges.length-2;
      let shift=last?[.053,.09,.027,.062,-.025,.038,.088][i]:r(-.013,.024);
      const gap=last?.016:.007;
      const copy=(side,dx)=>side.map(([x,z,tag],k)=>[x+dx,z+shift,k&&k<side.length-1?tag:0]);
      let L=copy(left,gap),R=copy(right,-gap);
      let a=L[0][0], d=R[0][0]-a, thick=r(.218,.231);
      const chip=a+d*r(.28,.65);
      let front=d>.42?[[chip-.077,f+shift-.012,1],[chip,f+shift-.039,1],[chip+.055,f+shift+.002,1]]:[];
      const fall=last&&i>0?r(.025,.085):0;
      rock([L[0],...front,...R,...L.slice(1).reverse()],y,thick,pick(slab),1.04,
        (x,z)=>-fall*(x-a)+.014*(z-f));
      if(!last && d>.53 && (i+j)%3===1){
        const fracture=(dx,dz)=>V(a+d+dx,y+thick+.004+dz*.014,f+dz);
        const fissure=C('#655c4d');
        let path=[[-.03,-.155,.012],[-.115,-.212,.008],[-.14,-.184,.007],[-.27,-.244,.004],[-.351,-.237,0]];
        let A,B;
        for(const [dx,dz,w] of path){
          let p=fracture(dx,dz-w),q=fracture(dx,dz+w);
          if(A){tri(B,A,p,fissure);if(w)tri(B,p,q,fissure);}
          A=p;B=q;
        }
      }
    }
    // The low, partly missing coping on the intact cheek.
    block(-1.66,-1.309,z+.014,b,y,h,pick(masonry));
    if(i!==2&&i!==5){
      let cap=[.132,.207,0,.123,.235,0,.165][i];
      block(-1.646,-1.314,z-.014,b+.015,y+h-.002,cap,pick(slab),1.24);
    }
    let px=pick([-.99,-.77,-.54,-.21]);
    moss(-1.21,y+rise,z-.30,.155);
    if(i%2===0) shoots(-1.247,y+rise,z-.326,r(.14,.242));
    if(i!==6) {
      moss(px,y+rise,z-.372,r(.15,.245),10);
      for(let k=0;k<4;k++){
        let t=r(.016,.057);
        debris(px+r(-.25,.25),y+.222,z-r(.255,.355),t,t*.68,t*.63,pick(masonry),5);
      }
    }
  }
  // Unseated blocks to the right. The long piece has slewed off the
  // third course, and rests diagonally against the remaining pier.
  rock([[1.02,-.07],[1.94,.135],[2.087,-.065],[2.035,-.271],[1.12,-.51],[.98,-.333]],
       .69,.205,'#98896c',1.22,(x,z)=>-.672*(x-1.02)+.041*z);
  rock([[1.17,.454],[1.52,.77],[1.644,.641],[1.78,.503],[1.79,.316],[1.23,.095]],
       .302,.238,'#898571',1.12,(x,z)=>-.48*(x-1.17));
  debris(1.284,0,.943,.47,.28,.25);
  debris(1.44,0,-.806,.46,.365,.382);
  debris(1.267,.26,-.855,.342,.256,.294,pick(slab));
  debris(1.011,.59,-1.244,.311,.207,.168);
  debris(.82,.895,-.86,.22,.233,.199,pick(slab));
  debris(-1.47,.681,.454,.152,.17,.061);
  for(const [x,z,size] of [[1.49,1.21,.25],[1.81,-.67,.28],[1.84,.21,.27],[-1.51,1.448,.21],[.635,1.51,.13],[-1.71,-.667,.18],[1.47,-1.204,.23]]){
    for(let i=0;i<7;i++){
      const radius=size*r(.09,.61);
      debris(x+r(-size,size),0,z+r(-size,size),radius,radius*r(.52,1),radius*r(.43,1.04),pick(slab),5);
    }
    moss(x,0,z,.84*size,12);
    shoots(x,0,z,1.05*size);
  }
  shoots(.688,1.14,-.479,.196);moss(.688,1.14,-.479,.109);
  shoots(-1.56,1.37,-.755,.26);
  debris(1.731,0,.053,.231,.26,.17);
  debris(1.502,0,.102,.385,.292,.24);
  debris(1.452,.187,.13,.26,.18,.137);
  moss(1.486,.27,.084,.112);
  shoots(1.585,.247,.154,.242);
  moss(.735,.915,-.385,.106);
  moss(.451,1.376,-1.072,.128);
  moss(1.073,.688,.43,.186);
  moss(-.38,1.61,-1.374,.22);
  shoots(-.42,1.605,-1.38,.198);
  moss(-1.55,0,1.503,.158);
  shoots(-1.569,0,1.51,.19);
  for(const finish of layers)finish();
  for(const child of root.children) child.geometry.translate(-.17,0,-.015);
  return root;
}
