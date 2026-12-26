import * as THREE from 'three';

// 진흙 발자국. A short alternating stride. Both prints rest directly on Y=0.
// Local measurements below are millimetres, converted to metres at emission.
export const view = [.46, 1.59, .92];
const TAU = Math.PI * 2;
const P = THREE.Vector2, V = THREE.Vector3;
const shade = s => new THREE.Color(s);
function rng(s) {
  return () => ((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
}

function earth() {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'),rnd=rng(1773);
  ctx.fillStyle='#f7efde';ctx.fillRect(0,0,512,512);
  for(let i=0;i<3000;i++) {
    const x=rnd()*512, y=rnd()*512, r=1+rnd()**5*23;
    const ink=['#5a321012','#733c1b1a','#6b635024','#ffffff41'][i%4];
    ctx.save(); ctx.translate(x,y);ctx.rotate((rnd()-.5)*1.6);
    ctx.beginPath();
    for(let j=0;j<8;j++){
      const t=j*TAU/8;
      ctx.lineTo(r*Math.cos(t)*(.52+rnd()*.71),r*Math.sin(t)*(.55+rnd()*1.14));
    }
    ctx.closePath(); ctx.fillStyle=ink;ctx.fill();ctx.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.anisotropy=4;
  return tex;
}

function batch(root, name, roughness, map) {
  const pos=[],col=[],uv=[],norm=[];
  const mesh=new THREE.BufferGeometry();
  function add(v,n) {
    pos.push(v.p.x*.001,v.p.y*.001,v.p.z*.001);
    uv.push(v.p.x*.00215+.5,v.p.z*.00215+.5);
    col.push(v.c.r,v.c.g,v.c.b);
    const a=v.n || n;
    norm.push(a.x,a.y,a.z);
  }
  function tri(a,b,c) {
    const n=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize();
    if(n.lengthSq()<.01) return;
    add(a,n);add(b,n);add(c,n);
  }
  function finish(){
    for(const [k,d,s] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',col,3]]) {
      mesh.setAttribute(k,new THREE.Float32BufferAttribute(d,s));
    }
    root.add(new THREE.Mesh(mesh,new THREE.MeshStandardMaterial({name,map,vertexColors:true,roughness})));
  }
  return {tri,finish};
}

function loop(points,count) {
  const path=new THREE.CatmullRomCurve3(points.map(p=>new V(p[0],0,p[1])),true,'centripetal');
  return path.getSpacedPoints(count).slice(0,-1).map(p=>new P(p.x,p.z));
}

function treadOutline() {
  return loop([
    [-11,-154],[12,-151],[37,-137],[55,-112],[61,-78],[60,-48],
    [52,-13],[43,22],[42,56],[44,98],[40,127],[26,143],
    [3,149],[-22,146],[-38,137],[-45,118],[-44,91],[-36,63],
    [-31,38],[-37,10],[-55,-25],[-62,-58],[-62,-91],[-56,-117],[-39,-142]
  ],114);
}

export function createProp() {
  const root=new THREE.Group(),rand=rng(57842),tex=earth();
  root.name='진흙 발자국';
  const earthwork=batch(root,'Displaced ochre clay',.73,tex);
  const basin=batch(root,'Wet clay in deep boot impressions',.26,tex);
  const grit=batch(root,'Damp earth clods and gravel',.62,tex);

  function step(side,x,z,yaw) {
    const cs=Math.cos(yaw),sn=Math.sin(yaw);
    function vertex(p,h,c,n=null) {
      const xx=p.x*side;
      return {p:new V(x+cs*xx-sn*p.y,h,z+sn*xx+cs*p.y),c,n};
    }
    function draw(mesh,a,b,c,reverse=false) {
      if ((side===-1)!==reverse) mesh.tri(a,c,b);
      else mesh.tri(a,b,c);
    }
    function join(mesh,row,next,inward=false) {
      const N=row.length;
      for(let k=0;k<N;k++) {
        const j=(k+1)%N;
        draw(mesh,row[k],row[j],next[j],inward);
        draw(mesh,next[j],next[k],row[k],inward);
      }
    }
    // Projecting an ellipse along each outward normal makes a raised rolled lip.
    // Larger broken smears occur under the toe as the boot lifts off.
    const sole=treadOutline(),N=sole.length,phase=rand()*TAU;
    const samples=sole.map((p,i)=>{
      const tangent=sole[(i+1)%N].clone().sub(sole[(i+N-1)%N]).normalize();
      const normal=new P(tangent.y,-tangent.x);
      const a=TAU*i/N;
      const lift=.66+.16*Math.cos(4*a+phase)+.15*Math.sin(9*a)+.11*rand();
      const drift=(.5+.5*Math.cos(7*a-phase+Math.sin(4*a+phase)))**3;
      const spray=(.5+.5*Math.sin(13*a+phase*.5+Math.cos(5*a)))**3;
      const weight=1-.54*Math.exp(-((p.y-37)**2)/660);
      const d=(15+17*drift+15*spray+rand()*10+(p.y<-122 ? 9 : 0))*weight;
      return {p,normal,h:(11+rand()*5)*lift*weight,d,pinch:rand()*1.2};
    });
    const rings=[];
    // Fraction of the wet rim, pressure height, and hue from inside to outside.
    for (const [q,extra,relative,hue] of [
      [0,3.65,0,'#45291d'],[.043,4.4,.04,'#402a1f'],[.09,4.4,.46,'#603721'],
      [.165,4.3,.91,'#916037'],[.253,3.9,1,'#aa7647'],[.39,3.2,.72,'#85522d'],
      [.58,2,.36,'#804725'],[.76,1.3,.205,'#926039'],[.914,.85,.1,'#6b3f26'],[1,0,0,'#6b3d23']
    ]) {
      const row=samples.map(({p,normal,d,h,pinch})=>{
        const at=p.clone().addScaledVector(normal,q*d);
        const height=extra+h*relative+(q>0 && q<1 ? pinch*(q<.5?.4:1.25) : 0);
        const c=shade(hue).multiplyScalar(.81+rand()*.23+.09*Math.sin(at.x*.16+at.y*.06));
        return vertex(at,height,c);
      });
      rings.push(row);
    }
    for(let j=0;j<rings.length;j++) for(let i=0;i<N;i++) {
      const r=rings[j], prev=rings[Math.max(j-1,0)],next=rings[Math.min(j+1,rings.length-1)];
      const a=r[(i+1)%N].p.clone().sub(r[(i+N-1)%N].p),b=next[i].p.clone().sub(prev[i].p);
      r[i].n=a.cross(b).multiplyScalar(side).normalize();
    }
    for(let j=1;j<rings.length;j++) join(j<4?basin:earthwork,rings[j-1],rings[j]);
    const edge=rings.at(-1),underside=vertex(new P(0,0),0,shade('#663f25'));
    for (let i=0;i<N;i++) draw(earthwork,underside,edge[i],edge[(i+1)%N]);

    // The hobnails leave tiny wells, rounded at the edge and dark at their feet.
    const marks=[];
    function nail(x,y,r) {
      const center=new P(x,y),path=[];
      for (let k=0;k<9;k++) {
        const a=k*TAU/9, size=r*(.92+rand()*.13);
        path.push(center.clone().add(new P(Math.cos(a)*size,Math.sin(a)*size)));
      }
      marks.push({center,path});
    }
    for (const [a,b] of [[-21,-135],[0,-138],[21,-131],[-46,-112],[42,-111],
      [-50,-85],[49,-84],[-49,-53],[48,-51],[-42,-24],[41,-21],[-30,3],[31,4],
      [-29,86],[30,84],[-31,114],[32,114],[-18,131],[4,135],[21,129]]) {
      nail(a,b,4.7+rand()*1.15);
    }
    const floorColor=side>0?'#71452a':'#72482a';
    const floorPts=[...sole,...marks.flatMap(m=>m.path)].map((p,j)=>{
      const c=shade(floorColor).lerp(shade('#473534'),.37+.28*Math.sin(.044*p.y+.021*p.x+phase));
      return vertex(p,3.65,c.multiplyScalar((.8+rand()*.38)*(j<N?.77:1)));
    });
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(sole,marks.map(m=>m.path))) {
      draw(basin,floorPts[a],floorPts[c],floorPts[b]);
    }
    for (const {center,path} of marks) {
      let rim=null;
      for(const [k,h,c] of [[1,3.65,'#7a4d2d'],[.75,2.64,'#522915'],[.54,1.11,'#341e13']]) {
        const next=path.map(p=>vertex(center.clone().lerp(p,k),h,shade(c)));
        if(rim) join(basin,rim,next,true);
        rim=next;
      }
      const mid=vertex(center,1.02,shade('#4c2a19'));
      for(let i=0;i<rim.length;i++) draw(basin,mid,rim[(i+1)%rim.length],rim[i]);
    }

    // Negative of a worn, lugged leather sole. Clay rises into the gaps
    // between the treads and into the unweighted arch.
    function relief(control,h,shadeBase,wide=false) {
      const path=loop(control,wide?44:26);
      const center=path.reduce((p,b)=>p.add(b),new P()).divideScalar(path.length);
      let rim=null;
      for (const [k,y,light] of [[1,0,.53],[.91,.46,.72],[.75,.93,1.16],[.59,1,1]]) {
        const next=path.map(p=>{
          const at=center.clone().lerp(p,k);
          return vertex(at,3.66+h*y*(.91+.09*rand()),shade(shadeBase).multiplyScalar(light*(.87+.17*rand())));
        });
        if (rim) join(basin,rim,next,true);
        rim=next;
      }
      const top=vertex(center,3.66+h*1.1,shade(shadeBase));
      for(let i=0;i<rim.length;i++) draw(basin,top,rim[(i+1)%rim.length],rim[i]);
    }
    relief([[-31,16],[-15,20],[12,19],[38,14],[41,37],[40,67],[26,71],
      [5,68],[-28,74],[-34,66],[-29,40]],6.4,'#794628',true);
    for (let j=0;j<4;j++) {
      const mid=-110+j*30, w=[31,39,38,30][j];
      for(const dir of [-1,1]){
        const a=dir*2,b=dir*(w+(j===3 && dir===side?-8:0));
        const bar=[[a,mid-13],[b,mid+2],[b,mid+11],[a,mid-3]];
        if (dir===-1) bar.reverse();
        relief(bar,(j===0&&side!==dir?2:4.3)+rand()*1.9,'#83522f');
      }
    }
    relief([[-19,82],[-3,83],[19,81],[22,90],[0,92],[-20,90]],5,'#764732');
    relief([[-19,102],[0,104],[21,102],[19,114],[0,118],[-19,114]],5.1,'#804f30');

    // Detached clods, tiny granules and low dragged lobes on the splash edge.
    function clod(pos,r,h,dry,stretch) {
      const hue=shade(dry ? (rand()>.5?'#ba8754':'#8a7559') : (rand()>.5?'#8d532e':'#9f6035'));
      const n=7, wobble=rand()*TAU;
      const ring=[];
      for(let j=0;j<n;j++) {
        const a=j*TAU/n+wobble;
        const f=.72+rand()*.42;
        ring.push(new P(r*Math.cos(a)*f,r*Math.sin(a)*stretch*f));
      }
      const rows=[[.8,0,.62],[1,.35,.77],[.68,.82,1.1]].map(([k,y,v])=>ring.map(t=>{
        const p=pos.clone().addScaledVector(t,k);
        p.y+=y*h*.23;
        return vertex(p,y*h*(.82+.24*rand()),hue.clone().multiplyScalar(v));
      }));
      join(grit,rows[0],rows[1],true);join(grit,rows[1],rows[2],true);
      const up=vertex(pos,h,hue),down=vertex(pos,0,hue);
      for(let j=0;j<n;j++) {
        draw(grit,up,rows[2][(j+1)%n],rows[2][j]);
        draw(grit,down,rows[0][j],rows[0][(j+1)%n]);
      }
    }
    for(let i=0;i<52;i++) {
      const {p,normal,d}=samples[Math.floor(rand()*N)];
      const r=1.4+rand()**2*6.5;
      const at=p.clone().addScaledVector(normal,d+rand()**2*45-6);
      clod(at,r,.9+r*(.49+rand()*.61),rand()>.74,.78+rand()*.88);
    }
    for(let i=0;i<17;i++) {
      const {p,normal,d,h}=samples[Math.floor(rand()*N)];
      const r=3.2+rand()*7;
      clod(p.clone().addScaledVector(normal,d*.59),r,h*.54+r*.66,rand()>.84,1.24);
    }
    for(let j=0;j<4;j++) {
      const start=Math.floor(rand()*N);
      for(let i=0;i<5;i++) {
        const {p,normal}=samples[(i+start)%N];
        const at=p.clone().addScaledVector(normal,-2-rand()*5);
        clod(at,3+rand()*5,5+rand()*5,false,1.25);
      }
    }
  }
  step(1,98,-179,.095);
  step(-1,-98,179,-.12);
  earthwork.finish();basin.finish();grit.finish();
  const center=new THREE.Box3().setFromObject(root).getCenter(new V());
  for(const obj of root.children) obj.geometry.translate(-center.x,0,-center.z);
  return root;
}
