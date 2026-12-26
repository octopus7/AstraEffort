import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.76,.65,1];
const {Vector3:V,Color:C}=THREE;
const tau=Math.PI*2;
const v=(x,y,z)=>new V(x,y,z);

// Two metre fractured backbone and the remaining length of the second end.
// Place at ground centre. X is the barrier line, +Z faces the approach.
function timberSheet(rand){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f3e1c8';ctx.fillRect(0,0,1024,1024);
  const drift=(x,y)=>x+7*Math.sin(.009*y+x*.031)+1.7*Math.sin(y*.037+x*.018)+Math.cos(y*.067+x);
  for(let i=0;i<580;i++){
    const x=rand()*1064-20,y0=rand()*1560-550;
    const h=120+rand()**2*830,w=(i<90?6:1)+(i<90?24:4)*rand();
    ctx.beginPath();
    const tint=['#633b207e','#b276437f','#914d208c','#fffae6c0','#f9d7935e'];
    ctx.fillStyle=tint[Math.floor(rand()*tint.length)];
    for(let j=0;j<=120;j++){
      const t=(j<60?j:120-j)/60,y=y0+t*h;
      const hwidth=(.4+.14*Math.sin(t*9+x)+.08*Math.cos(y*.078))*w;
      const m=Math.sin(t*Math.PI)**.46;
      ctx.lineTo(drift(x,y)+m*hwidth*(j<60?1:-1),y);
    }ctx.fill();
  }
  for(let i=0;i<8;i++){
    const x=80+rand()*864,y=88+rand()*848;
    for(let j=0;j<5;j++){
      const a=1-j*.186;
      ctx.beginPath();
      ctx.fillStyle=['#e0c6a0','#cfa574','#e5bc89','#9d6233','#6c3d20'][j];
      for(let k=0;k<32;k++){
        const theta=tau*k/32;
        ctx.lineTo(x+a*(26*Math.sin(theta)+6*Math.sin(theta*3.0)),y+a*(56*Math.cos(theta)+9*Math.cos(theta*4)));
      }ctx.fill();
    }
  }
  for(let i=0;i<380;i++){
    const x=rand()*1024,y=rand()*1024,r=rand()*3+1;
    ctx.fillStyle=rand()<.5?'#fff3cb8f':'#77442c6e';ctx.beginPath();ctx.moveTo(x-r,y);
    ctx.lineTo(x+1,y+rand()*41);ctx.lineTo(x+r,y+3);ctx.lineTo(x+rand()*5,y-rand()*36);ctx.fill();
  }
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
export function createProp(){
  const group=new THREE.Group();group.name='무너진 바리케이드';
  let seed=95266;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const parts=new Map();
  function material(name,roughness,metalness=0,map=null){
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    parts.set(m,[]);return m;
  }
  const sheet=timberSheet(rand);
  const timber=material('Stripped pine and vermilion paint',.79,0,sheet);
  const cut=material('Split heartwood · fresh axe scars',.86,0,sheet);
  const iron=material('Blackened strap iron and scale',.54,.63);
  const cord=material('Tarred hemp bindings',.85);
  function add(g,m,c){
    if(g.index)g=g.toNonIndexed();
    if(!g.getAttribute('color')){
      const color=new C(c),n=g.getAttribute('position').count;
      const arr=new Float32Array(n*3);
      for(let i=0;i<n;i++)color.toArray(arr,i*3);
      g.setAttribute('color',new THREE.BufferAttribute(arr,3));
    }
    parts.get(m).push(g);
  }
  function faces(list,m){
    const g=new THREE.BufferGeometry(),p=[],uv=[],col=[];
    for(const [x,c,s,t] of list){
      p.push(...x.toArray());uv.push(s,t);col.push(c.r,c.g,c.b);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.computeVertexNormals();add(g,m);
  }
  function join(a,b,m){
    const vtx=[];
    for(let i=0;i<a.length-1;i++)vtx.push(a[i],a[i+1],b[i+1],a[i],b[i+1],b[i]);
    faces(vtx,m);
  }
  function frame(a,b){
    const delta=b.clone().sub(a),length=delta.length(),axis=delta.normalize();
    const u=new V(0,1,0).cross(axis).normalize(),w=axis.clone().cross(u);
    const normal=t=>u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w,Math.sin(t));
    const at=(h,t=0,r=0)=>a.clone().addScaledVector(axis,h).addScaledVector(normal(t),r);
    return {axis,length,normal,at};
  }
  function bolt(p,n,r,shade){
    const g=new THREE.SphereGeometry(1,8,5);
    g.scale(r,r*.58,r);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0,1,0),n));
    g.translate(...p.toArray());add(g,iron,shade);
  }
  function collar(f,h,r,width){
    const profile=[[-.52,-.005,0x29383b],[-.52,.009,0x3f5960],[-.44,.015,0x81939a],
      [-.36,.015,0x455a63],[.38,.015,0x28404c],[.46,.015,0x779291],[.52,.009,0xa4aa9d],[.52,-.009,0x475051]];
    let prev;
    for(const [dh,dr,tint] of profile){
      const row=[];
      for(let i=0;i<=20;i++){
        const a=tau*i/20;
        const c=new C(tint).lerp(new C(0xa65931),Math.max(0,Math.cos(5*a+.9))**4*.45);
        row.push([f.at(h+dh*width,a,r+dr),c,i/20,dh+.53]);
      }
      if(prev)join(prev,row,iron);prev=row;
    }
    for(let i=0;i<7;i++){
      const a=i*tau/7;
      bolt(f.at(h,a,r+.014),f.normal(a),width*.144,0x9c8670);
    }
  }
  function pole(a,b,r,tip,tone,coat=false){
    const f=frame(a,b),L=f.length,n=tip==='split'?22:14;
    const start=rand(),tints=Array.from({length:n},()=>.89+.18*rand());
    const radii=Array.from({length:n},()=>r*(.954+rand()*.057));
    const lengths=Array.from({length:n},(_,i)=>L-(tip==='split'?(rand()*.82+(i%2)*1.05)*r:0));
    const axe=Array.from({length:n},()=>L-r*(2.16+rand()*1.53));
    const bandTop=L-r*3.84;
    function ring(y,rr,color,jitter=0,custom=null){
      const row=[];
      for(let i=0;i<=n;i++){
        const k=i%n,a=tau*i/n;
        const ht=typeof y==='function'?y(k):y;
        const c=new C(color).multiplyScalar(tints[k]*(1-.053*Math.sin(a*3)));
        const rad=typeof rr==='function'?rr(k):rr;
        const pos=f.at(ht,a,rad*radii[k]+jitter*Math.sin(7*a+ht*4));
        if(custom)custom(pos,c,k);
        if(pos.y<.18)c.lerp(new C(0x352521),Math.max(0,.18-pos.y)*1.87);
        row.push([pos,c,start+i/n,.03+ht/L*.935]);
      }
      return row;
    }
    function cap(row,sign,y,scale=1){
      const center=[f.at(y),new C(0xca8949),.5,.5];
      let last=row;
      for(let j=0;j<4;j++){
        const k=j===3?0:[.83,.68,.57][j];
        const t=[0xd79954,0x987042,0xcc8a46,0xa46537][j];
        const next=ring(y,k*scale,t);
        const q=[];
        for(let i=0;i<n;i++){
          const a=sign>0?i:i+1,b=sign>0?i+1:i;
          if(k===0)q.push(last[a],last[b],center);
          else q.push(last[a],last[b],next[b],last[a],next[b],next[a]);
        }faces(q,cut);last=next;
      }
    }
    let prev=ring(0,.88,0x94603a);cap(prev,-1,0);
    function segment(row,m=timber){join(prev,row,m);prev=row;}
    segment(ring(.086*r,1,tone));
    if(tip==='point'){
      segment(ring(bandTop*.55,1.004,tone,.0022));
      if(coat){
        const paint=(off,c)=>ring(k=>bandTop+r*(off+Math.cos(k*4.1)*.146),.991,c,.0007,(_,col,k)=>{
          col.lerp(new C(tone),Math.max(0,Math.cos(k*6.72+off*1.15))**4*.92);
        });
        segment(paint(-1.71,tone));
        prev=paint(-1.71,0x983226);
        segment(paint(-1.39,0xc04932));
        prev=paint(-1.39,tone);segment(paint(-1.16,tone));
        prev=paint(-1.16,0xb13926);segment(paint(-.19,0xcf3922));
        prev=paint(-.19,tone);
      }
      segment(ring(k=>axe[k],.986,tone,.0014));
      prev=ring(k=>axe[k],.986,0xd99c57,.0014);
      segment(ring(k=>axe[k]+(L-axe[k])*.32,.761,0xe4ad68,.002,(_,c,k)=>c.multiplyScalar(.95+.19*Math.sin(k*2.4))),cut);
      segment(ring(L-.029,.145,0xf4c280,.002),cut);
      segment(ring(L,.038,0xffce82),cut);
      cap(prev,1,L,.038);
    }else if(tip==='split'){
      segment(ring((L-2*r)*.61,1.007,tone,.0014));
      segment(ring(k=>lengths[k]-.11*r,1,tone,.0017));
      segment(ring(k=>lengths[k],.938,0xd99d57),cut);
      segment(ring(k=>lengths[k]-.188*r,.66,0xd39a53),cut);
      const p=ring(k=>L-r*(1.27+Math.sin(k*5)*.29),.31,0x9b5c2c);
      segment(p,cut);
      const center=[f.at(L-1.48*r),new C(0xb67037),.5,.42],q=[];
      for(let i=0;i<n;i++)q.push(p[i],p[i+1],center);
      faces(q,cut);
    }else{
      segment(ring(L-.02,1,tone));
      segment(ring(L,.89,0xcc8345));
      cap(prev,1,L);
    }
    return f;
  }
  // Multi-ply cord occupies the valleys between the staves and collars.
  function twist(points,r,turns,n){
    const spline=new THREE.CatmullRomCurve3(points);
    const frames=spline.computeFrenetFrames(n,false);
    for(let j=0;j<3;j++){
      const centers=[];
      for(let i=0;i<=n;i++){
        const a=tau*(turns*i/n+j/3);
        centers.push(spline.getPointAt(i/n)
          .addScaledVector(frames.normals[i],.46*r*Math.cos(a))
          .addScaledVector(frames.binormals[i],.46*r*Math.sin(a)));
      }
      const thread=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(centers),n,r*.557,5);
      add(thread,cord,[0xc0894a,0xeab976,0xa97740][j]);
    }
  }
  function bind(f,h,r,count,tail=false){
    const pts=[];
    for(let j=0;j<=count*14;j++){
      const a=tau*(j/14+.6);
      pts.push(f.at(h+j*.031/14,a,r+.011));
    }
    if(tail){
      const end=pts[pts.length-1];
      pts.push(end.clone().add(v(.048,-.078,.18)),v(end.x+.081,.033,end.z+.24),
        v(end.x+.157,.024,end.z+.314),v(end.x+.26,.02,end.z+.32),v(end.x+.36,.02,end.z+.3));
    }
    twist(pts,.0165,count*12+(tail?6:0),count*64+(tail?44:0));
  }
  // The left cheval is still carrying weight. The second has sheared away
  // and the fragments of the right crossing lie flat on either side.
  const spine=pole(v(-1.523,.785,-.02),v(.43,.162,.034),.151,'split',0x95552e);
  collar(spine,.091,.151,.113);collar(spine,.668,.151,.098);
  collar(spine,1.478,.151,.117);
  const left=pole(v(-1.305,.075,-.612),v(-1.209,1.446,.758),.105,'point',0xa96c40,true);
  const rear=pole(v(-1.02,.07,.607),v(-1.071,1.361,-.672),.10,'point',0x935735,true);
  collar(left,1.259,.105,.073);collar(rear,1.162,.1,.067);
  bind(spine,.79,.151,3);
  const tipped=pole(v(-.652,.086,-.669),v(-.391,.888,.931),.097,'point',0xc18448,true);
  pole(v(-.323,.085,.726),v(-.123,.662,-.444),.095,'split',0x8e522e);
  collar(tipped,1.14,.097,.071);
  bind(spine,1.6,.151,3,true);
  const fallen=pole(v(1.523,.166,.098),v(.613,.157,-.066),.145,'split',0x9e6339);
  collar(fallen,.092,.145,.114);collar(fallen,.575,.145,.083);
  const end=pole(v(1.245,.094,-.677),v(.844,.191,.961),.092,'point',0xaa6d3b,true);
  collar(end,1.105,.092,.068);
  const stub=pole(v(1.465,.089,.568),v(.806,.354,-.597),.09,'split',0xa46839);
  bind(stub,.225,.09,2);
  // A snapped-off point and the remaining long slivers from the split rail.
  pole(v(.556,.076,.603),v(-.233,.074,.928),.078,'point',0xa56b3b,true);
  for(const [x,z,dx,dz,r] of [[.545,.353,-.368,.192,.031],[.55,-.307,-.43,-.067,.023],
    [.126,.24,-.269,.197,.019],[.676,.352,-.152,.176,.021]]){
    pole(v(x,r+.001,z),v(x+dx,r+.002,z+dz),r,'split',0xd89957);
  }
  for(const [mat,list] of parts){
    const g=mergeGeometries(list);const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name;group.add(mesh);
  }
  const bounds=new THREE.Box3().setFromObject(group);
  const center=bounds.getCenter(new V());
  for(const mesh of group.children)mesh.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return group;
}
