import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.674,.557,1];

export function createProp(){
  const root=new THREE.Group();
  const buckets=new Map();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=.21,roughness=.64)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  let seed=1281965;
  const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const pi=Math.PI;
  function add(material,g){
    if(!buckets.has(material)) buckets.set(material,[]);
    buckets.get(material).push(g.index?g.toNonIndexed():g);
  }
  function flush(parent=root){
    for(const [m,parts] of buckets){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name; parent.add(mesh);
    }
    buckets.clear();
  }
  root.name='Chandler’s compressed meadow hay';
  const range=(a,b)=>a+next()*(b-a),pick=a=>a[Math.floor(next()*a.length)];
  // Two independent painted maps. Long stems wrap the four sides, the two
  // small end faces show the chopped, pressed ends of the flakes.
  function fields(chopped){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    const w=c.width=chopped?512:1024,h=c.height=chopped?512:2048;
    const p=c.getContext('2d');
    p.fillStyle=chopped?'#a87b38':'#9d7036';p.fillRect(0,0,w,h);
    p.lineCap='round';
    const straw=['#d8af4f','#b58631','#efc365','#ba8c43','#a98942','#bda04a',
      '#e2b957','#aa923d','#d4a945','#b0ac54','#d39e44','#b8822e','#e5bd66'];
    for(let i=0;i<(chopped?445:1180);i++){
      const x=range(-20,w+20),y=range(0,h),angle=chopped?range(0,pi):range(-.42,.42);
      const length=chopped?range(15,64):range(58,245);
      const r=range(7,28);
      p.fillStyle=pick(['#a17f2e','#bf8c39','#b08239','#c39236','#aa8a3c','#956730']);
      p.beginPath();p.ellipse(x,y,length*.5,r,angle,0,2*pi);p.fill();
    }
    for(let i=0;i<(chopped?3110:10700);i++){
      const x=range(-84,w),y=range(0,h);
      const a=chopped?range(-1.8,1.8):Math.sin(.024*y)*.115+range(-.47,.47);
      const len=chopped?range(6,45):range(27,158),thick=range(1.1,chopped?5.5:7.1);
      const dy=len*Math.sin(a),dx=len*Math.cos(a);
      const bend=range(-.098,.098)*len;
      const color=pick(straw);
      function draw(v){
        p.beginPath();p.moveTo(x,v);
        p.quadraticCurveTo(x+.42*dx,v+.46*dy+bend,x+dx,v+dy);
        p.lineWidth=thick+1.15;p.strokeStyle='#61380759';p.stroke();
        p.lineWidth=thick;p.strokeStyle=color;p.stroke();
        if(thick>3.9){
          p.beginPath();p.moveTo(x+1,v-1);
          p.quadraticCurveTo(x+.42*dx,v+.46*dy+bend-1,x+dx,v+dy-1);
          p.strokeStyle='#ffe7a475';p.lineWidth=thick*.24;p.stroke();
        }
      }
      draw(y);if(y<105)draw(y+h);if(y>h-105)draw(y-h);
    }
    if(chopped)for(let i=0;i<864;i++){
      const x=next()*w,y=next()*h,r=range(.65,3.7);
      p.beginPath();p.ellipse(x,y,r,r*.65,next()*pi,0,pi*2);
      p.lineWidth=1.7;p.strokeStyle='#f9d47c';p.fillStyle='#76552c';p.fill();p.stroke();
    }
    const t=new THREE.CanvasTexture(c);
    t.name=chopped?'Cut stem cross sections':'Pressed golden grass';
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapT=THREE.RepeatWrapping;
    return t;
  }
  const sideMap=fields(false),endMap=fields(true);
  // Geometry uses a separate seed for reproducibility in non-DOM exporters.
  seed=7731461;
  const pressed=mat('Cured hay in the press',sideMap?0xf3eedf:0xc99842,.01,.95);
  pressed.map=sideMap;pressed.vertexColors=true;
  const cut=mat('Dry broken stalk ends',endMap?0xfff5db:0xd5ad52,.01,.94);
  cut.map=endMap;cut.vertexColors=true;
  const stems=[0xc6a445,0xbc984b,0xe3c665,0xe8b654,0x9d984c,0xe7bc63,0xb88d33,
               0x916d2a,0xf4d881,0xa79943].map((v,i)=>mat('Hay stem tone '+(i+1),v,.005,.89));
  const rope=mat('Tarred sisal binder',0x70412b,.01,.82);
  const braid=mat('Sisal twist',0xaa7650,.01,.89);
  const lint=mat('Unlaid fibres',0xcba778,.01,.88);
  // A 1.04 m press. Slight swelling between two bindings, a flatter underside
  // for stacking, and bevels at the shorter ragged ends.
  const H=.239,D=.265,L=.52;
  const tie=(k,t)=>k*.266+.0031*Math.cos(pi*t*1.5+1.26*k)+.003*Math.sin(2*pi*t);
  function profile(t){
    t=(t%4+4)%4;
    const s=Math.floor(t),v=t-s,a=s*pi/2,cy=Math.cos(a),sz=Math.sin(a);
    const p=(s%2===0?H:D)-.058,q=(s%2===0?D:H)-.058;
    const theta=a+Math.max(0,(v-.75)*2*pi);
    const y=Math.cos(theta),z=Math.sin(theta),b=q*Math.min(1,v/.375-1);
    return [p*cy-b*sz+.058*y,p*sz+b*cy+.058*z,y,z];
  }
  const squeeze=(x,t)=>Math.exp(-(((x-tie(1,t))/.029)**2))+Math.exp(-(((x-tie(-1,t))/.029)**2));
  const grain=(x,t)=>.0042*Math.sin(t*11*pi+.8*Math.cos(x*18))
    +.0031*Math.sin(t*pi*22+x*6)+.0037*Math.cos(t*pi*5+x*14)+.0028*Math.cos(18*pi*t+37*x);
  function surface(x,t){
    let [y,z,ny,nz]=profile(t);
    const channel=squeeze(x,t),en=Math.max(0,(Math.abs(x)-.446)/.074);
    const puff=.005+.009*Math.cos(12*x)+grain(x,t)+.0048*Math.cos(pi*t*4);
    const lateral=(1-channel)*puff-.019*channel-.021*en**2;
    const under=ny<-.89&&y<-.22;
    const yy=under? Math.max(0,H+y+.017*channel+.016*en**2) : Math.max(0,H+y+ny*lateral);
    const tip=en**3*(.008*Math.cos(13*pi*t)+.007*Math.sin(21*pi*t));
    return V(x+tip,yy,z+nz*lateral);
  }
  function grid(m,p,u,c,ix){
    const g=new THREE.BufferGeometry();
    for(const [name,data,stride]of [['position',p,3],['uv',u,2],['color',c,3]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,stride));
    g.setIndex(ix);g.computeVertexNormals();add(m,g);
  }
  const xs=[];
  for(let i=0;i<=40;i++)xs.push(L*(i/20-1));
  for(const k of [-1,1])xs.push(k*.245,k*.268,k*.278,k*.508);
  xs.sort((a,b)=>a-b);
  const N=64;
  {
    const p=[],u=[],c=[],ix=[];
    xs.forEach((x,i)=>{
      for(let j=0;j<=N;j++){
        const t=j*4/N;
        const q=surface(x,t),shade=1.02-.38*squeeze(x,t)-.16*Math.max(0,1-q.y/.067)
          +.056*Math.sin(pi*t*5.5+x*8)+range(-.049,.049);
        p.push(...q.toArray());u.push(x/L*.5+.5,1-j/N);
        c.push(shade,shade,shade*.99);
        if(i>0&&j>0){
          const d=i*(N+1)+j,b=d-1,e=d-N-1,a=e-1;
          ix.push(a,e,b,b,e,d);
        }
      }
    });
    grid(pressed,p,u,c,ix);
  }
  for(const k of [-1,1]){
    const p=[k*L,H,0],u=[.5,.5],c=[.93,.95,.91],ix=[];
    for(let i=1;i<=6;i++){
      const f=i/6;
      for(let j=0;j<N;j++){
        const q=surface(k*L,4*j/N);
        q.y=H+(q.y-H)*f;
        q.z*=f;
        if(i<6)q.x=k*(L+range(-.008,.011)+.006*Math.sin(38*q.y+.57));
        p.push(...q.toArray());u.push(.5+.46*q.z/D,.5+.46*(q.y-H)/H);
        const v=range(.86,1.09);c.push(v,v,v*.96);
        const a=1+(i-1)*N+j,b=1+(i-1)*N+(j+1)%N;
        if(i===1)ix.push(0,a,b);else ix.push(a-N,a,b,a-N,b,b-N);
      }
    }
    if(k<0)ix.reverse();
    grid(cut,p,u,c,ix);
  }
  // A few stalks rise out of every pressed face. Keep tips outside the grooves
  // and individually tapered so the silhouette remains soft, even at grazing angles.
  const blades=stems.map(()=>({p:[],uv:[]}));
  function stalk(a,b,c,n,w,tone) {
    const u=c.clone().sub(a).normalize(),v=V().crossVectors(n,u).normalize();
    const h=V().crossVectors(u,v);
    const rows=[a,b,c].map((q,i)=>{
      const d=w*[.61,1,.17][i];
      return [q.clone().addScaledVector(v,-d).addScaledVector(h,-d*.25),
        q.clone().addScaledVector(v,d).addScaledVector(h,-d*.25),q.clone().addScaledVector(h,d*.53)];
    });
    const {p,uv}=blades[tone];
    for(let i=0;i<2;i++){
      const f=rows[i],g=rows[i+1];
      for(let j=0;j<3;j++){
        const k=(j+1)%3;
        for(const v of [f[j],f[k],g[k],f[j],g[k],g[j]])p.push(v.x,Math.max(0,v.y),v.z);
        uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
      }
    }
  }
  const areas=[[-L,-.287],[-.247,.247],[-.246,.246],[.287,L]];
  for(let i=0;i<613;i++){
    const [l,r]=pick(areas);
    const t=range(-.97,1.896);
    const len=range(.038,i%6?.131:.201),mid=range(l+.41*len,r-.41*len);
    const x0=mid-.5*len,x1=mid+.5*len,dt=range(-.107,.107);
    const [, ,y,z]=profile(t),n=V(0,y,z);
    const a=surface(x0,t-dt*.5).addScaledVector(n,-.006);
    const b=surface(mid,t+range(-.014,.014)).addScaledVector(n,range(.001,.009));
    const c=surface(x1,t+dt*.5).addScaledVector(n,i%5?-.004:range(.007,.024));
    const w=range(.0014,.0045);
    stalk(a,b,c,n,w,Math.floor(next()*stems.length));
  }
  for(const k of [-1,1]){
    for(let j=0;j<107;j++){
      const y=range(.037,.438),z=range(-.228,.228);
      const a=V(k*(L-.013),y,z),b=V(k*(L+range(.008,.021)),y+range(-.026,.025),z+range(-.022,.022));
      const c=V(k*(L+range(.006,.044)),b.y+range(-.028,.027),b.z+range(-.025,.025));
      stalk(a,b,c,V(k,0,0),range(.0014,.0048),Math.floor(next()*stems.length));
    }
    for(let group=0;group<22;group++){
      const t=range(-.6,1.78),[,,y,z]=profile(t),n=V(0,y,z);
      for(let j=0;j<3;j++){
        const v=t+j*.008;
        const a=surface(k*.452,v).addScaledVector(n,-.003);
        const b=surface(k*.5,v+range(-.017,.017)).addScaledVector(n,range(.003,.015));
        const c=b.clone().add(V(k*range(.032,.087),range(-.033,.023),range(-.039,.028)));
        stalk(a,b,c,n,range(.0019,.0043),Math.floor(next()*stems.length));
      }
    }
  }
  blades.forEach(({p,uv},i)=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();add(stems[i],g);
  });
  function cord(m,points,r,count,sides,loop=false) {
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,loop),count,r,sides,loop));
  }
  for(const k of [-1,1]){
    const route=[],lay=[];
    for(let j=0;j<256;j++){
      const t=4*j/256,x=tie(k,t),[,,y,z]=profile(t);
      const n=V(0,y,z),p=surface(x,t).addScaledVector(n,y<-.74?.0045:.0093);
      if(j%2===0)route.push(p);
      const a=pi*2*j*46/256;
      const radius=y<-.75?.009:.0108;
      lay.push(p.clone().addScaledVector(n,radius*Math.sin(a)).addScaledVector(V(1,0,0),radius*Math.cos(a)));
    }
    cord(rope,route,.0102,100,8,true);
    cord(braid,lay,.003,292,4,true);
    // Two half hitches and short frayed tails. Both stretch from real binding
    // grooves rather than hovering at the crown of the bale.
    const t=.406+k*.116,x=tie(k,t),p=surface(x,t).add(V(0,.009,0));
    function loc(dx,dy,dz){return p.clone().add(V(k*dx,dy,dz));}
    for(const j of [-1,0,1])
      add(j===0?braid:rope,new THREE.TorusGeometry(.0153,.0069,7,14)
        .rotateY(.21*j).rotateX(.13).translate(p.x,p.y+.005,p.z+j*.013));
    cord(rope,[loc(0,.005,-.041),loc(-.012,.02,-.019),loc(-.032,.04,-.014),
      loc(-.065,.042,-.039),loc(-.081,.03,-.068),loc(-.069,.025,-.077),
      loc(-.036,.031,-.067),loc(.002,.022,-.011),loc(.024,.029,.008),
      loc(.056,.037,.017),loc(.101,.023,.057)],.0077,32,6);
    cord(braid,[loc(.001,.018,.018),loc(-.033,.028,.037),loc(-.058,.021,.079)],.0062,12,6);
    for(const j of [-1,0,1]){
      cord(lint,[loc(.096,.025,.053),loc(.108,.023+j*.003,.066),loc(.125,.021+j*.007,.075-j*.007)],
        .0016,4,4);
      cord(lint,[loc(-.055,.022,.074),loc(-.063+j*.003,.022,.088),loc(-.059+j*.006,.02+j*.004,.107)],
        .0015,4,4);
    }
  }
  flush(); return root;
}
