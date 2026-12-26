import * as THREE from 'three';

// 낮은 축대 끝단 · masonry envelope 4 × 1 × .60 m. Flat join at x=-2;
// the other end returns in a semicircle. Keep the small vines facing the path.
export const view = [.69, .49, 1];

export function createProp() {
  const model = new THREE.Group();
  model.name = '낮은 축대 끝단';
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  const paint = (s,k=1)=>new THREE.Color(s).multiplyScalar(k);
  let seed=43261;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const pick=a=>a[Math.floor(rand()*a.length)];
  const between=(p,q,t)=>p.clone().lerp(q,t);
  const bin=()=>({p:[],n:[],c:[],uv:[]});
  const rock=bin(), green=bin();
  function tri(b,a,d,e,ca,cd=ca,ce=ca,na,nd,ne) {
    const norm=d.clone().sub(a).cross(e.clone().sub(a)).normalize();
    const ax=Math.abs(norm.x), ay=Math.abs(norm.y), az=Math.abs(norm.z);
    for (const [p,c,n] of [[a,ca,na],[d,cd,nd],[e,ce,ne]]) {
      b.p.push(...p.toArray());
      b.n.push(...(n ? between(norm,n,.68).normalize() : norm).toArray());
      b.c.push(...c.toArray());
      if (b===rock) b.uv.push((az>=ax||ay>ax ? p.x:p.z)*.85, (ay>az&&ay>ax ? p.z:p.y)*.85);
    }
  }
  function finish(b,name,params) {
    const geo=new THREE.BufferGeometry();
    for (const [key,values,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]]) {
      if (values.length) geo.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    }
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,...params});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;
    model.add(mesh);
  }

  // A single, very low contrast layer of chipped flecks and broad brush strokes.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f5f4f2';
  ctx.fillRect(0,0,512,512);
  for (let i=0;i<1650;i++) {
    const x=rand()*512,y=rand()*512,r=i<105?range(12,61):range(.7,6);
    const f=range(.18,.77);
    ctx.fillStyle=rand()<.6?'#756655':'#ffffff';
    ctx.globalAlpha=i<105 ? range(.02,.078):range(.026,.14);
    const shape=[];
    for (let j=0;j<8;j++){
      const a=j*Math.PI*.25, q=range(.54,1);
      shape.push([Math.cos(a)*q*r,Math.sin(a)*q*r*f]);
    }
    for (const dx of [0,x<256?512:-512]) for (const dy of [0,y<256?512:-512]) {
      ctx.beginPath();
      for(const [u,v] of shape) ctx.lineTo(x+dx+u,y+dy+v);
      ctx.fill();
    }
  }
  const grain=new THREE.CanvasTexture(canvas);
  grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  grain.colorSpace=THREE.SRGBColorSpace;
  grain.anisotropy=4;

  // Closed, hewn stones. Variable shoulder cuts carry around each end return.
  function stone(x0,x1,y0,y1,z,shade,bevel,round=false,plain=false) {
    const h=y1-y0, flush=x0===-2;
    const end=round?1.70:x1, cut=plain?.004:range(.013,.03);
    const n=plain?2:Math.max(3,Math.round((end-x0)/.085));
    const contour=[];
    function point(fn,isFace=false) {
      const nick=(!plain&&isFace&&rand()<.14);
      contour.push({fn,nick:nick?range(.008,.034):0,upper:rand()<.57,
        relief:plain?0:range(-.005,.005),bend:plain?0:range(-.006,.006),
        tint:plain?1:range(.91,1.07), b:plain?1:range(.78,1.24)});
    }
    function side(i,s) {
      const t=i===n?1:i===0?0:(i+range(-.2,.2))/n;
      point(d=>{
        const L=flush?x0:x0+d+cut, R=round?end:end-d-cut;
        return [L+(R-L)*t,(z-d)*s];
      },i!==n&&i!==0);
    }
    for(let i=0;i<=n;i++) side(i,1);
    if(round) {
      for(let i=1;i<14;i++) point(d=>[end+(z-d)*Math.sin(i*Math.PI/14),(z-d)*Math.cos(i*Math.PI/14)],true);
    } else {
      for(const t of [1,.57,0,-.57,-1]) point(d=>[x1-d,(z-d-cut)*t]);
    }
    for(let i=n;i>=0;i--) side(i,-1);
    if(!flush) for(const t of [-1,-.57,0,.57,1]) point(d=>[x0+d,(z-d-cut)*t]);

    const face=paint(shade);
    const rows=[[0,1,.57],[.33,.32,.72],[1,0,.87],[2,0,.98],
                [1,0,1.02],[.34,.31,1.1],[0,1,1.13]];
    const rings=rows.map(([a,offset,brightness],j)=>contour.map((s,i)=>{
      const chip=s.upper===(j>3)?s.nick:0;
      const chamfer=(bevel*s.b+chip)*offset;
      const d=chamfer+s.relief+(j===3 ? -s.bend*.55:0);
      const [x,v]=s.fn(d);
      const by=(bevel*s.b+chip*.94)*a;
      const y=j===3 ? (y0+y1)/2+s.bend : (j<3?y0+by:y1-by);
      const value=(.55+.31*y)*brightness*s.tint;
      return {p:V(Math.min(x,2),y,THREE.MathUtils.clamp(v,-.3,.3)), c:face.clone().multiplyScalar(value)};
    }));
    const N=contour.length;
    for(let j=0;j<7;j++) for(let i=0;i<N;i++){
      const t=rings[j][(i+1)%N].p.clone().sub(rings[j][(i+N-1)%N].p);
      const u=rings[Math.min(6,j+1)][i].p.clone().sub(rings[Math.max(0,j-1)][i].p);
      const q=t.cross(u).normalize();
      if(j===0||j===6) q.set(0,j===0?-1:1,0);
      rings[j][i].normal=q;
    }
    function draw(a,b,c) {
      tri(rock,a.p,b.p,c.p,a.c,b.c,c.c,a.normal,b.normal,c.normal);
    }
    const middle=j=>({p:V((x0+x1)/2,j?y1:y0,0),c:face.clone().multiplyScalar(j?1.09:.47),normal:V(0,j?1:-1,0)});
    for(let i=0;i<N;i++) {
      const k=(i+1)%N;
      for(let j=0;j<6;j++) {
        const a=rings[j],b=rings[j+1];
        draw(a[i],a[k],b[k]);
        draw(a[i],b[k],b[i]);
      }
      draw(rings[0][k],rings[0][i],middle(0));
      draw(rings[6][i],rings[6][k],middle(6));
    }
    // Shallow chips taper into a facet instead of scoring the entire face.
    if(!plain) for(const i of [1,n-2]) if(rand()<.48) {
      const j=rand()<.5?4:2;
      const a=rings[j][i].p, b=rings[j][i+1].p, d=rings[3][i].p;
      const q=between(a,b,.27).lerp(d,.26);
      const r=between(a,b,.57).lerp(d,.29);
      const t=between(q,d,.3);
      q.z+=.002; r.z+=.002; t.z+=.003;
      tri(rock,t,r,q,face.clone().multiplyScalar(.51));
    }
  }
  stone(-1.981,1.91,.021,.962,.208,'#55493d',.009,true,true);
  const rows=[
    [0,.286,.276,[-2,-1.30,-.97,-.31,.34,.85,1.38,2],
      ['#918d81','#aca388','#a6a18d','#8e9086','#a59b87','#a7a18e','#aea994']],
    [.293,.563,.26,[-2,-1.67,-1.12,-.56,.102,.54,1.125,2],
      ['#a9a692','#aaa08a','#8e9189','#bcb39a','#b4a68a','#989989','#b1a993']],
    [.57,.814,.253,[-2,-1.46,-.805,-.165,.325,.968,1.43,2],
      ['#ad9f89','#bbb29c','#afa993','#96988d','#b5ac92','#ada994','#b5ad98']],
    [.823,1,.295,[-2,-1.15,-.51,.204,.768,1.26,2],
      ['#c7b99f','#b6af9e','#c1b79e','#c5baa6','#bdb198','#c5bda8']]
  ];
  for(const [lo,hi,r,ends,colors] of rows) {
    for(let i=0;i<ends.length-1;i++) {
      const last=i===ends.length-2;
      stone(i?ends[i]+.004:-2,last?2:ends[i+1]-.004,lo,hi,
        last?(hi===1?.297:r+.015):r+range(-.004,.003),colors[i],hi===1?.021:.026,last);
    }
  }
  // Moss pillows sit in the seams, with a fresher green cap.
  function cushion(x,y,z,w,h,d) {
    const c=paint(pick(['#7e903d','#7e8534','#a5ad49','#6a823c']));
    let prev;
    for (const a of [-1.45,-.32,.67,1.5]) {
      const ring=[];
      for(let j=0;j<7;j++){
        const t=j*Math.PI*2/7;
        const r=Math.cos(a)*range(.87,1.12);
        ring.push({p:V(x+w*r*Math.cos(t),y+h*Math.sin(a),z-d*r*Math.sin(t)),
          c:c.clone().multiplyScalar(.74+.48*Math.sin(a))});
      }
      if(prev) for(let j=0;j<7;j++) {
        const k=(j+1)%7,p=prev[j],q=prev[k],u=ring[j],v=ring[k];
        tri(green,p.p,q.p,v.p,p.c,q.c,v.c);
        tri(green,p.p,v.p,u.p,p.c,v.c,u.c);
      }
      prev=ring;
    }
  }
  for(const [x,y,z,s,count] of [[1.25,1,.20,1,17],[1.32,.815,.26,1,12],[-1.14,1,.21,.84,11],
       [-.48,.817,-.256,1,11],[.42,.29,.266,.67,8],[-1.22,.296,.265,.6,8],[.07,.567,-.25,.7,9]]) {
    for(let k=0;k<count;k++){
      const a=(k/count-.5)*2;
      const q=s*(1-.45*Math.abs(a))*range(.72,1.16);
      cushion(x+a*.18,y+range(-.004,.003),z+range(-.036,.034),.06*q,.026*q,.052*q);
    }
  }

  // Trailing ivy. Folded lobes and a pale primary vein on each leaf.
  function cord(p,q,r,c){
    const w=q.clone().sub(p).normalize(),u=w.clone().cross(V(.11,.16,1)).normalize().multiplyScalar(r);
    const v=w.clone().cross(u);
    let A,B;
    for(let k=0;k<=5;k++){
      const t=k*Math.PI*2/5;
      const d=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t));
      const a=p.clone().add(d),b=q.clone().add(d);
      if(k) {
        tri(green,A,a,b,c); tri(green,A,b,B,c);
      }
      A=a; B=b;
    }
  }
  function ivy(x,s,length,dir) {
    const stalk=paint('#59632d');
    let p=V(x,1.005,s*.211);
    for(let i=0;i<length;i++) {
      const t=i/(length-1);
      const q=V(x+dir*(.05*Math.sin(i*.97)+t*.126),i===0?1.002:.996-i*.052,
        s*((i<=3?.306:.288)+.005*Math.cos(i*1.2)));
      cord(p,q,.004,stalk); p=q;
      if(!i) continue;
      const flip=i%2?1:-1, angle=flip*range(.39,1.19);
      const root=q.clone().add(V(.022*flip,.001,.009*s));
      cord(q,root,.003,stalk);
      const size=range(.088,.138)*(1.1-.41*t);
      const down=V(Math.sin(angle),-Math.cos(angle),.14*s).normalize().multiplyScalar(size);
      const side=V(Math.cos(angle),Math.sin(angle),.28*flip*s).normalize().multiplyScalar(size);
      const at=(u,v,d)=>root.clone().addScaledVector(side,u).addScaledVector(down,v).add(V(0,0,s*size*d));
      const shape=[[0,0],[-.27,-.13],[-.42,.07],[-.35,.25],[-.55,.49],[-.26,.53],
                   [0,1],[.22,.51],[.53,.42],[.36,.2],[.43,.05],[.22,-.11]];
      const center=at(0,.32,.156);
      const pts=shape.map(([u,v])=>at(u,v,range(-.018,.031)));
      const color=paint(pick(['#628d3a','#68922d','#83a43e','#a6b542','#4e7d37','#8da43c']));
      for(let j=0;j<pts.length;j++) {
        const c=color.clone().multiplyScalar(j<6?.83:1.05);
        tri(green,center,pts[j],pts[(j+1)%pts.length],c.clone().multiplyScalar(.67),c,c.clone().multiplyScalar(1.15));
      }
      const vein=paint('#c3cb66',.75);
      const A=at(-.021,.32,.167),B=at(.021,.32,.167);
      tri(green,at(0,0,.014),A,B,vein);
      tri(green,A,at(0,.99,.046),B,vein);
    }
  }
  ivy(1.25,1,11,-1); ivy(1.33,1,6,1); ivy(-1.135,1,6,-1);
  ivy(-.48,-1,9,1); ivy(1.23,-1,5,-1);
  finish(rock,'Honed limestone and recessed lime mortar',{roughness:.91,map:grain});
  finish(green,'Ivy and seam moss',{roughness:.76,side:THREE.DoubleSide});
  return model;
}
