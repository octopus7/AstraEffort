import * as THREE from 'three';

// 전차 바퀴 자국 — a pair of iron-rimmed chariot wheel ruts, 1.32 m gauge.
// Place directly on level terrain at y=0. The turn follows Z. Only churned
// material is modeled, leaving the ground between the wheels open.
export const view = [.785,1.43,1];
export function createProp(){
  const group = new THREE.Group();
  group.name='전차 바퀴 자국';
  let seed=482013;
  const rng=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const between=(a,b)=>a+rng()*(b-a);
  const pi=Math.PI,sin=Math.sin,cos=Math.cos,tau=2*pi;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const V=(...p)=>new THREE.Vector3(...p);
  const color=n=>new THREE.Color(n);
  const dry={name:'Torn ochre earth, shale and dry straw',roughness:.91};
  const wet={name:'Compressed red clay',roughness:.57};
  const water={name:'Muddy water in the wheel furrows',roughness:.35};
  for(const out of [dry,wet,water]){
    out.p=[];out.uv=[];out.n=[];out.c=[];
  }
  function add(out,a,b,c){
    const n=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize();
    if(n.lengthSq()<.1)return;
    for(const {p,s,t} of [a,b,c]){
      const normal=s?n.clone().lerp(s,.47).normalize():n;
      out.p.push(p.x,p.y,p.z);
      out.n.push(normal.x,normal.y,normal.z);
      out.uv.push((p.x+1.5)/3.1,(p.z+2.4)/4.8);
      out.c.push(t.r,t.g,t.b);
    }
  }
  const yWater=.021;
  // Intersect horizontal puddles with the actual floor of the wheel groove.
  function puddle(tri){
    const clipped=[];
    const p=tri.map(v=>v.p);
    function waterPoint(point,f){
      const q=V(point.x,yWater+.00065,point.z);
      const gleam=sin(q.x*59+q.z*14)*.4+cos(q.z*51-3*q.x)*.6;
      const tint=color(0x4c6262).lerp(color(0x70422b),f).multiplyScalar(.79+.36*gleam);
      const s=V(.14*gleam,1,.12*cos(q.z*48+q.x*8)).normalize();
      clipped.push({p:q,t:tint,s});
    }
    for(let i=0;i<3;i++){
      const a=p[i], b=p[(i+1)%3];
      if(a.y<yWater)waterPoint(a,.12);
      if((a.y<yWater)!==(b.y<yWater)){
        const f=(yWater-a.y)/(b.y-a.y);
        waterPoint(a.clone().lerp(b,f),.87);
      }
    }
    for(let i=1;i<clipped.length-1;i++)add(water,clipped[0],clipped[i],clipped[i+1]);
  }

  // The small section changes at each strake joint give a repeating impression
  // of a forged rim, including the offset pair of rivet indentations.
  const lane=[0,.022,.037,.052,.069,.079,.087,.094,.111,.136,.169,.201,.245,.302];
  const tone=[0x774332,0x7e4831,0x804631,0x77422b,0x76442d,0x5c3328,0x4d2a20,
    0x734029,0x894e33,0xa7663f,0xb87544,0xa6653b,0x905b39,0x754b32];
  const shape=[.033,.032,.032,.034,.035,.031,.028,.046,.069,.084,.077,.049,.026,0];
  const patterns=[[0,1,0],[.055,.37,0],[.145,0,0],[.225,0,1],[.31,0,0],[.69,0,0],[.785,0,1],[.87,0,0],[.95,.29,0]];
  const curve=z=>.16*sin(z*1.19+.51)+.04*z;
  const grad=z=>.16*1.19*cos(z*1.19+.51)+.04;
  const waver=(z,k)=>sin(z*4.1+k)*.008+cos(z*9.5-k)*.004;
  function ground(z,k,d,y){
    const x=k*.66+curve(z)+waver(z,k);
    const sc=1/Math.sqrt(1+grad(z)**2);
    return V(x+d*sc,y,z-d*grad(z)*sc);
  }
  const pools=[[[-.71,.29],[1.25,.155]],[[.44,.30],[-1.46,.17]]];
  for(const k of [-1,1])for(const [z,r] of pools[k>0?1:0]){
    // Short broken glints across the deepest water.
    for(const [x,d,w] of [[-.012,-.09,.024],[.008,-.017,.014],[.012,.13,.02],[-.011,.15,.005]]){
      const p=ground(z+d*r,k,x,yWater+.001);
      const point=(a,b,c)=>({p:V(p.x+a*w,p.y,p.z+b*.004-a*w*.46),t:color(c)});
      const a=point(-1,0,0x657972),b=point(.15,.78,0xc7cbb5),c=point(1,0,0x7e978f),q=point(.4,-1,0xe0dfc1);
      add(water,a,b,q);add(water,q,b,c);
    }
  }
  const stages=[];
  for(let i=0;i<15;i++)for(const [t,mark,peg] of patterns){
    stages.push({f:(i+t)/15,mark,peg,stud:t<.5?-1:1});
  }
  stages.push({f:1,mark:0,peg:0,stud:1});
  const cells=lane.length-1;
  for(const k of [-1,1]){
    const start=k>0?-2.04:-1.935;
    const length=k>0?3.945:3.97;
    const strip=[];
    for(let j=0;j<stages.length;j++){
      const {f,mark,peg,stud}=stages[j], z=start+length*f;
      const s=clamp(Math.min(f,1-f)*17);
      const width=.45+.55*Math.sqrt(s);
      const hScale=.07+.93*s;
      const sink=Math.max(...pools[k>0?1:0].map(([at,r])=>clamp(1-((z-at)/r)**2)));
      const channel=.0025*sin(z*14+2*k)+.0024*cos(z*26)+.0014*sin(z*9);
      const row=[];
      for(let i=-cells;i<=cells;i++){
        const b=Math.abs(i), side=i<0?-1:1;
        const phase=side*2.3+k*3.3;
        const wave=sin(12*z+phase)*.43+cos(z*19+phase*.41)*.29+sin(z*36-phase)*.24;
        const erosion=sin(7*z+phase)*.36+wave*.35+.13*cos(51*z+side)+between(-.096,.096);
        const swell=1+wave*.061+erosion*.045;
        let d=lane[b]*side;
        if(b>6)d+=side*(b-6)**1.52*.005*erosion;
        d*=width*swell;
        let h=shape[b];
        const pit=b===2&&stud===side?peg:0;
        if(b<=6)h+=channel+between(-.001,.001)-sink*(.021-.022*(d/.09)**2+d*.085*cos(z*17));
        else h*=1+erosion*.59+between(-.091,.091);
        if(b<6)h-=mark*.0097+pit*.013;
        if(b===7)h-=sink*.008;
        const slant=mark>0?d*.086:0;
        h=Math.max(b<7?.005:0,h)*hScale;
        const p=ground(z+slant,k,d,h);
        const shade=between(.94,1.049)*(1+.085*wave)*(1-.36*mark*(b<6)-.61*pit);
        const t=color(tone[b]).multiplyScalar(shade);
        if(b<=6)t.lerp(color(0x553630),sink*.6);
        else t.lerp(color(0x77523b),clamp(.42-.54*erosion)*.4);
        row.push({p,t});
      }
      strip.push(row);
    }
    for(let j=0;j<strip.length;j++){
      const row=strip[j],last=strip.length-1;
      for(let i=0;i<row.length;i++){
        const a=strip[Math.max(0,j-1)][i],b=strip[Math.min(j+1,last)][i];
        const c=row[Math.max(0,i-1)],d=row[Math.min(i+1,row.length-1)];
        row[i].s=b.p.clone().sub(a.p).cross(d.p.clone().sub(c.p)).normalize();
      }
    }
    function bottom(v){return {p:V(v.p.x,0,v.p.z),t:color(0x68442b)}}
    for(let j=1;j<strip.length;j++){
      const a=strip[j-1],b=strip[j];
      for(let i=1;i<a.length;i++){
        const inside=i>cells-7&&i<=cells+7;
        const out=inside?wet:dry;
        for(const tri of [[a[i-1],b[i-1],a[i]],[a[i],b[i-1],b[i]]]){
          add(out,...tri);
          if(inside&&j>8&&j<strip.length-8&&pools[k>0?1:0].some(([z,r])=>Math.abs(tri[0].p.z-z)<r*.95))puddle(tri);
        }
      }
      const l=a.length-1;
      add(dry,bottom(a[0]),bottom(a[l]),bottom(b[l]));
      add(dry,bottom(a[0]),bottom(b[l]),bottom(b[0]));
    }
    for(const end of [0,strip.length-1]){
      const row=strip[end];
      for(let i=1;i<row.length;i++){
        const a=row[i-1],b=row[i],c=bottom(a),d=bottom(b);
        if(end===0){add(dry,a,b,c);add(dry,b,d,c)}
        else {add(dry,c,b,a);add(dry,c,d,b)}
      }
    }
  }

  // Angular clods thrown sideways by the wheels. Each piece has a broken
  // crown, a thin sunlit lip, and a darker, wider undersurface.
  function chip(p,size,angle,h,baseColor,rubble){
    const sides=rubble?6:5;
    const rings=[[],[],[]];
    const stretch=between(.51,.94), axis=between(-.13,.14);
    const dye=color(baseColor).multiplyScalar(between(.91,1.1));
    const top=V(p.x,p.y+h,p.z);
    for(let i=0;i<sides;i++){
      const a=(i+between(-.18,.18))*tau/sides;
      const dx=cos(a)*size*between(.8,1.14), dz=sin(a)*size*stretch*between(.81,1.16);
      const x=dx*cos(angle)-dz*sin(angle), z=dz*cos(angle)+dx*sin(angle);
      const drift=size*axis;
      for(let j=0;j<3;j++){
        const r=[.85,1,between(.44,.76)][j];
        const height=[0,between(.29,.56),between(.77,.99)][j];
        const pos=V(p.x+x*r+drift*height,p.y+h*height,p.z+z*r);
        const s=V(x/size,j*.57-.2,z/size).normalize();
        const t=dye.clone().multiplyScalar([.55,.91,1.06][j]*between(.945,1.045));
        rings[j].push({p:pos,s,t});
      }
    }
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides;
      for(let i=0;i<2;i++){
        const a=rings[i],b=rings[i+1];
        add(dry,a[j],b[j],a[k]);add(dry,b[j],b[k],a[k]);
      }
      add(dry,rings[2][j],{p:top,t:dye.clone().multiplyScalar(1.12)},rings[2][k]);
      add(dry,rings[0][j],rings[0][k],{p,t:dye.clone().multiplyScalar(.47)});
    }
  }
  for(const k of [-1,1]){
    for(const side of [-1,1]){
      for(let i=0;i<18;i++){
        const z=between(-1.8,1.81);
        const d=between(.166,.295);
        const scale=between(.038,.105);
        const broken=between(0,.25);
        const rock=rng()<.19;
        for(let j=0;j<3;j++){
          const size=j===0?scale:scale*between(.23,.58);
          const distance=d+(j>0?between(.039,.14):0);
          const at=z+(j>0?between(-.105,.122):0);
          const tint=rock?[0x8a7a69,0x817365,0x766658][j]:[0xa76640,0x8a5031,0x9b5a34][j];
          chip(ground(at,k,side*distance,0),size,between(-.8,.9),size*(.85+broken)+(distance<.21?.042:0),tint,rock);
        }
      }
    }
  }
  // Broken, flattened straw in the earth. These narrow folds catch light
  // on one side and sit low against the outside of the track.
  function straw(base,angle,width,len,rise,tint){
    const u=V(cos(angle),0,sin(angle)),v=V(-sin(angle),0,cos(angle));
    const points=[];
    for(const [x,y,z] of [[0,0,0],[.36,.72,.02],[.72,1,.14],[1,.59,.19]]){
      const p=base.clone().addScaledVector(u,x*len).addScaledVector(v,z*len);
      p.y+=y*rise;
      const w=width*(x===1?.11:1);
      const t=color(tint).multiplyScalar(.64+x*.55);
      points.push([{p:p.clone().addScaledVector(v,-w),t},{p:p.clone().add(V(0,w*.48,0)),t:t.clone().multiplyScalar(1.27)},
        {p:p.clone().addScaledVector(v,w),t}]);
    }
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const a=points[i],b=points[i+1];
      add(dry,a[j],a[j+1],b[j]);add(dry,a[j+1],b[j+1],b[j]);
    }
  }
  for(const k of [-1,1])for(const side of [-1,1])for(let n=0;n<6;n++){
    const at=between(-1.75,1.75),d=between(.218,.275);
    for(let i=0;i<4;i++){
      const p=ground(at+i*.005,k,side*d,0);
      straw(p,(side>0?0:pi)+between(-1.4,1.4),between(.004,.009),between(.074,.174),
        between(.027,.083),[0xaf9144,0x918044,0xc69d55,0xbe8c46][i]);
    }
  }
  const sheet=document.createElement('canvas');
  sheet.width=512;sheet.height=768;
  const ctx=sheet.getContext('2d');
  ctx.fillStyle='#fffcf9';ctx.fillRect(0,0,512,768);
  for(let j=0;j<4000;j++){
    const x=512*rng(),z=768*rng(),scale=j<900?between(2,14):between(.55,2.8);
    const width=scale*between(.24,.88);
    ctx.fillStyle=j%3?'#542e18':'#976439';
    ctx.globalAlpha=j<900?.106:.29;ctx.beginPath();
    for(let i=0;i<7;i++){
      const a=i*tau/7,r=between(.56,1);
      ctx.lineTo(x+width*r*cos(a),z+scale*r*sin(a));
    }
    ctx.closePath();ctx.fill();
  }
  const mudMap=new THREE.CanvasTexture(sheet);
  mudMap.colorSpace=THREE.SRGBColorSpace;
  mudMap.name='Crumbling clay and fine soil';
  for(const out of [dry,wet,water]){
    const g=new THREE.BufferGeometry();
    for(const [key,arr,n] of [['position',out.p,3],['normal',out.n,3],['color',out.c,3],['uv',out.uv,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:out.roughness});
    if(out!==water)mat.map=mudMap;
    mat.name=out.name;
    const mesh=new THREE.Mesh(g,mat);mesh.name=out.name;
    group.add(mesh);
  }
  const box=new THREE.Box3().setFromObject(group,true);
  const center=box.getCenter(V());
  for(const piece of group.children)piece.geometry.translate(-center.x,0,-center.z);
  return group;
}
